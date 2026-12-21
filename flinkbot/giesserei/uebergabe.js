'use strict';
// Speichert nur technische Kennungen. Kein Auftrag, keine Freigabe und kein Wiederanlauf.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {bericht}=require('../tools/arbeit.js');
const {labor}=require('./labor.js');
const dateien=['../../plan.json','../stand.json','../tools/ab.json','../pruef.js','../schleuse.js',
  '../index.html','../tools/arbeit.js','rezepte.json','pruefen.js','labor.js','browser.js','pruefer.html',
  '../tests/giesserei.tests.js','../werkbank/freigabe.json','uebergabe.js'];
function stand(b){
  const checks=Object.fromEntries(dateien.map(f=>[f,crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(__dirname,f))).digest('hex')]));
  const offen=[...b.plan.offen.map(x=>x.id),...b.wissen.offen.map(x=>x.ort),
    ...b.plan.abweichend.map(x=>'Beleg/'+x),...labor().filter(x=>!x.ok).map(x=>x.nr),
    ...Object.entries(b.tests).filter(([,v])=>v!==true).map(([k])=>k)];
  return {version:1,checks,offen:[...new Set(offen)].sort(),ohneRegel:b.plan.ohneRegel};
}
function delta(alt,neu){
  if(alt?.version!==1||!alt.checks||!Array.isArray(alt.offen)||
    !alt.offen.every(x=>typeof x==='string'&&/^[\w.\-/:]{1,100}$/.test(x))||
    Object.keys(neu.checks).some(k=>!Object.hasOwn(alt.checks,k)||!/^[a-f0-9]{64}$/.test(alt.checks[k])))
    throw Error('Unvollständige Übergabe');
  return {geaendert:Object.keys(neu.checks).filter(k=>alt.checks[k]!==neu.checks[k]),
    neuOffen:neu.offen.filter(k=>!alt.offen.includes(k)),
    nichtMehrGemeldet:alt.offen.filter(k=>!neu.offen.includes(k)),stand:neu};
}
module.exports={delta,stand};
if(require.main===module){
  try{
    const vorher=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
    const jetzt=stand(bericht());
    console.log(JSON.stringify(process.argv[2]?delta(vorher?.stand ?? vorher,jetzt):jetzt,null,2));
    if(jetzt.offen.length)process.exitCode=1;
  }catch{console.error('Ungültiger Stand oder fehlende Datei. Keine Übernahme.');process.exitCode=2;}
}
