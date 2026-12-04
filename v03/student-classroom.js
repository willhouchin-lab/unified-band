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
$('alias').oninput=()=>{$('alias').value=$('alias').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,2);};
$('pin').oninput=()=>{$('pin').value=$('pin').value.replace(/[^0-9]/g,'').slice(0,4);};
$('loginForm').onsubmit=e=>{e.preventDefault();const alias=$('alias').value,pin=$('pin').value;$('pin').value='';act(async()=>{await api({action:'login',alias,pin});await refresh();});};
window.addEventListener('pageshow',e=>{if(e.persisted)act(refresh);});$('refresh').onclick=()=>act(refresh);$('logout').onclick=()=>act(async()=>{await api({action:'logout'});try{sessionStorage.removeItem('ub-classroom-mode');sessionStorage.removeItem('ub-display-name');}catch{}login();});act(refresh);
})();