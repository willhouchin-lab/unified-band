// Single-teacher pilot. All database access stays server-side.
const COOKIE='__Host-ub_teacher', TTL=8*3600;
const lessons={'make-a-sound':'Make a Sound','sound-and-silence':'Sound and Silence','two-sounds-per-beat':'Two Sounds per Beat'};
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
const random=(n=24)=>hex(crypto.getRandomValues(new Uint8Array(n)));
async function hash(s){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));}
// Student PINs are strings; preserve leading zeroes. Rejection sampling avoids modulo bias.
function pin(){const n=new Uint16Array(1);do{crypto.getRandomValues(n);}while(n[0]>=60000);return String(n[0]%10000).padStart(4,'0');}
const shortId=s=>typeof s==='string'&&/^[A-Z][0-9]$/.test(s);
const aliases=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',letter=>Array.from('1234567890',digit=>letter+digit)).flat();
async function availableAliases(db){const rows=await db.prepare('SELECT alias FROM ub_students').all();const used=new Set(rows.results.map(s=>s.alias));const free=aliases.filter(a=>!used.has(a));for(let i=free.length-1;i>0;i--){const n=new Uint32Array(1),bound=Math.floor(4294967296/(i+1))*(i+1);do{crypto.getRandomValues(n);}while(n[0]>=bound);const j=n[0]%(i+1);[free[i],free[j]]=[free[j],free[i]];}return free;}
async function pinHash(secret,alias,code){const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode('ub-student-pin-v1:'+alias+':'+code))));}
// Separate encryption key derived from the existing high-entropy server secret.
async function vaultKey(secret){
 const enc=new TextEncoder(),base=await crypto.subtle.importKey('raw',enc.encode(secret),'HKDF',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('unified-band-pilot-v1'),info:enc.encode('student-pin-vault-aes-gcm-v1')},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const aad=(id,classId,alias,digest)=>new TextEncoder().encode(JSON.stringify(['ub-pin-v1',id,classId,alias,digest]));
async function encryptPin(secret,id,classId,alias,digest,code){
 const iv=crypto.getRandomValues(new Uint8Array(12)),key=await vaultKey(secret);
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id,classId,alias,digest)},key,new TextEncoder().encode(code)));
 return 'v1:'+hex(iv)+':'+hex(encrypted);
}
async function decryptPin(secret,s,classId){
 const parts=typeof s.pin_ciphertext==='string'?s.pin_ciphertext.split(':'):[];
 if(parts.length!==3||parts[0]!=='v1'||!(/^[a-f0-9]{24}$/.test(parts[1]))||!(/^[a-f0-9]{40}$/.test(parts[2])))return null;
 try{
  const bytes=str=>Uint8Array.from(str.match(/../g),x=>parseInt(x,16));
  const key=await vaultKey(secret),decoded=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(parts[1]),additionalData:aad(s.id,classId,s.alias,s.code_hash)},key,bytes(parts[2])));
  return /^\d{4}$/.test(decoded)&&await equal(await pinHash(secret,s.alias,decoded),s.code_hash)?decoded:null;
 }catch{return null;}
}
async function pinVaultReady(db){const q=await db.prepare('PRAGMA table_info(ub_students)').all();return q.results.some(c=>c.name==='pin_ciphertext');}
async function equal(a,b){const x=await hash(a),y=await hash(b);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0;}
function reply(status,body,cookie){const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};if(cookie)headers['Set-Cookie']=cookie;return new Response(JSON.stringify(body),{status,headers});}
const cookie=(v,age)=>COOKIE+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
function token(req){return (req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';}
const now=()=>Math.floor(Date.now()/1000);
async function teacher(db,req){const t=token(req);if(!/^[a-f0-9]{48}$/.test(t))return null;return db.prepare('SELECT teacher_id FROM ub_sessions WHERE token_hash=? AND teacher_id IS NOT NULL AND expires_at>?').bind(await hash(t),now()).first();}
async function owns(db,teacherId,classId){return typeof classId==='string'&&await db.prepare('SELECT id FROM ub_classes WHERE id=? AND teacher_id=?').bind(classId,teacherId).first();}
const validLabel=s=>typeof s==='string'&&s.trim().length>0&&s.trim().length<=80;
async function activitiesReady(db){const q=await db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('ub_activity_assignments','ub_activity_progress')").first();return q?.n===2;}
async function resultsReady(db){const row=await db.prepare("SELECT 1 AS ready FROM sqlite_master WHERE type='table' AND name='ub_activity_results'").first();return !!row;}
async function pitchEvidenceReady(db){const q=await db.prepare('PRAGMA table_info(ub_activity_results)').all();return q.results.some(c=>c.name==='pitch_evidence');}
async function rhythmEvidenceReady(db){const q=await db.prepare('PRAGMA table_info(ub_activity_results)').all();return q.results.some(c=>c.name==='rhythm_evidence');}
async function rewardReady(db,activity){const q=await db.prepare('PRAGMA table_info('+(activity?'ub_activity_assignments':'ub_assignments')+')').all();return q.results.some(c=>c.name==='reward');}
function validReward(v){return v===undefined||['star','music','bolt','crown','none'].includes(v);}
function activityConfig(raw){
 try{
  if(typeof raw!=='string'||raw.length>12000)return null;
  const x=JSON.parse(raw),steps=x[3];
  if(!Array.isArray(x)||x.length!==4||x[0]!==1||typeof x[1]!=='string'||!x[1].trim()||x[1].length>70||typeof x[2]!=='string'||x[2].length>180||!Array.isArray(steps)||steps.length<1||steps.length>8)return null;
  const modes={noisemaker:['sound','ta'],note:[''],finger:['note','finger','build'],rhythm:['detect','echo','build'],play:[''],space:['practice','challenge'],listen:['detect','echo','puzzle'],song:[''],compose:['']};
  for(const v of steps){
  if(!Array.isArray(v)||![10,11].includes(v.length)||!Object.hasOwn(modes,v[0])||!modes[v[0]].includes(v[2])||!['any','Flute','Trumpet','Alto saxophone','Violin'].includes(v[1]))return null;
  if(v.length===11){const q=v[10],counted=['note','finger','listen'].includes(v[0])||v[0]==='rhythm'&&v[2]!=='build';if(!(counted||v[0]==='play')||!Array.isArray(q)||q.length!==3||![3,5,10,15,20].includes(q[0])||!counted&&q[0]!==10||![50,60,70,80,90,100].includes(q[1])||![0,1].includes(q[2]))return null;}
  if(!['','hot-cross-buns','mary-lamb','ode-to-joy'].includes(v[3])||(v[3]&&!['space','song'].includes(v[0]))||!['all','part-1','part-2','part-3','part-4'].includes(v[4]))return null;
  if(typeof v[5]!=='string'||!(/^[0-4](,[0-4])*$/.test(v[5]))||v[5].length>9||typeof v[6]!=='string'||!v[6].split(',').every(z=>['ta','tadi','rest','half','halfrest'].includes(z))||!v[6].split(',').some(z=>['ta','tadi','half'].includes(z))||v[6].length>40)return null;
  if(!Number.isInteger(v[7])||v[7]<50||v[7]>120||v[7]%5||!Number.isInteger(v[8])||v[8]<0||v[8]>127||typeof v[9]!=='string'||v[9].length>180)return null;
  }
  return {title:x[1].trim(),config:JSON.stringify(x)};
 }catch{return null;}
}
async function targetReady(db,activity=false){const q=await db.prepare(activity?'PRAGMA table_info(ub_activity_assignments)':'PRAGMA table_info(ub_assignments)').all();return q.results.some(c=>c.name==='target_student_id');}
export async function onRequest({request,env}){
 const db=env.DB, secret=env.UB_TEACHER_SECRET;
 if(!db||typeof secret!=='string'||secret.length<32)return reply(503,{error:'Teacher access is not configured.'});
 if(!['GET','POST'].includes(request.method))return reply(405,{error:'Method not allowed.'});
 let b={};
 if(request.method==='POST'){
   if(request.headers.get('Origin')!==new URL(request.url).origin||!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('application/json'))return reply(403,{error:'Request origin not allowed.'});
   try{const raw=await request.text();if(raw.length>24000)return reply(413,{error:'Request too large.'});b=JSON.parse(raw);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();}catch{return reply(400,{error:'Invalid request.'});}
 }
 try{
  if(request.method==='POST'&&b.action==='login'){
   if(typeof b.secret!=='string'||b.secret.length>512||!await equal(b.secret,secret))return reply(401,{error:'Invalid teacher access key.'});
   const t=random(),id='pilot-teacher';
   await db.prepare('INSERT OR IGNORE INTO ub_teachers(id) VALUES(?)').bind(id).run();
   const old=token(request);
   await db.batch([db.prepare('DELETE FROM ub_sessions WHERE expires_at<=?').bind(now()),db.prepare('DELETE FROM ub_sessions WHERE token_hash=? AND teacher_id IS NOT NULL').bind(await hash(old)),db.prepare('INSERT INTO ub_sessions(token_hash,teacher_id,expires_at) VALUES(?,?,?)').bind(await hash(t),id,now()+TTL)]);
   return reply(200,{ok:true},cookie(t,TTL));
  }
  const session=await teacher(db,request);
  if(!session)return reply(401,{error:'Teacher sign-in required.'},cookie('',0));
  const tid=session.teacher_id;
  // Recover reusable teaching content only; no student or classroom records are returned.
  if(request.method==='GET'&&new URL(request.url).searchParams.get('resource')==='assigned-lessons'){
   if(!await activitiesReady(db))return reply(200,{configs:[],truncated:false});
   const rows=await db.prepare('SELECT DISTINCT a.config FROM ub_activity_assignments a JOIN ub_classes c ON c.id=a.class_id WHERE c.teacher_id=? ORDER BY a.config LIMIT 201').bind(tid).all();
   const configs=rows.results.slice(0,200).map(r=>activityConfig(r.config)?.config).filter(Boolean);
   return reply(200,{configs,truncated:rows.results.length>200,invalid:Math.min(rows.results.length,200)-configs.length});
  }
  if(request.method==='GET'){
   const lessonTargets=await targetReady(db),activityTargets=await targetReady(db,true),lessonRewards=await rewardReady(db,false),activityRewards=await rewardReady(db,true);
   const [classes,students,assignments,progress]=await db.batch([
    db.prepare('SELECT id,label FROM ub_classes WHERE teacher_id=? ORDER BY created_at,id').bind(tid),
    db.prepare('SELECT s.id,s.class_id,s.alias,s.instrument,s.avatar_id,s.revoked_at FROM ub_students s JOIN ub_classes c ON c.id=s.class_id WHERE c.teacher_id=? ORDER BY s.created_at,s.id').bind(tid),
    db.prepare('SELECT a.id,a.class_id,a.lesson_id'+(lessonTargets?',a.target_student_id':',NULL AS target_student_id')+' FROM ub_assignments a JOIN ub_classes c ON c.id=a.class_id WHERE c.teacher_id=? ORDER BY a.created_at,a.id').bind(tid),
    db.prepare('SELECT p.student_id,p.assignment_id,p.step_mask FROM ub_progress p JOIN ub_classes c ON c.id=p.class_id WHERE c.teacher_id=?').bind(tid)
   ]);
   const activityReady=await activitiesReady(db);let custom=[],customProgress=[];
   if(activityReady){const [a,p]=await db.batch([db.prepare('SELECT a.id,a.class_id,a.title'+(activityTargets?',a.target_student_id':',NULL AS target_student_id')+' FROM ub_activity_assignments a JOIN ub_classes c ON c.id=a.class_id WHERE c.teacher_id=? ORDER BY a.created_at,a.id').bind(tid),db.prepare('SELECT p.student_id,p.assignment_id,p.step_mask FROM ub_activity_progress p JOIN ub_classes c ON c.id=p.class_id WHERE c.teacher_id=?').bind(tid)]);custom=a.results.map(v=>({...v,kind:'activity'}));customProgress=p.results;}
   return reply(200,{classes:classes.results,students:students.results,assignments:[...assignments.results,...custom],progress:[...progress.results,...customProgress],lessons,activityReady,lessonTargets,activityTargets,lessonRewards,activityRewards,pinVaultReady:await pinVaultReady(db)});
  }
  if(b.action==='logout'){
   await db.prepare('DELETE FROM ub_sessions WHERE token_hash=? AND teacher_id=?').bind(await hash(token(request)),tid).run();
   return reply(200,{ok:true},cookie('',0));
  }
  if(b.action==='create-class'){
   if(!validLabel(b.label))return reply(400,{error:'Enter a classroom label (1–80 characters).'});
   const id=crypto.randomUUID();
   await db.prepare('INSERT INTO ub_classes(id,teacher_id,label) VALUES(?,?,?)').bind(id,tid,b.label.trim()).run();
   return reply(201,{ok:true,id});
  }
  if(!await owns(db,tid,b.classId))return reply(404,{error:'Classroom not found.'});
  if(b.action==='class-skills'){
   const enabled=await resultsReady(db),pitchDetailsEnabled=enabled&&await pitchEvidenceReady(db),rhythmDetailsEnabled=enabled&&await rhythmEvidenceReady(db);
   if(!enabled)return reply(200,{classId:b.classId,resultsEnabled:false,results:[],limitPerStudent:30,totalRuns:0});
   // Bounded, equal per-student history window. Only active students in the owned classroom.
   const [result,count]=await db.batch([
    db.prepare('WITH recent AS (SELECT r.*,ROW_NUMBER() OVER(PARTITION BY r.student_id ORDER BY r.created_at DESC,r.rowid DESC) AS rn FROM ub_activity_results r JOIN ub_students s ON s.id=r.student_id AND s.class_id=r.class_id WHERE r.class_id=? AND s.revoked_at IS NULL) SELECT r.student_id,r.assignment_id,a.title,r.step,r.activity,r.mode,r.correct,r.total,r.pitch,r.rhythm,r.goal,r.instrument,r.created_at,a.config'+(pitchDetailsEnabled?',r.pitch_evidence':'')+(rhythmDetailsEnabled?',r.rhythm_evidence':'')+' FROM recent r JOIN ub_activity_assignments a ON a.id=r.assignment_id AND a.class_id=r.class_id WHERE r.rn<=30 ORDER BY r.student_id,r.rn').bind(b.classId),
    db.prepare('SELECT COUNT(*) AS n FROM ub_activity_results r JOIN ub_students s ON s.id=r.student_id AND s.class_id=r.class_id WHERE r.class_id=? AND s.revoked_at IS NULL').bind(b.classId)
   ]);
   const results=result.results.map(({config,...r})=>{let task_settings=null;try{const step=JSON.parse(config)[3][r.step];if(step)task_settings=[step[5],step[6],step[7]];}catch{}return {...r,task_settings};});
   return reply(200,{classId:b.classId,resultsEnabled:true,pitchDetailsEnabled,rhythmDetailsEnabled,results,limitPerStudent:30,totalRuns:count.results[0]?.n||0});
  }
  if(b.action==='student-profile'){
   const s=await db.prepare('SELECT id,alias,instrument,avatar_id,revoked_at FROM ub_students WHERE id=? AND class_id=?').bind(String(b.studentId||''),b.classId).first();if(!s)return reply(404,{error:'Student not found.'});
   const enabled=await resultsReady(db);
   let results=[],count=0;const pitchDetailsEnabled=enabled&&await pitchEvidenceReady(db),rhythmDetailsEnabled=enabled&&await rhythmEvidenceReady(db);
   if(enabled){const [rows,n]=await db.batch([db.prepare('SELECT r.assignment_id,a.title,r.step,r.activity,r.mode,r.correct,r.total,r.pitch,r.rhythm,r.goal,r.instrument,r.created_at,a.config'+(pitchDetailsEnabled?',r.pitch_evidence':'')+(rhythmDetailsEnabled?',r.rhythm_evidence':'')+' FROM ub_activity_results r JOIN ub_activity_assignments a ON a.id=r.assignment_id AND a.class_id=r.class_id WHERE r.class_id=? AND r.student_id=? ORDER BY r.created_at DESC,r.rowid DESC LIMIT 100').bind(b.classId,s.id),db.prepare('SELECT COUNT(*) AS n FROM ub_activity_results WHERE class_id=? AND student_id=?').bind(b.classId,s.id)]);results=rows.results.map(({config,...r})=>{let task_settings=null;try{const step=JSON.parse(config)[3][r.step];if(step)task_settings=[step[5],step[6],step[7]];}catch{}return {...r,task_settings};});count=n.results[0]?.n||0;}
   return reply(200,{student:s,resultsEnabled:enabled,pitchDetailsEnabled,rhythmDetailsEnabled,results,count});
  }
  if(b.action==='show-pin'){
   if(!await pinVaultReady(db))return reply(409,{error:'Apply the PIN storage migration first.'});
   const s=await db.prepare('SELECT id,alias,code_hash,pin_ciphertext,revoked_at FROM ub_students WHERE id=? AND class_id=?').bind(String(b.studentId||''),b.classId).first();
   if(!s||s.revoked_at)return reply(404,{error:'No active student found.'});
   const code=await decryptPin(secret,s,b.classId);
   return code===null?reply(409,{error:'This PIN was created before recoverable PIN storage or is no longer recoverable. Use New PIN once.'}):reply(200,{ok:true,alias:s.alias,code});
  }
  if(b.action==='add-student'){
   const id=crypto.randomUUID(),vault=await pinVaultReady(db);
   for(const alias of await availableAliases(db)){
    const code=pin(),digest=await pinHash(secret,alias,code);
    // A single conditional write prevents duplicate IDs even across concurrent classroom requests.
    const result=vault?await db.prepare('INSERT INTO ub_students(id,class_id,alias,code_hash,pin_ciphertext) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM ub_students WHERE alias=?)').bind(id,b.classId,alias,digest,await encryptPin(secret,id,b.classId,alias,digest,code),alias).run():await db.prepare('INSERT INTO ub_students(id,class_id,alias,code_hash) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM ub_students WHERE alias=?)').bind(id,b.classId,alias,digest,alias).run();
    if(result.meta.changes===1)return reply(201,{ok:true,id,alias,code});
   }
   return reply(409,{error:'All 260 student IDs are in use. Contact the pilot administrator.'});
  }
  if(b.action==='remove-student'){
   const result=await db.prepare('DELETE FROM ub_students WHERE id=? AND class_id=? AND EXISTS (SELECT 1 FROM ub_classes WHERE id=? AND teacher_id=?) RETURNING id').bind(String(b.studentId||''),b.classId,b.classId,tid).first();
   return result?reply(200,{ok:true,id:result.id}):reply(404,{error:'Student not found.'});
  }
  if(b.action==='revoke-student'||b.action==='rotate-code'){
   const s=await db.prepare('SELECT id,alias,code_hash FROM ub_students WHERE id=? AND class_id=?').bind(String(b.studentId||''),b.classId).first();
   if(!s)return reply(404,{error:'Student not found.'});
   const vault=await pinVaultReady(db);
   if(b.action==='revoke-student'){
    await db.batch([db.prepare('UPDATE ub_students SET code_hash=?,revoked_at=CURRENT_TIMESTAMP'+(vault?',pin_ciphertext=NULL':'')+' WHERE id=? AND class_id=?').bind(await hash(random()),s.id,b.classId),db.prepare('DELETE FROM ub_sessions WHERE student_id=?').bind(s.id)]);
    return reply(200,{ok:true});
   }
   // Existing long aliases are upgraded on PIN reset, preserving internal IDs and progress.
   for(const alias of shortId(s.alias)?[s.alias]:await availableAliases(db)){
    let code,digest;do{code=pin();digest=await pinHash(secret,alias,code);}while(digest===s.code_hash);
    const update=vault?db.prepare('UPDATE ub_students SET alias=?,code_hash=?,pin_ciphertext=?,revoked_at=NULL WHERE id=? AND class_id=? AND NOT EXISTS (SELECT 1 FROM ub_students WHERE alias=? AND id<>?)').bind(alias,digest,await encryptPin(secret,s.id,b.classId,alias,digest,code),s.id,b.classId,alias,s.id):db.prepare('UPDATE ub_students SET alias=?,code_hash=?,revoked_at=NULL WHERE id=? AND class_id=? AND NOT EXISTS (SELECT 1 FROM ub_students WHERE alias=? AND id<>?)').bind(alias,digest,s.id,b.classId,alias,s.id);
    const [result]=await db.batch([update,db.prepare('DELETE FROM ub_sessions WHERE student_id=?').bind(s.id)]);
    if(result.meta.changes===1)return reply(200,{ok:true,alias,code});
   }
   return reply(409,{error:'No student ID available. Contact the pilot administrator.'});
  }
  if(b.action==='remove-assignment'){
   if(!['lesson','activity'].includes(b.kind)||typeof b.assignmentId!=='string')return reply(400,{error:'Invalid assignment.'});
   if(b.kind==='activity'&&!await activitiesReady(db))return reply(404,{error:'Assignment not found.'});
   const table=b.kind==='activity'?'ub_activity_assignments':'ub_assignments';
   // RETURNING confirms the parent row was deleted, independently of cascading progress deletions.
   const result=await db.prepare('DELETE FROM '+table+' WHERE id=? AND class_id=? AND EXISTS (SELECT 1 FROM ub_classes WHERE id=? AND teacher_id=?) RETURNING id').bind(b.assignmentId,b.classId,b.classId,tid).first();
   return result?reply(200,{ok:true,id:result.id}):reply(404,{error:'Assignment not found.'});
  }
  if(b.action==='assign-activity-group'){
   if(!validReward(b.reward))return reply(400,{error:'Invalid reward.'});const rw=await rewardReady(db,true),reward=b.reward??'star';if(!rw&&reward!=='star')return reply(409,{error:'Apply reward migration 0010 first.'});
   if(!await activitiesReady(db)||!await targetReady(db,true))return reply(409,{error:'Individual activity assignments are not enabled.'});
   const ids=b.studentIds;if(!Array.isArray(ids)||ids.length<1||ids.length>30||ids.some(id=>typeof id!=='string'||!id||id.length>80)||new Set(ids).size!==ids.length)return reply(400,{error:'Choose 1–30 distinct active students.'});
   const a=activityConfig(b.config);if(!a)return reply(400,{error:'Choose 1–8 supported activities without imported music.'});
   const items=JSON.stringify(ids.map(student=>({student,id:crypto.randomUUID()})));
   // One statement: insert all individual assignments or none if any selected student is no longer eligible.
   const q=await db.prepare(`WITH wanted AS (SELECT json_extract(value,'$.student') AS student,json_extract(value,'$.id') AS id FROM json_each(?)),
    eligible AS (SELECT w.student,w.id FROM wanted w JOIN ub_students s ON s.id=w.student WHERE s.class_id=? AND s.revoked_at IS NULL)
    INSERT INTO ub_activity_assignments(id,class_id,title,config,target_student_id${rw?',reward':''})
    SELECT id,?,?,?,student${rw?',?':''} FROM eligible WHERE (SELECT COUNT(*) FROM eligible)=? RETURNING id`).bind(items,b.classId,b.classId,a.title,a.config,...(rw?[reward]:[]),ids.length).all();
   return q.results.length===ids.length?reply(201,{ok:true,count:q.results.length}):reply(409,{error:'One or more selected students are no longer active in this classroom. No assignments were created. Refresh the roster.'});
  }
  if(b.action==='assign-activity'||b.action==='assign'){
   const isActivity=b.action==='assign-activity',target=b.studentId==null?null:b.studentId;if(!validReward(b.reward))return reply(400,{error:'Invalid reward.'});const rw=await rewardReady(db,isActivity),reward=b.reward??'star';if(!rw&&reward!=='star')return reply(409,{error:'Apply reward migration 0010 first.'});
   if(target!==null&&(typeof target!=='string'||!await db.prepare('SELECT id FROM ub_students WHERE id=? AND class_id=? AND revoked_at IS NULL').bind(target,b.classId).first()))return reply(400,{error:'Select an active student in this classroom.'});
   const hasTarget=await targetReady(db,isActivity);
   if(target!==null&&!hasTarget)return reply(409,{error:'Apply the individual assignment database migration first.'});
   if(isActivity){
   if(!await activitiesReady(db))return reply(503,{error:'Apply the activity assignment database migration first.'});
   const a=activityConfig(b.config);if(!a)return reply(400,{error:'Choose 1–8 supported activities without imported music.'});
   const id=crypto.randomUUID();
   if(hasTarget)await db.prepare('INSERT INTO ub_activity_assignments(id,class_id,title,config,target_student_id'+(rw?',reward':'')+') VALUES(?,?,?,?,?'+(rw?',?':'')+')').bind(id,b.classId,a.title,a.config,target,...(rw?[reward]:[])).run();
   else await db.prepare('INSERT INTO ub_activity_assignments(id,class_id,title,config'+(rw?',reward':'')+') VALUES(?,?,?,?'+(rw?',?':'')+')').bind(id,b.classId,a.title,a.config,...(rw?[reward]:[])).run();
   return reply(201,{ok:true,id});
   }
   if(!Object.hasOwn(lessons,b.lessonId))return reply(400,{error:'Unknown lesson.'});
   const existing=hasTarget?await db.prepare('SELECT id FROM ub_assignments WHERE class_id=? AND lesson_id=? AND target_student_id IS ?').bind(b.classId,b.lessonId,target).first():await db.prepare('SELECT id FROM ub_assignments WHERE class_id=? AND lesson_id=?').bind(b.classId,b.lessonId).first();
   if(existing)return reply(200,{ok:true,id:existing.id});
   const id=crypto.randomUUID();
   if(hasTarget)await db.prepare('INSERT INTO ub_assignments(id,class_id,lesson_id,target_student_id'+(rw?',reward':'')+') VALUES(?,?,?,?'+(rw?',?':'')+')').bind(id,b.classId,b.lessonId,target,...(rw?[reward]:[])).run();
   else await db.prepare('INSERT INTO ub_assignments(id,class_id,lesson_id'+(rw?',reward':'')+') VALUES(?,?,?'+(rw?',?':'')+')').bind(id,b.classId,b.lessonId,...(rw?[reward]:[])).run();
   return reply(201,{ok:true,id});
  }
  return reply(400,{error:'Unknown action.'});
 }catch{return reply(500,{error:'Request failed. Check the pilot database and try again.'});}
}
