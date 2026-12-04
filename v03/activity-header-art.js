/* Compact-header art mirrors the approved artwork already selected by each activity. */
(()=>{const header=document.querySelector('header.student-nav'),brand=header?.querySelector('.brand'),source=document.querySelector('#readArt,#rhythmArt,#playArt,#listenArt,#adventureArt,#makerArt');if(!header||!brand||!source)return;
const img=document.createElement('img');img.className='ub-compact-activity-art';img.alt='';img.hidden=true;brand.before(img);
function sync(){const src=source.getAttribute('src');img.hidden=source.hidden||!src;if(src&&img.getAttribute('src')!==src)img.src=src;}
new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:['src','hidden']});sync();
const style=document.createElement('style');style.textContent='.ub-compact-activity-art{display:none}body.ub-compact header.student-nav .ub-compact-activity-art:not([hidden]){display:block;width:36px;height:36px;flex:0 0 36px;object-fit:contain;border-radius:8px;background:#f0f4fa;padding:2px}body.ub-compact header.student-nav .ub-compact-activity-art[hidden]{display:none!important}';document.head.append(style);
})();