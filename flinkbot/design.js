/* Oberfläche nach Geminis Entwurf vom 22.12.2026: Blatt hinter „+“, Steuerung hinter dem Zahnrad, Modus-Schild über der Eingabe.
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
