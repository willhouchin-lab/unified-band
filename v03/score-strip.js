/* Two-measure score viewport. Musical events keep their original audio timeline indices. */
const UBScoreStrip=(()=>{
 function pagesFor(events,cfg,measureOffset=0){
  const measures=Math.max(1,Math.ceil(Math.max(0,...events.map(e=>e.beat+e.duration))/4)),out=[];
  for(let first=0;first<measures;first+=2){
   const count=Math.min(2,measures-first),items=events.map((e,i)=>({e,i})).filter(({e})=>e.beat>=first*4&&e.beat<(first+count)*4);
   const local=items.map(({e})=>({...e,beat:e.beat-first*4}));
   const markup=UBNotation.render(local,cfg,false,{singleMeasure:count===1,pageWidth:count===1?430:830,measureOffset:measureOffset+first}).replace(/(data-(?:event|audition)=")(\d+)(")/g,(_,a,i,b)=>a+items[+i].i+b);
   out.push({first:measureOffset+first+1,last:measureOffset+first+count,count,indices:items.map(x=>x.i),markup});
  }
  return out;
 }
 function mount(host,prev,next){
  let pages=[],byEvent=new Map(),active=null,page=0,following=false;
  const label=host.parentElement?.querySelector('.score-review .caption');
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  host.classList.add('ub-score-strip','ub-score-paged');host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-label','Music score, two measures at a time');
  function controls(){
   prev.disabled=following||page<=0;next.disabled=following||page>=pages.length-1;
   const p=pages[page];if(label&&p)label.textContent=(p.first===p.last?'Measure '+p.first:'Measures '+p.first+'–'+p.last)+' · '+(page+1)+' of '+pages.length;
  }
  function move(i,smooth=true){if(!pages.length)return;page=Math.max(0,Math.min(pages.length-1,i));const left=page*host.clientWidth;host.scrollTo({left,behavior:smooth&&!reduced()?'smooth':'instant'});controls();}
  function clear(){if(active)active.setAttribute('opacity','0');active=null;}
  function render(events,cfg,offset=0){
   clear();following=false;host.classList.remove('is-following');pages=pagesFor(events,cfg,offset);byEvent=new Map();pages.forEach((p,i)=>p.indices.forEach(k=>byEvent.set(k,i)));
   host.innerHTML='<div class="ub-score-track">'+pages.map(p=>'<div class="ub-score-page'+(p.count===1?' single':'')+'" aria-label="Measures '+p.first+' to '+p.last+'">'+p.markup+'</div>').join('')+'</div>';
   move(0,false);
  }
  function highlight(k,follow=false){
   clear();if(k<0)return;const target=byEvent.get(k);if(target===undefined)return;
   active=host.querySelector('[data-event="'+k+'"]');if(active)active.setAttribute('opacity','.8');
   if(follow){if(!following){following=true;host.classList.add('is-following');controls();}if(target!==page)move(target,true);}
  }
  function start(){clear();following=true;host.classList.add('is-following');move(0,false);}
  function stop(){clear();following=false;host.classList.remove('is-following');move(page,false);}
  function step(dir){if(!following)move(page+dir,true);}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  host.addEventListener('scroll',()=>{if(!following&&host.clientWidth){const i=Math.max(0,Math.min(pages.length-1,Math.round(host.scrollLeft/host.clientWidth)));if(i!==page){page=i;controls();}}},{passive:true});
  window.addEventListener('resize',()=>move(page,false));
  return {render,highlight,start,stop,step};
 }
 return {mount,pagesFor};
})();