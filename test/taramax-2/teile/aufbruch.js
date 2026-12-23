/* TARAMAX – Aufbruch: die erste grosse Forschung direkt nach der Einrichtung, danach der Kompass mit Karten zum Wischen und taeglichen Funden.
   Logik in kompass.js. Gesendet werden Hochschule, Fach, Institut, Abschluss und Suchworte; an die KI (nur wenn eingeschaltet) das Thema. Nie der Name, nie Unterlagen. */
function HWG_UI(c, LR, UR) {
  "use strict";
  var el = c.el, knopf = c.knopf, R = { an: false, live: "", nr: 0, antwort: "", weg: false, sucht: false };
  function Z() { return c.Z(); } function p() { return Z().profil; } function j() { return Date.now(); }
  function K() { return Z() ? HWG.da(Z()) : null; }
  function zahl(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function arbeit() { var k = K(), l = LR.daten().arbeiten, i; for (i = 0; k && i < l.length; i++) { if (l[i].id === k.arbeit) { return l[i]; } } return null; }
  var NAMEN = { unterlagen: "Deine Unterlagen", vorgaben: "Vorgaben deiner Uni", ordnung: "Prüfungsordnung", kriterien: "So wird bewertet", thema: "Dein Thema", quellen: "Echte Quellen", fach: "Einstieg ins Fach", plan: "Dein Fahrplan" };

  /* Welche Schritte lohnen sich bei dieser Person? */
  function schritte() {
    var k = K(), a = k.angaben, st = LR.daten().start, l = [], hat = function (x) { return st.some(function (d) { return d.art === x; }); };
    if (st.length) { l.push("unterlagen"); } if (p().hochschule) { if (!hat("leitfaden")) { l.push("vorgaben"); } if (!hat("ordnung") && p().studiengang) { l.push("ordnung"); } l.push("kriterien"); }
    if (a.frage) { l.push("thema", "quellen"); } else if (p().studiengang) { l.push("fach"); } if (a.frist) { l.push("plan"); } return l;
  }
  function beginne(angaben, lage) {
    var k = Z().kompass = HWG.neu(j()); k.angaben = angaben; k.lage = lage || {}; k.taeglich = !!angaben.frage;
    if (angaben.frage) { HWG.lerne(k, angaben.frage + " " + (angaben.meinung || ""), 3, j()); }
    if (angaben.frage && angaben.vorhaben !== "klausur") {
      var a = HWA.neu({ idee: angaben.frage, typ: /^(nichts|)$/.test(angaben.vorhaben || "") ? "forschung" : angaben.vorhaben, meinung: angaben.meinung || "", frist: angaben.frist || "" }, j()); if (/\?\s*$/.test(angaben.frage)) { a.frage = angaben.frage; }
      LR.daten().arbeiten.unshift(a); k.arbeit = a.id; LR.sichern();
    }
    if (angaben.vorhaben === "klausur" && angaben.frist) { LR.daten().pruefung = angaben.frist; LR.sichern(); }
    c.sichern(); forsche();
  }
  function sag(t) { R.live = t; c.setzeLive("k-live", t); }
  function fund(f) { var k = K(); f.id = f.art + k.funde.length; f.urteil = ""; k.funde.push(f); }

  var TUN = {
    unterlagen: function (k) {
      var st = LR.daten().start.slice(), texte = [], namen = [], n = { skript: 0, karten: 0 };
      st.forEach(function (d) {
        if (d.art === "leitfaden") { var r = HWU.lesen(d.text); if (r.length) { fund({ art: "leitfaden", name: d.name, url: "", regeln: r, von: "datei" }); } else { LR.ablegen(d.name, d.text, false, "leitfaden"); } }
        else if (d.art === "ordnung") { var o = HWG.ordnung(d.text, p().abschluss); o.forEach(function (x) { fund({ art: "ordnung", name: x.name, zeig: x.zeig, stelle: x.stelle, seite: x.seite, quelle: d.name, url: "" }); }); LR.ablegen(d.name, d.text, false); }
        else if (d.art === "arbeit") { texte.push(d.text); namen.push(d.name); HWG.lerne(k, HWG.themen(d.text, 8).join(" "), 1, j()); LR.ablegen(d.name, d.text, false, "arbeit"); }
        else { n.skript++; n.karten += LR.ablegen(d.name, d.text, true); }
      });
      var s = texte.length ? HWG.stil(texte) : null; if (s) { k.stil = s; Z().stilprofil = { kurz: s.kurz, quellen: namen, erstellt: HWG.tag(j()) }; if (s.gendern && !p().schreibweise) { p().schreibweise = s.gendern; } fund({ art: "stil", name: "So schreibst du", zeig: s.kurz, themen: s.themen, quelle: zahl(namen.length, "Arbeit", "Arbeiten") }); }
      LR.daten().start = []; LR.sichern(); return zahl(st.length, "Unterlage", "Unterlagen") + " gelesen" + (n.karten ? ", " + zahl(n.karten, "Karteikarte", "Karteikarten") + " gemacht" : "");
    },
    vorgaben: function () {
      return HWB.leitfaden(p().hochschule, p().studiengang, p().fakultaet, sag).then(function (l) { var da = {}; l = l.filter(function (f) { var s = HWU.alsText(f.regeln).slice(0, 300); if (da[s]) { return false; } da[s] = 1; return true; }); l.slice(0, 3).forEach(function (f) { fund({ art: "leitfaden", name: f.name.replace(/^\[PDF\]\s*/i, ""), url: f.url, regeln: f.regeln, von: "netz", passt: f.fachPasst }); }); return l.length ? zahl(l.length, "Leitfaden", "Leitfäden") + " gefunden" : ""; });
    },
    ordnung: function () {
      var ab = p().abschluss, art = /^(Bachelor|Master)$/.test(ab) ? ab : "Bachelor"; if (/Promotion/.test(ab)) { art = "Promotion"; } sag("Sucht die Prüfungsordnung …");
      return HWB.such([p().hochschule, p().studiengang, art, "Prüfungsordnung Bearbeitungszeit " + (art === "Promotion" ? "Dissertation" : art + "arbeit") + " Leistungspunkte"].join(" ")).then(function (l) {
        l = l.filter(function (x) { return HWB.vonHochschule(HWB.host(x.u), p().hochschule); }).sort(function (a, b) { return gut(b) - gut(a); }).slice(0, 3); if (!l.length) { return ""; } sag("Liest " + zahl(l.length, "Fundstelle", "Fundstellen") + " …");
        function gut(x) { return (/pr(ü|ue)fungsordnung|studienordnung|\bPO\b/i.test(x.t + x.u) ? 3 : 0) + (nenntFach(x.t + " " + x.u + " " + x.x.slice(0, 1500)) ? 3 : 0) + (new RegExp(art, "i").test(x.t) ? 1 : 0); }
        return Promise.all(l.map(function (x) { return HWB.lies(x.u).then(function (t) { return { x: x, t: t.length > x.x.length ? t : x.x }; }, function () { return { x: x, t: x.x }; }); })).then(function (y) {
          y = y.map(function (d) { d.o = HWG.ordnung(d.t, ab); d.fach = nenntFach(d.x.t + " " + d.x.u + " " + d.t.slice(0, 5000)); d.w = d.o.length + (d.fach ? 4 : 0); return d; }).filter(function (d) { return d.o.length; }).sort(function (a, b) { return b.w - a.w; }); if (!y.length) { return ""; }
          y[0].o.forEach(function (o) { fund({ art: "ordnung", name: o.name, zeig: o.zeig, stelle: o.stelle, seite: o.seite, quelle: y[0].x.t.slice(0, 110), url: y[0].x.u, unsicher: !y[0].fach }); }); return zahl(y[0].o.length, "Regel", "Regeln") + " gefunden";
        });
      });
    },
    kriterien: function () { sag("Sucht, worauf Prüfende dort achten …"); return HWB.kriterien(p().hochschule, p().studiengang, p().fakultaet).then(function (l) { p().kriterien = l; return l.length ? zahl(l.length, "Punkt", "Punkte") + " gefunden" : ""; }); },
    thema: function (k) {
      var a = k.angaben, ohne = function () { k.suche = [HWQ.suchbegriffe(a.frage) || a.frage]; }; function sagT(t) { if (R.jetzt === "thema") { sag(t); } } if (!LR.kiDa()) { ohne(); return "Suchwörter gebildet, ohne KI"; } sagT("Versteht dein Thema …");
      return LR.kiText(HWG.themaAuftrag({ vorhaben: name(a.vorhaben), fach: p().studiengang, abschluss: p().abschluss, frage: a.frage, meinung: a.meinung }), { onStatus: sagT, gehirn: "G5" }).then(function (r) {
        var t = HWG.themaLesen(r.text); if (!t) { ohne(); return "Suchwörter gebildet"; } k.suche = t.suche.length ? t.suche : [a.frage]; k.unterfragen = t.unterfragen;
        if (t.unterfragen.length) { fund({ art: "unterfragen", name: "Meinst du das so?", liste: t.unterfragen, von: r.von }); } if (t.rueckfrage) { fund({ art: "rueckfrage", name: t.rueckfrage, von: r.von }); } if (t.groesse !== "passt" && t.tipp) { fund({ art: "tipp", name: "Dein Thema ist vielleicht " + t.groesse, zeig: t.tipp, von: r.von }); } return "verstanden, " + zahl(t.unterfragen.length, "Teilfrage", "Teilfragen");
      }, function () { ohne(); return "Suchwörter gebildet, die KI hat gerade nicht geantwortet"; });
    },
    quellen: function (k) { sag("Sucht in Crossref und OpenAlex …"); if (!k.suche.length) { k.suche = [HWQ.suchbegriffe(k.angaben.frage) || k.angaben.frage]; } var s = k.suche, w = s.length > 3 ? [s[0], s[2], s[1], s[3]] : s; return HWQ.recherche(w, 14).then(function (l) { return quellenKarten(k, l, 6); }); },
    fach: function (k) { sag("Sucht gute Einstiege in dein Fach …"); var f = p().studiengang.replace(/\s*\(.*\)/, ""); var g = ((p().schwerpunkte || [])[0] || "").split(/[.!?\n]/)[0], gw = HWG.kernworte(g, f); k.suche = [f + " Einführung", gw ? f + " " + gw : f + " Forschung"]; return HWQ.recherche(gw ? [f + " " + gw, f + " Einführung"] : [f + " Einführung", f + " Grundlagen"], 8).then(function (l) { return quellenKarten(k, l, 4); }); },
    plan: function (k) { var z = HWT.zeitplan(k.angaben.frist, HWG.tag(j())); if (!z || !z.etappen || !z.etappen.length) { return ""; } k.plan = z.etappen.map(function (e) { return { name: e.name, von: e.von, bis: e.bis }; }); return "noch " + zahl(z.tage, "Tag", "Tage"); }
  };
  function name(id) { var l = HWG.VORHABEN.filter(function (x) { return x[0] === id; })[0]; return l && id !== "nichts" ? l[1] : "eigene Forschung"; }
  function nenntFach(t) { var w = HWG.woerter(p().studiengang); return !w.length || w.some(function (x) { return HWG.woerter(t).indexOf(x) >= 0; }); }
  function knapp(q) { return { titel: q.titel, untertitel: q.untertitel || "", autoren: (q.autoren || []).slice(0, 4), jahr: q.jahr || "", zeitschrift: q.zeitschrift || "", doi: q.doi || "", url: q.url || "", frei: q.frei || "", zugang: q.zugang || "", kurz: q.kurz || "", kurzKi: !!q.kurzKi, kurzfassung: (q.kurzfassung || "").slice(0, 1200) }; }
  function quellenKarten(k, l, n) {
    var a = arbeit(); if (a) { UR.quellenDazu(a, l); LR.sichern(); }
    var gut = l.filter(function (q) { return HWG.passend(k, q); }); gut.sort(function (x, y) { return HWG.wert(k, HWG.quellText(y), j()) - HWG.wert(k, HWG.quellText(x), j()); }).slice(0, n).forEach(function (q) { k.gesehen[HWG.schluessel(q)] = 1; fund({ art: "quelle", name: q.titel, q: knapp(q) }); }); return l.length ? zahl(l.length, "Quelle", "Quellen") + " gefunden" : "";
  }

  /* Ein Schritt nach dem anderen. Jeder darf scheitern, ohne die anderen aufzuhalten. Nach jedem wird gesichert, darum geht es nach dem Schliessen weiter. */
  function forsche() {
    var k = K(), nr = ++R.nr; if (!k || k.fertig) { return; } if (!k.liste) { k.liste = schritte(); } R.an = true; R.live = ""; c.sichern(); c.zeichne(true);
    /* Die KI braucht am laengsten: Sie denkt schon nach, waehrend ich noch bei der Hochschule suche */
    var vorab = k.liste.indexOf("thema") >= 0 && !k.schritte.thema ? Promise.resolve().then(function () { return TUN.thema(k); }) : null; if (vorab) { vorab.then(null, function () {}); }
    (function weiter() {
      if (nr !== R.nr || K() !== k) { return; } var s = k.liste.filter(function (x) { return !k.schritte[x] || k.schritte[x].s === "offen"; })[0]; if (!s) { R.an = false; k.fertig = j(); c.sichern(); c.zeichne(true); return; }
      R.jetzt = s; sag(""); c.zeichne(true); var vor = k.funde.length;
      zeit(s === "thema" && vorab ? vorab : Promise.resolve().then(function () { return TUN[s](k); }), s === "thema" ? 150000 : 100000).then(function (t) { k.schritte[s] = { s: t ? "da" : "leer", t: t || "nichts Sicheres gefunden" }; }, function (e) { k.funde.length = Math.max(vor, k.funde.length); k.schritte[s] = { s: "leer", t: navigator.onLine === false ? "kein Internet" : e && e.message === "zeit" ? "hat zu lange gedauert" : "gerade nicht erreichbar", nochmal: true }; }).then(function () { if (nr !== R.nr) { return; } c.sichern(); weiter(); });
    })();
  }
  function zeit(v, ms) { return new Promise(function (ok, nein) { var t = setTimeout(function () { nein(new Error("zeit")); }, ms); v.then(function (x) { clearTimeout(t); ok(x); }, function (e) { clearTimeout(t); nein(e); }); }); }
  function nochmal() { var k = K(); k.liste.forEach(function (s) { if (k.schritte[s] && k.schritte[s].nochmal) { delete k.schritte[s]; } }); k.fertig = 0; forsche(); }

  /* ---------- Urteil: jede Karte aendert sofort etwas ---------- */
  function quelleAn(q, an) { var a = arbeit(); if (a) { a.quellen.forEach(function (x) { if (HWG.schluessel(x) === HWG.schluessel(q)) { x.an = an; } }); LR.sichern(); } }
  function urteil(f, u) {
    var k = K(), alt = f.urteil; f.urteil = u; R.antwort = "";
    if (f.art === "leitfaden" && u === "ja") { k.funde.forEach(function (x) { if (x !== f && x.art === "leitfaden" && !x.urteil) { x.urteil = "weg"; } }); UR.uebernehmen({ name: f.name, url: f.url, regeln: f.regeln }, f.von); f.regeln = []; }
    if (f.art === "ordnung" && u === "ja") { k.fest.push({ name: f.name, zeig: f.zeig, url: f.url }); }
    if (f.art === "stil" && u === "nein") { Z().stilprofil = { kurz: "", quellen: [], erstellt: "" }; k.stil = null; }
    if (f.art === "unterfragen" && u === "nein") { k.unterfragen = []; }
    if (f.art === "quelle" && u !== "weiss") { HWG.lerne(k, HWG.quellText(f.q), u === "ja" ? 1 : -0.7, j()); quelleAn(f.q, u === "ja"); }
    c.sichern(); c.zeichne(true); return alt;
  }
  function antworte(f) { var t = c.wert("k-antwort"), a = arbeit(); if (!t) { return; } if (a) { a.meinung = (a.meinung ? a.meinung + "\n" : "") + f.name + " " + t; LR.sichern(); } HWG.lerne(K(), t, 2, j()); f.zeig = t; urteil(f, "ja"); }

  function link(u, t) { return u ? el("a", { "class": "klein-text", href: u, target: "_blank", rel: "noopener noreferrer", text: t || "Quelle ansehen" }) : null; }
  function quelleTeile(q, warum) { return [warum ? el("p", { "class": "leise klein-text", text: warum }) : null, el("h3", { "class": "k-gross", text: q.titel }), el("p", { "class": "leise klein-text", text: q.autoren.slice(0, 3).join("; ") + (q.jahr ? " (" + q.jahr + ")" : "") + (q.zeitschrift ? ", " + q.zeitschrift : "") }), c.quelle.fuss(q)]; }
  function karteInhalt(f) {
    if (f.art === "leitfaden") { return ["Ist das der Leitfaden für dich?", [el("h3", { "class": "k-gross", text: f.name }), f.passt === false ? el("p", { "class": "warn-text klein-text", text: "Dein Fach kommt darin nicht vor. Schau genau hin." }) : null, el("ul", {}, f.regeln.slice(0, 6).map(function (r) { return el("li", { "class": "klein-text", text: r.name + ": " + r.zeig }); })), link(f.url)]]; }
    if (f.art === "ordnung") { return ["Stimmt das bei dir?", [el("p", { "class": "leise klein-text", text: f.name }), el("h3", { "class": "k-gross", text: f.zeig }), el("p", { "class": "klein-text", text: "Da steht" + (f.seite ? " (Seite " + f.seite + ")" : "") + ": „" + f.stelle + "“" }), f.unsicher ? el("p", { "class": "warn-text klein-text", text: "Vielleicht gilt das für ein anderes Fach." }) : null, el("p", { "class": "leise klein-text", text: "Aus: " + f.quelle }), link(f.url)]]; }
    if (f.art === "stil") { return ["Erkennst du dich?", [el("h3", { "class": "k-gross", text: f.name }), el("p", { text: f.zeig }), f.themen && f.themen.length ? el("p", { "class": "leise klein-text", text: "Deine Themen bisher: " + f.themen.join(", ") }) : null, el("p", { "class": "leise klein-text", text: "Gemessen an " + f.quelle + " von dir." })]]; }
    if (f.art === "unterfragen") { return [f.name, [el("ul", {}, f.liste.map(function (x) { return el("li", { text: x }); })), el("p", { "class": "leise klein-text", text: "Vorschlag der KI. So teile ich dein Thema auf." })]]; }
    if (f.art === "tipp") { return [f.name, [el("p", { text: f.zeig }), el("p", { "class": "leise klein-text", text: "Einschätzung der KI, keine Vorschrift." })]]; }
    if (f.art === "rueckfrage") { return ["Eine Frage an dich", [el("h3", { "class": "k-gross", text: f.name }), c.feld("k-antwort", "Deine Antwort", "", { type: "textarea", rows: "2", wert: R.antwort, merke: function (t) { R.antwort = t; } })]]; }
    return ["Passt das zu dir?", quelleTeile(f.q)];
  }
  function stapel(titel, teile, ja, nein, weiss, worte, rest) {
    var k = el("div", { "class": "karte fk kompass-karte", id: "k-karte" }, [el("p", { "class": "kompass-frage" }, [el("strong", { text: titel }), rest ? el("span", { "class": "leise klein-text", text: rest }) : null])].concat(teile)); c.wischbar(k, ja, nein);
    return [k, el("div", { "class": "kompass-knoepfe" }, [knopf(worte[1], nein, "stop"), weiss ? knopf(worte[2] || "Weiß nicht", weiss, "leicht") : null, knopf(worte[0], ja, "haupt")]), el("p", { "class": "leise klein-text mitte", text: "Oder wischen: rechts " + worte[0] + ", links " + worte[1] + "." })];
  }
  function offen() { var k = K(); return k ? k.funde.filter(function (f) { return !f.urteil && !(f.art === "quelle" && c.nurFrei() && HWZ.zugang(f.q) === "kosten"); }) : []; }
  /* Alte Funde wissen noch nicht, ob sie Geld kosten: einmal nachsehen */
  function preiseHolen() { var k = K(); if (!k || R.preise || navigator.onLine === false) { return; } R.preise = true; var l = k.funde.filter(function (f) { return f.art === "quelle" && !f.urteil && f.q.doi && !HWZ.zugang(f.q); }).map(function (f) { return f.q; }); if (l.length) { HWQ.zugangPruefen(l).then(function () { c.sichern(); if (/^(kompass|start)$/.test(c.seite())) { c.zeichne(true); } }, function () { R.preise = false; }); } }

  /* ---------- Taeglich: hoechstens drei Funde, dann ist Schluss ---------- */
  function heuteOffen() { var k = K(), h = k && k.heute; return h && h.tag === HWG.tag(j()) ? h.karten.filter(function (x) { return !x.u; }) : []; }
  function heuteHolen(still) {
    var k = K(); if (!k || !k.fertig || R.sucht || (k.heute && k.heute.tag === HWG.tag(j()))) { return; } var w = HWG.suchworte(k, j()); if (!w.length || navigator.onLine === false) { return; } R.sucht = true; if (!still) { c.zeichne(true); }
    HWQ.recherche(w, 20).then(function (l) { R.sucht = false; var g = HWG.waehle(k, l, j(), 3); k.heute = { tag: HWG.tag(j()), karten: g.map(function (x) { k.gesehen[HWG.schluessel(x.q)] = 1; return { q: knapp(x.q), warum: x.warum, u: "" }; }) }; c.sichern(); if (/^(kompass|start)$/.test(c.seite())) { c.zeichne(true); } }, function () { R.sucht = false; if (c.seite() === "kompass") { c.zeichne(true); } });
  }
  function heuteUrteil(x, u) { var k = K(), a = arbeit(); x.u = u; HWG.lerne(k, HWG.quellText(x.q), u === "ja" ? 1 : -0.7, j()); if (u === "ja") { if (a) { UR.quellenDazu(a, [knapp(x.q)]); quelleAn(x.q, true); } else { k.merk = (k.merk || []).concat([x.q]).slice(-60); } } c.sichern(); c.zeichne(true); }

  /* ---------- Seite ---------- */
  function zeige() {
    var k = K(), out = []; if (!k) { return [el("div", { "class": "karte" }, [el("h2", { text: "Noch kein Kompass" }), el("p", { text: "Ich kann mich genau auf dein Studium oder dein Thema einstellen. Dafür forsche ich einmal gründlich." }), c.feld("k-thema", "Dein Thema oder deine Forschungsfrage", "(kannst du leer lassen)", { type: "textarea", rows: "2" }), knopf("Forschen", function () { beginne({ frage: c.wert("k-thema"), vorhaben: "nichts" }, {}); }, "haupt", !p().studiengang && !p().hochschule && false)])]; }
    if (!k.fertig || R.zusehen) {
      if (!k.fertig) { R.zusehen = true; }
      if (!k.fertig && !R.an) { setTimeout(function () { if (!R.an) { forsche(); } }, 0); }
      out.push(el("h2", { text: k.fertig ? "Fertig. Ich bin auf dich eingestellt" : "Ich stelle mich auf dich ein" }), el("p", { "class": "leise", text: k.fertig ? "Schau dir in Ruhe an, was ich gefunden habe." : "Das passiert nur einmal und dauert ein paar Minuten. Lass TARAMAX dabei offen." }));
      out.push(el("div", { "class": "karte", id: "k-lauf" }, (k.liste || []).map(function (s) { var x = k.schritte[s], da = x && x.s !== "offen", jetzt = R.jetzt === s && !da; return el("div", { "class": "kompass-schritt" + (jetzt ? " jetzt" : "") }, [el("span", { "class": "stufe-punkt" + (da && x.s === "da" ? " an" : "") }, [da && x.s === "da" ? c.zeichen("haken", 16) : null]), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: NAMEN[s] }), el("span", { "class": "leise klein-text block", id: jetzt ? "k-live" : null, text: da ? x.t : jetzt ? R.live || "Fängt an …" : "" })])]); })));
      out.push(k.fertig ? knopf("Ergebnisse ansehen", function () { R.zusehen = false; c.zeichne(); }, "haupt breit") : el("a", { "class": "app-link", href: "#start", text: "Schon mal umschauen" })); return out;
    }
    var o = offen();
    if (o.length) { var f = o[0], x = karteInhalt(f), beurteilt = k.funde.length - o.length, rf = f.art === "rueckfrage"; if (!beurteilt) { out.push(el("h2", { text: "Das habe ich herausgefunden" }), el("p", { "class": "leise", text: "Schau kurz drüber. Jede Karte macht mich genauer." })); }
      return out.concat(rf ? [el("div", { "class": "karte kompass-karte", id: "k-karte" }, [el("p", { "class": "kompass-frage" }, [el("strong", { text: x[0] }), el("span", { "class": "leise klein-text", text: "noch " + o.length })])].concat(x[1])), el("div", { "class": "kompass-knoepfe" }, [knopf("Überspringen", function () { urteil(f, "weiss"); }, "leicht"), knopf("Antworten", function () { antworte(f); }, "haupt")])]
        : stapel(x[0], x[1], function () { urteil(f, "ja"); }, function () { urteil(f, "nein"); }, function () { urteil(f, "weiss"); }, f.art === "quelle" ? ["Passt", "Passt nicht"] : f.art === "tipp" ? ["Verstanden", "Sehe ich anders"] : f.art === "leitfaden" ? ["Ja, das ist er", "Nein"] : ["Stimmt", "Stimmt nicht"], "noch " + o.length)).concat([el("div", { "class": "mitte" }, [knopf("Den Rest später", function () { location.hash = "#start"; }, "nur-text")])]); }
    var h = heuteOffen(); if (h.length) { var n = h[0]; return [el("h2", { text: "Für dich heute" })].concat(stapel("Interessiert dich das?", quelleTeile(n.q, n.warum), function () { heuteUrteil(n, "ja"); }, function () { heuteUrteil(n, "nein"); }, null, ["Mehr davon", "Weniger davon"], "noch " + h.length)); }
    return out.concat(uebersicht(k));
  }
  function uebersicht(k) {
    var a = arbeit(), out = [], wissen = [], fehlt = [], r = p().regeln || [], an = a ? a.quellen.filter(function (q) { return q.an; }).length : 0;
    out.push(el("h2", { text: k.heute && k.heute.tag === HWG.tag(j()) && k.heute.karten.length ? "Fertig für heute" : "Ich bin auf dich eingestellt" }));
    if (p().hochschule) { wissen.push(p().hochschule + (p().studiengang ? ", " + p().studiengang : "") + (p().abschluss && p().abschluss !== "offen" ? ", " + p().abschluss : "") + (p().semester ? ", Semester " + p().semester : "")); } if (r.length) { wissen.push(zahl(r.length, "Vorgabe", "Vorgaben") + " aus deinem Leitfaden"); } k.fest.forEach(function (x) { wissen.push(x.name + ": " + x.zeig); }); if ((p().kriterien || []).length) { wissen.push(zahl(p().kriterien.length, "Punkt", "Punkte") + ", nach denen deine Uni bewertet"); } if (k.stil) { wissen.push("Dein Schreibstil: " + k.stil.kurz); } if (an) { wissen.push(zahl(an, "Quelle", "Quellen") + " von dir ausgewählt"); }
    if (p().hochschule && !r.length) { fehlt.push(["Der Leitfaden deiner Uni. Oft liegt er hinter dem Uni-Login.", "#uni", "Leitfaden geben"]); } if (a && !a.frage) { fehlt.push(["Deine genaue Forschungsfrage", "#werkstatt", "Frage finden"]); } if (!k.angaben.frage) { fehlt.push(["Dein Thema. Dann suche ich passende Quellen.", "#werkstatt", "Idee eintragen"]); }
    if (a) { out.push(knopf("Weiter mit deiner Arbeit: " + HWA.schritt(a)[1], function () { UR.oeffne(a.id); location.hash = "#werkstatt"; }, "haupt breit")); } else if (LR.daten().karten.length) { out.push(knopf("Lernen", function () { location.hash = "#lernen"; }, "haupt breit")); }
    if (p().studiengang || k.angaben.frage) { out.push(c.paket.ladeKarte(false)); if (c.paket.test.V.l.length) { out.push(el("a", { "class": "app-link", href: "#wissen", text: "Gespeichertes Grundwissen öffnen" })); } }
    if (wissen.length) { out.push(el("div", { "class": "karte", id: "k-wissen" }, [el("h3", { text: "Das weiß ich" }), el("ul", {}, wissen.map(function (x) { return el("li", { text: x }); }))])); }
    if (fehlt.length) { out.push(el("div", { "class": "karte", id: "k-fehlt" }, [el("h3", { text: "Das fehlt mir noch" })].concat(fehlt.map(function (x) { return el("div", { "class": "zeile" }, [el("span", { "class": "wachse klein-text", text: x[0] }), el("a", { "class": "app-link", href: x[1], text: x[2] })]); })))); }
    if (k.unterfragen.length) { out.push(el("details", { "class": "karte" }, [el("summary", {}, [el("strong", { text: "Teilfragen zu deinem Thema" })]), el("ul", {}, k.unterfragen.map(function (x) { return el("li", { text: x }); }))])); }
    if (k.plan) { out.push(el("details", { "class": "karte", id: "k-plan" }, [el("summary", {}, [el("strong", { text: "Dein Fahrplan" })])].concat(k.lage.spaet === "j" ? [el("p", { "class": "leise klein-text", text: "Du fängst oft spät an. Darum zählt vor allem der erste Schritt." })] : []).concat(k.plan.map(function (e) { return el("p", { "class": "klein-text", text: tagText(e.von) + " bis " + tagText(e.bis) + ": " + e.name }); })))); }
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Jeden Tag etwas für dich" }), el("p", { "class": "leise klein-text", text: "Höchstens drei echte Quellen zu deinem Thema, eine davon zum Überraschen. Danach ist Schluss. Gesendet werden nur Suchwörter." }), k.heute && k.heute.tag === HWG.tag(j()) && !k.heute.karten.length ? el("p", { "class": "klein-text", id: "k-nichts", text: "Heute war nichts Passendes dabei. Lieber nichts als etwas Falsches." }) : null, knopf(k.taeglich ? "Ist an. Ausschalten" : "Einschalten", function () { k.taeglich = !k.taeglich; c.sichern(); if (k.taeglich) { heuteHolen(); } c.zeichne(true); }, "klein"), k.heute && k.heute.tag === HWG.tag(j()) ? null : knopf(R.sucht ? "Sucht …" : "Jetzt holen", function () { heuteHolen(); }, "klein", R.sucht || !HWG.suchworte(k, j()).length)]));
    if (k.merk && k.merk.length) { out.push(el("details", { "class": "karte" }, [el("summary", {}, [el("strong", { text: "Gemerkt (" + k.merk.length + ")" })])].concat(k.merk.slice().reverse().map(function (q) { return el("p", { "class": "klein-text" }, [q.titel + " ", link(q.frei || (q.doi ? "https://doi.org/" + q.doi : q.url), "ansehen")]); })))); }
    out.push(el("div", { "class": "zeile" }, [k.liste.some(function (s) { return k.schritte[s] && k.schritte[s].nochmal; }) ? knopf("Fehlgeschlagenes noch einmal", nochmal, "klein") : null, knopf(R.weg ? "Wirklich neu anfangen?" : "Neu forschen", function () { if (!R.weg) { R.weg = true; c.zeichne(true); return; } R.weg = false; k.funde = []; k.fest = []; k.schritte = {}; k.liste = null; k.fertig = 0; forsche(); }, "klein")])); return out;
  }
  function tagText(d) { var x = d.split("-"); return +x[2] + "." + +x[1] + "."; }
  /* Karte fuer die Startseite */
  function startKarte() {
    var k = K(); if (!k) { return null; } var o = offen().length, h = heuteOffen().length, t = !k.fertig ? ["Ich stelle mich auf dich ein", "Tippe, um zuzusehen."] : o ? [zahl(o, "Fund wartet", "Funde warten") + " auf dich", "Stimmt das? Einmal wischen genügt."] : h ? ["Für dich heute: " + zahl(h, "Fund", "Funde"), "Dauert eine Minute."] : null; if (!t) { return null; }
    return el("a", { "class": "start-karte", id: "s-kompass", href: "#kompass" }, [el("span", { "class": "k-kopf" }, [el("span", { "class": "k-bild" }, [c.zeichen("funke", 20)]), el("strong", { text: t[0] })]), el("span", { "class": "k-satz", text: t[1] })]);
  }
  function beimStart() { var k = K(); if (!k) { return; } preiseHolen(); if (!k.fertig) { if (!R.an) { forsche(); } return; } if (k.taeglich && !offen().length) { heuteHolen(true); } }
  return { zeige: zeige, beginne: beginne, startKarte: startKarte, beimStart: beimStart, halt: function () { R.nr++; R.an = false; }, test: { R: R, K: K, offen: offen, urteil: urteil, heuteHolen: heuteHolen } };
}
if (typeof module !== "undefined") { module.exports = HWG_UI; }
