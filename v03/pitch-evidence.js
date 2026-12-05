/* Aggregate first responses only; no timings, keystrokes or recordings. */
window.UBPitchEvidence=(()=>{
 function create(){let buckets=new Map(),flags=0;
 return {start(color,labels,audioAvailable){flags=(color?1:0)|(labels?2:0)|(audioAvailable?8:0);},expose(color,labels){if(color)flags|=1;if(labels)flags|=2;},hint(){flags|=4;},record(state,answer){if(!state||state.done||state.solved||state.attempts!==0)return;const key=[state.degree,flags,answer].join(',');buckets.set(key,(buckets.get(key)||0)+1);},summary(){return [...buckets.entries()].map(([key,count])=>[...key.split(',').map(Number),count]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);}};}
 return {create};
})();