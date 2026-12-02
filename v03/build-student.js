/* Generate student views from the teacher-review activity sources. Run node v03/build-student.js after editing source activities. */
function buildStudent(note,finger,rhythm){
 const rep=(s,a,b)=>{if(!s.includes(a))throw Error('Student build anchor missing: '+a);return s.replace(a,b);};
 const nav='<header class="student-nav"><a id="studentHome" href="student.html">← Home</a><span class="brand">UNIFIED BAND</span><span id="studentContext" class="context"></span><a id="studentSupports" href="student.html#supports">Practice supports</a></header>';
 const mode=(options)=>'<div class="student-mode"><label for="studentMode">Practice</label><select id="studentMode">'+options+'</select><button id="studentStart" class="primary">Start practice</button></div>';
 const options=(a)=>a.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('');
 const common=(s)=>{s=s.replace(/<header>[\s\S]*?<\/header>/,nav);s=rep(s,'</head>','<link rel="stylesheet" href="student.css?v=060"></head>');s=rep(s,'<details class="card" id="settings" open>','<details class="card" id="settings" hidden>');s=rep(s,'<script>','<script src="student.js?v=060"></script><script>');return s;};
 const map="{instrument:'instrument',level:'level',staff:'staff',color:'color',labels:'labels'}";
 const attach=(title)=>"const sp=UBStudent.read(UBStudent.storage(),location.search);UBStudent.attach(sp,"+JSON.stringify(title)+");";
 const finish=(s,code)=>rep(s,'</script></body></html>',code+'\n</script></body></html>');
 note=common(note);
 note=rep(note,'src="engine.js?v=041"','src="../engine.js?v=041"');
 note=rep(note,'src="quiz.js"','src="../quiz.js"');
 note=rep(note,'<script src="student.js','<script src="audio.js?v=033"></script><script src="student.js');
 note=rep(note,'<button class="primary" id="next"','<button id="studentHear" hidden>Hear the note</button><p class="caption" id="studentAudio" role="status"></p><button class="primary" id="next"');
 note=rep(note,'Development prototype · Answers are not saved or transmitted.','Practice as often as you like. Answers are not saved.');
 note=finish(note,attach('Note Detective')+"UBStudent.apply(sp,"+map+");const hintAudio=new UBAudioLab();$('studentHear').hidden=!sp.audio;$('studentHear').onclick=()=>hintAudio.play([{beat:0,duration:1,degree:state.degree,type:'quarter'}],{...config,tempo:+sp.tempo,countIn:false,metronome:false},'sample',s=>$('studentAudio').textContent=s,()=>{});$('next').addEventListener('click',()=>{hintAudio.stop();$('studentAudio').textContent='';});$('again').addEventListener('click',()=>{hintAudio.stop();$('studentAudio').textContent='';});begin();");
 finger=common(finger);finger=rep(finger,'<details class="card" id="settings" hidden>',mode(options([['note','Note → Fingering'],['finger','Fingering → Note'],['build','Build the Fingering']]))+'<details class="card" id="settings" hidden>');
 finger=rep(finger,"$('hear').hidden=reverse&&!state.solved;","$('hear').hidden=!sp.audio||(reverse&&!state.solved);");
 finger=rep(finger,'Teacher-review prototype · No student accounts or saved data.','Practice as often as you like. Answers are not saved.');
 finger=finish(finger,attach('Fingering Match')+"$('instrument').value=sp.instrument;levels();UBStudent.apply(sp,"+map+");$('studentStart').onclick=()=>{$('mode').value=$('studentMode').value;begin();};begin();");
 rhythm=common(rhythm);rhythm=rep(rhythm,'<details class="card" id="settings" hidden>',mode(options([['detect','Rhythm Detective'],['echo','Rhythm Echo'],['build','Rhythm Builder']]))+'<details class="card" id="settings" hidden>');
 rhythm=rep(rhythm,'Rhythm Lab <span style="font-size:14px;font-weight:500">v0.5</span>','Rhythm Lab');
 rhythm=rep(rhythm,'Teacher-review prototype · No accounts, microphone or saved data.','No accounts, microphone or saved data.');
 rhythm=finish(rhythm,attach('Rhythm Lab')+"UBStudent.apply(sp,{level:'rhythm',tempo:'tempo',labels:'rhythmLabels',pulse:'pulse',metro:'metro'});$('studentStart').onclick=()=>{$('mode').value=$('studentMode').value;begin();};begin();");
 return {'student-note.html':note,'student-fingering.html':finger,'student-rhythm.html':rhythm};
}
if(typeof module!=='undefined'){module.exports=buildStudent;if(typeof require==='function'&&require.main===module){const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');for(const [name,html] of Object.entries(buildStudent(read('../note-detective.html'),read('fingering-match.html'),read('rhythm-lab.html'))))fs.writeFileSync(path.join(__dirname,name),html);}}
