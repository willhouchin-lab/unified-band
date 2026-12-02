/* Original 808-inspired drum sounds. No third-party samples or dependencies.
 * A deliberately short, higher kick for practice on small Chromebook speakers.
 * node v03/generate-electronic-kit.js > v03/assets/electronic-drums.json
 */
function createElectronicKit(){
 const sr=22050;let seed=8108;function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;}
 function clip(kind,dur,variant=0){const n=Math.round(sr*dur),x=new Float32Array(n);let phase=0,lp=0,prev=0;
 for(let i=0;i<n;i++){const t=i/sr,u=noise();lp+=.13*(u-lp);let v;
 if(kind==='kick'){phase+=2*Math.PI*(79+105*Math.exp(-t/.014))/sr;v=(Math.sin(phase)+.19*Math.sin(2*phase)+.055*Math.sin(3*phase))*Math.exp(-t/.041)+.11*(u-lp)*Math.exp(-t/.006);}
 else if(kind==='snare'){v=.72*(u-lp)*Math.exp(-t/.044)+.24*Math.sin(2*Math.PI*178*t)*Math.exp(-t/.032)+.1*Math.sin(2*Math.PI*329*t)*Math.exp(-t/.022);}
 else{const high=u-prev;prev=u;let metal=0;for(const hz of [3187,4243,5171,6427])metal+=Math.sin(2*Math.PI*(hz+variant*49)*t);v=(.5*high+.1*metal)*Math.exp(-t/(variant?.018:.012));}
 x[i]=v*Math.min(1,t/.0007)*Math.min(1,(dur-t)/.009);
 }
 const peak=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);for(let i=0;i<n;i++)x[i]=x[i]/peak*.82;return x;}
 function wav(x){const u=new Uint8Array(44+2*x.length),v=new DataView(u.buffer);function str(o,s){for(let i=0;i<s.length;i++)u[o+i]=s.charCodeAt(i);}str(0,'RIFF');v.setUint32(4,u.length-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,2*sr,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)v.setInt16(44+2*i,Math.round(x[i]*32767),true);return u;}
 function base64(u){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let s='';for(let i=0;i<u.length;i+=3){const a=u[i],b=u[i+1]||0,c=u[i+2]||0;s+=chars[a>>2]+chars[((a&3)<<4)|(b>>4)]+(i+1<u.length?chars[((b&15)<<2)|(c>>6)]:'=')+(i+2<u.length?chars[c&63]:'=');}return s;}
 const samples=[['kick',.18,0],['snare',.17,0],['hat',.065,0],['hat',.080,1]].map(([kind,duration,variant])=>({kind,duration,variant,source:'Original Unified Band electronic synthesis',peakGain:kind==='kick'?.17:kind==='snare'?.16:.065,data:'data:audio/wav;base64,'+base64(wav(clip(kind,duration,variant)))}));
 return {source:'Original Unified Band electronic synthesis; 808-inspired, not a Roland recording or sample',sampleRate:sr,samples};
}
if(typeof module!=='undefined'){module.exports=createElectronicKit;if(typeof require==='function'&&require.main===module)console.log(JSON.stringify(createElectronicKit()));}
