'use strict';
// Erzeugt eine einzelne lokale HTML-Datei. Keine Referenzantworten einbetten.
const fs=require('node:fs'),path=require('node:path');
const fragen=require('../tools/ab.json').aufgaben.map(({nr,art,text,abnahme})=>({nr,art,text,abnahme}));
const regeln=require('./rezepte.json').regeln;
const scripts=['../pruef.js','../schleuse.js','pruefen.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
const daten=JSON.stringify({fragen,regeln}).replace(/</g,'\\u003c');
const seite=`<!doctype html><html lang="de"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>FLINK-BOT · Antwort prüfen</title>
<style>
*{box-sizing:border-box}body{font:17px/1.5 system-ui;color:#162d37;background:#edf3f2;margin:0}
main{max-width:680px;margin:auto;padding:28px 18px}header{font-weight:750;color:#12695c;letter-spacing:.08em;font-size:13px}
h1{font-size:30px;margin:6px 0 22px;letter-spacing:-1px}label{font-weight:650}
select,textarea,button{font:inherit;border:1px solid #93aca9;border-radius:12px;padding:12px;background:white;color:inherit}
select,textarea{width:100%;margin:6px 0 10px}textarea{resize:vertical;min-height:145px}button{cursor:pointer;margin:0 6px 8px 0}
#test{background:#075e54;color:#fff;border-color:#075e54;font-weight:650}#frage{margin:4px 0 20px;font-size:16px}
output{display:block;background:white;padding:16px;border-radius:12px;white-space:pre-wrap;margin:10px 0}small{display:block;color:#445d63}
</style><main><header>FLINK-BOT · LOKAL</header><h1>Antwort prüfen</h1>
<label for="art">Vergleichsaufgabe</label><select id="art"></select><p id="frage"></p>
<label for="text">Antwort</label><textarea id="text" maxlength="12000" autocomplete="off" spellcheck="false" placeholder="Nur neutrale Testdaten einfügen"></textarea>
<button id="test">Prüfen</button><button id="leer">Leeren</button>
<output id="result" aria-live="polite">Noch keine Prüfung.</output>
<small>Die Prüfung läuft in dieser Datei. Sie sendet und speichert keine Antworten. Form und einzelne inhaltliche Regeln werden geprüft. Die Endkontrolle bleibt bei dir.</small></main>
${scripts.map(s=>'<script>'+s+'</script>').join('\n')}
<script>
const daten=${daten};
const el=id=>document.getElementById(id);
daten.fragen.forEach((f,i)=>el('art').add(new Option(f.nr+' · '+f.art,i)));
function reset(){
 el('frage').textContent=daten.fragen[Number(el('art').value)].text;
 el('text').value='';el('result').textContent='Noch keine Prüfung.';
}
el('art').onchange=el('leer').onclick=reset;
el('text').oninput=()=>{el('result').textContent='Noch keine Prüfung.'};
el('test').onclick=()=>{
 const i=Number(el('art').value), a=daten.fragen[i], t=el('text').value;
 if(FBSchleuse.schwaerzen(t).n){el('result').textContent='Mögliche private Angaben. Bitte entfernen.';return;}
 const r=FBZweit.pruefe(a,daten.regeln.find(x=>x.nr===a.nr),t);
 el('result').textContent=typeof r.form!=='boolean'?'Keine auswertbare Antwort.':
 'Form: '+(r.form?'erfüllt':'prüfen')+'\\nZusatzregeln: '+(r.zusatz?'erfüllt':'manuell prüfen');
};
reset();
</script></html>`;
process.stdout.write(seite);
