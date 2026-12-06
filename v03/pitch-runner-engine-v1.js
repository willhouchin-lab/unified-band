/* Reusable Pitch Runner content contract and pure run model.
 * Rhythm values are eighth-note pulses. The final half note is four pulses.
 * Current renderer uses three map slots, four answer keys and Crystal Moon art.
 */
"use strict";
const PitchRunner=(()=>{
 function freeze(o){if(o&&typeof o==="object"){for(const v of Object.values(o))freeze(v);Object.freeze(o)}return o}
 function validate(world){
  if(!world?.id||!world.title||!Array.isArray(world.levels)||!world.levels.length)throw Error("Missing world or levels");
  for(const [i,l] of world.levels.entries()){
   if(l.id!==i+1||!l.title||!Number.isInteger(l.pitchCount)||l.pitchCount<1||l.pitchCount>4)throw Error("Invalid level "+l.id);
   if(!Array.isArray(l.melody)||!l.melody.length||l.melody.length!==l.rhythm?.length||!l.melody.every(d=>Number.isInteger(d)&&d>=0&&d<l.pitchCount))throw Error("Invalid melody in "+l.id);
   if(!l.rhythm.every((v,j)=>j===l.rhythm.length-1?v===4:[1,2].includes(v)))throw Error("Unsupported rhythm in "+l.id);
   if(!world.arrangements[l.arrangement]?.chords?.length)throw Error("Missing arrangement in "+l.id);
   if(!["pitch","rhythm"].includes(l.review)||!Number.isInteger(l.reviewPitch)||l.reviewPitch<0||l.reviewPitch>=l.pitchCount)throw Error("Invalid review in "+l.id)
  }
  return freeze(world)
 }
 function maxScore(length){return Array.from({length},(_,i)=>100+Math.min(i,9)*20).reduce((a,b)=>a+b,0)}
 function createModel(getLevel){
  const currentSequence=()=>getLevel().melody;
  function start(practice=false){return {phase:"ready",practice,lives:4,index:0,score:0,combo:0,correct:0,misses:0};}
function target(s){return currentSequence()[s.index];}
function answer(s,d){if(s.phase!=="ready")return s;if(d!==target(s))return fail(s);return {...s,phase:"jump",score:s.score+100+Math.min(s.combo,9)*20,combo:s.combo+1,correct:s.correct+1};}
function fail(s){if(s.phase!=="ready")return s;return {...s,phase:"fall",lives:s.practice?s.lives:s.lives-1,combo:0,misses:s.misses+1};}
function land(s){if(s.phase!=="jump")return s;const i=s.index+1;return {...s,index:i,phase:i===currentSequence().length?"win":"ready"};}
function recover(s){if(s.phase!=="fall")return s;return {...s,phase:s.lives===0?"over":"ready"};}

  return {get sequence(){return currentSequence()},start,target,answer,fail,land,recover}
 }
 function rewards(s,level,chain,retries=0){
 const misses=s.misses+retries,attempts=s.correct+misses,accuracy=attempts?Math.round(100*s.correct/attempts):0,won=s.phase==="win";
 const exact=attempts?s.correct/attempts:0,scoreRatio=s.score/maxScore(level.melody.length);
 const tier=!won?"none":s.practice?"practice":exact>=.90&&scoreRatio>=.90?"gold":exact>=.80&&scoreRatio>=.80?"silver":"bronze";
 return {accuracy,tier,won,misses,earned:{complete:won,streak:chain>=10,perfect:won&&misses===0,rhythm:won&&level.rhythmReview}}
}
 return Object.freeze({validate,createModel,maxScore,rewards})
})();