#!/usr/bin/env node
// FLINK-BOT | Lokale Arbeitshilfe. Nur aus einer vertrauenswürdigen Projektkopie starten.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const P = require('../pruef.js');
const S = require('../schleuse.js');
const T = require('./pruef.js');
const basis = path.resolve(__dirname, '..');
const erlaubt = new Set(['giesserei.tests.js','arbeit.tests.js','pruef.tests.js','ab.tests.js','kompetenzen.tests.js',
  'werkbank.tests.js','lader.tests.js','schleuse.tests.js','mutanten.js']);

function einmal(test) {
  const cache = new Map();
  let anfragen = 0;
  return {
    test(name) {
      if (!erlaubt.has(name)) return null;
      anfragen++;
      if (!cache.has(name)) cache.set(name, test(name));
      return cache.get(name);
    },
    bilanz() { return {anfragen, programme:cache.size, wiederverwendet:anfragen-cache.size,
      tests:Object.fromEntries(cache)}; }
  };
}

function pruefen(regeln, welt) {
  const teile = P.teile(regeln);
  if (!teile.length || teile.length > P.MAX)
    return {ok:false, gruende:['Regelzahl außerhalb des Prüflimits']};
  return P.alle(teile, welt);
}

function planStand(plan, welt) {
  const offen = [], abweichend = [];
  let ohneRegel = 0, geprueft = 0;
  for (const e of plan.etappen) for (const s of e.schritte) {
    if (!s.p) { ohneRegel++; continue; }
    geprueft++;
    const r = pruefen(s.p, welt);
    const id = e.id + '/' + s.id;
    if (!r.ok) offen.push({id, punkt:s.name, grund:r.gruende});
    if (s.b && s.b !== r.kurz) abweichend.push(id);
  }
  return {geprueft, bestanden:geprueft-offen.length, ohneRegel, offen, abweichend};
}

// Enger Auftrag: normierter Rückruf aus einem einzigen Platzhalter.
// Kein freier KI-Text und keine Rückübersetzung persönlicher Daten.
function rueckruf(quelle, antwort) {
  if (typeof quelle !== 'string' || quelle.length > 200 ||
      !/^\[PERSON_[1-9]\d{0,5}\] bittet um (?:Rückruf|Rueckruf)\.$/u.test(quelle))
    return {status:'manuell'};
  const person = quelle.split(' ')[0];
  const text = 'Bitte rufen Sie ' + person + ' zurück.';
  if (antwort === undefined) return {status:'entwurf',text};
  if (typeof antwort !== 'string' || antwort.length > 300 || S.schwaerzen(antwort).n)
    return {status:'gesperrt'};
  const form = pruefen('zeilen=1; genau "'+person+'"; zahlen aus quelle; links aus quelle',
    {text:antwort, quelle});
  const passt = form.ok && [text,text.replace('zurück','zurueck')].includes(antwort);
  return {status:passt?'passt':'manuell'};
}

function stapel(liste) {
  if (!Array.isArray(liste) || liste.length > 500) throw Error('Liste mit höchstens 500 Einträgen erwartet');
  const ids = new Set();
  for (const a of liste) {
    if (!a || typeof a.id !== 'string' || !/^[A-Za-z0-9_-]{1,48}$/.test(a.id) || ids.has(a.id))
      throw Error('Ungültige oder doppelte ID');
    ids.add(a.id);
  }
  return liste.map(a => ({id:a.id,...(a.art === 'Rueckruf' && a.stopp === false &&
    Object.keys(a).every(k=>['id','art','stopp','quelle','antwort'].includes(k))
    ? rueckruf(a.quelle,a.antwort) : {status:'gesperrt'})}));
}

function bericht() {
  const welt = T.welt(), lauf = einmal(welt.test);
  welt.test = lauf.test;
  const plan = planStand(JSON.parse(fs.readFileSync(path.join(T.ROOT,'plan.json'),'utf8')),welt);
  const arbeit = welt.test("arbeit.tests.js");
  const giesserei = welt.test("giesserei.tests.js");
  const wissen = [];
  const dir = path.join(basis,'pruef');
  for (const datei of fs.readdirSync(dir).filter(x=>x.endsWith('.txt')).sort()) {
    fs.readFileSync(path.join(dir,datei),'utf8').split(/\r?\n/).forEach((z,i)=>{
      if (!z.trim() || /^\s*#/.test(z)) return;
      const pos = z.lastIndexOf(' | ');
      const r = pruefen(pos<0?z:z.slice(pos+3),welt);
      wissen.push({ort:datei+':'+(i+1),ok:r.ok,grund:r.gruende});
    });
  }
  return {plan,arbeit,giesserei,wissen:{gesamt:wissen.length,offen:wissen.filter(x=>!x.ok)},...lauf.bilanz()};
}

module.exports = {einmal,pruefen,planStand,rueckruf,stapel,bericht};
if (require.main === module) {
  try {
    const modus = process.argv[2] || '--stand';
    if (modus === '--stapel') {
      const liste = stapel(JSON.parse(fs.readFileSync(0,'utf8')));
      console.log(JSON.stringify(liste,null,2));
      if (liste.some(x=>['manuell','gesperrt'].includes(x.status))) process.exitCode = 1;
    } else if (['--stand','--json'].includes(modus)) {
      const b = bericht(), p = b.plan, w = b.wissen;
      if (modus === '--json') console.log(JSON.stringify(b,null,2));
      else {
        console.log('Lokaler Prüfstand | keine Live-Abnahme | Post-Simulation '+(b.arbeit === true?'OK':'offen oder fehlerhaft'));
        console.log('Gießerei '+(b.giesserei===true?'OK':'offen oder fehlerhaft'));
        console.log('Plan '+p.bestanden+'/'+p.geprueft+' | ohne Prüfregel '+p.ohneRegel+
          ' | Wissen '+(w.gesamt-w.offen.length)+'/'+w.gesamt);
        console.log('Testaufrufe '+b.anfragen+' | Programme '+b.programme+' | wiederverwendet '+b.wiederverwendet);
        for (const x of w.offen) console.log(x.ort,x.grund.join(' / '));
        for (const x of p.offen) console.log(x.id,x.punkt,x.grund.join(' / '));
        if (p.abweichend.length) console.log('Abweichende gespeicherte Belege:',p.abweichend.join(', '));
        if (p.offen.length) console.log('Erster offener Prüfpunkt:',p.offen[0].id);
      }
      if (b.giesserei !== true || b.arbeit !== true || !p.geprueft || !w.gesamt || w.offen.length || p.offen.length || p.abweichend.length) process.exitCode=1;
    } else throw Error('Modus');
  } catch { console.error('Eingabe oder Projektdateien prüfen. Modi: --stand, --json, --stapel'); process.exitCode=2; }
}
