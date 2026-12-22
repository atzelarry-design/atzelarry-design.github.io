/* Kräfte für den Assistenten (AS6): Was FLINK-BOT schon kann, wird zum Werkzeug. Der Assistent entscheidet selbst, wann er es braucht,
   so wie die großen Assistenten Apps bauen, gründlich recherchieren, in alten Gesprächen suchen und Termine anlegen.
   Nichts hier löscht oder veröffentlicht. Das Drive wird als Werkzeug nur gelesen. */
function asKraft(c, bot, sig, st){
  var wz = {};
  /* Ein stiller Unter-Auftrag: Sein Status erscheint in der laufenden Antwort, sein Text bleibt beim Werkzeug */
  var unter = function(){ var u = {t: "", q: [], stumm: true}, s = ""; Object.defineProperty(u, "s", {enumerable: true, get: function(){ return s; }, set: function(v){ s = v; bot.s = String(v).replace(/^[^\wÄÖÜäöüß]+/, ""); MALT = 0; malen(bot); }}); return u; };
  wz.app_bauen = {
    beschreibung: "Baut eine kleine App, ein Spiel, einen Rechner oder eine Seite als fertige HTML-Datei, oder ändert die zuletzt gebaute. Macht mehrere Entwürfe, probiert sie im Handy wirklich aus, misst das Aussehen und bessert nach. Immer nutzen, wenn der Nutzer etwas gebaut oder an seiner letzten App geändert haben will. Dauert ein bis drei Minuten.", zeige: "Baut und testet die App", kurz: "App gebaut",
    parameter: {type: "object", properties: {wunsch: {type: "string", description: "Was die App können soll oder was geändert werden soll. Ganze Sätze, alle Wünsche des Nutzers."}}, required: ["wunsch"]},
    lauf: function(a){
      var w = String(a.wunsch || "").trim(); if(w.length < 8) return Promise.resolve("FEHLER: Der Wunsch fehlt.");
      if(st.app) return Promise.resolve("In dieser Antwort wurde schon eine App gebaut. Weitere Änderungen in der nächsten Nachricht.");
      if(typeof appGehirn !== "function" || !window.FBApp) return Promise.resolve("FEHLER: Das App-Gehirn ist nicht geladen.");
      var u = unter();
      return appGehirn(c, w, u, sig).then(function(){
        st.app = FBApp.codeAus(u.t); st.h = u.h || "";
        return (u.t.split("```html")[0].trim() + "\n\nPRÜFUNG: " + (u.h || "keine Angabe") + "\n\nDer Code steht automatisch unter deiner Antwort. Wiederhole ihn nicht. Sag in zwei Sätzen, was gebaut wurde und was noch offen ist.").slice(0, 3500);
      });
    }
  };
  wz.tief_recherchieren = {
    beschreibung: "Große Recherche in mehreren Runden: Teilfragen, Websuche, Quellen selbst lesen, Lücken schließen, Bericht. Nur für große Fragen, bei denen eine einzelne Websuche nicht reicht (Vergleich, Überblick, Für und Wider). Dauert ein bis drei Minuten und verbraucht viele Anfragen.", zeige: "Recherchiert gründlich", kurz: "Tiefe Recherche",
    parameter: {type: "object", properties: {thema: {type: "string", description: "Die ganze Frage in einem Satz"}}, required: ["thema"]},
    lauf: function(a){
      var t = String(a.thema || "").trim(); if(t.length < 8) return Promise.resolve("FEHLER: Das Thema fehlt.");
      if(st.tief) return Promise.resolve("In dieser Antwort wurde schon gründlich recherchiert. Nutze den Bericht von eben.");
      var u = unter();
      return tiefRecherche(c, t, u, sig).then(function(){
        st.tief = 1; (u.q || []).forEach(function(q){ if(q && q.u && !st.q.some(function(y){ return y.u === q.u; })) st.q.push(q); });
        return FBKern.umhuellen(String(u.t).slice(0, 7000), "Recherche-Bericht") + "\n" + FBKern.FREMD_REGEL + "\nQUELLEN (nur diese nennen):\n" + (u.q || []).slice(0, 10).map(function(q){ return "- " + (q.t || "") + " " + q.u; }).join("\n");
      });
    }
  };
  wz.gespraeche_suchen = FBAs.gespraechWerkzeug(function(){ return Object.keys(CHATS).filter(function(id){ return CHATS[id] !== c; }).map(function(id){ return CHATS[id]; }); }, FBKern.bm25);
  wz.termin = {
    beschreibung: "Bereitet einen Termin oder eine Erinnerung vor. Der Nutzer bekommt den Knopf „In den Kalender“. Erst wenn er dort tippt, steht der Termin im Kalender seines iPhones. Das heutige Datum steht im Gespräch.", zeige: "Bereitet den Termin vor", kurz: "Termin",
    parameter: {type: "object", properties: {titel: {type: "string"}, beginn: {type: "string", description: "Ortszeit im Format JJJJ-MM-TTTHH:MM, zum Beispiel 2027-01-05T14:30"}, wiederholung: {type: "string", description: "leer, DAILY (jeden Tag), WEEKLY (jede Woche) oder WERKTAGS"}}, required: ["titel", "beginn"]},
    lauf: function(a){
      var m = String(a.beginn || "").match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/), ti = String(a.titel || "").replace(/\s+/g, " ").trim().slice(0, 120);
      if(!m || !ti) return Promise.resolve("FEHLER: Titel und Beginn im Format JJJJ-MM-TTTHH:MM angeben.");
      var d = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
      if(isNaN(d) || d.getDate() !== +m[3] || +m[4] > 23 || +m[5] > 59) return Promise.resolve("FEHLER: Dieses Datum gibt es nicht.");
      if(d.getTime() < Date.now() - 6e4) return Promise.resolve("FEHLER: Der Beginn liegt in der Vergangenheit. Heute ist der " + new Date().toLocaleDateString("de-DE") + ".");
      var w = String(a.wiederholung || "").toUpperCase(), id = "t" + Date.now(), l = lies("fb_termine", {});
      l[id] = {titel: ti, start: d.getTime(), wieder: /^(DAILY|WEEKLY|WERKTAGS)$/.test(w) ? w : ""}; Object.keys(l).sort().slice(0, -30).forEach(function(k){ delete l[k]; }); schreib("fb_termine", l); st.ko = id;
      return Promise.resolve("Vorbereitet: „" + ti + "“ am " + d.toLocaleString("de-DE", {weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"}) + " Uhr. Noch NICHT im Kalender: Der Nutzer muss unter deiner Antwort auf „In den Kalender“ tippen. Sag ihm das.");
    }
  };
  wz.drive_fragen = {
    beschreibung: "Sucht und liest in den eigenen Google-Drive-Dateien des Nutzers und beantwortet eine Frage daraus. Nur lesen, es wird nichts angelegt, geändert oder gelöscht. Nur nutzen, wenn der Nutzer nach seinen Dateien, Dokumenten oder seinem Drive fragt.", zeige: "Sieht im Drive nach", kurz: "Drive",
    parameter: {type: "object", properties: {frage: {type: "string"}}, required: ["frage"]},
    lauf: function(a){
      var f = String(a.frage || "").trim(); if(f.length < 4) return Promise.resolve("FEHLER: Die Frage fehlt.");
      if(typeof gToken !== "function" || !gToken() || !window.FBHaus) return Promise.resolve("Das Drive ist nicht verbunden. Der Nutzer verbindet es so: Menü oben links, dann „Post“, dann „Google Drive“, dann „Mit Google verbinden“.");
      return FBHaus.lauf(f + "\n\nNur lesen. Lege nichts ab.", {frag: hausFrag(sig), stopp: function(){ return sig.aborted; }, sagt: function(x){ bot.s = String(x).replace(/^[^\wÄÖÜäöüß]+/, ""); MALT = 0; malen(bot); },
        suche: function(w){ var q = FBHaus.frageTeil(w); return hausListe("(name contains " + q + " or fullText contains " + q + ")"); }, neueste: function(){ return hausListe("mimeType != 'application/vnd.google-apps.folder'", "modifiedTime desc"); },
        ordner: function(id){ return hausListe(FBHaus.frageTeil(id) + " in parents", "folder,name"); }, lies: hausText, schreib: function(){ return Promise.reject(new Error("Als Werkzeug wird im Drive nichts abgelegt")); }
      }).then(function(r){
        r.benutzt.forEach(function(d){ if(/^https:\/\//.test(d.webViewLink || "") && !st.q.some(function(y){ return y.u === d.webViewLink; })) st.q.push({u: d.webViewLink, t: d.name}); });
        return FBKern.umhuellen(String(r.t).slice(0, 7000), "Drive") + "\n" + FBKern.FREMD_REGEL + "\nGELESEN: " + (r.benutzt.map(function(d){ return d.name; }).join(", ") || "nichts") + (hausWeit() ? "" : "\nHINWEIS: Sichtbar sind nur Dateien, die FLINK-BOT selbst angelegt hat.");
      });
    }
  };
  return wz;
}
/* Was die Werkzeuge mitgebracht haben, kommt an die fertige Antwort: App-Code, Quellen, Kalender-Knopf */
function asKraftEnde(bot, st){
  if(!st) return;
  (st.q || []).forEach(function(q){ if(!bot.q.some(function(y){ return y.u === q.u; })) bot.q.push(q); });
  if(st.app){ bot.t = String(bot.t || "").replace(/```html[\s\S]*?(```|$)/gi, "").trim() + "\n\n```html\n" + st.app + "\n```"; if(st.h) bot.h = st.h; }
  if(st.ko) bot.ko = st.ko;
}
