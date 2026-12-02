/* Chart-derived fingering representations; uses approved UB engine. */
const UBFingering=(()=>{
 const keys={trumpet:['3','2','1'],sax:['T','1','2','3','4','5','6'],flute:['T','1','2','3','4','5','6','P']};
 function levels(instrument){return instrument==='Flute'?[1,2]:[1,2,3];}
 function model(instrument,degree){const p=UB.pitch(degree,instrument),kind=UB.instr[instrument].kind;if(!p.finger||degree<0||degree>4||instrument==='Flute'&&degree===4)throw Error('Fingering not enabled for this activity');return kind==='violin'?{kind,string:p.finger[0],finger:p.finger[1]}:{kind,pressed:[...p.finger].sort(),upper:kind==='trumpet'&&degree===4};}
 function signature(m){return m.kind==='violin'?m.kind+':'+m.string+':'+m.finger:m.kind+':'+[...m.pressed].sort().join(',')+':'+!!m.upper;}
 function blank(instrument){let kind=UB.instr[instrument].kind;return kind==='violin'?{kind,string:null,finger:null}:{kind,pressed:[],upper:kind==='trumpet'?null:false};}
 function matches(instrument,degree,m){return !(m.kind==='trumpet'&&m.upper===null)&&signature(model(instrument,degree))===signature(m);}
 function choices(level,rng=Math.random){let a=Array.from({length:level+2},(_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 return {keys,levels,model,signature,blank,matches,choices};
})();
if(typeof module!=='undefined')module.exports=UBFingering;
