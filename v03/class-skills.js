/* Class reporting: per-student weighted results, equal-student classroom mean.
   No evidence is null, never zero. No storage or network. */
window.UBClassSkills=(()=>{
 const T=window.UBPerformanceTrends;
 const activityKey=r=>[r.activity,r.mode].join('|');
 function dateFilter(rows,days,now=Date.now()){if(!days)return rows;return rows.filter(r=>{const t=Date.parse(String(r.created_at).replace(' ','T')+(String(r.created_at).endsWith('Z')?'':'Z'));return Number.isFinite(t)&&t>=now-days*86400000&&t<=now+60000;});}
 function columns(r,detailed){const ms=T.metrics(r);if(detailed)return ms.filter(([k])=>k==='detail'||/^p[0-4]$|^r[0-4]$/.test(k));return ms.filter(([k])=>k==='run'||k==='melody'||k==='rhythm');}
 function conditions(rows,metric){return [...new Set(rows.flatMap(r=>T.observations(r,metric).map(o=>o.condition)))];}
 function report(students,rows,cols,condition,threshold){
  const byStudent=new Map();for(const r of rows){if(!byStudent.has(r.student_id))byStudent.set(r.student_id,[]);byStudent.get(r.student_id).push(r);}
  const learners=students.map(s=>{const history=byStudent.get(s.id)||[];return {student:s,cells:cols.map(([id])=>{let n=0,d=0,runs=0,goals=0,met=0;for(const r of history){const obs=T.observations(r,id).find(o=>o.condition===condition);if(!obs)continue;n+=obs.n;d+=obs.d;runs++;if(Number.isFinite(obs.goal)){goals++;if(obs.n*100>=obs.goal*obs.d)met++;}}return d?{n,d,runs,percent:100*n/d,goals,met}:null;})};});
  const groups=cols.map(([id,label],i)=>{const cells=learners.map(x=>x.cells[i]).filter(Boolean),n=cells.reduce((a,x)=>a+x.n,0),d=cells.reduce((a,x)=>a+x.d,0);return {id,label,assessed:cells.length,total:learners.length,mean:cells.length?cells.reduce((a,x)=>a+x.percent,0)/cells.length:null,pooled:d?100*n/d:null,below:cells.filter(x=>x.percent<threshold).length,n,d,runs:cells.reduce((a,x)=>a+x.runs,0)};});
  return {learners,groups};
 }
 return {activityKey,dateFilter,columns,conditions,report};
})();