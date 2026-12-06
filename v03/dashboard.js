'use strict';
(async()=>{const S=UBStudent,P=UBProfile,L=UBLessons,$=id=>document.getElementById(id),store=S.storage(),icons={'Trumpet':'🎺','Alto saxophone':'🎷','Flute':'🪈','Violin':'🎻'};
const groups=[
{key:'read',title:'Read',icon:'♫',description:'Read notes and rhythms.',tint:'#dbe9fa',accent:'#168ed0',items:[["note","Note Detective","student-note.html","","Find the note.","🔎"],["rhythm-detect","Rhythm Detective","student-rhythm.html","detect","Read and match rhythms.","🥁"],["finger","Finger Finder","student-fingering.html","","Match notes and fingerings.","✋"]]},
{key:'listen',title:'Listen',icon:'🎧',description:'Use your ears to find and match music.',tint:'#e7f1dc',accent:'#69a934',items:[["rhythm-echo","Rhythm Echo","student-rhythm.html","echo","Listen and tap the rhythm.","👏"],["melody-echo","Pitch Echo","listening-lab.html","echo","Listen and play the notes back.","♫"],["pitch-detect","Pitch Detective","listening-lab.html","detect","Find the note you hear.","👂"],["melody-puzzle","Melody Puzzle","listening-lab.html","puzzle","Find the missing pitches.","🧩"]]},
{key:'play',title:'Play',icon:'🎺',description:'Perform, practice and play along.',tint:'#fbead2',accent:'#de8616',items:[["song","Music Library","song-library.html","","Practice a song.","📚"],["space","Platform Adventure","space-adventure.html","","Jump through musical worlds.","🎮"],["play","Melody Challenge","student-play.html","","Read and play a melody with the keyboard.","🎺"]]},
{key:'create',title:'Create',icon:'✏️',description:'Build and make your own music.',tint:'#e9def8',accent:'#9664d6',items:[["rhythm-build","Rhythm Builder","melody-maker.html","rhythm","Create your own rhythm.","🧱"],["compose","Melody Maker","melody-maker.html","","Make your own melody.","✏️"]]}];
const settings=Object.keys(S.defaults).filter(k=>!['pitches','staff','instrument','rhythm','rhythms','tempo'].includes(k));
let p=S.read(store,location.search),player=S.displayName(),avatar=P.read(store)?.id||'',draft=null,category=null,entered=!!player&&!!avatar,editing=false,classroom=null;
const explicit=new URLSearchParams(location.search).get('classroom')==='1';
let remembered=false;try{remembered=sessionStorage.getItem('ub-classroom-mode')==='1';}catch{}
async function classroomApi(body){const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{};const res=await fetch('/api/lms/student',{...options,credentials:'same-origin',cache:'no-store'});const data=await res.json();if(!res.ok){const e=Error(data.error||'Classroom unavailable');e.status=res.status;throw e;}return data;}
function exitClassroom(){try{sessionStorage.removeItem('ub-classroom-mode');sessionStorage.removeItem('ub-display-name');}catch{}location.replace('student-classroom.html');}
if(explicit||remembered)$('classroomLoad').hidden=false;
try{classroom=await classroomApi();}catch(e){if(explicit||remembered){if(e.status===401){exitClassroom();return;}$('classroomLoad').textContent='Could not connect to your classroom. Refresh the page or ask your teacher.';return;}}
$('classroomLoad').hidden=true;
if(classroom){
 try{sessionStorage.setItem('ub-classroom-mode','1');}catch{}
 player=classroom.student.alias;avatar=P.find(classroom.student.avatarId)?.id||'';p=S.normalize({...p,instrument:classroom.student.instrument||S.defaults.instrument});entered=!!avatar&&!!classroom.student.instrument;
 S.setDisplayName(player);if(avatar)P.save(avatar,store);else try{store?.removeItem('ub-avatar-v1');}catch{}
 $('stepName').hidden=true;$('profilePrivacy').textContent='Your classroom ID, instrument and avatar are saved with your class.';$('profileIntro').textContent='Choose your instrument and avatar.';
 $('lessonsLink').href='#assignments';$('allLessons').href='#assignments';$('allLessons').textContent='See my assignments →';$('classroomEntry').hidden=true;$('classroomLogout').hidden=false;$('assignments').hidden=true;
 $('dashboardPrivacy').textContent='Your teacher can see your assigned lesson progress'+(classroom.activityResults?' and scored activity results':'')+'. Free Practice settings stay on this browser.';
 for(const a of document.querySelectorAll('.ub-nav footer a'))if(a.id!=='classroomEntry')a.hidden=true;
 $('classroomLogout').onclick=async()=>{try{await classroomApi({action:'logout'});exitClassroom();}catch(e){if(e.status===401)exitClassroom();else $('assignmentStatus').textContent='Could not sign out. Try again.';}};
}
function assignedURL(a){if(a.kind==='activity')return 'assigned-activity.html?id='+encodeURIComponent(a.id)+'&playerId='+encodeURIComponent(player);return 'lesson-runner-r6.html?lesson='+encodeURIComponent(a.lessonId)+'&instrument='+encodeURIComponent(p.instrument)+'&assignment='+encodeURIComponent(a.id)+'&playerId='+encodeURIComponent(player)+'&lms=1&from=home';}
let refreshing=false;
async function refreshClassroom(){if(!classroom||refreshing||editing)return;refreshing=true;try{const d=await classroomApi();if(d.student.alias!==player){location.reload();return;}classroom=d;if(d.student.instrument!==p.instrument||d.student.avatarId!==avatar){location.reload();return;}drawLesson();$('assignmentStatus').textContent='';}catch(e){if(e.status===401)exitClassroom();else $('assignmentStatus').textContent='Could not refresh assignments. Try again.';}finally{refreshing=false;}}
$('refreshAssignments').onclick=refreshClassroom;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function button(text,click){const b=el('button','',text);b.type='button';b.onclick=click;return b;}
function openSetup(edit=false){clearArcadePlayer();editing=edit;draft={name:player,instrument:classroom&&!editing&&!classroom.student.instrument?'':p.instrument,avatar};$('displayName').value=draft.name;$('dashboard').hidden=true;$('welcome').hidden=false;drawSetup();$('setupTitle').focus();}
function previewSetup(){if(!draft)return;$('setupPreviewName').textContent=$('displayName').value.trim()||'Your nickname';$('setupPreviewInstrument').textContent=draft.instrument?icons[draft.instrument]+' '+draft.instrument:'Choose your instrument';const character=P.find(draft.avatar),pic=$('setupPreviewAvatar');$('setupPreviewCharacter').textContent=character?character.name:'Choose your avatar';if(character)P.image(pic,character.id);else{pic.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="12" fill="currentColor"/><path d="M10 57V50a22 22 0 0 1 44 0v7Z" fill="currentColor"/></svg>';pic.setAttribute('aria-label','No avatar selected');}}
$('displayName').addEventListener('input',previewSetup);
function drawSetup(){
 $('setupTitle').textContent=editing?'Edit Student Profile':'Student Profile';
 $('stepInstrument').hidden=!!(classroom&&!editing&&classroom.student.instrument);
 if(classroom)$('profileIntro').textContent=$('stepInstrument').hidden?'Choose your avatar.':'Choose your instrument and avatar.';
 $('setupCancel').hidden=!editing;$('setupNext').textContent=editing?'Save profile →':"Let's make music! →";$('setupStatus').textContent='';
 $('instrumentButtons').replaceChildren();for(const i of S.values.instrument){const b=button('',()=>{draft.instrument=i;for(const e of $('instrumentButtons').children)e.setAttribute('aria-pressed',String(e.dataset.instrument===i));previewSetup();});b.dataset.instrument=i;b.setAttribute('aria-pressed',String(i===draft.instrument));const icon=el('span','setup-instrument-icon',icons[i]);icon.setAttribute('aria-hidden','true');b.append(icon,el('span','setup-instrument-name',i));$('instrumentButtons').append(b);}
 $('avatarButtons').replaceChildren();for(const a of P.roster){const b=button('',()=>{draft.avatar=a.id;for(const e of $('avatarButtons').children)e.setAttribute('aria-pressed',String(e.dataset.avatar===a.id));$('selectedAvatar').textContent=a.name;$('setupStatus').textContent='';previewSetup();});b.dataset.avatar=a.id;b.setAttribute('aria-pressed',String(draft.avatar===a.id));b.setAttribute('aria-label',a.name);const pic=el('span','ub-avatar');P.image(pic,a.id);b.append(pic,el('span','',a.name));$('avatarButtons').append(b);}
 $('selectedAvatar').textContent=P.find(draft.avatar)?.name||'Choose any avatar';
 $('artStatus').textContent=P.artwork('avatar-potato')?'':'Sticker artwork is not installed yet. The preview uses temporary icons.';previewSetup();
}
$('welcomeForm').onsubmit=async e=>{e.preventDefault();if($('setupNext').disabled)return;draft.name=classroom?player:$('displayName').value.trim().slice(0,40);if(!draft.name){$('setupStatus').textContent='Enter a name or nickname.';$('displayName').focus();return;}if(!S.values.instrument.includes(draft.instrument)){$('setupStatus').textContent='Choose your instrument first.';$('instrumentButtons').children[0]?.focus();return;}if(!P.find(draft.avatar)){$('setupStatus').textContent='Choose an avatar first.';$('avatarButtons').children[0]?.focus();return;}const next=S.normalize({...p,instrument:draft.instrument});if(classroom){$('setupNext').disabled=true;$('setupStatus').textContent='Saving your profile…';try{await classroomApi({action:'profile',alias:player,instrument:draft.instrument,avatarId:draft.avatar});classroom.student.instrument=draft.instrument;classroom.student.avatarId=draft.avatar;}catch(e){$('setupStatus').textContent=e.message;return;}finally{$('setupNext').disabled=false;}}if(!S.save(store,next)||!P.save(draft.avatar,store)||!S.setDisplayName(draft.name)){$('setupStatus').textContent='Browser storage is unavailable. Enable local and session storage to save your profile.';return;}p=next;avatar=draft.avatar;player=draft.name;entered=true;editing=false;show();$('changeProfile').focus();};
$('setupCancel').onclick=()=>{if(entered){editing=false;show();$('changeProfile').focus();}};$('changeProfile').onclick=()=>openSetup(true);

function lessonArt(step){
 if(!step)return null;
 const key=({note:'activity-note',finger:'activity-finger',rhythm:'activity-rhythm-'+step.mode,play:'activity-play',listen:({detect:'activity-pitch-detect',echo:'activity-melody-echo',puzzle:'activity-melody-puzzle'})[step.mode],song:'activity-song',space:'activity-space',compose:'activity-compose'})[step.a];
 return key&&window.UBDesignArt?.[key];
}
function lessonName(x){return x.title||x.lesson.title;}
function lessonLink(x){return classroom?assignedURL(x):L.lessonURL(x.lesson,p.instrument);}
function lessonSegments(x){const host=el('div','ub-lesson-segments');host.setAttribute('aria-label',x.n+' of '+x.lesson.steps.length+' activities completed');for(let i=0;i<x.lesson.steps.length;i++){const done=L.completed(x.lesson,x.mask,i),seg=el('span','ub-lesson-segment'+(done?' done':''));seg.setAttribute('aria-hidden','true');host.append(seg);}return host;}
function stateLabel(x){return x.n===x.lesson.steps.length?'✓ Complete':x.n?'In progress':'Not started';}
function stateClass(x){return x.n===x.lesson.steps.length?' complete':x.n?' underway':' waiting';}
function emptyView(text,href,label){const box=el('div','ub-view-empty');box.append(el('span','ub-empty-symbol','♫'),el('p','',text));if(href){const link=el('a','ub-view-link',label);link.href=href;box.append(link);}return box;}
function lessonRow(x,index,next,showAction=true){
 const card=el('article','ub-lesson-row'+stateClass(x)+(x===next?' is-next':''));
 const art=el('div','ub-lesson-art'),src=lessonArt(x.lesson.steps.find(s=>lessonArt(s)));
 if(src){const img=el('img');img.src=src;img.alt='';art.append(img);}else{const icon=el('span','','♫');icon.setAttribute('aria-hidden','true');art.append(icon);}
 const copy=el('div','ub-lesson-copy'),top=el('div','ub-lesson-meta'),tag=el('span','ub-lesson-state'+stateClass(x),stateLabel(x));top.append(el('span','ub-lesson-index','LESSON '+(index+1)),tag);if(x===next)top.append(el('span','ub-next-label','UP NEXT'));
 copy.append(top,el('h3','',lessonName(x)));if(showAction&&x.lesson.objective)copy.append(el('p','ub-lesson-objective',x.lesson.objective));
 const meter=el('div','ub-lesson-meter');meter.append(lessonSegments(x),el('span','ub-lesson-count',x.n+' / '+x.lesson.steps.length+' activities'));copy.append(meter);card.append(art,copy);
 if(showAction){const link=el('a','ub-lesson-action'+(x===next?' primary':''),x.n===x.lesson.steps.length?'Practice again →':x.n?'Continue →':'Start lesson →');link.href=lessonLink(x);card.append(link);}
 return card;
}
function drawLesson(){
 if(classroom){drawAssigned();return;}
 const progress=L.beginner.map(l=>{const mask=L.loadProgress(l);return {lesson:l,mask,n:L.count(l,mask)};}),next=progress.find(x=>x.n<x.lesson.steps.length)||null,done=progress.reduce((n,x)=>n+x.n,0),total=progress.reduce((n,l)=>n+l.lesson.steps.length,0);
 $('heroTitle').textContent=next?next.lesson.title:'You finished these lessons!';$('heroDescription').textContent=next?next.lesson.objective:'Choose a lesson to practice again, or explore Free Practice.';$('lessonProgress').max=next?next.lesson.steps.length:total;$('lessonProgress').value=next?next.n:done;$('lessonProgressText').textContent=(next?next.n:done)+' of '+(next?next.lesson.steps.length:total)+' steps';$('continueLesson').textContent=next?(next.n?'▶ Continue lesson →':'▶ Start lesson →'):'Review lessons →';$('continueLesson').href=next?L.lessonURL(next.lesson,p.instrument):'lessons.html';
 drawProgress(progress);drawTrophies(progress);
}
function drawAssigned(){
 const progress=classroom.assignments.map(a=>{const lesson=a.kind==='activity'?L.unpack(a.config):L.templateLesson(a.lessonId);if(!lesson)return null;const mask=a.kind==='activity'?(a.completedMask??(a.mask===3?L.allMask(lesson):0)):a.mask;return {...a,lesson,mask,n:L.count(lesson,mask)};}).filter(Boolean);
 const next=progress.find(a=>a.n<a.lesson.steps.length),done=progress.reduce((n,a)=>n+a.n,0),total=progress.reduce((n,a)=>n+a.lesson.steps.length,0);
 $('heroTitle').textContent=next?next.title:progress.length?'You finished your assignments!':'No assignments yet';$('homeLessonProgress').hidden=!next&&!progress.length;
 $('heroDescription').textContent=next?next.lesson.objective:progress.length?'All caught up! Your teacher will assign your next lesson.':'Your next lesson will appear here when your teacher assigns it.';
 $('lessonProgress').max=next?next.lesson.steps.length:Math.max(1,total);$('lessonProgress').value=next?next.n:done;$('lessonProgressText').textContent=(next?next.n:done)+' of '+(next?next.lesson.steps.length:total)+' '+(next?.kind==='activity'?'activities completed':'steps completed');
 $('continueLesson').textContent=next?(next.n?'▶ Continue lesson →':'▶ Start lesson →'):'Review assignments →';$('continueLesson').href=next?assignedURL(next):'#assignments';$('continueLesson').hidden=!next&&!progress.length;
 const rows=$('assignmentRows');rows.replaceChildren();
 if(!progress.length)rows.append(emptyView('No lessons assigned yet. Your teacher will add your next lesson here.'));
 else {
  for(const [label,list] of [['Ready to play',progress.filter(x=>x.n<x.lesson.steps.length)],['Completed lessons',progress.filter(x=>x.n===x.lesson.steps.length)]]){
   if(!list.length)continue;const group=el('div','ub-lesson-group');group.append(el('h3','ub-group-label',label));for(const x of list)group.append(lessonRow(x,progress.indexOf(x),next));rows.append(group);
  }
 }
 drawProgress(progress);drawTrophies(progress);
}
function drawProgress(progress){
 const done=progress.reduce((n,x)=>n+x.n,0),total=progress.reduce((n,x)=>n+x.lesson.steps.length,0),complete=progress.filter(x=>x.n===x.lesson.steps.length).length,started=progress.filter(x=>x.n>0&&x.n<x.lesson.steps.length).length,pct=total?Math.round(done/total*100):0;
 $('overallProgress').textContent=done+' of '+total+' activities complete';
 $('overallPercent').textContent=total?pct+'%':'—';$('overallRing').style.setProperty('--completion',pct+'%');$('overallRing').setAttribute('aria-label',total?pct+' percent of activities complete':'No activities assigned');
 const metrics=$('progressMetrics');metrics.replaceChildren();for(const [value,label,kind] of [[complete,'Lessons completed','complete'],[started,'In progress','underway'],[progress.length-complete-started,'Not started','waiting']]){const box=el('div','ub-progress-metric '+kind);box.append(el('strong','',String(value)),el('span','',label));metrics.append(box);}
 const rows=$('progressRows');rows.replaceChildren();if(!progress.length)rows.append(emptyView('Your progress will appear here as you work on lessons.'));else for(const [i,x] of progress.entries())rows.append(lessonRow(x,i,null,false));
}
function drawTrophies(progress){
 progress=progress.filter(x=>UBRewards.choice(x.reward)!=='none');const earned=progress.filter(x=>x.n===x.lesson.steps.length).length;
 $('trophyCount').textContent=earned+' of '+progress.length+' rewards earned';
 const host=$('trophyList');host.replaceChildren();
 if(!progress.length){host.append(emptyView('Your trophies and badges will appear here when you finish rewarded assignments.'));return;}
 for(const [label,list] of [['Your rewards',progress.filter(x=>x.n===x.lesson.steps.length)],['Rewards to earn',progress.filter(x=>x.n<x.lesson.steps.length)]]){
  if(!list.length)continue;const group=el('section','ub-trophy-group');group.append(el('h3','ub-group-label',label));const grid=el('div','ub-trophy-grid');
  for(const x of list){const won=x.n===x.lesson.steps.length,card=el('a','ub-trophy-card'+(won?' earned':' locked'));card.href=lessonLink(x);const medal=el('div','ub-trophy-emblem');medal.innerHTML=UBRewards.artwork(x.reward,x.lesson.steps.length);
  card.append(medal,el('strong','',lessonName(x)),el('span','ub-trophy-status',won?'✓ '+(x.lesson.steps.length===1?'Badge':'Trophy')+' earned':x.n+' of '+x.lesson.steps.length+' activities'));grid.append(card);}
  group.append(grid);host.append(group);
 }
}
function drawActivities(){
 const grid=$('categoryButtons');grid.replaceChildren();
 for(const g of groups){
  const panel=el('section','ub-practice-group');panel.id='practice-'+g.key;panel.style.setProperty('--tint',g.tint);panel.style.setProperty('--accent',g.accent);panel.setAttribute('aria-label',g.title+' activities');
  const heading=el('h3','ub-category-heading');heading.tabIndex=-1;
  const src=window.UBCategoryArt?.[g.key];
  if(src){const art=el('img','ub-category-image');art.src=src;art.alt=g.title;art.decoding='async';heading.append(art);}else heading.textContent=g.title;
  const list=el('div','ub-practice-links');
  for(const [id,name,path,mode,description] of g.items){
   const link=el('a','ub-practice-link');link.href=S.link(path,p)+(mode?'&mode='+encodeURIComponent(mode):'')+(path==='student-play.html'?'&keyui=6&ribbon=1':path==='song-library.html'?'&ribbon=1':path==='listening-lab.html'?'&keyui=6':path==='student-fingering.html'?'&menu=2':path==='melody-maker.html'?'&editor=10':'');link.dataset.activity=id;link.title=description;
   const arrow=el('span','ub-practice-arrow','›');arrow.setAttribute('aria-hidden','true');link.append(el('span','',name),arrow);list.append(link);
  }
  panel.append(heading,list);grid.append(panel);
 }
}
function settingsUI(){S.apply(p,Object.fromEntries(settings.map(k=>[k,k])));$('chips').replaceChildren();for(let d=0;d<5;d++){const n=UB.pitch(d,p.instrument),on=S.pitches(p.pitches).includes(d),b=button((on?'✓ ':'')+n.solfege,()=>{const next=S.toggle(p,d);if(next===p){$('pitchHelp').textContent='Keep at least one note selected.';return;}p=next;saveSettings();$('chips').children[d].focus();});b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',n.solfege);b.style.background=on?n.color:'white';b.style.color=on&&d===4?'white':'#111';$('chips').append(b);}$('rhythmButtons').replaceChildren();for(const t of S.rhythmTypes){const on=S.rhythms(p.rhythms).includes(t),b=button('',()=>{const next=S.toggleRhythm(p,t);if(next===p){$('pitchHelp').textContent='Keep at least one sounding rhythm selected.';return;}p=next;saveSettings();$('rhythmButtons').children[S.rhythmTypes.indexOf(t)].focus();});b.innerHTML='<span class="rhythm-setting-symbol" aria-hidden="true">'+({ta:'♩',tadi:'♫',rest:'&#58597;',half:'&#xE1D3;',halfrest:'&#58596;'})[t]+'</span> '+S.rhythmNames[t]+(on?' ✓':'');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',S.rhythmNames[t]);$('rhythmButtons').append(b);}$('tempoValue').textContent=p.tempo;$('tempoDown').disabled=+p.tempo===50;$('tempoUp').disabled=+p.tempo===120;}
function saveSettings(){settingsUI();drawActivities();$('saved').textContent=S.save(store,p)?'Practice settings saved on this device.':'Settings travel with activity links.';}
$('tempoDown').onclick=()=>{p=S.normalize({...p,tempo:String(Math.max(50,+p.tempo-5))});saveSettings();};$('tempoUp').onclick=()=>{p=S.normalize({...p,tempo:String(Math.min(120,+p.tempo+5))});saveSettings();};for(const k of settings)$(k).addEventListener('change',()=>{p=S.normalize({...p,[k]:$(k).checked});saveSettings();});$('reset').onclick=()=>{p={...S.defaults,instrument:p.instrument};saveSettings();};
function clearArcadePlayer(){
 const host=$('arcadePlayer');if(host.firstChild)host.replaceChildren();host.hidden=true;
}
function renderArcadePlayer(playing){
 const host=$('arcadePlayer');$('arcadeGames').hidden=playing;
 if(!playing){clearArcadePlayer();return;}
 host.hidden=false;
 const url=S.link('pitch-runner.html',p)+'&embedded=1';
 if(host.firstElementChild?.getAttribute('src')===url)return;
 const frame=document.createElement('iframe');frame.title='Pitch Runner';frame.className='ub-arcade-frame';frame.setAttribute('allow','autoplay');frame.setAttribute('src',url);host.replaceChildren(frame);
}
function route(focus=false){
 const hash=location.hash||'',match=hash.match(/^#practice-(read|listen|play|create)$/);category=match?match[1]:null;
 const playing=hash==='#arcade-pitch-runner';
 const target=match?'practice':hash==='#supports'||hash==='#settings'||hash==='#vocabulary'?'settings':hash==='#practice'?'practice':(hash==='#arcade'||playing)?'arcade':hash==='#trophies'?'trophies':hash==='#myProgress'?'myProgress':hash==='#assignments'&&classroom?'assignments':'home';
 const hero=$('nextLessonHero'),bottom=$('studentProgressViews');
 hero.hidden=target!=='home';
 $('assignments').hidden=target!=='assignments';
 $('practice').hidden=target!=='practice';
 $('arcade').hidden=target!=='arcade';
 document.body.dataset.arcadePlaying=String(playing);
 renderArcadePlayer(playing);
 bottom.hidden=target!=='trophies'&&target!=='myProgress';
 $('trophies').hidden=target!=='trophies';
 $('myProgress').hidden=target!=='myProgress';
 $('settings').hidden=target!=='settings';
 $('dashboardPrivacy').hidden=target!=='settings';
 document.body.dataset.studentView=target;
 const headings={home:'Welcome, '+player+'!',assignments:'My Assignments',practice:'Free Practice',arcade:playing?'Pitch Runner':'Arcade',trophies:'Trophy Case',myProgress:'My Progress',settings:'Settings'};
 $('greeting').textContent=headings[target];
 for(const a of document.querySelectorAll('.ub-nav > a')){const h=a.getAttribute('href'),active=target==='home'?h==='student.html':target==='settings'?h==='#settings'||h==='#supports':h==='#'+target;if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 if(target==='practice')drawActivities();
 if(target==='settings'){$('supports').open=true;$('vocabulary').open=true;}
 if(focus){if(match){const dest=$('practice-'+match[1]);dest?.scrollIntoView?.({block:'start'});dest?.querySelector('h3')?.focus({preventScroll:true});}else{window.scrollTo({top:0,behavior:'instant'});$('greeting').focus({preventScroll:true});}}
}
function show(){$('welcome').hidden=true;$('dashboard').hidden=false;$('greeting').textContent='Welcome, '+player+'!';$('profileName').textContent=player;$('instrumentGreeting').textContent=icons[p.instrument]+' '+p.instrument;P.image($('currentAvatar'),avatar);drawLesson();saveSettings();try{history.replaceState(null,'','student.html'+(classroom?'?classroom=1':'')+(location.hash||''));}catch{}route();}
$('settingsNav').onclick=()=>{$('supports').open=true;$('vocabulary').open=true;};window.addEventListener('hashchange',()=>{if(entered&&!$('dashboard').hidden)route(true);});
window.addEventListener('pageshow',()=>{if(entered&&!$('dashboard').hidden){if(classroom)refreshClassroom();else drawLesson();route();}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&classroom&&entered&&!$('dashboard').hidden)refreshClassroom();});if(entered)show();else openSetup();
})();