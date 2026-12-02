/* Pure session model; no storage or network. */
function nextQuestion(level,previous=-1,rng=Math.random){if(![1,2,3].includes(level))throw new RangeError("Invalid level");const choices=Array.from({length:level+2},(_,i)=>i).filter(n=>n!==previous);return choices[Math.floor(rng()*choices.length)];}
function answer(state,choice){if(state.done||state.solved||!Number.isInteger(choice)||choice<0||choice>state.level+1)return state;const correct=choice===state.degree;return {...state,attempts:state.attempts+1,solved:correct,firstCorrect:state.firstCorrect+(correct&&state.attempts===0?1:0),completed:state.completed+(correct?1:0),feedback:correct?"correct":"retry"};}
function advance(state,rng=Math.random){if(!state.solved||state.done)return state;if(state.completed===state.total)return {...state,done:true};return {...state,degree:nextQuestion(state.level,state.degree,rng),attempts:0,solved:false,feedback:""};}
function start(level,total=10,rng=Math.random){if(!Number.isInteger(total)||total<1)throw new RangeError("Invalid total");return {level,total,degree:nextQuestion(level,-1,rng),attempts:0,firstCorrect:0,completed:0,solved:false,done:false,feedback:""};}
const NoteDetective={nextQuestion,answer,advance,start};
if(typeof module!=='undefined')module.exports=NoteDetective;
