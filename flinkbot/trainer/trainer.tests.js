'use strict';
// node flinkbot/trainer/trainer.tests.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const scripts=Array.from(html.matchAll(/<script id="\w+">([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts.length,2);
let raw=null;
function boot(){
  const nodes={},events={};
  let timer;
  const c=vm.createContext({
    localStorage:{getItem:()=>raw,setItem:(k,v)=>{raw=v}},location:{hash:''},confirm:()=>true,
    document:{body:{classList:{toggle(){}}},hidden:false,addEventListener:(k,fn)=>events[k]=fn,createElement:()=>({style:{},append(){}}),
      getElementById(id){assert.ok(html.includes('id="'+id+'"'));return nodes[id]||={setAttribute(){},add(){},value:'Alle',replaceChildren(){}}}},
    Option:function(){},addEventListener:(k,fn)=>events[k]=fn,setTimeout:fn=>{timer=fn;return 1},clearTimeout:()=>timer=null
  });
  const run=s=>vm.runInContext(s,c);
  run(scripts.join('\n'));
  return {run,nodes,events,advance(){const f=timer;timer=null;if(f)f()}};
}
let b=boot();
assert.equal(b.run('new Set(basis.all.map(x=>x.key)).size'),150);
b.nodes.go.onclick();assert.equal(JSON.parse(raw).phase,'test');
b.nodes.halt.onclick();const saved=raw;b.advance();assert.equal(raw,saved);
b=boot();assert.equal(b.run('s.stopp'),true);
b.nodes.go.onclick();assert.equal(b.run('s.index'),0);
b.nodes.einzeln.onclick();assert.equal(b.run('s.index'),1);
b.nodes.undo.onclick();assert.equal(b.run('s.index'),0);
b.nodes.go.onclick();b.run('document.hidden=true');b.events.visibilitychange();b.advance();
assert.equal(b.run('s.index'),0);
b=boot();b.nodes.go.onclick();
for(let i=0;i<15;i++)b.advance();
const d=JSON.parse(b.run('report()'));
assert.equal(d.ergebnisse.length,6);
assert.equal(d.ergebnisse.reduce((n,x)=>n+x.bestanden,0),34);
assert.equal(d.rest.length,141);
for(const e of d.ergebnisse){assert.ok(e.ok);vm.runInNewContext(e.quelle,{console:{log(){}}},{timeout:1000})}
assert.equal(boot().run('s.index'),6);
raw='{}';assert.equal(boot().run('locked'),true);
raw=null;b=boot();raw='{}';b.nodes.go.onclick();assert.equal(b.run('locked'),true);
console.log('Trainer OK: 150 Planpunkte, 6 Exporte, 34 Fälle, Wechsel, STOPP, Fortsetzung, Konflikt und Rücknahme.');
