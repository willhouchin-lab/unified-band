const UB=(()=>{
 const labels=['DO','DI/RA','RE','RI/ME','MI','FA','FI/SE','SOL','SI/LE','LA','LI/TE','TI'];
 const colors=['#EB2427','#EF4D27','#F6851F','#FFC000','#FBED1B','#6BBE46','#6BBE46','#00805E','#1500FF','#80539F','#C800FF','#E14197'];
 const scale=[0,2,4,5,7,9,11]; const mod=(n,m)=>((n%m)+m)%m;
 const instr={Trumpet:{base:58,trans:2,letter:28, key:0,kind:'trumpet',finger:[[],['1','3'],['1','2'],['1'],[],['1','2'],['2']]},'Alto saxophone':{base:58,trans:9,letter:32,key:1,kind:'sax',finger:[['1','2','3'],['1','2'],['1'],['2'],['T','1','2','3','4','5','6'],['T','1','2','3','4','5'],['1','2','3','5']]},Flute:{base:70,trans:0,letter:34,key:-2,kind:'flute',finger:[['T','1','4','P'],['1','P'],['T','2','3','4','5','6'],['T','2','3','4','5','6','P'],['T','2','3','4','P'],['T','1','2','3','P'],['T','1','2','P']]},Violin:{base:70,trans:0,letter:34,key:-2,kind:'violin',finger:[[2,0],[2,1],[2,2],[2,3],[3,0],[3,1],[1,3]]}};
 // Diatonic index uses C0=0; core written C4=28, G4=32, Bb4=34.
 function pitch(degree,instrument){const d=mod(degree,7), octave=Math.floor(degree/7), i=instr[instrument],semi=scale[d]+12*octave;return {degree,semi,solfege:labels[mod(semi,12)],color:colors[mod(semi,12)],midi:i.base+semi,playbackMidi:i.base+semi+(i.kind==='violin'?0:-12),written:i.base+semi+i.trans,letter:i.letter+degree,staff:2+degree,finger:degree>=-1&&degree<=5?i.finger[d]:null};}
 function chromatic(semitone,instrument){let i=instr[instrument];return {midi:i.base+semitone,playbackMidi:i.base+semitone+(i.kind==='violin'?0:-12),written:i.base+semitone+i.trans,solfege:labels[mod(semitone,12)],color:colors[mod(semitone,12)]};}
 function noteName(m){return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][mod(m,12)]+(Math.floor(m/12)-1)}
 function writtenName(p){const l=mod(p.letter,7), o=Math.floor(p.letter/7),nat=12*(o+1)+[0,2,4,5,7,9,11][l],diff=p.written-nat;return 'CDEFGAB'[l]+(diff===1?'♯':diff===-1?'♭':'')+o;}
 function generate(level,measures=4,rng=Math.random,rhythm='mixed'){const ev=[];let prev=0;let max=[2,3,4][level-1];for(let b=0;b<measures*4;b++){let r=rng();let type=rhythm==='quarters'?'quarter':r<.19?'rest':r<.49?'pair':'quarter';if(b===0||b===measures*4-1)type='quarter';let count=type==='pair'?2:1;for(let j=0;j<count;j++){let d=null;if(type!=='rest'){let choices=Array.from({length:max+1},(_,k)=>k).filter(k=>Math.abs(k-prev)<=2);d=b===measures*4-1?0:choices[Math.floor(rng()*choices.length)];prev=d;}ev.push({beat:b+j/count,duration:1/count,degree:d,type});}}return ev;}
 return {labels,colors,scale,instr,pitch,chromatic,noteName,writtenName,generate};
})();
if(typeof module!=='undefined')module.exports=UB;
