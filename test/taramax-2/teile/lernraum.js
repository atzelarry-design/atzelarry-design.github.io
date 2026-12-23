/* TARAMAX – Lernraum und Schreibtisch, Oberflaeche. Rechnet mit HWL (lernen.js), liest Dateien mit FBDateien, schreibt Word und Folien.
   Unterlagen, Karten und Texte liegen nur auf diesem Geraet (IndexedDB). An eine KI geht etwas erst nach einem Tipp, ohne Namen, Mail und Telefon. */
function HWL_UI(c) {
  "use strict";
  var el = c.el, knopf = c.knopf, feld = c.feld, LS = null, geladen = false, DB = null, WORT = "application/vnd.openxmlformats-officedocument.";
  var S = { sicht: "", doc: "", reihe: [], i: 0, offen: false, eigen: "", ziel: 0, richtig: 0, frage: "", antwort: "", stellen: [], hin: [], von: "", laeuft: "", meldung: "", fehler: "", text: "", titel: "", nochmal: "", stopp: null }, T = { id: "", meldung: "", weg: "" };

  /* ---------- Speicher ---------- */
  function db() { return DB || (DB = new Promise(function (ok, nein) { var r = indexedDB.open("tmzwei-lernraum" + ((window.WM || {}).variante ? "-" + window.WM.variante : ""), 1); r.onupgradeneeded = function () { r.result.createObjectStore("x"); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nein(r.error); }; })); }
  function lies() { return db().then(function (d) { return new Promise(function (ok, nein) { var r = d.transaction("x").objectStore("x").get("alles"); r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nein(r.error); }; }); }); }
  var schlange = Promise.resolve(), gesichert = true;
  function sichern() { if (geladen && c.gesichert) { c.gesichert(); } schlange = schlange.then(db).then(function (d) { return new Promise(function (ok, nein) { var t = d.transaction("x", "readwrite"); t.objectStore("x").put(LS, "alles"); t.oncomplete = ok; t.onerror = t.onabort = function () { nein(t.error); }; }); }).then(function () { gesichert = true; }, function () { if (gesichert) { gesichert = false; S.fehler = "Das Gerät konnte gerade nicht speichern. Mach unten eine Sicherung."; c.zeichne(true); } }); return schlange; }
  function leer(x) { x = x || {}; return { docs: x.docs || [], karten: x.karten || [], texte: x.texte || [], arbeiten: x.arbeiten || [], knoepfe: x.knoepfe || [], belege: x.belege || [], werkzeuge: x.werkzeuge || [], geklaert: x.geklaert || {}, pruefung: x.pruefung || "", start: x.start || [] }; }
  LS = leer(); lies().then(function (x) { LS = leer(x); geladen = true; if (c.bereit) { c.bereit(); } if (/^(lernen|schreibtisch|start|werkstatt|knoepfe|kennen|sauber|werkzeug|bereiche)$/.test(c.seite())) { c.zeichne(true); } }, function () { geladen = true; gesichert = false; });
  function doc(id) { for (var i = 0; i < LS.docs.length; i++) { if (LS.docs[i].id === id) { return LS.docs[i]; } } return null; }
  function karten(id) { return id ? LS.karten.filter(function (k) { return k.q === id; }) : LS.karten; }
  function pruefTag() { return LS.pruefung ? HWL.tag(new Date(LS.pruefung + "T12:00:00").getTime()) : 0; }
  function zahl(n, ein, viele) { return n + " " + (n === 1 ? ein : viele); }

  function teilen(inhalt, name, typ) {
    name = name.replace(/[^\wäöüÄÖÜß .\-]+/g, " ").replace(/\s+/g, " ").replace(/^ | $/g, ""); var f = null; try { f = new File([inhalt], name, { type: typ }); } catch (e) {}
    function laden() { if (c.dateiHerunterladen(name, inhalt, typ) && c.hinweisDatei) { c.hinweisDatei(name); } }          // nur Apple-Handys: Woanders kennt Teilen kein „Sichern“ und keine Word-Dateien
    if (f && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).then(null, function (e) { if (!e || e.name !== "AbortError") { laden(); } }); } else { laden(); }
  }
  function melde(t, fehler) { S.meldung = fehler ? "" : t; S.fehler = fehler ? t : ""; c.zeichne(true); }
  function meldungen() { return [el("p", { "class": "klein-text", id: "l-meldung", role: "status", text: S.meldung, hidden: S.meldung ? null : "hidden" }), S.fehler ? el("p", { "class": "fehler-text", id: "l-fehler", text: S.fehler }) : null]; }

  /* ---------- KI-Aufruf: Privates wird vorher ersetzt und danach zurueckgesetzt ---------- */
  function ki(auftrag, was, live) {
    var name = String((c.Z().profil || {}).name || ""), sperr = name.length > 3 ? [name] : [], karte = {}, roh = typeof auftrag === "function" ? auftrag : function () { return auftrag; };
    S.laeuft = was; S.fehler = ""; S.meldung = ""; S.stopp = typeof AbortController !== "undefined" ? new AbortController() : null; c.zeichne(true);
    return HWK.frage(function (v) { return [{ role: "user", content: FBSchleuse.schwaerzen(roh(v), sperr, karte).text }]; }, { maxVersuche: 4, signal: S.stopp ? S.stopp.signal : undefined, onText: live ? function (t) { c.setzeLive("l-live", t || "…"); } : null, onStatus: function (t) { c.setzeLive("l-status", t); } })
      .then(function (r) { S.laeuft = ""; S.stopp = null; return { text: FBSchleuse.zurueck(r.text, karte), von: r.verbindung.name, v: r.verbindung }; }, function (e) { S.laeuft = ""; S.stopp = null; throw e; });
  }
  /* derselbe Schutz fuer andere Seiten */
  function kiText(auftrag, o) { var name = String((c.Z().profil || {}).name || ""), sperr = name.length > 3 ? [name] : [], karte = {}; return HWK.frage(function (v) { var vs = o.gehirn && typeof HWX !== "undefined" && v.kontext > 6000 ? HWX.vorspann(o.gehirn, 700, "lehren") + HWX.nachhilfe(o.gehirn, c.gehirnStand ? c.gehirnStand() : null) : ""; return (vs ? [{ role: "system", content: vs }] : []).concat([{ role: "user", content: FBSchleuse.schwaerzen(typeof auftrag === "function" ? auftrag(v) : auftrag, sperr, karte).text }]); }, { maxVersuche: 4, signal: o.signal, onText: o.onText, onStatus: o.onStatus }).then(function (r) { return { text: FBSchleuse.zurueck(r.text, karte), von: r.verbindung.name }; }); }
  /* Datei, Scan oder Foto -> Text. Fotos liest die Texterkennung im Handy. */
  function ausBildern(seiten, melde) { FBDateien.ocrMelde = function (m) { if (m.status && /load|init/i.test(m.status)) { melde("Lädt die Texterkennung (nur beim ersten Mal) …"); } }; return seiten(function (cv, i, n) { melde("Liest Seite " + i + " von " + n + " …"); return FBDateien.bildText(cv); }); }
  function liesDatei(f, melde) {
    if (/^image\//.test(f.type) || /\.(jpe?g|png|heic|webp)$/i.test(f.name)) { return FBDateien.fotoLeinwand(f).then(function (cv) { return ausBildern(function (l) { return l(cv, 1, 1); }, melde); }).then(function (r) { if (r.text.length < 20) { throw new Error("Auf dem Foto erkenne ich keinen Text. Fotografier die Seite gerade und hell."); } return { text: r.text, hinweis: r.sicher < 75 ? "Das Foto war schwer zu lesen (" + r.sicher + " % sicher). Prüf den Text." : "Aus einem Foto gelesen. Prüf Zahlen und Namen." }; }); }
    var ab = f.arrayBuffer ? f.arrayBuffer() : new Response(f).arrayBuffer();
    if (!FBDateien.art(f.name)) { if (!/\.(txt|md|csv|html?)$/i.test(f.name) && !/^text\//.test(f.type)) { return Promise.reject(new Error("Es gehen PDF, Word, PowerPoint, Excel, Fotos und Textdateien.")); } return ab.then(function (b) { var x = new TextDecoder().decode(b); return { text: /<\/(p|div|body)>/i.test(x) ? x.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, "\n") : x }; }); }
    return ab.then(function (b) { var kopie = b.slice(0); return FBDateien.lesen(f.name, b).then(function (r) { if (!r.daten) { return r; } var t = "", ges = 0, s = 0, k = 0; return ausBildern(function (l) { return FBDateien.pdfSeiten(kopie, 25, function (cv, i, n, g) { ges = g; return l(cv, i, n).then(function (x) { t += "[Seite " + i + "]\n" + x.text + "\n\n"; s += x.sicher; k++; }); }); }, melde).then(function () { return { text: t.trim(), hinweis: "Das PDF war eingescannt. Ich habe " + k + (ges > k ? " von " + ges : "") + " Seiten vom Bild gelesen" + (s / Math.max(1, k) < 75 ? ", schwer lesbar" : "") + ". Prüf Zahlen und Namen." }; }); }); });
  }
  function kiDa() { return HWK.kandidaten().length > 0; }
  function kiHinweis(was) { var k = HWK.kandidaten()[0]; return k ? el("p", { "class": "leise klein-text", text: was + " Der Text geht dafür an eine verbundene KI, zuerst an: " + k.name + " (" + k.privatText + "). Dein Name, Mail-Adressen und Telefonnummern bleiben hier." }) : null; }
  function arbeitet() { return el("div", { "class": "karte" }, [el("p", { id: "l-status", text: S.laeuft }), el("div", { "class": "blase", id: "l-live", text: "…" }), knopf("Anhalten", function () { if (S.stopp) { S.stopp.abort(); } }, "stop klein")]); }

  var MIT = HWM_UI(c, { melde: melde, texte: function () { return LS.docs.filter(function (d) { return !d.mit; }).slice(0, 8).map(function (d) { return d.text; }); }, zeig: function (s) { S.sicht = s; if (c.seite() === "lernen") { c.zeichne(); } else { location.hash = "#lernen"; } },
    aufnehmen: function (n, t, h) { var alt = S.sicht; aufnehmen(n, t, h); var d = doc(S.doc); d.mit = 1; if (alt !== "mitschrift" || c.seite() !== "lernen") { S.sicht = alt === "mitschrift" ? "doc" : alt; } sichern(); return schlange.then(function () { if (!gesichert) { throw new Error("voll"); } }); } });
  /* Abschrift ordnen lassen: Stueck fuer Stueck, neue Zahlen werden gemeldet */
  function ordneMit(d) {
    var worte = HWM.fachwoerter(c.Z().profil.studiengang || "", LS.docs.filter(function (x) { return !x.mit; }).map(function (x) { return x.text; }), 600), st = HWL.stuecke(d.text.replace(/\[\d+(?::\d+)+\]\n/g, ""), 7000), i = 0, out = [], von = "";
    (function runde() { if (i >= st.length) { var neu = out.join("\n\n"), f = HWL.fremdeZahlen(neu, d.text); d.roh = d.roh || d.text; d.text = neu; d.ordVon = von; d.ordHin = f; sichern(); melde("Die Mitschrift ist geordnet." + (f.length ? " Diese Zahlen standen vorher nicht da: " + f.join(", ") + "." : "")); return; }
      ki(HWM.ordneAuftrag(st[i], worte), "Ordnet Teil " + (i + 1) + " von " + st.length + " …", true).then(function (r) { if (r.text.length < st[i].length * 0.25) { throw new Error("Die KI hat zu viel weggelassen. Nichts wurde geändert."); } out.push(r.text.trim()); von = r.von; i++; runde(); }).then(null, function (e) { melde(e && e.message || "Das hat nicht geklappt.", true); }); })();
  }

  /* ---------- Unterlagen aufnehmen ---------- */
  function aufnehmen(name, text, hin) {
    var id = HWL.id(name + text.length + text.slice(0, 500)); if (doc(id)) { S.doc = id; S.sicht = "doc"; melde("Diese Unterlage ist schon da."); return; }
    LS.docs.unshift({ id: id, name: name, text: text, zeit: Date.now() }); var neu = HWL.kartenOhneKi(text, 60).map(function (k) { return HWL.neu(k, id, Date.now()); }); LS.karten = LS.karten.concat(neu); sichern();
    S.doc = id; S.sicht = "doc"; S.text = ""; S.titel = "";
    melde((neu.length ? zahl(neu.length, "Karte", "Karten") + " gleich aus dem Text gemacht." : "Gespeichert. Von selbst habe ich keine klaren Begriffe gefunden. Mit einer KI werden daraus Karten.") + (hin ? " " + hin : ""));
  }
  /* Still ablegen (fuer die Einrichtung): ohne Seitenwechsel, auf Wunsch mit Karten. Gibt die Zahl der Karten zurueck */
  function ablegen(name, text, mitKarten, art) { var id = HWL.id(name + text.length + text.slice(0, 500)); if (doc(id)) { if (art) { doc(id).art = art; } return 0; } LS.docs.unshift({ id: id, name: name, text: text, art: art || "", zeit: Date.now() }); var neu = mitKarten ? HWL.kartenOhneKi(text, 60).map(function (k) { return HWL.neu(k, id, Date.now()); }) : []; LS.karten = LS.karten.concat(neu); return neu.length; }
  function dateien(liste) {
    var l = Array.prototype.slice.call(liste || []), i = 0; if (!l.length) { return; }
    (function weiter() {
      var f = l[i++]; if (!f) { return; } if (f.size > 60e6) { melde("„" + f.name + "“ ist größer als 60 MB. Das schafft das Handy nicht.", true); return; }
      melde("Liest „" + f.name + "“ …"); var name = f.name.replace(/\.[^.]+$/, "");
      liesDatei(f, function (t) { S.meldung = t; c.setzeLive("l-meldung", t); }).then(function (r) { if (!r.text.replace(/\s/g, "")) { melde("In „" + f.name + "“ steht kein Text.", true); return; } aufnehmen(name, r.text, r.hinweis); weiter(); }, function (e) { melde("„" + f.name + "“: " + (e && e.message || "ließ sich nicht lesen."), true); });
    })();
  }
  function neueKarten(d) {
    var schon = karten(d.id).map(function (k) { return k.f; }), nr = 0, dazu = 0, raus = 0, von = "", st = null; d.weiter = d.weiter || 0;
    function runde() {
      var teil = ""; return ki(function (v) { st = HWL.stuecke(d.text, Math.min(14000, Math.max(3000, (v.kontext || 8000) - 2500))); teil = st[d.weiter % st.length]; return HWL.kartenAuftrag(teil, 12, schon); }, "Macht Karten aus Teil " + (nr + 1) + " …").then(function (r) {
        var l = HWL.json(r.text); if (!l) { throw new Error("Die KI hat keine brauchbaren Karten geliefert. Versuch es noch einmal."); }
        var p = HWL.kartenPruefen(l, teil); von = r.von; raus += p.raus; p.gut.forEach(function (k) { var n = HWL.neu(k, d.id, Date.now()); if (!LS.karten.some(function (y) { return y.id === n.id; })) { LS.karten.push(n); schon.push(k.f); dazu++; } });
        d.weiter++; nr++; sichern(); if (nr < 3 && d.weiter < st.length) { return runde(); }
      });
    }
    runde().then(function () { var rest = st ? Math.max(0, st.length - d.weiter) : 0; melde(zahl(dazu, "neue Karte", "neue Karten") + " von " + von + "." + (raus ? " " + zahl(raus, "Karte", "Karten") + " aussortiert, weil der Beleg nicht im Text steht." : "") + (rest ? " Es ist noch Text übrig: Tipp noch einmal für den nächsten Teil." : "")); }, function (e) { melde((dazu ? zahl(dazu, "Karte ist", "Karten sind") + " schon da. " : "") + c.fehlerText(e), true); });
  }

  /* ---------- Ueben ---------- */
  function starteUeben(quelle, alle) { var k = alle ? karten(quelle).slice().sort(function (a, b) { return a.fach - b.fach || (Math.random() - 0.5); }).slice(0, 20) : HWL.heute(LS.karten, Date.now(), quelle, pruefTag()).slice(0, 40); if (!k.length) { return; } S.pruefung = !!alle; S.reihe = k.map(function (x) { return x.id; }); S.i = 0; S.offen = false; S.eigen = ""; S.richtig = 0; S.sicht = "ueben"; S.meldung = S.fehler = ""; c.zeichne(); }
  function werte(k, wie) { HWL.antwort(k, wie, Date.now(), pruefTag()); if (wie === "ja") { S.richtig++; } else if (wie === "nein" && !S.pruefung && S.reihe.slice(S.i + 1).indexOf(k.id) < 0) { S.reihe.push(k.id); } S.i++; S.offen = false; S.eigen = ""; sichern(); c.zeichne(); }
  function karteVon(id) { for (var i = 0; i < LS.karten.length; i++) { if (LS.karten[i].id === id) { return LS.karten[i]; } } return null; }
  function stelle(k) { var d = doc(k.q); return (d ? d.name : "Eigene Karte") + (k.s ? ", Seite " + k.s : ""); }
  function ueben() {
    while (S.i < S.reihe.length && !karteVon(S.reihe[S.i])) { S.i++; }
    var k = S.i < S.reihe.length ? karteVon(S.reihe[S.i]) : null, out = [];
    if (!k) {
      return [el("div", { "class": "karte" }, [el("h2", { text: S.pruefung ? S.richtig + " von " + S.reihe.length + " gewusst" : "Für heute geschafft" }), el("p", { "class": "leise", text: S.pruefung ? "So hast du dich selbst bewertet. Was nicht saß, kommt heute noch einmal zum Lernen." : "Was du wusstest, kommt später wieder. Was nicht saß, kommt morgen oder heute noch einmal." }), knopf("Fertig", function () { S.sicht = ""; c.zeichne(); }, "haupt")])];
    }
    out.push(el("p", { "class": "leise klein-text", id: "l-zaehler", text: (S.pruefung ? "Probeprüfung: Frage " : "Karte ") + (S.i + 1) + " von " + S.reihe.length }));
    out.push(el("div", { "class": "lern-karte", id: "l-karte" }, [el("p", { "class": "lern-frage", text: k.f })]));
    if (!S.offen) {
      out.push(feld("l-eigen", "Deine Antwort", S.pruefung ? "" : "(kannst du auch nur im Kopf sagen)", { type: "textarea", rows: "3", wert: S.eigen, merke: function (t) { S.eigen = t; } }));
      out.push(knopf("Antwort zeigen", function () { S.eigen = c.wert("l-eigen"); S.offen = true; c.zeichne(); }, "haupt breit"));
    } else {
      var teile = [el("p", { "class": "lern-antwort", id: "l-antwort", text: k.a })];
      if (S.eigen.replace(/\s/g, "")) { var v = HWL.vergleich(S.eigen, k.a); teile.unshift(el("p", { "class": "leise klein-text", text: "Du: " + S.eigen })); teile.push(el("p", { "class": "klein-text", id: "l-vergleich", text: v.fehlt.length ? "Das kam bei dir nicht vor: " + v.fehlt.join(", ") + ". Entscheide selbst, ob es trotzdem stimmt." : "Alle wichtigen Wörter sind da." })); }
      if (k.beleg && k.beleg !== k.a) { teile.push(el("p", { "class": "leise klein-text", text: "Im Text: „" + k.beleg + "“" })); }
      teile.push(el("p", { "class": "leise klein-text", text: stelle(k) })); out.push(el("div", { "class": "karte" }, teile));
      if (S.erkl && S.erkl.id === k.id) { out.push(el("div", { "class": "blase", id: "l-erkl", text: S.erkl.text })); if (S.erkl.von) { out.push(el("p", { "class": "leise klein-text", text: "Erklärt von " + S.erkl.von + "." })); out.push(c.chips(function (w) { erklaere(k, w); })); } }
      if (S.laeuft) { out.push(arbeitet()); } else { out.push(el("div", { "class": "zeile" }, [knopf(S.erkl && S.erkl.id === k.id ? "Anders erklären" : "Erklär mir das", function () { erklaere(k, ""); }, "klein"), knopf("Vorlesen", function () { sprich([k.f, k.a]); }, "klein")])); if (S.fehler) { out.push(el("p", { "class": "fehler-text", text: S.fehler })); } }
      out.push(el("div", { "class": "lern-wahl" }, [knopf("Nein", function () { werte(k, "nein"); }, "stop"), knopf("Unsicher", function () { werte(k, "halb"); }, "still"), knopf("Gewusst", function () { werte(k, "ja"); }, "haupt")]));
      out.push(knopf("Diese Karte löschen", function () { if (S.nochmal !== k.id) { S.nochmal = k.id; this.textContent = "Noch einmal tippen zum Löschen"; return; } LS.karten = LS.karten.filter(function (x) { return x.id !== k.id; }); S.nochmal = ""; S.offen = false; sichern(); c.zeichne(); }, "leicht"));
    }
    return out;
  }

  function erklaere(k, wunsch) {
    var d = doc(k.q), um = d ? HWL.umfeld(d.text, k.beleg || k.a) : ""; if (!kiDa()) { S.erkl = { id: k.id, text: um ? "Im Zusammenhang steht im Text: „" + um + "“" : "Dafür brauche ich eine KI. Im Text finde ich nichts Näheres." }; c.zeichne(true); return; }
    ki(HWL.erklaerAuftrag(k, um, c.Z().profil.studiengang) + "\n" + (wunsch ? "WUNSCH: " + wunsch + ". " : S.erkl && S.erkl.id === k.id ? "Erkläre es diesmal ganz anders, mit einem anderen Beispiel." : "") + HWP.stilText(c.Z()), "Überlegt sich eine Erklärung …", true).then(function (r) { S.erkl = { id: k.id, text: r.text, von: r.von }; c.zeichne(true); }, function (e) { S.fehler = c.fehlerText(e); c.zeichne(true); });
  }
  /* Vorlesen mit der Stimme des Handys. Im Hoermodus: Frage, Pause zum Nachdenken, Antwort. */
  var hoert = null; function sprich(l, pause, fertig) {
    if (!window.speechSynthesis) { melde("Dieses Gerät kann nicht vorlesen.", true); return; } schweig(); var lauf = hoert = {}, i = 0, st = speechSynthesis.getVoices().filter(function (v) { return /^de/i.test(v.lang); })[0];
    (function weiter() { if (hoert !== lauf) { return; } if (i >= l.length) { hoert = null; if (fertig) { fertig(); } return; } var u = new SpeechSynthesisUtterance(l[i]); u.lang = "de-DE"; if (st) { u.voice = st; } u.onend = function () { i++; setTimeout(weiter, pause && i % 2 ? pause : 350); }; u.onerror = function () { hoert = null; if (fertig) { fertig(); } }; S.stimme = u; speechSynthesis.speak(u); if (pause) { c.setzeLive("l-hoer", (Math.floor(i / 2) + 1) + " von " + l.length / 2 + ": " + l[i - i % 2]); } })();
  }
  function schweig() { hoert = null; if (window.speechSynthesis) { speechSynthesis.cancel(); } }
  function hoeren(k) { if (S.hoert) { schweig(); S.hoert = false; c.zeichne(true); return; } S.hoert = true; c.zeichne(true); var l = []; k.slice(0, 40).forEach(function (x) { l.push(x.f.replace(/____/g, "welches Jahr"), x.a); }); sprich(l, 4000, function () { S.hoert = false; c.zeichne(true); }); }

  /* ---------- Zusammenfassung und Lernplan ---------- */
  function fasseZusammen(d) {
    if (!kiDa()) { d.kurz = HWL.kernsaetze(d.text, 10).map(function (x) { return "- " + x.t + (x.s ? " (Seite " + x.s + ")" : ""); }).join("\n"); d.kurzVon = ""; sichern(); c.zeichne(true); return; }
    var teile = [], von = "", st = null; function runde(i) { return ki(function (v) { st = st || HWL.stuecke(d.text, Math.min(24000, Math.max(4000, (v.kontext || 9000) - 2500))).slice(0, 4); return HWL.kurzAuftrag(st[i]) + "\n" + HWP.stilText(c.Z()); }, "Fasst zusammen" + (i ? ", Teil " + (i + 1) : "") + " …", true).then(function (r) { teile.push(r.text.replace(/\*\*/g, "").trim()); von = r.von; if (st && i + 1 < st.length) { return runde(i + 1); } }); }
    runde(0).then(function () { d.kurz = teile.join("\n\n"); d.kurzVon = von; d.kurzHin = HWL.fremdeZahlen(d.kurz, d.text); sichern(); c.zeichne(true); }, function (e) { melde(c.fehlerText(e), true); });
  }
  function lernplan() {
    var p = HWL.plan(LS.karten, Date.now(), pruefTag()), h = HWL.tag(Date.now()), W = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], max = Math.max.apply(null, p.map(function (x) { return x.neu + x.alt; }).concat([1])); if (!LS.karten.length) { return null; }
    return el("details", { "class": "karte", id: "l-plan" }, [el("summary", {}, [el("strong", { text: pruefTag() > h ? "Lernplan bis zur Prüfung" : "Die nächsten zwei Wochen" })]), el("p", { "class": "leise klein-text", text: "Gerechnet, wenn du jede Karte weißt. Was du nicht weißt, kommt dazu." })].concat(p.slice(0, 14).map(function (x) { var n = x.neu + x.alt, t = new Date(x.tag * 86400000 + 43200000), b = el("span", { "class": "plan-balken" }); b.style.width = Math.round(n / max * 100) + "%"; return el("div", { "class": "plan-tag" }, [el("span", { "class": "klein-text", text: x.tag === h ? "Heute" : W[t.getUTCDay()] + " " + t.getUTCDate() + "." + (t.getUTCMonth() + 1) + "." }), el("span", { "class": "plan-spur" }, [b]), el("span", { "class": "leise klein-text", text: n ? n + " (" + Math.max(1, Math.round(n * 25 / 60)) + " Min.)" : "frei" })]); })));
  }

  /* ---------- Fragen an die Unterlagen ---------- */
  function frageKarte(docs) {
    var k = [el("h3", { text: "Frag deine Unterlagen" }), feld("l-frage", "Frage", "", { wert: S.frage, placeholder: "Was sagt das Skript über …?", merke: function (t) { S.frage = t; } })];
    if (S.laeuft) { return el("div", { "class": "karte" }, k); }
    k.push(el("div", { "class": "zeile" }, [knopf("Stellen finden", function () { S.frage = c.wert("l-frage"); S.stellen = HWL.suche(docs, S.frage, 5); S.antwort = ""; S.hin = []; melde(S.stellen.length ? "" : "Dazu steht nichts in deinen Unterlagen."); }, "klein"), kiDa() ? knopf("Antwort mit KI", function () {
      S.frage = c.wert("l-frage"); S.stellen = HWL.suche(docs, S.frage, 6); S.antwort = ""; S.hin = []; if (!S.stellen.length) { melde("Dazu steht nichts in deinen Unterlagen."); return; }
      var st = S.stellen; ki(HWL.frageAuftrag(S.frage, st), "Liest die passenden Stellen …", true).then(function (r) { S.antwort = r.text; S.von = r.von; S.hin = HWL.frageCheck(r.text, st); c.zeichne(true); }, function (e) { melde(c.fehlerText(e), true); });
    }, "haupt klein") : null]));
    if (S.antwort) { k.push(el("div", { "class": "blase", id: "l-ki", text: S.antwort })); k.push(el("p", { "class": "leise klein-text", text: "Antwort von " + S.von + ". " + (S.hin.length ? "" : "Alle Nummern und Zahlen darin habe ich mit den Stellen verglichen.") })); if (S.hin.length) { k.push(el("p", { "class": "klein-text warn-text", id: "l-hin", text: "Prüf das nach: " + S.hin.join(" ") })); } }
    S.stellen.forEach(function (x, i) { k.push(el("div", { "class": "verbindung" }, [el("strong", { "class": "block klein-text", text: "[" + (i + 1) + "] " + x.name + (x.s ? ", Seite " + x.s : "") }), el("p", { "class": "klein-text", text: x.t })])); });
    return el("div", { "class": "karte", id: "l-fragen" }, k);
  }

  /* ---------- Eine Unterlage ---------- */
  function zeigeDoc(d) {
    var k = karten(d.id), f = HWL.heute(LS.karten, Date.now(), d.id, pruefTag()).length, out = [];
    out.push(el("h2", { text: d.name })); out = out.concat(meldungen()); if (S.laeuft) { out.push(arbeitet()); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: zahl(k.length, "Karteikarte", "Karteikarten") }), el("p", { "class": "leise klein-text", text: k.length ? f + " heute dran, " + HWL.sitzt(k) + " % sitzen." : "Noch keine Karten." }), k.length ? el("div", { "class": "zeile" }, [knopf("Lernen", function () { starteUeben(d.id); }, "haupt klein", !f), knopf("Probeprüfung", function () { starteUeben(d.id, true); }, "klein")]) : null,
      kiDa() ? kiHinweis("Die KI liest die Unterlage und macht Karten. Jede Karte braucht eine Stelle im Text, sonst werfe ich sie weg.") : el("p", { "class": "leise klein-text", text: "Mit einer KI bekommst du mehr und bessere Karten." }),
      kiDa() ? knopf("Karten mit KI machen", function () { neueKarten(d); }, "klein", !!S.laeuft) : el("a", { "class": "app-link", href: "#ki", text: "KI verbinden" })]));
    if (d.mit && !S.laeuft) { out.push(el("div", { "class": "karte", id: "l-mit" }, [el("h3", { text: "Mitschrift" }), el("p", { "class": "leise klein-text", text: d.roh ? "Geordnet von " + d.ordVon + ". Die erste Abschrift ist noch da." : kiDa() ? "Die KI macht daraus einen lesbaren Text und verbessert falsch gehörte Fachwörter." : "Mit einer KI wird daraus ein lesbarer Text." }), d.roh ? knopf("Zurück zur ersten Abschrift", function () { d.text = d.roh; d.roh = ""; sichern(); c.zeichne(true); }, "klein") : kiDa() ? knopf("Mitschrift ordnen", function () { ordneMit(d); }, "haupt klein") : null])); }
    out.push(el("div", { "class": "karte", id: "l-kurz-karte" }, [el("h3", { text: "Zusammenfassung" }), d.kurz ? el("div", { "class": "lern-kurz", id: "l-kurz", text: d.kurz }) : el("p", { "class": "leise klein-text", text: kiDa() ? "Die KI fasst nur zusammen, was im Text steht. Zahlen prüfe ich nach." : "Ohne KI zeige ich dir die wichtigsten Sätze wörtlich." }), d.kurz ? el("p", { "class": "leise klein-text", text: d.kurzVon ? "Von " + d.kurzVon + (d.kurzHin && d.kurzHin.length ? "." : ". Alle Zahlen darin stehen auch im Text.") : "Wörtlich aus dem Text, nach Häufigkeit der Fachwörter ausgewählt." }) : null, d.kurzHin && d.kurzHin.length ? el("p", { "class": "warn-text klein-text", text: "Diese Zahlen stehen nicht im Text: " + d.kurzHin.join(", ") }) : null, S.laeuft ? null : el("div", { "class": "zeile" }, [knopf(d.kurz ? "Neu" : "Zusammenfassen", function () { fasseZusammen(d); }, "klein"), d.kurz ? knopf(S.liest ? "Stopp" : "Vorlesen", function () { if (S.liest) { schweig(); S.liest = false; c.zeichne(true); return; } S.liest = true; c.zeichne(true); sprich(d.kurz.split(/\n+/).map(function (z) { return z.replace(/^[#\-•\s]+/, ""); }).filter(Boolean), 0, function () { S.liest = false; c.zeichne(true); }); }, "klein") : null, d.kurz && d.kurzVon ? c.chips(function () { fasseZusammen(d); }) : null])]));
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Eigene Karte schreiben" }), feld("l-kf", "Frage", ""), feld("l-ka", "Antwort", "", { type: "textarea", rows: "2" }), knopf("Karte speichern", function () { var a = c.wert("l-kf").replace(/^\s+|\s+$/g, ""), b = c.wert("l-ka").replace(/^\s+|\s+$/g, ""); if (!a || !b) { melde("Es fehlt noch Frage oder Antwort.", true); return; } LS.karten.push(HWL.neu({ f: a, a: b }, d.id, Date.now())); sichern(); S.meldung = "Karte gespeichert."; S.fehler = ""; c.zeichne(); }, "klein")]));
    out.push(frageKarte([d]));
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Text ansehen" }), el("div", { "class": "lern-text", text: d.text.slice(0, 60000) + (d.text.length > 60000 ? "\n…" : "") })]));
    out.push(knopf(S.nochmal === d.id ? "Noch einmal tippen: Unterlage und ihre Karten löschen" : "Unterlage löschen", function () { if (S.nochmal !== d.id) { S.nochmal = d.id; c.zeichne(true); return; } LS.docs = LS.docs.filter(function (x) { return x.id !== d.id; }); LS.karten = LS.karten.filter(function (x) { return x.q !== d.id; }); LS.belege = LS.belege.filter(function (x) { return x.doc !== d.id || x.art === "eigen"; }); S.nochmal = ""; S.sicht = ""; sichern(); melde("Gelöscht."); }, "leicht"));
    return out;
  }

  function sicherungLaden(f) { f.text().then(function (t) { var j = JSON.parse(t); if (j.art !== "workmax-lernraum") { throw new Error("x"); } var n = leer(j.daten), da = {}; ["docs", "karten", "texte", "arbeiten", "knoepfe"].forEach(function (w) { da = {}; LS[w].forEach(function (x) { da[x.id] = 1; }); n[w].forEach(function (x) { if (x && x.id && !da[x.id]) { LS[w].push(x); } }); }); LS.pruefung = LS.pruefung || n.pruefung; sichern(); melde("Sicherung geladen. Nichts wurde überschrieben."); }).then(null, function () { melde("Das ist keine Sicherung aus dem Lernraum.", true); }); }
  function zeigeLernen() {
    if (!geladen) { return [el("p", { "class": "leise", text: "Lädt …" })]; }
    if (S.sicht === "ueben") { return ueben(); } if (S.sicht === "doc" && doc(S.doc)) { return zeigeDoc(doc(S.doc)); } if (S.sicht === "mitschrift") { var ms = MIT.zeige(); if (ms) { return ms; } S.sicht = ""; }
    var f = HWL.heute(LS.karten, Date.now(), "", pruefTag()).length, out = [], pt = pruefTag(), tage = pt ? pt - HWL.tag(Date.now()) : 0, wahl = el("input", { type: "file", id: "l-datei", multiple: "multiple", accept: ".pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.html,application/pdf,text/plain,image/*", hidden: "hidden" }), lade = el("input", { type: "file", id: "l-lade", accept: ".json,application/json", hidden: "hidden" });
    wahl.addEventListener("change", function () { dateien(wahl.files); wahl.value = ""; }); lade.addEventListener("change", function () { if (lade.files[0]) { sicherungLaden(lade.files[0]); } });
    out = out.concat(meldungen());
    if (LS.karten.length) { out.push(el("div", { "class": "karte lern-heute" }, [el("h2", { text: f ? zahl(f, "Karte ist", "Karten sind") + " heute dran" : "Heute ist alles gelernt" }), el("p", { "class": "leise klein-text", text: HWL.sitzt(LS.karten) + " % von " + LS.karten.length + " Karten sitzen." + (tage > 0 ? " Noch " + zahl(tage, "Tag", "Tage") + " bis zur Prüfung." : "") }), el("div", { "class": "zeile" }, [knopf("Jetzt lernen", function () { starteUeben(""); }, "haupt", !f), knopf("Probeprüfung", function () { starteUeben("", true); }, ""), knopf(S.hoert ? "Stopp" : "Anhören", function () { hoeren(HWL.heute(LS.karten, Date.now(), "", pruefTag()).concat(LS.karten).filter(function (x, i, l) { return l.indexOf(x) === i; })); }, "")]), S.hoert ? el("p", { "class": "klein-text", id: "l-hoer", text: "…" }) : null])); out.push(lernplan()); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: LS.docs.length ? "Neue Unterlage" : "Lade dein Skript, Folien oder Fotos davon" }), LS.docs.length ? null : el("p", { "class": "leise", text: "Ich mache daraus Karteikarten, frage dich ab und finde Stellen wieder. Alles bleibt auf diesem Gerät." }), wahl, knopf("Datei wählen", function () { wahl.click(); }, LS.docs.length ? "klein" : "haupt"),
      el("details", {}, [el("summary", { text: "Oder Text einfügen" }), feld("l-titel", "Titel", "", { wert: S.titel, merke: function (t) { S.titel = t; } }), feld("l-text", "Text", "", { type: "textarea", wert: S.text, merke: function (t) { S.text = t; } }), knopf("Übernehmen", function () { var t = c.wert("l-text"); if (t.replace(/\s/g, "").length < 40) { melde("Das ist zu wenig Text.", true); return; } aufnehmen(c.wert("l-titel") || t.slice(0, 40), t); }, "klein")])]));
    out.push(MIT.karte());
    if (LS.docs.length) { out.push(el("div", { "class": "liste-kopf" }, [el("span", { text: "Deine Unterlagen" })])); out.push(el("div", { "class": "liste", id: "l-docs" }, LS.docs.map(function (d) { var n = karten(d.id), h = HWL.heute(LS.karten, Date.now(), d.id, pruefTag()).length; return el("button", { type: "button", "class": "lern-zeile", klick: function () { S.doc = d.id; S.sicht = "doc"; S.stellen = []; S.antwort = ""; S.frage = ""; S.meldung = S.fehler = ""; c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: d.name }), el("span", { "class": "zeile-unter", text: zahl(n.length, "Karte", "Karten") + (h ? ", " + h + " heute dran" : "") })]); }))); out.push(frageKarte(LS.docs)); }
    if (LS.docs.length) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Prüfungstag und Sicherung" }), feld("l-pruefung", "Wann ist die Prüfung?", "(dann plane ich die Wiederholungen davor)", { type: "date", wert: LS.pruefung }), el("div", { "class": "zeile" }, [knopf("Tag speichern", function () { LS.pruefung = c.wert("l-pruefung"); sichern(); melde("Gespeichert."); }, "klein"), LS.pruefung ? knopf("In den Kalender", function () { var t = new Date(LS.pruefung + "T08:00:00").getTime(); teilen(FBKoennen.ics({ start: t, titel: "Prüfung" }, Date.now()), "Pruefung.ics", "text/calendar"); }, "klein") : null,
      LS.pruefung ? el("a", { "class": "app-link", id: "l-gkal", target: "_blank", rel: "noopener noreferrer", href: FBKoennen.googleKalender({ start: new Date(LS.pruefung + "T08:00:00").getTime(), titel: "Prüfung", dauer: 120 }), text: "In Google Kalender" }) : null]), lade, el("div", { "class": "zeile" }, [knopf("Lernraum sichern", function () { teilen(JSON.stringify({ art: "workmax-lernraum", v: 1, daten: LS }), "TARAMAX Lernraum.json", "application/json"); }, "klein"), knopf("Sicherung laden", function () { lade.click(); }, "klein")])])); }
    else { out.push(lade); out.push(knopf("Sicherung laden", function () { lade.click(); }, "leicht")); }
    return out;
  }

  /* ---------- Schreibtisch: Text schreiben, pruefen, als Word oder Folien mitnehmen ---------- */
  function text() { for (var i = 0; i < LS.texte.length; i++) { if (LS.texte[i].id === T.id) { return LS.texte[i]; } } return null; }
  function neuerText(o) { var p = c.Z().profil || {}, x = { id: "t" + Date.now().toString(36), titel: o && o.titel || "", text: o && o.text || "", feld: { hochschule: p.hochschule || "", fach: p.studiengang || "", name: p.name || "", kurs: "", dozent: "", matrikel: "", abgabe: o && o.frist ? o.frist.split("-").reverse().join(".") : "" }, zeit: Date.now() }; LS.texte.unshift(x); T.id = x.id; T.meldung = ""; sichern(); c.zeichne(); return x; }
  var FELD = [["hochschule", "Hochschule"], ["fach", "Studiengang"], ["kurs", "Kurs"], ["dozent", "Lehrperson"], ["name", "Name"], ["matrikel", "Matrikelnummer"], ["abgabe", "Abgabe"]];
  function sag(t) { T.meldung = t; c.zeichne(true); }
  function zeigeTisch() {
    if (!geladen) { return [el("p", { "class": "leise", text: "Lädt …" })]; } var x = text(), out = [];
    if (!x) {
      out.push(el("p", { "class": "leise", text: "Hier schreibst du deine Arbeit oder fügst sie ein. Mitnehmen kannst du sie als Word-Datei mit Titelblatt und Verzeichnis oder als Folien." })); out.push(knopf("Neuer Text", function () { neuerText(); }, "haupt"));
      if (LS.texte.length) { out.push(el("div", { "class": "liste" }, LS.texte.map(function (y) { return el("button", { type: "button", "class": "lern-zeile", klick: function () { T.id = y.id; T.meldung = ""; c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: y.titel || "Ohne Titel" }), el("span", { "class": "zeile-unter", text: zahl(HWT.woerter ? HWT.woerter(y.text) : (y.text.match(/\S+/g) || []).length, "Wort", "Wörter") })]); }))); }
      out.push(diagramm()); return out;
    }
    var spaeter; function halte() { clearTimeout(spaeter); spaeter = setTimeout(sichern, 500); }
    out.push(el("p", { "class": "klein-text", id: "t-meldung", role: "status", text: T.meldung, hidden: T.meldung ? null : "hidden" })); if (S.fehler) { out.push(el("p", { "class": "fehler-text", text: S.fehler })); } if (S.laeuft) { out.push(arbeitet()); }
    out.push(feld("t-titel", "Titel", "", { wert: x.titel, merke: function (t) { x.titel = t; halte(); } }));
    out.push(feld("t-text", "Text", "", { type: "textarea", "class": "tisch-text", rows: "14", wert: x.text, placeholder: "# Einleitung\nHier beginnt dein Text …", merke: function (t) { x.text = t; halte(); c.setzeLive("t-zahl", (t.match(/\S+/g) || []).length + " Wörter"); } }));
    out.push(el("p", { "class": "leise klein-text" }, [el("span", { id: "t-zahl", text: (x.text.match(/\S+/g) || []).length + " Wörter" }), " · Überschrift: # davor, Unterpunkt: ##"]));
    out.push(knopf("Fußnote einfügen", function () { var t = document.getElementById("t-text"), a = t.selectionEnd || x.text.length, n = "[^Text der Fußnote]"; x.text = x.text.slice(0, a) + n + x.text.slice(a); halte(); c.zeichne(true); var u = document.getElementById("t-text"); u.value = x.text; u.focus(); try { u.setSelectionRange(a + 2, a + n.length - 1); } catch (e) {} }, "klein"));
    out.push(el("div", { "class": "zeile" }, [knopf("Als Word-Datei", function () { if (!x.text.replace(/\s/g, "")) { sag("Der Text ist noch leer."); return; } teilen(HWL.word({ text: x.text, titel: x.titel, layout: HWU.layout(c.Z().profil.regeln, c.Z().profil.profil_id, HW.PROFILE), verzeichnis: true, titelblatt: FELD.map(function (f) { return [f[0] === "hochschule" || f[0] === "fach" ? "oben" : f[1], x.feld[f[0]]]; }) }, FBMehr), (x.titel || "Arbeit").slice(0, 60) + ".docx", WORT + "wordprocessingml.document"); }, "haupt klein"),
      knopf("Als Folien", function () { if (!/^#/m.test(x.text)) { sag("Folien brauchen Überschriften: Jede Zeile mit # am Anfang wird eine Folie."); return; } var r = FBKoennen.pptx((x.titel ? "# " + x.titel + "\n" : "") + x.text, FBMehr.zip); teilen(r.inhalt, (x.titel || "Folien").slice(0, 60) + ".pptx", WORT + "presentationml.presentation"); }, "klein"), knopf("Prüfen", function () { c.pruefe(x.text); }, "klein"), knopf("Auf Plagiat prüfen", function () { sichern(); c.plagiat("t:" + x.id); }, "klein")]));
    if (kiDa() && !S.laeuft) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Folien aus dem Text machen lassen" }), kiHinweis("Die KI fasst deinen Text zu Folien zusammen. Es entsteht ein neuer Text, dein alter bleibt."), knopf("Folien entwerfen", function () { if (x.text.length < 300) { sag("Dafür ist der Text noch zu kurz."); return; } var t0 = x.titel; ki(function (v) { return "Mach aus dem TEXT eine Präsentation für ein Referat: 6 bis 10 Folien. Nur Inhalte aus dem TEXT, keine neuen Fakten.\nFORM: Jede Folie beginnt mit „# Titel“, darunter höchstens 5 kurze Stichpunkte mit „- “, dann eine Zeile „Notiz: “ mit zwei Sätzen zum Sprechen. Sonst nichts.\n\nTEXT:\n" + x.text.slice(0, Math.max(3000, (v.kontext || 8000) - 2000)); }, "Entwirft Folien …", true).then(function (r) { neuerText({ titel: (t0 || "Referat") + " – Folien", text: r.text.replace(/^```\w*|```$/gm, "") }); sag("Entwurf von " + r.von + ". Lies ihn durch, dann „Als Folien“."); }, function (e) { S.fehler = c.fehlerText(e); c.zeichne(true); }); }, "klein")])); }
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Titelblatt ausfüllen" })].concat(FELD.map(function (f) { return feld("t-" + f[0], f[1], "", { wert: x.feld[f[0]] || "", merke: function (t) { x.feld[f[0]] = t; halte(); } }); }))));
    out.push(el("p", { "class": "leise klein-text", text: (function () { var L = HWU.layout(c.Z().profil.regeln, c.Z().profil.profil_id, HW.PROFILE); return "Word-Datei mit " + (L.schrift === "serif" ? "Times New Roman " : "Arial ") + L.pt + ", Zeilenabstand " + String(L.zeile).replace(".", ",") + ", Rand links " + String(L.rand.l).replace(".", ",") + " und rechts " + String(L.rand.r).replace(".", ",") + " cm" + ((c.Z().profil.regeln || []).length ? " (aus deinem Leitfaden)" : " (üblich, noch nicht von deiner Hochschule)") + ". Schau sie dir vor der Abgabe an."; })() }));
    out.push(el("div", { "class": "zeile" }, [knopf("Alle Texte", function () { T.id = ""; T.weg = ""; T.meldung = ""; c.zeichne(); }, "klein"), knopf(T.weg === x.id ? "Noch einmal tippen zum Löschen" : "Text löschen", function () { if (T.weg !== x.id) { T.weg = x.id; c.zeichne(true); return; } LS.texte = LS.texte.filter(function (y) { return y.id !== x.id; }); T.id = T.weg = ""; sichern(); c.zeichne(); }, "leicht")]));
    return out;
  }
  /* Zahlen auswerten: der Code rechnet, nicht die KI */
  var DG = { t: "", erg: null, svg: "" };
  function diagramm() {
    var k = [el("summary", { text: "Tabelle auswerten und Diagramm" }), el("p", { "class": "leise klein-text", text: "Zum Beispiel für eine Umfrage: Füge eine Tabelle ein, erste Zeile mit den Namen der Spalten." }), feld("d-t", "Tabelle", "", { type: "textarea", rows: "4", wert: DG.t, placeholder: "Antwort;Anzahl\nJa;24\nNein;11", merke: function (t) { DG.t = t; } }), knopf("Auswerten", function () { DG.t = c.wert("d-t"); DG.erg = FBKoennen.auswerten(DG.t); DG.svg = ""; if (DG.erg) { var d = DG.erg.daten, zi = -1; d.kopf.forEach(function (x, i) { if (zi < 0 && i && d.zeilen.every(function (z) { return FBKoennen.zahl(z[i]) !== null; })) { zi = i; } }); if (zi > 0 && d.zeilen.length < 13) { DG.svg = FBKoennen.dia({ art: "balken", titel: d.kopf[zi], einheit: "", x: [], reihen: d.zeilen.map(function (z) { return { n: z[0], w: [FBKoennen.zahl(z[zi])] }; }) }).replace(/#f4efe9/g, "#222222").replace(/#a59a8e/g, "#555555").replace(/#4a443e/g, "#cccccc"); } } DG.offen = true; c.zeichne(true); }, "klein")];
    if (DG.offen && !DG.erg) { k.push(el("p", { "class": "fehler-text", text: "Das erkenne ich nicht als Tabelle." })); } if (DG.erg) { k.push(el("div", { "class": "blase", id: "d-erg", text: DG.erg.text })); } if (DG.svg) { var b = new Image(); b.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DG.svg); b.alt = "Diagramm"; b.className = "dia-bild"; k.push(b); k.push(knopf("Als Bild sichern", function () { var i = new Image(); i.onload = function () { var cv = document.createElement("canvas"), v = (DG.svg.match(/viewBox="0 0 (\d+) (\d+)/) || [0, 340, 200]); cv.width = v[1] * 4; cv.height = v[2] * 4; var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(i, 0, 0, cv.width, cv.height); cv.toBlob(function (x) { teilen(x, "Diagramm.png", "image/png"); }); }; i.src = b.src; }, "klein")); } var d = el("details", { "class": "karte" }, k); if (DG.offen) { d.setAttribute("open", "open"); } return d;
  }
  function zurueck(s) { schweig(); S.hoert = S.liest = false; S.erkl = null; if (s === "lernen" && S.sicht) { if (S.stopp) { S.stopp.abort(); } S.sicht = ""; S.meldung = S.fehler = ""; c.zeichne(); return true; } if (s === "schreibtisch" && T.id) { T.id = ""; c.zeichne(); return true; } return false; }
  /* Ort lesen (ohne u) oder wieder aufsuchen (mit u), siehe wege.js */
  function ort(s, u) {
    if (!u) { if (s === "schreibtisch") { return text() ? { id: T.id } : {}; } return S.sicht === "doc" ? doc(S.doc) ? { sicht: "doc", doc: S.doc } : {} : S.sicht ? { sicht: S.sicht } : {}; }
    schweig(); S.hoert = S.liest = false; S.erkl = null; if (s === "schreibtisch") { T.id = u.id || ""; T.meldung = ""; return u; }
    var neu = u.sicht === "ueben" && !S.reihe.length ? "" : u.sicht || ""; if (neu !== S.sicht && S.stopp) { S.stopp.abort(); } S.sicht = neu; if (u.doc) { S.doc = u.doc; } S.meldung = S.fehler = ""; return u;
  }
  function ortName(s, u) { if (s === "schreibtisch") { var x = u.id && text(); return x ? x.titel || "Text ohne Titel" : ""; } var d = u.sicht === "doc" && doc(u.doc); return d ? d.name : u.sicht === "ueben" ? "Karten üben" : u.sicht === "mitschrift" ? "Mitschreiben" : ""; }
  return { ort: ort, ortName: ortName, mit: MIT, lernen: zeigeLernen, schreibtisch: zeigeTisch, zurueck: zurueck, uebt: function () { return S.sicht === "ueben"; }, faellig: function () { return HWL.heute(LS.karten, Date.now(), "", pruefTag()).length; }, daten: function () { return LS; }, ablegen: ablegen, geladen: function () { return geladen; }, setze: function (x) { LS = leer(x); S.sicht = ""; T.id = ""; return sichern(); }, sichern: sichern, leeren: function () { schweig(); LS = leer(); S.sicht = ""; S.doc = ""; T.id = ""; return sichern(); }, neuerText: neuerText, oeffneText: function (id) { T.id = id; T.meldung = ""; }, kiText: kiText, kiDa: kiDa, liesDatei: liesDatei, test: { S: S, T: T, mit: MIT, zurueck: zurueck, daten: function () { return LS; }, aufnehmen: aufnehmen, sichern: sichern } };
}
