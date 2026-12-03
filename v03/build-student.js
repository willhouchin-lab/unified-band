/* Generate student views from the teacher-review activity sources. Run node v03/build-student.js after editing source activities. */
function buildStudent(note,finger,rhythm){
 const rep=(s,a,b)=>{if(!s.includes(a))throw Error('Student build anchor missing: '+a);return s.replace(a,b);};
 const nav='<header class="student-nav"><a id="studentHome" href="student.html">← Home</a><span class="brand">UNIFIED BAND</span><span id="studentContext" class="context"></span><a id="studentSupports" href="student.html#supports">Practice supports</a></header>';
 const mode=(options)=>'<div class="student-mode"><label for="studentMode">Practice</label><select id="studentMode">'+options+'</select><button id="studentStart" class="primary">Start practice</button></div>';
 const options=(a)=>a.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('');
 const common=(s)=>{s=s.replace(/<header>[\s\S]*?<\/header>/,nav);s=rep(s,'</head>','<link rel="stylesheet" href="student.css?v=080"></head>');s=rep(s,'<details class="card" id="settings" open>','<details class="card" id="settings" hidden>');s=rep(s,'<script>','<script src="student.js?v=160"></script><script>');return s;};
 const map="{instrument:'instrument',staff:'staff',color:'color',labels:'labels'}";
 const attach=(title)=>"const sp=UBStudent.read(UBStudent.storage(),location.search);UBStudent.attach(sp,"+JSON.stringify(title)+");";
 const finish=(s,code)=>rep(s,'</script></body></html>',code+'\n</script></body></html>');
 note=common(note);
 note=rep(note,'src="engine.js?v=041"','src="../engine.js?v=041"');
 note=rep(note,'src="quiz.js"','src="../quiz.js"');
 note=rep(note,'<script src="student.js','<script src="audio.js?v=091"></script><script src="student.js');
 note=rep(note,'<button class="primary" id="next"','<button id="studentHear" hidden>Hear the note</button><p class="caption" id="studentAudio" role="status"></p><button class="primary" id="next"');
 note=rep(note,'Development prototype · Answers are not saved or transmitted.','Practice as often as you like. Answers are not saved.');
 note=rep(note,'for(let i=0;i<state.level+2;i++){','for(const i of state.degrees){');
 note=rep(note,'NoteDetective.start(config.level)','UBStudent.start(sp)');
 note=rep(note,'NoteDetective.answer(state,i)','UBStudent.answer(state,i)');
 note=rep(note,'NoteDetective.advance(state)','UBStudent.advance(state)');
 note=rep(note,"staff:$('staff').value","staff:'full'");
 note=finish(note,attach('Note Detective')+"UBStudent.apply(sp,"+map+");const hintAudio=new UBAudioLab();$('studentHear').hidden=!sp.audio;$('studentHear').onclick=()=>hintAudio.play([{beat:0,duration:1,degree:state.degree,type:'quarter'}],{...config,tempo:+sp.tempo,countIn:false,metronome:false},'sample',s=>$('studentAudio').textContent=s,()=>{});$('next').addEventListener('click',()=>{hintAudio.stop();$('studentAudio').textContent='';});$('again').addEventListener('click',()=>{hintAudio.stop();$('studentAudio').textContent='';});begin();");
 finger=common(finger);finger=rep(finger,'<details class="card" id="settings" hidden>',mode(options([['note','Note → Fingering'],['finger','Fingering → Note'],['build','Build the Fingering']]))+'<details class="card" id="settings" hidden>');
 finger=rep(finger,"$('hear').hidden=reverse&&!state.solved;","$('hear').hidden=!sp.audio||(reverse&&!state.solved);");
 finger=rep(finger,'Teacher-review prototype · No student accounts or saved data.','Practice as often as you like. Answers are not saved.');
 finger=rep(finger,'NoteDetective.start(config.level)','UBStudent.start(sp)');
 finger=rep(finger,'NoteDetective.answer(state,d)','UBStudent.answer(state,d)');
 finger=rep(finger,'NoteDetective.advance(state)','UBStudent.advance(state)');
 finger=rep(finger,'UBFingering.choices(config.level)','UBStudent.choices(state.degrees)');
 finger=rep(finger,"staff:$('staff').value","staff:'full'");
 finger=rep(finger,'choose(UBFingering.matches(config.instrument,state.degree,build)?state.degree:(state.degree+1)%(state.level+2));','state=UBStudent.mark(state,UBFingering.matches(config.instrument,state.degree,build));if(state.solved){render();$(\'next\').focus();}else $(\'feedback\').textContent=\'Try again. Check the note and the fingering.\';');
 finger=finish(finger,attach('Fingering Match')+"$('instrument').value=sp.instrument;levels();UBStudent.apply(sp,"+map+");$('studentStart').onclick=()=>{$('mode').value=$('studentMode').value;begin();};begin();");
 rhythm=common(rhythm);rhythm=rep(rhythm,'<details class="card" id="settings" hidden>',mode(options([['detect','Rhythm Detective'],['echo','Rhythm Echo'],['build','Rhythm Builder']]))+'<details class="card" id="settings" hidden>');
 rhythm=rep(rhythm,'Rhythm Lab <span style="font-size:14px;font-weight:500">v0.5</span>','Rhythm Lab');
 rhythm=rep(rhythm,'Teacher-review prototype · No accounts, microphone or saved data.','No accounts, microphone or saved data.');
 rhythm=rep(rhythm,'height="152" rx="10"','height="180" rx="10"');
 rhythm=rep(rhythm,'s+=line(18,base,544,base,space*defs.staffLineThickness)+line(18,base-22,18,base+22,space*defs.thinBarlineThickness)+line(544,base-22,544,base+22,space*defs.thinBarlineThickness);','for(let k=-2;k<=2;k++)s+=line(18,base+k*space,544,base+k*space,space*defs.staffLineThickness);s+=line(18,base-2*space,18,base+2*space,space*defs.thinBarlineThickness)+line(544,base-2*space,544,base+2*space,space*defs.thinBarlineThickness);');
 rhythm=rep(rhythm,'y="153" text-anchor="middle"','y="184" text-anchor="middle"');
 rhythm=rep(rhythm,'viewBox="0 0 560 170"','viewBox="0 0 560 200"');
 rhythm=finish(rhythm,attach('Rhythm Lab')+"UBStudent.apply(sp,{level:'rhythm',tempo:'tempo',labels:'rhythmLabels',pulse:'pulse',metro:'metro'});$('studentStart').onclick=()=>{$('mode').value=$('studentMode').value;begin();};begin();");

 // Student mode pickers: one illustrated choice starts an activity. Keep hidden review controls for the source logic.
 function cards(s,items,section){
  const old=s.match(/<div class="student-mode">[\s\S]*?<\/div>/)[0];
  const markup='<section class="card" id="modePicker"><h2>Choose an activity</h2><div class="mode-tiles">'+items.map(([v,n,art,desc])=>'<button class="mode-tile" type="button" data-activity="'+v+'"><span class="mode-art" aria-hidden="true">'+art+'</span><strong>'+n+'</strong><span class="caption">'+desc+'</span></button>').join('')+'</div><div hidden>'+old+'</div></section><button id="changeMode" hidden>← Choose another activity</button>';
  s=rep(s,old,markup);s=rep(s,';begin();\n</script>',';\n</script>');
  const code="document.querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>{$('studentMode').value=b.dataset.activity;$('modePicker').hidden=true;$('changeMode').hidden=false;$('studentStart').click();});$('changeMode').onclick=()=>{"+(section==='game'?"audio.stop();":"stop();")+"$('"+section+"').hidden=true;$('result').hidden=true;$('modePicker').hidden=false;$('changeMode').hidden=true;document.querySelector('[data-activity]').focus();};";
  return finish(s,code);
 }
 note=rep(note,"$('studentHear').hidden=!sp.audio;","$('studentHear').hidden=true;");
 note=finish(note,"if(sp.audio){const el=$('score');el.classList.add('pitch-audition');el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Hear the displayed note');el.onclick=()=>$('studentHear').onclick();el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick();}};}");
 finger=cards(finger,[['note','Note → Fingering','🎵 ➜ 🎺','Match a note to its fingering.'],['finger','Fingering → Note','🎺 ➜ 🎵','Find the note that matches.'],['build','Build the fingering','🖐️ 🎹','Choose keys or valves.']],'game');
 finger=rep(finger,"$('hear').hidden=!sp.audio||(reverse&&!state.solved);","$('hear').hidden=true;const target=$('prompt');target.classList.toggle('pitch-audition',sp.audio&&!reverse);target.tabIndex=sp.audio&&!reverse?0:-1;target.onclick=sp.audio&&!reverse?()=>$('hear').onclick():null;target.onkeydown=e=>{if(target.onclick&&(e.key==='Enter'||e.key===' ')){e.preventDefault();target.onclick();}};if(sp.audio&&!reverse){target.setAttribute('role','button');target.setAttribute('aria-label','Hear the displayed note');}else{target.removeAttribute('role');target.removeAttribute('aria-label');}");
 function arrows(s){
  s=rep(s,"(m.kind==='trumpet'?(m.upper===null?', partial not selected':m.upper?', higher partial':', lower partial'):'')","(m.kind==='trumpet'&&m.upper?', up arrow':'')");
  s=rep(s,"s+=txt(80,120,m.upper===null?'Select partial':m.upper?'↑ Higher partial':'Lower partial',12);","if(m.upper)s+='<path d=\"M28 10L12 34H22V95H34V34H44Z\" fill=\"'+ink+'\"/>';");
  return s;
 }
 finger=arrows(finger);
 finger=rep(finger,"group('Partial',[[false,'Lower'],[true,'Higher']]","group('Arrow',[[false,'No arrow'],[true,'↑']]");
 finger=rep(finger,"build=UBFingering.blank(config.instrument);","build=UBFingering.blank(config.instrument);if(build.kind==='trumpet')build.upper=false;");
 finger=rep(finger,"if(build.kind==='trumpet'&&build.upper===null){$('feedback').textContent='Choose the lower or higher partial first.';return;}","");
 rhythm=cards(rhythm,[['detect','Rhythm Detective','🔎 🎵','Read and match rhythms.'],['echo','Rhythm Echo','👂 👏','Listen and tap it back.'],['build','Rhythm Builder','🎼 🧩','Create a rhythm.']],'activity');
 rhythm=rep(rhythm,'<div class="score" id="score"></div>','<div class="score" id="score"></div><div class="rhythm-play"><button id="play" class="primary" aria-label="Play rhythm">▶</button><button id="stop" disabled aria-label="Stop">■</button></div>');
 rhythm=rep(rhythm,'<div class="actions"><button id="play" class="primary">Listen</button><button id="stop" disabled>Stop</button></div>','');
 rhythm=rep(rhythm,"$('play').textContent=c.mode==='echo'?'Listen & echo':'Listen';","$('play').textContent='▶';$('play').setAttribute('aria-label',c.mode==='echo'?'Listen and echo':'Play rhythm');");
 rhythm=rep(rhythm,"let b=button(p.map(t=>R.names[t]).join('  |  '),()=>","let b=button('',()=>");
 rhythm=rep(rhythm,"b.disabled=solved;$('choices').append(b);","b.innerHTML='<span class=\"rhythm-options\">'+p.map(t=>'<span>'+R.names[t]+'</span>').join('')+'</span>';b.setAttribute('aria-label',p.map(t=>R.names[t]).join(', '));b.disabled=solved;$('choices').append(b);");
 rhythm=rep(rhythm,"el.textContent=String(i+1);","el.setAttribute('aria-label','Beat '+(i+1));");
 rhythm=rep(rhythm,"$('beats').hidden=!c.pulse;","$('beats').hidden=!c.pulse||c.mode!=='echo';");
 rhythm=rep(rhythm,"if(!c.pulse)return;","if(!c.pulse||c.mode!=='echo')return;");
 rhythm=rep(rhythm,"<p>Choose a rhythm, then choose a beat to place it.</p>","<p>Drag a rhythm onto a beat, or select a rhythm and tap a square.</p>");
 const oldBuilder=rhythm.slice(rhythm.indexOf('function drawBuilder(){'),rhythm.indexOf('function render(){'));
 const builder="function symbol(t){const head='<ellipse cx=\"35\" cy=\"47\" rx=\"8\" ry=\"5\" fill=\"currentColor\" transform=\"rotate(-15 35 47)\"/><path d=\"M42 46V12\" stroke=\"currentColor\" stroke-width=\"2\"/>';return '<svg class=\"rhythm-symbol\" viewBox=\"0 0 80 68\" aria-hidden=\"true\">'+(t==='rest'?'<text x=\"29\" y=\"36\" font-family=\"UBBravura\" font-size=\"70\" fill=\"currentColor\">&#58597;</text>':t==='tadi'?'<g transform=\"translate(-12 0)\">'+head+'</g><g transform=\"translate(12 0)\">'+head+'</g><path d=\"M30 13H54\" stroke=\"currentColor\" stroke-width=\"5\"/>':head)+'</svg>';}function drawBuilder(){const allowed=c.level===1?R.types.slice(0,2):R.types;$('palette').replaceChildren();const place=(i,t)=>{if(!allowed.includes(t))return;stop();pattern[i]=t;drawBuilder();drawScore();$('cells').children[i].querySelector('button').focus();};for(const t of allowed){let b=button('',()=>{selected=t;drawBuilder();[...$('palette').children].find(x=>x.dataset.type===t)?.focus()});b.innerHTML=symbol(t);b.dataset.type=t;b.draggable=true;b.ondragstart=e=>{e.dataTransfer.setData('text/plain',t);e.dataTransfer.effectAllowed='copy';};b.setAttribute('aria-label',R.names[t]);b.setAttribute('aria-pressed',String(selected===t));$('palette').append(b);} $('cells').replaceChildren();pattern.forEach((t,i)=>{const el=document.createElement('div'),b=button('',()=>place(i,selected));b.innerHTML=symbol(t);b.setAttribute('aria-label','Beat '+(i+1)+': '+R.names[t]+'. Replace with '+R.names[selected]);b.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';b.classList.add('drag-over');};b.ondragleave=()=>b.classList.remove('drag-over');b.ondrop=e=>{e.preventDefault();b.classList.remove('drag-over');place(i,e.dataTransfer.getData('text/plain'));};let label=document.createElement('label');label.textContent='Beat '+(i+1);el.append(label,b);$('cells').append(el);});$('clear').hidden=c.level===1;}\n";
 if(!oldBuilder.startsWith('function drawBuilder'))throw Error('builder anchor');rhythm=rhythm.replace(oldBuilder,builder);


 // Expanded rhythms are available in student views without changing the old review activities.
 rhythm=rep(rhythm,'<script src="student.js?v=160"></script>','<script src="student.js?v=160"></script><script src="rhythm-expanded.js?v=080"></script>');
 rhythm=rep(rhythm,'R=UBRhythm,','R=UBRhythmExpanded,');
 rhythm=rep(rhythm,"c={mode:$('mode').value,level:+$('level').value,","c={mode:$('mode').value,allowed:UBStudent.rhythms(sp.rhythms),level:+$('level').value,");
 rhythm=rep(rhythm,'R.question(c.level,','R.question(c.allowed,');
 rhythm=rep(rhythm,'R.question(c.level).pattern','R.question(c.allowed).pattern');
 rhythm=rep(rhythm,"pattern=['ta','ta','ta','ta'];render();","pattern=R.initial(c.allowed);selected=c.allowed[0];render();");
 rhythm=rep(rhythm,"pattern=['rest','rest','rest','rest'];drawBuilder();drawScore();","pattern=R.clear(c.allowed)||R.initial(c.allowed);drawBuilder();drawScore();");
 rhythm=rep(rhythm,"const allowed=c.level===1?R.types.slice(0,2):R.types;","const allowed=c.allowed;");
 rhythm=rep(rhythm,"stop();pattern[i]=t;drawBuilder();drawScore();","const next=R.place(pattern,i,t,allowed);if(!next){$('feedback').textContent='That rhythm does not fit here. Choose another beat.';return;}stop();pattern=next;$('feedback').textContent='';drawBuilder();drawScore();");
 rhythm=rep(rhythm,"$('clear').hidden=c.level===1;","$('clear').hidden=!R.clear(c.allowed);");
 rhythm=rep(rhythm,"if(e.degree===null){s+=glyph('restQuarter',0xe4e5,x,base);continue;}s+=glyph('noteheadBlack',0xe0a4,x,base);","if(e.degree===null){s+=e.duration===2?'<rect x=\"'+(x-12)+'\" y=\"'+(base-6)+'\" width=\"24\" height=\"6\" fill=\"'+ink+'\"/>':glyph('restQuarter',0xe4e5,x,base);continue;}if(e.duration===2)s+='<ellipse cx=\"'+x+'\" cy=\"'+base+'\" rx=\"14\" ry=\"10\" fill=\"white\" stroke=\"'+ink+'\" stroke-width=\"3\"/>';else s+=glyph('noteheadBlack',0xe0a4,x,base);");
 rhythm=rep(rhythm,"(c.level===1?'Place Ta or Ta-di on each beat, then listen.':'Place Ta, Ta-di or Rest on each beat, then listen.')","'Place rhythmic symbols into the four beats, then listen.'");
 rhythm=rep(rhythm,"Math.min(.12,d*.7)","d*.85");
 rhythm=rep(rhythm,"'Beat '+(i+1)+': '+R.names[t]+'. Replace with '+R.names[selected]","'Beat '+(i+1)+': '+(t==='hold'?'continuation':R.names[t])+'. Replace with '+R.names[selected]");
 rhythm=rep(rhythm,"(t==='rest'?'<text","(t==='hold'?'<path d=\"M18 34H62\" stroke=\"currentColor\" stroke-width=\"3\" stroke-dasharray=\"6 5\"/>':t==='halfrest'?'<path d=\"M18 38H62\" stroke=\"currentColor\" stroke-width=\"1.5\"/><rect x=\"28\" y=\"32\" width=\"24\" height=\"6\" fill=\"currentColor\"/>':t==='half'?'<ellipse cx=\"35\" cy=\"47\" rx=\"9\" ry=\"5\" fill=\"white\" stroke=\"currentColor\" stroke-width=\"2.5\" transform=\"rotate(-15 35 47)\"/><path d=\"M43 46V12\" stroke=\"currentColor\" stroke-width=\"2\"/>':t==='rest'?'<text");
 rhythm=rep(rhythm,"p.map(t=>R.names[t]).join(', ')","p.filter(t=>t!=='hold').map(t=>R.names[t]).join(', ')");

 note=rep(note,'<div class="score" id="score"></div>',"<div class=\"score\" id=\"score\"></div><details><summary>Note Detective supports</summary><label><input id=\"noteLabelSupport\" type=\"checkbox\"> Show solfège on the note</label></details>");
 note=rep(note,';const hintAudio=new UBAudioLab();',";const noteLesson=new URLSearchParams(location.hash.slice(1)).has('lesson');if(!noteLesson)$('labels').checked=false;$('noteLabelSupport').checked=$('labels').checked;$('noteLabelSupport').onchange=()=>{$('labels').checked=$('noteLabelSupport').checked;if(config){config.labels=$('labels').checked;if(!state.done)draw();}};const hintAudio=new UBAudioLab();");
 rhythm=rep(rhythm,"<script src=\"rhythm-expanded.js?v=080\"></script>","<script src=\"rhythm-expanded.js?v=140\"></script><script src=\"music-import.js?v=140\"></script>");
 rhythm=rep(rhythm,"R=UBRhythmExpanded,audio=new UBAudioLab();","R=UBRhythmExpanded,audio=new UBAudioLab();const sourceSelection=UBImport.selection(location.search,location.hash),sourceSong=sourceSelection.song,sourcePatterns=sourceSong&&!sourceSelection.invalid?UBImport.patterns(sourceSong,sourceSelection.part):null;");
 rhythm=rep(rhythm,"R.question(c.allowed,q?R.signature(q.pattern):'')","R.question(c.allowed,q?R.signature(q.pattern):'',Math.random,sourcePatterns)");
 rhythm=rep(rhythm,"R.question(c.allowed).pattern","R.question(c.allowed,'',Math.random,sourcePatterns).pattern");
 rhythm=rep(rhythm,"pattern=R.initial(c.allowed);selected=c.allowed[0];","pattern=sourcePatterns?.length?[...sourcePatterns[0]]:R.initial(c.allowed);selected=c.allowed[0];");
 rhythm=rep(rhythm,"function begin(){stop();session++;","function begin(){if(sourceSelection.invalid){$('activity').hidden=false;$('question').textContent='Imported music link unavailable';$('instruction').textContent='Ask your teacher for a new link.';$('play').disabled=true;$('choices').replaceChildren();$('builder').hidden=true;$('tap').hidden=true;return;}stop();session++;");
 const lessonBridge=s=>s.replace('</body></html>',"<link rel=\"stylesheet\" href=\"lessons.css?v=150\"><script src=\"music-import.js?v=140\"></script><script src=\"lessons.js?v=160\"></script><script src=\"lesson-bridge.js?v=160\"></script></body></html>");
 return {'student-note.html':lessonBridge(note),'student-fingering.html':lessonBridge(finger),'student-rhythm.html':lessonBridge(rhythm).replace('<script src="music-import.js?v=140"></script><script src="lessons.js?v=160"></script>','<script src="lessons.js?v=160"></script>')};
}
if(typeof module!=='undefined'){module.exports=buildStudent;if(typeof require==='function'&&require.main===module){const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');for(const [name,html] of Object.entries(buildStudent(read('../note-detective.html'),read('fingering-match.html'),read('rhythm-lab.html'))))fs.writeFileSync(path.join(__dirname,name),html);}}
