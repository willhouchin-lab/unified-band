/* Reuse the approved activity artwork inside the instruction strip, not the page header. */
(()=>{
 const brand=document.querySelector('header.student-nav .brand');
 const source=document.querySelector('#readArt,#rhythmArt,#playArt');
 const strip=document.querySelector('#game .ub-intro-instruction,#activity #instruction,.ub-intro-melody-work .ub-intro-instruction');
 if(!brand||!source||!strip)return;
 function sync(){
  const src=source.getAttribute('src');
  if(source.hidden||!src)return;
  let img=strip.querySelector(':scope > .ub-instruction-activity-logo');
  let copy=strip.querySelector(':scope > .ub-instruction-activity-copy');
  if(!img||!copy){
   // Activities can recreate their prompt on each question. Keep its original wording and formatting.
   const nodes=[...strip.childNodes].filter(n=>!(n.nodeType===1&&n.matches('.ub-instruction-icon,.ub-instruction-activity-logo,.ub-instruction-activity-copy')));
   if(!nodes.some(n=>n.textContent.trim()))return;
   img=document.createElement('img');img.className='ub-instruction-activity-logo';img.alt='';
   copy=document.createElement('span');copy.className='ub-instruction-activity-copy';
   const label=document.createElement('span');label.className='ub-instruction-activity-name';label.setAttribute('aria-hidden','true');
   const words=document.createElement('span');words.className='ub-instruction-activity-words';words.append(...nodes);
   copy.append(label,words);strip.append(img,copy);
  }
  if(img.getAttribute('src')!==src)img.src=src;
  const label=copy.querySelector('.ub-instruction-activity-name'),name=brand.textContent.trim();
  if(label.textContent!==name)label.textContent=name;
  strip.classList.add('ub-integrated-activity-art');
  document.body.classList.add('ub-activity-art-integrated');
 }
 // Finger Finder and Rhythm Lab replace their prompts when the mode or question changes.
 const observer=new MutationObserver(sync);
 observer.observe(strip,{childList:true});
 observer.observe(source,{attributes:true,attributeFilter:['src','hidden']});
 observer.observe(brand,{childList:true,characterData:true,subtree:true});
 const style=document.createElement('style');
 style.textContent=`
 body.ub-activity-art-integrated main>.ub-read-title,body.ub-activity-art-integrated main>.rhythm-title{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0;padding:0}
 body.ub-activity-art-integrated .ub-integrated-activity-art{display:flex!important;align-items:center;gap:14px;padding:6px 12px!important;min-width:0}
 body.ub-activity-art-integrated .ub-integrated-activity-art:before{content:none!important;display:none!important}
 body.ub-activity-art-integrated .ub-integrated-activity-art>.ub-instruction-icon{display:none!important}
 body.ub-activity-art-integrated .ub-integrated-activity-art>.ub-instruction-activity-logo{display:block;width:76px;height:76px;flex:0 0 76px;object-fit:contain;max-width:none;padding:0;border-radius:12px;background:#e1eaf6}
 body.ub-activity-art-integrated .ub-instruction-activity-copy{display:grid;gap:3px;min-width:0;flex:1;line-height:1.25;text-align:left}
 body.ub-activity-art-integrated .ub-instruction-activity-name{font-size:12px;letter-spacing:.075em;text-transform:uppercase;font-weight:800;color:#465c73}
 body.ub-activity-art-integrated .ub-instruction-activity-words{display:block;overflow-wrap:anywhere}
 @media(max-height:920px){body.ub-activity-art-integrated .ub-integrated-activity-art{gap:12px;padding:5px 10px!important}body.ub-activity-art-integrated .ub-integrated-activity-art>.ub-instruction-activity-logo{width:62px;height:62px;flex-basis:62px}}
 @media(max-width:760px),(max-height:650px){body.ub-activity-art-integrated .ub-integrated-activity-art>.ub-instruction-activity-logo{width:56px;height:56px;flex-basis:56px}body.ub-activity-art-integrated .ub-instruction-activity-name{font-size:11px}}
 `;
 document.head.append(style);sync();
})();