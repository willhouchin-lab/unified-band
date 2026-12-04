/* Chronological one-to-one note onset matching; no pitch bias in alignment. */
const UBMelodyChallenge=(()=>{
 const threshold=70,pitchTolerance=.45,rhythmTolerance=.20;
 function align(expected,played,tolerance){
  const n=expected.length,m=played.length,dp=Array.from({length:n+1},()=>Array(m+1));
  dp[0][0]={n:0,c:0,prev:null};
  const better=(a,b)=>!b||a.n>b.n||a.n===b.n&&a.c<b.c-1e-9;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   if(!i&&!j)continue;let best=null;
   const offer=(v,di,dj,match=false,cost=0)=>{if(!v)return;const x={n:v.n+(match?1:0),c:v.c+cost,prev:[di,dj],match};if(better(x,best))best=x;};
   if(i)offer(dp[i-1][j],i-1,j);if(j)offer(dp[i][j-1],i,j-1);
   if(i&&j){const d=Math.abs(expected[i-1].beat-played[j-1].beat);if(d<=tolerance+1e-9)offer(dp[i-1][j-1],i-1,j-1,true,d);}
   dp[i][j]=best;
  }
  let i=n,j=m,pairs=[];while(i||j){const x=dp[i][j];if(x.match)pairs.push([i-1,j-1]);[i,j]=x.prev;}return pairs.reverse();
 }
 function rating(pitch,rhythm,goal=threshold){const overall=Math.floor((pitch+rhythm)/2),pass=pitch>=goal&&rhythm>=goal;return {overall,pass,medal:pass?(overall>=90?'gold':overall>=80?'silver':'bronze'):null};}
 function medalView(pitch,rhythm,goal=threshold){const r=rating(pitch,rhythm,goal),el=document.createElement('div');el.className='ub-melody-rating'+(r.medal?' '+r.medal:' no-medal');const icon=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('span');icon.className='ub-melody-medal';icon.setAttribute('aria-hidden','true');icon.textContent=r.medal?{gold:'🥇',silver:'🥈',bronze:'🥉'}[r.medal]:'↻';title.textContent=r.medal?r.medal[0].toUpperCase()+r.medal.slice(1)+' medal':'Keep practicing';detail.textContent=r.overall+'% overall';el.append(icon,title,detail);return el;}
 function assess(events,presses,goal=threshold){
  const expected=events.filter(e=>e.degree!==null),played=presses.filter(e=>Number.isFinite(e.beat)&&Number.isInteger(e.degree)).sort((a,b)=>a.beat-b.beat);
  const pp=align(expected,played,pitchTolerance),rp=align(expected,played,rhythmTolerance);
  const pitchCorrect=pp.filter(([i,j])=>expected[i].degree===played[j].degree).length,rhythmCorrect=rp.length;
  const pitchTotal=expected.length+played.length-pp.length,rhythmTotal=expected.length+played.length-rp.length;
  const pitch=pitchTotal?Math.floor(100*pitchCorrect/pitchTotal):0,rhythm=rhythmTotal?Math.floor(100*rhythmCorrect/rhythmTotal):0;
  return {pitch,rhythm,pitchCorrect,rhythmCorrect,pitchTotal,rhythmTotal,expected:expected.length,played:played.length,...rating(pitch,rhythm,goal)};
 }
 function seeded(key){let h=2166136261;for(const c of key){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
 return {assess,seeded,rating,medalView,threshold,pitchTolerance,rhythmTolerance};
})();if(typeof module!=='undefined')module.exports=UBMelodyChallenge;