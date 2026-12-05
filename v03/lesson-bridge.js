/* Loaded after the activity initializes. A validated lesson fragment provides navigation and initial variation. */
(()=>{
// Shared lesson ribbon: separate lesson progress from the activity's own question progress.
function compactLesson(box,heading,task,progress,actions,back,message){
 const main=document.querySelector('main'),header=document.querySelector('header.student-nav');
 document.body.classList.add('ub-lesson-activity');
 if(document.querySelector('.ub-nav a[href^="student.html"]')){
  document.body.classList.add('ub-lesson-sidebar');
  const links=document.querySelectorAll('.ub-nav > a');for(const link of links)link.removeAttribute('aria-current');
  if(links[1]){links[1].setAttribute('aria-current','page');if(new URLSearchParams(location.hash.slice(1)).has('ubAssignment'))links[1].href='student.html?classroom=1#assignments';}
 }
 const ribbon=document.createElement('section'),top=document.createElement('div'),label=document.createElement('strong'),segments=document.createElement('div');
 ribbon.className='ub-lesson-ribbon';ribbon.setAttribute('aria-label','Lesson progress');top.className='ub-lesson-ribbon-top';label.textContent='Loading lesson…';progress.className='ub-lesson-ribbon-count';progress.setAttribute('aria-live','polite');
 segments.className='ub-lesson-segments';segments.setAttribute('aria-hidden','true');actions.className='ub-lesson-ribbon-actions';
 back.textContent='← Lesson';back.className='ub-lesson-back';back.setAttribute('aria-label','Return to lesson');back.title='Return to lesson';
 if(header){const brand=header.querySelector('.brand');if(brand)brand.after(back);else header.prepend(back);}else top.append(back);
 top.append(label,progress,actions);message.className='ub-lesson-ribbon-status';ribbon.append(top,segments,message);
 box.className='ub-lesson-details';box.setAttribute('aria-label','Lesson information');heading.className='ub-lesson-detail-title';task.className='ub-lesson-detail-task';box.replaceChildren(heading,task);
 main.prepend(ribbon);main.append(box);
 return function updateRibbon(lesson,index,mask){
  const total=lesson.steps.length,n=UBLessons.count(lesson,mask);
  label.textContent='Activity '+(index+1)+' of '+total;
  progress.textContent=n+' of '+total+' completed';
  segments.replaceChildren();
  const states=[];
  for(let i=0;i<total;i++){
   const done=UBLessons.completed(lesson,mask,i),current=i===index,segment=document.createElement('span');
   segment.className='ub-lesson-segment'+(done?' done':'')+(current?' current':'');
   const state=(done?'completed':current?'current':'not completed')+(done&&current?', current activity':'');
   segment.title='Activity '+(i+1)+': '+state;states.push(segment.title);
   segments.append(segment);
  }
  ribbon.setAttribute('aria-label','Lesson progress. '+states.join('. '));
 };
}
const lmsParams=new URLSearchParams(location.hash.slice(1)),assignment=lmsParams.get('ubAssignment'),alias=lmsParams.get('ubPlayer');
if(lmsParams.has('ubAssignment')||lmsParams.has('ubPlayer')){
 const main=document.querySelector('main');if(!main)return;
 const box=document.createElement('section');box.className='lesson-return';box.setAttribute('aria-label','Assigned activity');const heading=document.createElement('strong'),progress=document.createElement('p'),task=document.createElement('p'),actions=document.createElement('div'),back=document.createElement('a'),finish=document.createElement('button'),message=document.createElement('p');
 const returnURL='assigned-activity.html?id='+encodeURIComponent(assignment||'')+'&playerId='+encodeURIComponent(alias||'');
 heading.textContent='Loading assigned activity…';progress.className='caption';actions.className='lesson-completion-actions';back.href=returnURL;back.textContent='← Return to lesson';finish.type='button';finish.className='primary lesson-complete-button';finish.textContent='Finish activity ✓';finish.disabled=true;message.setAttribute('role','status');actions.append(back,finish);box.append(heading,task,progress,actions,message);const updateRibbon=compactLesson(box,heading,task,progress,actions,back,message);
 const ctx=UBLessons.read(location.hash),L=UBLessons;let valid=false,saving=false,saved=false,mask=0,observer,completion=null,score=null,resultsEnabled=false,resultId=null,resultSaved=false,resultWarning='',reporting=false;const settings=ctx?.lesson.steps[ctx.index]?.practice||{questions:10,goal:70,retry:true},threshold=settings.goal;
 async function api(body){const r=await fetch('/api/lms/student',body?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{credentials:'same-origin',cache:'no-store'});const d=await r.json();if(!r.ok)throw Error(d.error||'Could not save progress.');return d;}
 const result=document.getElementById('result');
 async function reportResult(){
  if(!resultsEnabled||!score||resultSaved)return;
  resultId=resultId||crypto.randomUUID();
  try{await api({action:'activity-result',alias,assignmentId:assignment,step:ctx.index,attemptId:resultId,score:score.performance?{pitch:score.pitch,rhythm:score.rhythm}:{correct:score.correct,total:score.total,...(score.pitchEvidence?{pitchEvidence:score.pitchEvidence}:{})}});resultSaved=true;resultWarning='';}
  catch{resultWarning='Your activity result could not be saved. Lesson completion can still be saved.';}
 }
 async function finishScored(retry){
  if(reporting||completion)return;reporting=true;showCompletion('saving');
  try{await reportResult();if(retry)showCompletion('retry',resultWarning);else await complete();}finally{reporting=false;}
 }
 function nextActivity(){const l=ctx.lesson,i=L.nextIncomplete(l,mask,ctx.index);if(i<0)return returnURL;const s=l.steps[i],S=UBStudent,p=S.normalize({...s.p,instrument:ctx.instrument}),a=L.activity(s.a),build=s.a==='rhythm'&&s.mode==='build',path=build?'melody-maker.html':a[2],mode=build?'rhythm':s.mode;return S.link(path,p)+(mode?'&mode='+encodeURIComponent(mode):'')+(s.song?'&song='+encodeURIComponent(s.song)+'&part='+encodeURIComponent(s.part):'')+('&ubStep='+i)+L.hash(l,i,ctx.instrument)+'&ubAssignment='+encodeURIComponent(assignment)+'&ubPlayer='+encodeURIComponent(alias);}
 function continueLesson(){location.assign(nextActivity());}
 function showCompletion(state,error=''){
  if(!completion){
   const create=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
   const card=create('dialog','ub-assigned-result'),mark=create('div','ub-assigned-result-mark','✓'),kicker=create('p','ub-assigned-result-kicker','ASSIGNED LESSON'),title=create('h1','ub-assigned-result-title'),subtitle=create('p','ub-assigned-result-subtitle'),lessonTitle=create('p','ub-assigned-result-lesson',ctx.lesson.title),group=create('div','ub-assigned-result-progress'),label=create('div','ub-assigned-result-label'),count=create('strong'),percent=create('span'),meter=create('progress'),primary=create('button','primary ub-assigned-result-primary'),again=create('button','ub-assigned-result-again','Practice again'),status=create('p','ub-assigned-result-status'),scoreLine=create('div','ub-assigned-result-score');
   card.setAttribute('aria-labelledby','ub-assigned-completion-title');title.id='ub-assigned-completion-title';title.tabIndex=-1;title.setAttribute('autofocus','');card.addEventListener('cancel',e=>e.preventDefault());mark.setAttribute('aria-hidden','true');meter.max=ctx.lesson.steps.length;meter.setAttribute('aria-label','Lesson activity completion');primary.type=again.type='button';status.setAttribute('role','status');status.setAttribute('aria-live','polite');again.onclick=()=>location.reload();label.append(count,percent);group.append(label,meter);card.append(mark,kicker,title,subtitle,lessonTitle,scoreLine,group,primary,again,status);main.append(card);
   completion={card,mark,title,subtitle,count,percent,meter,primary,again,status,scoreLine};
   document.body.classList.add('ub-assigned-completion-page');
   const stop=document.getElementById('stop');if(stop&&!stop.disabled)stop.click();
  }
  const c=completion,total=ctx.lesson.steps.length,n=L.count(ctx.lesson,mask),done=n===total,success=state==='saved',retry=state==='retry';
  c.card.dataset.state=state;c.mark.textContent=success?'✓':retry?'↻':state==='error'?'!':'…';
  c.title.textContent=success?'Activity complete!':retry?'Let’s try again!':state==='error'?'Save your progress':'Finishing your activity…';
  c.subtitle.textContent=success?'You finished Activity '+(ctx.index+1)+' of '+total+(done?' — all activities complete!':'.'):retry?'Practice Activity '+(ctx.index+1)+' of '+total+' one more time.':state==='error'?'Your activity is finished. Try saving again.':'Saving your progress to your lesson.';
  c.scoreLine.hidden=!retry&&!(success&&score?.performance);c.scoreLine.replaceChildren();if(score?.performance&&(retry||success)){if(typeof UBMelodyChallenge!=='undefined')c.scoreLine.append(UBMelodyChallenge.medalView(score.pitch,score.rhythm,threshold));for(const [label,value] of [['Melody',score.pitch],['Rhythm',score.rhythm]]){const row=document.createElement('div'),name=document.createElement('strong'),valueEl=document.createElement('span'),meter=document.createElement('progress');row.className='ub-performance-score';name.textContent=label;valueEl.textContent=value+'% '+(value>=threshold?'✓':'');meter.max=100;meter.value=value;meter.setAttribute('aria-label',label+' accuracy, goal '+threshold+'%');row.append(name,valueEl,meter);c.scoreLine.append(row);}const tip=document.createElement('p');tip.textContent=retry?(score.pitch<threshold&&score.rhythm<threshold?'Practice the notes and the beat.':score.pitch<threshold?'Focus on the correct notes.':'Focus on playing with the beat.')+' Aim for '+threshold+'% in both.':score.pitch>=threshold&&score.rhythm>=threshold?'You met both goals!':'You completed the activity.';c.scoreLine.append(tip);}else if(retry)c.scoreLine.textContent=score.correct+' of '+score.total+' correct on your first try. Aim for at least '+threshold+'% ('+Math.ceil(score.total*threshold/100)+' correct).';
  c.count.textContent=n+' of '+total+' activities completed';c.percent.textContent=Math.round(n/total*100)+'%';c.meter.value=n;
  c.primary.textContent=success?(done?'Finish lesson ✓':'Continue lesson →'):retry?(score?.performance?'Try melody again →':'Try activity again →'):state==='error'?'Try saving again':'Saving…';c.primary.disabled=state==='saving';c.primary.onclick=success?continueLesson:retry?()=>location.reload():()=>complete();
  c.again.hidden=!success&&!retry;c.again.textContent=retry?'Continue anyway':'Practice again';c.again.onclick=retry?()=>complete(true):()=>location.reload();c.status.textContent=error;c.status.hidden=!error;
  if(!c.card.open)c.card.showModal();if(state!=='saving')c.title.focus({preventScroll:true});
 }
 async function complete(advance=false){
  if(!valid||saving||saved)return;saving=true;finish.disabled=true;showCompletion('saving');
  try{await reportResult();const d=await api({action:'activity-step',alias,assignmentId:assignment,step:ctx.index});mask=d.completedMask;updateRibbon(ctx.lesson,ctx.index,mask);saved=true;observer?.disconnect();if(advance){continueLesson();return;}showCompletion('saved',resultWarning);}
  catch(e){showCompletion('error',e.message||'Could not save progress.');}
  finally{saving=false;finish.disabled=false;}
 }
 finish.onclick=()=>saved?continueLesson():complete();
 async function init(){try{if(!ctx||!assignment||!alias)throw Error('Reopen this activity from your lesson.');const d=await api(),a=d.assignments.find(x=>x.id===assignment&&x.kind==='activity'),l=a&&L.unpack(a.config),s=ctx.lesson.steps[ctx.index],route=location.pathname.split('/').filter(Boolean).pop().replace(/(?:\.html)?$/,'.html'),expected=s.a==='rhythm'&&s.mode==='build'?'melody-maker.html':L.activity(s.a)[2],nested=route==='space-adventure.html'&&['song','compose'].includes(s.a);
 if(!d.activityStepTracking||!a||!l||d.student.alias!==alias||L.pack(l)!==L.pack(ctx.lesson)||(!nested&&route!==expected)||ctx.instrument!==d.student.instrument)throw Error('Reopen this activity from your own lesson.');
 valid=true;resultsEnabled=!!d.activityResults;mask=a.completedMask||0;if(resultsEnabled){const privacy=document.createElement('p');privacy.className='caption';privacy.textContent='Your teacher can see your results for scored activities.';box.append(privacy);}heading.textContent=l.title;task.textContent=s.task||'Practice this activity.';updateRibbon(l,ctx.index,mask);
 if(!nested&&s.mode){if(s.a==='finger'||s.a==='rhythm'&&!window.UBRhythmStarted)document.querySelector('[data-activity="'+s.mode+'"]')?.click();else if(s.a==='listen'&&!window.UBListenStarted)document.querySelector('[data-mode="'+s.mode+'"]')?.click();else if(s.a==='space')document.getElementById(s.mode==='challenge'?'challengeMode':'practiceMode')?.click();}
 const quiz=!!result&&(['note','finger','listen','play'].includes(s.a)||s.a==='rhythm'&&s.mode!=='build');
 if(quiz&&!nested){finish.hidden=true;const check=()=>{if(!reporting&&!completion&&!result.hidden&&getComputedStyle(result).display!=='none'){if(s.a==='play'){const pitch=Number(result.dataset.pitch),rhythm=Number(result.dataset.rhythm);if(!Number.isInteger(pitch)||!Number.isInteger(rhythm)||pitch<0||pitch>100||rhythm<0||rhythm>100)return;score={performance:true,pitch,rhythm};finishScored(settings.retry&&(pitch<threshold||rhythm<threshold));return;}const correct=Number(result.dataset.correct),total=Number(result.dataset.total);if(Number.isInteger(correct)&&Number.isInteger(total)&&total>0&&correct>=0&&correct<=total){score={correct,total};if(['note','finger'].includes(s.a)&&result.dataset.pitchEvidence){try{score.pitchEvidence=JSON.parse(result.dataset.pitchEvidence);}catch{}}finishScored(settings.retry&&correct*100<threshold*total);return;}complete();}};observer=new MutationObserver(check);observer.observe(result,{attributes:true,attributeFilter:['hidden','style','class']});check();}else finish.disabled=false;
 const propagate=e=>{const a=e.target.closest?.('a[href]');if(!a||!['adventure','songBack'].includes(a.id))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;u.hash=location.hash;a.href=u.href;};document.addEventListener('click',propagate,true);
 }catch(e){heading.textContent='Activity unavailable';message.textContent=e.message;}}
 init();return;
}
const ctx=UBLessons.read(location.hash);if(!ctx){const q=new URLSearchParams(location.search),mode=q.get('mode'),page=location.pathname.split('/').filter(Boolean).pop().replace(/(?:\.html)?$/,'.html');if(page==='student-rhythm.html'&&!window.UBRhythmStarted)document.querySelector('[data-activity="'+(['detect','echo','build'].includes(mode)?mode:'detect')+'"]')?.click();else if(page==='student-fingering.html'&&['note','finger','build'].includes(mode))document.querySelector('[data-activity="'+mode+'"]')?.click();else if(page==='listening-lab.html'&&!window.UBListenStarted)document.querySelector('[data-mode="'+(['detect','echo','puzzle'].includes(mode)?mode:'detect')+'"]')?.click();return;}const {lesson:l,index:i}=ctx,player=UBStudent.read(UBStudent.storage()).instrument,s=l.steps[i],a=UBLessons.activity(s.a);const route=location.pathname.replace(/\/$/,'').replace(/(?:\.html)?$/,'.html'),original=route.endsWith('/'+a[2])||(s.a==='rhythm'&&s.mode==='build'&&route.endsWith('/melody-maker.html')&&new URLSearchParams(location.search).get('mode')==='rhythm'),nested=route.endsWith('/space-adventure.html')&&['song','compose'].includes(s.a);if(!original&&!nested)return;const main=document.querySelector('main');if(!main)return;const box=document.createElement('section');box.className='lesson-return';box.setAttribute('aria-label','Current lesson');const heading=document.createElement('strong');heading.textContent=l.title;const task=document.createElement('p');task.textContent=s.task||'Practice this activity.';const back=document.createElement('a');back.href='lessons.html'+UBLessons.hash(l,i,player,false,ctx.extra);back.textContent='← Return to lesson';const L=UBLessons,inst=player,progress=document.createElement('p'),actions=document.createElement('div'),finish=document.createElement('button'),message=document.createElement('p');actions.className='lesson-completion-actions';finish.type='button';finish.className='primary lesson-complete-button';message.setAttribute('role','status');progress.className='caption';function refresh(){const m=L.loadProgress(l),next=L.nextIncomplete(l,m|(1<<i),i);updateRibbon(l,i,m);finish.textContent=next<0?'Complete activity · Finish lesson ✓':L.completed(l,m,i)?'Completed · Continue →':'Complete activity & continue →';finish.disabled=false;}finish.onclick=()=>{finish.disabled=true;const result=L.finishStep(l,i);if(!result){message.textContent='Progress could not be saved in this tab. Enable browser session storage, then try again.';finish.disabled=false;return;}location.href=result.done?'lessons.html'+L.hash(l,i,inst,true,ctx.extra):L.launch(l,result.next,inst,ctx.extra);};actions.append(back,finish);box.append(heading,task,progress,actions,message);const updateRibbon=compactLesson(box,heading,task,progress,actions,back,message);refresh();window.addEventListener('pageshow',refresh);const home=document.getElementById('studentHome'),supports=document.getElementById('studentSupports');if(home)home.href='student.html';if(supports){supports.href=back.href;supports.textContent='Lesson supports';supports.hidden=true;}const adventure=document.getElementById('adventure'),songBack=document.getElementById('songBack');if(original&&adventure)adventure.addEventListener('click',()=>{if(adventure.href&&!adventure.href.includes('lesson='))adventure.href+=(adventure.href.includes('#')?'&':'#')+UBLessons.hash(l,i,player,false,ctx.extra).slice(1);});if(nested&&songBack&&songBack.href&&!songBack.href.includes('lesson='))songBack.href+=(songBack.href.includes('#')?'&':'#')+UBLessons.hash(l,i,player,false,ctx.extra).slice(1);if(original&&s.mode){if(s.a==='finger'||s.a==='rhythm'&&!window.UBRhythmStarted)document.querySelector('[data-activity="'+s.mode+'"]')?.click();else if(s.a==='listen'&&!window.UBListenStarted)document.querySelector('[data-mode="'+s.mode+'"]')?.click();else if(s.a==='space')document.getElementById(s.mode==='challenge'?'challengeMode':'practiceMode')?.click();}})();