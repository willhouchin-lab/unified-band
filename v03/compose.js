/* Four- to eight-bar beginner composition: beat cells are empty or authored tokens.
   Continuations are derived, never independent events. Drafts are tab-only. */
const UBCompose=(()=>{
 const S=UBStudent,key='ub-composition-v1',length=16,maxLength=32;
 function blank(beats=length){return Array(Number.isInteger(beats)&&beats>=length&&beats<=maxLength&&beats%4===0?beats:length).fill(null);}
 function addMeasure(c,p){return valid(c,p)&&c.length<maxLength?[...c,null,null,null,null]:c;}
 function token(t,ds,p){p=S.normalize(p);const allowed=S.rhythms(p.rhythms),notes=S.pitches(p.pitches);if(!allowed.includes(t))return null;const count=t==='tadi'?2:S.voiced(t)?1:0;if(!Array.isArray(ds)||ds.length!==count||ds.some(d=>!notes.includes(d)))return null;return {t,ds:[...ds]};}
 function valid(c,p){if(!Array.isArray(c)||c.length<length||c.length>maxLength||c.length%4!==0)return false;for(let i=0;i<c.length;i++){const v=c[i];if(v===null)continue;if(!v||typeof v!=='object'||!token(v.t,v.ds,p))return false;const n=S.rhythmBeats(v.t);if(i%4+n>4||n===2&&c[i+1]!==null)return false;}return true;}
 function owner(c,i){if(!Number.isInteger(i)||i<0||i>=c.length)return -1;if(c[i])return i;if(i%4&&c[i-1]&&S.rhythmBeats(c[i-1].t)===2)return i-1;return -1;}
 function put(c,i,t,p){if(!valid(c,p)||!Number.isInteger(i)||i<0||i>=c.length||!t||!token(t.t,t.ds,p))return null;const n=S.rhythmBeats(t.t);if(i%4+n>4)return null;const next=c.slice();for(let b=i;b<i+n;b++){const o=owner(c,b);if(o>=0)next[o]=null;}next[i]={t:t.t,ds:[...t.ds]};return next;}
 function staffPitch(y,row,allowed,geometry={rowHeight:236,base:158}){if(!Number.isFinite(y)||!allowed.length)return null;const step=(geometry.space||22)/2,d=(row*geometry.rowHeight+geometry.base-2*step-y)/step;return allowed.reduce((a,b)=>Math.abs(b-d)<Math.abs(a-d)?b:a,allowed[0]);}
 function staffToken(c,i,t,d,second,defaults,p){if(!S.voiced(t))return token(t,[],p);if(t!=='tadi')return token(t,[d],p);const old=c[i]?.t==='tadi'?c[i].ds:defaults;return token(t,second?[old[0],d]:[d,old[1]],p);}
 function transpose(c,i,index,delta,p){const o=owner(c,i),t=c[o],allowed=S.pitches(S.normalize(p).pitches);if(!t||!S.voiced(t.t)||!Number.isInteger(index)||index<0||index>=t.ds.length||![1,-1].includes(delta))return c;const old=allowed.indexOf(t.ds[index]),next=allowed[old+delta];if(next===undefined)return c;const n=c.slice(),ds=t.ds.slice();ds[index]=next;n[o]={t:t.t,ds};return n;}
 function erase(c,i){const o=owner(c,i);if(o<0)return c;const next=c.slice();next[o]=null;return next;}
 function filled(c){return Array.from({length:c.length},(_,i)=>owner(c,i)>=0).filter(Boolean).length;}
 function sounding(c){return c.some(t=>t&&S.voiced(t.t));}
 function events(c,preview=false){const es=[];for(let i=0;i<c.length;i++){const t=c[i];if(!t){if(preview&&owner(c,i)<0)es.push({beat:i,duration:1,degree:null,type:'rest'});continue;}const dur=S.rhythmBeats(t.t);if(t.t==='tadi'){t.ds.forEach((degree,j)=>es.push({beat:i+j*.5,duration:.5,degree,type:'pair'}));}else es.push({beat:i,duration:dur,degree:S.voiced(t.t)?t.ds[0]:null,type:!S.voiced(t.t)?'rest':t.t==='half'?'half':'quarter'});}return es;}
 function ready(c,p){return valid(c,p)&&filled(c)===c.length&&sounding(c);}
 function tempo(v){return Number.isInteger(v)&&v>=50&&v<=120&&v%5===0;}
 function cleanTitle(s){return typeof s==='string'?s.trim().slice(0,80):'';}
 function pack(c,bpm,p,title=''){if(!valid(c,p)||!tempo(bpm))return null;return JSON.stringify({version:1,c,bpm,title:cleanTitle(title)});}
 function unpack(raw,p){try{if(typeof raw!=='string'||raw.length>4000)return null;const v=JSON.parse(raw);return v?.version===1&&valid(v.c,p)&&tempo(v.bpm)?{c:v.c,bpm:v.bpm,title:cleanTitle(v.title)}:null;}catch{return null;}}
 function save(c,bpm,p,title='',kind='melody'){try{const raw=pack(c,bpm,p,title);if(!raw)return false;window.sessionStorage.setItem(kind==='rhythm'?'ub-rhythm-composition-v1':key,raw);return true;}catch{return false;}}
 function load(p,kind='melody'){try{return unpack(window.sessionStorage.getItem(kind==='rhythm'?'ub-rhythm-composition-v1':key),p);}catch{return null;}}
 return {length,maxLength,blank,addMeasure,token,valid,owner,put,staffPitch,staffToken,transpose,erase,filled,sounding,events,ready,pack,unpack,save,load};
})();if(typeof module!=='undefined')module.exports=UBCompose;