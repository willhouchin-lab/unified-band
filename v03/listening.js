/* Listening Lab: exact selected pitch/rhythm sets; no recordings or student records. */
const UBListening=(()=>{
 const S=UBStudent;
 const note=(degree,beat=0,duration=1)=>({degree,beat,duration,type:degree===null?'rest':duration===2?'half':duration===.5?'pair':'quarter'});
 function reference(){return [note(0)];}
 function pitchPrompt(degree){return [note(0),note(null,1),note(degree,2)];}
 function phrase(p,rng=Math.random){p=S.normalize(p);const ds=S.pitches(p.pitches),patterns=S.rhythmPatterns(S.rhythms(p.rhythms)).filter(x=>x.reduce((a,t)=>a+(t==='tadi'?2:S.voiced(t)?1:0),0)>=2);const pattern=patterns[Math.floor(rng()*patterns.length)];let beat=0,prev=null,out=[];for(const t of pattern){const dur=S.rhythmBeats(t),count=t==='tadi'?2:1;for(let j=0;j<count;j++){let d=null;if(S.voiced(t)){const near=ds.filter(x=>prev===null||Math.abs(x-prev)<=2);const pool=near.length?near:ds;d=pool[Math.floor(rng()*pool.length)];prev=d;}out.push(note(d,beat+j*dur/count,dur/count));}beat+=dur;}return out;}
 function puzzle(p,rng=Math.random,source=null){const events=source?source.map(e=>({...e})):phrase(p,rng),notes=events.map((e,i)=>e.degree===null?-1:i).filter(i=>i>=0),count=Math.min(3,Math.max(1,Math.floor(notes.length/2))),slots=S.choices(notes,rng).slice(0,count).sort((a,b)=>a-b);return {events,slots,answers:Object.fromEntries(slots.map(i=>[i,null]))};}
 function place(q,i,d,p){if(!q.slots.includes(i)||!S.pitches(S.normalize(p).pitches).includes(d))return q;return {...q,answers:{...q.answers,[i]:d}};}
 function ready(q){return q.slots.every(i=>q.answers[i]!==null);}
 function correct(q){return ready(q)&&q.slots.every(i=>q.answers[i]===q.events[i].degree);}
 function display(q){return {events:q.events.map((e,i)=>q.slots.includes(i)?{...e,degree:q.answers[i]}:e),missing:q.slots.filter(i=>q.answers[i]===null)};}
 function clear(q){return {...q,answers:Object.fromEntries(q.slots.map(i=>[i,null]))};}
 const keys=['S','D','F','G','H'];
 function keyDegree(key,p){if(typeof key!=='string')return -1;const d=keys.indexOf(key.toUpperCase());return S.pitches(S.normalize(p).pitches).includes(d)?d:-1;}
 const echoTempo=60,echoLengths=[1,2,3,4,5,6,7,8];
 function pitchEcho(p,length=4,rng=Math.random,source=null,offset=0){const ds=S.pitches(S.normalize(p).pitches),n=echoLengths.includes(+length)?+length:4;const pool=Array.isArray(source)?source.filter(e=>e.degree!==null&&ds.includes(e.degree)).map(e=>e.degree):[];if(pool.length){const size=Math.min(n,pool.length),start=Math.min(Math.max(0,offset)%pool.length,pool.length-size);return pool.slice(start,start+size).map((d,i)=>note(d,i,1));}return Array.from({length:n},(_,i)=>note(ds[Math.floor(rng()*ds.length)],i,1));}
 function sequence(events){return events.filter(e=>e.degree!==null).map(e=>e.degree);}
 function echo(events){const target=sequence(events);return {target,input:target.map((d,i)=>i===0?d:null),history:[]};}
 function echoPlace(q,i,d,p){if(!Number.isInteger(i)||i<1||i>=q.target.length||!S.pitches(S.normalize(p).pitches).includes(d)||q.input[i]===d)return q;const input=q.input.slice();input[i]=d;return {...q,input,history:[...q.history,{i,previous:q.input[i]}]};}
 function echoAdd(q,d,p){return echoPlace(q,q.input.findIndex((v,i)=>i>0&&v===null),d,p);}
 function echoUndo(q){if(!q.history.length)return q;const last=q.history.at(-1),input=q.input.slice();input[last.i]=last.previous;return {...q,input,history:q.history.slice(0,-1)};}
 function echoClear(q){return {...q,input:q.target.map((d,i)=>i===0?d:null),history:[]};}
 function echoReady(q){return q.target.length>0&&q.input.length===q.target.length&&q.input.every(d=>d!==null);}
 function echoCorrect(q){return echoReady(q)&&q.input.every((d,i)=>d===q.target[i]);}
 return {note,reference,pitchPrompt,phrase,puzzle,place,ready,correct,display,clear,keys,keyDegree,echoTempo,echoLengths,pitchEcho,sequence,echo,echoPlace,echoAdd,echoUndo,echoClear,echoReady,echoCorrect};
})();if(typeof module!=='undefined')module.exports=UBListening;
