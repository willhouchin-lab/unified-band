/* First-response rhythm evidence. Store compact symbolic patterns, never raw tap times. */
window.UBRhythmEvidence=(()=>{
 const tokens=['ta','tadi','rest','half','halfrest','hold'];
 const encode=p=>p.map(t=>tokens.indexOf(t)).join('');
 function create(){let rows=[],flags=0;
 return {start(c){flags=c.mode==='echo'?(8|(c.metro?4:0)):(c.labels?1:0);},play(c){if(c.mode==='detect')flags|=2|(c.metro?4:0);},detect(pattern,answer,c){rows.push([encode(pattern),encode(answer),0,flags,c.tempo]);},echo(pattern,result,c){rows.push([encode(pattern),result.matchedMask,result.extraMask,flags,c.tempo]);},summary(){return rows.map(r=>[...r]);}};}
 return {create,encode};
})();