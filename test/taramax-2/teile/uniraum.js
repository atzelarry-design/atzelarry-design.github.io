/* TARAMAX – Meine Uni, Werkstatt, Eigene Knoepfe, Kennenlernen. Oberflaeche zu hochschule.js, boten.js, werkstatt.js, kennen.js. */
function HWU_UI(c, LR) {
  "use strict";
  var el = c.el, knopf = c.knopf, feld = c.feld, U = { text: "", fehler: "", meldung: "", laeuft: "", funde: [], krit: "" }, W = { id: "", kap: -1, laeuft: "", fehler: "", meldung: "", stopp: null, wunsch: "", prof: "", profVon: "", weg: "", typ: "hausarbeit", ziel: "" }, K = { id: "", text: "", erg: "", von: "", laeuft: "", fehler: "", neu: false, stopp: null };
  function Z() { return c.Z(); } function p() { return Z().profil; } function heute() { return Date.now(); }
  function zahl(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function trim(t) { return String(t === undefined || t === null ? "" : t).replace(/^\s+|\s+$/g, ""); }
  function tage(iso) { if (!iso) { return null; } return Math.round((new Date(iso + "T12:00:00").getTime() - heute()) / 86400000); }
  function status(X) { return [X.laeuft ? el("div", { "class": "karte" }, [el("p", { id: "u-status", text: X.laeuft }), el("div", { "class": "blase", id: "u-live", text: "…" }), X.stopp ? knopf("Anhalten", function () { X.stopp.abort(); }, "stop klein") : null]) : null, X.meldung ? el("p", { "class": "klein-text", id: "u-meldung", role: "status", text: X.meldung }) : null, X.fehler ? el("p", { "class": "fehler-text", id: "u-fehler", text: X.fehler }) : null]; }
  function rahmen() { var r = p().regeln || [], L = []; if (p().hochschule || p().studiengang) { L.push("HOCHSCHULE: " + (p().hochschule || "keine") + (p().fakultaet ? ", " + p().fakultaet : "") + " · FACH: " + (p().studiengang || "offen") + (p().schwerpunkte && p().schwerpunkte.length ? " (genauer: " + p().schwerpunkte.join("; ").slice(0, 300) + ")" : "") + (p().abschluss ? " · " + p().abschluss : "") + (p().semester ? " · Semester " + p().semester : "")); } L.push("ZITIERWEISE: " + (HW.PROFILE[p().profil_id] || HW.PROFILE["apa7-de"]).name); if (r.length) { L.push("VORGABEN AUS DEM LEITFADEN DER HOCHSCHULE:\n" + HWU.alsText(r).slice(0, 2500)); } var bl = HWBL.rahmen(p(), 2200); if (bl) { L.push(bl); } var fest = HWG.festText(Z()); if (fest) { L.push(fest); } if (p().vorgaben) { L.push("WEITERE VORGABEN: " + p().vorgaben.slice(0, 1200)); } if (p().schreibweise) { L.push("GENDERN: " + p().schreibweise); } var s = HWP.stilText(Z()); if (s) { L.push(s); } (Z().vorlieben || []).slice(-6).forEach(function (v) { L.push("WUNSCH: " + v.regel); }); return L.join("\n"); }
  function ki(X, auftrag, was, live) { X.laeuft = was; X.fehler = ""; X.meldung = ""; X.stopp = typeof AbortController !== "undefined" ? new AbortController() : null; c.zeichne(true); return LR.kiText(auftrag, { gehirn: typeof HWX !== "undefined" ? HWX.ausWort(was) : "", signal: X.stopp ? X.stopp.signal : undefined, onText: live ? function (t) { c.setzeLive("u-live", t || "…"); } : null, onStatus: function (t) { c.setzeLive("u-status", was + " " + t); } }).then(function (r) { X.laeuft = ""; X.stopp = null; return r; }, function (e) { X.laeuft = ""; X.stopp = null; X.fehler = c.fehlerText(e); c.zeichne(true); throw e; }); }
  function still() {}
  function chips(fn) { return el("div", { "class": "chips", role: "group", "aria-label": "Wie war das?" }, HWP.KNOEPFE.map(function (k) { return knopf(k[1], function () { HWP.stil(Z(), k[0]); c.sichern(); if (k[0] === "passt") { this.textContent = "Gemerkt"; return; } if (fn) { fn(k[1]); } else { this.textContent = "Gemerkt"; } }, "chip"); })); }

  /* ---------- Meine Uni ---------- */
  function uebernehmen(f, von, leise) {
    p().regeln = f.regeln; p().leitfaden = { name: f.name, url: f.url || "", am: heute(), geprueft: heute(), von: von }; var z = f.regeln.filter(function (r) { return r.id === "zitat"; })[0]; var P = HW.PROFILE[p().profil_id];
    if (z && HW.PROFILE[z.wert] && !(P && P.offiziell && /passen/.test(p().profil_status))) { p().profil_id = z.wert; p().profil_status = "aus deinem Leitfaden gelesen"; } HWBL.neuAuf(p()); HWV.bereit(Z()).funktionen["frage:zitierweise"] = "gewaehlt"; U.funde = []; U.fehler = ""; U.meldung = zahl(f.regeln.length, "Vorgabe", "Vorgaben") + " übernommen. Schau kurz drüber."; c.sichern(); if (!leise) { c.zeichne(); }
  }
  function suche() {
    if (!p().hochschule) { U.fehler = "Trag zuerst oben deine Hochschule ein."; c.zeichne(true); return; } U.laeuft = "Sucht …"; U.fehler = U.meldung = ""; U.funde = []; c.zeichne(true);
    HWB.leitfaden(p().hochschule, p().studiengang, p().fakultaet, function (t) { U.laeuft = t; c.setzeLive("u-status", t); }).then(function (l) { U.laeuft = ""; U.funde = l; if (!l.length) { U.fehler = "Auf den Seiten deiner Hochschule habe ich keinen lesbaren Leitfaden gefunden. Oft liegt er hinter dem Uni-Login. Lade ihn dort herunter und gib ihn mir."; } c.zeichne(true); return l.length && !p().kriterien ? HWB.kriterien(p().hochschule, p().studiengang, p().fakultaet).then(function (k) { p().kriterien = k; c.sichern(); c.zeichne(true); }, still) : null; }, function (e) { U.laeuft = ""; U.fehler = e && e.message && !/fetch|load/i.test(e.message) ? e.message : "Kein Internet oder der Suchdienst ist gerade weg."; c.zeichne(true); });
  }
  /* Einmal in der Woche still nachsehen, ob die Hochschule etwas geaendert hat */
  function nachsehen() {
    var l = Z() && p().leitfaden; if (!l || !l.url || heute() - (l.geprueft || 0) < 6048e5 || navigator.onLine === false) { return; } HWB.lies(l.url).then(function (t) { l.geprueft = heute(); var neu = HWU.lesen(t), alt = {}, an = []; (p().regeln || []).forEach(function (r) { var g = r.blatt ? r.davor : r; if (g) { alt[g.id] = g.zeig; } }); neu.forEach(function (r) { if (alt[r.id] !== undefined && alt[r.id] !== r.zeig) { an.push(r.name + ": früher „" + alt[r.id].slice(0, 60) + "“, jetzt „" + r.zeig.slice(0, 60) + "“"); } }); l.neu = neu.length >= 2 ? an : []; l.neuRegeln = an.length ? neu : null; c.sichern(); if (an.length) { c.zeichne(true); } }, still);
  }
  function datei(f) {
    if (!f) { return; } U.laeuft = "Liest „" + f.name + "“ …"; U.fehler = U.meldung = ""; c.zeichne(true);
    LR.liesDatei(f, function (t) { U.laeuft = t; c.setzeLive("u-status", t); }).then(function (r) { U.laeuft = ""; var g = HWU.lesen(r.text); if (!g.length) { U.fehler = "In „" + f.name + "“ finde ich keine Vorgaben zu Form oder Zitierweise. Ist es der richtige Leitfaden?"; c.zeichne(true); return; } U.text = r.text; uebernehmen({ name: f.name.replace(/\.[^.]+$/, ""), regeln: g }, "datei"); }, function (e) { U.laeuft = ""; U.fehler = e && e.message || "Die Datei ließ sich nicht lesen."; c.zeichne(true); });
  }
  function gruendlich() { var t = U.text; ki(U, function (v) { return HWU.kiAuftrag(t.slice(0, Math.max(5000, (v.kontext || 12000) - 2500))); }, "Liest den Leitfaden Satz für Satz …").then(function (r) { var l = HWL.kartenPruefen(HWL.json(r.text) || [], t); l.gut.forEach(function (k) { if (!p().regeln.some(function (x) { return x.name === k.f; })) { p().regeln.push({ id: "ki-" + HWL.id(k.f), name: k.f, wert: k.a, zeig: k.a, stelle: k.beleg, seite: k.s }); } }); U.meldung = zahl(l.gut.length, "weitere Vorgabe", "weitere Vorgaben") + " gefunden" + (l.raus ? ", " + l.raus + " aussortiert, weil sie so nicht im Leitfaden stehen" : "") + "."; c.sichern(); c.zeichne(true); }, still); }
  /* ---------- Blätter der Lehrperson: Foto, Datei oder eingefügter Text ---------- */
  var BL = { offen: "", weg: "" };
  function neuesBlatt(text, datei, hinweis) {
    var r = HWBL.dazu(p(), { text: text, name: HWBL.name(datei, text), am: heute() });
    if (!r) { U.fehler = "Darauf erkenne ich zu wenig Text. Fotografier die Seite gerade und hell."; return; }
    if (r.voll) { U.fehler = "Es liegen schon " + HWBL.MAX + " Blätter hier. Entferne zuerst eines, das nicht mehr gilt."; return; }
    var b = r.blatt, form = (b.regeln || []).map(function (x) { return x.name; });
    BL.offen = b.id;
    U.meldung = r.schon ? "Dieses Blatt ist schon da." : "Übernommen: „" + b.name + "“. Das gilt ab jetzt überall zuerst." + (form.length ? " Angepasst: " + form.join(", ") + "." : "") + (b.gekuerzt ? " Das Blatt ist lang, ich habe nur den Anfang genommen." : "") + (hinweis ? " " + hinweis : "");
    HWV.bereit(Z()); c.sichern();
  }
  function blaetterDazu(liste, an) {
    var l = [].slice.call(liste || []), i = 0, teile = [], namen = [], hin = "", pech = []; if (!l.length) { return; }
    U.fehler = U.meldung = ""; U.funde = [];
    (function weiter() {
      var f = l[i++];
      if (!f) {
        U.laeuft = "";
        if (teile.length) {
          if (an && HWBL.finde(p(), an)) { var alt = HWBL.finde(p(), an), r = HWBL.aendern(p(), an, alt.text + "\n\n" + teile.join("\n\n")); if (r) { BL.offen = r.blatt.id; U.meldung = "Seite dazugenommen." + (r.blatt.gekuerzt ? " Das Blatt ist jetzt voll, der Rest passt nicht mehr hinein." : "") + (hin ? " " + hin : ""); c.sichern(); } }
          else { neuesBlatt(teile.join("\n\n"), namen[0], hin); }
        }
        if (pech.length) { U.fehler = pech.join(" "); }
        c.zeichne(true); return;
      }
      U.laeuft = "Liest „" + f.name + "“" + (l.length > 1 ? " (" + i + " von " + l.length + ")" : "") + " …"; c.zeichne(true);
      Promise.resolve().then(function () { if (f.size > 60e6) { throw new Error("Die Datei ist größer als 60 MB."); } return LR.liesDatei(f, function (t) { U.laeuft = t; c.setzeLive("u-status", t); }); }).then(function (r) { if (String(r.text || "").replace(/\s/g, "").length < 15) { throw new Error("Darin steht kaum Text."); } teile.push(r.text); namen.push(f.name); hin = hin || r.hinweis || ""; }).then(null, function (e) { pech.push("„" + f.name + "“: " + (e && e.message || "ließ sich nicht lesen.")); }).then(weiter);
    })();
  }
  function blattKarte() {
    var l = p().blaetter || [];
    function wahlFeld(id, attr, an) { var w = el("input", attr); w.id = id; w.addEventListener("change", function () { var f = [].slice.call(w.files); w.value = ""; blaetterDazu(f, an); }); return w; }
    var foto = wahlFeld("bl-foto", { type: "file", hidden: "hidden", accept: "image/*", capture: "environment" }), datei_ = wahlFeld("bl-datei", { type: "file", multiple: "multiple", hidden: "hidden", accept: ".pdf,.docx,.pptx,.xlsx,.txt,.md,application/pdf,text/plain,image/*" });
    var kinder = [el("h3", { text: "Blätter von deiner Lehrperson" }), el("p", { "class": "leise klein-text", text: "Aufgabenblatt, Merkblatt, Mail oder Ankündigung. Was hier liegt, gilt überall zuerst. Neueres geht vor." }), foto, datei_,
      el("div", { "class": "zeile" }, [knopf("Foto machen", function () { foto.click(); }, "haupt klein", !!U.laeuft), knopf("Datei wählen", function () { datei_.click(); }, "klein", !!U.laeuft)]),
      el("details", { "class": "regel" }, [el("summary", { text: "Oder Text einfügen" }), feld("bl-text", "Text aus einer Mail oder Ankündigung", "", { type: "textarea", rows: "4" }), knopf("Übernehmen", function () { var t = c.wert("bl-text"); U.fehler = U.meldung = ""; neuesBlatt(t, "", ""); c.zeichne(true); }, "klein", !!U.laeuft)])];
    l.forEach(function (b) {
      var teile = [];
      if (b.ki && b.ki.length) { teile.push(el("p", { "class": "warn-text klein-text", text: "Achtung, hier steht etwas zu KI. Lies genau und halte dich daran: „" + b.ki.join(" ") + "“" })); }
      teile.push(el("p", { "class": "leise klein-text", text: "Das habe ich als wichtig erkannt:" }));
      teile.push(el("ul", {}, b.punkte.slice(0, 12).map(function (x) { return el("li", { "class": "klein-text", text: x.t }); })));
      var id = "bl-t-" + b.id;
      teile.push(el("details", { "class": "regel" }, [el("summary", { text: "Gelesenen Text ansehen und verbessern" }), feld(id, "Text vom Blatt", "(Lesefehler kannst du hier ändern)", { type: "textarea", rows: "8", wert: b.text }), knopf("Änderung speichern", function () { var r = HWBL.aendern(p(), b.id, c.wert(id)); if (!r) { U.fehler = "Da steht zu wenig Text."; } else { BL.offen = r.blatt.id; U.fehler = ""; U.meldung = "Gespeichert. Das gilt ab jetzt."; c.sichern(); } c.zeichne(true); }, "klein")]));
      teile.push(el("div", { "class": "zeile" }, [knopf("Weitere Seite dazu", function () { var w = wahlFeld("bl-seite-" + b.id, { type: "file", multiple: "multiple", hidden: "hidden", accept: ".pdf,.docx,.txt,application/pdf,image/*" }, b.id); document.body.appendChild(w); w.click(); setTimeout(function () { if (w.parentNode) { w.parentNode.removeChild(w); } }, 600000); }, "klein", !!U.laeuft),
        knopf(BL.weg === b.id ? "Wirklich entfernen?" : "Blatt entfernen", function () { if (BL.weg !== b.id) { BL.weg = b.id; c.zeichne(true); return; } BL.weg = ""; HWBL.weg(p(), b.id); U.meldung = "Entfernt. Es gilt wieder, was vorher galt."; c.sichern(); c.zeichne(true); }, "leicht")]));
      var d = el("details", { "class": "regel bl-blatt" }, [el("summary", {}, [el("span", { "class": "wachse" }, [el("strong", { "class": "block klein-text", text: b.name }), el("span", { "class": "leise klein-text", text: HWBL.datum(b.am) + (b.ki && b.ki.length ? " · Hinweis zu KI" : "") })])])].concat(teile));
      if (BL.offen === b.id) { d.open = true; }
      d.addEventListener("toggle", function () { if (d.open) { BL.offen = b.id; } else if (BL.offen === b.id) { BL.offen = ""; } });
      kinder.push(d);
    });
    return el("div", { "class": "karte", id: "bl-karte" }, kinder);
  }
  function zeigeUni() {
    var out = status(U), r = p().regeln || [], l = p().leitfaden, wahl = el("input", { type: "file", id: "u-datei", hidden: "hidden", accept: ".pdf,.docx,.txt,image/*,application/pdf" }); wahl.addEventListener("change", function () { datei(wahl.files[0]); wahl.value = ""; });
    if (l && l.neu && l.neu.length) { out.push(el("div", { "class": "hinweis", id: "u-neu" }, [el("strong", { text: "Deine Hochschule hat etwas geändert" }), el("ul", {}, l.neu.map(function (x) { return el("li", { "class": "klein-text", text: x }); })), knopf("Neue Vorgaben übernehmen", function () { uebernehmen({ name: l.name, url: l.url, regeln: l.neuRegeln }, l.von); }, "haupt klein")])); }
    out.push(blattKarte());
    out.push(el("div", { "class": "karte" }, [feld("u-hs", "Hochschule", "", { wert: p().hochschule, list: "liste-hs", autocomplete: "off" }), feld("u-fach", "Fach", "", { wert: p().studiengang, list: "liste-fach", autocomplete: "off" }), feld("u-inst", "Institut oder Lehrstuhl", "(deine Abteilung an der Uni, freiwillig)", { wert: p().fakultaet }), c.listen(),
      knopf(l ? "Noch einmal suchen" : "Vorgaben suchen", function () { var hs = c.wert("u-hs"), fa = c.wert("u-fach"), inst = c.wert("u-inst"); if (hs !== p().hochschule || fa !== p().studiengang) { c.uniSetzen(hs, fa, inst); } p().fakultaet = inst; c.sichern(); suche(); }, l ? "klein" : "haupt", !!U.laeuft), el("p", { "class": "leise klein-text", text: "Ich suche live auf den Seiten deiner Hochschule. Gesendet werden nur Hochschule, Fach und Institut." })]));
    U.funde.forEach(function (f, i) { out.push(el("div", { "class": "karte", id: "u-fund" + i }, [el("strong", { "class": "block", text: f.name }), el("p", { "class": "leise klein-text" }, [f.host + (f.fachPasst ? "" : " · dein Fach kommt darin nicht vor") + " · ", el("a", { href: f.url, target: "_blank", rel: "noopener", text: "ansehen" })]), el("p", { "class": "klein-text", text: f.regeln.slice(0, 4).map(function (x) { return x.name + ": " + x.zeig; }).join(" · ") }), knopf("Das ist meiner", function () { U.text = f.text; uebernehmen(f, "netz"); }, i ? "klein" : "haupt klein")])); });
    out.push(el("div", { "class": "karte" }, [wahl, el("h3", { text: "Du hast den Leitfaden schon?" }), el("p", { "class": "leise klein-text", text: "Der allgemeine Leitfaden deiner Hochschule als PDF, Word oder Foto. Blätter zu einer Aufgabe gehören nach oben." }), knopf("Leitfaden wählen", function () { wahl.click(); }, "klein", !!U.laeuft)]));
    if (r.length) {
      out.push(el("div", { "class": "karte", id: "u-regeln" }, [el("h3", { text: "Was bei dir gilt" }), l ? el("p", { "class": "leise klein-text" }, ["Aus: ", l.url ? el("a", { href: l.url, target: "_blank", rel: "noopener", text: l.name }) : l.name, " · Stand " + new Date(l.am).toLocaleDateString("de-DE")]) : null].concat(r.map(function (x, i) { return el("details", { "class": "regel" }, [el("summary", {}, [el("span", { "class": "wachse" }, [el("strong", { "class": "block klein-text", text: x.name }), el("span", { text: x.zeig })])]), x.stelle ? el("p", { "class": "leise klein-text", text: (x.blatt ? "Von deinem Blatt „" + x.blattName + "“" : "Im Leitfaden" + (x.seite ? ", Seite " + x.seite : "")) + ": „" + x.stelle + "“" }) : null, x.wahl ? el("p", { "class": "warn-text klein-text", text: "Du darfst wählen: „" + x.wahl + "“" }) : null, knopf("Stimmt nicht, entfernen", function () { if (x.blatt) { HWBL.regelWeg(p(), x.id, x.blatt); } else { r.splice(i, 1); } c.sichern(); c.zeichne(true); }, "leicht")]); })).concat([U.text && LR.kiDa() ? knopf("Gründlicher lesen (KI)", gruendlich, "klein", !!U.laeuft) : null])));
    } else { out.push(el("div", { "class": "karte" }, [el("h3", { text: "Bis dahin" }), el("p", { "class": "klein-text", text: HWU.fachStart(p().studiengang).text + " Das ist nur üblich, keine Vorgabe deiner Hochschule." })])); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Eigene Regeln" }), feld("u-eigen", "Was deine Lehrperson gesagt hat", "", { type: "textarea", rows: "3", wert: p().vorgaben || "", merke: function (t) { p().vorgaben = t; clearTimeout(U.uhr); U.uhr = setTimeout(c.sichern, 500); } }), el("p", { "class": "leise klein-text", text: "Das gilt immer zuerst." })]));
    if (p().kriterien && p().kriterien.length) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "So bewertet deine Hochschule (" + p().kriterien.length + ")" })].concat(p().kriterien.map(function (k) { return el("p", { "class": "klein-text" }, [k.t + " ", el("a", { href: k.u, target: "_blank", rel: "noopener", text: "Quelle" })]); })))); }
    return out;
  }

  /* ---------- Werkstatt ---------- */
  function arbeit() { var l = LR.daten().arbeiten; for (var i = 0; i < l.length; i++) { if (l[i].id === W.id) { return l[i]; } } return null; }
  function halte() { clearTimeout(W.uhr); W.uhr = setTimeout(LR.sichern, 500); }
  function quellenDazu(a, l) { var n = a.quellen.reduce(function (m, q) { return Math.max(m, q.nr); }, 0), da = {}, dazu = 0; a.quellen.forEach(function (q) { da[q.doi || q.titel] = 1; }); l.forEach(function (q) { if (da[q.doi || q.titel]) { return; } q.nr = ++n; q.an = false; q.kurzfassung = HWDR.kern(q.kurzfassung, 2800); a.quellen.push(q); dazu++; }); return dazu; }
  function sucheQuellen(a, worte) { W.laeuft = "Ich suche Bücher und Studien für dich …"; W.fehler = W.meldung = ""; c.zeichne(true); HWQ.recherche(worte, 14).then(function (l) { W.laeuft = ""; var n = quellenDazu(a, l); aussuchen(a); W.meldung = n ? zahl(n, "Quelle", "Quellen") + " gefunden. Alle gibt es wirklich." : (c.nurFrei() ? "Kostenlos habe ich nichts Neues gefunden. Tippe auf „Mehr“: Dort kannst du andere Wörter probieren oder „Alle Quellen“ wählen." : "Nichts Neues gefunden. Probier andere Suchwörter, am besten auch auf Englisch."); LR.sichern(); c.zeichne(true); }, function (e) { W.laeuft = ""; W.fehler = "Die Datenbanken sind gerade nicht erreichbar. " + (e && e.message || ""); c.zeichne(true); }); }
  /* ---------- Eine Arbeit: vier Schritte, immer nur einer auf dem Bildschirm. Was geht, passiert von selbst. ---------- */
  var SCHRITTE = ["Deine Frage", "Quellen", "Schreiben", "Fertig"];
  function schrittJetzt(a) { if (!W.schritt || W.fuer !== a.id) { W.fuer = a.id; W.schritt = { frage: 1, quellen: 2, plan: 3, text: 3, fertig: 4 }[HWA.schritt(a)[0]]; } return W.schritt; }
  function gehSchritt(n) { W.schritt = n; W.kap = -1; W.meldung = W.fehler = ""; c.zeichne(); }
  function lage() {
    return [W.laeuft ? el("div", { "class": "karte w-lauf" }, [el("p", { id: "u-status", role: "status", text: W.laeuft }), W.stopp ? knopf("Anhalten", function () { W.alle = false; W.stopp.abort(); }, "klein") : null]) : null,
      W.meldung && !W.laeuft ? el("p", { "class": "w-gut", id: "u-meldung", role: "status", text: W.meldung }) : null, W.fehler && !W.laeuft ? el("p", { "class": "fehler-text", id: "u-fehler", role: "alert", text: W.fehler }) : null];
  }
  function leiste(a, s) {
    var voll = el("span", { "class": "w-fort-voll" }); voll.style.width = (s * 25) + "%";
    return el("div", { "class": "w-fort", id: "w-fort", role: "img", "aria-label": "Schritt " + s + " von 4: " + SCHRITTE[s - 1] }, [el("span", { "class": "w-fort-text", text: "Schritt " + s + " von 4 · " + SCHRITTE[s - 1] }), el("span", { "class": "w-fort-bahn" }, [voll])]);
  }
  function schule() { return HWV.bereit(Z()).funktionen["frage:wofuer"] === "schule"; }
  /* Alles Seltene eines Schritts liegt hinter einem einzigen „Mehr“. Dort geht es auch zu den anderen Schritten. */
  function mehrBox(s, inhalt, id) {
    return mehr("Mehr", inhalt.concat([el("p", { "class": "leise klein-text", text: "Zu einem anderen Schritt:" }), el("div", { "class": "zeile" }, SCHRITTE.map(function (t, i) { return i + 1 === s ? null : knopf((i + 1) + ". " + t, function () { gehSchritt(i + 1); }, "klein"); }))]), id || "w-mehr");
  }
  function mehr(titel, inhalt, id) { return el("details", { "class": "fertig-liste", id: id }, [el("summary", { text: titel })].concat(inhalt)); }
  function zeigeArbeit(a) {
    if (W.kap >= 0 && a.kapitel[W.kap]) { return zeigeKapitel(a); }
    var s = schrittJetzt(a);
    return [el("p", { "class": "leise klein-text", text: HWA.typName(a) + ": " + (a.titel || a.idee || a.frage).slice(0, 70) + (a.frist ? " · noch " + zahl(Math.max(0, tage(a.frist)), "Tag", "Tage") : "") }), leiste(a, s)].concat([schrittFrage, schrittQuellen, schrittSchreiben, schrittFertig][s - 1](a));
  }

  function ohneDoppelte(l) { var da = {}; return l.filter(function (x) { var k = String(x.frage).toLowerCase().replace(/\s*\(\d+\)\s*$/, "").replace(/[^a-zäöüß0-9]+/g, " ").replace(/^ | $/g, ""); if (!k || da[k]) { return false; } da[k] = 1; return true; }); }
  /* 1. Die Frage */
  function schrittFrage(a) {
    var kiDa = LR.kiDa(), out = [el("h2", { text: "Was willst du herausfinden?" }), el("p", { "class": "leise", text: "Jede gute Arbeit beantwortet eine Frage. Schreib deine auf oder such dir eine aus." })].concat(lage());
    out.push(feld("w-frage", "Deine Frage", "", { type: "textarea", rows: "3", wert: a.frage, placeholder: "z. B. Warum haben so viele Kitas zu wenig Personal?", merke: function (t) { a.frage = t; halte(); } }));
    if (a.fragen.length) { out.push(el("div", { "class": "optionen" }, a.fragen.map(function (f, i) { return el("button", { type: "button", "class": "option", id: "w-f" + i, "aria-checked": a.frage === f.frage ? "true" : "false", role: "radio", klick: function () { a.frage = f.frage; var sl = [f.search, f.suche].filter(Boolean); if (a.suche && !Array.isArray(a.suche)) { a.suche.begriffe = sl; } else { a.suche = sl; } LR.sichern(); c.zeichne(true); } }, [el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: f.frage }), el("span", { "class": "leise klein-text block", text: f.antwort || "" })])]); }))); }
    var hol = kiDa ? knopf(a.fragen.length ? "Andere Fragen zeigen" : "Fragen vorschlagen", function () {
      ki(W, HWA.frageAuftrag(a, rahmen()), "Ich suche gute Fragen für dich …").then(function (r) { a.fragen = ohneDoppelte((HWL.json(r.text) || []).filter(function (x) { return x && x.frage; })).slice(0, 3); HWA.merke(a, "Forschungsfragen vorschlagen lassen", r.von, heute()); if (!a.fragen.length) { W.fehler = "Es kam nichts Brauchbares. Versuch es noch einmal."; } LR.sichern(); c.zeichne(true); }, still);
    }, a.frage || a.fragen.length ? "klein" : "haupt breit", !!W.laeuft) : el("a", { "class": "app-link", href: "#ki", text: "Die KI antwortet gerade nicht. Hier nachsehen" });
    out.push(hol, knopf("Weiter", function () { a.frage = c.wert("w-frage"); LR.sichern(); if (!a.frage) { W.fehler = "Schreib zuerst eine Frage oder tippe auf „Fragen vorschlagen“."; c.zeichne(true); return; } gehSchritt(2); }, a.frage || a.fragen.length ? "haupt breit" : "breit"));
    out.push(mehrBox(1, [feld("w-idee", "Deine Idee", "", { type: "textarea", rows: "2", wert: a.idee, merke: function (t) { a.idee = t; halte(); } }), feld("w-meinung", "Was denkst du selbst darüber?", "(ein Satz genügt)", { type: "textarea", rows: "2", wert: a.meinung, merke: function (t) { a.meinung = t; halte(); } }),
      c.auswahl("w-typ", "Was wird es?", HWSTU.typen(HWA.TYPEN, schule()), a.typ, function (v) { a.typ = v; LR.sichern(); }), feld("w-frist", "Abgabe", "(falls du sie schon weißt)", { type: "date", wert: a.frist || "", merke: function (t) { a.frist = t; halte(); } })]));
    return out;
  }

  /* 2. Quellen: gesucht und vorausgewählt wird von selbst */
  function aussuchen(a) {
    if (a.ausgesucht || a.quellen.some(function (q) { return q.an; })) { return; } var w = HWG.woerter([a.frage, a.idee].concat(HWG.suchliste(a.suche)).join(" ")), l = c.quelle.sichtbar(a.quellen).map(function (q) { var t = HWG.woerter(q.titel + " " + (q.kurzfassung || "")); return { q: q, n: w.filter(function (x) { return t.indexOf(x) >= 0; }).length + (q.kurzfassung ? 0.5 : 0) }; }).sort(function (x, y) { return y.n - x.n; });
    l.filter(function (x, i) { return i < 5 && (x.n >= 1 || i < 2); }).forEach(function (x) { x.q.an = true; }); if (l.length) { a.ausgesucht = 1; LR.sichern(); }
  }
  function quellZeile(q) { var b = el("input", { type: "checkbox", id: "w-q" + q.nr }); b.checked = !!q.an; b.addEventListener("change", function () { q.an = b.checked; LR.sichern(); }); return el("div", { "class": "quelle" }, [b, el("label", { "for": "w-q" + q.nr }, [el("strong", { "class": "block", text: q.titel }), el("span", { "class": "leise klein-text block", text: c.quelle.zeile(q) })]), (function () { var f = c.quelle.fuss(q); f.addEventListener("click", function (e) { if (e.target.tagName !== "A") { f.className = /\bauf\b/.test(f.className) ? f.className.replace(/\s*\bauf\b/, "") : f.className + " auf"; } }); return f; })()]); }
  function schrittQuellen(a) {
    if (!a.quellen.length && !W.laeuft && W.gesucht !== a.id && navigator.onLine !== false) { W.gesucht = a.id; setTimeout(function () { sucheQuellen(a, HWG.suchliste(a.suche).length ? HWG.suchliste(a.suche).slice(0, 3) : [HWQ.suchbegriffe(a.frage || a.idee)]); }, 0); }
    aussuchen(a); var l = c.quelle.sichtbar(a.quellen), an = l.filter(function (q) { return q.an; }), rest = l.filter(function (q) { return !q.an; }), out = [el("h2", { text: "Welche Quellen passen?" })];
    if (l.length) { out.push(el("p", { "class": "leise", text: "Ich habe gesucht und die besten schon angekreuzt. Nimm den Haken weg, wenn etwas nicht passt." })); } else if (!W.laeuft) { out.push(el("p", { "class": "leise", text: "Hier stehen gleich Bücher und Studien zu deiner Frage. Alle gibt es wirklich." })); }
    out = out.concat(lage()); if (an.length) { out.push(el("div", { "class": "karte" }, an.map(quellZeile))); }
    if (rest.length && !an.length) { out.push(el("div", { "class": "karte" }, rest.map(quellZeile))); }
    out.push(knopf("Weiter", function () { gehSchritt(3); }, "haupt breit", !!W.laeuft));
    out.push(mehrBox(2, (rest.length && an.length ? [el("p", { "class": "leise klein-text", text: "Weitere Funde (" + rest.length + "):" }), el("div", { "class": "karte" }, rest.map(quellZeile))] : []).concat([feld("w-such", "Noch einmal suchen", "", { wert: W.such !== undefined ? W.such : HWG.suchliste(a.suche).join(" / "), merke: function (t) { W.such = t; } }), c.quelle.wahl(function () { c.zeichne(true); }), knopf("Quellen suchen", function () { var t = c.wert("w-such") || a.frage; if (!t) { return; } W.such = t; sucheQuellen(a, t.split(/\s*\/\s*/).filter(Boolean).slice(0, 3)); }, "klein", !!W.laeuft)]), "w-suche"));
    return out;
  }

  /* 3. Schreiben: Die Gliederung kommt von selbst, dann Kapitel antippen oder alle entwerfen lassen */
  function plane(a) {
    var u = ((p().regeln || []).filter(function (r) { return r.id === "umfang-" + a.typ && r.wert.einheit === "seiten"; })[0] || { wert: {} }).wert, sei = u.von ? Math.round((u.von + u.bis) / 2) : { hausarbeit: 15, bachelorarbeit: 40, masterarbeit: 70, dissertation: 200, referat: 8, expose: 6, forschung: 20 }[a.typ], g = HWT.gliederung(a.typ === "referat" || a.typ === "forschung" ? "hausarbeit" : a.typ, String(sei)), einfach = (g.kapitel || []).map(function (x) { return { t: x.titel, ziel: x.inhalt, woerter: x.woerter }; });
    if (a.typ === "referat" || schule()) { einfach = [{ t: "Einleitung", ziel: "Worum geht es, und warum ist das wichtig?", woerter: 150 }, { t: "Das Wichtigste zum Thema", ziel: "Die wichtigsten Fakten, einfach erklärt.", woerter: 400 }, { t: "Ein Beispiel", ziel: "Ein Beispiel, das man sich gut merken kann.", woerter: 200 }, { t: "Schluss", ziel: "Die Antwort auf deine Frage in wenigen Sätzen.", woerter: 120 }]; }
    function nimm(l) { if (a.kapitel.some(function (k) { return k.text; })) { a.altKapitel = a.kapitel; } a.kapitel = l; LR.sichern(); c.zeichne(true); }
    if (!LR.kiDa()) { nimm(einfach); return; }
    /* Antwortet die KI nicht schnell, kommt die übliche Gliederung. Niemand soll vor einem leeren Bildschirm warten. */
    var uhr = setTimeout(function () { if (W.stopp) { W.stopp.abort(); } }, 15000); ki(W, HWA.planAuftrag(a, rahmen(), einfach.map(function (x) { return x.t + " (" + x.woerter + ")"; }).join(", ")), "Ich baue eine Gliederung …").then(function (r) { clearTimeout(uhr); var l = (HWL.json(r.text) || []).filter(function (x) { return x && x.titel; }).map(function (x) { return { t: String(x.titel).replace(/^\d+(\.\d+)*\.?\s*/, "").slice(0, 120), ziel: String(x.ziel || "").slice(0, 300), woerter: Math.max(100, Math.min(8000, parseInt(x.woerter, 10) || 400)) }; }); if (l.length) { HWA.merke(a, "Gliederung vorschlagen lassen", r.von, heute()); } nimm(l.length ? l : einfach); }, function () { clearTimeout(uhr); W.fehler = ""; if (!a.kapitel.length) { nimm(einfach); W.meldung = "Das ist eine übliche Gliederung. Ändern kannst du sie unter „Mehr“."; } c.zeichne(true); });
  }
  function schreibAlle(a) {
    W.alle = true; (function weiter() { var i = -1; a.kapitel.some(function (k, n) { if (!k.text) { i = n; return true; } return false; }); if (i < 0 || !W.alle) { if (i < 0) { W.meldung = "Fertig. Jedes Kapitel hat jetzt einen Entwurf. Lies sie in Ruhe durch."; } W.alle = false; c.zeichne(true); return; } schreib(a, i, "").then(weiter, function () { W.alle = false; c.zeichne(true); }); })();
  }
  function schrittSchreiben(a) {
    var verbot = (p().blaetter || []).reduce(function (l, b) { return l.concat(b.ki || []); }, []);
    if (!a.kapitel.length && !W.laeuft && W.geplant !== a.id) { W.geplant = a.id; setTimeout(function () { plane(a); }, 0); }
    var n = a.kapitel.length, da = a.kapitel.filter(function (k) { return k.text; }).length, out = [el("h2", { text: "Schreiben" })];
    if (n) { out.push(el("p", { "class": "leise", text: da ? da + " von " + n + " Kapiteln haben Text. Tippe eins an, um es zu lesen oder zu ändern." : "Das sind deine Kapitel. Tippe eins an und schreib selbst, oder lass dir Entwürfe machen." })); } out = out.concat(lage());
    if (n) { out.push(el("div", { "class": "liste" }, a.kapitel.map(function (k, i) { return el("button", { type: "button", "class": "lern-zeile", id: "w-kap" + i, klick: function () { W.kap = i; W.meldung = W.fehler = W.wunsch = ""; c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: (i + 1) + ". " + k.t }), el("span", { "class": "zeile-unter", text: W.schreibt === k ? "wird gerade geschrieben …" : !k.text ? "noch leer" : k.roh === k.text ? "Entwurf der KI, noch nicht von dir überarbeitet" : "von dir bearbeitet" })]); }))); }
    if (n && da < n) { out.push(LR.kiDa() ? knopf(da ? "Die übrigen Kapitel entwerfen lassen" : "Entwurf schreiben lassen", function () { schreibAlle(a); }, "haupt breit", !!W.laeuft) : el("a", { "class": "app-link", href: "#ki", text: "Die KI antwortet gerade nicht. Hier nachsehen" })); }
    if (n && da) { out.push(knopf("Weiter", function () { gehSchritt(4); }, da === n ? "haupt breit" : "breit", !!W.laeuft)); }
    if (n) { out.push(mehrBox(3, [el("p", { "class": "leise klein-text", text: "Kapitel ändern:" })].concat(a.kapitel.map(function (k, i) { return el("div", { "class": "kapitel" }, [feld("w-k" + i, (i + 1) + ".", "", { wert: k.t, "aria-label": "Kapitel " + (i + 1), merke: function (t) { k.t = t; halte(); } }), i ? knopf("↑", function () { a.kapitel.splice(i - 1, 0, a.kapitel.splice(i, 1)[0]); LR.sichern(); c.zeichne(true); }, "klein") : null, knopf("×", function () { if (k.text && W.weg !== i) { W.weg = i; this.textContent = "Löschen?"; return; } W.weg = ""; a.kapitel.splice(i, 1); LR.sichern(); c.zeichne(true); }, "klein")]); }).concat([el("div", { "class": "zeile" }, [knopf("Kapitel dazu", function () { a.kapitel.push({ t: "Neues Kapitel", ziel: "", woerter: 400 }); LR.sichern(); c.zeichne(true); }, "klein"), knopf("Neu vorschlagen lassen", function () { plane(a); }, "klein", !!W.laeuft)])])), "w-plan")); }
    if (verbot.length) { out.splice(1, 0, el("p", { "class": "warn-text", id: "w-kiregel", text: "Auf deinem Blatt steht zu KI: „" + verbot.slice(0, 2).join(" ") + "“ Halte dich daran. Im Zweifel frag deine Lehrperson." })); }
    return out;
  }
  function schreib(a, i, wunsch) {
    var k = a.kapitel[i]; W.schreibt = k; return ki(W, function (v) { var m = c.sauber.material(a); return HWA.kapitelAuftrag(a, i, rahmen(), wunsch, Math.max(3000, (v.kontext || 12000) - 7000 - m.length)) + m; }, "Ich schreibe „" + k.t + "“ (" + (i + 1) + " von " + a.kapitel.length + ") …", true).then(function (r) {
      W.schreibt = null; k.alt = k.text || ""; k.text = k.roh = HWA.waechter(r.text.replace(/^#+ .*\n+/, ""), a.quellen.map(function (q) { return q.nr; })); k.hin = HWA.pruefKapitel(a, k.text).concat(c.sauber.kurz(a, k.text)); HWA.merke(a, (wunsch ? "Kapitel „" + k.t + "“ geändert: " + wunsch.slice(0, 80) : "Entwurf für „" + k.t + "“"), r.von, heute()); W.wunsch = ""; W.meldung = "Fertig geschrieben. Lies es in Ruhe durch."; LR.sichern(); c.zeichne(true);
    }, function (e) { W.schreibt = null; throw e; });
  }
  function zeigeKapitel(a) {
    var i = W.kap, k = a.kapitel[i], letztes = i >= a.kapitel.length - 1, out = [el("p", { "class": "leise klein-text", text: "Kapitel " + (i + 1) + " von " + a.kapitel.length }), el("h2", { text: k.t }), k.ziel ? el("p", { "class": "leise", text: k.ziel }) : null].concat(lage());
    if (!k.text) {
      out.push(feld("w-notiz", "Was fällt dir dazu ein?", "(Stichworte reichen, du kannst es auch leer lassen)", { type: "textarea", rows: "3", wert: k.notiz || "", merke: function (t) { k.notiz = t; halte(); } }));
      out.push(LR.kiDa() ? knopf("Entwurf schreiben lassen", function () { schreib(a, i, "").then(null, still); }, "haupt breit", !!W.laeuft) : el("a", { "class": "app-link", href: "#ki", text: "Die KI antwortet gerade nicht. Hier nachsehen" }), knopf("Selbst schreiben", function () { k.text = k.notiz || " "; k.hin = []; HWA.merke(a, "„" + k.t + "“ selbst geschrieben", "", heute()); LR.sichern(); c.zeichne(true); }, "breit", !!W.laeuft));
      return out;
    }
    out.push(feld("w-text", "Dein Text", "(tippe hinein und mach ihn zu deinem)", { type: "textarea", "class": "tisch-text", rows: "16", wert: k.text, merke: function (t) { k.text = t; halte(); c.setzeLive("w-zahl", (t.match(/\S+/g) || []).length + " von etwa " + (k.woerter || 400) + " Wörtern"); } }), el("p", { "class": "leise klein-text", id: "w-zahl", text: (k.text.match(/\S+/g) || []).length + " von etwa " + (k.woerter || 400) + " Wörtern" }));
    if (k.hin && k.hin.length) { out.push(el("div", { "class": "hinweis", id: "w-hin" }, [el("strong", { text: "Schau dir das noch an" }), el("ul", {}, k.hin.map(function (x) { return el("li", { "class": "klein-text", text: x }); }))])); }
    out.push(knopf(letztes ? "Zu allen Kapiteln" : "Nächstes Kapitel", function () { W.kap = letztes ? -1 : W.kap + 1; W.meldung = W.fehler = ""; c.zeichne(); }, "haupt breit"));
    if (LR.kiDa()) { out.push(mehr("Von der KI ändern lassen", [feld("w-wunsch", "Was soll anders werden?", "", { wert: W.wunsch, placeholder: "z. B. einfacher, mehr Beispiele", merke: function (t) { W.wunsch = t; } }), knopf("Ändern", function () { var w = c.wert("w-wunsch"); if (w) { schreib(a, i, w).then(null, still); } }, "haupt klein", !!W.laeuft), k.alt ? knopf("Vorige Fassung zurückholen", function () { var t = k.text; k.text = k.alt; k.alt = t; LR.sichern(); c.zeichne(true); }, "klein") : null])); }
    out.push(mehr("Prüfen", [el("div", { "class": "zeile" }, [knopf("Belege und Zahlen prüfen", function () { k.hin = HWA.pruefKapitel(a, k.text).concat(c.sauber.kurz(a, k.text)); W.meldung = k.hin.length ? "" : "Alle Belege und Zahlen passen zu deinen Quellen."; LR.sichern(); c.zeichne(true); }, "klein"), knopf("Auf Plagiat prüfen", function () { LR.sichern(); c.sauber.pruefeText("a:" + a.id + ":" + i); }, "klein"), LR.daten().belege.length ? knopf("Merkkarten einsetzen", function () { c.sauber.setzZiel("a:" + a.id + ":" + i); c.sauber.karten(); }, "klein") : null])]));
    return out;
  }

  /* 4. Fertig: ein Knopf, eine Datei. Darunter nur, was vor dem Abgeben noch zu tun ist. */
  function schrittFertig(a) {
    var da = a.kapitel.filter(function (k) { return k.text; }).length, out = [el("h2", { text: "Deine Arbeit als Word-Datei" })].concat(lage());
    if (!da) { return out.concat([el("p", { text: "Dafür brauchst du zuerst mindestens ein Kapitel." }), knopf("Zum Schreiben", function () { gehSchritt(3); }, "haupt breit")]); }
    var ganz = HWA.zusammen(a, HW, p().profil_id), offen = HWA.unberuehrt(a), luecken = (ganz.match(/\?\?/g) || []).length, leer = a.kapitel.length - da, tun = [];
    if (leer) { tun.push(el("li", { text: zahl(leer, "Kapitel ist", "Kapitel sind") + " noch leer." })); }
    if (offen.length) { tun.push(el("li", { id: "w-roh", text: offen.length + " von " + a.kapitel.length + " Kapiteln hat nur die KI geschrieben. Lies sie durch und schreib sie in deinen Worten um. So abgeben ist an vielen Unis verboten." })); }
    if (luecken) { tun.push(el("li", { text: "An " + zahl(luecken, "Stelle", "Stellen") + " steht „??“. Dort fehlt die Seitenzahl. Schlag sie in der Quelle nach." })); }
    out.push(el("p", { "class": "leise", text: "Alles in einer Datei: Titelblatt, dein Text, Belege und die Liste deiner Quellen." }), knopf("Word-Datei holen", function () { LR.wordSofort({ titel: a.titel || a.frage, text: ganz, frist: a.frist }); W.meldung = "Deine Word-Datei ist fertig."; }, "haupt breit"));
    if (!trim(p().name)) { out.splice(out.length - 1, 0, feld("w-name", "Dein Name für das Titelblatt", "(freiwillig)", { wert: "", merke: function (t) { p().name = trim(t).slice(0, 80); clearTimeout(W.uhrN); W.uhrN = setTimeout(c.sichern, 600); } })); }
    if (tun.length) { out.push(el("div", { "class": "hinweis", id: "w-vorher" }, [el("strong", { text: "Bevor du sie abgibst" }), el("ul", {}, tun), offen.length ? knopf("Kapitel durchgehen", function () { for (var i = 0; i < a.kapitel.length; i++) { if (a.kapitel[i].t === offen[0]) { W.kap = i; break; } } W.meldung = W.fehler = ""; c.zeichne(); }, "klein") : null])); }
    function lies(was) { ki(W, function (v) { return HWA.professorAuftrag(rahmen(), p().kriterien, a.kapitel.map(function (k) { return "## " + k.t + "\n" + (k.text || ""); }).join("\n\n").slice(0, Math.max(5000, (v.kontext || 12000) - 4500)), was); }, "Ich lese deine Arbeit wie eine strenge Lehrperson …", true).then(function (r) { a.gutachten = r.text; a.gutVon = r.von; LR.sichern(); W.gut = true; c.zeichne(true); }, still); }
    var gutTeile = [el("p", { "class": "leise klein-text", text: "Feedback holen (freiwillig):" }), el("p", { "class": "leise klein-text", text: "Eine KI liest deine Arbeit wie eine strenge Lehrperson. Das ist nur eine Übung, sie kann sich irren." }), LR.kiDa() ? el("div", { "class": "zeile" }, [knopf("Was ist noch schwach?", function () { lies("note"); }, "klein", !!W.laeuft), knopf("Prüfungsfragen üben", function () { lies("fragen"); }, "klein", !!W.laeuft)]) : el("a", { "class": "app-link", href: "#ki", text: "KI verbinden" }), a.gutachten ? el("div", { "class": "blase", id: "w-gut", text: a.gutachten.replace(/\*\*/g, "") }) : null];
    var mb = mehrBox(4, gutTeile.concat([knopf("Text vorher ansehen und ändern", function () { LR.neuerText({ titel: a.titel || a.frage, text: ganz, frist: a.frist }); location.hash = "#schreibtisch"; }, "klein"), el("p", { "class": "leise klein-text", text: "Viele Unis wollen wissen, was die KI gemacht hat. Diese Liste habe ich für dich mitgeschrieben:" }), knopf("Liste: Was hat die KI gemacht?", function () { LR.neuerText({ titel: "Arbeitsverlauf: " + (a.titel || a.frage).slice(0, 60), text: HWA.protokollText(a) }); location.hash = "#schreibtisch"; }, "klein"),
      knopf(W.weg === a.id ? "Noch einmal tippen zum Löschen" : "Arbeit löschen", function () { if (W.weg !== a.id) { W.weg = a.id; this.textContent = "Noch einmal tippen zum Löschen"; return; } var D = LR.daten(); D.arbeiten = D.arbeiten.filter(function (x) { return x.id !== a.id; }); W.id = W.weg = ""; LR.sichern(); c.zeichne(); }, "leicht")]), "w-feedback"); if (W.gut) { mb.setAttribute("open", "open"); W.gut = false; } out.push(mb);
    return out;
  }
  function zeigeWerkstatt() {
    var a = arbeit(); if (a) { return zeigeArbeit(a); } var D = LR.daten(), out = [].concat(lage());
    var neu = [feld("w-neu", "Worum soll es gehen?", "(eine grobe Idee reicht)", { type: "textarea", rows: "3", wert: W.idee || "", placeholder: "z. B. Referat über Haie", merke: function (t) { W.idee = t; } }), knopf("Los", function () { var t = c.wert("w-neu"); if (t.length < 3) { W.fehler = "Schreib zuerst in ein paar Wörtern, worum es gehen soll."; c.zeichne(true); return; } if (HWSTU.schulSatz(t) && !p().hochschule) { HWV.bereit(Z()).funktionen["frage:wofuer"] = "schule"; c.sichern(); } var n = HWA.neu({ idee: t, typ: HWSTU.typAus(t) || (schule() ? "referat" : "hausarbeit") }, Date.now()); if (/\?\s*$/.test(t)) { n.frage = t; } LR.daten().arbeiten.unshift(n); W.idee = W.fehler = W.meldung = ""; W.such = undefined; W.id = n.id; W.kap = -1; W.schritt = 1; W.fuer = n.id; LR.sichern(); c.zeichne(); }, "haupt breit")];
    if (D.arbeiten.length) { out.push(el("div", { "class": "liste" }, D.arbeiten.map(function (x) { return el("button", { type: "button", "class": "lern-zeile", klick: function () { oeffneArbeit(x.id); c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: x.titel || x.frage || x.idee }), el("span", { "class": "zeile-unter", text: "Als Nächstes: " + HWA.schritt(x)[1] })]); }))); out.unshift(el("h2", { text: "Meine Arbeiten" })); out.push(mehr("Neue Arbeit anfangen", neu, "w-anfang")); } else { out.push(el("div", { "class": "karte" }, neu)); }
    return out;
  }
  function oeffneArbeit(id) { W.id = id; W.kap = -1; W.schritt = 0; W.such = undefined; W.meldung = W.fehler = ""; }

  /* ---------- Eigene Knoepfe ---------- */
  function zeigeKnoepfe() {
    var D = LR.daten(), l = D.knoepfe, k = l.filter(function (x) { return x.id === K.id; })[0], out = status(K);
    if (k) {
      out.push(el("h2", { text: k.name })); out.push(feld("k-text", "Text", "", { type: "textarea", rows: "7", wert: K.text, merke: function (t) { K.text = t; } })); out.push(knopf(LR.kiDa() ? "Los" : "KI verbinden", function () { if (!LR.kiDa()) { location.hash = "#ki"; return; } K.text = c.wert("k-text"); if (K.text.length < 3) { return; } lauf(k, ""); }, "haupt", !!K.laeuft));
      if (K.erg) { out.push(el("div", { "class": "blase", id: "k-erg", text: K.erg })); out.push(el("p", { "class": "leise klein-text", text: "Von einer KI. Prüf Fakten nach." })); out.push(chips(function (w) { lauf(k, w); })); out.push(c.kopierKnopf("Kopieren", function () { return K.erg; })); }
      out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Knopf ändern" }), feld("k-name", "Name", "", { wert: k.name, merke: function (t) { k.name = t; halte(); } }), feld("k-auf", "Was soll er tun?", "", { type: "textarea", rows: "3", wert: k.auftrag, merke: function (t) { k.auftrag = t; halte(); } }), knopf("Knopf löschen", function () { if (W.weg !== k.id) { W.weg = k.id; this.textContent = "Noch einmal tippen zum Löschen"; return; } D.knoepfe = l.filter(function (x) { return x.id !== k.id; }); K.id = W.weg = ""; LR.sichern(); c.zeichne(); }, "leicht")])); return out;
    }
    out.push(el("p", { "class": "leise", text: "Bau dir Werkzeuge, wie du sie brauchst. Sag einfach, was der Knopf tun soll." }));
    if (l.length) { out.push(el("div", { "class": "liste", id: "k-liste" }, HWP.ordne(Z(), l, function (x) { return "knopf:" + x.id; }, heute()).map(function (x) { return el("button", { type: "button", "class": "lern-zeile", klick: function () { K.id = x.id; K.erg = ""; HWP.merke(Z(), "knopf:" + x.id, heute()); c.sichern(); c.zeichne(); } }, [el("span", { "class": "zeile-titel", text: x.name }), el("span", { "class": "zeile-unter", text: x.auftrag })]); }))); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Neuer Knopf" }), feld("k-neu", "Was soll er tun?", "", { type: "textarea", rows: "2", placeholder: "z. B. Mach aus meinen Notizen fünf Prüfungsfragen" }), feld("k-nn", "Name", "", { placeholder: "z. B. Prüfungsfragen" }), knopf("Knopf bauen", function () { var t = c.wert("k-neu"), n = c.wert("k-nn") || t.split(/\s+/).slice(0, 4).join(" "); if (t.length < 6) { K.fehler = "Beschreib kurz, was der Knopf tun soll."; c.zeichne(true); return; } var x = { id: "k" + heute().toString(36), name: n.slice(0, 40), auftrag: t }; l.push(x); K.id = x.id; K.fehler = K.erg = ""; LR.sichern(); c.zeichne(); }, "haupt")]));
    var frei = HWA.KNOPF_IDEEN.filter(function (i) { return !l.some(function (x) { return x.name === i[0]; }); }); if (frei.length) { out.push(el("div", { "class": "liste-kopf" }, [el("span", { text: "Fertige zum Dazunehmen" })])); out.push(el("div", { "class": "chips" }, frei.map(function (i) { return knopf("+ " + i[0], function () { l.push({ id: "k" + HWL.id(i[0]), name: i[0], auftrag: i[1] }); LR.sichern(); c.zeichne(true); }, "chip"); }))); } return out;
  }
  function lauf(k, wunsch) { ki(K, HWA.knopfAuftrag(wunsch ? { auftrag: k.auftrag + " Diesmal: " + wunsch + "." } : k, K.text.slice(0, 20000), rahmen()), k.name + " …", true).then(function (r) { K.erg = r.text; K.von = r.von; c.zeichne(true); }, still); }

  /* ---------- Was ich ueber dich gelernt habe ---------- */
  function zeigeKennen() {
    var N = { lernen: "Lernen", werkstatt: "Werkstatt", schreibtisch: "Schreibtisch", quellen: "Quellen", pruefer: "Text prüfen", knoepfe: "Eigene Knöpfe", uni: "Blätter vom Prof", chat: "Chat", werkzeuge: "Zeitplan", projekte: "Projekte" }, l = HWP.bericht(Z(), LR.daten().karten, heute(), N), D = LR.daten(), ge = D.arbeiten.length, ka = D.karten.length;
    return [el("p", { "class": "leise", text: "Ich passe Reihenfolge, Vorschläge und Antworten an dich an. Alles, was ich mir dafür merke, steht hier und bleibt auf deinem Gerät." })].concat(c.studiumKarte ? [c.studiumKarte()] : []).concat([el("div", { "class": "karte" }, [el("h3", { text: "Gelernt" })].concat(l.length ? l.map(function (x) { return el("p", { text: x }); }) : [el("p", { "class": "leise", text: "Noch nicht viel. Benutz mich ein paar Tage." })])), el("div", { "class": "karte" }, [el("h3", { text: "Geschafft" }), el("p", { text: zahl(ka, "Karteikarte", "Karteikarten") + ", " + HWL.sitzt(D.karten) + " % sitzen. " + zahl(D.docs.length, "Unterlage", "Unterlagen") + ". " + zahl(ge, "Arbeit", "Arbeiten") + " in der Werkstatt, " + D.arbeiten.reduce(function (a, x) { return a + x.kapitel.filter(function (k) { return k.text; }).length; }, 0) + " Kapitel geschrieben." })]), el("div", { "class": "karte" }, [feld("p-wunsch", "Sag mir, wie du es haben willst", "", { placeholder: "z. B. Duz mich nicht, sei strenger, keine Fremdwörter" }), knopf("Merken", function () { var t = c.wert("p-wunsch"); if (!t) { return; } Z().vorlieben = Z().vorlieben || []; Z().vorlieben.push({ regel: t, bereich: "", seit: new Date().toISOString().slice(0, 10) }); c.sichern(); c.zeichne(); }, "klein")].concat((Z().vorlieben || []).map(function (v, i) { return el("div", { "class": "zeile" }, [el("span", { "class": "wachse", text: v.regel }), knopf("Weg", function () { Z().vorlieben.splice(i, 1); c.sichern(); c.zeichne(true); }, "klein")]); }))), knopf("Gelerntes vergessen", function () { HWP.vergiss(Z()); c.sichern(); c.zeichne(); }, "leicht")]);
  }
  /* ---------- Startseite: die zwei Dinge, die jetzt am meisten bringen ---------- */
  function vorschlaege() { var D = LR.daten(), a = D.arbeiten.filter(function (x) { return HWA.schritt(x)[0] !== "fertig"; })[0], pt = D.pruefung ? tage(D.pruefung) : 0, wf = HWV.ist(Z(), "frage:wofuer"); return HWP.naechstes(Z(), { dran: LR.faellig(), pruefung: pt > 0 ? pt : 0, arbeit: a ? { titel: (a.titel || a.frage || a.idee).slice(0, 50), schritt: HWA.schritt(a)[1] } : null, frist: a && a.frist ? tage(a.frist) : null, studium: wf === "studium" || !!p().hochschule, leitfaden: !!(p().regeln && p().regeln.length), karten: D.karten.length, lernen: HWV.ist(Z(), "frage:bedarf") !== "schreiben" }); }
  function karten() { return vorschlaege().map(function (v) { HWP.gezeigt(Z(), v.id); return el("a", { "class": "start-karte", id: "s-v-" + v.id, href: "#" + v.ziel, klick: function () { HWP.geklickt(Z(), v.id); if (v.id === "arbeit") { var a = LR.daten().arbeiten.filter(function (x) { return HWA.schritt(x)[0] !== "fertig"; })[0]; if (a) { oeffneArbeit(a.id); } } c.sichern(); } }, [el("span", { "class": "k-kopf" }, [el("span", { "class": "k-bild" }, [c.zeichen({ lernen: "karten", werkstatt: "stift", uni: "wissen" }[v.ziel] || "funke", 20)]), el("strong", { text: v.text })]), el("span", { "class": "k-satz", text: v.warum })]); }); }
  function zurueck(s) { if (s === "werkstatt" && W.id) { if (W.kap >= 0) { W.kap = -1; } else { W.id = ""; } W.fehler = W.meldung = ""; c.zeichne(); return true; } if (s === "knoepfe" && K.id) { K.id = K.erg = K.fehler = ""; c.zeichne(); return true; } return false; }
  function knopfDa(id) { return LR.daten().knoepfe.filter(function (x) { return x.id === id; })[0] || null; }
  function ort(s, u) {
    if (s === "knoepfe") { if (!u) { return knopfDa(K.id) ? { id: K.id } : {}; } if (K.id !== (u.id || "")) { K.erg = K.fehler = ""; } K.id = u.id || ""; return u; }
    var a = arbeit(); if (!u) { return a ? W.kap >= 0 && a.kapitel[W.kap] ? { id: W.id, s: 3, kap: W.kap } : { id: W.id, s: schrittJetzt(a) } : {}; }
    W.id = u.id || ""; W.kap = u.kap === undefined ? -1 : u.kap; W.schritt = u.s || 0; W.fuer = W.id; W.fehler = W.meldung = ""; return u;
  }
  function ortName(s, u) { if (!u.id) { return ""; } if (s === "knoepfe") { var k = knopfDa(u.id); return k ? k.name : ""; } var a = arbeit(); return !a ? "" : u.kap !== undefined && a.kapitel[u.kap] ? a.kapitel[u.kap].t : SCHRITTE[(u.s || 1) - 1]; }
  return { ort: ort, ortName: ortName, uni: zeigeUni, werkstatt: zeigeWerkstatt, knoepfe: zeigeKnoepfe, kennen: zeigeKennen, blaetterDazu: blaetterDazu, karten: karten, chips: chips, zurueck: zurueck, nachsehen: nachsehen, suche: suche, rahmen: rahmen, uebernehmen: uebernehmen, merkeFunde: function (l) { U.funde = l || []; U.fehler = U.meldung = ""; }, quellenDazu: quellenDazu, oeffne: oeffneArbeit, passend: function (x) { return LR.daten().arbeiten.filter(function (a) { return [x.titel, x.thema].filter(Boolean).some(function (t) { return t === a.idee || t === a.frage || t === a.titel || String(a.idee).slice(0, 120) === t; }); })[0] || null; }, test: { U: U, W: W, K: K } };
}
