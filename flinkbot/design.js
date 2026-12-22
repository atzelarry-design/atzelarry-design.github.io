/* DIESE DATEI GEHÖRT DEM DESIGN (Gemini darf sie ändern). Anleitung: GEMINI-DESIGN.md.
   Oberfläche nach Geminis Entwurf vom 22.12.2026: Blatt hinter „+“, Steuerung hinter dem Zahnrad, Modus-Schild über der Eingabe.
   Jeder Knopf ist mit etwas verbunden, das es in FLINK-BOT wirklich gibt. Was der Entwurf zeigte, es aber nicht gibt
   (PDF-Export, ACE-Playbook, feste Projektliste), ist bewusst weggelassen. Schleuse und Wächter sind keine Schalter: Schutz bleibt an. */
var DS = { modus: null, trainer: 1 };
var DS_MODI = {
  tief: { name: "Deep Research", vor: "/tief " },
  bau: { name: "Nachbauen", vor: "/bau " },
  haus: { name: "Drive-Gehirn", vor: "/haus " }
};
function dsZu(){ ["d_schleier", "d_blatt", "d_steuer"].forEach(function(i){ var e = $(i); if(e) e.classList.remove("offen"); }); }
function dsAuf(id){ dsZu(); if(typeof seite === "function") seite(false); $("d_schleier").classList.add("offen"); $(id).classList.add("offen"); }
function plusBlatt(auf){ if(auf){ dsBlattZeige(); dsAuf("d_blatt"); } else dsZu(); }
function steuerung(auf){ if(auf){ dsSteuerZeige(); dsAuf("d_steuer"); } else dsZu(); }

function dsModus(k){
  DS.modus = DS_MODI[k] ? k : null;
  var z = $("d_moduszeile"); if(z){ z.classList.toggle("offen", !!DS.modus); $("d_modustext").textContent = DS.modus ? DS_MODI[DS.modus].name : ""; }
  dsZu(); if(DS.modus) $("feld").focus();
}
/* Der gewählte Modus setzt den passenden Befehl vor den Text. Eigene Befehle (mit /) bleiben unverändert. */
function dsVorsatz(text, modus){ var m = DS_MODI[modus]; text = String(text || ""); return (m && text.trim() && text.trim().charAt(0) !== "/") ? m.vor + text.trim() : text; }
function dsSenden(){
  var f = $("feld");
  if(DS.modus && !LAUF && f) f.value = dsVorsatz(f.value, DS.modus);
  return sendenKlick();
}
function dsTun(was){
  dsZu();
  if(was === "datei") $("datei").click();
  else if(was === "google"){ googleWechsel(); }
  else if(was === "sprechen") sprechen(true);
}
function dsBlattZeige(){
  var g = $("d_googletext"); if(g) g.textContent = lies("fb_google", false) === true ? "Ist an. Tippen zum Ausschalten" : "Jede Frage mit Google-Suche";
}

function dsTrainer(n){ DS.trainer = n === 2 ? 2 : 1; $("d_t1").classList.toggle("an", DS.trainer === 1); $("d_t2").classList.toggle("an", DS.trainer === 2); }
function dsTraining(auto){
  dsZu();
  if(DS.trainer === 2){ location.href = new URL("../", document.baseURI).href + "#trainer" + (auto ? "=auto" : ""); return; }
  trainer(true, !!auto);
}
function dsSteuerZeige(){
  if(typeof dgLaden === "function") dgLaden();
  var a = $("d_as"); if(a) a.checked = lies("fb_as", true) !== false;
  var s = $("d_schutz"); if(s) s.textContent = window.FBSchleuse ? "an" : "fehlt";
  var v = $("d_ver"); if(v) v.textContent = "FLINK-BOT Version " + VERSION;
}
function dsAssistent(an){ schreib("fb_as", !!an); }
function dsOeffne(was){
  if(was === "sicherung" || was === "bericht"){ /* Rückmeldung dieser beiden steht sonst nur in den Einstellungen */
    var e = $("einstinfo"), d = $("d_info"); if(e) e.textContent = "";
    if(was === "sicherung") sicherungLaden(); else berichtKopieren();
    setTimeout(function(){ if(d) d.textContent = (e && e.textContent) || (was === "sicherung" ? "Sicherung wird gespeichert (ohne Schlüssel)." : "Bericht kopiert."); }, 700);
    return;
  }
  dsZu();
  if(was === "pult") pult(true);
  else if(was === "werk") werkzeuge(true);
  else if(was === "einst") einst(true);
}

/* ---------- Flächen (HTML). Gemini darf Aufbau, Texte und Reihenfolge ändern. Die onclick-Namen und die id-Namen müssen bleiben. ---------- */
var DS_MODUSZEILE = [
  '<div id="d_moduszeile"><span class="dchip"><span id="d_modustext"></span><button onclick="dsModus(null)" aria-label="Modus entfernen">×</button></span></div>'
].join("\n");
var DS_FLAECHEN = [
  '<div id="d_schleier" onclick="dsZu()"></div>',
  '<section id="d_blatt" aria-label="Werkzeug wählen">',
  '  <div class="dgriff"></div>',
  '  <div class="dgitter">',
  '    <button class="dpunkt" onclick="dsModus(\'tief\')"><strong>Deep Research</strong><span>Mehrstufige Quellen-Suche</span></button>',
  '    <button class="dpunkt" onclick="dsModus(\'bau\')"><strong>Nachbauen</strong><span>Vorbild ansehen, selbst neu bauen</span></button>',
  '    <button class="dpunkt" onclick="dsTun(\'datei\')"><strong>Datei &amp; Foto</strong><span>Bild, Video, PDF, Word, Excel</span></button>',
  '    <button class="dpunkt" onclick="dsModus(\'haus\')"><strong>Drive-Gehirn</strong><span>Sucht und liest in deinem Drive</span></button>',
  '    <button class="dpunkt" onclick="dsTun(\'google\')"><strong>Google-Suche</strong><span id="d_googletext">Jede Frage mit Google-Suche</span></button>',
  '    <button class="dpunkt" onclick="dsTun(\'sprechen\')"><strong>Sprechen</strong><span>Reden statt tippen</span></button>',
  '  </div>',
  '</section>',
  '<aside id="d_steuer" aria-label="Steuerung">',
  '  <div class="dkopf"><h2>Steuerung</h2><button class="ib" onclick="dsZu()" aria-label="Schließen">✕</button></div>',
  '  <div><div class="dlabel">Training &amp; Gegenprobe</div>',
  '    <div class="dkarte">',
  '      <div class="dseg"><button id="d_t1" class="an" onclick="dsTrainer(1)">Trainer 1 (Team)</button><button id="d_t2" onclick="dsTrainer(2)">Trainer 2 (Probe)</button></div>',
  '      <button class="dhaupt" onclick="dsTraining(true)">Training starten</button>',
  '      <button class="dneben" onclick="dsTraining(false)">Gegenprobe und Schummler-Test öffnen</button>',
  '      <button class="dneben" onclick="dsOeffne(\'pult\')">Pult: Gehirn bauen</button>',
  '    </div>',
  '  </div>',
  '  <div><div class="dlabel">Schutz &amp; Intelligenz</div>',
  '    <div class="dkarte">',
  '      <label class="dzeile"><span>Assistent (ein Gehirn mit Werkzeugen)</span><input type="checkbox" role="switch" class="dschalter" id="d_as" onchange="dsAssistent(this.checked)"></label>',
  '      <div class="dzeile"><span>Schleuse (schwärzt Privates vor dem Senden)</span><i id="d_schutz">an</i></div>',
  '      <div class="dzeile"><span>Wächter (Schutz vor fremden Befehlen)</span><i>an</i></div>',
  '    </div>',
  '  </div>',
  '  <div><div class="dlabel">0-€-Verbindungen</div>',
  '    <div class="dkarte">',
  '      <button class="dneben" onclick="dsOeffne(\'einst\')">Schlüssel eintragen und testen</button>',
  '      <button class="dneben" onclick="dsOeffne(\'werk\')">Werkzeuge</button>',
  '    </div>',
  '  </div>',
  '  <div><div class="dlabel">Sicherung &amp; Übergabe</div>',
  '    <div class="dkarte">',
  '      <button class="dneben" onclick="dsOeffne(\'sicherung\')">Sicherung herunterladen</button>',
  '      <button class="dneben" onclick="dsOeffne(\'bericht\')">Bericht kopieren</button>',
  '      <div class="kl" id="d_info"></div>',
  '    </div>',
  '  </div>',
  '  <div><div class="dlabel">Aussehen mit Gemini ändern</div>',
  '    <div class="dkarte">',
  '      <button class="dneben" onclick="dgKopieren()">Design für Gemini kopieren</button>',
  '      <button class="dhaupt" onclick="dgEinfuegen()">Design von Gemini einfügen</button>',
  '      <textarea class="e" id="d_ein" rows="4" style="display:none" placeholder="Antwort von Gemini hier einsetzen, dann noch einmal auf Einfügen tippen"></textarea>',
  '      <button class="dneben" onclick="dgZurueck()">Altes Aussehen zurück</button>',
  '      <div class="kl" id="d_dinfo"></div>',
  '    </div>',
  '  </div>',
  '  <button class="dneben" onclick="dsOeffne(\'einst\')">Alle Einstellungen</button>',
  '  <div class="kl" id="d_ver"></div>',
  '</aside>'
].join("\n");
function dsBauen(){
  if($("d_blatt")) return;
  var e = document.querySelector("footer .eing"); if(e) e.insertAdjacentHTML("beforebegin", DS_MODUSZEILE);
  var s = $("schleier"); if(s) s.insertAdjacentHTML("beforebegin", DS_FLAECHEN); else document.body.insertAdjacentHTML("beforeend", DS_FLAECHEN);
}
dsBauen();
