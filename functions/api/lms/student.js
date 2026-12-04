// Student pilot API. No names, no public roster, no PINs returned.
const COOKIE='__Host-ub_student',TTL=8*3600,WINDOW=600;
const instruments=['Flute','Trumpet','Alto saxophone','Violin'];
const lessons={'make-a-sound':'Make a Sound','sound-and-silence':'Sound and Silence','two-sounds-per-beat':'Two Sounds per Beat'};
const enc=new TextEncoder(),hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
const now=()=>Math.floor(Date.now()/1000);
async function hash(s){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))));}
async function hmac(secret,s){const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(s))));}
function same(a,b){let d=a.length^b.length;for(let i=0;i<64;i++)d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return d===0;}
function reply(status,body,setCookie){const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};if(setCookie)headers['Set-Cookie']=setCookie;if(status===429)headers['Retry-After']=String(WINDOW);return new Response(JSON.stringify(body),{status,headers});}
const cookie=(v,age)=>COOKIE+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
function token(req){return (req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';}
async function session(db,req){const t=token(req);if(!/^[a-f0-9]{48}$/.test(t))return null;return db.prepare('SELECT s.id,s.class_id,s.alias,s.instrument,s.avatar_id FROM ub_sessions x JOIN ub_students s ON s.id=x.student_id WHERE x.token_hash=? AND x.expires_at>? AND s.revoked_at IS NULL').bind(await hash(t),now()).first();}
// SQLite conditional UPSERT is atomic. A blocked bucket is not incremented.
async function take(db,bucket,start,limit){
 const row=await db.prepare('INSERT INTO ub_login_limits(bucket,window_start,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET window_start=excluded.window_start,attempts=CASE WHEN ub_login_limits.window_start=excluded.window_start THEN ub_login_limits.attempts+1 ELSE 1 END WHERE ub_login_limits.window_start<>excluded.window_start OR ub_login_limits.attempts<? RETURNING attempts').bind(bucket,start,limit).first();
 return !!row;
}
async function allowAttempt(db,req,secret,alias){
 const start=Math.floor(now()/WINDOW)*WINDOW;
 // Bound source and ID bucket creation using a global budget. Do not store raw IPs.
 if(!await take(db,'global',start,180))return false;
 const source=await hmac(secret,'ub-login-source-v1:'+ (req.headers.get('CF-Connecting-IP')||'unknown'));
 if(!await take(db,'source:'+source,start,60))return false;
 if(!await take(db,'id:'+alias,start,5))return false;
 await db.prepare('DELETE FROM ub_login_limits WHERE window_start<?').bind(start-WINDOW).run();
 return true;
}
async function activitiesReady(db){const q=await db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('ub_activity_assignments','ub_activity_progress')").first();return q?.n===2;}
async function targetReady(db,activity=false){const q=await db.prepare(activity?'PRAGMA table_info(ub_activity_assignments)':'PRAGMA table_info(ub_assignments)').all();return q.results.some(c=>c.name==='target_student_id');}
async function stepTrackingReady(db){const q=await db.prepare('PRAGMA table_info(ub_activity_progress)').all();return q.results.some(c=>c.name==='completed_mask');}
function customProgress(a){const total=JSON.parse(a.config)[3].length,all=(1<<total)-1,completedMask=a.completed_mask==null?(a.mask===3?all:0):a.completed_mask&all;return {id:a.id,title:a.title,config:a.config,kind:'activity',mask:a.mask,total,completedMask};}
export async function onRequest({request,env}){
 const db=env.DB,secret=env.UB_TEACHER_SECRET;
 if(!db||typeof secret!=='string'||secret.length<32)return reply(503,{error:'Student access is not configured.'});
 if(!['GET','POST'].includes(request.method))return reply(405,{error:'Method not allowed.'});
 let b={};
 if(request.method==='POST'){
  if(request.headers.get('Origin')!==new URL(request.url).origin||!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('application/json'))return reply(403,{error:'Request origin not allowed.'});
  try{const raw=await request.text();if(raw.length>4096)return reply(413,{error:'Request too large.'});b=JSON.parse(raw);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();}catch{return reply(400,{error:'Invalid request.'});}
 }
 try{
  if(request.method==='POST'&&b.action==='login'){
   const alias=typeof b.alias==='string'?b.alias.trim().toUpperCase():'',pin=b.pin;
   if(!/^[A-Z][0-9]$/.test(alias)||typeof pin!=='string'||!/^\d{4}$/.test(pin))return reply(400,{error:'Enter your two-character ID and four-digit PIN.'});
   if(!await allowAttempt(db,request,secret,alias))return reply(429,{error:'Too many sign-in attempts. Try again in 10 minutes or ask your teacher.'});
   const digest=await hmac(secret,'ub-student-pin-v1:'+alias+':'+pin);
   const s=await db.prepare('SELECT id,code_hash,revoked_at FROM ub_students WHERE alias=?').bind(alias).first();
   if(!same(digest,s?.code_hash||'0'.repeat(64))||!s||s.revoked_at)return reply(401,{error:'ID or PIN is incorrect.'});
   const t=random(),old=token(request);
   const results=await db.batch([
    db.prepare('DELETE FROM ub_sessions WHERE expires_at<=?').bind(now()),
    db.prepare('DELETE FROM ub_sessions WHERE token_hash=? AND student_id IS NOT NULL').bind(await hash(old)),
    db.prepare('INSERT INTO ub_sessions(token_hash,student_id,expires_at) SELECT ?,id,? FROM ub_students WHERE id=? AND code_hash=? AND revoked_at IS NULL').bind(await hash(t),now()+TTL,s.id,digest)
   ]);
   if(results[2].meta.changes!==1)return reply(401,{error:'ID or PIN is incorrect.'});
   return reply(200,{ok:true},cookie(t,TTL));
  }
  const s=await session(db,request);
  if(!s)return reply(401,{error:'Student sign-in required.'},cookie('',0));
  const lessonTargets=await targetReady(db),activityTargets=await targetReady(db,true),stepTracking=await stepTrackingReady(db);
  if(request.method==='GET'){
   const rows=await db.prepare('SELECT a.id,a.lesson_id,COALESCE(p.step_mask,0) AS step_mask FROM ub_assignments a LEFT JOIN ub_progress p ON p.assignment_id=a.id AND p.student_id=? AND p.class_id=a.class_id WHERE a.class_id=?'+(lessonTargets?' AND (a.target_student_id IS NULL OR a.target_student_id=?)':'')+' ORDER BY a.created_at,a.id').bind(...(lessonTargets?[s.id,s.class_id,s.id]:[s.id,s.class_id])).all();
   let custom=[];
   if(await activitiesReady(db)){const ar=await db.prepare('SELECT a.id,a.title,a.config,COALESCE(p.step_mask,0) AS mask'+(stepTracking?',p.completed_mask':',NULL AS completed_mask')+' FROM ub_activity_assignments a LEFT JOIN ub_activity_progress p ON p.assignment_id=a.id AND p.student_id=? AND p.class_id=a.class_id WHERE a.class_id=?'+(activityTargets?' AND (a.target_student_id IS NULL OR a.target_student_id=?)':'')+' ORDER BY a.created_at,a.id').bind(...(activityTargets?[s.id,s.class_id,s.id]:[s.id,s.class_id])).all();custom=ar.results.map(customProgress);}
   return reply(200,{student:{alias:s.alias,instrument:s.instrument,avatarId:s.avatar_id},activityStepTracking:stepTracking,assignments:[...rows.results.map(a=>({id:a.id,lessonId:a.lesson_id,title:lessons[a.lesson_id],mask:a.step_mask})),...custom]});
  }
  if(b.action==='logout'){
   await db.prepare('DELETE FROM ub_sessions WHERE token_hash=? AND student_id=?').bind(await hash(token(request)),s.id).run();
   return reply(200,{ok:true},cookie('',0));
  }
  if(b.action==='profile'){
   const avatars=['side-eye','beanie','glasses','headphones','braids','pink-hair','pigeon','business-frog','possum','cat','capybara','goose','ghost','cyclops','alien-blob','dragon','potato','toaster','pickle','banana','sock','pizza','traffic-cone','mushroom','cowboy-egg','disco-ball','bread','tv-robot','calculator','broken-robot'];
   if(b.alias!==s.alias||!instruments.includes(b.instrument)||!avatars.includes(b.avatarId))return reply(400,{error:'Choose your instrument and avatar.'});
   const result=await db.prepare('UPDATE ub_students SET instrument=?,avatar_id=? WHERE id=? AND revoked_at IS NULL AND EXISTS (SELECT 1 FROM ub_sessions WHERE token_hash=? AND student_id=? AND expires_at>?)').bind(b.instrument,b.avatarId,s.id,await hash(token(request)),s.id,now()).run();
   return result.meta.changes===1?reply(200,{ok:true}):reply(401,{error:'Student sign-in required.'},cookie('',0));
  }
  if(b.action==='instrument')return reply(409,{error:'Use Edit Profile on your student homepage to change your instrument.'});
  if(b.action==='activity-step'){
   if(!stepTracking)return reply(409,{error:'Your teacher needs to enable individual activity progress in the database.'});
   if(b.alias!==s.alias||typeof b.assignmentId!=='string'||b.assignmentId.length>80||!Number.isInteger(b.step)||b.step<0||b.step>7)return reply(400,{error:'Invalid activity request.'});
   const bit=1<<b.step,t=await hash(token(request)),stamp=now();
   const all="((1 << json_array_length(a.config,'$[3]')) - 1)";
   // Store individual bits, and keep the existing summary status for older teacher views.
   const result=await db.prepare(`INSERT INTO ub_activity_progress(class_id,student_id,assignment_id,step_mask,completed_mask)
   SELECT a.class_id,s.id,a.id,CASE WHEN ?=${all} THEN 3 ELSE 1 END,?
   FROM ub_activity_assignments a JOIN ub_students s ON s.class_id=a.class_id JOIN ub_sessions x ON x.student_id=s.id
   WHERE a.id=? AND s.id=? AND s.alias=? AND s.revoked_at IS NULL AND x.token_hash=? AND x.expires_at>?
   ${activityTargets?'AND (a.target_student_id IS NULL OR a.target_student_id=s.id)':''}
   AND ? < json_array_length(a.config,'$[3]')
   ON CONFLICT(student_id,assignment_id) DO UPDATE SET
   completed_mask=(COALESCE(ub_activity_progress.completed_mask,CASE WHEN ub_activity_progress.step_mask=3 THEN (SELECT (1 << json_array_length(config,'$[3]'))-1 FROM ub_activity_assignments WHERE id=excluded.assignment_id) ELSE 0 END) | excluded.completed_mask),
   step_mask=CASE WHEN (COALESCE(ub_activity_progress.completed_mask,CASE WHEN ub_activity_progress.step_mask=3 THEN (SELECT (1 << json_array_length(config,'$[3]'))-1 FROM ub_activity_assignments WHERE id=excluded.assignment_id) ELSE 0 END) | excluded.completed_mask)=(SELECT (1 << json_array_length(config,'$[3]'))-1 FROM ub_activity_assignments WHERE id=excluded.assignment_id) THEN 3 ELSE 1 END,
   updated_at=CURRENT_TIMESTAMP RETURNING step_mask,completed_mask`).bind(bit,bit,b.assignmentId,s.id,s.alias,t,stamp,b.step).first();
   return result?reply(200,{ok:true,mask:result.step_mask,completedMask:result.completed_mask}):reply(409,{error:'Activity progress could not be saved. Reopen your assignment.'});
  }
  if(b.action==='activity-progress'){
   if(stepTracking)return reply(409,{error:'Refresh your assignment to use the new activity progress tracking.'});
   if(b.alias!==s.alias||typeof b.assignmentId!=='string'||b.assignmentId.length>80||![0,1].includes(b.step)||!await activitiesReady(db))return reply(400,{error:'Invalid activity request.'});
   const bit=b.step===0?1:3,t=await hash(token(request)),stamp=now();
   const result=await db.prepare(`INSERT INTO ub_activity_progress(class_id,student_id,assignment_id,step_mask)
   SELECT a.class_id,s.id,a.id,? FROM ub_activity_assignments a JOIN ub_students s ON s.class_id=a.class_id JOIN ub_sessions x ON x.student_id=s.id
   WHERE a.id=? AND s.id=? AND s.alias=? AND s.revoked_at IS NULL AND x.token_hash=? AND x.expires_at>?
   ${activityTargets?'AND (a.target_student_id IS NULL OR a.target_student_id=s.id)':''}
   AND (?=1 OR EXISTS(SELECT 1 FROM ub_activity_progress p WHERE p.student_id=s.id AND p.assignment_id=a.id AND (p.step_mask & 1)=1))
   ON CONFLICT(student_id,assignment_id) DO UPDATE SET step_mask=ub_activity_progress.step_mask | excluded.step_mask,updated_at=CURRENT_TIMESTAMP RETURNING step_mask`).bind(bit,b.assignmentId,s.id,s.alias,t,stamp,bit).first();
   return result?reply(200,{ok:true,mask:result.step_mask}):reply(409,{error:'Activity progress could not be saved. Reopen your assignment.'});
  }
  if(b.action==='progress'){
   if(b.alias!==s.alias||typeof b.assignmentId!=='string'||b.assignmentId.length>80||!Object.hasOwn(lessons,b.lessonId)||![0,1].includes(b.step))return reply(400,{error:'Invalid lesson progress request. Reopen your assignment.'});
   const bit=1<<b.step,t=await hash(token(request)),stamp=now();
   // One atomic, membership-checked write. Step 2 requires previously saved step 1.
   const result=await db.prepare(`INSERT INTO ub_progress(class_id,student_id,assignment_id,step_mask)
     SELECT a.class_id,s.id,a.id,? FROM ub_assignments a JOIN ub_students s ON s.class_id=a.class_id
     JOIN ub_sessions x ON x.student_id=s.id
     WHERE a.id=? AND a.lesson_id=? AND s.id=? AND s.alias=? AND s.revoked_at IS NULL
       AND x.token_hash=? AND x.expires_at>?
       ${lessonTargets?'AND (a.target_student_id IS NULL OR a.target_student_id=s.id)':''}
       AND (?=1 OR EXISTS(SELECT 1 FROM ub_progress p WHERE p.student_id=s.id AND p.assignment_id=a.id AND (p.step_mask & 1)=1))
     ON CONFLICT(student_id,assignment_id) DO UPDATE SET step_mask=ub_progress.step_mask | excluded.step_mask,updated_at=CURRENT_TIMESTAMP
     RETURNING step_mask`).bind(bit,b.assignmentId,b.lessonId,s.id,s.alias,t,stamp,bit).first();
   return result?reply(200,{ok:true,mask:result.step_mask}):reply(409,{error:'Progress could not be saved. Reopen your assignment and try again.'});
  }
  return reply(400,{error:'Unknown action.'});
 }catch{return reply(503,{error:'Student service is not ready. Ask your teacher.'});}
}
