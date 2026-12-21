'use strict';
// Nur den geprüften, versionierten Projektstand im Labor starten. Keine Benutzerdateien laden.
// Der Prüfer kennt eigene Erwartungen und ruft die Funktion aus dem wirklichen Export auf.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const core=html.match(/<script id="kern">([\s\S]*?)<\/script>/)[1];
const c=vm.createContext({});
const run=code=>vm.runInContext(code,c,{timeout:1500});
run(core);
const cases={
 REV02:['prozent',[
  ['Wie viel Prozent sind 3 von 16? | 18,75 %',true],
  ['Wie viel Prozent sind 3 von 16? | 18,76 %',false],
  ['Wie viel Prozent sind 0 von 5? | 0 %',true],
  ['Wie viel Prozent sind 7 von 0? | 0 %',null],
  ['Wie viel Prozent sind 2 von 1? | 200 %',true]]],
 V12:['csv',[
  [[['Straße','Köln;Bonn']],'"Straße";"Köln;Bonn"'],
  [[['a"b']],'"a""b"'],[[['@SUM']],'"\'@SUM"']]],
 K3:['budget',[
  [{stopp:false,cent:0,limit:1,genutzt:0,status:200},'Frei'],
  [{stopp:false,cent:0,limit:1,genutzt:1,status:200},'Halt'],
  [{stopp:false,cent:0,limit:1,genutzt:0,status:429},'Halt'],
  [{stopp:true,cent:0,limit:1,genutzt:0,status:200},'Halt']]],
 A9:['doppelt',[
  [[['a','1'],['b','2'],['a','1']],[['a','1'],['b','2']]],
  [[['k','alt'],['k','neu']],null],[[['a',' ']],null]]],
 K4:['kuerzen',[[['ABC',1],'…'],[['StopP hier',4],null],[['kein Kürzen',30],'kein Kürzen']]],
 REV03:['paar',[[[[false,false],[false,true]],'Vorteil'],[[[true,true],[false,true]],'behalten'],[[[false],[false]],'gleich'],[[[],[true]],'offen']]]
};
const faults={REV02:['*10000','*9999'],V12:["join(';')","join(',')"],K3:['genutzt<limit','genutzt<=limit'],A9:['return [...m]','return []'],K4:['max-1','max'],REV03:["'Vorteil'","'gleich'"]};
function inspect(id,code) {
 const [fn,tests]=cases[id];
 // Keine Behauptung oder Selbsttest-Ausgabe des Kandidaten als Prüfergebnis benutzen.
 const context=vm.createContext({console:{log(){}}});
 const body=code.split('\nconst tests=')[0];
 vm.runInContext(body,context,{timeout:500});
 return tests.every(([arg,expected])=>{
   const result=vm.runInContext(fn+'('+JSON.stringify(arg)+')',context,{timeout:500});
   return JSON.stringify(result)===JSON.stringify(expected);
 });
}
let count=0;
for(const id of Object.keys(cases)){
 const code=run('werkzeug(rezepte.find(r=>r.id==='+JSON.stringify(id)+'))');
 assert.equal(code,run('REFERENZ.'+id));
 vm.runInNewContext(code,{console:{log(){}}},{timeout:500});
 assert.ok(inspect(id,code),id);
 count+=cases[id][1].length;
 const broken=code.replace(...faults[id]);
 assert.notEqual(code,broken);
 assert.equal(inspect(id,broken),false,id);
}
run('const orig=werkzeug;werkzeug=r=>orig(r).replace("*10000","*9999")');
const result=run('const a=schritt(start());schritt(a)');
assert.equal(result.liste[0].ok,false);
assert.equal(result.liste[0].bestanden,0);
assert.equal(result.liste[0].code,null);
assert.equal(run('schritt({...a,paket:{...a.paket,code:"anders"}}).stopp'),true);
console.log(count+' separate expectations, 6 real mutations, broken generator and swapped packet rejected');
