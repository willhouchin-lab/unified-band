/* Two visible measures; advance one measure at each barline. Original event indices remain intact. */
const UBScoreStrip=(()=>{
 function countNumber(beat){return beat>=-4&&beat<0?Math.floor(beat+4)+1:0;}
 function mount(host,prev,next){
  let measures=1,events=[],offset=0,active=null,page=0,following=false,shownCount=0,rendered=false,motion=0,animating=false;
  const label=host.closest('.play-music')?.querySelector('.score-review .caption'),count=host.parentElement.querySelector('.score-count');
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  host.classList.add('ub-score-strip','ub-score-window');host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-label','Music score, two measures at a time');
  function controls(){
   prev.disabled=following||page<=0;next.disabled=following||page>=measures-1;
   const first=offset+page+1,last=Math.min(offset+measures,first+1);
   if(label&&rendered)label.textContent=(first===last?'Measure '+first:'Measures '+first+'–'+last)+' · '+measures+' measure'+(measures===1?'':'s')+' total';
  }
  function cancelMotion(){if(motion)cancelAnimationFrame(motion);motion=0;animating=false;}
  function move(i,smooth=true){if(!rendered)return;cancelMotion();page=Math.max(0,Math.min(measures-1,i));const to=page*host.clientWidth/2,from=host.scrollLeft;controls();if(!smooth||reduced()||Math.abs(to-from)<1){host.scrollTo({left:to,behavior:'instant'});return;}animating=true;let start=null;const duration=700;function tick(now){if(start===null)start=now;const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);host.scrollLeft=from+(to-from)*ease;if(t<1)motion=requestAnimationFrame(tick);else{host.scrollLeft=to;motion=0;animating=false;}}motion=requestAnimationFrame(tick);}
  function clear(){if(active)active.setAttribute('opacity','0');active=null;}
  function countIn(beat){const n=countNumber(beat);if(n===shownCount)return;shownCount=n;count.hidden=!n;count.textContent=n?String(n):'';}
  function render(es,cfg,measureOffset=0){
   clear();countIn(0);following=false;host.classList.remove('is-following');events=es;offset=measureOffset;measures=Math.max(1,Math.ceil(Math.max(0,...es.map(e=>e.beat+e.duration))/4));
   host.style.setProperty('--measure-count',String(measures));
   host.innerHTML='<div class="ub-score-track">'+UBNotation.render(es,cfg,false,{windowed:true,measureOffset:offset})+'</div>';
   rendered=true;move(0,false);
  }
  function highlight(k,follow=false){
   clear();if(k<0||!events[k])return;
   active=host.querySelector('[data-event="'+k+'"]');if(active)active.setAttribute('opacity','.8');
   if(follow){if(!following){following=true;host.classList.add('is-following');controls();}const target=Math.min(measures-1,Math.floor(events[k].beat/4));if(target!==page)move(target,true);}
  }
  function start(){clear();countIn(0);following=true;host.classList.add('is-following');move(0,false);}
  function stop(){clear();countIn(0);following=false;host.classList.remove('is-following');move(page,false);}
  function step(dir){if(!following)move(page+dir,true);}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  host.addEventListener('scroll',()=>{if(!following&&!animating&&rendered&&host.clientWidth){const i=Math.max(0,Math.min(measures-1,Math.round(2*host.scrollLeft/host.clientWidth)));if(i!==page){page=i;controls();}}},{passive:true});
  for(const event of ['wheel','touchstart','pointerdown'])host.addEventListener(event,()=>{if(!following&&animating){cancelMotion();page=Math.max(0,Math.min(measures-1,Math.round(2*host.scrollLeft/host.clientWidth)));controls();}},{passive:true});
  window.addEventListener('resize',()=>move(page,false));
  return {render,highlight,countIn,start,stop,step};
 }
 return {mount,countNumber};
})();