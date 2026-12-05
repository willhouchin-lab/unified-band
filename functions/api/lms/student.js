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
async function resultsReady(db){const row=await db.prepare("SELECT 1 AS ready FROM sqlite_master WHERE type='table' AND name='ub_activity_results'").first();return !!row;}
function validatePitchEvidence(step,score){
 const raw=score.pitchEvidence;if(raw===undefined)return null;
 if(!['note','finger'].includes(step[0])||!Array.isArray(raw)||!raw.length||raw.length>score.total)return false;
 const allowed=String(step[5]).split(',').map(Number),build=step[0]==='finger'&&step[2]==='build',reverse=step[0]==='finger'&&step[2]==='finger',seen=new Set();let count=0,correct=0;
 for(const row of raw){if(!Array.isArray(row)||row.length!==4||!row.every(Number.isInteger))return false;const [degree,flags,answer,n]=row,key=[degree,flags,answer].join(',');
 if(!allowed.includes(degree)||flags<0||flags>15||(flags&4)&&!(flags&8)||step[0]==='note'&&(flags&2)||reverse&&(flags&12)||n<1||n>score.total||seen.has(key))return false;
 if(build?answer!==degree&&answer!==-1:!allowed.includes(answer))return false;
 seen.add(key);count+=n;if(answer===degree)correct+=n;}
 return count===score.total&&correct===score.correct?JSON.stringify(raw):false;
}
async function pitchEvidenceReady(db){const q=await db.prepare('PRAGMA table_info(ub_activity_results)').all();return q.results.some(c=>c.name==='pitch_evidence');}
function validateRhythmEvidence(step,score){
 const raw=score.rhythmEvidence;if(raw===undefined)return null;
 const mode=step[2];if(step[0]!=='rhythm'||!['detect','echo'].includes(mode)||!Array.isArray(raw)||raw.length!==score.total)return false;
 const types=['ta','tadi','rest','half','halfrest','hold'],allowed=String(step[6]).split(',');
 function pattern(p){if(typeof p!=='string'||!(/^[0-5]{4}$/).test(p))return null;let mask=0;for(let i=0;i<4;i++){const t=+p[i];if(t===5){if(i===0||!['3','4'].includes(p[i-1]))return null;continue;}if(!allowed.includes(types[t])||((t===3||t===4)&&p[i+1]!=='5'))return null;if(t===0||t===3)mask|=1<<(i*2);if(t===1)mask|=3<<(i*2);}return mask||null;}
 let correct=0;
 for(const row of raw){if(!Array.isArray(row)||row.length!==5)return false;const [target,answer,extra,flags,tempo]=row,expected=pattern(target);if(expected===null||!Number.isInteger(flags)||!Number.isInteger(tempo)||tempo!==step[7]||tempo<50||tempo>120||tempo%5!==0)return false;
 if(mode==='detect'){if(flags<0||flags>7||((flags&4)&&!(flags&2))||extra!==0||pattern(answer)===null)return false;if(target===answer)correct++;}
 else{if(![8,12].includes(flags)||!Number.isInteger(answer)||answer<0||answer>255||(answer&~expected)!==0||!Number.isInteger(extra)||extra<0||extra>15)return false;if(answer===expected&&extra===0)correct++;}
 }
 return correct===score.correct?JSON.stringify(raw):false;
}
async function rhythmEvidenceReady(db){const q=await db.prepare('PRAGMA table_info(ub_activity_results)').all();return q.results.some(c=>c.name==='rhythm_evidence');}
function validateResult(step,raw){
 if(!Array.isArray(step)||!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const [activity,,mode]=step,settings=step[10]||[10,70,1],goal=settings[1];
 if(![50,60,70,80,90,100].includes(goal))return null;
 if(activity==='play'){if(!Number.isInteger(raw.pitch)||!Number.isInteger(raw.rhythm)||raw.pitch<0||raw.pitch>100||raw.rhythm<0||raw.rhythm>100)return null;return {activity,mode,goal,correct:null,total:null,pitch:raw.pitch,rhythm:raw.rhythm};}
 if(!(['note','finger','listen'].includes(activity)||activity==='rhythm'&&['detect','echo'].includes(mode)))return null;
 if(!Number.isInteger(raw.correct)||raw.total!==settings[0]||![3,5,10,15,20].includes(raw.total)||raw.correct<0||raw.correct>raw.total)return null;
 return {activity,mode,goal,correct:raw.correct,total:raw.total,pitch:null,rhythm:null};
}
async function rewardReady(db,activity){const q=await db.prepare('PRAGMA table_info('+(activity?'ub_activity_assignments':'ub_assignments')+')').all();return q.results.some(c=>c.name==='reward');}
function customProgress(a){const total=JSON.parse(a.config)[3].length,all=(1<<total)-1,completedMask=a.completed_mask==null?(a.mask===3?all:0):a.completed_mask&all;return {id:a.id,title:a.title,config:a.config,kind:'activity',reward:a.reward??'star',mask:a.mask,total,completedMask};}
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
   const lessonRewards=await rewardReady(db,false),activityRewards=await rewardReady(db,true);
   const rows=await db.prepare('SELECT a.id,a.lesson_id,COALESCE(p.step_mask,0) AS step_mask'+(lessonRewards?',a.reward':'')+' FROM ub_assignments a LEFT JOIN ub_progress p ON p.assignment_id=a.id AND p.student_id=? AND p.class_id=a.class_id WHERE a.class_id=?'+(lessonTargets?' AND (a.target_student_id IS NULL OR a.target_student_id=?)':'')+' ORDER BY a.created_at,a.id').bind(...(lessonTargets?[s.id,s.class_id,s.id]:[s.id,s.class_id])).all();
   let custom=[];
   if(await activitiesReady(db)){const ar=await db.prepare('SELECT a.id,a.title,a.config,COALESCE(p.step_mask,0) AS mask'+(stepTracking?',p.completed_mask':',NULL AS completed_mask')+(activityRewards?',a.reward':'')+' FROM ub_activity_assignments a LEFT JOIN ub_activity_progress p ON p.assignment_id=a.id AND p.student_id=? AND p.class_id=a.class_id WHERE a.class_id=?'+(activityTargets?' AND (a.target_student_id IS NULL OR a.target_student_id=?)':'')+' ORDER BY a.created_at,a.id').bind(...(activityTargets?[s.id,s.class_id,s.id]:[s.id,s.class_id])).all();custom=ar.results.map(customProgress);}
   return reply(200,{student:{alias:s.alias,instrument:s.instrument,avatarId:s.avatar_id},activityStepTracking:stepTracking,activityResults:await resultsReady(db),assignments:[...rows.results.map(a=>({id:a.id,lessonId:a.lesson_id,title:lessons[a.lesson_id],reward:a.reward??'star',mask:a.step_mask})),...custom]});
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
  if(b.action==='activity-result'){
   if(!await resultsReady(db))return reply(409,{error:'Performance history is not enabled yet.'});
   if(b.alias!==s.alias||!instruments.includes(s.instrument)||typeof b.assignmentId!=='string'||b.assignmentId.length>80||!Number.isInteger(b.step)||b.step<0||b.step>7||typeof b.attemptId!=='string'||!(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(b.attemptId)))return reply(400,{error:'Invalid activity result.'});
   const a=await db.prepare('SELECT id,config FROM ub_activity_assignments WHERE id=? AND class_id=?'+(activityTargets?' AND (target_student_id IS NULL OR target_student_id=?)':'')).bind(...(activityTargets?[b.assignmentId,s.class_id,s.id]:[b.assignmentId,s.class_id])).first();
   if(!a)return reply(404,{error:'Assignment not found.'});
   const step=JSON.parse(a.config)[3][b.step],v=validateResult(step,b.score);if(!v)return reply(400,{error:'Result does not match this activity.'});
   const detail=validatePitchEvidence(step,b.score);if(detail===false)return reply(400,{error:'Pitch evidence does not match this activity result.'});const detailed=await pitchEvidenceReady(db),rhythmDetail=validateRhythmEvidence(step,b.score);if(rhythmDetail===false)return reply(400,{error:'Rhythm evidence does not match this activity result.'});const rhythmDetailed=await rhythmEvidenceReady(db);
   const t=await hash(token(request));
   const row=await db.prepare(`INSERT INTO ub_activity_results(class_id,student_id,assignment_id,step,attempt_id,activity,mode,correct,total,pitch,rhythm,goal,instrument${detailed?',pitch_evidence':''}${rhythmDetailed?',rhythm_evidence':''})
   SELECT a.class_id,s.id,a.id,?,?,?,?,?,?,?,?,?,s.instrument${detailed?',?':''}${rhythmDetailed?',?':''}
   FROM ub_activity_assignments a JOIN ub_students s ON s.class_id=a.class_id JOIN ub_sessions x ON x.student_id=s.id
   WHERE a.id=? AND a.config=? AND s.id=? AND s.alias=? AND s.revoked_at IS NULL AND s.instrument=? AND x.token_hash=? AND x.expires_at>?
   ${activityTargets?'AND (a.target_student_id IS NULL OR a.target_student_id=s.id)':''}
   ON CONFLICT(student_id,assignment_id,step,attempt_id) DO NOTHING RETURNING attempt_id`).bind(b.step,b.attemptId,v.activity,v.mode,v.correct,v.total,v.pitch,v.rhythm,v.goal,...(detailed?[detail]:[]),...(rhythmDetailed?[rhythmDetail]:[]),a.id,a.config,s.id,s.alias,s.instrument,t,now()).first();
   if(row)return reply(201,{ok:true});
   const existing=await db.prepare('SELECT r.attempt_id FROM ub_activity_results r JOIN ub_students s ON s.id=r.student_id JOIN ub_sessions x ON x.student_id=s.id WHERE r.student_id=? AND r.assignment_id=? AND r.step=? AND r.attempt_id=? AND s.revoked_at IS NULL AND x.token_hash=? AND x.expires_at>?').bind(s.id,a.id,b.step,b.attemptId,t,now()).first();
   return existing?reply(200,{ok:true}):reply(409,{error:'Performance result could not be saved.'});
  }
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
