/* Local composition export. Draws the notation using its existing SVG coordinates
   and the loaded Bravura font, so PNGs retain the actual rendered pitches and rhythms. */
const UBMakerExport=(()=>{
const W=1100,H=670,scale=3,ink='#14263e';
function filename(title){return (String(title||'My composition').trim().replace(/[^\p{L}\p{N} _-]/gu,'').trim().replace(/\s+/g,'-').slice(0,80)||'my-composition')+'.png';}
function fontFit(ctx,text,maxWidth,size,weight=700){while(size>19){ctx.font=weight+' '+size+'px system-ui, sans-serif';if(ctx.measureText(text).width<=maxWidth)break;size--;}ctx.font=weight+' '+size+'px system-ui, sans-serif';return size;}
function image(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Avatar image could not be loaded.'));img.src=src;});}
function number(el,k,fallback=0){const v=el.getAttribute(k);return v===null?fallback:Number(v);}
function drawScore(ctx,svg,x,y,width){const doc=new DOMParser().parseFromString(svg,'image/svg+xml'),root=doc.documentElement;if(root.localName!=='svg')throw Error('Invalid score.');const vb=root.getAttribute('viewBox').split(/\s+/).map(Number),factor=width/vb[2];ctx.save();ctx.translate(x,y);ctx.scale(factor,factor);
function node(el){const tag=el.localName,fill=el.getAttribute('fill')??'#000',stroke=el.getAttribute('stroke')??'none',opacity=number(el,'opacity',1);if(opacity===0||tag==='title'||tag==='desc')return;ctx.save();ctx.globalAlpha*=opacity;const fillOn=fill!=='none'&&fill!=='transparent',strokeOn=stroke!=='none'&&stroke!=='transparent';ctx.fillStyle=fillOn?fill:'#000';ctx.strokeStyle=strokeOn?stroke:'#000';ctx.lineWidth=number(el,'stroke-width',1);ctx.beginPath();
if(tag==='line'){ctx.moveTo(number(el,'x1'),number(el,'y1'));ctx.lineTo(number(el,'x2'),number(el,'y2'));if(strokeOn)ctx.stroke();}
else if(tag==='rect'){const xx=number(el,'x'),yy=number(el,'y'),ww=number(el,'width'),hh=number(el,'height'),rx=number(el,'rx');if(rx&&ctx.roundRect)ctx.roundRect(xx,yy,ww,hh,Math.min(rx,ww/2,hh/2));else ctx.rect(xx,yy,ww,hh);if(fillOn)ctx.fill();if(strokeOn)ctx.stroke();}
else if(tag==='ellipse'){ctx.ellipse(number(el,'cx'),number(el,'cy'),number(el,'rx'),number(el,'ry'),0,0,2*Math.PI);if(fillOn)ctx.fill();if(strokeOn)ctx.stroke();}
else if(tag==='path'){const p=new Path2D(el.getAttribute('d'));if(fillOn)ctx.fill(p);if(strokeOn)ctx.stroke(p);}
else if(tag==='text'){const family=el.getAttribute('font-family')==='UBBravura'?'"UBBravura"':'system-ui, sans-serif',weight=el.getAttribute('font-weight')||'400';ctx.font=weight+' '+number(el,'font-size',13)+'px '+family;ctx.textBaseline='alphabetic';ctx.textAlign=({middle:'center',end:'right',start:'left'})[el.getAttribute('text-anchor')]||'left';if(fillOn)ctx.fillText(el.textContent,number(el,'x'),number(el,'y'));}
else if(tag==='g'||tag==='svg'){for(const child of el.children)node(child);}
ctx.restore();}
for(const el of root.children)node(el);ctx.restore();return vb[3]*factor;}
async function create({score,title,composer,avatar,instrument,bpm,filled}){
title=String(title||'').trim().slice(0,80)||'My composition';composer=String(composer||'').trim().slice(0,40)||'Student composer';
const fonts=await document.fonts.load('108px "UBBravura"',String.fromCodePoint(0xe4e5,0xe084,0xe0a4));if(!fonts.length)throw Error('Music notation font is unavailable.');
const canvas=document.createElement('canvas');canvas.width=W*scale;canvas.height=H*scale;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image creation is unavailable.');
ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#14263e';ctx.fillRect(0,0,W,12);ctx.textAlign='left';ctx.textBaseline='alphabetic';
ctx.fillStyle='#1554a5';ctx.font='800 17px system-ui, sans-serif';ctx.fillText('UNIFIED BAND  /  MELODY MAKER',50,48);
ctx.fillStyle=ink;fontFit(ctx,title,845,43,800);ctx.fillText(title,50,99,845);
ctx.fillStyle='#40566c';ctx.font='600 24px system-ui, sans-serif';ctx.fillText('Composed by '+composer,50,136,845);
ctx.font='500 17px system-ui, sans-serif';ctx.fillText(instrument+'  ·  '+bpm+' BPM',50,163);
ctx.fillStyle='#eef4fc';ctx.beginPath();ctx.arc(990,94,55,0,Math.PI*2);ctx.fill();
const src=avatar&&UBProfile.artwork('avatar-'+avatar.id);let drawn=false;if(src){try{const img=await image(src);const fit=Math.min(98/img.naturalWidth,98/img.naturalHeight),w=img.naturalWidth*fit,h=img.naturalHeight*fit;ctx.drawImage(img,990-w/2,94-h/2,w,h);drawn=true;}catch{}}
if(!drawn){ctx.fillStyle=ink;ctx.font='48px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(avatar?.emoji||'♫',990,94);ctx.textAlign='left';ctx.textBaseline='alphabetic';}
ctx.strokeStyle='#c9d8e8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(50,181);ctx.lineTo(1050,181);ctx.stroke();
const scoreHeight=drawScore(ctx,score,50,192,1000);
const footerY=Math.min(H-25,192+scoreHeight+24);ctx.strokeStyle='#d7e0eb';ctx.beginPath();ctx.moveTo(50,footerY-17);ctx.lineTo(1050,footerY-17);ctx.stroke();ctx.font='500 15px system-ui, sans-serif';ctx.fillStyle='#53647a';ctx.fillText(filled===16?'Created with Unified Band':'Draft · '+filled+' of 16 beats filled',50,footerY+2);
return {url:canvas.toDataURL('image/png'),filename:filename(title),width:canvas.width,height:canvas.height};
}
return {create,filename,drawScore};})();
