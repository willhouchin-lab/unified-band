/* Run: node v03/fingering.test.js */
function verify(UB,UBFingering,NoteDetective){
 let n=0;const ok=(v,msg)=>{if(!v)throw Error(msg);n++;};
 for(const i of Object.keys(UB.instr))for(const l of UBFingering.levels(i)){
  const d=Array.from({length:l+2},(_,i)=>i),m=d.map(x=>UBFingering.model(i,x));
  ok(new Set(m.map(UBFingering.signature)).size===d.length,'ambiguous fingering');
  for(const x of d)for(const y of d)ok(UBFingering.matches(i,x,m[y])===(x===y),'validation');
  for(let trial=0;trial<100;trial++){let s=NoteDetective.start(l);for(let j=0;j<10;j++){
   const order=UBFingering.choices(l);ok(new Set(order).size===d.length&&order.includes(s.degree),'answer set');
   const wrong=(s.degree+1)%d.length;ok(!UBFingering.matches(i,s.degree,m[wrong]),'wrong rejected');
   if(j%2===0)s=NoteDetective.answer(s,wrong);
   s=NoteDetective.answer(s,s.degree);ok(s.solved&&s.completed===j+1,'correct scoring');s=NoteDetective.advance(s);
  }ok(s.done&&s.firstCorrect===5,'session result');}
 }
 ok(!UBFingering.matches('Trumpet',0,UBFingering.blank('Trumpet')),'partial selection required');
 ok(!UBFingering.model('Trumpet',0).upper&&UBFingering.model('Trumpet',4).upper,'trumpet partial cue');
 ok(UBFingering.model('Violin',0).string===2&&UBFingering.model('Violin',4).string===3,'retuned strings');
 ok(UBFingering.levels('Flute').join(',')==='1,2,3','flute Sol enabled');
 ok(UBFingering.model('Flute',4).pressed.join(',')==='1,2,3,4,P,T','educator-confirmed flute Sol keys');
 ok(!UBFingering.matches('Flute',4,{kind:'flute',pressed:['T','2','3','4','P'],upper:false}),'reject former flute Sol fingering');
 ok(UB.pitch(4,'Flute').playbackMidi===77,'flute Sol pitch unchanged');
 ok(UB.pitch(4,'Trumpet').color==='#00805E','approved Sol');
 return n;
}
if(typeof require==='function'&&typeof module!=='undefined'&&require.main===module){const UB=require('../engine.js');global.UB=UB;console.log(verify(UB,require('./fingering.js'),require('../quiz.js'))+' fingering assertions passed');}
