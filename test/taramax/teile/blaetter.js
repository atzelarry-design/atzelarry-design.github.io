/* TARAMAX – Blätter der Lehrperson: Aufgabenblatt, Merkblatt, Mail, Ankündigung. Reine Logik.
   Was darauf steht, geht allem anderen vor; das neuere Blatt gewinnt. Nichts wird dazugedichtet: Alle Sätze sind wörtlich vom Blatt.
   Blätter liegen in profil.blaetter (neuestes zuerst). Formvorgaben daraus liegen mit blatt-Kennung in profil.regeln;
   die überschriebene Vorgabe steckt in .davor und kommt zurück, wenn das Blatt wieder geht. */
var HWBL = (function () {
  "use strict";
  var B = { MAX_TEXT: 12000, MAX: 12 };
  function HWU_() { return typeof HWU !== "undefined" ? HWU : require("./hochschule.js"); }
  function profile() { return typeof HW !== "undefined" && HW.PROFILE ? HW.PROFILE : {}; }
  var STARK = /muss|müssen|müsst|soll(?:en|st|t|te|ten)?(?![a-zäöü])|darf|dürfen|nicht erlaubt|nicht gestattet|untersagt|verboten|pflicht|verpflichtend|erforderlich|zwingend|mindestens|höchstens|maximal|abgabe|abzugeben|abgeben|einzureichen|einreich|frist|deadline|spätestens|umfang|bewert|kriteri|prüfungsleistung|aufgabe|achten sie|beachten sie|bitte/i;
  var SCHWACH = /\d+\s*(?:bis\s*\d+\s*|[-–]\s*\d+\s*)?(?:seiten|zeichen|wörter|minuten|punkte|%|prozent)|gliederung|einleitung|fazit|quelle|zitier|zitat|literatur|thema|fragestellung|reflex|reflekt|analys|vergleich|beschreib|erläuter|diskutier|begründ|format|schrift|zeilenabstand|seitenr|eigenständig|anhang|deckblatt|titelblatt|präsentation|referat|gruppe|(?:^|[^a-zäöü])ki(?![a-zäöü])|künstliche\w* intelligenz|chatgpt|termin|modul/i;
  var TAG = /\d{1,2}\.\s?(?:\d{1,2}\.|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)/i;
  var KI = /(?:^|[^a-zäöüß])(?:ki|ai)(?=$|[^a-zäöüß])|künstliche\w* intelligenz|chatgpt|sprachmodell|generative\w* (?:ki|werkzeug|tool|system)/i;

  function hash(t) { var h = 5381, i; for (i = 0; i < t.length; i++) { h = ((h << 5) + h + t.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  function glatt(t) { return String(t || "").replace(/\r/g, "").replace(/[\u00a0\t]/g, " ").replace(/\[Seite \d+\]/g, "\n").replace(/([a-zäöüß])-\n\s*([a-zäöüß])/g, "$1$2"); }
  /* Umbrochene Zeilen zusammenfügen, dann in Sätze teilen. „15. Februar“ und „z. B.“ bleiben ganz. */
  B.saetze = function (text) {
    var z = glatt(text).split("\n"), l = [], aus = [], i, x, v;
    for (i = 0; i < z.length; i++) {
      x = z[i].replace(/\s+/g, " ").trim(); if (!x) { l.push(""); continue; }
      v = l.length ? l[l.length - 1] : "";
      if (v && !/[.!?:;]$/.test(v) && !/^(?:[-•*▪–]|\d{1,2}[.)]\s|[a-z]\)\s)/.test(x) && (z[i - 1] && z[i - 1].trim().length >= 48 || /^[a-zäöüß(]/.test(x) || /(?:,| und| oder| der| die| das| des| dem| den| ein| eine| zu| bis| von| mit| für| auf| in| an| am| im| zum| zur)$/.test(v))) { l[l.length - 1] = v + " " + x; } else { l.push(x); }
    }
    l.forEach(function (s) {
      s.replace(/([a-zäöüß\d\)“”"]{2}[!?]|[a-zäöüß\)“”"]{2}\.)\s+(?=[A-ZÄÖÜ„])/g, "$1\n").split("\n").forEach(function (t) { t = t.replace(/^[-•*▪–]\s*/, "").trim(); if (t.length >= 6) { aus.push(t.slice(0, 240)); } });
    });
    return aus;
  };
  /* Die wichtigen Sätze, in der Reihenfolge des Blatts. Ein kurzes Blatt ist ganz wichtig. */
  B.punkte = function (text, max) {
    var s = B.saetze(text), da = {}, l = [], kurz = glatt(text).length <= 900;
    s.forEach(function (t, i) { var k = t.toLowerCase(), w = (STARK.test(t) ? 3 : 0) + (SCHWACH.test(t) ? 2 : 0) + (KI.test(t) ? 3 : 0) + (TAG.test(t) ? 3 : 0); if (da[k] || (!w && !kurz)) { return; } da[k] = 1; l.push({ t: t, w: w || 1, i: i }); });
    return l.sort(function (a, b) { return b.w - a.w || a.i - b.i; }).slice(0, max || 24).sort(function (a, b) { return a.i - b.i; }).map(function (x) { return { t: x.t, w: x.w }; });
  };
  B.kiSaetze = function (text) { return B.saetze(text).filter(function (t) { return KI.test(t); }).slice(0, 3); };
  /* Vor dem Senden an eine KI: E-Mail-Adressen und Telefonnummern vom Blatt bleiben hier */
  B.sicher = function (t) {
    return String(t || "").replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[E-Mail]").replace(/(?:\+\d{2}|\(?\b0\d)[\d \/()-]{6,}\d/g, function (m) { return m.replace(/\D/g, "").length >= 8 ? "[Telefon]" : m; });
  };
  B.name = function (datei, text) {
    var d = String(datei || "").replace(/\.[^.]+$/, "").trim();
    if (d && !/^(?:image|img|foto|photo|bild|screenshot|bildschirmfoto|scan|dsc|pxl|whatsapp image|unbenannt|dokument|text)?[ _\-\d.()]*(?:at [\d.]+)?$/i.test(d) && !/^[0-9a-f-]{16,}$/i.test(d)) { return d.slice(0, 60); }
    var z = glatt(text).split("\n").map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(function (x) { return /[A-Za-zÄÖÜäöü]{4}/.test(x); })[0] || "Blatt";
    return z.length > 50 ? z.slice(0, 50).replace(/\s+\S*$/, "") + " …" : z;
  };

  /* ---- Formvorgaben vom Blatt über die übrigen legen ---- */
  function ohneBlaetter(p) {
    if (Array.isArray(p.regeln)) { p.regeln = p.regeln.map(function (r) { return r && r.blatt ? r.davor : r; }).filter(Boolean); }
    if (p.profilOhne) { if (p.profil_status === "von deinem Blatt gelesen") { p.profil_id = p.profilOhne[0]; p.profil_status = p.profilOhne[1]; } p.profilOhne = null; }
  }
  function auflegen(p) {
    (p.blaetter || []).slice().reverse().forEach(function (b) {
      (b.regeln || []).forEach(function (r) {
        var n = {}, k, i = -1; for (k in r) { n[k] = r[k]; } n.blatt = b.id; n.blattName = b.name;
        p.regeln = p.regeln || []; p.regeln.some(function (x, j) { if (x.id === r.id) { i = j; return true; } return false; });
        if (i < 0) { p.regeln.push(n); } else { n.davor = p.regeln[i].blatt ? p.regeln[i].davor : p.regeln[i]; if (!n.davor) { delete n.davor; } p.regeln[i] = n; }
        if (r.id === "zitat" && profile()[r.wert]) { if (!p.profilOhne) { p.profilOhne = [p.profil_id, p.profil_status]; } p.profil_id = r.wert; p.profil_status = "von deinem Blatt gelesen"; }
      });
    });
  }
  /* Nachdem die übrigen Vorgaben neu gesetzt wurden (anderer Leitfaden, andere Hochschule): Blätter wieder obenauf */
  B.neuAuf = function (p) { if (!p || !p.blaetter || !p.blaetter.length) { return; } p.profilOhne = null; if (Array.isArray(p.regeln)) { p.regeln = p.regeln.map(function (r) { return r && r.blatt ? r.davor : r; }).filter(Boolean); } auflegen(p); };
  function bauen(x) { var text = glatt(x.text).replace(/\n{3,}/g, "\n\n").trim().slice(0, B.MAX_TEXT); return { id: "b" + hash(text), name: String(x.name || "").trim().slice(0, 60) || B.name("", text), am: x.am || 0, text: text, punkte: B.punkte(text), ki: B.kiSaetze(text), regeln: HWU_().lesen(B.saetze(text).join("\n")), gekuerzt: String(x.text || "").length > B.MAX_TEXT }; }
  /* Ergebnis: {blatt} neu · {schon} lag schon da · {voll} kein Platz · null zu wenig Text */
  B.dazu = function (p, x) {
    if (!x || String(x.text || "").replace(/\s/g, "").length < 15) { return null; }
    var b = bauen(x); p.blaetter = p.blaetter || [];
    var alt = p.blaetter.filter(function (y) { return y.id === b.id; })[0]; if (alt) { return { schon: true, blatt: alt }; }
    if (p.blaetter.length >= B.MAX) { return { voll: true }; }
    ohneBlaetter(p); p.blaetter.unshift(b); auflegen(p); return { blatt: b };
  };
  B.finde = function (p, id) { return (p.blaetter || []).filter(function (b) { return b.id === id; })[0] || null; };
  B.weg = function (p, id) { if (!B.finde(p, id)) { return; } ohneBlaetter(p); p.blaetter = p.blaetter.filter(function (b) { return b.id !== id; }); auflegen(p); };
  /* Gelesenen Text verbessern oder eine Seite anhängen: Das Blatt behält Platz und Datum */
  B.aendern = function (p, id, text, name) {
    var alt = B.finde(p, id); if (!alt || String(text || "").replace(/\s/g, "").length < 15) { return null; }
    var b = bauen({ name: name || alt.name, text: text, am: alt.am }); ohneBlaetter(p); p.blaetter = p.blaetter.map(function (y) { return y.id === id ? b : y; }); auflegen(p); return { blatt: b };
  };
  /* Eine falsch gelesene Vorgabe vom Blatt verwerfen: Dann gilt wieder die darunter */
  B.regelWeg = function (p, regel, id) { var b = B.finde(p, id); if (!b) { return; } ohneBlaetter(p); b.regeln = (b.regeln || []).filter(function (r) { return r.id !== regel; }); auflegen(p); };

  function datum(am) { if (!am) { return ""; } var d = new Date(am); return d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear(); }
  /* Für jede KI-Frage: je Blatt die wichtigsten Sätze, die neuesten Blätter zuerst, nicht länger als max */
  B.rahmen = function (p, max) {
    var l = (p && p.blaetter) || []; if (!l.length) { return ""; }
    var frei = (max || 2000), aus = ["BLÄTTER DER LEHRPERSON (wörtlich; gehen allem anderen vor; das neuere zählt):"], je = Math.max(220, Math.floor(frei / Math.min(l.length, 4)));
    l.some(function (b) {
      if (frei < 80) { return true; }
      var platz = Math.min(frei, je), nimm = [], summe = 0;
      b.punkte.map(function (x, i) { return { t: B.sicher(x.t), w: x.w, i: i }; }).sort(function (a, c) { return c.w - a.w || a.i - c.i; }).forEach(function (x) { var t = x.t.length > platz - 40 && !nimm.length ? x.t.slice(0, Math.max(60, platz - 40)) : x.t; if (summe + t.length + 3 <= platz - 40) { nimm.push({ t: t, i: x.i }); summe += t.length + 3; } });
      if (!nimm.length) { return false; }
      var z = "BLATT „" + B.sicher(b.name).slice(0, 40) + "“" + (b.am ? " (" + datum(b.am) + ")" : "") + ": " + nimm.sort(function (a, c) { return a.i - c.i; }).map(function (x) { return x.t; }).join(" | ");
      aus.push(z); frei -= z.length; return false;
    });
    return aus.length > 1 ? aus.join("\n") : "";
  };
  /* Der ganze Wortlaut, wo genau geprüft wird (Vorab-Gutachten, Prüfer) */
  B.voll = function (p, max) {
    var l = (p && p.blaetter) || [], aus = "", rest = max || 4000;
    l.some(function (b) { var t = "--- " + B.sicher(b.name) + (b.am ? " (" + datum(b.am) + ")" : "") + " ---\n" + B.sicher(b.text) + "\n"; aus += t.slice(0, rest); rest -= t.length; return rest < 120; });
    return aus.trim();
  };
  B.datum = datum;
  return B;
})();
if (typeof module !== "undefined") { module.exports = HWBL; }
