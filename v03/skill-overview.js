/* Compact cross-activity formative overview. Detailed evidence only; never infer a symbol score from a run total. */
window.UBSkillOverview=(()=>{
 const T=window.UBPerformanceTrends;
 const domains=[
  {id:'pitch',title:'Pitches',subtitle:'Note recognition',symbols:['Do','Re','Mi','Fa','Sol'],metric:'p',activities:['note']},
  {id:'rhythm',title:'Rhythms',subtitle:'Reading and echoing',symbols:['Ta','Ta-di','Quarter rest','Ta-a','Half rest'],metric:'r',activities:['rhythm']},
  {id:'finger',title:'Fingerings',subtitle:'Instrument fingerings',symbols:['Do','Re','Mi','Fa','Sol'],metric:'p',activities:['finger']}
 ];
 function student(rows,instrument){return domains.map(domain=>{
  const totals=domain.symbols.map(()=>({n:0,d:0}));let runs=0;
  for(const r of rows){
   if(!domain.activities.includes(r.activity)||domain.id==='finger'&&r.instrument!==instrument)continue;
   let used=false;
   for(let i=0;i<totals.length;i++)for(const v of T.observations(r,domain.metric+i)){
    totals[i].n+=v.n;totals[i].d+=v.d;used=true;
   }
   if(used)runs++;
  }
  const n=totals.reduce((s,v)=>s+v.n,0),d=totals.reduce((s,v)=>s+v.d,0);
  return {...domain,items:totals.map((v,i)=>({...v,label:domain.symbols[i],percent:v.d?100*v.n/v.d:null})),percent:d?100*n/d:null,n,d,runs};
 });}
 function classroom(students,rows){
  const indexed=new Map();for(const r of rows){if(!indexed.has(r.student_id))indexed.set(r.student_id,[]);indexed.get(r.student_id).push(r);}
  const learners=students.map(s=>({student:s,domains:student(indexed.get(s.id)||[],s.instrument)}));
  const avg=vs=>vs.length?vs.reduce((s,v)=>s+v,0)/vs.length:null;
  const summary=domains.map((domain,i)=>{
   const scores=learners.map(l=>l.domains[i]),assessed=scores.filter(s=>s.percent!==null);
   return {...domain,percent:avg(assessed.map(s=>s.percent)),assessed:assessed.length,total:students.length,
    items:domain.symbols.map((label,j)=>{const cells=scores.map(s=>s.items[j]).filter(v=>v.percent!==null);return {label,percent:avg(cells.map(v=>v.percent)),assessed:cells.length,total:students.length};})};
  });
  return {summary,learners};
 }
 return {domains,student,classroom};
})();