/* Unified Band Bravura renderer. Requires engine.js and Bravura metrics. */
const UBNotation=(()=>{
 const glyphs={noteheadBlack:0xe0a4,noteheadHalf:0xe0a3,restQuarter:0xe4e5,restHalf:0xe4e4,gClef:0xe050,accidentalFlat:0xe260,accidentalNatural:0xe261,accidentalSharp:0xe262,timeSig4:0xe084,flag8thUp:0xe240,flag8thDown:0xe241};
 const space=22,step=space/2,rowH=236,W=830,ink='#1a2b38',M=UBBravuraMetrics,defs=M.engravingDefaults;
 const line=(x,y,x2,y2,w=space*defs.staffLineThickness,fill=ink)=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+fill+'" stroke-width="'+w+'"/>';
 function glyph(name,x,y,fill=ink,center=false,unit=space){const box=M.glyphBBoxes[name];if(center&&box)x-=(box.bBoxNE[0]+box.bBoxSW[0])*unit/2;return '<text class="music-glyph" x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="UBBravura" font-size="'+(unit*4)+'" aria-hidden="true">&#'+glyphs[name]+';</text>';}
 const text=(x,y,s,sz=13,fill=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="'+sz+'" fill="'+fill+'">'+s+'</text>';
 function contrast(c){let a=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]>.179?'#111':'#fff';}
 function fixture(level){const patterns=[0,[1,2],null,2,1,[2,1],0,null,2,[3,4],3,2,1,[2,1],0,0],max=level+1;return patterns.flatMap((v,i)=>Array.isArray(v)?v.map((d,j)=>({beat:i+j*.5,duration:.5,degree:Math.min(d,max),type:'pair'})):[{beat:i,duration:1,degree:v===null?null:Math.min(v,max),type:v===null?'rest':'quarter'}]);}
 function layout(config){let trad=config.staff==='traditional',reduced=config.staff==='reduced';return {trad,reduced,low:reduced?2:0,high:reduced?(config.level===3?6:4):8,position:p=>trad?p.letter-30:p.staff};}
 // Equal usable measure widths; reserve space only for symbols actually drawn.
 function systemSpacing(c,row,measures=2,width=W,showTime=true,windowed=false,editor=false){const unit=editor==='strip'?stripGeometry.space:editor==='export'?exportGeometry.space:editor?editorGeometry.space:space,L=layout(c),i=UB.instr[c.instrument],left=windowed?0:18,right=windowed?width:width-18,pad=editor==='strip'?46:editor?36:32;let headerEnd=left,timeX=null;
  if(L.trad)headerEnd=i.key===-2?138:i.key===1?116:92;
  if(row===0&&!L.reduced&&showTime){timeX=L.trad?headerEnd+23:55;headerEnd=timeX+M.glyphBBoxes.timeSig4.bBoxNE[0]*unit/2+7;}
  if(windowed){const measureWidth=width/measures,barX=Array.from({length:measures+1},(_,k)=>k*measureWidth);return {barX,headerEnd,timeX,pad,beatWidth:(measureWidth-2*pad)/3.5,xFor:b=>{const m=Math.floor(b/4),start=m===0?headerEnd:0;return m*measureWidth+start+pad+(b-m*4)*(measureWidth-start-2*pad)/3.5;}};}
  const measureWidth=(right-headerEnd)/measures,barX=[left,...Array.from({length:measures},(_,k)=>headerEnd+(k+1)*measureWidth)],beatWidth=(measureWidth-2*pad)/3.5;
  return {barX,headerEnd,timeX,pad,beatWidth,xFor:b=>{const m=Math.floor(b/4);return headerEnd+m*measureWidth+pad+(b-m*4)*beatWidth;}};
 }
 const exportGeometry={width:920,rowHeight:202,base:146,space:27},editorGeometry={...exportGeometry,space:30,rowHeight:210,base:154},stripGeometry={width:610,rowHeight:272,base:202,space:38};
 function render(events,c,legacy=false,options={}){
  const geom=options.editor==='strip'?stripGeometry:options.editor==='export'?exportGeometry:editorGeometry,rowHeight=options.editor?geom.rowHeight:rowH,baseY=options.editor?geom.base:158,unit=options.editor?geom.space:space,drawGlyph=(name,x,y,fill=ink,center=false)=>glyph(name,x,y,fill,center,unit);
  const total=Math.max(1,Math.ceil(Math.max(0,...events.map(e=>e.beat+e.duration))/4)),windowed=!!(options.windowed||options.editor==='strip'),strip=!!(options.continuous||windowed),width=options.editor==='strip'?total*geom.width:options.editor?geom.width:options.windowed?total*440:strip?120+total*400:options.pageWidth|| (options.largeNotation&&options.singleMeasure?620:W),L=layout(c),i=UB.instr[c.instrument],measures=strip?total:options.singleMeasure?1:2,rowBeats=measures*4,rows=Math.ceil(total/measures),missing=new Set(options.missing||[]),empty=new Set(options.empty||[]),slots=new Set(options.slots||[]);let s='';
  for(let row=0;row<rows;row++){let origin=row*rowHeight,base=origin+baseY,y=d=>base-d*(unit/2),rowMeasures=Math.min(measures,total-row*measures),spacing=systemSpacing(c,row,rowMeasures,width,!(options.measureOffset>0),windowed,options.editor),barX=spacing.barX;
   for(let d=L.low;d<=L.high;d+=2)s+=line(windowed?0:18,y(d),windowed?width:width-18,y(d),legacy?1.4:unit*defs.staffLineThickness);
   for(let k=0;k<barX.length;k++)s+=line(barX[k],y(L.high),barX[k],y(L.low),unit*defs.thinBarlineThickness);
   s+=text(31,origin+17,1+row*measures+(options.measureOffset||0),12,'#627585');for(let m=1;m<rowMeasures;m++)s+=text(barX[m]+12,origin+17,m+1+row*measures+(options.measureOffset||0),12,'#627585');
   if(L.trad){if(legacy){s+='<text x="26" y="'+(y(2)+10)+'" font-size="58" fill="'+ink+'">𝄞</text>';if(i.key===-2)s+=text(92,y(4)+6,'♭',30)+text(112,y(7)+6,'♭',30);if(i.key===1)s+=text(92,y(8)+6,'♯',30);}else{s+=drawGlyph('gClef',27,y(2));if(i.key===-2)s+=drawGlyph('accidentalFlat',91,y(4))+drawGlyph('accidentalFlat',113,y(7));if(i.key===1)s+=drawGlyph('accidentalSharp',91,y(8));}}
   if(spacing.timeX!==null){const x=spacing.timeX;if(legacy)s+=text(x,y(6)+7,'4',20)+text(x,y(2)+7,'4',20);else s+=drawGlyph('timeSig4',x,y(6),ink,true)+drawGlyph('timeSig4',x,y(2),ink,true);}
   const items=events.map((e,k)=>({e,k})).filter(({e})=>e.beat>=row*rowBeats&&e.beat<(row+1)*rowBeats).map(({e,k})=>{const p=missing.has(k)||e.degree===null?null:UB.pitch(e.degree,c.instrument);return {e,k,p,d:p?L.position(p):(L.low+L.high)/2,x:spacing.xFor(e.beat-row*rowBeats)};});
   const coords=new Map();
   for(const a of items){const {e,k,p,d,x}=a,yy=y(d);s+='<rect class="active-note" data-event="'+k+'" x="'+(x-22)+'" y="'+(origin+24)+'" width="44" height="'+(options.editor?rowHeight-32:184)+'" rx="9" fill="#cbe9f6" opacity="0"/>';if(empty.has(k))continue;if(missing.has(k)){const top=y(L.high)-8,bottom=y(L.low)+8,mid=(top+bottom)/2; s+='<rect data-missing="'+k+'" x="'+(x-21)+'" y="'+top+'" width="42" height="'+(bottom-top)+'" rx="7" fill="#f8fafc" stroke="#728394" stroke-width="2" stroke-dasharray="5 4"/>'+text(x,mid+7,'?',23,'#46596b')+text(x,bottom+21,e.duration===.5?'½ beat':e.duration===1?'1 beat':'2 beats',13,'#46596b');continue;}if(!p){if(e.duration===2){s+='<rect x="'+(x-unit*.55)+'" y="'+(yy-unit*.25)+'" width="'+(unit*1.1)+'" height="'+(unit*.25)+'" fill="'+ink+'"/>';continue;}s+=legacy?'<path d="M'+(x-3)+' '+(yy-23)+' l9 12 -7 9 7 10 q-14 -5 -7 9 q-12 -7 -2 -13 l-8 -10 7 -8 z" fill="'+ink+'"/>':e.duration===2?drawGlyph('restHalf',x-unit*.55,yy,ink):drawGlyph('restQuarter',x,yy,ink,true);continue;}
    const c0=c.color?p.color:ink,rx=c.labels?(options.editor==='strip'?28:options.editor==='export'?21:options.editor?22:17):unit*1.18/2,ry=unit/2,up=d<(L.low+L.high)/2;
    const ledgerHalf=rx+unit*defs.legerLineExtension;
    for(let j=L.low-2;j>=d;j-=2)s+=line(x-ledgerHalf,y(j),x+ledgerHalf,y(j),unit*defs.legerLineThickness);
    for(let j=L.high+2;j<=d;j+=2)s+=line(x-ledgerHalf,y(j),x+ledgerHalf,y(j),unit*defs.legerLineThickness);
    if(e.duration===2){s+='<ellipse cx="'+x+'" cy="'+yy+'" rx="'+rx+'" ry="'+ry+'" fill="white" stroke="'+c0+'" stroke-width="3.3"/>';if(c.labels)s+=text(x,yy+(options.editor==='strip'?5.7:options.editor?4.5:3.6),p.solfege,options.editor==='strip'?17:options.editor==='export'?13:options.editor?14:10.5,ink);}else if(legacy||c.labels)s+='<ellipse cx="'+x+'" cy="'+yy+'" rx="'+(legacy&&!c.labels?11:rx)+'" ry="'+(legacy&&!c.labels?8:ry)+'" fill="'+c0+'" stroke="'+ink+'" stroke-width="1"/>';else s+=drawGlyph('noteheadBlack',x,yy,c0,true);
    if(c.labels&&e.duration!==2)s+=text(x,yy+(options.editor==='strip'?5.7:options.editor?4.5:3.6),p.solfege,options.editor==='strip'?17:options.editor==='export'?13:options.editor?14:10.5,contrast(c0));
    const stemX=dir=>x+(dir?1:-1)*(legacy?(c.labels?16:10):(rx-unit*defs.stemThickness/2));
    const stemY=dir=>yy+(legacy||c.labels?0:(dir?-1:1)*unit*.168);
    coords.set(k,{...a,yy,up,stemX,stemY});
   }
   for(const a of coords.values()){const {e,k,up,stemX,stemY,d}=a,sw=legacy?2:unit*defs.stemThickness;
    if(e.type==='pair'&&e.beat%1===0&&coords.has(k+1)){const z=coords.get(k+1),mid=(L.low+L.high)/2,dir=legacy?true:Math.abs(d-mid)>=Math.abs(z.d-mid)?d<mid:z.d<mid;let ax=stemX(dir),bx=z.stemX(dir),ay=stemY(dir),by=z.stemY(dir),h=3.15*unit,dy=legacy?0:Math.max(-(unit/2)/2,Math.min((unit/2)/2,(by-ay)*.35)),top0=dir?Math.min(ay,by-dy)-h:Math.max(ay,by-dy)+h,beamWidth=legacy?5:unit*defs.beamThickness,margin=beamWidth/2+10,top=(options.editor===true||options.editor==='strip')?Math.max(origin+margin-Math.min(0,dy),Math.min(origin+rowHeight-margin-Math.max(0,dy),top0)):options.editor?Math.max(origin+7,Math.min(origin+rowHeight-13,top0)):top0;
      s+=line(ax,ay,ax,top,sw)+line(bx,by,bx,top+dy,sw)+line(ax-sw/2,top,bx+sw/2,top+dy,beamWidth);
    }else if(e.type==='pair'&&e.beat%1!==0&&coords.has(k-1))continue;
    else{let dir=legacy?true:up,x=stemX(dir),yy=stemY(dir),end=yy+(dir?-1:1)*unit*3.1;s+=line(x,yy,x,end,sw);if(e.duration===.5)s+=drawGlyph(dir?'flag8thUp':'flag8thDown',x,end);}
   }
   for(const a of items)if(a.p||missing.has(a.k)){if(slots.has(a.k)){s+='<rect data-slot="'+a.k+'" x="'+(a.x-22)+'" y="'+(origin+24)+'" width="44" height="184" rx="6" fill="transparent" stroke="transparent" stroke-width="1.5"/>';}else if(!missing.has(a.k))s+='<rect data-audition="'+a.k+'" x="'+(a.x-17)+'" y="'+(origin+24)+'" width="34" height="184" fill="transparent" pointer-events="none"/>';}
  }
  return '<svg viewBox="0 0 '+width+' ' +rows*rowHeight+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(legacy?'Legacy-style':'Bravura')+' notation, '+total+(total===1?' measure':' measures')+'">'+s+'</svg>';
 }
 function bindAudition(container,events,callback){container.querySelectorAll('[data-audition]').forEach(el=>{const k=+el.dataset.audition,e=events[k];if(!e||e.degree===null)return;el.setAttribute('pointer-events','all');el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label','Hear note '+(k+1));el.classList.add('pitch-audition');el.onclick=()=>callback(e,k);el.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();el.onclick();}};});}
 return {fixture,layout,systemSpacing,render,bindAudition,glyphs,space,editorGeometry,stripGeometry};
})();
if(typeof module!=='undefined')module.exports=UBNotation;
