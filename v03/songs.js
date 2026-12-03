/* Fixed repertoire: original beginner adaptations of public-domain melodies.
 * A single timeline supplies notation, practice audio and adventure.
 * Measure tokens are [degree,duration]; null is a rest. No copyrighted arrangements.
 */
const UBSongs=(()=>{
const S=UBStudent;
const catalogue=[
{id:'hot-cross-buns',title:'Hot Cross Buns',credit:'Traditional English melody',art:'buns',description:'Three-note melody with a quick eighth-note pattern.',bars:[[[2,1],[1,1],[0,2]],[[2,1],[1,1],[0,2]],[[0,.5],[0,.5],[0,.5],[0,.5],[1,.5],[1,.5],[1,.5],[1,.5]],[[2,1],[1,1],[0,2]]]},
{id:'mary-lamb',title:'Mary Had a Little Lamb',credit:'Traditional melody — beginner adaptation',art:'lamb',description:'A familiar melody with repeated notes and a leap to Sol.',bars:[[[2,1],[1,1],[0,1],[1,1]],[[2,1],[2,1],[2,2]],[[1,1],[1,1],[1,2]],[[2,1],[4,1],[4,2]],[[2,1],[1,1],[0,1],[1,1]],[[2,1],[2,1],[2,1],[2,1]],[[1,1],[1,1],[2,1],[1,1]],[[0,2],[null,2]]]},
{id:'ode-to-joy',title:'Ode to Joy',credit:'Ludwig van Beethoven (1824) — simplified rhythm, opening theme',art:'joy',description:'Five-note theme with simplified cadences.',bars:[[[2,1],[2,1],[3,1],[4,1]],[[4,1],[3,1],[2,1],[1,1]],[[0,1],[0,1],[1,1],[2,1]],[[2,1],[1,1],[1,2]],[[2,1],[2,1],[3,1],[4,1]],[[4,1],[3,1],[2,1],[1,1]],[[0,1],[0,1],[1,1],[2,1]],[[1,1],[0,1],[0,2]]]}
];
function get(id){return catalogue.find(s=>s.id===id)||null;}
function sections(song){return [{id:'all',label:'Whole song',start:0,end:song.bars.length},...Array.from({length:Math.ceil(song.bars.length/2)},(_,i)=>({id:'part-'+(i+1),label:i*2+1===song.bars.length?'Measure '+(i*2+1):'Measures '+(i*2+1)+'–'+(i*2+2),start:i*2,end:Math.min(i*2+2,song.bars.length)}))];}
function section(song,id){return sections(song).find(s=>s.id===id)||sections(song)[0];}
function events(song,part='all'){const s=section(song,part);return song.bars.slice(s.start,s.end).flatMap((bar,m)=>{let beat=m*4;return bar.map(([degree,duration])=>{const e={degree,beat,duration,type:degree===null?'rest':duration===2?'half':duration===.5?'pair':'quarter'};beat+=duration;return e;});});}
function requirements(es){return {pitches:[...new Set(es.filter(e=>e.degree!==null).map(e=>e.degree))].sort((a,b)=>a-b),rhythms:S.rhythmTypes.filter(t=>es.some(e=>(e.degree===null?e.duration===2?'halfrest':'rest':e.duration===2?'half':e.duration===.5?'tadi':'ta')===t))};}
function missing(es,p){p=S.normalize(p);const req=requirements(es);return {pitches:req.pitches.filter(d=>!S.pitches(p.pitches).includes(d)),rhythms:req.rhythms.filter(t=>!S.rhythms(p.rhythms).includes(t))};}
function ready(es,p){const m=missing(es,p);return !m.pitches.length&&!m.rhythms.length;}
function query(search,key){try{return new URLSearchParams(search).get(key)||'';}catch{return '';}}
function songTempo(search,fallback){const v=Number(query(search,'songTempo'));return Number.isInteger(v)&&v>=50&&v<=120&&v%5===0?v:Number(fallback);}
function link(path,p,song,part='all',tempo=p.tempo){if(song.id==='imported')return UBImport.link(path,p,song,section(song,part).id,tempo);return S.link(path,p)+'&songTempo='+encodeURIComponent(tempo)+'&song='+encodeURIComponent(song.id)+'&part='+encodeURIComponent(section(song,part).id);}
return {catalogue,get,sections,section,events,requirements,missing,ready,query,songTempo,link};
})();if(typeof module!=='undefined')module.exports=UBSongs;