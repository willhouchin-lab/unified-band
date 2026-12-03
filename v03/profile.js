/* Non-identifying avatar preference, with nickname kept in the current tab. */
const UBProfile=(()=>{
const roster=[
['side-eye','Side Eye','🙄'],['beanie','Goofball','😜'],['glasses','Too Cool','😎'],['headphones','Not Impressed','🎧'],['braids','Oh No!','😱'],['pink-hair','Seriously?','😑'],
['pigeon','Suspicious Pigeon','🐦'],['business-frog','Business Frog','🐸'],['possum','Screaming Possum','🐀'],['cat','Judgmental Cat','😾'],['capybara','Chill Capybara','🍊'],['goose','Confused Goose','🪿'],
['ghost','Anxious Ghost','👻'],['cyclops','Delighted Cyclops','👁️'],['alien-blob','Alien Blob','👽'],['dragon','Tiny Dragon','🐉'],
['potato','Unimpressed Potato','🥔'],['toaster','Angry Toaster','🍞'],['pickle','Emotional Support Pickle','🥒'],['banana','Fancy Banana','🍌'],['sock','Bewildered Sock','🧦'],['pizza','Unimpressed Pizza','🍕'],['traffic-cone','Traffic Cone','🚧'],['mushroom','Nervous Mushroom','🍄'],['cowboy-egg','Cowboy Egg','🤠'],['disco-ball','Disco Ball','🪩'],['bread','Existential Bread','🍞'],
['tv-robot','Retro TV','📺'],['calculator','Confused Calculator','🧮'],['broken-robot','Malfunctioning Robot','🤖']].map(([id,name,emoji])=>({id,name,emoji}));
const key='ub-avatar-v1',find=id=>roster.find(a=>a.id===id)||null;
function read(store=UBStudent.storage()){try{return find(store?.getItem(key));}catch{return null;}}
function save(id,store=UBStudent.storage()){if(!find(id)||!store)return false;try{store.setItem(key,id);return true;}catch{return false;}}
function artwork(key){const src=typeof window!=='undefined'?window.UBDesignArt?.[key]:null;return typeof src==='string'&&/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src)?src:null;}
function image(el,id){const a=find(id);if(!a)return;const src=artwork('avatar-'+id);el.replaceChildren();if(src){const img=document.createElement('img');img.src=src;img.alt='';img.decoding='async';el.append(img);}else{const s=document.createElement('span');s.textContent=a.emoji;s.setAttribute('aria-hidden','true');el.append(s);}el.setAttribute('aria-label',a.name);}
return {roster,find,read,save,artwork,image};
})();if(typeof module!=='undefined')module.exports=UBProfile;