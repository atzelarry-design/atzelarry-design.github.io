/* WORK-MAX – Lernraum und Schreibtisch, Oberflaeche. Rechnet mit HWL (lernen.js), liest Dateien mit FBDateien, schreibt Word und Folien.
   Unterlagen, Karten und Texte liegen nur auf diesem Geraet (IndexedDB). An eine KI geht etwas erst nach einem Tipp, ohne Namen, Mail und Telefon. */
function HWL_UI(c) {
  "use strict";
  var el = c.el, knopf = c.knopf, feld = c.feld, LS = null, geladen = false, DB = null, WORT = "application/vnd.openxmlformats-officedocument.";
  var S = { sicht: "", doc: "", reihe: [], i: 0, offen: false, eigen: "", ziel: 0, richtig: 0, frage: "", antwort: "", stellen: [], hin: [], von: "", laeuft: "", meldung: "", fehler: "", text: "", titel: "", nochmal: "", stopp: null }, T = { id: "", meldung: "", weg: "" };

  /* ---------- Speicher ---------- */
  function db() { return DB || (DB = new Promise(function (ok, nein) { var r = indexedDB.open("workmax-lernraum", 1); r.onupgradeneeded = function () { r.result.createObjectStore("x"); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nein(r.error); }; })); }
  function lies() { return db().then(function (d) { return new Promise(function (ok, nein) { var r = d.transaction("x").objectStore("x").get("alles"); r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nein(r.error); }; }); }); }
  var schlange = Promise.resolve(), gesichert = true;
  function sichern() { schlange = schlange.then(db).then(function (d) { return new Promise(function (ok, nein) { var t = d.transaction("x", "readwrite"); t.objectStore("x").put(LS, "alles"); t.oncomplete = ok; t.onerror = t.onabort = function () { nein(t.error); }; }); }).then(function () { gesichert = true; }, function () { if (gesichert) { gesichert = false; S.fehler = "Das Gerät konnte gerade nicht speichern. Mach unten eine Sicherung."; c.zeichne(true); } }); return schlange; }
  function leer(x) { x = x || {}; return { docs: x.docs || [], karten: x.karten || [], texte: x.texte || [], pruefung: x.pruefung || "" }; }
  LS = leer(); lies().then(function (x) { LS = leer(x); geladen = true; if (/^(lernen|schreibtisch|start)$/.test(c.seite())) { c.zeichne(true); } }, function () { geladen = true; gesichert = false; });
  function doc(id) { for (var i = 0; i < LS.docs.length; i++) { if (LS.docs[i].id === id) { return LS.docs[i]; } } return null; }
  function karten(id) { return id ? LS.karten.filter(function (k) { return k.q === id; }) : LS.karten; }
  function pruefTag() { return LS.pruefung ? HWL.tag(new Date(LS.pruefung + "T12:00:00").getTime()) : 0; }
  function zahl(n, ein, viele) { return n + " " + (n === 1 ? ein : viele); }

  function teilen(inhalt, name, typ) {
    name = name.replace(/[^\wäöüÄÖÜß .\-]+/g, " ").replace(/\s+/g, " ").replace(/^ | $/g, ""); var f = null; try { f = new File([inhalt], name, { type: typ }); } catch (e) {}
    function laden() { c.dateiHerunterladen(name, inhalt, typ); }
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).then(null, function (e) { if (!e || e.name !== "AbortError") { laden(); } }); } else { laden(); }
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
  function kiDa() { return HWK.kandidaten().length > 0; }
  function kiHinweis(was) { var k = HWK.kandidaten()[0]; return k ? el("p", { "class": "leise klein-text", text: was + " Der Text geht dafür an eine verbundene KI, zuerst an: " + k.name + " (" + k.privatText + "). Dein Name, Mail-Adressen und Telefonnummern bleiben hier." }) : null; }
  function arbeitet() { return el("div", { "class": "karte" }, [el("p", { id: "l-status", text: S.laeuft }), el("div", { "class": "blase", id: "l-live", text: "…" }), knopf("Anhalten", function () { if (S.stopp) { S.stopp.abort(); } }, "stop klein")]); }

  /* ---------- Unterlagen aufnehmen ---------- */
  function aufnehmen(name, text, hin) {
    var id = HWL.id(name + text.length + text.slice(0, 500)); if (doc(id)) { S.doc = id; S.sicht = "doc"; melde("Diese Unterlage ist schon da."); return; }
    LS.docs.unshift({ id: id, name: name, text: text, zeit: Date.now() }); var neu = HWL.kartenOhneKi(text, 60).map(function (k) { return HWL.neu(k, id, Date.now()); }); LS.karten = LS.karten.concat(neu); sichern();
    S.doc = id; S.sicht = "doc"; S.text = ""; S.titel = "";
    melde((neu.length ? zahl(neu.length, "Karte", "Karten") + " gleich aus dem Text gemacht." : "Gespeichert. Von selbst habe ich keine klaren Begriffe gefunden. Mit einer KI werden daraus Karten.") + (hin ? " " + hin : ""));
  }
  function dateien(liste) {
    var l = Array.prototype.slice.call(liste || []), i = 0; if (!l.length) { return; }
    (function weiter() {
      var f = l[i++]; if (!f) { return; } if (f.size > 60e6) { melde("„" + f.name + "“ ist größer als 60 MB. Das schafft das Handy nicht.", true); return; }
      melde("Liest „" + f.name + "“ …"); var name = f.name.replace(/\.[^.]+$/, "");
      var p = FBDateien.art(f.name) ? f.arrayBuffer ? f.arrayBuffer() : new Response(f).arrayBuffer() : /\.(txt|md|csv|html?)$/i.test(f.name) || /^text\//.test(f.type) ? f.text ? f.text() : new Response(f).text() : null;
      if (!p) { melde("„" + f.name + "“ kann ich nicht lesen. Es gehen PDF, Word, PowerPoint, Excel und Textdateien.", true); return; }
      p.then(function (x) { return typeof x === "string" ? { text: /<\/(p|div|body)>/i.test(x) ? x.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, "\n") : x } : FBDateien.lesen(f.name, x); }).then(function (r) {
        if (r.daten) { melde("„" + f.name + "“ besteht nur aus Bildern. Öffne es in der App „Dateien“, halte den Text gedrückt, kopiere ihn und füge ihn hier ein.", true); return; }
        if (!r.text.replace(/\s/g, "")) { melde("In „" + f.name + "“ steht kein Text.", true); return; } aufnehmen(name, r.text, r.hinweis); weiter();
      }, function (e) { melde("„" + f.name + "“: " + (e && e.message || "ließ sich nicht lesen."), true); });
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
  function starteUeben(quelle, alle) { var k = alle ? karten(quelle).slice().sort(function (a, b) { return a.fach - b.fach || (Math.random() - 0.5); }).slice(0, 20) : HWL.faellig(LS.karten, Date.now(), quelle).slice(0, 30); if (!k.length) { return; } S.pruefung = !!alle; S.reihe = k.map(function (x) { return x.id; }); S.i = 0; S.offen = false; S.eigen = ""; S.richtig = 0; S.sicht = "ueben"; S.meldung = S.fehler = ""; c.zeichne(); }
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
      out.push(el("div", { "class": "lern-wahl" }, [knopf("Nein", function () { werte(k, "nein"); }, "stop"), knopf("Unsicher", function () { werte(k, "halb"); }, "still"), knopf("Gewusst", function () { werte(k, "ja"); }, "haupt")]));
      out.push(knopf("Diese Karte löschen", function () { if (S.nochmal !== k.id) { S.nochmal = k.id; this.textContent = "Noch einmal tippen zum Löschen"; return; } LS.karten = LS.karten.filter(function (x) { return x.id !== k.id; }); S.nochmal = ""; S.offen = false; sichern(); c.zeichne(); }, "leicht"));
    }
    return out;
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
    var k = karten(d.id), f = HWL.faellig(LS.karten, Date.now(), d.id).length, out = [];
    out.push(el("h2", { text: d.name })); out = out.concat(meldungen()); if (S.laeuft) { out.push(arbeitet()); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: zahl(k.length, "Karteikarte", "Karteikarten") }), el("p", { "class": "leise klein-text", text: k.length ? f + " heute dran, " + HWL.sitzt(k) + " % sitzen." : "Noch keine Karten." }), k.length ? el("div", { "class": "zeile" }, [knopf("Lernen", function () { starteUeben(d.id); }, "haupt klein", !f), knopf("Probeprüfung", function () { starteUeben(d.id, true); }, "klein")]) : null,
      kiDa() ? kiHinweis("Die KI liest die Unterlage und macht Karten. Jede Karte braucht eine Stelle im Text, sonst werfe ich sie weg.") : el("p", { "class": "leise klein-text", text: "Mit einer KI bekommst du mehr und bessere Karten." }),
      kiDa() ? knopf("Karten mit KI machen", function () { neueKarten(d); }, "klein", !!S.laeuft) : el("a", { "class": "app-link", href: "#ki", text: "KI verbinden" })]));
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Eigene Karte schreiben" }), feld("l-kf", "Frage", ""), feld("l-ka", "Antwort", "", { type: "textarea", rows: "2" }), knopf("Karte speichern", function () { var a = c.wert("l-kf").replace(/^\s+|\s+$/g, ""), b = c.wert("l-ka").replace(/^\s+|\s+$/g, ""); if (!a || !b) { melde("Es fehlt noch Frage oder Antwort.", true); return; } LS.karten.push(HWL.neu({ f: a, a: b }, d.id, Date.now())); sichern(); S.meldung = "Karte gespeichert."; S.fehler = ""; c.zeichne(); }, "klein")]));
    out.push(frageKarte([d]));
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Text ansehen" }), el("div", { "class": "lern-text", text: d.text.slice(0, 60000) + (d.text.length > 60000 ? "\n…" : "") })]));
    out.push(knopf(S.nochmal === d.id ? "Noch einmal tippen: Unterlage und ihre Karten löschen" : "Unterlage löschen", function () { if (S.nochmal !== d.id) { S.nochmal = d.id; c.zeichne(true); return; } LS.docs = LS.docs.filter(function (x) { return x.id !== d.id; }); LS.karten = LS.karten.filter(function (x) { return x.q !== d.id; }); S.nochmal = ""; S.sicht = ""; sichern(); melde("Gelöscht."); }, "leicht"));
    return out;
  }

  function sicherungLaden(f) { f.text().then(function (t) { var j = JSON.parse(t); if (j.art !== "workmax-lernraum") { throw new Error("x"); } var n = leer(j.daten), da = {}; ["docs", "karten", "texte"].forEach(function (w) { da = {}; LS[w].forEach(function (x) { da[x.id] = 1; }); n[w].forEach(function (x) { if (x && x.id && !da[x.id]) { LS[w].push(x); } }); }); LS.pruefung = LS.pruefung || n.pruefung; sichern(); melde("Sicherung geladen. Nichts wurde überschrieben."); }).then(null, function () { melde("Das ist keine Sicherung aus dem Lernraum.", true); }); }
  function zeigeLernen() {
    if (!geladen) { return [el("p", { "class": "leise", text: "Lädt …" })]; }
    if (S.sicht === "ueben") { return ueben(); } if (S.sicht === "doc" && doc(S.doc)) { return zeigeDoc(doc(S.doc)); }
    var f = HWL.faellig(LS.karten, Date.now()).length, out = [], pt = pruefTag(), tage = pt ? pt - HWL.tag(Date.now()) : 0, wahl = el("input", { type: "file", id: "l-datei", multiple: "multiple", accept: ".pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.html,application/pdf,text/plain", hidden: "hidden" }), lade = el("input", { type: "file", id: "l-lade", accept: ".json,application/json", hidden: "hidden" });
    wahl.addEventListener("change", function () { dateien(wahl.files); wahl.value = ""; }); lade.addEventListener("change", function () { if (lade.files[0]) { sicherungLaden(lade.files[0]); } });
    out = out.concat(meldungen());
    if (LS.karten.length) { out.push(el("div", { "class": "karte lern-heute" }, [el("h2", { text: f ? zahl(f, "Karte ist", "Karten sind") + " heute dran" : "Heute ist alles gelernt" }), el("p", { "class": "leise klein-text", text: HWL.sitzt(LS.karten) + " % von " + LS.karten.length + " Karten sitzen." + (tage > 0 ? " Noch " + zahl(tage, "Tag", "Tage") + " bis zur Prüfung." : "") }), el("div", { "class": "zeile" }, [knopf("Jetzt lernen", function () { starteUeben(""); }, "haupt", !f), knopf("Probeprüfung", function () { starteUeben("", true); }, "")])])); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: LS.docs.length ? "Neue Unterlage" : "Lade dein Skript, ein Kapitel oder Folien" }), LS.docs.length ? null : el("p", { "class": "leise", text: "Ich mache daraus Karteikarten, frage dich ab und finde Stellen wieder. Alles bleibt auf diesem Gerät." }), wahl, knopf("Datei wählen", function () { wahl.click(); }, LS.docs.length ? "klein" : "haupt"),
      el("details", {}, [el("summary", { text: "Oder Text einfügen" }), feld("l-titel", "Titel", "", { wert: S.titel, merke: function (t) { S.titel = t; } }), feld("l-text", "Text", "", { type: "textarea", wert: S.text, merke: function (t) { S.text = t; } }), knopf("Übernehmen", function () { var t = c.wert("l-text"); if (t.replace(/\s/g, "").length < 40) { melde("Das ist zu wenig Text.", true); return; } aufnehmen(c.wert("l-titel") || t.slice(0, 40), t); }, "klein")])]));
    if (LS.docs.length) { out.push(el("div", { "class": "liste-kopf" }, [el("span", { text: "Deine Unterlagen" })])); out.push(el("div", { "class": "liste", id: "l-docs" }, LS.docs.map(function (d) { var n = karten(d.id), h = HWL.faellig(n, Date.now()).length; return el("button", { type: "button", "class": "lern-zeile", klick: function () { S.doc = d.id; S.sicht = "doc"; S.stellen = []; S.antwort = ""; S.frage = ""; S.meldung = S.fehler = ""; c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: d.name }), el("span", { "class": "zeile-unter", text: zahl(n.length, "Karte", "Karten") + (h ? ", " + h + " heute dran" : "") })]); }))); out.push(frageKarte(LS.docs)); }
    if (LS.docs.length) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Prüfungstag und Sicherung" }), feld("l-pruefung", "Wann ist die Prüfung?", "(dann plane ich die Wiederholungen davor)", { type: "date", wert: LS.pruefung }), el("div", { "class": "zeile" }, [knopf("Tag speichern", function () { LS.pruefung = c.wert("l-pruefung"); sichern(); melde("Gespeichert."); }, "klein"), LS.pruefung ? knopf("In den Kalender", function () { var t = new Date(LS.pruefung + "T08:00:00").getTime(); teilen(FBKoennen.ics({ start: t, titel: "Prüfung" }, Date.now()), "Pruefung.ics", "text/calendar"); }, "klein") : null]), lade, el("div", { "class": "zeile" }, [knopf("Lernraum sichern", function () { teilen(JSON.stringify({ art: "workmax-lernraum", v: 1, daten: LS }), "WORK-MAX Lernraum.json", "application/json"); }, "klein"), knopf("Sicherung laden", function () { lade.click(); }, "klein")])])); }
    else { out.push(lade); out.push(knopf("Sicherung laden", function () { lade.click(); }, "leicht")); }
    return out;
  }

  /* ---------- Schreibtisch: Text schreiben, pruefen, als Word oder Folien mitnehmen ---------- */
  function text() { for (var i = 0; i < LS.texte.length; i++) { if (LS.texte[i].id === T.id) { return LS.texte[i]; } } return null; }
  function neuerText(o) { var p = c.Z().profil || {}, x = { id: "t" + Date.now().toString(36), titel: o && o.titel || "", text: o && o.text || "", feld: { hochschule: p.hochschule || "", fach: p.studiengang || "", name: p.name || "", kurs: "", dozent: "", matrikel: "", abgabe: "" }, zeit: Date.now() }; LS.texte.unshift(x); T.id = x.id; T.meldung = ""; sichern(); c.zeichne(); return x; }
  var FELD = [["hochschule", "Hochschule"], ["fach", "Studiengang"], ["kurs", "Kurs"], ["dozent", "Lehrperson"], ["name", "Name"], ["matrikel", "Matrikelnummer"], ["abgabe", "Abgabe"]];
  function sag(t) { T.meldung = t; c.zeichne(true); }
  function zeigeTisch() {
    if (!geladen) { return [el("p", { "class": "leise", text: "Lädt …" })]; } var x = text(), out = [];
    if (!x) {
      out.push(el("p", { "class": "leise", text: "Hier schreibst du deine Arbeit oder fügst sie ein. Mitnehmen kannst du sie als Word-Datei mit Titelblatt und Verzeichnis oder als Folien." })); out.push(knopf("Neuer Text", function () { neuerText(); }, "haupt"));
      if (LS.texte.length) { out.push(el("div", { "class": "liste" }, LS.texte.map(function (y) { return el("button", { type: "button", "class": "lern-zeile", klick: function () { T.id = y.id; T.meldung = ""; c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: y.titel || "Ohne Titel" }), el("span", { "class": "zeile-unter", text: zahl(HWT.woerter ? HWT.woerter(y.text) : (y.text.match(/\S+/g) || []).length, "Wort", "Wörter") })]); }))); }
      return out;
    }
    var spaeter; function halte() { clearTimeout(spaeter); spaeter = setTimeout(sichern, 500); }
    out.push(el("p", { "class": "klein-text", id: "t-meldung", role: "status", text: T.meldung, hidden: T.meldung ? null : "hidden" })); if (S.fehler) { out.push(el("p", { "class": "fehler-text", text: S.fehler })); } if (S.laeuft) { out.push(arbeitet()); }
    out.push(feld("t-titel", "Titel", "", { wert: x.titel, merke: function (t) { x.titel = t; halte(); } }));
    out.push(feld("t-text", "Text", "", { type: "textarea", "class": "tisch-text", rows: "14", wert: x.text, placeholder: "# Einleitung\nHier beginnt dein Text …", merke: function (t) { x.text = t; halte(); c.setzeLive("t-zahl", (t.match(/\S+/g) || []).length + " Wörter"); } }));
    out.push(el("p", { "class": "leise klein-text" }, [el("span", { id: "t-zahl", text: (x.text.match(/\S+/g) || []).length + " Wörter" }), " · Überschrift: # davor, Unterpunkt: ##"]));
    out.push(el("div", { "class": "zeile" }, [knopf("Als Word-Datei", function () { if (!x.text.replace(/\s/g, "")) { sag("Der Text ist noch leer."); return; } var P = HW.PROFILE[c.Z().profil.profil_id] || {}, fuss = /fu(ß|ss)note|kunstwissenschaft/i.test(String(P.name) + String(P.id)); teilen(HWL.word({ text: x.text, titel: x.titel, schrift: fuss ? "serif" : "sans", verzeichnis: true, titelblatt: FELD.map(function (f) { return [f[0] === "hochschule" || f[0] === "fach" ? "oben" : f[1], x.feld[f[0]]]; }) }, FBMehr), (x.titel || "Arbeit").slice(0, 60) + ".docx", WORT + "wordprocessingml.document"); }, "haupt klein"),
      knopf("Als Folien", function () { if (!/^#/m.test(x.text)) { sag("Folien brauchen Überschriften: Jede Zeile mit # am Anfang wird eine Folie."); return; } var r = FBKoennen.pptx((x.titel ? "# " + x.titel + "\n" : "") + x.text, FBMehr.zip); teilen(r.inhalt, (x.titel || "Folien").slice(0, 60) + ".pptx", WORT + "presentationml.presentation"); }, "klein"), knopf("Prüfen", function () { c.pruefe(x.text); }, "klein")]));
    if (kiDa() && !S.laeuft) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Folien aus dem Text machen lassen" }), kiHinweis("Die KI fasst deinen Text zu Folien zusammen. Es entsteht ein neuer Text, dein alter bleibt."), knopf("Folien entwerfen", function () { if (x.text.length < 300) { sag("Dafür ist der Text noch zu kurz."); return; } var t0 = x.titel; ki(function (v) { return "Mach aus dem TEXT eine Präsentation für ein Referat: 6 bis 10 Folien. Nur Inhalte aus dem TEXT, keine neuen Fakten.\nFORM: Jede Folie beginnt mit „# Titel“, darunter höchstens 5 kurze Stichpunkte mit „- “, dann eine Zeile „Notiz: “ mit zwei Sätzen zum Sprechen. Sonst nichts.\n\nTEXT:\n" + x.text.slice(0, Math.max(3000, (v.kontext || 8000) - 2000)); }, "Entwirft Folien …", true).then(function (r) { neuerText({ titel: (t0 || "Referat") + " – Folien", text: r.text.replace(/^```\w*|```$/gm, "") }); sag("Entwurf von " + r.von + ". Lies ihn durch, dann „Als Folien“."); }, function (e) { S.fehler = c.fehlerText(e); c.zeichne(true); }); }, "klein")])); }
    out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Titelblatt ausfüllen" })].concat(FELD.map(function (f) { return feld("t-" + f[0], f[1], "", { wert: x.feld[f[0]] || "", merke: function (t) { x.feld[f[0]] = t; halte(); } }); }))));
    out.push(el("p", { "class": "leise klein-text", text: "Schau dir die Word-Datei vor der Abgabe an und vergleiche sie mit den Vorgaben deiner Hochschule. Fußnoten setzt du in Word selbst." }));
    out.push(el("div", { "class": "zeile" }, [knopf("Alle Texte", function () { T.id = ""; T.weg = ""; T.meldung = ""; c.zeichne(); }, "klein"), knopf(T.weg === x.id ? "Noch einmal tippen zum Löschen" : "Text löschen", function () { if (T.weg !== x.id) { T.weg = x.id; c.zeichne(true); return; } LS.texte = LS.texte.filter(function (y) { return y.id !== x.id; }); T.id = T.weg = ""; sichern(); c.zeichne(); }, "leicht")]));
    return out;
  }
  function zurueck(s) { if (s === "lernen" && S.sicht) { if (S.stopp) { S.stopp.abort(); } S.sicht = ""; S.meldung = S.fehler = ""; c.zeichne(); return true; } if (s === "schreibtisch" && T.id) { T.id = ""; c.zeichne(); return true; } return false; }
  return { lernen: zeigeLernen, schreibtisch: zeigeTisch, zurueck: zurueck, uebt: function () { return S.sicht === "ueben"; }, faellig: function () { return HWL.faellig(LS.karten, Date.now()).length; }, test: { S: S, T: T, daten: function () { return LS; }, aufnehmen: aufnehmen, sichern: sichern } };
}
