/* Rhythm Lab: one beat-cell sequence is the sole timing source. */
const UBRhythm=(()=>{
 const types=['ta','tadi','rest'],names={ta:'Ta',tadi:'Ta-di',rest:'Rest'};
 function valid(p){return Array.isArray(p)&&p.length===4&&p.every(x=>types.includes(x));}
 function events(p){if(!valid(p))throw Error('Expected four approved beat cells');return p.flatMap((x,b)=>x==='tadi'?[{beat:b,duration:.5,degree:0,type:'pair'},{beat:b+.5,duration:.5,degree:0,type:'pair'}]:[{beat:b,duration:1,degree:x==='rest'?null:0,type:x==='rest'?'rest':'quarter'}]);}
 function onsets(p){return events(p).filter(e=>e.degree!==null).map(e=>e.beat);}
 function pool(level){const allowed=level===1?types.slice(0,2):types;return allowed.flatMap(a=>allowed.flatMap(b=>allowed.flatMap(c=>allowed.map(d=>[a,b,c,d])))).filter(p=>p.some(x=>x!=='rest'));}
 function signature(p){return p.join(',');}
 function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function question(level,previous='',rng=Math.random){const p=shuffle(pool(level).filter(x=>signature(x)!==previous),rng)[0];const distractors=shuffle(pool(level).filter(x=>signature(x)!==signature(p)&&x.filter((v,i)=>v!==p[i]).length<=2),rng).slice(0,2);return {pattern:p,choices:shuffle([p,...distractors],rng)};}
 function echoPlan(p){return {listenCount:[0,1,2,3],example:onsets(p).map(b=>b+4),responseCount:[8,9,10,11],responseStart:12,responseEnd:16};}
 function assess(p,taps,tolerance=.20){if(!(tolerance>0&&tolerance<.25))throw Error('Tolerance must avoid overlapping eighth-note targets');const expected=onsets(p),used=new Set();let matched=0,missed=[];for(const b of expected){let best=-1,dist=tolerance+1;for(let j=0;j<taps.length;j++){const d=Math.abs(taps[j]-b);if(!used.has(j)&&d<=tolerance+1e-9&&d<dist){best=j;dist=d;}}if(best>=0){used.add(best);matched++;}else missed.push(b);}return {matched,expected:expected.length,extra:taps.length-matched,missed,correct:matched===expected.length&&taps.length===matched};}
 return {types,names,valid,events,onsets,pool,signature,question,echoPlan,assess};
})();
if(typeof module!=='undefined')module.exports=UBRhythm;
