(()=>{'use strict';
const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let busy=false,data=null,activeClass=new URLSearchParams(location.search).get('classId'),view=initialView(),recipient='',resourceSource='curriculum',selectedResource='',profile=null,classSkills=null,profileReturn='students';
function initialView(){const v=new URLSearchParams(location.search).get('view');return ['skills','assignments'].includes(v)?v:'students';}
async function api(body){const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{};const r=await fetch('/api/lms/teacher'+(body?'':'?refresh='+Date.now()),{...options,credentials:'same-origin',cache:'no-store'});let data;try{data=await r.json();}catch{throw Error('LMS API unavailable. Check the deployment.');}if(!r.ok){const e=Error(data.error||'Request failed.');e.status=r.status;throw e;}return data;}
function status(s){$('status').textContent=s;}
function signIn(){ classSkills=null;profile=null;view=initialView(); $('login').hidden=false;$('workspace').hidden=true;$('logout').hidden=true; }
function showCode(data){$('codeAlias').textContent='Student ID: '+data.alias;$('studentCode').textContent='PIN: '+data.code;$('copyStatus').textContent='';$('codeDialog').showModal();}
function button(label,fn,primary=false){const b=el('button',label);b.type='button';if(primary)b.className='primary';b.onclick=()=>act(fn);return b;}
async function act(fn){if(busy)return;busy=true;status('Working…');try{await fn();status('');}catch(e){if(e.status===401)signIn();status(e.message);}finally{busy=false;}}
async function refresh(){try{data=await api();}catch(e){signIn();data=null;if(e.status!==401)throw e;return;}if(view==='skills'){if(!data.classes.some(c=>c.id===activeClass))activeClass=data.classes[0]?.id||null;classSkills=activeClass?await api({action:'class-skills',classId:activeClass}):null;}render();}
function node(tag,cls,text){const n=el(tag,text);if(cls)n.className=cls;return n;}
function title(a){return a.kind==='activity'?a.title:data.lessons[a.lesson_id]||'Lesson';}
function applies(a,s){return !a.target_student_id||a.target_student_id===s.id;}
function mask(a,s){return data.progress.find(p=>p.student_id===s.id&&p.assignment_id===a.id)?.step_mask||0;}
function state(m){return m===3?'Complete':m?'In progress':'Not started';}
function pill(m){return node('span','state state-'+m,state(m));}
function anchor(label,href,cls=''){const a=node('a',cls,label);a.href=href;return a;}
function select(label,choices,value,change){const p=el('select');p.setAttribute('aria-label',label);for(const [v,t] of choices){const o=el('option',t);o.value=v;p.append(o);}p.value=value;p.onchange=()=>change(p.value);return p;}
function cell(tr,content,header=false){const td=el(header?'th':'td');if(header)td.scope='col';td.append(content);tr.append(td);return td;}
function table(headers){const wrap=node('div','scroll'),table=el('table'),head=el('thead'),row=el('tr'),body=el('tbody');headers.forEach(h=>cell(row,document.createTextNode(h),true));head.append(row);table.append(head,body);wrap.append(table);return {wrap,body};}
function studentAvatar(s,cls='teacher-roster-avatar'){const pic=node('span',cls);if(s.avatar_id&&typeof UBProfile!=='undefined'&&UBProfile.find(s.avatar_id))UBProfile.image(pic,s.avatar_id);else pic.textContent='👤';pic.removeAttribute('aria-label');pic.setAttribute('aria-hidden','true');return pic;}
function profileButton(s,c){
 const b=button(s.alias+(s.revoked_at?' (revoked)':''),async()=>{profileReturn=view==='skills'?'skills':'students';profile=await api({action:'student-profile',classId:c.id,studentId:s.id});view='profile';render();});b.className='teacher-student-link';b.setAttribute('aria-label','View learning profile for '+s.alias);return b;
}
function resultLabel(r){return ({note:'Note Detective',finger:({note:'Note to Fingering',finger:'Fingering to Note',build:'Build the Fingering'})[r.mode],rhythm:r.mode==='echo'?'Rhythm Echo':'Rhythm Detective',listen:({detect:'Pitch Detective',echo:'Pitch Echo',puzzle:'Melody Puzzle'})[r.mode],play:'Melody Challenge'})[r.activity]||r.activity;}
function drawPitchAnalysis(section,rows,domain='all'){
 rows=rows.filter(r=>domain==='all'||r.activity===(domain==='finger'?'finger':'note'));
 section.append(el('h3',domain==='finger'?'Fingering details':'Pitch details'),node('p','caption','First responses by activity, instrument and support conditions. Small samples are not evidence of mastery.'));
 if(!profile.pitchDetailsEnabled){section.append(node('p','notice','Apply migration 0008 to enable detailed pitch analysis. Existing results remain available.'));return;}
 const data=[];
 for(const r of rows){if(!['note','finger'].includes(r.activity)||!r.pitch_evidence)continue;try{for(const [degree,flags,answer,count] of JSON.parse(r.pitch_evidence))data.push({r,degree,flags,answer,count});}catch{}}
 if(!data.length){section.append(node('p','empty','No pitch-level evidence yet. Complete a new assigned Note Detective or Finger Finder run. Earlier scores are not included in this breakdown.'));return;}
 const filters=node('div','teacher-pitch-filters'),content=node('div','teacher-pitch-content'),keys=[...new Set(data.map(x=>x.r.activity+'|'+x.r.mode+'|'+x.r.instrument))],names=['Do','Re','Mi','Fa','Sol'],colors=['#EB2427','#F6851F','#FBED1B','#8CC63F','#00805E'];
 let selected=keys[0],support='all';
 const labelFor=k=>{const [activity,mode,instrument]=k.split('|');return resultLabel({activity,mode})+' · '+instrument;};
 const supportLabel=f=>[(f&1)?'Color shown':'No color',(f&2)?'Labels shown':'No labels',(f&4)?'Audio hint requested':(f&8)?'Audio available, not requested':'No audio hint'].join(' · ');
 const taskLabel=node('label','field'),supportLabelEl=node('label','field');
 const task=select('Activity and instrument',keys.map(k=>[k,labelFor(k)]),selected,v=>{selected=v;support='all';draw();});
 const choice=el('select');choice.setAttribute('aria-label','Supports used before first response');choice.onchange=()=>{support=choice.value;draw();};taskLabel.append(el('span','Activity and instrument'),task);supportLabelEl.append(el('span','Supports'),choice);filters.append(taskLabel,supportLabelEl);section.append(filters,content);
 function draw(){
  const eligible=data.filter(x=>x.r.activity+'|'+x.r.mode+'|'+x.r.instrument===selected),flags=[...new Set(eligible.map(x=>x.flags))].sort((a,b)=>a-b);
  choice.replaceChildren();for(const [v,label] of [['all','All support conditions (mixed)',],...flags.map(f=>[String(f),supportLabel(f)])]){const o=el('option',label);o.value=v;choice.append(o);}choice.value=support;
  const items=eligible.filter(x=>support==='all'||x.flags===Number(support)),grid=node('div','teacher-pitch-grid');content.replaceChildren();
  if(support==='all'&&flags.length>1)content.append(node('p','caption','Mixed support conditions: select a specific condition to compare like with like.'));
  for(let d=0;d<5;d++){const list=items.filter(x=>x.degree===d),total=list.reduce((n,x)=>n+x.count,0),correct=list.reduce((n,x)=>n+(x.answer===d?x.count:0),0),card=node('div','teacher-pitch-card'),tag=node('strong','teacher-pitch-name',names[d]);tag.style.background=colors[d];tag.style.color=d===4?'white':'#14263e';card.append(tag,node('strong','teacher-pitch-value',total?Math.round(correct/total*100)+'%':'—'),node('span','caption',total?correct+' / '+total+' correct':'Not assessed'));
   if(total){const meter=el('progress');meter.max=total;meter.value=correct;meter.setAttribute('aria-label',names[d]+' first-response accuracy');card.append(meter);const wrong=new Map();for(const x of list)if(x.answer!==d&&x.answer>=0)wrong.set(x.answer,(wrong.get(x.answer)||0)+x.count);if(wrong.size)card.append(node('small','caption','Incorrect choices: '+[...wrong].sort((a,b)=>b[1]-a[1]).map(([a,n])=>names[a]+' ('+n+')').join(', ')));}
   grid.append(card);
  }
  content.append(grid,node('p','caption','Color and labels indicate any exposure before the first answer. An audio hint is a request to hear the target, not proof the student heard it. Build-the-fingering records correctness without interpreting an incorrect fingering as another pitch.'));
  const breakdown=node('div','teacher-pitch-breakdown');breakdown.append(el('h4','Support conditions'));for(const f of flags){const list=eligible.filter(x=>x.flags===f),total=list.reduce((n,x)=>n+x.count,0),correct=list.reduce((n,x)=>n+(x.answer===x.degree?x.count:0),0),row=node('div','teacher-pitch-condition');row.append(node('span','',supportLabel(f)),node('strong','',correct+' / '+total+' · '+Math.round(correct/total*100)+'%'));breakdown.append(row);}content.append(breakdown);
 }
 draw();
}
function drawRhythmAnalysis(section,rows){
 section.append(el('h3','Rhythm-level analysis'),node('p','caption','First responses to four-beat patterns. Rhythm reading and rhythm reproduction are reported separately.'));
 if(!profile.rhythmDetailsEnabled){section.append(node('p','notice','Apply migration 0009 to enable detailed rhythm analysis. Existing results remain available.'));return;}
 const data=[],names=['Ta','Ta-di','Quarter rest','Ta-a','Half rest'],symbols=['♩','♫','\uE4E5','\uE1D3','\uE4E4'];
 for(const r of rows){if(r.activity!=='rhythm'||!r.rhythm_evidence)continue;try{for(const [target,answer,extra,flags,tempo] of JSON.parse(r.rhythm_evidence))data.push({mode:r.mode,target,answer,extra,flags,tempo});}catch{}}
 if(!data.length){section.append(node('p','empty','No detailed rhythm evidence yet. Complete a new assigned Rhythm Detective or Rhythm Echo run.'));return;}
 const filters=node('div','teacher-pitch-filters'),content=node('div','teacher-pitch-content'),modes=[...new Set(data.map(x=>x.mode))];let mode=modes[0],condition='all';
 const modeLabel=m=>m==='echo'?'Rhythm Echo':'Rhythm Detective',describe=(f,t)=>mode==='echo'?t+' BPM · '+((f&4)?'Audible beat guide on':'Audible beat guide off')+' · Visual cues shown':[(f&1)?'Syllables shown':'No syllable labels',(f&2)?'Playback requested · '+t+' BPM'+((f&4)?' · audible beat guide':''):'No playback requested'].join(' · ');
 const key=x=>x.flags+'|'+((x.mode==='echo'||x.flags&2)?x.tempo:0);
 const taskLabel=node('label','field'),supportLabel=node('label','field'),choice=el('select');choice.setAttribute('aria-label','Rhythm support and tempo condition');choice.onchange=()=>{condition=choice.value;draw();};
 taskLabel.append(el('span','Activity'),select('Rhythm activity',modes.map(m=>[m,modeLabel(m)]),mode,v=>{mode=v;condition='all';draw();}));supportLabel.append(el('span','Supports and tempo'),choice);filters.append(taskLabel,supportLabel);section.append(filters,content);
 function maskFor(pattern){let mask=0;for(let i=0;i<4;i++){const t=+pattern[i];if(t===0||t===3)mask|=1<<(2*i);if(t===1)mask|=3<<(2*i);}return mask;}
 const complete=x=>x.mode==='detect'?x.target===x.answer:x.answer===maskFor(x.target)&&x.extra===0;
 const tokenWidth=t=>t===3||t===4?2:1;
 function tokenCorrect(x,i,t){const width=tokenWidth(t);if(x.mode==='detect')return x.target.slice(i,i+width)===x.answer.slice(i,i+width);const slotMask=((1<<(width*2))-1)<<(i*2),beatMask=((1<<width)-1)<<i;return (x.answer&slotMask)===(maskFor(x.target)&slotMask)&&!(x.extra&beatMask);}
 function draw(){
  const eligible=data.filter(x=>x.mode===mode),conditions=[...new Set(eligible.map(key))];choice.replaceChildren();
  for(const [v,label] of [['all','All conditions (mixed)'],...conditions.map(k=>{const [f,t]=k.split('|').map(Number);return [k,describe(f,t)];})]){const o=el('option',label);o.value=v;choice.append(o);}choice.value=condition;
  const items=eligible.filter(x=>condition==='all'||key(x)===condition),grid=node('div','teacher-pitch-grid'),total=items.length,correct=items.filter(complete).length;
  content.replaceChildren(node('p','caption',correct+' / '+total+' full patterns correct on first response'+(condition==='all'&&conditions.length>1?' · mixed support/tempo conditions':'')));
  const counts=names.map(()=>({correct:0,total:0,wrong:new Map()}));
  for(const x of items)for(let i=0;i<4;i++){const t=+x.target[i];if(t===5)continue;const v=counts[t];v.total++;if(tokenCorrect(x,i,t))v.correct++;else if(mode==='detect'){const answer=+x.answer[i];const label=answer===5?'Continuation of previous symbol':names[answer];v.wrong.set(label,(v.wrong.get(label)||0)+1);}}
  counts.forEach((v,i)=>{const card=node('div','teacher-pitch-card teacher-rhythm-card'),tag=node('div','teacher-rhythm-symbol');tag.append(node('span','teacher-rhythm-glyph'+(i>=2?' bravura':''),symbols[i]),el('strong',names[i]));card.append(tag,node('strong','teacher-pitch-value',v.total?Math.round(v.correct/v.total*100)+'%':'—'),node('span','caption',v.total?v.correct+' / '+v.total+' '+(mode==='echo'?'tap patterns matched':'matched'):'Not assessed'));if(v.total){const meter=el('progress');meter.max=v.total;meter.value=v.correct;meter.setAttribute('aria-label',names[i]+' match rate');card.append(meter);if(v.wrong.size)card.append(node('small','caption','At this position: '+[...v.wrong].sort((a,b)=>b[1]-a[1]).map(([a,n])=>a+' ('+n+')').join(', ')));}grid.append(card);});
  content.append(grid,node('p','caption',mode==='detect'?'Each target symbol is compared with the selected pattern at the same beat position, including both beats of a half note/rest. This is position-level evidence from a pattern choice, not an isolated symbol test.':'Each symbol is matched against its expected tap onsets using the activity’s ±0.20-beat tolerance and extra taps in its beat window. Ta-a duration cannot be measured by tapping; rests measure absence of taps. Extra taps are assigned by beat position, not inferred intent.'));
  const breakdown=node('div','teacher-pitch-breakdown');breakdown.append(el('h4','Support and tempo conditions'));for(const k of conditions){const [f,t]=k.split('|').map(Number),list=eligible.filter(x=>key(x)===k),n=list.filter(complete).length,row=node('div','teacher-pitch-condition');row.append(node('span','',describe(f,t)),node('strong','',n+' / '+list.length+' patterns · '+Math.round(n/list.length*100)+'%'));breakdown.append(row);}content.append(breakdown);
 }
 draw();
}
function drawTrends(section,rows){
 const T=window.UBPerformanceTrends;section.append(el('h3','Performance over time'),node('p','caption','Compare repeated runs within the same activity, instrument and task settings. The most recent 100 recorded runs are available; earlier data is not deleted.'));
 if(!rows.length){section.append(node('p','empty','Complete scored activities to begin a performance history.'));return;}
 const keys=[...new Set(rows.map(T.key))],filters=node('div','teacher-trend-filters'),panel=node('div','teacher-trend-panel'),controls={};
 let activity=keys[0],metric='run',task='',condition='',days=0;
 function field(id,label,change){const l=node('label','field'),s=el('select');s.setAttribute('aria-label',label);s.onchange=()=>change(s.value);l.append(el('span',label),s);filters.append(l);controls[id]=s;return s;}
 function options(id,list,value){const s=controls[id];s.replaceChildren();for(const [v,t] of list){const o=el('option',t);o.value=v;s.append(o);}s.value=value;}
 field('activity','Activity and instrument',v=>{activity=v;metric='';task='';condition='';draw();});
 field('metric','Skill or measure',v=>{metric=v;task='';condition='';draw();});
 field('task','Task settings',v=>{task=v;condition='';draw();});
 field('condition','Support conditions',v=>{condition=v;draw();});
 field('days','Date range',v=>{days=Number(v);draw();});
 section.append(filters,panel);
 const fmt=v=>v===null?'—':Math.round(v)+'%',date=stamp=>new Date(stamp).toISOString().slice(0,10),short=stamp=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(stamp);
 function svgChart(points){
  const outer=node('div','teacher-trend-chart'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 720 275');svg.setAttribute('role','img');svg.setAttribute('aria-label','Accuracy across '+points.length+' recorded runs, earliest to latest. Exact values are in the table below.');
  const make=(tag,attrs,text)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(text!==undefined)x.textContent=text;return x;},left=48,right=690,top=18,bottom=224,x=i=>points.length===1?(left+right)/2:left+i*(right-left)/(points.length-1),y=v=>bottom-v*(bottom-top)/100;
  for(const v of [0,25,50,75,100]){svg.append(make('line',{x1:left,y1:y(v),x2:right,y2:y(v),stroke:'#dce5ef','stroke-width':1}),make('text',{x:left-9,y:y(v)+4,'text-anchor':'end',fill:'#52677c','font-size':12},v+'%'));}
  const goals=points.map((p,i)=>Number.isFinite(p.goal)?[x(i),y(p.goal)]:null);if(goals.every(Boolean)){if(goals.length>1)svg.append(make('polyline',{points:goals.map(a=>a.join(',')).join(' '),fill:'none',stroke:'#b96b12','stroke-width':2,'stroke-dasharray':'6 5'}));for(const [gx,gy] of goals)svg.append(make('rect',{x:gx-3,y:gy-3,width:6,height:6,fill:'#b96b12'}));}
  if(points.length>1)svg.append(make('polyline',{points:points.map((p,i)=>x(i)+','+y(p.percent)).join(' '),fill:'none',stroke:'#2459c4','stroke-width':3,'stroke-linejoin':'round'}));
  for(const [i,p] of points.entries()){const circle=make('circle',{cx:x(i),cy:y(p.percent),r:points.length>35?3:5,fill:'#2459c4',stroke:'white','stroke-width':1.5});circle.append(make('title',{},date(p.stamp)+' · '+fmt(p.percent)+' · '+p.title));svg.append(circle);}
  const tickIds=[...new Set(Array.from({length:Math.min(5,points.length)},(_,i)=>Math.round(i*(points.length-1)/Math.max(1,Math.min(5,points.length)-1))))];for(const i of tickIds){svg.append(make('text',{x:x(i),y:bottom+19,'text-anchor':i===0&&points.length>1?'start':i===points.length-1&&points.length>1?'end':'middle',fill:'#52677c','font-size':11},short(points[i].stamp)));}
  svg.append(make('text',{x:(left+right)/2,y:266,'text-anchor':'middle',fill:'#52677c','font-size':11},'Recorded runs in order (UTC dates)'));outer.append(svg);return outer;
 }
 function draw(){
  const eligible=rows.filter(r=>T.key(r)===activity),metrics=T.metrics(eligible[0]);if(!metrics.some(([v])=>v===metric))metric=metrics[0][0];
  const tasks=[...new Set(eligible.map(T.task))];if(!tasks.includes(task))task=tasks[0];
  const taskRows=eligible.filter(r=>T.task(r)===task),conditions=[...new Set(taskRows.flatMap(r=>T.observations(r,metric).map(o=>o.condition)))];if(!conditions.includes(condition))condition=conditions[0]||'';
  options('activity',keys.map(k=>{const r=rows.find(x=>T.key(x)===k);return [k,resultLabel(r)+' · '+(r.instrument||'Unknown instrument')];}),activity);options('metric',metrics,metric);options('task',tasks.map(t=>[t,t]),task);options('condition',conditions.length?conditions.map(c=>[c,c]):[['','No evidence for this skill']],condition);options('days',[['0','All available runs'],['7','Last 7 days'],['30','Last 30 days'],['90','Last 90 days']],String(days));
  const points=T.series(eligible,metric,task,condition,days),comparable=!!condition&&!condition.includes('may vary')&&!condition.includes('not recorded')&&task!=='Settings unavailable',summary=T.summary(points,comparable);panel.replaceChildren();
  if(!points.length){panel.append(node('p','empty','No recorded evidence for this selection and date range.'));return;}
  const metricsRow=node('div','metrics teacher-trend-metrics');for(const [v,label] of [[fmt(summary.latest),'Latest recorded result'],[fmt(summary.average),'Weighted accuracy'],[String(points.length),'Recorded runs'],[summary.goals?summary.met+' / '+summary.goals:'—','Runs meeting goal']]){const m=node('div','metric');m.append(el('strong',v),el('span',label));metricsRow.append(m);}panel.append(metricsRow);
  if(!comparable)panel.append(node('p','caption','Support usage is mixed or unrecorded for this measure. Select a specific skill and support condition for a more comparable view.'));
  const legend=node('div','teacher-trend-legend');legend.append(node('span','teacher-trend-actual','● Recorded accuracy'));if(summary.goals)legend.append(node('span','teacher-trend-goal','▪ Teacher-defined goal'));panel.append(legend,svgChart(points));
  if(points.length===1)panel.append(node('p','caption','One recorded run so far. Additional runs are needed to examine changes over time.'));
  if(summary.earlier!==null){const delta=summary.recent-summary.earlier,box=node('div','teacher-trend-comparison');box.append(el('strong','Earlier three vs. latest three runs'),node('span','',fmt(summary.earlier)+' → '+fmt(summary.recent)+' ('+(delta>0?'+':'')+Math.round(delta)+' percentage points)'),node('small','caption','Weighted by questions or symbols assessed. Descriptive comparison, not a mastery determination.'));panel.append(box);}
  else if(comparable)panel.append(node('p','caption','Six comparable runs are needed for an earlier-three versus latest-three comparison.'));
  if(!summary.goals)panel.append(node('p','caption','Activity-wide goals are not applied to individual pitch, rhythm or support-filtered results.'));
  const details=el('details');details.append(el('summary','View exact recorded results'));const {wrap,body}=table(['Recorded date (UTC)','Assignment','Result','Accuracy','Goal']);for(const p of [...points].reverse()){const tr=el('tr');cell(tr,document.createTextNode(date(p.stamp)));cell(tr,document.createTextNode(p.title+' · Activity '+(p.step+1)));cell(tr,document.createTextNode(metric==='melody'||metric==='rhythm'?fmt(p.percent):p.n+' / '+p.d));cell(tr,document.createTextNode(fmt(p.percent)));cell(tr,document.createTextNode(Number.isFinite(p.goal)?p.goal+'%':'—'));body.append(tr);}details.append(wrap);panel.append(details);
 }
 draw();
}
function overviewCards(host,domains,isClass,openDomain){
 const grid=node('div','teacher-overview-grid'),colors=['#eb2427','#f6851f','#fbed1b','#8cc63f','#00805e'],rhythmGlyph=['♩','♫','\uE4E5','\uE1D3','\uE4E4'];
 const fmt=v=>v===null?'—':Math.round(v)+'%';
 for(const d of domains){
  const card=node('article','teacher-overview-card domain-'+d.id),head=node('div','teacher-overview-card-head'),icon=node('span','teacher-overview-icon',d.id==='pitch'?'♪':d.id==='rhythm'?'♩':'●'),copy=node('div','teacher-overview-title');
  icon.setAttribute('aria-hidden','true');copy.append(el('h3',d.title),node('small','caption',d.subtitle));head.append(icon,copy);
  const score=node('div','teacher-overview-score');score.append(el('strong',fmt(d.percent)),node('span','caption',d.percent===null?'No evidence yet':isClass?d.assessed+' of '+d.total+' students assessed':d.n+' of '+d.d+' matched'));
  const meter=el('progress');meter.max=100;meter.value=d.percent??0;meter.setAttribute('aria-label',d.title+' recorded match rate');if(d.percent===null)meter.hidden=true;
  const items=node('div','teacher-overview-items');
  for(const [i,v] of d.items.entries()){
   const item=node('div','teacher-overview-item'),label=node('div','teacher-overview-item-label');
   if(d.id==='rhythm'){const sym=node('span','teacher-overview-glyph'+(i>=2?' bravura':''),rhythmGlyph[i]);sym.setAttribute('aria-hidden','true');label.append(sym);}else{const swatch=node('span','teacher-overview-dot');swatch.style.background=colors[i];swatch.setAttribute('aria-hidden','true');label.append(swatch);}
   label.append(el('span',v.label));const value=node('strong',v.percent===null?'teacher-overview-unassessed':'',fmt(v.percent)),sample=node('small','caption',v.percent===null?'Not assessed':isClass?v.assessed+'/'+v.total+' students':v.n+'/'+v.d+' matched');item.append(label,value,sample);items.append(item);
  }
  const action=el('button','View '+d.title.toLowerCase()+' details →');action.type='button';action.className='teacher-overview-link';action.onclick=()=>openDomain(d.id);
  card.append(head,score,meter,items,action);grid.append(card);
 }
 host.append(grid);
}
function drillPanel(host,items){
 const panel=node('div','teacher-overview-drill'),header=node('div','teacher-overview-drill-head'),title=el('h3',''),close=el('button','Close details'),body=node('div','teacher-overview-drill-body');
 title.tabIndex=-1;close.type='button';close.onclick=()=>{panel.hidden=true;body.replaceChildren();last?.focus();};header.append(title,close);panel.append(header,body);panel.hidden=true;host.append(panel);let last=null;
 return function open(id){const item=items.find(x=>x.id===id);if(!item)return;last=document.activeElement;title.textContent=item.label;body.replaceChildren();item.render(body);panel.hidden=false;title.focus();};
}
function lazyDetails(host,label,render){const d=el('details'),s=el('summary',label),body=node('div','teacher-overview-extra-body');d.className='teacher-overview-extra';d.append(s,body);d.addEventListener('toggle',()=>{if(d.open&&!body.dataset.ready){render(body);body.dataset.ready='1';}});host.append(d);}
function drawClassSkills(section,c,active){
 section.classList.add('teacher-overview-section');
 const heading=node('div','teacher-overview-heading'),copy=node('div','');copy.append(el('h2','Classroom skills'),node('p','caption','A quick look at how your students are doing.'));heading.append(copy,anchor('+ Create activity','teacher-studio.html?classId='+encodeURIComponent(c.id),'teacher-action primary'));section.append(heading);
 if(!classSkills||classSkills.classId!==c.id){section.append(node('p','notice','Refresh the classroom to load the skills report.'));return;}
 if(!classSkills.resultsEnabled){section.append(node('p','notice','Performance history is not enabled. Apply migration 0007.'));return;}
 const all=classSkills.results.filter(r=>active.some(s=>s.id===r.student_id)),overview=window.UBSkillOverview.classroom(active,all),main=node('div','teacher-overview-main');section.append(main);
 const covered=overview.learners.filter(l=>l.domains.some(d=>d.percent!==null)).length;
 main.append(node('p','teacher-overview-context',active.length+' active students · '+covered+' with detailed skill evidence'));
 const drillHost=node('div','teacher-overview-drill-host');const open=drillPanel(drillHost,[...window.UBSkillOverview.domains.map(d=>({id:d.id,label:d.title+' · detailed report',render:body=>drawClassSkillDetails(body,c,active,d.id)})),{id:'all',label:'Activity reports and reinforcement',render:body=>drawClassSkillDetails(body,c,active)}]);
 overviewCards(main,overview.summary,true,open);main.append(node('p','caption teacher-overview-note','Broad practice match rates across recorded supports and tasks. Class averages weight each assessed student equally. Fingerings use each student’s current instrument; blank means no detailed evidence.'),drillHost);
 const students=node('div','teacher-overview-roster'),row=node('div','section-heading');row.append(el('h3','Students at a glance'));students.append(row);
 if(!active.length)students.append(node('p','empty','No active students yet.'));else{
  const {wrap,body}=table(['Student','Pitches','Rhythms','Fingerings']);wrap.classList.add('teacher-overview-table');
  for(const l of overview.learners){const tr=el('tr'),identity=node('div','teacher-overview-student');const info=node('div','teacher-overview-student-copy');info.append(profileButton(l.student,c),node('small','caption',l.student.instrument||'Instrument not selected'));identity.append(studentAvatar(l.student,'teacher-roster-avatar small'),info);cell(tr,identity);for(const d of l.domains){const v=node('div','teacher-overview-table-value');v.append(el('strong',d.percent===null?'—':Math.round(d.percent)+'%'),node('small','caption',d.percent===null?'No evidence':d.d+' items'));cell(tr,v);}body.append(tr);}students.append(wrap);
 }section.append(students);
 const advanced=el('button','Open all activity reports and reinforcement →');advanced.type='button';advanced.className='teacher-overview-link teacher-overview-advanced';advanced.onclick=()=>open('all');section.append(advanced,node('p','caption teacher-overview-note','Latest '+classSkills.limitPerStudent+' runs per active student. Open a detailed report to compare supports, tempos, individual activities and review thresholds.'));
}
function renderProfile(section,c,assignments){
 const s=profile.student,rows=profile.results,assigned=assignments.filter(a=>applies(a,s)),complete=assigned.filter(a=>mask(a,s)===3).length;
 const top=node('div','teacher-profile-heading'),copy=node('div','teacher-profile-copy'),identity=studentAvatar(s,'teacher-profile-icon teacher-roster-avatar');
 identity.setAttribute('aria-hidden','true');copy.append(node('div','eyebrow','STUDENT LEARNING PROFILE'),el('h2','Student '+s.alias),node('p','caption',(s.instrument||'Instrument not selected')+' · '+c.label+(s.revoked_at?' · Access revoked':'')));top.append(identity,copy,button(profileReturn==='skills'?'← Classroom skills':'← Student roster',async()=>{if(profileReturn==='skills')classSkills=await api({action:'class-skills',classId:c.id});view=profileReturn;profile=null;render();}));section.append(top);
 section.classList.add('teacher-overview-section');
 const bar=node('div','teacher-profile-overview-bar'),status=node('div','teacher-overview-context');
 status.textContent=complete+' of '+assigned.length+' assignments completed · '+profile.count+' recorded runs';bar.append(status);
 if(!s.revoked_at)bar.append(anchor('+ Create targeted activity','teacher-studio.html?classId='+encodeURIComponent(c.id)+'&studentId='+encodeURIComponent(s.id),'teacher-action primary'));section.append(bar);
 if(!profile.resultsEnabled){section.append(node('p','notice','Performance history is not enabled. Apply database migration 0007. Existing completion tracking still works.'));return;}
 const main=node('div','teacher-overview-main');main.append(el('h3','Skills at a glance'));section.append(main);
 const drillHost=node('div','teacher-overview-drill-host'),open=drillPanel(drillHost,[{id:'pitch',label:'Pitch recognition · detailed report',render:body=>drawPitchAnalysis(body,rows,'pitch')},{id:'rhythm',label:'Rhythm · detailed report',render:body=>drawRhythmAnalysis(body,rows)},{id:'finger',label:'Fingerings · detailed report',render:body=>drawPitchAnalysis(body,rows,'finger')}]);
 overviewCards(main,window.UBSkillOverview.student(rows,s.instrument),false,open);main.append(node('p','caption teacher-overview-note','Broad first-response match rates across recorded supports and tasks. Fingerings reflect the current instrument. Blank means no detailed evidence; these are practice results, not physical instrument proficiency.'),drillHost);
 const extras=node('div','teacher-overview-extras');extras.append(el('h3','More about learning'));
 lazyDetails(extras,'Performance over time',body=>drawTrends(body,rows));
 lazyDetails(extras,'Activity scores and goals',section=>{if(!rows.length){section.append(node('p','empty','No scored runs yet.'));return;}
 section.append(el('h3','Activity performance'),node('p','caption','Recorded run scores, including retries. These may mix supports and task settings.'));
 const skills=node('div','teacher-skill-list'),groups=new Map();
 function add(label,n,d){const v=groups.get(label)||{n:0,d:0,runs:0};v.n+=n;v.d+=d;v.runs++;groups.set(label,v);}
 for(const r of rows){if(r.activity==='play'){add('Melody Challenge · melody',r.pitch,100);add('Melody Challenge · rhythm',r.rhythm,100);}else add(resultLabel(r),r.correct,r.total);}
 for(const [label,v] of groups){const pct=Math.round(v.n/v.d*100),row=node('div','teacher-skill-row'),head=node('div','teacher-skill-heading'),meter=el('progress');head.append(el('strong',label),node('span','',pct+'%'));meter.max=100;meter.value=pct;meter.setAttribute('aria-label',label+' accuracy');row.append(head,meter,node('small','caption',v.runs+' recorded '+(v.runs===1?'run':'runs')+(label.startsWith('Melody Challenge')?' · mean accuracy':' · first-attempt accuracy')));skills.append(row);}section.append(skills);

 });
 lazyDetails(extras,'Recent activity history',section=>{if(!rows.length){section.append(node('p','empty','No recorded runs yet.'));return;}
 section.append(el('h3','Recent activity'));
 const {wrap,body}=table(['Activity','Assignment','Result','Goal','Recorded (UTC)']);for(const r of rows){const tr=el('tr'),passed=r.activity==='play'?r.pitch>=r.goal&&r.rhythm>=r.goal:r.correct*100>=r.goal*r.total;cell(tr,el('strong',resultLabel(r)));cell(tr,document.createTextNode(r.title+' · Activity '+(r.step+1)));cell(tr,document.createTextNode(r.activity==='play'?'Melody '+r.pitch+'% · Rhythm '+r.rhythm+'%':r.correct+' / '+r.total+' ('+Math.round(r.correct/r.total*100)+'%)'));cell(tr,node('span','state '+(passed?'state-3':'state-1'),r.goal+'% · '+(passed?'Met':'Practice')));cell(tr,document.createTextNode(r.created_at));body.append(tr);}section.append(wrap);
 });section.append(extras,node('p','caption teacher-overview-note','Latest 100 recorded runs. Earlier scores without detailed evidence remain available in activity scores and history.'));
}
function drawClassSkillDetails(section,c,active,domain='all'){
 const T=window.UBPerformanceTrends,K=window.UBClassSkills,P=window.UBTargetedPractice;
 section.append(node('p','caption','Compare similar tasks and supports, then plan reinforcement for selected students.'));
 if(!classSkills||classSkills.classId!==c.id){section.append(node('p','notice','Refresh the classroom to load the skills report.'));return;}
 if(!classSkills.resultsEnabled){section.append(node('p','notice','Performance history is not enabled. Apply migration 0007.'));return;}
 const domainSpec=window.UBSkillOverview.domains.find(d=>d.id===domain);const all=classSkills.results.filter(r=>active.some(s=>s.id===r.student_id)&&(!domainSpec||domainSpec.activities.includes(r.activity)));
 section.append(node('p','caption','Up to the latest '+classSkills.limitPerStudent+' runs per active student · '+all.length+' runs in this view. Revoked accounts excluded.'));
 if(!all.length){section.append(node('p','empty','No scored activity results yet. Assign a scored activity and have students complete a run.'));return;}
 const keys=[...new Set(all.map(K.activityKey))],filters=node('div','teacher-trend-filters'),host=node('div','teacher-class-skill-report'),controls={};
 let activity=keys[0],instrument='',task='',detail='',condition='',days=0,threshold=70;
 function field(id,label,change){const l=node('label','field'),s=el('select');s.setAttribute('aria-label',label);s.onchange=()=>{change(s.value);draw();};l.append(el('span',label),s);filters.append(l);controls[id]=s;}
 function options(id,list,value){const s=controls[id];s.replaceChildren();for(const [v,t] of list){const o=el('option',t);o.value=v;s.append(o);}s.value=value;}
 field('activity','Activity',v=>{activity=v;instrument='';task='';detail='';condition='';});
 field('instrument','Instrument',v=>{instrument=v;task='';condition='';});
 field('task','Task settings',v=>{task=v;condition='';});
 field('detail','Measure',v=>{detail=v;condition='';});
 field('condition','Support condition',v=>{condition=v;});
 field('days','Date range',v=>{days=Number(v);});
 field('threshold','Review threshold',v=>{threshold=Number(v);});
 section.append(filters,host);
 function draw(){
  const activityRows=all.filter(r=>K.activityKey(r)===activity),example=activityRows[0],fingering=example.activity==='finger';
  const insts=[...new Set([...active.map(s=>s.instrument),...activityRows.map(r=>r.instrument)].filter(Boolean))].sort(),instOptions=[...(!fingering?[['all','All instruments']]:[]),...insts.map(i=>[i,i])];
  if(!instOptions.some(([v])=>v===instrument))instrument=fingering?(activityRows[0].instrument||insts[0]):'all';
  const roster=active.filter(s=>instrument==='all'||s.instrument===instrument),eligible=activityRows.filter(r=>(instrument==='all'||r.instrument===instrument)&&roster.some(s=>s.id===r.student_id)),tasks=[...new Set(eligible.map(T.task))];if(!tasks.includes(task))task=tasks[0]||'';
  const taskRows=eligible.filter(r=>T.task(r)===task),supports=K.conditions(taskRows,'detail'),details=K.columns(example,true),modeOptions=[['overall','Activity-wide accuracy'],...(details.length?[['detail','Individual skills · by support']]:[])];
  if(!modeOptions.some(([v])=>v===detail))detail=supports.length?'detail':'overall';
  const cols=K.columns(example,detail==='detail'),conditions=K.conditions(taskRows,cols[0]?.[0]);if(!conditions.includes(condition))condition=conditions[0]||'';
  options('activity',keys.map(k=>[k,resultLabel(all.find(r=>K.activityKey(r)===k))]),activity);options('instrument',instOptions,instrument);options('task',tasks.length?tasks.map(t=>[t,t]):[['','No recorded task settings']],task);options('detail',modeOptions,detail);options('condition',conditions.length?conditions.map(v=>[v,v]):[['','No evidence for this condition']],condition);options('days',[['0','All available runs'],['7','Last 7 days'],['30','Last 30 days'],['90','Last 90 days']],String(days));options('threshold',[50,60,70,80,90,100].map(v=>[String(v),v+'%']),String(threshold));
  const filtered=K.dateFilter(taskRows,days),report=K.report(roster,filtered,cols,condition,threshold),has=report.learners.filter(s=>s.cells.some(Boolean)).length;host.replaceChildren();
  const fmt=v=>v==null?'—':Number(v.toFixed(1))+'%',summary=node('div','metrics teacher-trend-metrics');
  for(const [v,label] of [[has+' / '+roster.length,'Students with evidence'],[String(filtered.filter(r=>T.observations(r,cols[0]?.[0]).some(o=>o.condition===condition)).length),'Matching activity runs'],[String(report.groups.filter(g=>g.below>0).length),'Measures with results below threshold'],[threshold+'%','Review threshold']]){const m=node('div','metric');m.append(el('strong',v),el('span',label));summary.append(m);}host.append(summary);
  host.append(node('p','caption','Class averages weight each assessed student equally; each student’s score is weighted by assessed questions or symbols. The review threshold is a descriptive filter, not a proficiency standard or the assigned goal.'));
  if(detail!=='detail')host.append(node('p','caption','Overall activity scores may mix support conditions. Choose individual skills for condition-specific comparisons where evidence is available.'));
  if(instrument!=='all')host.append(node('p','caption','Instrument-specific reports include active students currently assigned to this instrument and only runs recorded on that instrument.'));
  const grid=node('div','teacher-class-skill-grid'),targetPanel=node('div','teacher-target-panel');
  function targetSkill(g,i){
   const lesson=P.plan(taskRows[0],g.id,condition,threshold);if(!lesson)return;
   const name=g.label,step=lesson.steps[0],selected=new Set(),suggested=report.learners.filter(l=>P.suggestion(l.cells[i],threshold));targetPanel.replaceChildren();targetPanel.hidden=false;
   const head=node('div','section-heading');const h=el('h3','Plan reinforcement · '+name);h.tabIndex=-1;head.append(h,button('Close',async()=>{targetPanel.hidden=true;targetPanel.replaceChildren();}));targetPanel.append(head,node('p','caption','Choose recipients, then review the draft in Teacher Studio. No assignments are created yet.'));
   const config=node('div','teacher-target-config');config.append(el('strong',lesson.title),el('p',step.task),node('small','caption',step.practice.questions+' questions · '+step.practice.goal+'% initial goal · '+(step.a==='rhythm'?step.p.tempo+' BPM · ':'')+'Edit all settings in Teacher Studio.'));targetPanel.append(config);
   const selection=node('div','teacher-target-list'),bar=node('div','actions'),next=el('button','Review in Teacher Studio →');next.type='button';next.className='primary';const counter=node('p','caption');
   function sync(){for(const cb of selection.querySelectorAll('input[type=checkbox]'))cb.checked=selected.has(cb.value);next.disabled=!selected.size||selected.size>30;counter.textContent=selected.size+' selected · up to 30 students per assignment batch';}
   const choose=el('button','Select suggested ('+Math.min(30,suggested.length)+(suggested.length>30?' of '+suggested.length:'')+')');choose.type='button';choose.disabled=!suggested.length;choose.onclick=()=>{selected.clear();for(const l of suggested.slice(0,30))selected.add(l.student.id);sync();};const clear=el('button','Clear selection');clear.type='button';clear.onclick=()=>{selected.clear();sync();};bar.append(choose,clear);targetPanel.append(node('p','caption','Suggested for review: below '+threshold+'%, at least 3 assessed items and 2 recorded runs. Smaller samples or missing evidence require your own judgment.'),bar);
   const ordered=[...report.learners].sort((a,b)=>Number(P.suggestion(b.cells[i],threshold))-Number(P.suggestion(a.cells[i],threshold))||(a.cells[i]?.percent??101)-(b.cells[i]?.percent??101));
   for(const l of ordered){const v=l.cells[i],row=node('label','teacher-target-recipient'),cb=el('input');cb.type='checkbox';cb.value=l.student.id;cb.onchange=()=>{if(cb.checked)selected.add(cb.value);else selected.delete(cb.value);sync();};const copy=node('div','teacher-target-copy');copy.append(el('strong',l.student.alias+' · '+(l.student.instrument||'Instrument not selected')),node('small','caption',v?fmt(v.percent)+' · '+v.n+' / '+v.d+' matched · '+v.runs+' runs'+(P.suggestion(v,threshold)?' · Suggested for review':v.percent<threshold?' · Limited evidence':''):'No evidence for this skill'));row.append(cb,copy);selection.append(row);}
   next.onclick=()=>{if(next.disabled)return;const q=new URLSearchParams({classId:c.id,targeted:'1'});for(const id of selected)q.append('studentId',id);location.href='teacher-studio.html?'+q.toString()+UBLessons.hash(lesson);};targetPanel.append(selection,counter,next);sync();h.focus();
  }
  for(const [i,g] of report.groups.entries()){const card=node('div','teacher-pitch-card teacher-class-skill-card');card.append(node('strong','teacher-class-skill-name',g.label),node('strong','teacher-pitch-value',fmt(g.mean)),node('span','caption',g.assessed+' / '+g.total+' students assessed'));if(g.mean!==null){const meter=el('progress');meter.max=100;meter.value=g.mean;meter.setAttribute('aria-label',g.label+' equal-student average');card.append(meter,node('small','caption',g.below+' below '+threshold+'%'));}else card.append(node('small','caption','No recorded evidence'));if(detail==='detail'&&condition&&P.plan(taskRows[0],g.id,condition,threshold)){const action=el('button',g.below?'Plan reinforcement':'Plan practice');action.type='button';action.className='teacher-target-action';action.onclick=()=>targetSkill(g,i);card.append(action);}grid.append(card);}
  targetPanel.hidden=true;host.append(grid,targetPanel);
  if(!has)host.append(node('p','empty','No assessment evidence for the selected task, support condition and date range. Change filters or assign a matching activity.'));
  const heading=node('div','section-heading');heading.append(el('h3','Student skill matrix'),anchor('+ Create classroom activity','teacher-studio.html?classId='+encodeURIComponent(c.id),'teacher-action primary'));host.append(heading);
  const legend=node('div','teacher-skill-legend');for(const [cls,label] of [['good','At or above threshold'],['review','Below threshold'],['none','No evidence']])legend.append(node('span','teacher-skill-cell '+cls,label));host.append(legend);
  const {wrap,body}=table(['Student ID','Current instrument',...cols.map(([,label])=>label)]);wrap.classList.add('teacher-skill-matrix');
  for(const learner of report.learners){const tr=el('tr'),s=learner.student;cell(tr,profileButton(s,c));cell(tr,document.createTextNode(s.instrument||'Not selected'));for(const v of learner.cells){const card=node('div','teacher-skill-cell '+(!v?'none':v.percent>=threshold?'good':'review'));card.append(el('strong',v?fmt(v.percent):'—'),node('small','',v?(example.activity==='play'?v.runs+' runs':v.n+' / '+v.d+' matched'):'No evidence'));if(v?.goals)card.append(node('small','',v.met+' / '+v.goals+(example.activity==='play'?' component goals met':' assigned goals met')));cell(tr,card);}body.append(tr);}host.append(wrap,node('p','caption','Select a student ID to inspect individual history and create targeted work. Small samples and repeated attempts can affect these descriptive results.'));
  if(detail==='detail'&&example.activity==='rhythm'&&example.mode==='echo')host.append(node('p','caption','Rhythm Echo measures tap onset matching and extra taps, not sustained note length.'));
 }
 draw();
}
function studentAccess(s,c){
 const manage=node('div','actions teacher-student-manage');
 if(!s.revoked_at&&data.pinVaultReady)manage.append(button('Show PIN',async()=>showCode(await api({action:'show-pin',classId:c.id,studentId:s.id}))));
 manage.append(button(s.revoked_at?'Re-enable / new PIN':'New PIN',async()=>{if(!confirm('Generate a new PIN for '+s.alias+'? Their old PIN will stop working.'))return;showCode(await api({action:'rotate-code',classId:c.id,studentId:s.id}));await refresh();}));
 if(!s.revoked_at)manage.append(button('Revoke access',async()=>{if(!confirm('Revoke this student PIN?'))return;await api({action:'revoke-student',classId:c.id,studentId:s.id});await refresh();}));
 const remove=button('Remove student',async()=>{if(!confirm('Permanently remove '+s.alias+'? Their account, individual assignments, saved progress and performance results will be deleted.'))return;await api({action:'remove-student',classId:c.id,studentId:s.id});const removed=new Set(data.assignments.filter(a=>a.target_student_id===s.id).map(a=>a.id));data.students=data.students.filter(x=>x.id!==s.id);data.assignments=data.assignments.filter(a=>!removed.has(a.id));data.progress=data.progress.filter(x=>x.student_id!==s.id&&!removed.has(x.assignment_id));if(recipient===s.id)recipient='';render();});remove.className='danger';manage.append(remove);return manage;
}
function renderRoster(section,c,students,assignments){
 section.classList.add('teacher-roster-section');
 const heading=node('div','section-heading'),copy=node('div','teacher-roster-heading');copy.append(el('h2','Students'),node('p','caption','Select a student to view musical skills and learning history.'));heading.append(copy,button('+ Add demo student',async()=>{const d=await api({action:'add-student',classId:c.id});showCode(d);await refresh();},true));section.append(heading);
 if(!students.length){section.append(node('p','empty','Add a demo student to get started.'));return;}
 const roster=node('div','teacher-roster-grid');
 for(const s of [...students].sort((a,b)=>Number(!!a.revoked_at)-Number(!!b.revoked_at))){
  const assigned=assignments.filter(a=>applies(a,s)),states=assigned.map(a=>mask(a,s)),done=states.filter(m=>m===3).length,started=states.filter(m=>m!==0&&m!==3).length,waiting=states.length-done-started;
  const card=node('article','teacher-roster-card'+(s.revoked_at?' is-revoked':'')),top=node('div','teacher-roster-card-top'),id=node('div','teacher-roster-identity'),pic=studentAvatar(s),info=node('div','teacher-roster-name');
  info.append(profileButton(s,c),node('small','caption',s.instrument||'Instrument not selected'));id.append(pic,info);top.append(id,node('span','teacher-roster-status'+(s.revoked_at?' revoked':''),s.revoked_at?'Revoked':'Active'));card.append(top);
  const progress=node('div','teacher-roster-progress'),progressHead=node('div','teacher-roster-progress-head');progressHead.append(el('strong','Assignment progress'),node('strong','teacher-roster-fraction',assigned.length?done+' / '+assigned.length:'—'));progress.append(progressHead);
  const meter=node('div','teacher-roster-progress-bar');meter.setAttribute('role','img');meter.setAttribute('aria-label',assigned.length?done+' complete, '+started+' in progress, '+waiting+' not started':'No assignments');
  for(const [n,cls] of [[done,'done'],[started,'started'],[waiting,'waiting']])if(n){const part=node('span',cls);part.style.flex=String(n);meter.append(part);}progress.append(meter);
  const counts=node('div','teacher-roster-counts');if(assigned.length){for(const [n,label,cls] of [[done,'complete','done'],[started,'in progress','started'],[waiting,'not started','waiting']]){const tag=node('span','teacher-roster-count '+cls);tag.append(node('i',''),document.createTextNode(n+' '+label));counts.append(tag);}}else counts.append(node('span','caption','No assignments yet'));progress.append(counts);card.append(progress);
  const actions=node('div','teacher-roster-actions'),profileLink=button('Learning profile →',async()=>{profileReturn='students';profile=await api({action:'student-profile',classId:c.id,studentId:s.id});view='profile';render();});profileLink.className='teacher-overview-link';actions.append(profileLink);if(!s.revoked_at)actions.append(anchor('+ Assign activity','teacher-studio.html?classId='+encodeURIComponent(c.id)+'&studentId='+encodeURIComponent(s.id),'teacher-action teacher-roster-assign'));card.append(actions);
  const details=el('details');details.className='teacher-roster-detail';details.append(el('summary','Assignment details'+(assigned.length?' ('+assigned.length+')':'')));const list=node('div','teacher-roster-assignment-list');if(!assigned.length)list.append(node('p','caption','No assigned lessons or activities.'));for(const a of assigned){const row=node('div','teacher-roster-assignment');row.append(el('span',title(a)+(a.target_student_id?' · individual':'')),pill(mask(a,s)));list.append(row);}details.append(list);card.append(details);
  const access=el('details');access.className='teacher-roster-detail teacher-roster-access';access.append(el('summary','Manage access'),studentAccess(s,c));card.append(access);roster.append(card);
 }section.append(roster);
 lazyDetails(section,'Compare assignment completion across students',host=>{
  host.append(node('p','caption','Completion only, not musical proficiency. A dash indicates that an assignment was not assigned to that student.'));
  if(!assignments.length){host.append(node('p','empty','No assignments yet.'));return;}
  const {wrap,body}=table(['Student',...assignments.map(a=>title(a)+(a.target_student_id?' · individual':''))]);
  for(const s of students){const tr=el('tr'),id=node('div','teacher-overview-student');id.append(studentAvatar(s,'teacher-roster-avatar small'),profileButton(s,c));cell(tr,id);for(const a of assignments)cell(tr,applies(a,s)?pill(mask(a,s)):node('span','state na','—'));body.append(tr);}host.append(wrap);
 });
}
function render(){
 $('login').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;
 const nav=$('classList'),panel=$('classes');nav.replaceChildren();panel.replaceChildren();
 if(!data.classes.some(c=>c.id===activeClass)){activeClass=data.classes[0]?.id||null;recipient='';}
 for(const c of data.classes){const b=el('button',c.label);b.className='class-link';b.setAttribute('aria-pressed',String(c.id===activeClass));b.onclick=()=>{if(busy)return;act(async()=>{if(view==='skills')classSkills=await api({action:'class-skills',classId:c.id});else classSkills=null;activeClass=c.id;recipient='';profile=null;if(view==='profile')view='students';render();});};nav.append(b);}
 if(!activeClass){panel.append(node('section','empty','Create your first classroom using the form on the left.'));return;}
 const c=data.classes.find(x=>x.id===activeClass),students=data.students.filter(s=>s.class_id===c.id),active=students.filter(s=>!s.revoked_at),assignments=data.assignments.filter(a=>a.class_id===c.id);
 const pairs=assignments.flatMap(a=>active.filter(s=>applies(a,s)).map(s=>mask(a,s))),complete=pairs.filter(m=>m===3).length;
 const top=node('div','class-heading teacher-class-summary'),heading=node('div','teacher-class-title');heading.append(node('div','eyebrow','CLASSROOM'),el('h1',c.label));top.append(heading);
 const stats=node('div','teacher-class-summary-stats');for(const [n,label] of [[active.length,'Active students'],[assignments.length,'Assignments'],[pairs.length?Math.round(100*complete/pairs.length)+'%':'—','Completion']]){const metric=node('div','teacher-class-summary-stat');metric.append(el('strong',String(n)),el('span',label));stats.append(metric);}top.append(stats);panel.append(top);
 const tabs=node('div','tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Classroom view');for(const v of ['students','assignments','skills']){const b=el('button',v[0].toUpperCase()+v.slice(1));b.setAttribute('aria-pressed',String(v===view||v===profileReturn&&view==='profile'));b.onclick=()=>{if(busy)return;act(async()=>{if(v==='skills')classSkills=await api({action:'class-skills',classId:c.id});else classSkills=null;view=v;profile=null;render();});};tabs.append(b);}panel.append(tabs);
 const section=el('section');panel.append(section);
 if(view==='profile'&&profile){renderProfile(section,c,assignments);return;}
 if(view==='skills'){drawClassSkills(section,c,active);return;}
 if(view==='assignments'){
  section.append(el('h2','Create assignment'));
  const form=node('div','assignment-controls');
  if(!active.some(s=>s.id===recipient))recipient='';
  const target=select('Assign to',[['','Entire classroom'],...(data.lessonTargets?active.map(s=>[s.id,s.alias]):[])],recipient,v=>{recipient=v;render();});
  const l1=node('label','field');l1.append(el('span','Assign to'),target);form.append(l1);
  const sources=node('div','resource-sources');sources.setAttribute('role','group');sources.setAttribute('aria-label','Resource source');
  for(const [id,label] of [['curriculum','Curriculum'],['library','My Library'],['new','New']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(resourceSource===id));b.onclick=()=>{if(busy)return;resourceSource=id;selectedResource='';render();};sources.append(b);}
  section.append(form,sources);
  const controls=node('div','assignment-controls');section.append(controls);
  const studioURL='teacher-studio.html?classId='+encodeURIComponent(c.id)+(recipient?'&studentId='+encodeURIComponent(recipient):'');
  if(resourceSource==='new'){
   controls.append(anchor('Open Teacher Studio →',studioURL,'studio-action'));
   section.append(node('p','caption','Create a customized lesson or activity, then assign it or save it to your library.'));
  }else{
   let options=[],records=[],libraryError='',excluded=0;
   if(resourceSource==='curriculum')options=Object.entries(data.lessons).filter(([id])=>!assignments.some(a=>a.lesson_id===id&&(a.target_student_id||'')===recipient));
   else{try{records=UBTeachingLibrary.read().filter(x=>x.kind==='lesson').map(x=>({...x,lesson:UBLessons.unpack(x.payload.lesson)}));excluded=records.filter(x=>!x.lesson||x.lesson.music).length;records=records.filter(x=>x.lesson&&!x.lesson.music&&x.lesson.steps.length>=1&&x.lesson.steps.length<=8).sort((a,b)=>a.title.localeCompare(b.title));options=records.map(x=>[x.id,(x.folder?x.folder+' / ':'')+x.title+' ('+x.lesson.steps.length+(x.lesson.steps.length===1?' activity)':' activities)')]);}catch(e){libraryError=e.message||'Unable to read your teaching library.';}}
   const empty=resourceSource==='curriculum'?'All curriculum lessons assigned':'No assignable saved lessons';
   if(!options.some(([id])=>id===selectedResource))selectedResource=options[0]?.[0]||'';
   let reward='star';const rewardHost=node('div','ub-reward-picker');function updateReward(){const l=resourceSource==='library'?records.find(x=>x.id===selectedResource)?.lesson:UBLessons.templateLesson(selectedResource);UBRewards.picker(rewardHost,l?.steps.length||2,reward,v=>{reward=v;},resourceSource==='library'?data.activityRewards:data.lessonRewards);}
   const pick=select(resourceSource==='library'?'Choose saved resource':'Choose curriculum lesson',options.length?options:[['',empty]],selectedResource,v=>{selectedResource=v;updateReward();});pick.disabled=!options.length;
   const l2=node('label','field');l2.append(el('span',resourceSource==='library'?'Saved resource':'Lesson'),pick);controls.append(l2);
   const assign=button('Assign lesson',async()=>{
    if(!pick.value)return;
    if(resourceSource==='library'){
     const record=UBTeachingLibrary.find(pick.value),l=record?.kind==='lesson'?UBLessons.unpack(record.payload.lesson):null;
     if(!l||l.music||!l.steps.length)throw Error('This saved resource is no longer assignable. Refresh your library.');
     await api({action:'assign-activity',classId:c.id,studentId:target.value||null,config:UBLessons.pack(l),reward});
    }else await api({action:'assign',classId:c.id,lessonId:pick.value,studentId:target.value||null,reward});
    await refresh();
   },true);
   assign.disabled=!options.length||(resourceSource==='library'&&(!data.activityReady||!!recipient&&!data.activityTargets));controls.append(assign);section.append(rewardHost);updateReward();
   if(resourceSource==='library'){
    section.append(anchor('Open My Teaching Library →','teaching-library.html','studio-action'));
    if(libraryError)section.append(node('p','caption',libraryError));
    else if(!options.length)section.append(node('p','caption','Save a lesson or activity in Teacher Studio first. Resources are stored in this browser.'));
    else section.append(node('p','caption','Assign a saved copy of the resource. Changes to the library will not change existing assignments.'));
    if(excluded)section.append(node('p','caption',excluded+' imported-music resource(s) cannot yet be assigned.'));
    if(!data.activityReady)section.append(node('p','caption','Apply the activity assignment migration first.'));
   }
  }
  if(!data.lessonTargets||!data.activityTargets)section.append(node('p','caption','Apply the individual assignment migration to enable individual recipients.'));
  const list=el('section');list.append(el('h2','Assigned work'));panel.append(list);
  if(!assignments.length)list.append(node('p','empty','No assignments yet.'));
  for(const a of assignments){const row=node('div','assignment-row'),copy=node('div','assignment-copy'),who=a.target_student_id?(students.find(s=>s.id===a.target_student_id)?.alias||'Individual student'):'Entire classroom',recipients=active.filter(s=>applies(a,s)),n=recipients.filter(s=>mask(a,s)===3).length;copy.append(node('small','eyebrow',a.kind==='activity'?'ACTIVITY':'LESSON'),el('h3',title(a)),el('p',who+' · '+n+' of '+recipients.length+' complete'));const right=node('div','row-actions');const meter=el('progress');meter.max=Math.max(1,recipients.length);meter.value=n;meter.setAttribute('aria-label','Assignment completion');right.append(meter);const remove=button('Remove',async()=>{if(!confirm('Remove “'+title(a)+'”? Its saved progress and performance results will also be permanently deleted.'))return;await api({action:'remove-assignment',classId:c.id,assignmentId:a.id,kind:a.kind==='activity'?'activity':'lesson'});data.assignments=data.assignments.filter(x=>x.id!==a.id);data.progress=data.progress.filter(x=>x.assignment_id!==a.id);render();});remove.className='danger';right.append(remove);row.append(copy,right);list.append(row);}
 }else if(view==='students'){
  renderRoster(section,c,students,assignments);
 }
}
 $('loginForm').onsubmit=e=>{e.preventDefault();const secret=$('secret').value;$('secret').value='';act(async()=>{await api({action:'login',secret});await refresh();});};
 $('classForm').onsubmit=e=>{e.preventDefault();act(async()=>{const d=await api({action:'create-class',label:$('label').value});$('label').value='';activeClass=d.id;recipient='';view='students';await refresh();});};
 $('refreshProgress').onclick=()=>act(async()=>{if(view==='profile'&&profile){const studentId=profile.student.id;await refresh();if(view==='profile'&&profile){profile=await api({action:'student-profile',classId:activeClass,studentId});render();}}else await refresh();});
 $('logout').onclick=()=>act(async()=>{await api({action:'logout'});$('classes').replaceChildren();$('classList').replaceChildren();data=null;profile=null;classSkills=null;view=initialView();signIn();});
 $('closeCode').onclick=()=>$('codeDialog').close();$('codeDialog').addEventListener('close',()=>{$('studentCode').textContent='';$('codeAlias').textContent='';$('copyStatus').textContent='';});
 $('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('codeAlias').textContent+'\n'+$('studentCode').textContent);$('copyStatus').textContent='Copied.';}catch{$('copyStatus').textContent='Select and copy the ID and PIN manually.';}};
 window.addEventListener('storage',e=>{if(e.key==='ub-teaching-library-v1'&&data&&!busy&&view==='assignments'&&resourceSource==='library')render();});
 window.addEventListener('pageshow',e=>{if(e.persisted&&data&&!busy)act(refresh);});
 window.addEventListener('focus',()=>{if(data&&!busy&&view==='assignments'&&resourceSource==='library')render();});
 act(refresh);
})();