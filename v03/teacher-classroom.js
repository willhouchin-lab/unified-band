(()=>{'use strict';
const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let busy=false;
async function api(body){const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{};const r=await fetch('/api/lms/teacher',{...options,credentials:'same-origin',cache:'no-store'});let data;try{data=await r.json();}catch{throw Error('LMS API unavailable. Check the deployment.');}if(!r.ok){const e=Error(data.error||'Request failed.');e.status=r.status;throw e;}return data;}
function status(s){$('status').textContent=s;}
function signIn(){ $('login').hidden=false;$('workspace').hidden=true;$('logout').hidden=true; }
function showCode(data){$('codeAlias').textContent='Student ID: '+data.alias;$('studentCode').textContent='PIN: '+data.code;$('copyStatus').textContent='';$('codeDialog').showModal();}
function button(label,fn,primary=false){const b=el('button',label);b.type='button';if(primary)b.className='primary';b.onclick=()=>act(fn);return b;}
async function act(fn){if(busy)return;busy=true;status('Working…');try{await fn();status('');}catch(e){if(e.status===401)signIn();status(e.message);}finally{busy=false;}}
async function refresh(){let data;try{data=await api();}catch(e){signIn();if(e.status!==401)throw e;return;}
 $('login').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;$('classes').replaceChildren();
 for(const c of data.classes){const sec=el('section'),students=data.students.filter(s=>s.class_id===c.id),assignments=data.assignments.filter(a=>a.class_id===c.id);
 sec.append(el('h2',c.label),el('p',students.filter(s=>!s.revoked_at).length+' active students · '+assignments.length+' assignments'));
 const actions=el('div');actions.className='actions';actions.append(button('Add demo student',async()=>{const d=await api({action:'add-student',classId:c.id});showCode(d);await refresh();},true));
 const pick=el('select');pick.setAttribute('aria-label','Choose lesson');for(const [id,name] of Object.entries(data.lessons)){const opt=el('option',name);opt.value=id;opt.disabled=assignments.some(a=>a.lesson_id===id);pick.append(opt);}const avail=Array.from(pick.options).find(o=>!o.disabled);if(avail)pick.value=avail.value;else pick.disabled=true;
 const assign=button('Assign lesson',async()=>{await api({action:'assign',classId:c.id,lessonId:pick.value});await refresh();});assign.disabled=!avail;actions.append(pick,assign);const studio=el('a','Assign activity →');studio.href='teacher-studio.html?classId='+encodeURIComponent(c.id);actions.append(studio);sec.append(actions);
 const wrap=el('div');wrap.className='scroll';const table=el('table'),head=el('thead'),row=el('tr');row.append(el('th','Student ID'),el('th','Instrument'));for(const a of assignments)row.append(el('th',a.kind==='activity'?a.title+' (activity)':data.lessons[a.lesson_id]));row.append(el('th','Access'));head.append(row);table.append(head);const body=el('tbody');
 for(const s of students){const tr=el('tr');tr.append(el('td',s.alias+(s.revoked_at?' (revoked)':'')),el('td',s.instrument||'Not selected'));for(const a of assignments){const mask=data.progress.find(p=>p.student_id===s.id&&p.assignment_id===a.id)?.step_mask||0;tr.append(el('td',mask===3?'Complete':mask?'In progress':'Not started'));}
 const td=el('td');td.className='actions';if(!s.revoked_at&&data.pinVaultReady)td.append(button('Show PIN',async()=>{const d=await api({action:'show-pin',classId:c.id,studentId:s.id});showCode(d);}));td.append(button(s.revoked_at?'Re-enable / new PIN':'New PIN',async()=>{if(!confirm('Generate a new PIN for '+s.alias+'? Their old PIN will stop working.'))return;const d=await api({action:'rotate-code',classId:c.id,studentId:s.id});showCode(d);await refresh();}));if(!s.revoked_at)td.append(button('Revoke',async()=>{if(!confirm('Revoke this student PIN?'))return;await api({action:'revoke-student',classId:c.id,studentId:s.id});await refresh();}));const remove=button('Remove',async()=>{if(!confirm('Permanently remove '+s.alias+'? Their account, access and saved progress will be deleted. This cannot be undone.'))return;await api({action:'remove-student',classId:c.id,studentId:s.id});await refresh();});remove.className='danger';td.append(remove);tr.append(td);body.append(tr);}
 table.append(body);wrap.append(table);sec.append(wrap);if(!students.length)sec.append(el('p','No students yet. Add a fictional student to test enrollment.'));$('classes').append(sec);
 }}
 $('loginForm').onsubmit=e=>{e.preventDefault();const secret=$('secret').value;$('secret').value='';act(async()=>{await api({action:'login',secret});await refresh();});};
 $('classForm').onsubmit=e=>{e.preventDefault();act(async()=>{await api({action:'create-class',label:$('label').value});$('label').value='';await refresh();});};
 $('refreshProgress').onclick=()=>act(refresh);
 $('logout').onclick=()=>act(async()=>{await api({action:'logout'});$('classes').replaceChildren();signIn();});
 $('closeCode').onclick=()=>$('codeDialog').close();$('codeDialog').addEventListener('close',()=>{$('studentCode').textContent='';$('codeAlias').textContent='';$('copyStatus').textContent='';});
 $('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('codeAlias').textContent+'\n'+$('studentCode').textContent);$('copyStatus').textContent='Copied.';}catch{$('copyStatus').textContent='Select and copy the ID and PIN manually.';}};
 act(refresh);
})();