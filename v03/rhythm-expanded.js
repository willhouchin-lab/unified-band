/* Expanded student rhythm model: 4 beat cells, half-note continuation is 'hold'. */
const UBRhythmExpanded=(()=>{
const S=UBStudent,types=S.rhythmTypes,names={...S.rhythmNames,half:'Ta-a',halfrest:'Half rest',hold:''};
function cells(p){return p.flatMap(t=>S.rhythmBeats(t)===2?[t,'hold']:[t]);}
function tokens(p){return p.filter(t=>t!=='hold');}
function pool(allowed,includeSilent=false){return S.rhythmPatterns(allowed,includeSilent).map(cells);}
function valid(p){return Array.isArray(p)&&p.length===4&&tokens(p).every(t=>types.includes(t))&&cells(tokens(p)).join(',')===p.join(',');}
function events(p){if(!valid(p))throw Error('Invalid four-beat rhythm');return p.flatMap((t,b)=>t==='hold'?[]:t==='tadi'?[{beat:b,duration:.5,degree:0,type:'pair'},{beat:b+.5,duration:.5,degree:0,type:'pair'}]:[{beat:b,duration:S.rhythmBeats(t),degree:S.voiced(t)?0:null,type:S.voiced(t)?t==='half'?'half':'quarter':'rest'}]);}
function onsets(p){return events(p).filter(e=>e.degree!==null).map(e=>e.beat);}
function signature(p){return p.join(',');}
function question(allowed,previous='',rng=Math.random,source=null){const all=pool(allowed),targets=source?.length?source:all,other=targets.filter(x=>signature(x)!==previous),opts=other.length?other:targets,p=opts[Math.floor(rng()*opts.length)];return {pattern:p,choices:S.choices([p,...S.choices(all.filter(x=>signature(x)!==signature(p)),rng).slice(0,2)],rng)};}
function place(p,i,t,allowed){if(!allowed.includes(t)||i+S.rhythmBeats(t)>4)return null;const opts=pool(allowed,true).filter(x=>x[i]===t);if(!opts.length)return null;return opts.sort((a,b)=>a.filter((x,j)=>x!==p[j]).length-b.filter((x,j)=>x!==p[j]).length)[0];}
function blank(){return [null,null,null,null];}
function placeDraft(p,i,t,allowed){if(!Array.isArray(p)||p.length!==4||!Number.isInteger(i)||i<0||!allowed.includes(t)||i+S.rhythmBeats(t)>4)return null;const a=[...p],clear=j=>{if(a[j]==='hold'){a[j-1]=null;a[j]=null;}else if(a[j]==='half'||a[j]==='halfrest'){a[j]=null;a[j+1]=null;}else a[j]=null;};for(let j=i;j<i+S.rhythmBeats(t);j++)clear(j);a[i]=t;if(S.rhythmBeats(t)===2)a[i+1]='hold';return a;}
function initial(allowed){const p=pool(allowed,true);return [...p[0]];}
function clear(allowed){return pool(allowed,true).find(p=>onsets(p).length===0)||null;}
function echoPlan(p){return {listenCount:[0,1,2,3],example:onsets(p).map(b=>b+4),responseCount:[],responseStart:8,responseEnd:12};}
function assess(p,taps,tolerance=.20,details=false){const expected=onsets(p),used=new Set();let matched=0,missed=[],matchedMask=0;for(const b of expected){let best=-1,dist=tolerance+1;for(let j=0;j<taps.length;j++){const d=Math.abs(taps[j]-b);if(!used.has(j)&&d<=tolerance+1e-9&&d<dist){best=j;dist=d;}}if(best>=0){used.add(best);matched++;matchedMask|=1<<Math.round(b*2);}else missed.push(b);}const result={matched,expected:expected.length,extra:taps.length-matched,missed,correct:matched===expected.length&&taps.length===matched};if(details){let extraMask=0;for(let j=0;j<taps.length;j++)if(!used.has(j))extraMask|=1<<Math.max(0,Math.min(3,Math.floor(taps[j])));return {...result,matchedMask,extraMask};}return result;}
return {blank,placeDraft,types,names,cells,tokens,pool,valid,events,onsets,signature,question,place,initial,clear,echoPlan,assess};})();if(typeof module!=='undefined')module.exports=UBRhythmExpanded;