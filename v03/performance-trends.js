/* Teacher-only, in-memory summaries of recorded practice runs. */
window.UBPerformanceTrends=(()=>{
 const pitches=['Do','Re','Mi','Fa','Sol'],rhythms=['Ta','Ta-di','Quarter rest','Ta-a','Half rest'];
 const names={ta:'Ta',tadi:'Ta-di',rest:'Quarter rest',half:'Ta-a',halfrest:'Half rest'};
 const key=r=>[r.activity,r.mode,r.instrument].join('|');
 function parse(raw){try{const a=JSON.parse(raw);return Array.isArray(a)?a:[];}catch{return [];}}
 function pitchCondition(f){return [(f&1)?'Color shown':'No color',(f&2)?'Labels shown':'No labels',(f&4)?'Audio hint requested':(f&8)?'Audio available, not requested':'No audio hint'].join(' · ');}
 function rhythmCondition(mode,f,t){return mode==='echo'?t+' BPM · '+((f&4)?'Audible beat guide on':'Audible beat guide off')+' · Visual cues shown':[(f&1)?'Syllables shown':'No syllable labels',(f&2)?'Playback requested · '+t+' BPM'+((f&4)?' · audible beat guide':''):'No playback requested'].join(' · ');}
 function mask(p){let m=0;for(let i=0;i<4;i++){const t=+p[i];if(t===0||t===3)m|=1<<(2*i);if(t===1)m|=3<<(2*i);}return m;}
 function tokenCorrect(mode,target,answer,extra,i,t){const w=t===3||t===4?2:1;if(mode==='detect')return target.slice(i,i+w)===answer.slice(i,i+w);const slots=((1<<(w*2))-1)<<(i*2),beats=((1<<w)-1)<<i;return (answer&slots)===(mask(target)&slots)&&!(extra&beats);}
 function task(r){const c=r.task_settings;if(!Array.isArray(c))return 'Settings unavailable';const [p,rs,tempo]=c,ps=String(p).split(',').map(n=>pitches[Number(n)]).filter(Boolean).join(', '),rh=String(rs).split(',').map(n=>names[n]).filter(Boolean).join(', ');return ['note','finger','listen'].includes(r.activity)?'Pitches: '+ps:r.activity==='rhythm'?'Rhythms: '+rh+(r.mode==='echo'?' · '+tempo+' BPM':''):r.activity==='play'?'Pitches: '+ps+' · Rhythms: '+rh+' · '+tempo+' BPM':'Settings unavailable';}
 function metrics(r){if(r.activity==='play')return [['melody','Melody accuracy'],['rhythm','Rhythm accuracy']];const out=[['run','Full activity accuracy']];if(['note','finger'].includes(r.activity))out.push(['detail','Questions · by support'],...pitches.map((n,i)=>['p'+i,n]));if(r.activity==='rhythm')out.push(['detail','Full patterns · by support'],...rhythms.map((n,i)=>['r'+i,n]));return out;}
 function observations(r,metric){
  const out=new Map(),push=(condition,n,d,goal=null)=>{if(!d)return;const old=out.get(condition)||{condition,n:0,d:0,goal};old.n+=n;old.d+=d;out.set(condition,old);};
  if(metric==='melody'||metric==='rhythm'){const v=metric==='melody'?r.pitch:r.rhythm;if(Number.isInteger(v))push('Run score · support usage not recorded',v,100,r.goal);}
  else if(metric==='run'){if(Number.isInteger(r.correct)&&r.total>0)push('Full run · support conditions may vary',r.correct,r.total,r.goal);}
  else if(['note','finger'].includes(r.activity)){
   for(const row of parse(r.pitch_evidence)){const [degree,flags,answer,count]=row;if(!Number.isInteger(count)||count<1||!(metric==='detail'||metric==='p'+degree))continue;push(pitchCondition(flags),answer===degree?count:0,count);}
  }else if(r.activity==='rhythm'){
   for(const row of parse(r.rhythm_evidence)){const [target,answer,extra,flags,tempo]=row,condition=rhythmCondition(r.mode,flags,tempo);if(metric==='detail'){push(condition,r.mode==='detect'?Number(target===answer):Number(answer===mask(target)&&extra===0),1);continue;}for(let i=0;i<4;i++){const t=+target[i];if(t===5||metric!=='r'+t)continue;push(condition,Number(tokenCorrect(r.mode,target,answer,extra,i,t)),1);}}
  }
  return [...out.values()];
 }
 function series(rows,metric,taskFilter,condition,days=0,now=Date.now()){
  const output=[];for(const r of [...rows].reverse()){const stamp=Date.parse(String(r.created_at).replace(' ','T')+(String(r.created_at).endsWith('Z')?'':'Z'));if(!Number.isFinite(stamp)||(days&&stamp<now-days*86400000)||stamp>now+60000||task(r)!==taskFilter)continue;const v=observations(r,metric).find(o=>o.condition===condition);if(v)output.push({...v,stamp,title:r.title,step:r.step,percent:100*v.n/v.d});}
  return output;
 }
 const weighted=rows=>rows.length?100*rows.reduce((s,x)=>s+x.n,0)/rows.reduce((s,x)=>s+x.d,0):null;
 function summary(points,comparable){const last=points.at(-1),goals=points.filter(x=>Number.isFinite(x.goal));return {latest:last?.percent??null,average:weighted(points),met:goals.length?goals.filter(x=>x.percent>=x.goal).length:null,goals:goals.length,earlier:comparable&&points.length>=6?weighted(points.slice(-6,-3)):null,recent:comparable&&points.length>=6?weighted(points.slice(-3)):null};}
 return {key,task,metrics,observations,series,summary,tokenCorrect};
})();