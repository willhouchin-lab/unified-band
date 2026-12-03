/* Continuous score viewport: native review scrolling, exact active-event following. */
const UBScoreStrip=(()=>{
 function mount(host,prev,next){
  let svg=null,active=null,following=false;
  host.classList.add('ub-score-strip');host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-label','Scrollable music score');
  function tail(on){following=on;host.style.setProperty('--score-tail',on?Math.max(0,host.clientWidth-36)+'px':'0px');}
  function render(markup){host.innerHTML='<div class="ub-score-track">'+markup+'</div>';svg=host.querySelector('svg');active=null;if(svg){const v=svg.getAttribute('viewBox').split(/\s+/).map(Number);svg.style.setProperty('--score-ratio',String(v[2]/v[3]));svg.style.width='calc(var(--score-height) * '+(v[2]/v[3])+')';}tail(false);host.scrollLeft=0;}
  function align(el){if(!el)return;const b=el.getBoundingClientRect(),h=host.getBoundingClientRect();host.scrollLeft=Math.max(0,host.scrollLeft+b.left-h.left-host.clientLeft-12);}
  function highlight(k,follow=false){if(active)active.setAttribute('opacity','0');active=k>=0?host.querySelector('[data-event="'+k+'"]'):null;if(active){active.setAttribute('opacity','.8');if(follow){if(!following)tail(true);align(active);}}}
  function start(){tail(true);host.scrollLeft=0;}
  function stop(){highlight(-1);tail(false);}
  function step(dir){host.scrollLeft+=dir*Math.max(120,host.clientWidth*.72);}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  window.addEventListener('resize',()=>{if(following){tail(true);align(active);}});
  return {render,highlight,start,stop,step};
 }
 return {mount};
})();