/* Assistent in der App: verbindet den Kern (assistent.js) mit Chat, Gedächtnis, Python und Projekt.
   Schalter in den Einstellungen („Assistent“). Ist er aus oder kommt kein Gehirn durch, läuft alles wie bisher. */
var AS = { projekt: null, projektZeit: 0 };
function asAn(){ return lies("fb_as", true) !== false && !!window.FBAs; }
function asKann(){ return asAn() && navigator.onLine && !!(schluessel() || ["fb_key_or", "fb_key_groq"].some(function(k){ return lies(k, ""); })); }
function asWurzel(){ return new URL("../", document.baseURI).href; }
function asSpeicher(){ return {lies: lies, schreib: schreib, anMerk: function(s){ try{ if(typeof gfMerk === "function") gfMerk(s, "Assistent"); }catch(e){} }}; }

function asWerkzeuge(c, bot, sig, st){
  var roh = window.fetch.bind(window);
  var wz = Object.assign({}, FBAs.merkWerkzeuge(asSpeicher()), FBAs.projektWerkzeuge(function(u){ return roh(u, {cache: "no-store"}); }, asWurzel()));
  wz.python = {
    beschreibung: "Führt Python-Code im Handy aus und gibt die Ausgabe zurück. Für Rechnen, Zählen, Datum, Tabellen und zum Prüfen von Code. Ergebnis mit print() ausgeben. Kein Internet im Code.", zeige: "🐍 Rechnet mit Python", kurz: "Python",
    parameter: {type: "object", properties: {code: {type: "string"}}, required: ["code"]},
    lauf: function(a){ return pyLauf(String(a.code || "")).then(function(r){ return (r.ok ? "" : "FEHLER: ") + (r.t || "(keine Ausgabe, print() vergessen?)"); }); }
  };
  wz.seite_lesen = {
    beschreibung: "Liest den Text einer Webseite. Nur für Links, die der Nutzer genannt hat oder die aus der Websuche stammen.", zeige: "📄 Liest eine Webseite", kurz: "Webseite",
    parameter: {type: "object", properties: {url: {type: "string", description: "Vollständiger Link mit https://"}}, required: ["url"]},
    lauf: function(a){
      var u = String(a.url || "").trim(); if(!/^https:\/\/[^\s]+$/i.test(u)) return Promise.resolve("FEHLER: Das ist kein vollständiger https-Link.");
      var stopp = new Promise(function(ok){ setTimeout(function(){ ok(null); }, 15000); });
      return Promise.race([fetch("https://r.jina.ai/" + u).then(function(r){ return r.ok ? r.text() : null; }, function(){ return null; }), stopp]).then(function(txt){
        if(!txt || txt.trim().length < 50) return "Die Webseite konnte nicht gelesen werden.";
        var t = (window.FBMehr && FBMehr.vorverdauen) ? FBMehr.vorverdauen(txt).text : txt;
        return FBKern.umhuellen(String(t).slice(0, 8000), u.slice(0, 60)) + "\n" + FBKern.FREMD_REGEL;
      });
    }
  };
  if(c && typeof asKraft === "function") Object.assign(wz, asKraft(c, bot, sig, st));
  return wz;
}

/* Kurzer Projektstand für den System-Text: einmal je 10 Minuten holen, damit jedes Gespräch dort weitermacht, wo das Projekt steht */
function asProjekt(){
  if(AS.projekt !== null && Date.now() - AS.projektZeit < 600000) return Promise.resolve(AS.projekt);
  var W = FBAs.projektWerkzeuge(function(u){ return window.fetch(u, {cache: "no-store"}); }, asWurzel());
  return W.projekt_stand.lauf({}).then(function(s){
    AS.projektZeit = Date.now();
    AS.projekt = typeof s === "string" ? "" : ("Projekt: FLINK-BOT, Version " + s.version + ". Ziel: " + s.ziel + "\nStand vom " + s.stand_vom + ". Jetzt dran: " + s.jetzt_dran + "\nSchritte: " + s.schritte.abgenommen + " abgenommen, " + s.schritte.gebaut_noch_nicht_abgenommen + " gebaut und noch nicht abgenommen, " + s.schritte.offen + " offen. Ziel erreicht: " + (s.ziel_erreicht ? "ja" : "nein") + ". Kosten: " + s.kosten_eur + " Euro.");
    return AS.projekt;
  }).catch(function(){ AS.projekt = ""; AS.projektZeit = Date.now(); return ""; });
}

function asExtra(sig){
  var aus = [], warte = [];
  EXTRA.forEach(function(x){
    var key = lies(x.sp, ""); if(!key) return;
    if(x.id === "openrouter") aus.push({id: x.id, name: x.name, base: x.base, key: key, modell: "openrouter/free"});
    else if(x.id === "groq") warte.push(modellFuer(x, key, sig).then(function(m){ aus.push({id: x.id, name: x.name, base: x.base, key: key, modell: m}); }, function(e){ if(e && e.name === "AbortError") throw e; }));
  });
  return Promise.all(warte).then(function(){ return aus; });
}

/* Ältere Nachrichten, die nicht mehr ins Budget passen, einmal kurz zusammenfassen und am Gespräch merken */
function asZusammenfassung(c, alle, weg, sig){
  if(!weg) return Promise.resolve("");
  if(c.zus && c.zusBis >= weg) return Promise.resolve(c.zus);
  var alt = alle.slice(0, weg).map(function(m){ return (m.r === "user" ? "Nutzer: " : "Assistent: ") + String(m.t || "").slice(0, 1500); }).join("\n").slice(-24000);
  return FBAs.lauf({fetch: window.fetch.bind(window), key: schluessel(), extra: [], speicher: asSpeicher(), signal: sig, werkzeuge: {}, ohneWerkzeuge: true,
    system: "Fasse das Gespräch in höchstens 12 kurzen Zeilen zusammen: Ziele, Entscheidungen, Zahlen, offene Punkte. Nur was im Text steht. Deutsch.", verlauf: [{r: "user", t: (c.zus ? "Bisherige Zusammenfassung:\n" + c.zus + "\n\n" : "") + alt}]
  }).then(function(e){ c.zus = e.text.slice(0, 4000); c.zusBis = weg; return c.zus; }, function(e){ if(e && e.name === "AbortError") throw e; return c.zus || ""; });
}

function asLauf(c, anh, bot, sig){
  var alle = c.msgs.filter(function(m){ return m !== bot && !m.f && (m.t || m.web); }).map(function(m){ return {r: m.r === "user" ? "user" : "bot", t: m.web ? mText(m, 8000) : String(m.t || "")}; });
  if(anh){
    var l = alle[alle.length - 1];
    if(anh.bilder){ l.t += "\n\n[Video, Bilder in Zeitfolge]"; l.teile = FBiPhone.teile(anh.bilder); }
    else if(anh.daten) l.teile = [{inline_data: {mime_type: anh.typ, data: anh.daten}}];
    else if(anh.text) l.t += "\n\n[Angehängte Datei " + anh.name + "]\n" + String(anh.text).slice(0, 40000);
  }
  var k = FBAs.kontext(alle), st = {q: []};
  /* Gelerntes geht auch an den Assistenten: direkt vor die letzte Frage, damit der feste Teil oben gleich bleibt */
  var q = turboLetzteFrage(c), gelernt = [lernText(q, false), erinnerung(q)].filter(Boolean).join("\n\n"), ende = k.msgs[k.msgs.length - 1];
  bot.ace = turboPassend(q);
  if(gelernt && ende && ende.r === "user") ende.t = "[KONTEXT FÜR DIESE ANTWORT]\n" + gelernt + "\n[/KONTEXT]\n\n" + ende.t;
  bot.s = "🤝 Assistent denkt nach …"; MALT = 0; malen(bot);
  return Promise.all([asProjekt(), asExtra(sig), asZusammenfassung(c, alle, k.weg, sig)]).then(function(r){
    return FBAs.lauf({
      fetch: window.fetch.bind(window), key: schluessel(), extra: r[1], speicher: asSpeicher(), signal: sig, werkzeuge: asWerkzeuge(c, bot, sig, st), verlauf: k.msgs,
      system: FBAs.system({name: lies("fb_name", ""), merk: lies("fb_merk", ""), projekt: r[0] + ((c.ueb && typeof UEBERGABE === "string") ? "\n\n" + UEBERGABE : ""), zus: r[2], regeln: FBTurbo.acePrompt(turboRegeln())}),
      anStatus: function(t){ bot.s = t; MALT = 0; malen(bot); },
      anText: function(t){ bot.t = schleuseZurueck(t); malen(bot); }
    });
  }).then(function(e){
    bot.t = schleuseZurueck(e.text); bot.q = e.quellen || []; if(typeof asKraftEnde === "function") asKraftEnde(bot, st); if(e.abgeschnitten) bot.h = "Die Antwort war zu lang und hört mittendrin auf. Schreib „weiter“, dann geht es an der Stelle weiter."; bot.s = FBAs.statusZeile(e); bot.br = e.anbieter; bot.u = e.nutzung; bot.as = 1;
    if(bot.h && bot.h.indexOf("✂️") === 0) bot.h = k.weg ? "✂️ Langes Gespräch: Die ältesten Nachrichten gehen als kurze Zusammenfassung mit." : "";
  });
}

/* „Mein Assistent“: macht im letzten Gespräch mit dem Assistenten weiter oder beginnt ein neues */
function meinAssistent(){
  if(typeof pult === "function") pult(false);
  if(typeof seite === "function") seite(false);
  if(!lies("fb_as", true)) schreib("fb_as", true);
  var ids = Object.keys(CHATS).filter(function(k){ return CHATS[k].msgs.some(function(m){ return m.as; }); }).sort(function(a, b){ return CHATS[b].zeit - CHATS[a].zeit; });
  AKT = ids[0] || null; schreib("fb_akt", AKT); zeige();
  var f = $("feld"); if(f){ if(!AKT) f.placeholder = "Schreib mir, was du brauchst …"; f.focus(); }
}
