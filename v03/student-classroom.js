/* Educator showcase only. In-browser fictional classroom; no real API or credential access. */
(function(){
if(typeof window==="undefined"||window.UBDemo)return;
window.UBDemo=true;
const K="ub-educator-showcase-v1",SC="ub-showcase-student",CID="demo-class";
const titles={"make-a-sound":"Make a Sound","sound-and-silence":"Sound and Silence","two-sounds-per-beat":"Two Sounds per Beat"};
const demoConfig="[1,\"Meet DO, RE and MI\",\"Read pitches, connect fingerings and play a short melody.\",[[\"note\",\"any\",\"\",\"\",\"all\",\"0,1,2\",\"ta\",60,109,\"Find DO, RE and MI.\",[5,70,1]],[\"finger\",\"any\",\"note\",\"\",\"all\",\"0,1,2\",\"ta\",60,111,\"Match notes to fingerings.\",[5,70,1]],[\"play\",\"any\",\"\",\"\",\"all\",\"0,1,2\",\"ta,tadi\",60,111,\"Play the melody.\"]]]";
const reviewConfig=JSON.stringify([1,"Five-note and rhythm review","Practice DO through SOL, five rhythm types, and instrument fingerings.",[
 ["note","any","","","all","0,1,2,3,4","ta",60,109,"Identify each note.",[10,70,1]],
 ["finger","any","note","","all","0,1,2,3,4","ta",60,111,"Match each note to its fingering.",[10,70,1]],
 ["rhythm","any","detect","","all","0,1,2,3,4","ta,tadi,rest,half,halfrest",60,111,"Read and match rhythmic patterns.",[10,70,1]]
]]);
const seedRoster=[["Maya","Flute","business-frog"],["Jordan","Trumpet","headphones"],["Sofia","Alto saxophone","pigeon"],["Eli","Violin","dragon"],["Amara","Trumpet","capybara"],["Leo","Flute","ghost"],["Nico","Violin","tv-robot"],["Zoe","Alto saxophone","disco-ball"]];
const makeSeedStudents=()=>seedRoster.map(([alias,instrument,avatar_id],i)=>({id:"demo-"+(i+1),class_id:CID,alias,instrument,avatar_id,revoked_at:null,pin:"1234"}));
function seedFullEvidence(students,assignment){
 const targets=["0000","1111","0202","3535","4500"],wrong=["1000","0111","0002","0035","3500"];
 return students.flatMap((s,i)=>["note","finger","rhythm"].flatMap((activity,j)=>[2,1,0].map(run=>{
  const step=j,mode=activity==="finger"?"note":activity==="rhythm"?"detect":"",count=10;
  const matches=Array.from({length:count},(_,q)=>{
   const degree=q%5,base=[89,83,77,68,59][degree];
   const chance=Math.min(97,Math.max(25,base+([3,-8,2,7,-3,12,-12,5][i%8]||0)+run*4-(activity==="finger"?6:0)));
   return (q*43+i*17+j*23+run*31+degree*7+19)%100<chance
  });
  const row={student_id:s.id,assignment_id:assignment.id,title:assignment.title,step,activity,mode,correct:matches.filter(Boolean).length,total:count,pitch:null,rhythm:null,goal:70,instrument:s.instrument,created_at:new Date(Date.now()-(3-run)*86400000-j*60000).toISOString(),task_settings:activity==="rhythm"?["0,1,2,3,4","ta,tadi,rest,half,halfrest",60]:["0,1,2,3,4","ta",60]};
  if(activity==="rhythm")row.rhythm_evidence=JSON.stringify(matches.map((ok,q)=>[targets[q%5],ok?targets[q%5]:wrong[q%5],0,1,60]));
  else{const counts=new Map();matches.forEach((ok,q)=>{const degree=q%5,answer=ok?degree:(degree+1)%5,key=[degree,1,answer].join(",");counts.set(key,(counts.get(key)||0)+1)});row.pitch_evidence=JSON.stringify([...counts].map(([key,n])=>[...key.split(",").map(Number),n]));}
  return row;
 })));
}
function upgradeSeed(d){
 if(d.seedVersion===3)return d;
 // Upgrade only the fictional seed; preserve visitor-created lessons and scored attempts.
 if(d.classes.some(c=>c.id===CID)){
  for(const seed of makeSeedStudents()){
   const found=d.students.find(s=>s.id===seed.id);
   if(found)found.alias=seed.alias;
   else if(!d.students.some(s=>s.alias.toLowerCase()===seed.alias.toLowerCase()))d.students.push(seed);
  }
 }
 const originalStudents=d.students.filter(s=>s.class_id===CID&&/^demo-[1-8]$/.test(s.id)&&s.instrument&&!s.revoked_at);
 if(d.classes.some(c=>c.id===CID)&&originalStudents.length){
  let review=d.assignments.find(a=>a.id==="demo-assignment-4");
  if(!review){review={id:"demo-assignment-4",class_id:CID,kind:"activity",title:"Five-note and rhythm review",config:reviewConfig,target_student_id:null,reward:"star"};d.assignments.push(review)}
  d.results=d.results.filter(r=>r.attempt_id||!(r.assignment_id==="demo-assignment-2"||r.assignment_id===review.id));
  d.results.push(...seedFullEvidence(originalStudents,review));
  for(const s of originalStudents)if(!d.progress.some(p=>p.assignment_id===review.id&&p.student_id===s.id))d.progress.push({student_id:s.id,assignment_id:review.id,step_mask:3,completed_mask:7});
 }
 d.seedVersion=3;return d;
}
const initial=()=>{
 const students=makeSeedStudents();
 const assignments=[{id:"demo-assignment-1",class_id:CID,lesson_id:"make-a-sound",target_student_id:null,reward:"star"},{id:"demo-assignment-2",class_id:CID,kind:"activity",title:"Meet DO, RE and MI",config:demoConfig,target_student_id:null,reward:"star"},{id:"demo-assignment-3",class_id:CID,lesson_id:"sound-and-silence",target_student_id:null,reward:"star"}];
 const progress=students.flatMap((s,i)=>[{student_id:s.id,assignment_id:assignments[0].id,step_mask:i<3?3:1,completed_mask:i<3?3:1},{student_id:s.id,assignment_id:assignments[1].id,step_mask:i===1?3:i===0?1:0,completed_mask:i===1?7:i===0?1:0}]);
 const results=[];
 return upgradeSeed({classes:[{id:CID,label:"Demo Beginning Band"}],students,assignments,progress,results})

};
let memory=initial();
try{if(localStorage.getItem("ub-teaching-library-v1")===null)localStorage.setItem("ub-teaching-library-v1",JSON.stringify({version:1,items:[{kind:"lesson",title:"Meet DO, RE and MI",payload:{lesson:demoConfig},id:"showcase-lesson-1",folder:"Demo curriculum",updated:Date.now()}]}))}catch{}
function read(){try{const raw=localStorage.getItem(K);if(raw){const parsed=JSON.parse(raw),was=parsed.seedVersion;if(was!==3){upgradeSeed(parsed);localStorage.setItem(K,JSON.stringify(parsed))}return parsed}localStorage.setItem(K,JSON.stringify(memory))}catch{}return memory}
function save(d){memory=d;try{localStorage.setItem(K,JSON.stringify(d))}catch{}}
function active(d){let id;try{id=sessionStorage.getItem(SC)}catch{}return d.students.find(s=>s.id===id&&!s.revoked_at)||d.students.find(s=>!s.revoked_at)}
function choose(id){try{sessionStorage.setItem(SC,id)}catch{}}
const flags={activityReady:true,lessonTargets:true,activityTargets:true,lessonRewards:true,activityRewards:true,pinVaultReady:true};
function publicStudent(s){const {pin,...safe}=s;return safe}
function applicable(a,s){return a.class_id===s.class_id&&(!a.target_student_id||a.target_student_id===s.id)}
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
const fail=(error,status=400)=>reply({error},status);
const id=()=>crypto.randomUUID();
function getProgress(d,s,a){return d.progress.find(x=>x.student_id===s.id&&x.assignment_id===a.id)}
function studentView(d,s){return {student:{alias:s.alias,instrument:s.instrument,avatarId:s.avatar_id},activityStepTracking:true,activityResults:true,assignments:d.assignments.filter(a=>applicable(a,s)).map(a=>{const p=getProgress(d,s,a),base={id:a.id,title:a.kind==="activity"?a.title:titles[a.lesson_id],reward:a.reward,mask:p?.step_mask||0};return a.kind==="activity"?{...base,config:a.config,kind:"activity",total:JSON.parse(a.config)[3].length,completedMask:p?.completed_mask||0}:{...base,lessonId:a.lesson_id}})}}
function assign(d,b,target){const base={id:id(),class_id:b.classId,target_student_id:target||null,reward:b.reward??"star"};if(b.action==="assign"){if(!titles[b.lessonId])throw Error("Choose a lesson");d.assignments.push({...base,lesson_id:b.lessonId})}else{const c=JSON.parse(b.config);if(c[0]!==1||!Array.isArray(c[3])||!c[3].length||c[3].length>8)throw Error("Choose a valid activity");d.assignments.push({...base,kind:"activity",title:String(c[1]).slice(0,70),config:b.config})}}
async function handle(url,opts){
 const d=read();let b={};try{b=opts?.body?JSON.parse(opts.body):{}}catch{return fail("Invalid demo request")}
 const teacher=url.pathname==="/api/lms/teacher",student=url.pathname==="/api/lms/student";
 if(!teacher&&!student)return fail("This service is disabled in the demo.",403);
 const action=b.action;
 if(teacher){
  if(!action){if(url.searchParams.get("resource")==="assigned-lessons")return reply({configs:[...new Set(d.assignments.filter(a=>a.kind==="activity").map(a=>a.config))],truncated:false,invalid:0});return reply({...flags,classes:d.classes,students:d.students.map(publicStudent),assignments:d.assignments.map(({config,...a})=>a),progress:d.progress,lessons:titles})}
  if(action==="login"||action==="logout")return reply({ok:true});
  if(action==="create-class"){const c={id:id(),label:String(b.label||"Demo class").slice(0,80)};d.classes.push(c);save(d);return reply({ok:true,id:c.id})}
  const c=d.classes.find(c=>c.id===b.classId);if(!c)return fail("Demo classroom not found.",404);
  const s=d.students.find(s=>s.id===b.studentId&&s.class_id===c.id);
  if(action==="class-skills"){const results=d.results.filter(r=>d.students.some(s=>s.id===r.student_id&&s.class_id===c.id&&!s.revoked_at));return reply({classId:c.id,resultsEnabled:true,pitchDetailsEnabled:true,rhythmDetailsEnabled:true,limitPerStudent:30,totalRuns:results.length,results})}
  if(action==="student-profile"){if(!s)return fail("Demo student not found.",404);const results=d.results.filter(r=>r.student_id===s.id);return reply({student:publicStudent(s),resultsEnabled:true,pitchDetailsEnabled:true,rhythmDetailsEnabled:true,results,count:results.length})}
  if(action==="add-student"){const alias=["Avery","Sam","Riley","Taylor","Kai","Morgan","Quinn","Casey","Alex","Jamie",...Array.from({length:100},(_,i)=>"Demo "+(i+9))].find(a=>!d.students.some(s=>s.alias.toLowerCase()===a.toLowerCase()));const n={id:id(),class_id:c.id,alias,instrument:null,avatar_id:null,revoked_at:null,pin:"1234"};d.students.push(n);save(d);return reply({ok:true,alias,code:n.pin})}
  if(action==="show-pin"||action==="rotate-code"){if(!s)return fail("Demo student not found.",404);if(action==="rotate-code"){s.pin=s.pin==="1234"?"4321":"1234";s.revoked_at=null;save(d)}return reply({ok:true,alias:s.alias,code:s.pin})}
  if(action==="revoke-student"||action==="remove-student"){if(!s)return fail("Demo student not found.",404);if(action==="revoke-student")s.revoked_at=Date.now();else{d.students=d.students.filter(x=>x.id!==s.id);d.assignments=d.assignments.filter(x=>x.target_student_id!==s.id);d.progress=d.progress.filter(x=>x.student_id!==s.id);d.results=d.results.filter(x=>x.student_id!==s.id)}save(d);return reply({ok:true})}
  if(["assign","assign-activity","assign-activity-group"].includes(action)){try{const targets=action==="assign-activity-group"?b.studentIds:[b.studentId];for(const target of targets)assign(d,b,target);save(d);return reply({ok:true,count:targets.length})}catch(e){return fail(e.message)}}
  if(action==="remove-assignment"){d.assignments=d.assignments.filter(x=>x.id!==b.assignmentId||x.class_id!==c.id);d.progress=d.progress.filter(x=>x.assignment_id!==b.assignmentId);d.results=d.results.filter(x=>x.assignment_id!==b.assignmentId);save(d);return reply({ok:true})}
  return fail("This action is not included in the showcase.",409)
 }
 let s=active(d);
 if(action==="login"){const n=d.students.find(x=>x.alias.toLowerCase()===String(b.alias).trim().toLowerCase()&&!x.revoked_at&&x.pin===String(b.pin));if(!n)return fail("Use a fictional demo ID and PIN shown in the teacher workspace.",401);choose(n.id);return reply({ok:true})}
 if(action==="logout"){choose("demo-1");return reply({ok:true})}
 if(!s)return fail("Reset the showcase to restore the fictional roster.",401);
 if(!action)return reply(studentView(d,s));
 if(action==="profile"){s.instrument=b.instrument;s.avatar_id=b.avatarId;save(d);return reply({ok:true})}
 const a=d.assignments.find(x=>x.id===b.assignmentId&&applicable(x,s));if(!a)return fail("Demo assignment not found.",404);
 let p=getProgress(d,s,a);if(!p){p={student_id:s.id,assignment_id:a.id,step_mask:0,completed_mask:0};d.progress.push(p)}
 if(action==="progress"){p.step_mask|=1<<Number(b.step);p.completed_mask=p.step_mask;save(d);return reply({ok:true,mask:p.step_mask})}
 if(action==="activity-step"||action==="activity-progress"){const total=JSON.parse(a.config)[3].length,all=(1<<total)-1;p.completed_mask|=action==="activity-step"?1<<Number(b.step):all;p.step_mask=p.completed_mask===all?3:1;save(d);return reply({ok:true,mask:p.step_mask,completedMask:p.completed_mask,total})}
 if(action==="activity-result"){
 const step=a.kind==="activity"?JSON.parse(a.config)[3][b.step]:null,score=b.score;if(!step||!score)return fail("No matching demo activity");
 if(!d.results.some(r=>r.attempt_id===b.attemptId&&r.student_id===s.id)){
 const q=step[10]||[10,70,1],row={student_id:s.id,assignment_id:a.id,title:a.title,step:b.step,attempt_id:b.attemptId,activity:step[0],mode:step[2],correct:Number.isInteger(score.correct)?score.correct:null,total:Number.isInteger(score.total)?score.total:null,pitch:Number.isInteger(score.pitch)?score.pitch:null,rhythm:Number.isInteger(score.rhythm)?score.rhythm:null,goal:q[1],instrument:s.instrument,created_at:new Date().toISOString(),task_settings:[step[5],step[6],step[7]],pitch_evidence:Array.isArray(score.pitchEvidence)?JSON.stringify(score.pitchEvidence):null,rhythm_evidence:Array.isArray(score.rhythmEvidence)?JSON.stringify(score.rhythmEvidence):null};
 d.results.unshift(row);save(d);
 }return reply({ok:true,demo:true})}
 return fail("This action is not included in the showcase.",409)
}
const original=window.fetch.bind(window);window.fetch=(input,options)=>{const url=new URL(typeof input==="string"?input:input.url||String(input),location.href);if(url.origin===location.origin&&url.pathname.startsWith("/api/"))return Promise.resolve(handle(url,options)).catch(()=>fail("Demo action unavailable."));return original(input,options)};
window.UBDemoReset=()=>{try{localStorage.removeItem(K);localStorage.removeItem("ub-teaching-library-v1");sessionStorage.removeItem(SC);for(const k of Object.keys(localStorage))if(k.startsWith("unified-band-pitch-runner")||k.startsWith("pitch-runner-answer-mode"))localStorage.removeItem(k)}catch{}location.href="/v03/demo.html"};
window.addEventListener("DOMContentLoaded",()=>{if(window.parent!==window||location.pathname.endsWith("/demo.html"))return;const badge=document.createElement("a");badge.href="/v03/demo.html";badge.textContent="DEMO · TOUR HOME";badge.setAttribute("aria-label","Demo tour home, fictional data only");Object.assign(badge.style,{position:"fixed",bottom:"4px",right:"4px",zIndex:9999,background:"#14263e",color:"#fff",font:"700 10px system-ui",letterSpacing:".04em",padding:"5px 8px",borderRadius:"6px",textDecoration:"none"});document.body.append(badge)});
})();
(()=>{'use strict';
const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const instruments={'Flute':'🪈','Trumpet':'🎺','Alto saxophone':'🎷','Violin':'🎻'};
let busy=false;const fallback=new URLSearchParams(location.search).get('fallback')==='1';
async function api(body){const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{};const r=await fetch('/api/lms/student',{...options,credentials:'same-origin',cache:'no-store'});let d;try{d=await r.json();}catch{throw Error('Student service is not ready. Ask your teacher.');}if(!r.ok){const e=Error(d.error||'Request failed.');e.status=r.status;throw e;}return d;}
function login(){ $('login').hidden=false;$('workspace').hidden=true;$('logout').hidden=true;$('assignments').replaceChildren(); }
async function act(fn){if(busy)return;busy=true;$('status').textContent='Working…';try{await fn();$('status').textContent='';}catch(e){if(e.status===401)login();$('status').textContent=e.message;}finally{busy=false;}}
async function refresh(){let d;try{d=await api();}catch(e){login();if(e.status!==401)throw e;return;}
 if(!fallback||!d.student.instrument||!d.student.avatarId){location.replace('student.html?classroom=1');return;}
 $('login').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;$('welcome').textContent='Welcome, '+d.student.alias+'!';
 $('instrumentSummary').textContent=(instruments[d.student.instrument]||'')+' '+d.student.instrument+' · Change your instrument from Edit Profile on your homepage.';
 $('assignments').replaceChildren();if(!d.assignments.length)$('assignments').append(el('p','No assignments yet. Check with your teacher.'));
 for(const a of d.assignments){const row=el('div');row.className='assignment';const copy=el('div');copy.append(el('strong',a.title),el('small',a.mask===3?'Complete':a.mask?'In progress':'Not started'));row.append(copy);
 if(d.student.instrument){const link=el('a',a.mask===3?'Practice again →':a.mask?'Continue lesson →':'Start lesson →');link.className='lesson';link.href=a.kind==='activity'?'assigned-activity.html?id='+encodeURIComponent(a.id)+'&playerId='+encodeURIComponent(d.student.alias):'lesson-runner-r6.html?lesson='+encodeURIComponent(a.lessonId)+'&instrument='+encodeURIComponent(d.student.instrument)+'&assignment='+encodeURIComponent(a.id)+'&playerId='+encodeURIComponent(d.student.alias)+'&lms=1';row.append(link);}else row.append(el('small','Choose your instrument first.'));$('assignments').append(row);}
}
$('alias').oninput=()=>{$('alias').value=$('alias').value.replace(/[^A-Za-z0-9 -]/g,'').slice(0,24);};
$('pin').oninput=()=>{$('pin').value=$('pin').value.replace(/[^0-9]/g,'').slice(0,4);};
$('loginForm').onsubmit=e=>{e.preventDefault();const alias=$('alias').value,pin=$('pin').value;$('pin').value='';act(async()=>{await api({action:'login',alias,pin});await refresh();});};
window.addEventListener('pageshow',e=>{if(e.persisted)act(refresh);});$('refresh').onclick=()=>act(refresh);$('logout').onclick=()=>act(async()=>{await api({action:'logout'});try{sessionStorage.removeItem('ub-classroom-mode');sessionStorage.removeItem('ub-display-name');}catch{}login();});act(refresh);
})();