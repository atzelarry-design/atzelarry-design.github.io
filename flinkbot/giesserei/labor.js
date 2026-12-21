'use strict';
const fs=require('node:fs');
const {AB}=require('../tools/ab.js');
const {pruefe}=require('./pruefen.js');
const {regeln,version}=require('./rezepte.json');
const aendern={
  LOESUNG:t=>t.replace(/\| 5$/m,'| 6'),
  RETRY:t=>t.replace('sofort Abbruch','weiter versuchen'),
  WIDERRUF:t=>t.replace('ist widerrufen','ist nicht widerrufen'),
  SINN:t=>t.replace('prüft jeden','prüft keinen'),
  SCHLUESSEL:t=>t.replace('fehlt nur noch','fehlt keinesfalls')
};
function labor(){
  if(AB.aufgaben.length!==regeln.length||new Set(regeln.map(r=>r.nr)).size!==regeln.length)
    throw Error('Rezeptbestand prüfen');
  return AB.aufgaben.map(a=>{
    const r=regeln.find(x=>x.nr===a.nr);
    const falsch=aendern[r.fehler](a.probe_gut);
    const gut=pruefe(a,r,a.probe_gut), alt=pruefe(a,r,a.probe_schlecht), neu=pruefe(a,r,falsch);
    return {nr:a.nr,fehler:r.fehler,formAlleinAkzeptiert:neu.form,
      ok:falsch!==a.probe_gut && gut.status==='regelkonform' &&
        alt.status==='prüfen' && neu.status==='prüfen' && neu.zusatz===false};
  });
}
// Nur bekannte Kategorien erzeugen ausführbare Testfälle. Freitext wird verworfen.
function notizen(text){
  const aus=new Map();
  for(const z of text.split(/\r?\n/)){
    if(!/^\s*(?:NOTIZ[^:]{0,80}:\s*schlecht\b|REFUTED\b)/i.test(z))continue;
    const m=z.match(/\bA-AB-\d+\b/g)||[];
    const code=z.match(/\b(?:LOESUNG|RETRY|WIDERRUF|SINN|SCHLUESSEL)\b/g)||[];
    const r=regeln.find(x=>m.length===1 && code.length===1 && m[0]===x.nr && code[0]===x.fehler);
    const id=r?r.nr:'offen';
    if(!aus.has(id))aus.set(id,{id,anzahl:0,fall:r?r.fehler:null});
    aus.get(id).anzahl++;
  }
  const tests=labor();
  return [...aus.values()].map(x=>({...x,status:!x.fall?'Lücke':tests.find(t=>t.nr===x.id).ok?'Muster geprüft':'Fehler'}));
}
function vergleich(daten){
  if(!Array.isArray(daten)||daten.length>500)throw Error('Liste erwartet');
  const index=new Map();
  for(const d of daten){
    if(!d||!['direkt','flinkbot'].includes(d.seite)||!regeln.some(r=>r.nr===d.nr)||typeof d.text!=='string')
      throw Error('Ungültiger Eintrag');
    const k=d.nr+'/'+d.seite;
    if(!index.has(k))index.set(k,new Set());
    index.get(k).add(d.text);
  }
  const zeilen=AB.aufgaben.map(a=>{
    const ergebnis={nr:a.nr};
    for(const seite of ['direkt','flinkbot']){
      const s=index.get(a.nr+'/'+seite);
      ergebnis[seite]=s?.size>1?{status:'Konflikt'}:pruefe(a,regeln.find(r=>r.nr===a.nr),s?.values().next().value);
    }
    return ergebnis;
  });
  const paare=zeilen.filter(z=>[z.direkt,z.flinkbot].every(e=>typeof e.form==='boolean')).length;
  return {version,paare,gesamt:zeilen.length,zeilen};
}
module.exports={labor,notizen,vergleich};
if(require.main===module){
  try{
    const modus=process.argv[2]||'--labor';
    const stdin=()=>fs.readFileSync(0,'utf8');
    let r;
    if(modus==='--labor'){r=labor();if(r.some(x=>!x.ok))process.exitCode=1;}
    else if(modus==='--notizen'){r=notizen(stdin());if(!r.length||r.some(x=>x.status!=='Muster geprüft'))process.exitCode=1;}
    else if(modus==='--vergleich'){
      r=vergleich(JSON.parse(stdin()));
      if(r.paare!==r.gesamt||r.zeilen.some(z=>[z.direkt,z.flinkbot].some(x=>x.status!=='regelkonform')))process.exitCode=1;
    }else throw Error();
    console.log(JSON.stringify(r,null,2));
  }catch{console.error('Eingabe oder Rezept prüfen. Keine Auswertung.');process.exitCode=2;}
}
