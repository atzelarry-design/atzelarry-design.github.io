/* TARAMAX – Kompass: lernt Person, Hochschule, Fach und Vorhaben kennen, bevor es losgeht, und bleibt danach dabei.
   Vorbild von aussen: Empfehlungen wie bei Video-Apps (Kaltstart mit Karten, Rueckmeldung in Sekunden, Altes verblasst, ab und zu etwas Ueberraschendes).
   Umgedreht: Ziel ist Lernerfolg, nicht Bildschirmzeit. Darum gibt es am Tag hoechstens drei Funde und dann ist Schluss.
   Reine Logik ohne Netz und ohne Oberflaeche. Alles bleibt auf dem Geraet, ist einsehbar und loeschbar. */
var HWG = (function () {
  "use strict";
  var G = {}, TAG = 86400000, HALB = 30 * TAG;
  G.VORHABEN = [["hausarbeit", "Hausarbeit", "Ein längerer Text zu einem Thema"], ["bachelorarbeit", "Bachelorarbeit", "Die große Arbeit am Ende vom Bachelor"], ["masterarbeit", "Masterarbeit", "Die große Arbeit am Ende vom Master"], ["dissertation", "Doktorarbeit", "Eigene Forschung für den Doktortitel"], ["referat", "Referat", "Ein Vortrag vor der Gruppe"], ["expose", "Exposé", "Ein kurzer Plan, bevor du schreibst"], ["klausur", "Klausur oder Prüfung", "Lernen und abfragen lassen"], ["nichts", "Gerade nichts", "Ich schaue mich um"]];
  G.ABSCHLUSS = [["Bachelor", "Bachelor", "Der erste Abschluss"], ["Master", "Master", "Der zweite, nach dem Bachelor"], ["Staatsexamen", "Staatsexamen", "Zum Beispiel in Jura oder Medizin"], ["Lehramt", "Lehramt", "Um Lehrkraft zu werden"], ["Promotion", "Promotion", "Der Weg zum Doktortitel"], ["offen", "Etwas anderes", "oder ich weiß es noch nicht"]];
  /* Kaltstart: acht Karten, jede aendert wirklich etwas */
  G.KARTEN = [
    { id: "kurz", t: "Ich mag kurze Antworten.", ja: "kuerzer", nein: "laenger" },
    { id: "fach", t: "Erklär mir Fachwörter immer gleich mit.", ja: "einfacher", nein: "genauer" },
    { id: "beispiel", t: "Mit Beispielen aus dem Alltag verstehe ich mehr.", ja: "beispiel", nein: "ohnebeispiel" },
    { id: "ohren", t: "Ich lerne gern mit den Ohren." },
    { id: "anfang", t: "Der Anfang fällt mir oft schwer." },
    { id: "spaet", t: "Ich fange meistens spät an." },
    { id: "quellen", t: "Gute Quellen zu finden nervt mich." },
    { id: "streng", t: "Sei ruhig streng mit mir." }];
  G.neu = function (jetzt) { return { v: 1, start: jetzt, angaben: {}, lage: {}, schritte: {}, funde: [], fest: [], woerter: {}, gesehen: {}, heute: null, taeglich: false, unterfragen: [], suche: [] }; };
  G.da = function (z) {
    var k = z.kompass, n, i; if (!k || typeof k !== "object" || Array.isArray(k)) { return null; } n = G.neu(0);
    for (i in n) { if (k[i] === undefined || (Array.isArray(n[i]) !== Array.isArray(k[i])) || (n[i] && typeof n[i] === "object" && (!k[i] || typeof k[i] !== "object"))) { k[i] = n[i]; } } return k;
  };
  G.lageText = function (z) {
    var k = z && z.kompass, a = k && k.lage || {}, l = [];
    if (a.anfang === "j") { l.push("Der Anfang fällt ihr schwer: Nenne immer einen kleinen ersten Schritt, der in zehn Minuten geht."); }
    if (a.spaet === "j") { l.push("Sie fängt oft spät an: Sag früh, was als Erstes fertig sein muss."); }
    if (a.streng === "j") { l.push("Sie will strenge, ehrliche Kritik."); } else if (a.streng === "n") { l.push("Kritik freundlich, aber ehrlich."); }
    return l.join(" ");
  };
  /* Was die Forschung sicher ergeben hat und von der Person bestaetigt wurde */
  G.festText = function (z) { var k = z && z.kompass; return k && Array.isArray(k.fest) && k.fest.length ? "GILT FÜR IHR STUDIUM (bestätigt):\n" + k.fest.map(function (x) { return x.name + ": " + x.zeig; }).join("\n").slice(0, 1200) : ""; };

  /* ---------- Unterlagen erkennen ---------- */
  function zahl(t, re) { return (t.match(re) || []).length; }
  G.ARTEN = [["leitfaden", "Leitfaden meiner Uni"], ["ordnung", "Prüfungsordnung oder Modulhandbuch"], ["arbeit", "Von mir geschrieben"], ["skript", "Skript oder Text zum Lernen"]];
  G.art = function (name, text) {
    var t = String(text || ""), n = String(name || "").toLowerCase(), k = t.slice(0, 60000);
    if (/leitfaden|richtlinie|formalia|merkblatt|hinweise.*arbeit/.test(n)) { return "leitfaden"; } if (/modulhandbuch|pr(ue|ü)fungsordnung|studienordnung/.test(n)) { return "ordnung"; }
    if (zahl(k, /pr(?:ü|ue)fungsordnung|leistungspunkte|modulhandbuch|\bECTS\b|pr(?:ü|ue)fungsausschuss|regelstudienzeit/gi) >= 6) { return "ordnung"; }
    var regel = zahl(k, /zeilenabstand|seitenr[aä]nd|schriftgr(?:ö|oe)(?:ß|ss)e|deckblatt|titelblatt|blocksatz|ist anzugeben|sind anzugeben|(?:sollte|muss|müssen|sollen) .{0,40}(?:zitiert|angegeben|umfassen|enthalten)/gi);
    var eigen = (/(?:^|\n)\s*(?:\d+\.?\s*)?einleitung/i.test(k) ? 1 : 0) + (/(?:^|\n)\s*(?:\d+\.?\s*)?(?:fazit|schluss|ausblick)/i.test(t) ? 1 : 0) + (/(?:^|\n)\s*(?:\d+\.?\s*)?literatur(?:verzeichnis)?\s*(?:\n|$)/i.test(t) ? 1 : 0) + (/hausarbeit|bachelor|master|referat|essay|matrikel/i.test(n + " " + t.slice(0, 1500)) ? 1 : 0);
    if (regel >= 4 && regel > eigen) { return "leitfaden"; } if (eigen >= 3 && t.length > 2500) { return "arbeit"; } return "skript";
  };

  /* ---------- Wie schreibt die Person? Nur gemessen, nichts gedeutet ---------- */
  var STOP = " aber alle allem allen aller alles als also am an auch auf aus bei beim bis da dabei dadurch damit dann das dass dein dem den denn der des deren dessen die dies diese diesem diesen dieser dieses doch dort durch ein eine einem einen einer eines er es etwa für gegen haben hat hatte hier ihr ihre ihrem ihren ihrer im in ins ist ja jede jeder jedoch kann kein keine können man mehr mit muss nach nicht noch nur ob oder ohne sehr sein seine seinem seinen seiner sich sie sind so soll sollte sowie über um und uns unter viele vom von vor war waren was weil welche welcher wenn werden wie wird wo wurde wurden zu zum zur zwischen the and for with from that this are was were have has been their its into between using study studies analysis based results new how what can not which arbeit arbeiten seite kapitel vgl ebd hrsg verlag literatur einleitung fazit beispiel deutschland deutsche deutschen eigene eigenen warum wieso weshalb viel wenig hilft dagegen gibt ";
  /* Aus „Mich interessieren vor allem Bienen“ werden die Suchwoerter: nur Hauptwoerter, die nicht schon im Fach stecken */
  G.kernworte = function (t, fach) { var da = String(fach || "").toLowerCase(), l = []; (String(t || "").match(/[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]{3,}/g) || []).forEach(function (w) { if (!/^(Mich|Mein|Meine|Oder|Aber|Dabei|Eigentlich|Vielleicht|Besonders|Schwerpunkt|Studium|Fach|Fächer|Fächern|Interesse|Interessiere|Richtung|Dazu|Später|Alles|Hauptsächlich|Lehramt)$/.test(w) && da.indexOf(w.toLowerCase()) < 0 && l.indexOf(w) < 0) { l.push(w); } }); return l.slice(0, 4).join(" "); };
  G.woerter = function (t) { return String(t || "").toLowerCase().replace(/[^a-zäöüß\s-]+/g, " ").split(/[\s-]+/).filter(function (w) { return w.length > 3 && STOP.indexOf(" " + w + " ") < 0; }).map(function (w) { return w.length > 6 ? w.replace(/(innen|ungen|ung|en|er|es|e|n|s)$/, "") : w; }); };
  G.themen = function (t, n) { var h = {}, f = {}; String(t || "").replace(/[A-ZÄÖÜ][a-zäöüß]{4,}/g, function (w) { var k = G.woerter(w)[0]; if (k) { h[k] = (h[k] || 0) + 1; f[k] = f[k] || w; } return w; }); return Object.keys(h).filter(function (k) { return h[k] > 2; }).sort(function (a, b) { return h[b] - h[a]; }).slice(0, n || 6).map(function (k) { return f[k]; }); };
  G.stil = function (texte) {
    var t = texte.join("\n").replace(/\[Seite \d+\]/g, " ").replace(/\s+/g, " "), s = t.replace(/([.!?])\s+(?=[A-ZÄÖÜ])/g, "$1\n").split("\n").filter(function (x) { var n = x.split(" ").length; return n > 3 && n < 80; }); if (s.length < 15) { return null; }
    var w = Math.round(s.reduce(function (a, x) { return a + x.split(" ").length; }, 0) / s.length), l = ["Sätze im Schnitt " + w + " Wörter"], ich = zahl(t, /\b(?:ich|meine[rnms]?|mir|mich)\b/gi) / s.length;
    l.push(ich > 0.08 ? "schreibt auch „ich“" : "schreibt ohne „ich“");
    var g = [["Sternchen (Schüler*innen)", /[a-zäöü]\*innen/g], ["Doppelpunkt (Schüler:innen)", /[a-zäöü]:innen/g], ["Binnen-I (SchülerInnen)", /[a-zäöü]Innen\b/g], ["Unterstrich (Schüler_innen)", /[a-zäöü]_innen/g]].map(function (x) { return [x[0], zahl(t, x[1])]; }).sort(function (a, b) { return b[1] - a[1]; })[0]; if (g[1] > 1) { l.push("gendert mit " + g[0]); }
    var kl = zahl(t, /\([^()]{0,60}\b(?:19|20)\d\d[a-z]?(?:[,:][^()]{0,20})?\)/g), fu = zahl(t, /\bebd\.|\bvgl\. [A-ZÄÖÜ][^()]{0,60}, S\. \d/gi); if (kl + fu > 4) { l.push(kl > fu ? "belegt in Klammern" : "belegt in Fußnoten"); }
    return { kurz: l.join(", ") + ".", woerter: w, saetze: s.length, themen: G.themen(t, 6), gendern: g[1] > 1 ? g[0] : "" };
  };

  /* ---------- Pruefungsordnung: nur Saetze, die wirklich dastehen ---------- */
  G.ordnung = function (text, abschluss) {
    var aus = [], da = {}, seite = 0, fremd = abschluss === "Master" ? /bachelorarbeit|bachelor-?thesis/i : abschluss === "Bachelor" ? /masterarbeit|master-?thesis|masterstudi/i : null, eigen = abschluss === "Master" ? /master/i : /bachelor/i, W = "(?:Bachelor|Master|Abschluss|Examens|Diplom|Haus)[- ]?(?:arbeit|thesis)";
    var t = String(text || "").replace(/([a-zäöüß])-\n\s*([a-zäöüß])/g, "$1$2").replace(/\n(?!\[Seite)/g, " ").replace(/\s+/g, " ").replace(/\[Seite (\d+)\]/g, "\n[Seite $1]\n");
    function setz(id, name, zeig, s) { if (!da[id]) { da[id] = 1; aus.push({ id: id, name: name, zeig: zeig, stelle: s.slice(0, 260), seite: seite }); } }
    t.split("\n").forEach(function (st) {
      var m = /^\[Seite (\d+)\]$/.exec(st.trim()); if (m) { seite = +m[1]; return; }
      /* „Abs. 2“, „mind.“ und Aehnliches beenden keinen Satz */
      st.replace(/\b(Abs|Nr|Art|mind|max|bzw|ca|vgl|ggf|inkl|lit|Satz)\.\s/g, "$1.\u00a0").replace(/([.;!?])\s+(?=[A-ZÄÖÜ(§\d])/g, "$1\n").split("\n").forEach(function (s) {
        s = s.replace(/\u00a0/g, " ").trim(); if (s.length < 20 || s.length > 700 || (fremd && fremd.test(s) && !eigen.test(s))) { return; } var x, ab = new RegExp(W, "i").test(s);
        if (ab && (x = /(?:bearbeitungs(?:zeit|dauer|frist)|innerhalb von|frist|zeitraum)[^.;]{0,70}?((?:\d{1,2}|zwei|drei|vier|fünf|sechs|acht|neun|zehn|zwölf)(?:\s*\(\w+\))?)\s*(wochen|monaten?)/i.exec(s))) { setz("zeit", "Bearbeitungszeit der Abschlussarbeit", x[1] + " " + x[2].replace(/monaten/i, "Monate"), s); }
        if (ab && (x = /umfang[^.;]{0,80}?(\d{1,3})\s*(?:bis|-|–|und)\s*(\d{1,3})\s*(?:din[- ]?a4[- ]?)?(?:text)?seiten/i.exec(s))) { setz("umfang", "Umfang", x[1] + " bis " + x[2] + " Seiten", s); }
        if (ab && (x = /(\d{1,2})\s*(?:ECTS(?:-Punkte)?|leistungspunkte|credit points|credits|CP\b|LP\b)/i.exec(s)) && !/mindestens|zugelassen|zulassung|voraussetzung/i.test(s)) { setz("punkte", "Punkte für die Abschlussarbeit", x[1] + " Leistungspunkte", s); }
        if (ab && (x = /mindestens\s*(\d{2,3})\s*(?:ECTS(?:-Punkte)?|leistungspunkte|credit points|credits|CP\b|LP\b)/i.exec(s))) { setz("zulassung", "Voraussetzung für die Anmeldung", "mindestens " + x[1] + " Leistungspunkte", s); }
        if ((x = /regelstudienzeit[^.;]{0,60}?(\d{1,2}|drei|vier|sechs|sieben|acht)\s*(?:\(\w+\)\s*)?(?:fach)?semester/i.exec(s))) { setz("regelzeit", "Regelstudienzeit", x[1] + " Semester", s); }
        if (/wiederhol/i.test(s) && (x = /(einmal|zweimal|dreimal|ein mal|zwei mal)[^.;]{0,30}wiederhol/i.exec(s)) && /prüfung|modul|arbeit/i.test(s)) { setz("wieder" + (ab ? "a" : ""), ab ? "Abschlussarbeit wiederholen" : "Prüfungen wiederholen", x[1], s); }
      });
    });
    return aus.slice(0, 8);
  };

  /* ---------- Lernen wie eine Video-App, aber mit Ende ---------- */
  function wert(x, j) { return x ? x.w * Math.pow(0.5, (j - x.t) / HALB) : 0; }
  G.lerne = function (k, text, richtung, jetzt) {
    var da = {}; G.woerter(text).forEach(function (w) { if (da[w]) { return; } da[w] = 1; k.woerter[w] = { w: Math.max(-4, Math.min(6, wert(k.woerter[w], jetzt) + richtung)), t: jetzt }; });
    var l = Object.keys(k.woerter); if (l.length > 500) { l.sort(function (a, b) { return Math.abs(wert(k.woerter[a], jetzt)) - Math.abs(wert(k.woerter[b], jetzt)); }).slice(0, l.length - 400).forEach(function (w) { delete k.woerter[w]; }); } return k;
  };
  G.wert = function (k, text, jetzt) { var da = {}, s = 0, n = 0; G.woerter(text).forEach(function (w) { if (da[w]) { return; } da[w] = 1; n++; s += wert(k.woerter[w], jetzt); }); return n ? s / Math.sqrt(n) : 0; };
  G.schluessel = function (q) { return String(q.doi || q.titel || "").toLowerCase().slice(0, 90); };
  G.quellText = function (q) { return (q.titel || "") + " " + (q.untertitel || "") + " " + (q.kurzfassung || "").slice(0, 500); };
  /* Gehoert ein Treffer wirklich zum Thema? Ein Kernwort im Titel oder zwei verschiedene im Text. Datenbanken liefern sonst auch Unpassendes (23.12.2026 erlebt). */
  var ALLG = " lern lernen learn verhalten behavior behaviour animal tier mensch kind kinder voneinander verhalt sozial social learning education einführ grundlag forsch research konzept theorie praxis faktor wirkung bedeut entwickl rolle beispiel region deutschland germany ";
  G.passend = function (k, q) {
    var kern = {}, m = {}, n = 0; G.woerter([(k.angaben || {}).frage || ""].concat(k.suche || []).join(" ")).forEach(function (w) { kern[w] = 1; }); if (!Object.keys(kern).length) { return true; }
    if (G.woerter((q.titel || "") + " " + (q.untertitel || "")).some(function (w) { return kern[w] && ALLG.indexOf(" " + w + " ") < 0; })) { return true; }
    G.woerter(G.quellText(q)).forEach(function (w) { if (kern[w] && !m[w]) { m[w] = 1; n += ALLG.indexOf(" " + w + " ") < 0 ? 1 : 0.4; } }); return n >= 2;
  };
  /* Zwei, die am besten passen, plus eine Ueberraschung: passt noch zum Thema, bringt aber die meisten neuen Woerter mit */
  G.waehle = function (k, l, jetzt, n) {
    n = n || 3; var jahr = new Date(jetzt).getFullYear(), kand = l.filter(function (q) { return q.titel && !k.gesehen[G.schluessel(q)] && G.passend(k, q); }).map(function (q) { var t = G.quellText(q), w = {}, neu = 0, alle = 0; G.woerter(t).forEach(function (x) { if (!w[x]) { w[x] = 1; alle++; if (!k.woerter[x]) { neu++; } } }); return { q: q, w: G.wert(k, t, jetzt) + (q.kurzfassung ? 0.3 : 0) + (+q.jahr >= jahr - 3 ? 0.4 : 0) + (q.frei ? 0.2 : 0), neu: alle ? neu / alle : 0, passt: G.wert(k, t, jetzt) }; }).sort(function (a, b) { return b.w - a.w; });
    var aus = kand.slice(0, Math.max(1, n - 1)), rest = kand.slice(aus.length).filter(function (x) { return x.passt > 0; }).sort(function (a, b) { return b.neu - a.neu; }); if (rest.length && aus.length < n) { rest[0].neuLand = true; aus.push(rest[0]); }
    return aus.map(function (x) { return { q: x.q, warum: x.neuLand ? "Mal etwas anderes" : grund(k, x.q, jetzt) }; });
  };
  function grund(k, q, j) { var best = "", bw = 0.4; String(q.titel || "").split(/[^A-Za-zÄÖÜäöüß]+/).forEach(function (w) { var x = G.woerter(w)[0], v = x ? wert(k.woerter[x], j) : 0; if (v > bw) { bw = v; best = w; } }); return best ? "Weil dich „" + best + "“ interessiert" : "Passt zu deinem Thema"; }
  G.tag = function (j) { var d = new Date(j); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  /* Womit heute gesucht wird: eigene Suchworte und Unterfragen reihum, damit nicht jeden Tag dasselbe kommt */
  /* arbeit.suche ist bei „Komplett schreiben“ ein Protokoll { begriffe, gefunden, … }, in der Werkstatt eine einfache Liste (30.12.: daran ist „Auf dein Studium einstellen“ abgestürzt). Hier kommt immer eine Liste heraus. */
  G.suchliste = function (x) { return (Array.isArray(x) ? x : x && Array.isArray(x.begriffe) ? x.begriffe : typeof x === "string" ? [x] : []).filter(function (y) { return typeof y === "string" && y; }); };
  G.suchworte = function (k, jetzt) { var l = (k.suche || []).filter(Boolean), o = Math.floor(jetzt / TAG), top = Object.keys(k.woerter).filter(function (w) { return wert(k.woerter[w], jetzt) > 1.5; }).sort(function (a, b) { return wert(k.woerter[b], jetzt) - wert(k.woerter[a], jetzt); }).slice(0, 3); if (top.length === 3) { l = l.concat([top.join(" ")]); } if (!l.length) { return []; } return [l[o % l.length]].concat(l.length > 1 ? [l[(o + (l.length > 3 ? 2 : 1)) % l.length]] : []); };

  /* ---------- Auftrag an die KI: Thema verstehen, nichts behaupten ---------- */
  G.themaAuftrag = function (a) {
    return "Du berätst wie eine erfahrene Professorin. Hilf, ein Vorhaben gleich am Anfang richtig zu verstehen.\n\nVORHABEN: " + (a.vorhaben || "eigene Forschung") + (a.fach ? "\nFACH: " + a.fach : "") + (a.abschluss && a.abschluss !== "offen" ? "\nSTUDIUM: " + a.abschluss : "") + "\nTHEMA ODER FRAGE: " + a.frage + (a.meinung ? "\nWAS DIE PERSON SELBST DENKT: " + a.meinung : "") +
      "\n\nDuze die Person. Einfache Sätze, keine Sternchen. Antworte nur mit JSON, ohne Quellen und ohne Tatsachenbehauptungen:\n{\"suche\":[\"2 bis 4 deutsche Suchwörter\",\"andere Suchwörter\"],\"search\":[\"2 to 4 English search words\",\"other words\"],\"unterfragen\":[\"drei Teilfragen, die zusammen das Thema klären\"],\"groesse\":\"passt oder zu weit oder zu eng\",\"tipp\":\"ein Satz, wie man es für diesen Umfang zuschneidet\",\"rueckfrage\":\"die eine Rückfrage, deren Antwort am meisten Missverständnisse verhindert\"}";
  };
  G.themaLesen = function (t) {
    var m = /\{[\s\S]*\}/.exec(String(t || "")), j; if (!m) { return null; } try { j = JSON.parse(m[0]); } catch (e) { return null; }
    function l(x, n, max) { return (Array.isArray(x) ? x : x ? [x] : []).filter(function (y) { return typeof y === "string" && y.length > 2; }).map(function (y) { return y.replace(/\*+/g, "").slice(0, max); }).slice(0, n); } function s(x) { return typeof x === "string" ? x.replace(/\*+/g, "").slice(0, 300) : ""; }
    var r = { suche: l(j.suche, 2, 80).concat(l(j.search, 2, 80)), unterfragen: l(j.unterfragen, 4, 200), groesse: /weit/.test(s(j.groesse)) ? "zu weit" : /eng/.test(s(j.groesse)) ? "zu eng" : "passt", tipp: s(j.tipp), rueckfrage: s(j.rueckfrage) }; return r.suche.length || r.unterfragen.length ? r : null;
  };
  return G;
})();
if (typeof module !== "undefined") { module.exports = HWG; }
