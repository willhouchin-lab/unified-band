/* Run node v03/rhythm.test.js */
function verify(R){let n=0;const ok=(x,m)=>{if(!x)throw Error(m);n++;};
for(const l of [1,2])for(const p of R.pool(l)){
 const es=R.events(p),on=R.onsets(p);ok(es.reduce((a,e)=>a+e.duration,0)===4,'four beats');
 let b=0;for(const e of es){ok(e.beat===b,'continuous timeline');b+=e.duration;}
 ok(R.assess(p,on).correct,'exact taps');ok(R.assess(p,on.map(b=>b+.19)).correct,'within tolerance');
 ok(!R.assess(p,on.map(b=>b+.24)).correct,'late taps');
 ok(!R.assess(p,on.slice(1)).correct,'missing tap');ok(!R.assess(p,[...on,on[0]]).correct,'duplicate tap');
 if(p.includes('rest'))ok(!R.assess(p,[...on,p.indexOf('rest')]).correct,'tap on rest');
 const plan=R.echoPlan(p);ok(plan.example.every((b,i)=>b===on[i]+4)&&plan.responseStart===12&&plan.responseEnd===16,'echo timing');
}
for(const l of [1,2]){let prev='';for(let i=0;i<500;i++){let q=R.question(l,prev);ok(q.choices.length===3&&new Set(q.choices.map(R.signature)).size===3,'distinct choices');ok(q.choices.some(p=>R.signature(p)===R.signature(q.pattern)),'correct option');ok(R.signature(q.pattern)!==prev,'no immediate repeat');prev=R.signature(q.pattern);}}
ok(R.valid(['rest','rest','rest','rest']),'builder allows silent bar');ok(R.onsets(['rest','rest','rest','rest']).length===0,'silent bar');return n;}
if(typeof module!=='undefined'&&typeof require==='function'&&require.main===module)console.log(verify(require('./rhythm.js'))+' rhythm assertions passed');
