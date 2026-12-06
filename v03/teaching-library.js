/* Teacher-created resources only. No student records, remote services, or arbitrary URLs. */
const UBTeachingLibrary=(()=>{
 const S=UBStudent,L=UBLessons,I=UBImport,key='ub-teaching-library-v1',limit=200,maxBytes=1800000;
 const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
 function storage(){try{return window.localStorage;}catch{return null;}}
 function canonical(kind,payload){if(kind==='music'){const song=I.unpack(payload?.music);if(!song)throw Error('Invalid adapted melody');const p=S.normalize(payload.p),part=I.sections(song).some(s=>s.id===payload.part)?payload.part:'all';return {kind,title:song.title,payload:{music:I.pack(song),p,part}};}if(kind!=='lesson')throw Error('Invalid resource type');const l=L.unpack(payload?.lesson);if(!l)throw Error('Invalid lesson');return {kind,title:l.title,payload:{lesson:L.pack(l)}};}
 function item(raw){if(!raw||typeof raw.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(raw.id)||!Number.isInteger(raw.updated)||raw.updated<0)throw Error('Invalid resource record');return {...canonical(raw.kind,raw.payload),id:raw.id,folder:clean(raw.folder,60),updated:raw.updated};}
 function decode(raw){if(typeof raw!=='string'||raw.length>maxBytes)throw Error('Library backup exceeds the supported size');let x;try{x=JSON.parse(raw);}catch{throw Error('Invalid library JSON');}if(x?.version!==1||!Array.isArray(x.items)||x.items.length>limit)throw Error('Invalid or oversized Unified Band library');const items=x.items.map(item);if(new Set(items.map(v=>v.id)).size!==items.length)throw Error('Duplicate resource IDs');return items;}
 function encode(items){if(!Array.isArray(items)||items.length>limit)throw Error('Library limit is '+limit+' resources');const raw=JSON.stringify({version:1,items:items.map(item)});if(raw.length>maxBytes)throw Error('Library is full. Export a backup and remove unused resources.');return raw;}
 function read(store=storage()){if(!store)throw Error('Browser storage is unavailable');const raw=store.getItem(key);return raw===null?[]:decode(raw);}
 function write(items,store=storage()){if(!store)throw Error('Browser storage is unavailable');store.setItem(key,encode(items));return items;}
 function id(items){let i=0;const base=Date.now().toString(36);while(items.some(x=>x.id===base+'-'+i))i++;return base+'-'+i;}
 function find(id,store=storage()){return read(store).find(x=>x.id===id)||null;}
 function save(kind,payload,resourceId=null,folder=undefined,store=storage()){const items=read(store),i=resourceId?items.findIndex(x=>x.id===resourceId):-1;if(resourceId&&i<0)throw Error('This resource is no longer in the library. Save a copy instead.');const v=canonical(kind,payload);if(i>=0&&items[i].kind!==kind)throw Error('Resource type cannot change');const record={...v,id:i>=0?items[i].id:id(items),folder:folder===undefined?(i>=0?items[i].folder:''):clean(folder,60),updated:Date.now()};if(i>=0)items[i]=record;else items.push(record);write(items,store);return record;}
 function rename(resourceId,title,folder,store=storage()){const x=find(resourceId,store);if(!x)throw Error('Resource not found');title=clean(title,70);if(!title)throw Error('Enter a resource title');const payload=x.kind==='music'?{...x.payload,music:I.pack({...I.unpack(x.payload.music),title})}:{lesson:L.pack({...L.unpack(x.payload.lesson),title})};return save(x.kind,payload,x.id,folder,store);}
 function duplicate(resourceId,store=storage()){const x=find(resourceId,store);if(!x)throw Error('Resource not found');const title=x.title.slice(0,63)+' (copy)',payload=x.kind==='music'?{...x.payload,music:I.pack({...I.unpack(x.payload.music),title})}:{lesson:L.pack({...L.unpack(x.payload.lesson),title})};return save(x.kind,payload,null,x.folder,store);}
 function remove(resourceId,store=storage()){const items=read(store);if(!items.some(x=>x.id===resourceId))throw Error('Resource not found');return write(items.filter(x=>x.id!==resourceId),store);}
 function merge(raw,store=storage()){const incoming=decode(raw),items=read(store);let added=0,skipped=0;for(const x of incoming){if(items.some(y=>y.kind===x.kind&&y.folder===x.folder&&JSON.stringify(y.payload)===JSON.stringify(x.payload))){skipped++;continue;}items.push({...x,id:items.some(y=>y.id===x.id)?id(items):x.id});added++;}write(items,store);return {added,skipped};}
 // Import assignment snapshots atomically, deduplicating by content even across collections.
 function recoverAssigned(configs,store=storage()){
  if(!Array.isArray(configs)||configs.length>limit)throw Error('Invalid recovery response');
  const items=read(store);let added=0,skipped=0,invalid=0;
  for(const config of configs){
   let resource;try{resource=canonical('lesson',{lesson:config});}catch{invalid++;continue;}
   if(items.some(x=>x.kind==='lesson'&&x.payload.lesson===resource.payload.lesson)){skipped++;continue;}
   items.push({...resource,id:id(items),folder:'Recovered lessons',updated:Date.now()});added++;
  }
  if(added)write(items,store);return {added,skipped,invalid};
 }
 function category(x){return x.kind==='music'?'Music':L.unpack(x.payload.lesson).steps.length===1?'Activities':'Lessons';}
 function editor(x){return (x.kind==='music'?'music-designer.html':'teacher-studio.html')+'?library='+encodeURIComponent(x.id);}
 function share(x,adventure=false){if(x.kind==='lesson')return 'lessons.html'+L.hash(L.unpack(x.payload.lesson));const song=I.unpack(x.payload.music),p=x.payload.p;return I.link(adventure?'space-adventure.html':'song-library.html',p,song,x.payload.part,p.tempo);}
 return {limit,maxBytes,storage,read,write,encode,decode,find,save,rename,duplicate,remove,merge,recoverAssigned,category,editor,share};
})();if(typeof module!=='undefined')module.exports=UBTeachingLibrary;