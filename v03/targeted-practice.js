/* Rule-based, teacher-reviewed reinforcement drafts. Never auto-assign. */
window.UBTargetedPractice=(()=>{
 const S=UBStudent,L=UBLessons,names=['Do','Re','Mi','Fa','Sol'],rhythmNames=['Ta','Ta-di','Quarter rest','Ta-a','Half rest'];
 function plan(row,skill,condition,threshold){
  if(!Array.isArray(row?.task_settings)||!L.accuracyGoals.includes(threshold))return null;
  const [rawP,rawR,tempo]=row.task_settings,ps=S.pitches(rawP),rs=S.rhythms(rawR);
  const isPitch=['note','finger'].includes(row.activity)&&/^p[0-4]$/.test(skill),isRhythm=row.activity==='rhythm'&&['detect','echo'].includes(row.mode)&&/^r[0-4]$/.test(skill);if(!isPitch&&!isRhythm)return null;
  const index=Number(skill[1]),target=isPitch?index:S.rhythmTypes[index];if(isPitch?!ps.includes(target):!rs.includes(target))return null;
  let pitches=ps,rhythms=rs,name=isPitch?names[index]:rhythmNames[index];
  if(isPitch){pitches=[target,...ps.filter(d=>d!==target).sort((a,b)=>Math.abs(a-target)-Math.abs(b-target)||a-b).slice(0,1)].sort((a,b)=>a-b);}
  if(isRhythm){const contrast=rs.filter(t=>t!==target).sort((a,b)=>Number(S.voiced(b))-Number(S.voiced(a)))[0];rhythms=S.rhythms([target,...(contrast?[contrast]:[])]);if(!rhythms.some(S.voiced))return null;}
  const labels=condition.includes('Labels shown'),color=condition.startsWith('Color shown'),audio=condition.includes('Audio hint requested')||condition.includes('Audio available'),rhythmLabels=condition.startsWith('Syllables shown'),metro=condition.includes('Audible beat guide on')||condition.includes('audible beat guide');
  const p=S.normalize({pitches,rhythms,tempo:String(tempo),color:isPitch&&color,labels:isPitch&&row.activity==='finger'&&labels,audio:isPitch&&audio,finger:false,rhythmLabels:isRhythm&&rhythmLabels,pulse:true,metro:isRhythm&&metro});
  const a=row.activity,mode=row.mode,contrastText=isPitch?pitches.map(d=>names[d]).join(' and '):rhythms.map(t=>rhythmNames[S.rhythmTypes.indexOf(t)]).join(' and '),single=isPitch?pitches.length===1:rhythms.length===1;
  const task=isPitch?'Practice '+name+(single?'. Only one pitch is included; add a contrast pitch if appropriate.':' alongside '+names[pitches.find(d=>d!==target)]+'.'): 'Practice patterns using '+contrastText+'.';
  return L.lesson({title:'Reinforce '+name+' · '+(a==='note'?'Note Detective':a==='finger'?'Finger Finder':mode==='echo'?'Rhythm Echo':'Rhythm Detective'),objective:'Revisit '+name+' using familiar musical material. Review the results after practice.',steps:[L.step({a,mode,p,task,practice:{questions:10,goal:threshold,retry:true}})]});
 }
 function suggestion(cell,threshold){return !!cell&&cell.percent<threshold&&cell.d>=3&&cell.runs>=2;}
 return {plan,suggestion};
})();