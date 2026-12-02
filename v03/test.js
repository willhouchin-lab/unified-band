async function check(UB,UBNotation,UBAudioLab,env){
 let checks=0;function ok(v,label){if(!v)throw Error(label);checks++;}
 for(const instrument of Object.keys(UB.instr))for(const level of [1,2,3])for(const staff of ['full','reduced','traditional'])for(const color of [true,false])for(const labels of [true,false]){
  const es=UBNotation.fixture(level);ok(es.reduce((a,b)=>a+b.duration,0)===16,'duration');ok(es.every(e=>e.degree===null||e.degree>=0&&e.degree<=level+1),'range');
  for(let measure=0;measure<4;measure++)ok(es.filter(e=>Math.floor(e.beat/4)===measure).reduce((a,b)=>a+b.duration,0)===4,'measure');
  for(const legacy of [false,true]){const svg=UBNotation.render(es,{instrument,level,staff,color,labels},legacy);ok(svg.startsWith('<svg')&&!svg.includes('NaN')&&!svg.includes('undefined'),'valid markup');ok((svg.match(/data-event=/g)||[]).length===es.length,'one highlight per event');ok(svg.includes('class="music-glyph"')===!legacy || legacy&&svg.includes('class="music-glyph"')===false,'correct glyph mode');}
 }
 // Regression: every event must retain clearance and actual musical measure widths must agree.
 for(const instrument of Object.keys(UB.instr))for(const staff of ['full','reduced','traditional'])for(const legacy of [false,true])for(const labels of [false,true]){
  const cfg={instrument,staff,level:3,color:true,labels};
  const dense=Array.from({length:32},(_,k)=>({beat:k*.5,duration:.5,degree:k%5,type:'pair'}));
  for(const es of [UBNotation.fixture(3),dense]){
   const svg=UBNotation.render(es,cfg,legacy),marks=[...svg.matchAll(/data-event="(\d+)" x="([^"]+)"/g)];
   ok(marks.length===es.length,'all layout events');
   for(let row=0;row<2;row++){const g=UBNotation.systemSpacing(cfg,row),b=g.barX;
    ok(Math.abs((b[1]-g.headerEnd)-(b[2]-b[1]))<1e-9,'equal usable measure widths');
    ok(g.xFor(0)-g.headerEnd>=31.999&&g.xFor(4)-b[1]>=31.999,'start clearance');
    ok(b[1]-g.xFor(3.5)>=31.999&&b[2]-g.xFor(7.5)>=31.999,'end clearance');
    if(staff!=='traditional'&&row===1)ok(g.headerEnd===b[0]&&g.xFor(0)===50,'no phantom header on second system');
    if(staff==='reduced')ok(g.headerEnd===b[0],'no phantom reduced header');
    if(staff==='full'&&row===0)ok(g.timeX!==null&&g.xFor(0)<130&&g.xFor(0)>g.timeX+40,'first system time signature clearance');
    if(staff==='traditional')ok(g.xFor(0)>g.headerEnd,'clef/key clearance');
    for(const e of es.filter(e=>Math.floor(e.beat/8)===row)){const k=es.indexOf(e),x=+marks[k][2]+22,local=e.beat-row*8,m=Math.floor(local/4);
     ok(Math.abs(x-g.xFor(local))<1e-8,'actual SVG position');
     ok(x-b[m]>=31.999&&b[m+1]-x>=31.999,'actual barline clearance');
    }
   }
  }
 }
 // Test octave guard with synthetic buffers at the expected and wrong octave.
 function pitchBuffer(midi){const sr=22050,x=Float32Array.from({length:sr},(_,i)=>.2*Math.sin(2*Math.PI*440*2**((midi-69)/12)*i/sr));return {sampleRate:sr,getChannelData:()=>x};}
 for(const root of [58,61,64,67]){ok(UBAudioLab.checkRoot(pitchBuffer(root),root).fund>0,'root guard correct octave');for(const delta of [-12,12]){let rejected=false;try{UBAudioLab.checkRoot(pitchBuffer(root+delta),root);}catch{rejected=true;}ok(rejected,'root guard rejects wrong octave');}}
 // Single-measure support must not reveal hidden pitch through any SVG geometry or labels.
 for(const color of [true,false])for(const labels of [true,false]){const c={instrument:'Trumpet',staff:'full',level:3,color,labels},a=[{beat:0,duration:.5,degree:0,type:'pair'},{beat:.5,duration:.5,degree:1,type:'pair'},{beat:1,duration:1,degree:null,type:'rest'},{beat:2,duration:2,degree:4,type:'half'}],b=a.map((e,i)=>i===1||i===3?{...e,degree:0}:e),o={singleMeasure:true,missing:[1,3],slots:[1,3]};
 const x=UBNotation.render(a,c,false,o),y=UBNotation.render(b,c,false,o);ok(x===y,'masked pitch not leaked');ok(x.includes('notation, 1 measure'),'single measure accessible label');ok((x.match(/data-slot=/g)||[]).length===2,'editable slots');ok((x.match(/data-audition=/g)||[]).length===1,'no hidden pitch audition');ok(x.includes('viewBox="0 0 830 236"'),'single system');}
 // Media playback classification should be requested during the gesture, before context resume.
 const session={type:'auto'};env.window.navigator={audioSession:session};const sessionAudio=new UBAudioLab();await sessionAudio.unlock();ok(session.type==='playback'&&sessionAudio.context.state==='running','media audio session');delete env.window.navigator;const ordinaryAudio=new UBAudioLab();await ordinaryAudio.unlock();ok(ordinaryAudio.context.state==='running','unsupported audioSession fallback');
 const bank=[{root:58,buffer:{duration:3.2}},{root:65,buffer:{duration:3.2}}];
 ok(UBAudioLab.nearest(bank,58).root===58,'root exact');ok(UBAudioLab.nearest(bank,64).root===65,'nearest');
 let audio=new UBAudioLab(),statuses=[],active=[],c={instrument:'Trumpet',tempo:80,countIn:true,metronome:true};
 await audio.play(UBNotation.fixture(3),c,'legacy',s=>statuses.push(s),k=>active.push(k));ok(audio.nodes.size===38,'count-in and melody nodes');audio.stop();ok(audio.nodes.size===0,'stop clears nodes');
 audio.bank=async()=>bank;await audio.play(UBNotation.fixture(3),c,'sample',s=>statuses.push(s),k=>active.push(k));ok(audio.nodes.size===38,'sample scheduling');ok([...audio.nodes].some(n=>n.buffer),'buffers scheduled');audio.stop();
 let resolve;audio.bank=()=>new Promise(r=>resolve=r);let pending=audio.play(UBNotation.fixture(3),c,'sample',s=>statuses.push(s),k=>active.push(k));await Promise.resolve();await Promise.resolve();await Promise.resolve();audio.stop();if(resolve)resolve(bank);await pending;ok(audio.nodes.size===0,'cancellation during load');
 audio.bank=async()=>{throw Error('missing test asset')};await audio.play(UBNotation.fixture(3),c,'sample',s=>statuses.push(s),k=>active.push(k));ok(statuses.at(-1).includes('Playback unavailable'),'explicit asset error');ok(audio.nodes.size===0,'failure leaves no nodes');
 // Regression: every audio mode follows the explicit playback register, not written pitch.
 const probe=new UBAudioLab();probe.bank=async()=>bank;
 for(const instrument of Object.keys(UB.instr))for(const mode of ['legacy','sample','piano','neutral']){
  const scheduled=[];probe.sample=(_bank,midi)=>scheduled.push(midi);probe.synth=(midi,_at,_d,_kind,_mode,click)=>{if(!click)scheduled.push(midi);};
  await probe.play([{beat:0,duration:1,degree:0,type:'quarter'},{beat:1,duration:1,degree:4,type:'quarter'}],{instrument,tempo:80,countIn:false,metronome:false},mode,()=>{},()=>{});
  const base=instrument==='Violin'||instrument==='Flute'?70:58;
  ok(scheduled.length===2&&scheduled[0]===base&&scheduled[1]===base+7,'playback register: '+instrument+' '+mode);
  probe.stop();
 }
return checks;
}
function mockEnvironment(){const p=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}});const node=()=>({frequency:p(),playbackRate:p(),gain:p(),connect(){},disconnect(){},start(){},stop(){}});class Context{constructor(){this.currentTime=0;this.state='suspended';this.destination={};}async resume(){this.state='running';}createOscillator(){return node()}createBufferSource(){return node()}createGain(){return node()}}
 return {window:{AudioContext:Context},cancelAnimationFrame(){},requestAnimationFrame(){return 1;}};}


// Verify actual wind WAV spectral energy, not just nominal source filenames or scheduling.
function verifyWindBank(bank,decode){
 let checks=0;
 for(const s of bank.samples){
  if(s.root!==s.sourceRoot+12||s.rootCalibrationSemitones!==12)throw Error('Wind root metadata mismatch');
  const bytes=decode(s.data.split(',')[1]),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let off=12,sr=0,pcm=null;
  while(off+8<=bytes.length){const tag=String.fromCharCode(...bytes.slice(off,off+4)),len=v.getUint32(off+4,true);if(tag==='fmt '){sr=v.getUint32(off+12,true);if(v.getUint16(off+10,true)!==1||v.getUint16(off+22,true)!==16)throw Error('Expected mono PCM16');}if(tag==='data'){pcm=new Int16Array(bytes.buffer,bytes.byteOffset+off+8,len/2);break;}off+=8+len+(len%2);}
  const n=4096,start=Math.floor(sr*.5),x=Array.from({length:n},(_,i)=>pcm[start+i]*(.5-.5*Math.cos(2*Math.PI*i/(n-1))));
  function peak(hz){let best=0;for(let cents=-40;cents<=40;cents+=5){let a=0,b=0,w=2*Math.PI*hz*2**(cents/1200)/sr;for(let i=0;i<n;i++){a+=x[i]*Math.cos(w*i);b+=x[i]*Math.sin(w*i);}best=Math.max(best,Math.hypot(a,b));}return best;}
  const hz=440*2**((s.root-69)/12),fund=peak(hz),sub=peak(hz/2);
  if(!(fund>10*sub&&fund>0))throw Error('Measured root is not supported by sample spectrum: '+s.path);
  checks+=2;
 }
 return checks;
}

const fs=require('node:fs'),path=require('node:path');const env=mockEnvironment();const load=p=>fs.readFileSync(path.join(__dirname,p),'utf8');const factory=new Function('window','cancelAnimationFrame','requestAnimationFrame',[load('../engine.js'),load('assets/bravura-metrics.js'),load('notation.js'),load('audio.js')].join('\n')+'\nreturn {UB,UBNotation,UBAudioLab};');const api=factory(env.window,env.cancelAnimationFrame,env.requestAnimationFrame);check(api.UB,api.UBNotation,api.UBAudioLab,env).then(n=>{let roots=0;for(const name of ['trumpet','alto-saxophone','flute'])roots+=verifyWindBank(JSON.parse(load('assets/'+name+'.json')),s=>Uint8Array.from(Buffer.from(s,'base64')));console.log(n+' renderer and mocked audio assertions passed; '+roots+' wind sample root checks passed');}).catch(e=>{console.error(e);process.exitCode=1;});
