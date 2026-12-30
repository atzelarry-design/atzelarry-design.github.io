
/* TARAMAX – Oberflaeche. Baut alle Ansichten aus HW (Zentrale, Zitierhilfe), HWK (KI), HWQ (Datenbanken), HWW (Grundwissen), HWV (Bausteine und Vorschlaege).
   Am Anfang gibt es keine Oberflaeche, nur Fragen. Danach waechst sie Baustein fuer Baustein, mit jedem Ja.
   Vor dem ersten Klick geht nichts ins Netz. Fremder Text (KI, Datenbanken) wird immer als reiner Text eingesetzt. */
(function () {
  "use strict";
  var WM = window.WM || {}, KEY = "homework.zentrale.v1" + (WM.variante ? "." + WM.variante : "");
  var Z = null, geaendert = 0, aktiv = null, ARTEFAKT = false;
  var downloads = null, dbDoc = null, dbGelesen = false, dbSchreibt = false, dbWartet = false;
  var main = document.getElementById("main");
  var F = { modus: "auto", zwang: "", mitProjekt: true, verlauf: [], laeuft: false, status: "", stopp: null, entwurf: "", zustimmung: false, kern: null, thema: "", angeboten: [] };
  var QS = { reiter: "suchen", such: "", treffer: null, sucht: false, suchFehler: "", dazu: {}, eingabe: "", erg: null, laeuft: false, liste: "", listeErg: null, listeLaeuft: false, fort: "" };
  var Q = { typ: "buch", profil: null, seite: "", para: true, f: {}, geprueft: null, hinweise: [] };
  var KI = { prueft: false, neu: null, modelle: null, modellFehler: "", web: null, webWahl: "", webStatus: "", webFehler: "", webLaeuft: false };
  var W = { suche: "" };
  var PJ = { reiter: "laufend" }, SPEICHER = "Gespeichert auf diesem Gerät", APP_VERSION = "9.0", FASSUNG = 52, ST = null;
  function neuerAnfang() { return { schritt: -1, laden: false, fehler: "", ausgepackt: false, d: { name: "", wofuer: "", bedarf: "", farbe: "", hochschule: "", fach: "", semester: "", vertraut: "", typ: "", titel: "", thema: "", frist: "", institut: "", abschluss: "", vorhaben: "", frage: "", meinung: "", regeln: "", karten: "" } }; }
  function neueKarten() { return { anders: false, text: "", fehler: "", pause: false, neu: null, aus: [], frage: "" }; }
  var A = neuerAnfang();            // Einstieg: die ersten Fragen, bevor es eine Oberflaeche gibt
  var KA = neueKarten();            // Kartenstapel auf der Startseite
  var ZP = { text: "", regeln: null, vorgaben: null, ki: "", kiVon: "", gekuerzt: false, laeuft: false, fehler: "", stopp: null, gemerkt: false };
  var R = { frage: "", mitProjekt: false, antworten: [{ name: "", text: "" }, { name: "", text: "" }], gut: [], vergleich: null, doi: null, ergebnis: null, laeuft: false, status: "", fehler: "", stopp: null };
  var WZ = { reiter: "zeitplan", frist: "", plan: false, typ: "", seiten: "", gliederung: false, text: "", erg: null };
  var loeschFrage = false, importFehler = "";

  // ------------------------------------------------------------ kleine Helfer
  function heute() { var d = new Date(); function z(n) { return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  function trim(s) { return String(s === undefined || s === null ? "" : s).replace(/^\s+|\s+$/g, ""); }
  /* Adressen aus Datenbanken, Suchdiensten und geladenen Sicherungen: In einen Link darf nur Harmloses (kein javascript:, kein data:). */
  function adresseOk(k, w) {
    var s = String(w).replace(/[\u0000-\u0020]+/g, ""), m = /^([a-z][a-z0-9+.\-]*):/i.exec(s); if (!m) { return true; }
    var a = m[1].toLowerCase(); return a === "https" || a === "http" || a === "mailto" || a === "tel" || a === "blob" || (k === "src" && /^data:(image\/(png|jpeg|gif|webp)|audio\/)/i.test(s));
  }
  function el(tag, attrs, kinder) {
    var e = document.createElement(tag), k;
    for (k in (attrs || {})) {
      if (k === "text") { e.textContent = attrs[k]; }
      else if ((k === "href" || k === "src") && !adresseOk(k, attrs[k])) { if (k === "href") { e.setAttribute("href", "#"); } }
      else if (k === "klick") { e.addEventListener("click", attrs[k]); }
      else if (k === "class") { e.className = attrs[k]; }
      else if (attrs[k] !== false && attrs[k] !== null && attrs[k] !== undefined) { e.setAttribute(k, attrs[k]); }
    }
    kinder = kinder || [];
    for (var i = 0; i < kinder.length; i++) { if (kinder[i]) { e.appendChild(typeof kinder[i] === "string" ? document.createTextNode(kinder[i]) : kinder[i]); } }
    return e;
  }
  function knopf(titel, fn, klasse, aus) { var b = el("button", { type: "button", text: titel, "class": klasse || "" }); if (aus) { b.disabled = true; } b.addEventListener("click", fn); return b; }
  function feld(id, titel, zusatz, attrs) {
    var a = { id: id, type: "text" }, k; for (k in (attrs || {})) { if (k !== "wert" && k !== "merke") { a[k] = attrs[k]; } }
    var eingabe = a.type === "textarea" ? el("textarea", a) : el("input", a);
    if (attrs && attrs.wert) { eingabe.value = attrs.wert; }
    if (attrs && attrs.merke) { eingabe.addEventListener("input", function () { attrs.merke(eingabe.value); }); }
    return el("label", { "for": id }, [titel, zusatz ? el("span", { text: " " + zusatz }) : null, eingabe]);
  }
  function auswahl(id, titel, optionen, wertJetzt, fn) {
    var s = el("select", { id: id });
    for (var i = 0; i < optionen.length; i++) { var o = el("option", { value: optionen[i][0], text: optionen[i][1] }); if (optionen[i][0] === wertJetzt) { o.selected = true; } s.appendChild(o); }
    if (fn) { s.addEventListener("change", function () { fn(s.value); }); }
    return el("label", { "for": id }, [titel, s]);
  }
  function rufname(n) { var t = String(n || "").replace(/^\s+|\s+$/g, "").split(/\s+/); return /^(prof\.?|dr\.?|herr|frau)$/i.test(t[0]) && t.length > 1 ? t.slice(0, t.length > 2 && /^(dr\.?)$/i.test(t[1]) ? 3 : 2).join(" ") : t[0]; }
  function wert(id) { var e = document.getElementById(id); return e ? trim(e.value) : ""; }
  function fokus(id) { var e = document.getElementById(id); if (e) { e.focus(); } }
  function kopierKnopf(titel, textFn, klasse) {
    var b = el("button", { type: "button", text: titel, "class": klasse || "klein" });
    b.addEventListener("click", function () {
      var alt = b.textContent;
      function fertig(ok) { b.textContent = ok ? "Kopiert" : "Bitte von Hand markieren und kopieren"; setTimeout(function () { b.textContent = alt; }, 2200); }
      try { navigator.clipboard.writeText(textFn()).then(function () { fertig(true); }, function () { fertig(false); }); } catch (e) { fertig(false); }
    });
    return b;
  }
  function pille(text, klasse) { return el("span", { "class": "pille " + (klasse || "grau"), text: text }); }
  function punkte(st) { var n = Math.max(1, Math.min(5, Math.round(st))), s = ""; for (var i = 0; i < 5; i++) { s += i < n ? "●" : "○"; } return s; }
  function schalter(id, titel, erkl, an, fn) {
    var c = el("input", { type: "checkbox", id: id }); c.checked = !!an; c.addEventListener("change", function () { fn(c.checked); });
    return el("label", { "class": "schalter", "for": id }, [c, el("span", {}, [el("strong", { text: titel }), erkl])]);
  }
  /* Eigene, einfache Strichzeichnungen (24er-Raster). */
  var ZEICHEN = {
    /* Ein Symbol für jede Sache, überall dasselbe (welches wozu gehört: hilfe.js). Alle selbst gezeichnet, Strich auf 24er Raster. */
    blitz: ["M13.5 3 5.5 13.5H11L10 21l8.5-11H13z"], lupe: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z", "m15.3 15.3 5.2 5.2"],
    tiefe: ["M12 3.5 3.5 8l8.5 4.5L20.5 8z", "m3.5 12 8.5 4.5 8.5-4.5", "m3.5 16 8.5 4.5 8.5-4.5"],
    blatt: ["M6 3h8.5L19 7.5V21H6z", "M14.5 3v4.5H19", "M9 12.5h6", "M9 16.5h6"],
    neu: ["M19.5 12a7.5 7.5 0 0 1-12.9 5.2", "M4.5 12a7.5 7.5 0 0 1 12.9-5.2", "M17.6 3.4V7H14", "M6.4 20.6V17H10"],
    welt: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M3 12h18", "M12 3c2.6 2.4 4 5.5 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.5-4-9s1.4-6.6 4-9z"],
    hut: ["M2.5 9 12 4.5 21.5 9 12 13.5z", "M6.5 11.2v4.6c1.5 1.7 3.4 2.5 5.5 2.5s4-.8 5.5-2.5v-4.6", "M21.5 9v5.5"],
    bau: ["M3.5 9.5 12 4l8.5 5.5z", "M6 9.5V17", "M10 9.5V17", "M14 9.5V17", "M18 9.5V17", "M5 17h14", "M3.5 20h17"],
    kalender: ["M4.5 6h15v14h-15z", "M4.5 10.5h15", "M8.5 3.5V8", "M15.5 3.5V8"], hochladen: ["M12 15.5v-11", "m7.5 9 4.5-4.5L16.5 9", "M4.5 19.5h15"],
    kompass: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "m15.5 8.5-2 5-5 2 2-5z"],
    schere: ["M6.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M6.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M8.6 8.4 20 18", "M8.6 15.6 20 6"],
    kurz: ["M5 7h14", "M5 12h9", "M5 17h5"], wechsel: ["M4.5 8.5h13", "m14 5 3.5 3.5L14 12", "M19.5 15.5h-13", "m10 12-3.5 3.5L10 19"],
    knopf: ["M7.5 8.5h9a3.5 3.5 0 0 1 0 7h-9a3.5 3.5 0 0 1 0-7z", "M10 12h4"], kasten: ["M5 5h14v14H5z", "M12 8.5v7", "M8.5 12h7"],
    merk: ["M7 3.5h10v17l-5-4-5 4z"], ablage: ["M4 13.5 6.5 5h11L20 13.5V19H4z", "M4 13.5h4.5l1 2.5h5l1-2.5H20"],
    buch: ["M6.5 3.5h12v17h-12a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z", "M4.5 18.5a2 2 0 0 1 2-2h12", "M9 8h6"],
    pruef: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "m8 12.3 2.8 2.8L16.2 9.5"],
    einstellungen: ["M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z", "M19.4 13.5a7.6 7.6 0 0 0 0-3l1.9-1.5-1.9-3.3-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14.1 2.7h-4.2l-.4 2.4a7.5 7.5 0 0 0-2.6 1.5l-2.3-.9-1.9 3.3 1.9 1.5a7.6 7.6 0 0 0 0 3l-1.9 1.5 1.9 3.3 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.4 2.4h4.2l.4-2.4a7.5 7.5 0 0 0 2.6-1.5l2.3.9 1.9-3.3z"],
    karten: ["M4 8.5h12V20H4z", "M8 8.5V4.5h12V16h-4", "M7 12.5h6", "M7 16h4"],
    start: ["M3 11.5 12 4l9 7.5", "M5.5 10v10h13V10", "M10 20v-5.5h4V20"],
    rat: ["M12 9a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 12 9z", "M5.6 20.6a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z", "M18.4 20.6a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z", "m10.6 8.6-3.5 6.6", "m13.4 8.6 3.5 6.6", "M8.4 17.8h7.2"],
    fragen: ["M4 5h16v11.5H10L5.5 20v-3.5H4z"],
    quellen: ["M6 3h8.5L19 7.5V21H6z", "M14.5 3v4.5H19", "m9 14.5 2.2 2.2 4.3-4.6"],
    bereiche: ["M4 4h6.5v6.5H4z", "M13.5 4H20v6.5h-6.5z", "M4 13.5h6.5V20H4z", "M13.5 13.5H20V20h-6.5z"],
    plus: ["M12 5v14", "M5 12h14"],
    haken: ["m5 12.5 4.5 4.5L19 7"], stift: ["M4.5 19.5 6 14 16.5 3.5l4 4L10 18z", "m14 6 4 4"],
    zeit: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7.5V12l3 2"], liste: ["M9 6.5h10.5", "M9 12h10.5", "M9 17.5h10.5", "M4.6 6.5h.4", "M4.6 12h.4", "M4.6 17.5h.4"],
    schild: ["M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6z", "m9 12 2.2 2.2 4-4.4"],
    funke: ["M12 3.5v4", "M12 16.5v4", "M3.5 12h4", "M16.5 12h4", "m6 6 2.8 2.8", "m15.2 15.2 2.8 2.8", "m18 6-2.8 2.8", "m8.8 15.2-2.8 2.8"],
    hilfe: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.5-1.2 1-1.2 1.9", "M12 16.6v.4"],
    person: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 12.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M6.3 18.2c1.2-3.2 10.2-3.2 11.4 0"],
    ki: ["M8 8h8v8H8z", "M10 4v4M14 4v4M10 16v4M14 16v4M4 10h4M4 14h4M16 10h4M16 14h4"],
    projekte: ["M3 6.5h6.2l2 2.2H21V19H3z"],
    zitieren: ["M5 16.5c0-4 1.4-6.6 4.5-8.5", "M5 16.5h4.5V12H6", "M13.5 16.5c0-4 1.4-6.6 4.5-8.5", "M13.5 16.5H18V12h-3.5"],
    wissen: ["M12 6.5C9.5 4.8 6.8 4.5 4 5.4v13.4c2.8-.9 5.5-.6 8 1.1 2.5-1.7 5.2-2 8-1.1V5.4c-2.8-.9-5.5-.6-8 1.1z", "M12 6.5v13.4"],
    gedanken: ["M12 3.5a6 6 0 0 0-4 10.4c.8.8 1.2 1.6 1.2 2.6h5.6c0-1 .4-1.8 1.2-2.6A6 6 0 0 0 12 3.5z", "M9.5 19h5", "M10.5 21.5h3"],
    mitnehmen: ["M12 3.5v11", "m7.5 10.5 4.5 4.5 4.5-4.5", "M4.5 19.5h15"],
    werkzeuge: ["M4.5 19.5 6 14 16.5 3.5l4 4L10 18z", "m14 6 4 4", "M4.5 19.5 10 18"],
    zurueck: ["m14.5 5-7 7 7 7"],
    weiter: ["m9.5 5 7 7-7 7"],
    mehr: ["M5.5 12h.01", "M12 12h.01", "M18.5 12h.01"],
    hoch: ["M12 19V5", "m5.5 11.5 6.5-6.5 6.5 6.5"],
    daumen: ["M7.5 11v8.5H4.5V11z", "M7.5 11.5 11.5 4c1.5 0 2.4 1 2.1 2.5L13 10h5c1.2 0 2 1 1.7 2.2l-1.5 5.8c-.2.9-1 1.5-1.9 1.5H7.5"], runter: ["M16.5 13V4.5h3V13z", "M16.5 12.5 12.500 20c-1.500 0-2.400-1-2.100-2.500L11 14H6c-1.200 0-2-1-1.700-2.200l1.500-5.800c.2-.9 1-1.500 1.900-1.500h8.800"]
  };
  function zeichen(name, groesse) {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), pfade = ZEICHEN[name] || [];
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", groesse || 24); s.setAttribute("height", groesse || 24);
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.8");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    for (var i = 0; i < pfade.length; i++) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", pfade[i]); s.appendChild(p); }
    return s;
  }
  function bild(name, klein) { return el("span", { "class": "bild" + (klein ? " klein" : "") }, [zeichen(name, klein ? 28 : 40)]); }
  function kachel(titel, name, ziel) { return el("a", { "class": "kachel", href: "#" + ziel }, [bild(name), el("span", { text: titel })]); }
  function abschnitt(titel, linkText, ziel) { return el("div", { "class": "abschnitt" }, [el("h2", { text: titel }), linkText ? el("a", { href: "#" + ziel, text: linkText }) : null]); }
  function reiter(optionen, jetzt, fn, name) {
    var w = el("div", { "class": "wahl", role: "group", "aria-label": name });
    optionen.forEach(function (o) { var b = knopf(o[1], function () { fn(o[0]); }); b.setAttribute("aria-pressed", jetzt === o[0] ? "true" : "false"); w.appendChild(b); });
    return w;
  }
  function datenbank() { return !ARTEFAKT && typeof fetch !== "undefined"; }
  function setzeLive(id, text) { var e = document.getElementById(id); if (e) { e.textContent = text; } }

  // ------------------------------------------------------------ Speichern: Geraet, und Konto wenn verfuegbar
  var warSchonDa = false;      // lag beim Oeffnen schon ein Stand von frueher da? Dann merkt sich diese Ansicht etwas.
  /* Laesst sich ein frueherer Stand nicht lesen, wird er nie stillschweigend ueberschrieben, sondern unter eigenem Namen aufgehoben. */
  var RETTUNG = "", RETT_KEY = KEY + ".rettung";
  function lokalLesen() {
    var roh = null;
    try { roh = localStorage.getItem(KEY); RETTUNG = localStorage.getItem(RETT_KEY) || ""; } catch (e) {}
    if (!roh) { return; }
    try { var r = JSON.parse(roh); if (r && r.z) { Z = HWV.bereit(r.z); geaendert = r.geaendert || 0; warSchonDa = true; profilNachziehen(); chatHolen(); return; } } catch (e) { Z = null; panneMerken("laden", e); }
    if (roh.length > 20) { RETTUNG = roh; try { localStorage.setItem(RETT_KEY, roh); } catch (e2) {} }
  }
  /* Fruehere Fassungen gaben bei gleicher Hochschule den Leitfaden eines anderen Fachs als „offizielle Vorgabe“ aus. Das wird beim Laden richtiggestellt. */
  function profilNachziehen() { try { var p = Z && Z.profil; if (p && /anderes Fach/.test(p.profil_status || "") && trim(p.studiengang || "") && !(p.regeln && p.regeln.length)) { var f = HW.profilFinden(p.hochschule, p.studiengang, p.fakultaet); p.profil_id = f[0]; p.profil_status = f[1]; uniStart(); } } catch (e) {} }
  function rettungKarte() {
    if (!RETTUNG) { return null; }
    return el("div", { "class": "hinweis", id: "rettung" }, [el("strong", { text: "Ein früherer Stand ließ sich nicht öffnen." }), el("p", { text: "Er ist nicht verloren. Er liegt noch auf diesem Gerät. Sichere ihn als Datei und heb sie auf." }),
      el("div", { "class": "zeile" }, [knopf("Als Datei sichern", function () { if (!dateiHerunterladen("TARAMAX-alter-Stand.json", RETTUNG)) { hinweis("Das Sichern ging hier nicht."); } }, "klein"),
        knopf("Brauche ich nicht mehr", function () { if (!window.confirm || window.confirm("Den alten Stand wirklich wegwerfen?")) { RETTUNG = ""; try { localStorage.removeItem(RETT_KEY); } catch (e) {} zeichne(true); } }, "klein leicht")])]);
  }
  /* Kleine Liste der letzten Pannen, nur im Geraet: hilft beim Suchen von Fehlern */
  var PANNE = { zahl: 0, liste: [] };
  function panneMerken(wo, e) { try { PANNE.liste.push({ wo: String(wo).slice(0, 60), was: String((e && e.message) || e).slice(0, 200), wann: Date.now() }); PANNE.liste = PANNE.liste.slice(-20); } catch (x) {} }
  var speicherGewarnt = false;
  var OHNE_SPEICHER = "In dieser Ansicht kann nichts gespeichert werden. Sichere deinen Stand im Bereich „Daten sichern“, bevor du sie schließt.";
  /* Das Gespräch bleibt auf dem Gerät, auch wenn das Handy die Seite neu lädt. Nur Text, höchstens 30 Nachrichten, 14 Tage. */
  var CHATKEY = KEY + ".gespraech", chatAlt = "";
  function chatMerken() {
    if (!Z) { try { localStorage.removeItem(CHATKEY); } catch (e0) {} chatAlt = ""; return; } if (F.laeuft) { return; }
    var l = F.verlauf.filter(function (m) { return m.content && !(m.meta && (m.meta.fehler || m.meta.nurAblauf)); }).slice(-30).map(function (m) { var x = m.meta || {}; return { role: m.role, content: String(m.content).slice(0, 6000), meta: m.role === "assistant" ? { von: x.von || "", wissen: !!x.wissen, befehl: !!x.befehl } : undefined }; });
    try { if (!l.length) { if (chatAlt) { localStorage.removeItem(CHATKEY); chatAlt = ""; } return; } var t = JSON.stringify(l); if (t !== chatAlt) { localStorage.setItem(CHATKEY, JSON.stringify({ zeit: Date.now(), l: l })); chatAlt = t; } } catch (e) {}
  }
  function chatHolen() { try { var d = JSON.parse(localStorage.getItem(CHATKEY) || "null"); if (d && Array.isArray(d.l) && Date.now() - d.zeit < 14 * 864e5 && !F.verlauf.length) { F.verlauf = d.l.filter(function (m) { return m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string"; }); chatAlt = JSON.stringify(d.l); } } catch (e) {} }
  function sichern() {
    if (!Z) { return; }
    Z.stand = heute(); geaendert = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify({ z: Z, geaendert: geaendert })); if (SPEICHER === OHNE_SPEICHER) { SPEICHER = "Gespeichert auf diesem Gerät"; } }
    catch (e) {      // ehrlich und sichtbar sagen, wenn der Browser das Speichern verweigert (voller Speicher, privater Modus)
      panneMerken("speichern", e);
      if (!dbGelesen) { SPEICHER = OHNE_SPEICHER; setzeLive("speicher", SPEICHER); if (!speicherGewarnt) { speicherGewarnt = true; try { hinweis("Achtung: Das Gerät speichert gerade nichts. Mach unter „Daten sichern“ eine Sicherung."); } catch (x) {} } }
    }
    kontoSchreiben(); dauerhaftBitten(); driveSpaeter();
  }
  /* Bittet den Browser, die Daten nicht bei Platzmangel oder laengerer Pause zu loeschen (Safari erlaubt das v. a. fuer Seiten auf dem Home-Bildschirm). */
  var dauerhaftGefragt = false;
  function dauerhaftBitten() {
    if (dauerhaftGefragt || ARTEFAKT) { return; } dauerhaftGefragt = true;
    try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persisted().then(function (ja) { return ja || navigator.storage.persist(); }).then(function (ja) { F.dauerhaft = !!ja; }, function () {}); } } catch (e) {}
  }
  function kontoSchreiben() {
    if (!dbDoc || !dbGelesen || !Z) { return; }
    if (dbSchreibt) { dbWartet = true; return; }
    dbSchreibt = true;
    dbDoc.set({ json: JSON.stringify(Z), geaendert: geaendert }).then(function () { speicherText(true); }, function () { speicherText(false); })
      .then(function () { dbSchreibt = false; if (dbWartet) { dbWartet = false; kontoSchreiben(); } });
  }
  function speicherText(konto) { SPEICHER = konto ? "Gespeichert in deinem Konto (auf allen Geräten)" : "Gespeichert auf diesem Gerät"; setzeLive("speicher", SPEICHER); }
  /* Als Claude-Artefakt geoeffnet? Dann stehen Claude als KI und der Kontospeicher bereit; Abfragen ins Internet sind dort gesperrt. */
  function verbindeClaude() {
    if (ARTEFAKT || !window.claude || !window.claude.use) { return ARTEFAKT; }
    ARTEFAKT = true; HWK.U.artefakt = true;
    window.claude.use("sample").then(function (s) { if (s) { HWK.setzeClaude(s); zeichne(true); } }).then(null, function () {});
    window.claude.use("downloads").then(function (d) { downloads = d; if (d && seite() === "mitnehmen") { zeichne(true); } }).then(null, function () {});
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      if (!r[0] || !r[1]) { return; }
      return r[1].id().then(function (id) {
        if (!id) { return; }
        var doc = r[0].collection("data/users/" + id).doc("zentrale");
        return doc.get().then(function (snap) {
          if (snap.exists) {
            var d = snap.data();
            if (d && d.json && (d.geaendert || 0) > geaendert) {
              try { Z = HWV.bereit(HW.importMd(d.json)); geaendert = d.geaendert; localStorage.setItem(KEY, JSON.stringify({ z: Z, geaendert: geaendert })); } catch (e) {}
              zeichne(true);
            }
          } else if (snap.metadata && snap.metadata.fromCache) { return; }   // unklar, ob im Konto etwas liegt: nicht ueberschreiben
          dbDoc = doc; dbGelesen = true; speicherText(true);
          if (Z && (!snap.exists || (snap.data().geaendert || 0) < geaendert)) { kontoSchreiben(); }
        });
      });
    }).then(null, function () {});
    zeichne(true);
    return true;
  }

  function daten() { return Z; }
  function laufendesProjekt() {
    var z = daten(), pr, i;
    if (!z) { return null; }
    pr = aktiv ? HW.projekt(z, aktiv) : null;
    if (pr && pr.status !== "fertig") { return pr; }
    for (i = 0; i < z.projekte.length; i++) { if (z.projekte[i].status !== "fertig") { return z.projekte[i]; } }
    return null;
  }

  // ------------------------------------------------------------ Ansichten
  var SEITEN = {
    start: { haupt: true, nav: "start" }, bereiche: { haupt: true, nav: "bereiche", titel: "Bereiche" }, update: { titel: "Update und Rückmeldung", nav: "bereiche", zurueck: "start" }, tools: { titel: "Sonstige Tools", nav: "bereiche", zurueck: "start" },
    fragen: { titel: "Fragen", nav: "fragen", zurueck: "start" }, quellen: { titel: "Quellen", nav: "quellen", zurueck: "start" },
    projekte: { titel: "Projekte", nav: "start", zurueck: "start", fab: true }, projekt: { titel: "Projekt", nav: "start", zurueck: "projekte" }, neu: { titel: "Neues Projekt", nav: "start", zurueck: "projekte" },
    wissen: { titel: "Grundwissen", nav: "bereiche", zurueck: "bereiche" }, gedanken: { titel: "Gedanken", nav: "bereiche", zurueck: "bereiche" },
    werkzeuge: { titel: "Planen", nav: "bereiche", zurueck: "bereiche" }, pruefer: { titel: "Text prüfen", nav: "bereiche", zurueck: "bereiche" },
    ich: { titel: "Profil", nav: "bereiche", zurueck: "bereiche" }, mitnehmen: { titel: "Daten sichern", nav: "bereiche", zurueck: "bereiche" }, ki: { titel: "KI", nav: "bereiche", zurueck: "bereiche" },
    rat: { titel: "Großer Rat", nav: "bereiche", zurueck: "bereiche" }, werkstatt: { titel: "Meine Arbeiten", nav: "bereiche", zurueck: "start" }, kompass: { titel: "Kompass", nav: "start", zurueck: "start" }, werkzeug: { titel: "Eigene Werkzeuge", nav: "bereiche", zurueck: "bereiche" }, sauber: { titel: "Sauber schreiben", nav: "bereiche", zurueck: "bereiche" }, uni: { titel: "Blätter vom Prof", nav: "bereiche", zurueck: "start" }, knoepfe: { titel: "Eigene Knöpfe", nav: "bereiche", zurueck: "start" }, kennen: { titel: "Gedächtnis", nav: "bereiche", zurueck: "ich" }, lernen: { titel: "Lernen", nav: "bereiche", zurueck: "start" }, schreibtisch: { titel: "Schreibtisch", nav: "bereiche", zurueck: "start" }
  };
  var ALT = { zentrale: "start", zitieren: "quellen", profil: "ich", fragen: "start" };
  function seite() { var h = (location.hash || "#start").slice(1); if (ALT[h]) { h = ALT[h]; } return Object.prototype.hasOwnProperty.call(SEITEN, h) ? h : "start"; }
  /* Die Leiste unten waechst mit: Start gibt es immer, alles andere erst, wenn es eingebaut ist. Gefragt wird ueber die Sprechblase, die immer da ist. */
  function navPunkte() {
    return [];          // keine Leiste mehr: Startseite, Zurueck-Pfeil und die Sprechblase reichen
  }
  var navStand = "";
  function zeichneRahmen(s) {
    var k = document.getElementById("kopf"), info = SEITEN[s], nav = document.getElementById("nav"), pkt = navPunkte(), schluessel = pkt.map(function (x) { return x[0]; }).join(" "), i;
    if (schluessel !== navStand) {
      navStand = schluessel;
      while (nav.firstChild) { nav.removeChild(nav.firstChild); }
      var innen = el("div", { "class": "leiste-innen" });
      pkt.forEach(function (n) { innen.appendChild(el("a", { href: "#" + n[0] }, [zeichen(n[0]), el("span", { text: n[1] })])); });
      nav.appendChild(innen);
    }
    function da(x) { return (" " + schluessel + " ").indexOf(" " + x + " ") !== -1; }
    var links = nav.getElementsByTagName("a"), navZiel = da(info.nav) ? info.nav : "start";
    while (k.firstChild) { k.removeChild(k.firstChild); }          // Menü, Zurück und Startseite sitzen in der festen Leiste (wege.js)
    if (s === "start") { k.appendChild(document.createElement("claude-share")); }
    else { k.appendChild(el("p", { id: "wo", "class": "wo" })); k.appendChild(el("h1", { "class": "titel", text: seitenTitel(s, ortLies(s)) })); }
    for (i = 0; i < links.length; i++) { if (links[i].getAttribute("href") === "#" + navZiel) { links[i].setAttribute("aria-current", "page"); } else { links[i].removeAttribute("aria-current"); } }
    var fab = document.getElementById("fab");
    fab.setAttribute("hidden", "hidden");          // neue Projekte: im Chat („neues Projekt“) oder ueber die Projektseite
  }
  /* passiv = Neuzeichnen ohne Zutun der Person (z. B. wenn eine Pruefung fertig ist): Getipptes bleibt erhalten. */
  /* Fangnetz: Scheitert eine Seite, bleibt der Bildschirm nie weiss. Erst zurueck zur Startseite, und wenn auch die scheitert, eine Rettungsseite. */
  function zeichne(passiv) {
    try { zeichneKern(passiv); PANNE.zahl = 0; }
    catch (e) { panneMerken("seite " + (location.hash || "#start"), e); zeigePanne(e); }
  }
  function zeigePanne(e) {
    PANNE.zahl++;
    if (PANNE.zahl === 1 && location.hash && location.hash !== "#start") { location.hash = "#start"; try { hinweis("Diese Seite ließ sich gerade nicht öffnen. Du bist wieder auf der Startseite."); } catch (x) {} return; }
    var roh = ""; try { roh = localStorage.getItem(KEY) || ""; } catch (x2) {}
    try { document.body.className = ""; while (main.firstChild) { main.removeChild(main.firstChild); }
      main.appendChild(el("div", { "class": "karte", id: "panne" }, [el("h2", { text: "Hier ist etwas schiefgegangen" }),
        el("p", { text: roh ? "Deine Daten liegen noch auf diesem Gerät. Sichere sie zuerst als Datei. Lade danach die Seite neu." : "Lade die Seite neu." }),
        roh ? knopf("Meine Daten als Datei sichern", function () { dateiHerunterladen("TARAMAX-Stand.json", roh); }, "haupt breit") : null,
        knopf("Seite neu laden", function () { location.reload(); }, "breit"),
        el("p", { "class": "leise klein-text", text: "Fehler: " + String((e && e.message) || e).slice(0, 160) })]));
    } catch (x3) {}
  }
  /* Ohne Vorab-Befragung: eine leere Zentrale, die kostenlose KI ist an. Wer da schreibt, lernt TARAMAX beim Benutzen. */
  function zeigeAnmeldung() {
    function los() {
      var n = wert("a2-name"), hs = wert("a2-uni"), fach = wert("a2-fach"), sem = wert("a2-semester"), ab = wert("a2-abschluss"); if (!n) { A.fehler = "Schreib bitte deinen Namen."; zeichne(true); fokus("a2-name"); return; }
      A.fehler = ""; stillStart({ name: n.slice(0, 80), hochschule: hs.slice(0, 120), studiengang: fach.slice(0, 120), semester: sem.slice(0, 20), abschluss: ab === "offen" ? "" : ab.slice(0, 40) }); zeichne();
    }
    var k = el("div", { "class": "anf-inhalt", id: "anmeldung" }, [el("h1", { id: "a-h", tabindex: "-1", text: "Willkommen bei TARAMAX" }), el("p", { "class": "leise", text: "Fünf kurze Angaben, dann geht es los. Ändern kannst du alles später." }), listen(),
      feld("a2-name", "Dein Name", "", { wert: A.d.name || "", autocomplete: "given-name", merke: function (t) { A.d.name = t; } }),
      feld("a2-uni", "Deine Uni oder Hochschule", "(leer lassen, wenn du nicht studierst)", { wert: A.d.hochschule || "", list: "liste-hs", merke: function (t) { A.d.hochschule = t; } }),
      feld("a2-fach", "Dein Studienfach", "", { wert: A.d.fach || "", list: "liste-fach", placeholder: "z. B. Biologie, Physik, Lehramt", merke: function (t) { A.d.fach = t; } }),
      auswahl("a2-abschluss", "Welchen Abschluss machst du?", [["", "Bitte wählen"]].concat(HWG.ABSCHLUSS.map(function (x) { return [x[0], x[1] + " (" + x[2] + ")"]; })).concat([["Schule", "Ich gehe noch zur Schule"]]), A.d.abschluss || "", function (v) { A.d.abschluss = v; }),
      feld("a2-semester", "Dein Semester", "", { wert: A.d.semester || "", inputmode: "numeric", placeholder: "z. B. 3", merke: function (t) { A.d.semester = t; } }),
      A.fehler ? el("p", { "class": "fehler-text", role: "alert", text: A.fehler }) : null]);
    k.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && e.target.tagName === "INPUT") { e.preventDefault(); los(); } });
    return [k, el("div", { "class": "anf-unten" }, [knopf("Los", los, "haupt breit")])];
  }
  function stillStart(d) {
    d = d || { name: "" }; var schul = d.abschluss === "Schule"; if (schul) { d.abschluss = ""; } if (!d.abschluss && /lehramt/i.test(d.studiengang || "")) { d.abschluss = "Lehramt"; } Z = HW.neueZentrale(d, heute()); Z.farbe = WM.farbe || ""; HWV.bereit(Z);
    if (d.hochschule || d.studiengang) { try { uniStart(); } catch (eu) {} HWV.bereit(Z).funktionen["frage:wofuer"] = "studium"; HWV.bereit(Z).funktionen["frage:studium"] = "gefragt"; HWV.entscheide(Z, "uni", true); }
    HWK.setze("frei", true); HWV.entscheide(Z, "ki", true); try { HWK.auffrischen(true).then(null, function () {}); } catch (eA) {}          // die Liste der kostenlosen Modelle gleich holen, nicht erst bei der ersten Frage
    aktiv = null; F.verlauf = []; F.kern = null; F.thema = ""; F.angeboten = []; A = neuerAnfang(); KA = neueKarten(); anfangVergessen();
    if (schul) { schuleMerken(); }
    sichern(); try { farbeSetzen(); } catch (e) {} setTimeout(function () { try { PK.einbauen(); } catch (e2) {} }, 20000);
    if (seite() !== "start") { try { history.replaceState(null, "", "#start"); } catch (e3) {} }
  }
  function zeichneKern(passiv) {
    schriftAnwenden();
    if (Z && /^#(projekte|neu)$/.test(location.hash)) { try { history.replaceState(null, "", "#werkstatt"); } catch (eh) {} if (location.hash === "#werkstatt") { UR.ort("werkstatt", { id: "" }); } }
    var weg = WG.vorZeichnen(), s = seite(), i, gemerkt = {}, aktivId = "";
    if (passiv === true) {
      var felder = main.querySelectorAll("input[id],textarea[id]");
      for (i = 0; i < felder.length; i++) { if (felder[i].type !== "checkbox" && felder[i].type !== "radio" && felder[i].type !== "file" && !felder[i].readOnly) { gemerkt[felder[i].id] = felder[i].value; } }
      if (document.activeElement && document.activeElement.id) { aktivId = document.activeElement.id; }
    }
    var teile;
    if (Z && torZu()) { document.body.className = "anfang"; while (main.firstChild) { main.removeChild(main.firstChild); } teile = zeigeTor(); }
    else if (!Z && WM.geschenk && !A.ausgepackt) {                            // nur die Geschenk-Fassung wird erst ausgepackt
      document.body.className = "anfang";
      while (main.firstChild) { main.removeChild(main.firstChild); }
      teile = zeigeGeschenk();
    } else if (!Z) {                                                          // kurze Anmeldung: vier Felder, ein Knopf
      document.body.className = "anfang";
      while (main.firstChild) { main.removeChild(main.firstChild); }
      teile = zeigeAnmeldung();
    } else {
      document.body.className = s === "start" ? "auf-start" : s === "lernen" && LR.uebt() ? "uebt" : s === "werkstatt" ? "in-arbeit" : "";
      // Wer eine Seite oeffnet, hat sich fuer ihren Baustein entschieden: Er wird eingebaut.
      if (s === "werkzeuge" && WZ.reiter !== "gliederung") { WZ.reiter = "zeitplan"; }
      var bid = HWV.SEITE_ZU[s] || (s === "werkzeuge" ? WZ.reiter : "");
      if (bid && HWV.ist(Z, bid) !== "an") { HWV.entscheide(Z, bid, true); sichern(); }
      zeichneRahmen(s);
      while (main.firstChild) { main.removeChild(main.firstChild); }
      teile = { start: zeigeStart, bereiche: zeigeBereiche, tools: zeigeTools, update: zeigeUpdate, projekte: zeigeProjekte, neu: zeigeNeu, projekt: zeigeProjekt, fragen: zeigeFragen, quellen: zeigeQuellen,
        wissen: zeigeWissen, werkzeuge: zeigeWerkzeuge, gedanken: zeigeGedanken, ich: zeigeIch, mitnehmen: zeigeMitnehmen, ki: zeigeKI, rat: zeigeRat, pruefer: zeigePruefer, lernen: LR.lernen, schreibtisch: LR.schreibtisch, uni: UR.uni, werkstatt: UR.werkstatt, knoepfe: UR.knoepfe, kennen: UR.kennen, kompass: GR.zeige, sauber: SR.zeige, werkzeug: zeigeWerkzeug }[s]();
    }
    for (i = 0; i < teile.length; i++) { if (teile[i]) { main.appendChild(teile[i]); } }
    for (var id in gemerkt) { var e = document.getElementById(id); if (e && gemerkt[id] && e.value !== gemerkt[id]) { e.value = gemerkt[id]; } }
    if (aktivId) { fokus(aktivId); }
    WG.nachZeichnen(weg, passiv); WG.horche("anfang", !Z && A.laden ? function () { A.laden = false; importFehler = ""; zeichne(); } : !Z && A.schritt >= 0 ? anfangZurueck : null);
    var st = document.getElementById("sicher-streifen"); if (st) { st.parentNode.removeChild(st); }
    if (Z && driveOffen() && navigator.onLine !== false && !F.offen && !torZu()) { document.body.appendChild(el("button", { type: "button", id: "sicher-streifen", text: DR.laeuft ? "Sichert …" : "Sicherung pausiert. Tippen zum Sichern", klick: function () { googleStart(); } })); }
    zeichneChat();
  }
  /* Orte: welches Ding ist auf dieser Seite gerade offen? (fuer Zurueck, Menue und „Du bist hier“) */
  function ortRaum(s) { return s === "lernen" || s === "schreibtisch" ? LR : s === "werkstatt" || s === "knoepfe" ? UR : s === "sauber" ? SR : s === "wissen" ? PK : null; }
  function werkzeugDa(id) { return LR.daten().werkzeuge.filter(function (x) { return x.id === id; })[0] || null; }
  function ortLies(s) { var r = ortRaum(s), pr; if (r) { return r.ort(s); } if (s === "projekt") { pr = (aktiv && HW.projekt(Z, aktiv)) || laufendesProjekt(); return pr ? { nr: pr.nr } : {}; } if (s === "werkzeuge") { return { reiter: WZ.reiter === "gliederung" ? "gliederung" : "zeitplan" }; } if (s === "werkzeug") { return werkzeugDa(WE.id) ? { id: WE.id } : {}; } return {}; }
  function ortSetz(s, u) { var r = ortRaum(s); if (r) { r.ort(s, u); } else if (s === "projekt" && u.nr) { aktiv = u.nr; } else if (s === "werkzeuge" && u.reiter) { oeffne(u.reiter); } else if (s === "werkzeug") { WE.id = u.id || ""; WE.weg = ""; } }
  function ortName(s, u) { var r = ortRaum(s), x; if (r) { return r.ortName(s, u); } if (s === "projekt") { x = u.nr && HW.projekt(Z, u.nr); return x ? x.titel : ""; } if (s === "werkzeug") { x = werkzeugDa(u.id); return x ? x.name : ""; } return ""; }
  function seitenTitel(s, u) { return s === "start" ? "Startseite" : s === "werkzeuge" ? (u && u.reiter === "gliederung" ? "Gliederung" : "Zeitplan") : SEITEN[s].titel; }
  function aendern(fn) { return function () { fn(); if (Z) { sichern(); } zeichne(); }; }

  // ============================================================ Einstieg: erst die noetigsten Fragen, dann entsteht die Oberflaeche
  var WOFUER = [["studium", "Fürs Studium", "Lernen, Hausarbeiten, Referate, Abschlussarbeit"],
    ["schule", "Für Schule oder Ausbildung", "Lernen, Referate, Facharbeit"],
    ["forschung", "Einfach so forschen", "Ganz ohne Uni: eine eigene Frage, ein Text oder ein Buch"],
    ["verstehen", "Ich will erst verstehen, wie das geht", "Dann erkläre ich alles von Anfang an"]];
  var VERTRAUT = [["neu", "Ich bin neu", "Bitte alles erklären, auch die Grundbegriffe"], ["erfahren", "Ich kenne mich aus", "Kurze Antworten, keine Grundlagen"]];
  var ARBEITEN = [["hausarbeit", "Hausarbeit"], ["bachelorarbeit", "Bachelorarbeit"], ["masterarbeit", "Masterarbeit"], ["dissertation", "Doktorarbeit"],
    ["werkreflexion", "Werkreflexion", "Text zur eigenen künstlerischen Arbeit"], ["expose", "Exposé"], ["referat", "Referat"], ["nichts", "Noch nichts", "Ich schaue mich erst um"]];
  /* Welche Fragen kommen, haengt von den Antworten ab: so wenige wie moeglich. */
  /* Hochschule steht fest: Zitierweise, wie sie im Fach verbreitet ist. Der echte Leitfaden ueberschreibt das. */
  function uniStart() { var P = HW.PROFILE[Z.profil.profil_id]; if (!P.offiziell) { Z.profil.profil_id = HWU.fachStart(Z.profil.studiengang).id; Z.profil.profil_status = "im Fach verbreitet, noch nicht mit deiner Hochschule abgeglichen"; } }
  function uniSetzen(hs, fach, inst) { var p = Z.profil, f = HW.profilFinden(hs, fach, inst); p.hochschule = hs; p.studiengang = fach; p.fakultaet = inst; p.profil_id = f[0]; p.profil_status = f[1]; p.regeln = []; p.leitfaden = null; p.kriterien = null; p.studienseite = null; p.blick = null; uniStart(); HWBL.neuAuf(p); Q.profil = null; sichern(); }
  /* Hochschulen weltweit: Beim Tippen kommen Vorschläge aus OpenAlex dazu (kostenlos, ohne Konto). Ohne Internet bleibt die eingebaute Liste. */
  var HS_UHR = 0, HS_DA = {};
  function hsVorschlag(t) {
    t = trim(t); if (t.length < 3 || HS_DA[t.toLowerCase()] || navigator.onLine === false) { return Promise.resolve(0); } HS_DA[t.toLowerCase()] = 1;
    return fetch("https://api.openalex.org/autocomplete/institutions?q=" + encodeURIComponent(t.slice(0, 80))).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      var dl = document.getElementById("liste-hs"), da = {}, n = 0; if (!dl) { return 0; } [].forEach.call(dl.children, function (o) { da[o.value.toLowerCase()] = 1; });
      (j.results || []).filter(function (x) { return x.display_name && !/hospital|klinik|clinic|company|\bgmbh\b|\binc\b/i.test(x.display_name); }).slice(0, 8).forEach(function (x) { if (da[x.display_name.toLowerCase()]) { return; } dl.appendChild(el("option", { value: x.display_name, label: x.hint || "" })); n++; }); return n;
    }).then(null, function () { delete HS_DA[t.toLowerCase()]; return 0; });
  }
  document.addEventListener("input", function (e) { var f = e.target; if (!f || !f.getAttribute || f.getAttribute("list") !== "liste-hs") { return; } clearTimeout(HS_UHR); HS_UHR = setTimeout(function () { hsVorschlag(f.value); }, 350); });
  function listen() { return el("div", {}, [["liste-hs", HWU.LISTE], ["liste-fach", HWU.FAECHER]].map(function (x) { return el("datalist", { id: x[0] }, x[1].map(function (n) { return el("option", { value: n }); })); })); }
  /* Eigene Farbe */
  var FARBEN = [["#ffd92e", "Gelb"], ["#ff9d85", "Koralle"], ["#7fe0b5", "Mint"], ["#8cc8ff", "Himmel"], ["#c9b1ff", "Flieder"], ["#ffb3d1", "Rosé"]];
  function farbeSetzen(f) { f = f || (Z && Z.farbe) || WM.farbe || FARBEN[0][0]; if (!/^#[0-9a-f]{6}$/i.test(f)) { return; } var s = document.documentElement.style; s.setProperty("--marker", f); s.setProperty("--marker-rgb", [1, 3, 5].map(function (i) { return parseInt(f.slice(i, i + 2), 16); }).join(",")); }
  /* Geschenk: im Browser erst einrichten, in der App auspacken */
  var INSTALL = null; window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); INSTALL = e; if (!Z) { zeichne(true); } }); window.addEventListener("appinstalled", function () { INSTALL = null; if (!Z) { zeichne(true); } });
  function kannInstalliert() { return !ARTEFAKT && !alsApp() && /^https?:$/.test(location.protocol); }
  function installiere() { if (INSTALL) { var e = INSTALL; INSTALL = null; e.prompt(); } else { oeffneChat("als App installieren"); } }
  function alsApp() { try { return !!navigator.standalone || window.matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; } }
  function handy() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(navigator.userAgent) ? "android" : ""; }
  function geschenkBild() { var d = el("div", { "class": "paket" + (A.auf ? " auf" : ""), "aria-hidden": "true" }); d.innerHTML = '<svg viewBox="0 0 240 230" width="240" height="230"><g class="paket-karte"><rect x="72" y="70" width="96" height="112" rx="10" fill="#f3f0e8"/><rect x="86" y="92" width="68" height="18" rx="4" style="fill:var(--marker)"/><path d="M88 128h64M88 144h64M88 160h38" stroke="#1b1a17" stroke-width="5" stroke-linecap="round"/></g><rect x="40" y="118" width="160" height="96" rx="10" style="fill:var(--marker)"/><rect x="108" y="118" width="24" height="96" fill="#f3f0e8"/><g class="paket-deckel"><rect x="30" y="92" width="180" height="34" rx="9" style="fill:var(--marker)"/><rect x="30" y="118" width="180" height="8" fill="rgba(0,0,0,.18)"/><rect x="108" y="92" width="24" height="34" fill="#f3f0e8"/><path d="M120 92c-34-2-52-20-40-34 12-13 34 6 40 34zM120 92c34-2 52-20 40-34-12-13-34 6-40 34z" fill="none" stroke="#f3f0e8" stroke-width="12" stroke-linejoin="round"/></g></svg>'; return d; }
  function zeigeGeschenk() {
    var h = handy(), los = function () { A.browser = true; zeichne(); };
    if (h && !alsApp() && !A.browser) {
      return [el("div", { "class": "anf-inhalt geschenk" }, [el("h1", { id: "a-h", tabindex: "-1", text: "Hier wartet ein Geschenk auf dich" }), el("p", { "class": "leise", text: "Leg es zuerst auf deinen Startbildschirm. Danach öffnest du es dort und packst es aus." }),
        h === "ios" ? el("ol", { "class": "schritte" }, ["Tippe unten auf „Teilen“ (Viereck mit Pfeil). Siehst du es nicht, tippe zuerst auf die drei Punkte.", "Tippe auf „Zum Home-Bildschirm“.", "Tippe auf „Hinzufügen“.", "Öffne TARAMAX auf deinem Home-Bildschirm."].map(function (t) { return el("li", { text: t }); }))
          : INSTALL ? knopf("Auf den Startbildschirm legen", function () { INSTALL.prompt(); }, "haupt breit") : el("ol", { "class": "schritte" }, ["Tippe oben rechts auf die drei Punkte.", "Tippe auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.", "Öffne TARAMAX auf deinem Startbildschirm."].map(function (t) { return el("li", { text: t }); })) ]),
        el("div", { "class": "anf-unten" }, [knopf("Lieber hier im Browser auspacken", los, "nur-text")])];
    }
    return [el("div", { "class": "splash" }, [geschenkBild(), el("h1", { "class": "geschenk-titel", id: "a-h", tabindex: "-1", text: A.auf ? "Frohe Weihnachten!" : "Für dich" }), el("p", { "class": "splash-satz", text: A.auf ? "Das ist TARAMAX. Es lernt mit dir, kennt deine Uni und hilft dir vom ersten Gedanken bis zur Abgabe." : "Tippe auf das Geschenk." })]),
      el("div", { "class": "anf-unten" }, [A.auf ? el("button", { type: "button", "class": "haupt breit", id: "a-los", text: "Los", klick: function () { A.ausgepackt = true; A.schritt = driveMoeglich() ? -1 : 0; zeichne(); fokus("a-h"); } }) : el("button", { type: "button", "class": "haupt breit", id: "a-auf", text: "Auspacken", klick: function () { A.auf = true; zeichne(); } })])];
  }
  /* Noten je Gehirn (Daumen hoch und runter), nur auf diesem Geraet */
  var GEHIRN_KEY = "workmax.gehirne";
  function gehirnStand() { try { return JSON.parse(localStorage.getItem(GEHIRN_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function gehirnNote(nr, gut) { if (!nr || typeof HWX === "undefined") { return; } try { localStorage.setItem(GEHIRN_KEY, JSON.stringify(HWX.note(gehirnStand(), nr, gut))); } catch (e) {} }
  var ANF_KEY = "workmax.anfang" + (WM.variante ? "." + WM.variante : "");
  function anfangHalten() { try { var fr = {}, k; for (k in (A.frei || {})) { if (A.frei[k] !== "laeuft") { fr[k] = A.frei[k]; } } localStorage.setItem(ANF_KEY, JSON.stringify({ t: Date.now(), schritt: A.schritt, ausgepackt: !!A.ausgepackt, browser: !!A.browser, d: A.d, frei: fr })); } catch (e) {} }
  function anfangHolen() {
    try {
      var r = JSON.parse(localStorage.getItem(ANF_KEY) || "null"), k; if (!r || typeof r !== "object" || !(Date.now() - r.t < 3600000) || !r.d || typeof r.d !== "object") { return; }
      for (k in A.d) { if (typeof r.d[k] === "string") { A.d[k] = r.d[k].slice(0, 1500); } }
      A.ausgepackt = !!r.ausgepackt; A.browser = !!r.browser; A.frei = {}; if (r.frei && typeof r.frei === "object") { for (k in r.frei) { if (typeof r.frei[k] === "string") { A.frei[k] = r.frei[k].slice(0, 200); } } }
      A.schritt = Math.max(-1, Math.min(typeof r.schritt === "number" ? Math.floor(r.schritt) : -1, anfangSchritte().length - 1));
    } catch (e) {}
  }
  function anfangVergessen() { try { localStorage.removeItem(ANF_KEY); } catch (e) {} }
  function anfangSchritte() {
    /* 6.4: nur drei Schritte. Hochschule, Erfahrung und Art der Arbeit fragt der Chat spaeter, wenn sie gebraucht werden. */
    /* 9.0: von Anfang an individuell, mit Hochschule und Fach. Wer nicht studiert, sieht den Schritt nicht. */
    /* am Anfang moeglichst viel erfahren, dann einmal gruendlich forschen, dann richtet sich alles ein (kompass.js, aufbruch.js).
       Alles ausser Name und Zweck ist freiwillig. */
    var w = A.d.wofuer, mitThema = w === "forschung" || (A.d.vorhaben && A.d.vorhaben !== "nichts"), ende = ["karten", "farbe", "mitbringen", "fertig"], vorn = A.d.vonGoogle && A.d.name ? ["wofuer"] : ["name", "wofuer"];
    /* keine Schalterseite mehr. Mikrofon und Speicher fragt TARAMAX erst, wenn es sie braucht; die freie KI geht am Ende mit einem Knopf an. */
    return vorn.concat(w === "studium" ? ["hochschule", "fach", "stand", "vorhaben"].concat(mitThema ? ["frage"] : [], ende) : w === "forschung" ? ["frage"].concat(ende) : w === "verstehen" ? ["farbe", "fertig"] : ["bedarf"].concat(ende));
  }
  function anfangMerken() {
    var d = A.d, m = { "a-name": "name", "a-hochschule": "hochschule", "a-fach": "fach", "a-genau": "genau", "a-semester": "semester", "a-titel": "titel", "a-thema": "thema", "a-frist": "frist", "a-erstes": "erstes", "a-institut": "institut", "a-frage": "frage", "a-meinung": "meinung", "a-regeln": "regeln" }, id;
    for (id in m) { if (document.getElementById(id)) { d[m[id]] = wert(id); } }
  }
  function anfangWeiter() {
    anfangMerken();
    var d = A.d, name = anfangSchritte()[A.schritt];
    A.fehler = "";
    if (name === "name" && !d.name) { A.fehler = "Bitte gib einen Namen ein. Ein Vorname genügt."; zeichne(); fokus("a-name"); return; }
    if ((name === "wofuer" && !d.wofuer) || (name === "bedarf" && !d.bedarf) || (name === "vertraut" && !d.vertraut) || (name === "typ" && !d.typ) || (name === "vorhaben" && !d.vorhaben)) { return; }
    if (name === "projekt" && !d.titel) { A.fehler = "Bitte gib einen Arbeitstitel ein. Du kannst ihn später ändern."; zeichne(); fokus("a-titel"); return; }
    if (name === "fertig") { anfangFertig(); return; }
    A.schritt += 1; anfangHalten(); zeichne(); fokus("a-h");
  }
  function anfangZurueck() { anfangMerken(); A.fehler = ""; A.schritt -= 1; zeichne(); fokus("a-h"); }
  /* Aus den Antworten entsteht die Zentrale. Eingebaut ist danach nur, was sich aus den Antworten ergibt. */
  function anfangFertig() {
    anfangVergessen();
    var d = A.d, studium = d.wofuer === "studium", mitProjekt = d.wofuer !== "verstehen" && d.typ && d.typ !== "nichts", kunst = d.typ === "werkreflexion";
    Z = HW.neueZentrale({ name: d.name, hochschule: studium ? d.hochschule : "", studiengang: studium ? d.fach : "", erfahrung: d.wofuer === "verstehen" || (studium && !d.vertraut && trim(d.semester) === "1") ? "neu" : d.vertraut, schwerpunkte: studium ? trim(d.genau || "").replace(/\s*;\s*/g, ", ").slice(0, 400) : "", semester: studium ? d.semester : "", fakultaet: studium ? d.institut : "", abschluss: studium && d.abschluss !== "offen" ? d.abschluss : "", vorgaben: studium ? d.regeln : "" }, heute());
    if (studium) { uniStart(); } Z.farbe = d.farbe || WM.farbe || "";
    if (d.wofuer !== "verstehen" && !d.bedarf) { d.bedarf = d.vorhaben === "klausur" ? "lernen" : d.vorhaben === "nichts" ? "umsehen" : d.wofuer === "forschung" ? "schreiben" : "beides"; }
    HWV.bereit(Z).funktionen["frage:bedarf"] = d.bedarf || "";
    ({ lernen: ["lernraum"], schreiben: ["werkstatt", "sauber", "schreibtisch", "quellen"], beides: ["lernraum", "werkstatt", "sauber", "schreibtisch", "quellen"], umsehen: ["lernraum", "werkstatt"] }[d.bedarf] || []).concat(studium ? ["uni"] : []).forEach(function (b) { HWV.entscheide(Z, b, true); });
    HWV.bereit(Z).funktionen["frage:wofuer"] = d.wofuer;
    aktiv = null; F.verlauf = []; F.kern = null; F.thema = ""; F.angeboten = []; Q.profil = null;
    if (mitProjekt) {
      aktiv = HW.neuesProjekt(Z, { titel: d.titel, typ: d.typ, thema: kunst ? "" : d.thema, werk: kunst ? d.thema : "", frist: d.frist }, heute()).nr;
      HWV.entscheide(Z, "projekte", true);
    }
    var lage = {}, frageKurz = trim(d.frage), typ1 = d.wofuer === "forschung" ? "forschung" : d.vorhaben, kompass = d.wofuer !== "verstehen" && !!(d.hochschule || d.fach || frageKurz || LR.daten().start.length);
    HWG.KARTEN.forEach(function (x, i) { var a = d.karten.charAt(i); if (a === "j" || a === "n") { lage[x.id] = a; if (x[a === "j" ? "ja" : "nein"]) { HWP.stil(Z, x[a === "j" ? "ja" : "nein"]); } } });
    if (frageKurz && typ1 && !/^(klausur|nichts)$/.test(typ1)) { aktiv = HW.neuesProjekt(Z, { titel: frageKurz.slice(0, 120), typ: typ1, thema: frageKurz, frist: d.frist }, heute()).nr; HWV.entscheide(Z, "projekte", true); }
    var angaben = { vorhaben: d.wofuer === "forschung" ? "nichts" : d.vorhaben, frage: frageKurz, meinung: trim(d.meinung), frist: d.frist };
    var erstes = trim(d.erstes || ""), mitKi = !!A.mitKi;
    A = neuerAnfang(); KA = neueKarten();
    if (mitKi) { HWK.setze("frei", true); HWV.entscheide(Z, "ki", true); }
    sichern(); setTimeout(function () { try { PK.einbauen(); } catch (e) {} }, 20000);
    if (kompass) { farbeSetzen(); GR.beginne(angaben, lage); location.hash = "#kompass"; zeichne(); return; }
    if (seite() !== "start") { location.hash = "#start"; }
    farbeSetzen(); zeichne();
    if (erstes && d.wofuer !== "verstehen") { oeffneChat(ersteArbeit(erstes, d.wofuer)); }
  }
  /* Unterlagen in der Einrichtung: eine nach der anderen lesen, Art selbst erkennen, sofort sichern */
  function mitbringen(l) {
    var i = 0; A.pech = [];
    (function weiter() {
      if (i >= l.length) { A.liest = ""; zeichne(true); return; } var f = l[i++]; A.liest = "Liest „" + f.name + "“ (" + i + " von " + l.length + ") …"; zeichne(true);
      Promise.resolve().then(function () { return LR.liesDatei(f, function (t) { setzeLive("a-liest", t); }); }).then(function (r) { if (r.text.replace(/\s/g, "").length < 40) { throw new Error("darin steht kaum Text."); } var n = f.name.replace(/\.[^.]+$/, ""); if (!LR.daten().start.some(function (x) { return x.name === n; })) { LR.daten().start.push({ name: n, text: r.text.slice(0, 600000), art: HWG.art(f.name, r.text) }); LR.sichern(); } }).then(null, function (e) { A.pech.push("„" + f.name + "“: " + (e && e.message || "ließ sich nicht lesen.")); }).then(weiter);
    })();
  }
  /* Der eine Satz aus dem Einstieg („Hausarbeit über Bienen, Abgabe 20.3.“) wird zu einem klaren Befehl, den der Chat sicher versteht. */
  function ersteArbeit(satz, wofuer) {
    var lage = { heute: heute(), datumAus: HWN.datumAus }, bf = HWS.befehl(satz, lage), titel, typ, frist;
    if (bf && bf.tun === "projekt") { titel = bf.titel; typ = bf.typ; frist = bf.frist; }
    else if (bf) { return satz; }
    typ = typ || HWS.typVon(String(satz).toLowerCase().replace(/é/g, "e")) || (/\b(referat|vortrag)\b/i.test(satz) ? "referat" : "");
    frist = frist || HWN.datumAus(satz, heute());
    if (!titel) {
      titel = trim(String(satz).replace(/[,;]?\s*\b(abgabe|frist|deadline|bis)\b.*$/i, "").replace(/[.!]+$/, ""));
      titel = trim(titel.replace(/^(eine?n?|ne|meine?)\s+/i, "").replace(/^[\wäöüÄÖÜßé-]*(arbeit|referat|vortrag|expos\S*|artikel|fachartikel|buch|text|essay|projekt|reflexion)\s+(über|ueber|zu|zum|zur|zum thema)\s+/i, ""));
      titel = titel.charAt(0).toUpperCase() + titel.slice(1);
    }
    if (!typ && wofuer === "forschung") { typ = "forschung"; }
    var WORT = { forschung: "Neues Projekt (eigene Forschung)", hausarbeit: "Neue Hausarbeit", bachelorarbeit: "Neue Bachelorarbeit", masterarbeit: "Neue Masterarbeit", dissertation: "Neue Doktorarbeit", werkreflexion: "Neue Werkreflexion", expose: "Neues Exposé", referat: "Neues Referat" };
    return (WORT[typ] || "Neues Projekt") + ": " + titel.slice(0, 120) + (frist ? ", Abgabe " + HW.de(frist) : "");
  }
  /* Eigene Zeichnung fuer den ersten Bildschirm: ein Blatt, ein Markerstrich, ein Haken. */
  function anfangBild() {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
    function teil(tag, a) { var e = document.createElementNS(NS, tag), k; for (k in a) { if (a[k] === "#ffd92e") { e.style[k] = "var(--marker)"; } else { e.setAttribute(k, a[k]); } } s.appendChild(e); }
    s.setAttribute("viewBox", "0 0 240 200"); s.setAttribute("width", "240"); s.setAttribute("height", "200"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "splash-bild");
    teil("rect", { x: 60, y: 30, width: 118, height: 150, rx: 10, fill: "none", stroke: "#2c3852", "stroke-width": 3, transform: "rotate(-9 119 105)" });
    teil("rect", { x: 64, y: 24, width: 118, height: 150, rx: 10, fill: "#182132", stroke: "#eef1f7", "stroke-width": 3 });
    teil("path", { d: "M82 50h58M82 98h82M82 116h82M82 134h46", stroke: "#9ba6bd", "stroke-width": 3, "stroke-linecap": "round", fill: "none" });
    teil("rect", { x: 78, y: 64, width: 84, height: 18, rx: 4, fill: "#ffd92e", transform: "rotate(-3 120 73)" });
    teil("path", { d: "M86 73h64", stroke: "#141a26", "stroke-width": 3, "stroke-linecap": "round", fill: "none", transform: "rotate(-3 120 73)" });
    teil("circle", { cx: 176, cy: 160, r: 25, fill: "#ffd92e", stroke: "#0e131d", "stroke-width": 5 });
    teil("path", { d: "m165 160 8 8 15-17", stroke: "#141a26", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    teil("path", { d: "M36 58v14M29 65h14M208 30v10M203 35h10M44 150v8M40 154h8", stroke: "#ffd92e", "stroke-width": 3, "stroke-linecap": "round", fill: "none" });
    return s;
  }
  /* wie bei jeder modernen App ein Bildschirm, an dem man nicht vorbeikommt: einmal mit Google bestaetigen, dann geht es los.
     Notausgang nur, wenn Google selbst zweimal streikt, damit niemand wegen einer Stoerung ausgesperrt ist. */
  function torZu() { return driveMoeglich() && !DR.an && !DR.notaus; }
  function zeigeTor() {
    return [el("div", { "class": "splash", id: "tor" }, [anfangBild(), el("h1", { "class": "splash-marke", id: "a-h", tabindex: "-1", text: "TARAMAX" }), el("p", { "class": "splash-satz", text: "Ein Tipp, dann geht es los." }),
        el("p", { "class": "leise", text: "Alles liegt auf deinem Handy. Eine Kopie kommt in dein Google Drive. Andere Dateien dort sehe ich nicht." }), el("a", { "class": "klein-text", href: "datenschutz.html".replace(/^/, (window.WM || {}).basis || ""), text: "Datenschutz" }), rettungKarte()]),
      el("div", { "class": "anf-unten" }, [DR.status ? el("p", { "class": "mitte", id: "a-google-t", role: "status", text: DR.status }) : null, el("button", { type: "button", "class": "haupt breit", id: "a-google", text: DR.laeuft ? "Einen Moment …" : "Mit Google fortfahren", disabled: DR.laeuft ? "disabled" : null, klick: googleStart }),
        DR.fehl >= 2 ? el("button", { type: "button", "class": "nur-text", id: "a-notaus", text: "Google geht gerade nicht. Erst mal ohne weiter", klick: function () { DR.notaus = true; DR.status = ""; zeichne(); } }) : null])];
  }
  function zeigeAnfang() {
    var d = A.d;
    if (A.laden) {
      return [el("div", { "class": "anf-kopf" }, [el("button", { type: "button", "class": "rund", id: "a-zurueck", "aria-label": "Zurück", title: "Zurück", klick: function () { A.laden = false; importFehler = ""; zeichne(); } }, [zeichen("zurueck")])]),
        el("div", { "class": "anf-inhalt" }, [el("h1", { id: "a-h", tabindex: "-1", text: "Sicherung laden" }),
          el("p", { "class": "leise", text: "Danach ist alles wieder da: Profil, Projekte, Gedanken und deine Bausteine." }), driveMoeglich() ? driveKarte() : null, ladeKarte()])];
    }
    if (A.schritt < 0 && WM.geschenk && !A.ausgepackt) { return zeigeGeschenk(); }
    if (torZu()) { return zeigeTor(); }
    if (A.schritt < 0) {
      return [el("div", { "class": "splash" }, [anfangBild(), el("h1", { "class": "splash-marke", text: "TARAMAX" }), el("p", { "class": "splash-satz", text: "Vom ersten Gedanken bis zur Abgabe." }),
          el("p", { "class": "leise", text: "Für Hausarbeit, Abschlussarbeit und eigene Forschung." }), rettungKarte()]),
        el("div", { "class": "anf-unten" }, [el("button", { type: "button", "class": "haupt breit", id: "a-los", text: "Los geht’s", klick: function () { A.schritt = 0; zeichne(); fokus("a-h"); } }),
          el("button", { type: "button", "class": "nur-text", id: "a-laden", text: "Ich habe schon eine Sicherung", klick: function () { A.laden = true; zeichne(); fokus("a-h"); } }),
          INSTALL && !alsApp() ? el("button", { type: "button", "class": "nur-text", id: "a-installieren", text: "Als App installieren", klick: installiere }) : null])];
    }
    var s = anfangSchritte(), name = s[A.schritt], gesamt = s.length, innen = [], frei = true, knopfText = "Weiter";
    function kopfzeile(t) { innen.push(el("h1", { id: "a-h", tabindex: "-1", text: t })); }
    function wahl(liste, feldName, raster, was) {
      var g = el("div", { "class": raster ? "raster2" : "optionen", role: "radiogroup", "aria-label": was });
      liste.forEach(function (o) {
        var an = d[feldName] === o[0];
        g.appendChild(el("button", { type: "button", "class": "option", id: "a-o-" + o[0], role: "radio", "aria-checked": an ? "true" : "false",
          klick: function () { anfangMerken(); d[feldName] = o[0]; A.fehler = ""; zeichne(true); } }, [
          el("span", { "class": "punkt" }, [an ? zeichen("haken", 16) : null]),
          el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: o[1] }), o[2] ? el("span", { "class": "leise klein-text block", text: o[2] }) : null])]));
      });
      innen.push(g); frei = !!d[feldName];
    }
    if (name === "name") {
      kopfzeile("Wie soll ich dich nennen?");
      innen.push(el("p", { "class": "leise", text: "Ein Vorname genügt. Du kannst auch einen frei gewählten Namen nehmen." }));
      innen.push(feld("a-name", "Dein Name", "", { wert: d.name, autocomplete: "given-name", autocapitalize: "words", enterkeyhint: "next" }));
    } else if (name === "wofuer") {
      kopfzeile("Wofür möchtest du TARAMAX nutzen?"); wahl(WOFUER, "wofuer", false, "Wofür");
    } else if (name === "hochschule") {
      kopfzeile("Wo studierst du?");
      innen.push(el("p", { "class": "leise", text: "Jede Hochschule hat eigene Regeln für Arbeiten. Ich suche sie dir heraus. Weißt du es noch nicht? Dann lass das Feld leer." }));
      innen.push(feld("a-hochschule", "Hochschule", "(Universität, Fachhochschule, Akademie …)", { wert: d.hochschule, enterkeyhint: "next", list: "liste-hs", autocomplete: "off", placeholder: "weltweit, z. B. Hildesheim oder Oxford" }));
      innen.push(el("details", { "class": "karte" }, [el("summary", {}, [el("strong", { text: "Kennst du dein Institut?" })]), el("p", { "class": "klein-text", text: "Ein Institut ist die Abteilung für dein Fach, zum Beispiel „Institut für Biologie“. Ein Lehrstuhl ist das Team rund um eine Professorin oder einen Professor. Beides steht auf der Webseite deiner Hochschule. Du brauchst es nicht, meine Suche wird damit nur genauer." }),
        feld("a-institut", "Institut oder Lehrstuhl", "(freiwillig)", { wert: d.institut, enterkeyhint: "next", autocomplete: "off" })])); innen.push(listen());
      innen.push(knopf("Keine Uni. Ich will einfach so forschen", function () { anfangMerken(); d.hochschule = d.fach = d.genau = d.institut = ""; d.wofuer = "forschung"; A.schritt = anfangSchritte().indexOf("frage"); anfangHalten(); zeichne(); fokus("a-h"); }, "nur-text"));
    } else if (name === "fach") {
      kopfzeile("Was studierst du?");
      innen.push(el("p", { "class": "leise", text: "Zum Beispiel Biologie, Physik oder Lehramt. Noch nicht entschieden? Dann lass es leer." }));
      innen.push(feld("a-fach", "Dein Fach", "(auch Studiengang genannt)", { wert: d.fach, enterkeyhint: "next", list: "liste-fach", autocomplete: "off" }));
      innen.push(feld("a-genau", "Magst du es genauer beschreiben?", "(freiwillig, in deinen Worten)", { type: "textarea", rows: "3", wert: d.genau, placeholder: "z. B. Grundschule, mit Deutsch und Sachunterricht" })); innen.push(listen());
    } else if (name === "stand") {
      if (!d.abschluss && /lehramt/i.test(d.fach || "")) { d.abschluss = "Lehramt"; }
      kopfzeile("Welchen Abschluss machst du?"); innen.push(el("p", { "class": "leise", text: "Je nach Abschluss gelten andere Regeln und Längen. Unsicher? Nimm „Etwas anderes“." }));
      wahl(HWG.ABSCHLUSS, "abschluss", true, "Abschluss"); frei = true; innen.push(feld("a-semester", "Semester", "(freiwillig. Ein Semester ist ein halbes Jahr, am Anfang also 1)", { wert: d.semester, inputmode: "numeric", maxlength: "3" }));
    } else if (name === "vorhaben") {
      kopfzeile("Was steht bei dir an?"); innen.push(el("p", { "class": "leise", text: "Damit startet dein erstes Projekt." })); wahl(HWG.VORHABEN, "vorhaben", true, "Vorhaben");
    } else if (name === "frage") {
      var kl = d.vorhaben === "klausur"; kopfzeile(kl ? "Worum geht es in der Prüfung?" : "Hast du schon ein Thema?");
      innen.push(el("p", { "class": "leise", text: kl ? "Ein paar Stichworte reichen." : "Eine fertige Forschungsfrage, eine grobe Idee oder noch gar nichts. Alles ist gut." }));
      innen.push(feld("a-frage", kl ? "Themen" : "Thema oder Forschungsfrage", "", { type: "textarea", rows: "3", wert: d.frage, placeholder: kl ? "z. B. Entwicklungspsychologie, Bindung, Piaget" : "z. B. Warum haben so viele Kitas zu wenig Personal?" }));
      if (!kl) { innen.push(feld("a-meinung", "Was denkst du selbst darüber?", "(ein Satz genügt)", { type: "textarea", rows: "2", wert: d.meinung })); }
      innen.push(feld("a-frist", kl ? "Wann ist die Prüfung?" : "Abgabe", "(falls du es schon weißt)", { type: "date", wert: d.frist }));
      if (d.wofuer === "studium" && !kl) { innen.push(feld("a-regeln", "Was hat deine Lehrperson schon gesagt?", "(Umfang, Form, Wünsche)", { type: "textarea", rows: "2", wert: d.regeln })); }
    } else if (name === "karten") {
      var kn = d.karten.length, kk = HWG.KARTEN[kn]; kopfzeile("Wie tickst du?");
      if (kk) { var wie = function (x) { return function () { d.karten = d.karten.slice(0, kn) + x; anfangHalten(); zeichne(true); }; }, ka = el("div", { "class": "karte fk kompass-karte", id: "k-karte" }, [el("p", { "class": "leise klein-text", text: (kn + 1) + " von " + HWG.KARTEN.length }), el("h2", { text: kk.t })]); wischbar(ka, wie("j"), wie("n"));
        innen.push(ka, el("div", { "class": "kompass-knoepfe" }, [knopf("Nein", wie("n"), "stop"), knopf("Egal", wie("-"), "leicht"), knopf("Ja", wie("j"), "haupt")]), el("p", { "class": "leise klein-text mitte", text: "Oder wischen: rechts Ja, links Nein." })); knopfText = "Überspringen"; }
      else { innen.push(el("p", { text: "Danke. Ich passe mich gleich daran an und lerne ab jetzt weiter mit." })); innen.push(knopf("Noch einmal", function () { d.karten = ""; zeichne(true); }, "nur-text")); }
    } else if (name === "mitbringen") {
      var st = LR.daten().start, wahlD = el("input", { type: "file", id: "a-dateien", multiple: "multiple", accept: ".pdf,.docx,.pptx,.txt,.md,application/pdf,text/plain,image/*", hidden: "hidden" }); wahlD.addEventListener("change", function () { mitbringen(Array.prototype.slice.call(wahlD.files)); wahlD.value = ""; });
      kopfzeile("Was hast du schon?"); innen.push(el("p", { "class": "leise", text: "Gib mir alles, was du hast: fertige Hausarbeiten, Skripte, den Leitfaden, die Prüfungsordnung. Ich lese es hier auf dem Handy und schicke es nirgendwohin." }));
      innen.push(wahlD, knopf(A.liest ? "Liest …" : st.length ? "Noch mehr dazu" : "Dateien wählen", function () { wahlD.click(); }, st.length ? "klein" : "haupt", !!A.liest), el("p", { "class": "klein-text", id: "a-liest", role: "status", text: A.liest || "" }));
      st.forEach(function (x, i) { innen.push(el("div", { "class": "karte" }, [el("strong", { "class": "block", text: x.name }), auswahl("a-art" + i, "Das ist", HWG.ARTEN, x.art, function (v) { x.art = v; LR.sichern(); }), knopf("Weg", function () { st.splice(i, 1); LR.sichern(); zeichne(true); }, "leicht")])); });
      if (A.pech && A.pech.length) { innen.push(el("p", { "class": "warn-text klein-text", text: A.pech.join(" ") })); } if (!st.length) { knopfText = "Ich habe noch nichts"; } if (A.liest) { frei = false; }
    } else if (name === "bedarf") {
      kopfzeile("Wobei soll ich dir zuerst helfen?"); wahl([["lernen", "Für Prüfungen lernen", "Karteikarten, Zusammenfassungen, Abfragen"], ["schreiben", "Eine Arbeit schreiben", "Idee, Quellen, Gliederung, Text"], ["beides", "Beides", ""], ["umsehen", "Ich schaue mich erst um", ""]], "bedarf", false, "Bedarf");
    } else if (name === "farbe") {
      kopfzeile("Welche Farbe magst du?"); innen.push(el("div", { "class": "farben", role: "radiogroup", "aria-label": "Farbe" }, FARBEN.map(function (f) { var an = (d.farbe || WM.farbe || FARBEN[0][0]) === f[0], b = el("button", { type: "button", "class": "farbe", role: "radio", "aria-checked": an ? "true" : "false", "aria-label": f[1], klick: function () { d.farbe = f[0]; farbeSetzen(f[0]); zeichne(true); } }, [an ? zeichen("haken", 24) : null]); b.style.background = f[0]; return b; }))); innen.push(el("p", { "class": "leise", text: "Alles andere passt sich an, während du mich benutzt." }));
    } else if (name === "vertraut") {
      kopfzeile("Wie vertraut bist du mit wissenschaftlichem Arbeiten?"); wahl(VERTRAUT, "vertraut", false, "Vertrautheit");
    } else if (name === "typ") {
      kopfzeile("Arbeitest du gerade an etwas Bestimmtem?");
      innen.push(el("p", { "class": "leise", text: "Weitere Projekte kannst du später jederzeit anlegen." }));
      wahl(ARBEITEN, "typ", true, "Art der Arbeit");
    } else if (name === "projekt") {
      var kunst = d.typ === "werkreflexion", art = ARBEITEN.filter(function (a) { return a[0] === d.typ; })[0];
      kopfzeile("Worum geht es?");
      innen.push(el("p", { "class": "leise", text: (art ? art[1] + ": " : "") + "Ein Arbeitstitel genügt. Alles lässt sich später ändern." }));
      innen.push(feld("a-titel", "Arbeitstitel", "", { wert: d.titel, enterkeyhint: "next" }));
      innen.push(feld("a-thema", kunst ? "Werk" : "Thema", kunst ? "(um welche Arbeit von dir geht es?)" : "(falls schon klar)", { wert: d.thema, enterkeyhint: "next" }));
      innen.push(feld("a-frist", "Abgabe", "(falls es eine Frist gibt)", { type: "date", wert: d.frist }));
    } else {
      kopfzeile("Fertig, " + rufname(d.name) + ".");
      if (d.wofuer === "verstehen") {
        innen.push(el("p", { text: "Schreib mir einfach, was du wissen willst – so wie einer Freundin oder einem Freund. Ich erkläre alles von Anfang an." }));
      } else {
        innen.push(el("p", { text: "Jetzt forsche ich einmal gründlich für dich. Danach ist alles auf dich eingestellt." }));
        innen.push(el("ul", { id: "a-plan" }, [d.hochschule ? "Vorgaben, Prüfungsordnung und Bewertung an deiner Hochschule" : null, d.frage ? "Echte Quellen zu deinem Thema" : d.fach ? "Gute Einstiege in dein Fach" : null, LR.daten().start.length ? "Deine " + (LR.daten().start.length === 1 ? "Unterlage" : LR.daten().start.length + " Unterlagen") : null, d.frist ? "Ein Fahrplan bis zum " + HW.de(d.frist) : null].filter(Boolean).map(function (x) { return el("li", { text: x }); })));
        if (!PK.gehirnDa() && !ARTEFAKT) { innen.push(el("p", { "class": "leise klein-text", text: "Nebenbei lade ich mein Offline-Gehirn, einmal 120 MB, am besten im WLAN. Danach helfe ich dir auch ohne Internet." })); }
        innen.push(el("p", { "class": "leise klein-text", text: "Dafür gehen " + (d.wofuer === "studium" ? "Hochschule, Fach, deine Beschreibung dazu, Abschluss und " : "") + "Suchwörter an Suchdienste. Dein Name und deine Unterlagen nicht." }));
      }
      if (!ARTEFAKT && !HWK.einstellungen().frei) {
        innen.push(el("p", { "class": "leise", text: "Ich nutze alles, was kostenlos da ist: mein eigenes Wissen, freie Suchmaschinen und kostenlose KIs im Internet. An die KIs gehen dein Thema und deine Fragen, nie dein Name. Schreib nichts Geheimes hinein. Ausschalten kannst du das in den Einstellungen." }));
        knopfText = "Los"; A.mitKi = true;
      } else {
        innen.push(el("p", { "class": "leise", text: "Ich sage dir immer ehrlich, wenn ich etwas nicht sicher weiß." }));
        knopfText = "Los"; A.mitKi = false;
      }
    }
    if (A.fehler) { innen.push(el("p", { id: "a-fehler", role: "alert", "class": "fehler-text", text: A.fehler })); }
    var inhalt = el("div", { "class": "anf-inhalt" }, innen), balken = el("div");
    balken.style.width = Math.round((A.schritt + 1) / gesamt * 100) + "%";
    inhalt.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && e.target && e.target.tagName === "INPUT") { e.preventDefault(); anfangWeiter(); } });
    return [el("div", { "class": "anf-kopf" }, [
        el("button", { type: "button", "class": "rund", id: "a-zurueck", "aria-label": "Zurück", title: "Zurück", klick: anfangZurueck }, [zeichen("zurueck")]),
        el("div", { "class": "fortschritt", role: "progressbar", "aria-label": "Schritt " + (A.schritt + 1) + " von " + gesamt, "aria-valuemin": "0", "aria-valuemax": String(gesamt), "aria-valuenow": String(A.schritt + 1) }, [balken]),
        el("span", { "class": "rund leer" })]),
      inhalt,
      el("div", { "class": "anf-unten" }, [el("button", { type: "button", "class": "haupt breit", id: "a-weiter", text: knopfText, klick: anfangWeiter, disabled: frei ? null : "disabled" })])];
  }

  // ============================================================ Start: fast leer – eine Frage, ein Feld, und nur was eingebaut wurde
  /* Eine Arbeit als ruhige Zeile: antippen oeffnet, „…“ (oder lange druecken / nach links wischen) zeigt Umbenennen, Abgabe, Fertig, Loeschen. */
  function projektZeile(x) {
    var tage = null, unter = HW.typName(x.typ).split(" / ")[0];
    if (x.status === "fertig") { unter += " · fertig"; }
    else if (x.frist) { tage = Math.round((Date.UTC(+x.frist.slice(0, 4), +x.frist.slice(5, 7) - 1, +x.frist.slice(8, 10)) - Date.UTC(+heute().slice(0, 4), +heute().slice(5, 7) - 1, +heute().slice(8, 10))) / 86400000);
      unter += tage > 1 ? " · Abgabe in " + tage + " Tagen" : tage === 1 ? " · Abgabe morgen" : tage === 0 ? " · Abgabe heute" : " · Abgabe vorbei"; }
    var a = el("a", { "class": "zeile-link", href: "#projekt" }, [el("span", { "class": "zeile-titel", text: x.titel }), el("span", { "class": "zeile-unter", text: unter })]);
    a.addEventListener("click", function (e) { aktiv = x.nr; var w = UR.passend(x); if (w && x.status !== "fertig") { e.preventDefault(); UR.oeffne(w.id); if (seite() === "werkstatt") { zeichne(); } else { location.hash = "#werkstatt"; } } });          // eine Arbeit = ein Ort: gleich in die Werkstatt
    var mehr = el("button", { type: "button", "class": "zeile-mehr", "aria-label": "Mehr zu „" + x.titel + "“", klick: function () { projektMenue(x); } }, [zeichen("mehr", 22)]);
    var z = el("div", { "class": "liste-zeile" }, [a, mehr]), t0 = null, lang = null;
    z.addEventListener("touchstart", function (e) { var t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; lang = setTimeout(function () { lang = null; t0 = null; projektMenue(x); }, 550); }, { passive: true });
    z.addEventListener("touchmove", function (e) { if (!t0) { return; } var t = e.touches[0]; if (Math.abs(t.clientX - t0.x) > 10 || Math.abs(t.clientY - t0.y) > 10) { clearTimeout(lang); } if (t0.x - t.clientX > 70 && Math.abs(t.clientY - t0.y) < 30) { t0 = null; projektMenue(x); } }, { passive: true });
    z.addEventListener("touchend", function () { clearTimeout(lang); t0 = null; });
    z.addEventListener("contextmenu", function (e) { e.preventDefault(); clearTimeout(lang); projektMenue(x); });
    return z;
  }
  /* Ein Blatt von unten: Titel, ein paar grosse Knoepfe, Abbrechen. Optional ein Eingabefeld. */
  function blatt(titel, knoepfe, feldInfo) {
    schliesseBlatt();
    var huelle = el("div", { "class": "blatt-huelle", id: "blatt", role: "dialog", "aria-modal": "true", "aria-label": titel }), inp = null;
    var inhalt = [el("div", { "class": "blatt-griff" }), el("strong", { "class": "blatt-titel", text: titel })];
    if (feldInfo) {
      inp = el("input", { type: feldInfo.typ || "text", id: "blatt-feld", "aria-label": feldInfo.label || titel }); inp.value = feldInfo.wert || "";
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); if (knoepfe[0]) { knoepfe[0].tun(inp.value); schliesseBlatt(); } } });
      inhalt.push(inp);
    }
    knoepfe.forEach(function (k) { var los = function () { var v = inp ? inp.value : ""; schliesseBlatt(); k.tun(v); }, kl = "blatt-knopf" + (k.rot ? " rot" : "") + (k.haupt ? " haupt" : "") + (k.klasse ? " " + k.klasse : "");
      inhalt.push(k.b ? el("button", { type: "button", "class": kl + " mit-bild", klick: los }, [zeichen(k.b, 24), el("span", { "class": "wachse" }, [el("span", { "class": "block", text: k.titel }), k.satz ? el("span", { "class": "block b-satz", text: k.satz }) : null])]) : el("button", { type: "button", "class": kl, text: k.titel, klick: los })); });
    inhalt.push(el("button", { type: "button", "class": "blatt-knopf leise-knopf", text: "Abbrechen", klick: schliesseBlatt }));
    var b = el("div", { "class": "blatt" }, inhalt);
    huelle.appendChild(b);
    huelle.addEventListener("click", function (e) { if (e.target === huelle) { schliesseBlatt(); } });
    document.body.appendChild(huelle); WG.horche("blatt", schliesseBlatt);
    if (inp) { setTimeout(function () { inp.focus(); try { inp.select(); } catch (e) {} }, 60); }
  }
  function schliesseBlatt() { WG.horche("blatt", null); var h = document.getElementById("blatt"); if (h && h.parentNode) { h.parentNode.removeChild(h); } }
  var RUECK = null;
  function hinweis(text, rueck) {
    var alt = document.getElementById("toast"); if (alt && alt.parentNode) { alt.parentNode.removeChild(alt); }
    var t = el("div", { "class": "toast", id: "toast", role: "status" }, [el("span", { text: text }), rueck ? el("button", { type: "button", text: "Rückgängig", klick: function () { rueck(); if (t.parentNode) { t.parentNode.removeChild(t); } } }) : null]);
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 7000);
  }
  function projektMenue(x) {
    var k = [{ titel: "Umbenennen", tun: function () { umbenennen(x); } }, { titel: x.frist ? "Abgabe ändern" : "Abgabe eintragen", tun: function () { abgabeAendern(x); } }];
    if (x.status !== "fertig") { k.push({ titel: "Als fertig markieren", tun: function () { fertigMachen(x); } }); }
    else { k.push({ titel: "Wieder aufnehmen", tun: function () { x.status = "laufend"; x.beendet = ""; sichern(); zeichne(); hinweis("„" + x.titel + "“ läuft wieder."); } }); }
    k.push({ titel: "Löschen", rot: true, tun: function () { loescheProjekt(x); } });
    blatt(x.titel, k);
  }
  function umbenennen(x) {
    blatt("Neuer Name", [{ titel: "Speichern", haupt: true, tun: function (v) { v = trim(v); if (!v || v === x.titel) { return; } var alt = x.titel; x.titel = v; sichern(); zeichne(); hinweis("Umbenannt in „" + v + "“.", function () { x.titel = alt; sichern(); zeichne(); }); } }],
      { wert: x.titel, label: "Name der Arbeit" });
  }
  function abgabeAendern(x) {
    blatt("Abgabe", [{ titel: "Speichern", haupt: true, tun: function (v) { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { return; } var alt = x.frist; x.frist = v; HWV.entscheide(Z, "zeitplan", true); sichern(); zeichne(); hinweis("Abgabe: " + HW.de(v) + ".", function () { x.frist = alt; sichern(); zeichne(); }); } },
      { titel: "Keine Abgabe", tun: function () { var alt = x.frist; x.frist = ""; sichern(); zeichne(); hinweis("Abgabe entfernt.", function () { x.frist = alt; sichern(); zeichne(); }); } }],
      { typ: "date", wert: x.frist || "", label: "Datum der Abgabe" });
  }
  function fertigMachen(x) {
    blatt("Fertig! Was ist deine wichtigste Erkenntnis? (darf leer bleiben)", [{ titel: "Als fertig markieren", haupt: true, tun: function (v) {
      var alt = { status: x.status, beendet: x.beendet, kern: x.kernaussage };
      x.status = "fertig"; x.beendet = heute(); x.kernaussage = trim(v); x.naechster_schritt = ""; if (aktiv === x.nr) { aktiv = null; } sichern(); zeichne();
      hinweis("„" + x.titel + "“ ist fertig. Glückwunsch!", function () { x.status = alt.status; x.beendet = alt.beendet; x.kernaussage = alt.kern; sichern(); zeichne(); }); } }],
      { label: "Wichtigste Erkenntnis" });
  }
  function loescheProjekt(x) {
    var i = Z.projekte.indexOf(x); if (i === -1) { return; }
    Z.projekte.splice(i, 1); if (aktiv === x.nr) { aktiv = null; }
    if (F.kern && F.kern.erwartet === "baustein") { F.kern = null; }
    sichern(); if (seite() === "projekt") { location.hash = "#projekte"; } zeichne();
    hinweis("„" + x.titel + "“ gelöscht.", function () { Z.projekte.splice(Math.min(i, Z.projekte.length), 0, x); sichern(); zeichne(); });
  }
  function projektReihe(x) {
    var n = HW.offene(x).length;
    var a = el("a", { "class": "karte reihe", href: "#projekt" }, [bild("projekte", true),
      el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: x.titel }),
        el("span", { "class": "leise klein-text block", text: HW.typName(x.typ).split(" / ")[0] + (x.status === "fertig" ? " · fertig seit " + HW.de(x.beendet) : (x.frist ? " · Frist " + HW.de(x.frist) : "")) }),
        x.status === "fertig" ? null : (n ? pille(n + (n === 1 ? " offene Frage an dich" : " offene Fragen an dich"), "warn") : pille("keine offenen Fragen", "gut"))]),
      zeichen("weiter")]);
    a.addEventListener("click", function () { aktiv = x.nr; });
    return a;
  }
  /* Die Lage, nach der sich die Vorschlaege richten. */
  function kartenLage() { return { kiDa: HWK.kandidaten().length > 0, projekt: laufendesProjekt(), ohneSpeicher: SPEICHER === OHNE_SPEICHER }; }
  function kartenJetzt() { return HWV.karten(Z, kartenLage()).filter(function (k) { return KA.aus.indexOf(k.art + ":" + k.id) === -1; }); }
  function entschieden(z) { var n = 0, k; for (k in (z.funktionen || {})) { n++; } return n; }
  /* Setzt, was die Seite eines Bausteins braucht, und nennt ihr Ziel. */
  function oeffne(id) {
    var b = HWV.finde(id), pr = laufendesProjekt();
    if (id === "brainstorm") { starteBrainstorm(); return "fragen"; }
    if (b.reiter) {
      WZ.reiter = b.reiter;
      if (id === "zeitplan" && pr && pr.frist && !WZ.frist) { WZ.frist = pr.frist; WZ.plan = true; }
      if (id === "gliederung" && pr && !WZ.typ) { WZ.typ = pr.typ; }
    }
    return b.ziel;
  }
  function bausteinZiel(b) { return "#" + (b.ziel === "brainstorm" ? "fragen" : b.ziel); }
  function bausteinKlick(a, id) { a.addEventListener("click", function (e) { var zs = HWV.finde(id).ziel; if (SEITEN[zs] && zs !== "werkzeuge") { ortSetz(zs, {}); } if (oeffne(id) === seite()) { e.preventDefault(); zeichne(); } }); return a; }
  function bausteinKachel(b) { return bausteinKlick(el("a", { "class": "kachel", href: bausteinZiel(b), id: "bk-" + b.id }, [bild(b.bild), el("span", { text: b.name })]), b.id); }
  function bausteinLink(id, text) { return bausteinKlick(el("a", { "class": "app-link", href: bausteinZiel(HWV.finde(id)), text: text }), id); }
  /* Wischen wie bei einem Kartenstapel: nach rechts Ja, nach links Nein. Die Knoepfe tun dasselbe. */
  function wischbar(karte, ja, nein) {
    var x0 = null, y0 = 0, dx = 0, zieht = false;
    karte.addEventListener("touchstart", function (e) { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; zieht = false; }, false);
    karte.addEventListener("touchmove", function (e) {
      if (x0 === null) { return; }
      dx = e.touches[0].clientX - x0;
      if (!zieht && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(e.touches[0].clientY - y0) * 1.5) { zieht = true; karte.className += " zieht"; }
      if (zieht) { karte.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 28) + "deg)"; karte.setAttribute("data-richtung", dx > 70 ? "ja" : (dx < -70 ? "nein" : "")); }
    }, false);
    function ende(gilt) {
      if (x0 === null) { return; }
      var weit = zieht && gilt ? dx : 0; x0 = null; zieht = false;
      karte.className = karte.className.replace(" zieht", ""); karte.style.transform = ""; karte.removeAttribute("data-richtung");
      if (weit > 90) { ja(); } else if (weit < -90) { nein(); }
    }
    karte.addEventListener("touchend", function () { ende(true); }, false);
    karte.addEventListener("touchcancel", function () { ende(false); }, false);
  }
  /* Eine Karte, eine Frage. Vorschlaege und Grundfragen: Ja oder Nein, in der Mitte das Feld fuer alles andere. Fragen zum Projekt: gleich mit Feld. */
  function frageKarte(k, weitere) {
    var schluessel = k.art + ":" + k.id, offen = k.art === "luecke", angabe = k.art === "angabe", teile = [], karte;
    var NOTIERT = "Ändern kannst du das jederzeit im Profil.";
    function weg() { KA.anders = false; KA.text = ""; zeichne(); }
    function ja() {
      if (k.art === "baustein") { HWV.entscheide(Z, k.id, true); KA.neu = { titel: "Eingebaut: " + k.name, text: "", id: k.id }; }
      else { HWV.zitierweise(Z, true); Q.profil = null; KA.neu = { titel: "Notiert: Fußnoten", text: NOTIERT, id: "" }; }
      sichern();
      if (k.art === "baustein" && k.id === "projekte" && !Z.projekte.length) { KA.anders = false; KA.text = ""; location.hash = "#neu"; return; }      // „Dann lege ich ein Projekt an“: gleich zum Anlegen
      weg();
    }
    function nein() {
      if (k.art === "baustein") { HWV.entscheide(Z, k.id, false); KA.neu = null; }
      else { HWV.zitierweise(Z, false); Q.profil = null; KA.neu = { titel: "Notiert: Belege in Klammern", text: NOTIERT, id: "" }; }
      sichern(); weg();
    }
    teile.push(el("span", { "class": "fk-marke", text: k.art === "baustein" ? "Vorschlag" : (offen || angabe ? "Frage zu „" + k.titel + "“" : "Kurze Frage") }));
    teile.push(el("p", { "class": "fk-frage", id: "fk-frage", text: k.frage }));
    if (k.hinweis) { teile.push(el("p", { "class": "leise klein-text", text: k.hinweis })); }
    if (angabe) {
      teile.push(feld("fk-angabe", "Datum", "", { type: k.eingabe, wert: KA.text, merke: function (v) { KA.text = v; } }));
      if (KA.fehler) { teile.push(el("p", { "class": "fehler-text", role: "alert", text: KA.fehler })); }
      teile.push(el("div", { "class": "zeile" }, [
        knopf("Speichern", function () {
          var v = wert("fk-angabe"), d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : HWN.datumAus(v, heute());
          if (!d) { KA.fehler = "Bitte gib ein Datum ein, zum Beispiel 15.02.2027."; zeichne(true); fokus("fk-angabe"); return; }
          HWV.angabe(Z, k, d); KA.fehler = ""; KA.neu = { titel: "Notiert: Abgabe am " + HW.de(d), text: "", id: "" }; sichern(); weg();
        }, "haupt"),
        knopf("Es gibt keine Frist", function () { HWV.angabe(Z, k, ""); KA.fehler = ""; KA.neu = null; sichern(); weg(); }, "klein"),
        knopf("Später", function () { KA.aus.push(schluessel); KA.fehler = ""; KA.neu = null; weg(); }, "klein")]));
    } else if (offen) {
      var pr = HW.projekt(Z, k.projekt);
      teile.push(feld("fk-text", "Deine Antwort", "(in deinen Worten – sie wird wörtlich festgehalten)", { type: "textarea", wert: KA.text, merke: function (v) { KA.text = v; } }));
      teile.push(el("div", { "class": "zeile" }, [
        knopf("Antworten", function () {
          var text = wert("fk-text"); if (!text) { fokus("fk-text"); return; }
          Z.gedanken.push({ datum: heute(), thema: k.name, text: text, projekt: pr.nr, baustein: k.id }); pr.bausteine[k.id] = "erledigt";
          KA.neu = { titel: "Notiert in „" + pr.titel + "“", text: "", id: "" }; sichern(); weg();
        }, "haupt"),
        knopf("Trifft nicht zu", function () { pr.bausteine[k.id] = "entfaellt"; KA.neu = null; sichern(); weg(); }, "klein"),
        knopf("Später", function () { KA.aus.push(schluessel); KA.neu = null; weg(); }, "klein")]));
    } else if (KA.anders) {
      teile.push(feld("fk-text", "Deine Antwort", "(schreib, was du stattdessen brauchst)", { type: "textarea", wert: KA.text, merke: function (v) { KA.text = v; } }));
      teile.push(el("div", { "class": "zeile" }, [
        knopf("Senden", function () {
          var text = wert("fk-text"); if (!text) { fokus("fk-text"); return; }
          KA.aus.push(schluessel); KA.anders = false; KA.text = ""; KA.neu = null;
          oeffneChat();
          setTimeout(function () { sende((k.art === "baustein" ? "Zu deinem Vorschlag „" + k.name + "“: " : "Zu deiner Frage „" + k.frage + "“: ") + text); }, 0);
        }, "haupt"),
        knopf("Abbrechen", function () { KA.anders = false; KA.text = ""; zeichne(); }, "klein")]));
    } else {
      teile.push(el("div", { "class": "jn" }, [
        el("button", { type: "button", "class": "nein", id: "fk-nein", text: "Nein", klick: nein }),
        el("button", { type: "button", "class": "mitte", id: "fk-anders", "aria-label": "Eigene Antwort schreiben", title: "Eigene Antwort schreiben", klick: function () { KA.anders = true; zeichne(true); fokus("fk-text"); } }, [zeichen("stift")]),
        el("button", { type: "button", "class": "ja", id: "fk-ja", text: "Ja", klick: ja })]));
    }
    karte = el("div", { "class": "fk" + (weitere > 0 ? " stapel" : ""), id: "fragekarte", "data-art": k.art, "data-id": k.id }, teile);
    if (!offen && !angabe && !KA.anders) { wischbar(karte, ja, nein); }
    return karte;
  }
  /* Was es schon gibt. Daraus folgt, was zu sehen ist. Leere Regale bleiben unsichtbar. */
  function istSchule() { return !!Z && HWV.bereit(Z).funktionen["frage:wofuer"] === "schule"; }
  function arbeitFuer(pr) {
    var a = UR.passend(pr); if (a) { return a; }
    a = HWA.neu({ idee: pr.thema || pr.titel, typ: HWA.TYPEN.some(function (t) { return t[0] === pr.typ; }) ? pr.typ : pr.typ === "schule" ? "referat" : "hausarbeit", frist: pr.frist || "" }, Date.now() + LR.daten().arbeiten.length);
    LR.daten().arbeiten.unshift(a); LR.sichern(); return a;
  }
  var ALT_GEHOLT = false;
  function alteArbeiten() { if (ALT_GEHOLT || !LR.geladen()) { return; } ALT_GEHOLT = true; Z.projekte.filter(function (x) { return x.status !== "fertig"; }).reverse().forEach(arbeitFuer); }
  function stufenLage() {
    alteArbeiten();
    var D = LR.daten(), a = D.arbeiten.map(function (x) { var st = HWA.schritt(x); return { id: x.id, art: HWA.typName(x), titel: x.titel || x.frage || x.idee, schritt: st[0] === "fertig" ? "" : "Als Nächstes: " + st[1], fertig: st[0] === "fertig" }; });
    return { arbeiten: a, eigen: ((Z.ansicht || {}).start || []).filter(function (n) { return !!toolNamens(n); }), gespraech: F.verlauf.length > 1, lauf: (function () { var xl = D.arbeiten.filter(function (y) { return y.lauf && y.lauf.offen && y.kapitel && y.kapitel.length; })[0], st = xl && HWBAU.standVon(xl); return xl && st.fertig < st.alle && !(AB && AB.laeuft && AB.laeuft()) ? { id: xl.id, titel: xl.titel || xl.idee, fertig: st.fertig, alle: st.alle } : null; })(), karten: D.karten.length, dran: LR.faellig(), unterlagen: D.docs.length, studium: !!(Z.profil.hochschule || Z.profil.studiengang), schule: istSchule(),
      regale: { schreibtisch: D.texte.length, gedanken: (Z.gedanken || []).length, werkzeug: D.werkzeuge.length, knoepfe: D.knoepfe.length, uni: 1, sauber: D.belege.length, zeitplan: D.arbeiten.some(function (x) { return x.frist; }) ? 1 : 0 } };
  }
  function arbeitAuf(id, schritt) { F.offen = false; WG.geh("werkstatt", schritt ? { id: id, s: schritt } : { id: id }); }
  function startTipp(k) {
    if (k.id === "weiter") { arbeitAuf(k.nr); return; }
    if (k.id === "lauf") { var xl = LR.daten().arbeiten.filter(function (y) { return y.id === k.nr; })[0]; if (xl) { var al = zeigeAblauf("arbeit", xl.idee, "Ich schreibe dort weiter, wo ich aufgehört habe. Was fertig ist, bleibt."); al.arbeitId = xl.id; al.typ = xl.typ; if (xl.lauf && xl.lauf.tiefe) { al.tiefe = xl.lauf.tiefe; } zeichneChat(); } return; }
    if (k.id === "arbeiten") { WG.geh("werkstatt", { id: "" }); return; }
    if (k.id === "lernen") { WG.geh("lernen"); return; }
    if (k.id === "t-schreiben") { oeffneChat("Ich möchte einen Text schreiben"); return; }
    if (k.id === "t-research") { zeigeAblauf("recherche", trim(F.entwurf || ""), "Worüber soll ich gründlich suchen? Schreib dein Thema in das Feld."); return; }
    if (k.id === "t-tools") { WG.geh("tools"); return; }
    if (/^e-/.test(k.id)) { var tn = toolNamens(k.titel); if (tn) { toolLos(tn); } return; }
    oeffneChat();
  }
  // ============================================================ Alle Funktionen mit Erklärung, und das Fragezeichen oben auf jeder Seite
  function toolNamens(n) { var f = null, k = trim(n).toLowerCase(); HWHILFE.TOOLS.forEach(function (g) { g[1].forEach(function (x) { if (x[0].toLowerCase() === k) { f = x; } }); }); return f; }
  function toolLos(x) {
    if (x[2] === "geh") { WG.geh(x[3]); } else if (x[2] === "sag") {
      var r = HWLENK.lies(x[3]);          // braucht erst einen Text: gleich danach fragen, ohne Umweg
      if (r && r.tun === "text") { F.verlauf.push({ role: "assistant", content: r.bitte, meta: { wissen: true } }); F.warte = { art: "lenk-text", was: r.was }; oeffneChat(); return; }
      oeffneChat(x[3]); }
    else if (x[2] === "blatt") { waehler("blatt").click(); } else if (x[2] === "stoff") { waehler("stoff").click(); }
    else { zeigeAblauf(x[3], "", x[0] + ": " + x[1]); }
  }
  function zeigeTools() {
    var out = [el("p", { "class": "leise", text: "Tipp auf das, was du brauchst." })];
    HWHILFE.TOOLS.forEach(function (g) {
      out.push(el("h3", { "class": "tools-titel", text: g[0] }));
      out.push(el("div", { "class": "tools-liste" }, g[1].map(function (x) { return el("button", { type: "button", "class": "tool", klick: function () { toolLos(x); } }, [zeichen(HWHILFE.bild(x[0]), 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: x[0] }), el("span", { "class": "leise klein-text block", text: x[1] })])]); })));
    });
    return out;
  }
  // ============================================================ Update holen und sagen, was stört (Logik: melden.js)
  var UP = { von: "", stand: "", neu: 0, sucht: false, text: "", bild: null, striche: [], bilder: [], laeuft: "", erg: null, fehler: "" };
  function kuerze(t, n) { t = trim(String(t || "").replace(/\s+/g, " ")); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + " …" : t; }
  function updateSuchen() {
    if (navigator.onLine === false) { UP.stand = "Dafür brauche ich Internet."; zeichne(true); return; }
    UP.sucht = true; UP.stand = "Ich sehe nach …"; zeichne(true);
    fetch((WM.basis || "") + "sw.js?zeit=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) { throw new Error("x"); } return r.text(); }).then(function (t) {
      var v = HWMELD.version(t); UP.neu = v > FASSUNG ? v : 0; UP.stand = !v ? "Das hat gerade nicht geklappt. Versuch es später noch einmal." : UP.neu ? "Es gibt eine neue Version: " + v + ". Du hast " + FASSUNG + "." : "Du hast die neueste Version (" + FASSUNG + ").";
    }, function () { UP.stand = "Das hat gerade nicht geklappt. Bist du online?"; }).then(function () { UP.sucht = false; if (seite() === "update") { zeichne(true); } });
  }
  /* Neue Fassung holen: jede Datei frisch laden, dann neu starten. Was die Person gespeichert hat, bleibt. */
  function updateHolen() {
    UP.sucht = true; UP.stand = "Lädt die neue Version …"; zeichne(true); sichern();
    var b = WM.basis || "", l = ["index.html", "aussehen.css", "sw.js"].concat([].slice.call(document.querySelectorAll("script[src]")).map(function (s) { return s.getAttribute("src"); }).filter(function (s) { return /^teile\//.test(s); })), i = 0;
    function weiter() { if (i >= l.length) { return Promise.resolve(); } var u = b + l[i++]; setzeLive("up-stand", "Lädt die neue Version: " + i + " von " + l.length); return fetch(u, { cache: "reload" }).then(null, function () {}).then(weiter); }
    weiter().then(function () { return navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }).then(null, function () {}) : null; }).then(function () { try { sessionStorage.setItem("workmax.neu", String(UP.neu)); } catch (e) {} location.reload(); });
  }
  function upBild(cv) { UP.bild = cv; UP.striche = []; UP.erg = null; zeichne(true); }
  function upDatei(f) {
    if (!f) { return; } UP.fehler = ""; UP.bilder = [];
    if (/^video\//.test(f.type) || /\.(mp4|mov|webm|m4v)$/i.test(f.name)) {
      UP.laeuft = "Ich hole Bilder aus dem Video …"; zeichne(true);
      var v = document.createElement("video"), u = URL.createObjectURL(f), zt = [], k = 0, ende = false, uhr = setTimeout(function () { fertig("Das Video konnte ich nicht öffnen. Mach lieber ein Bildschirmfoto von der Stelle."); }, 25000);
      v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline", "");
      function fertig(fehler) { if (ende) { return; } ende = true; clearTimeout(uhr); try { URL.revokeObjectURL(u); } catch (e) {} UP.laeuft = ""; if (fehler && !UP.bilder.length) { UP.fehler = fehler; } zeichne(true); }
      function bild() { var m = Math.max(v.videoWidth, v.videoHeight), fk = Math.min(1, 1600 / (m || 1)), c2 = document.createElement("canvas"); c2.width = Math.round(v.videoWidth * fk); c2.height = Math.round(v.videoHeight * fk); if (c2.width > 8) { c2.getContext("2d").drawImage(v, 0, 0, c2.width, c2.height); UP.bilder.push(c2); } k++; if (k >= zt.length) { fertig(); } else { v.currentTime = zt[k]; } }
      v.addEventListener("loadedmetadata", function () { if (!isFinite(v.duration) || v.duration <= 0) { fertig("Das Video konnte ich nicht lesen. Mach lieber ein Bildschirmfoto von der Stelle."); return; } zt = HWMELD.zeiten(v.duration, 6); v.currentTime = zt[0]; });
      v.addEventListener("seeked", bild); v.addEventListener("error", function () { fertig("Dieses Video kann dein Gerät hier nicht öffnen. Mach lieber ein Bildschirmfoto von der Stelle."); });
      v.src = u; try { v.load(); } catch (e) {} return;
    }
    UP.laeuft = "Öffnet das Bild …"; zeichne(true);
    FBDateien.fotoLeinwand(f).then(function (cv) { UP.laeuft = ""; upBild(cv); }, function () { UP.laeuft = ""; UP.fehler = "Das Bild konnte ich nicht öffnen."; zeichne(true); });
  }
  function upGemalt() { var b = UP.bild, c2 = document.createElement("canvas"), x; c2.width = b.width; c2.height = b.height; x = c2.getContext("2d"); x.drawImage(b, 0, 0); upStriche(x, b.width); return c2; }
  function upStriche(x, breite) { x.strokeStyle = "#e5342b"; x.lineWidth = Math.max(4, breite / 110); x.lineCap = "round"; x.lineJoin = "round"; UP.striche.forEach(function (s) { x.beginPath(); s.forEach(function (p, i) { if (i) { x.lineTo(p.x, p.y); } else { x.moveTo(p.x, p.y); } }); if (s.length === 1) { x.lineTo(s[0].x + 0.1, s[0].y); } x.stroke(); }); }
  function upFlaeche() {
    var b = UP.bild, cv = el("canvas", { id: "up-bild", "class": "up-bild", "aria-label": "Dein Bild. Kreise mit dem Finger ein, was du meinst." }), x, akt = null; cv.width = b.width; cv.height = b.height; x = cv.getContext("2d");
    function mal() { x.drawImage(b, 0, 0); upStriche(x, b.width); } mal();
    function ort(e) { var r = cv.getBoundingClientRect(); return { x: Math.round((e.clientX - r.left) * cv.width / r.width), y: Math.round((e.clientY - r.top) * cv.height / r.height) }; }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); akt = [ort(e)]; UP.striche.push(akt); try { cv.setPointerCapture(e.pointerId); } catch (e2) {} mal(); });
    cv.addEventListener("pointermove", function (e) { if (!akt) { return; } e.preventDefault(); akt.push(ort(e)); mal(); });
    function los() { if (akt) { akt = null; setzeLive("up-mal", UP.striche.length ? "Markiert. Du kannst noch mehr einkreisen." : ""); } } cv.addEventListener("pointerup", los); cv.addEventListener("pointercancel", los);
    UP.mal = mal; return cv;
  }
  function upKoennen() { return HWHILFE.TOOLS.map(function (g) { return g[1].map(function (y) { return "- " + y[0] + ": " + y[1]; }).join("\n"); }).join("\n") + "\n- Menü oben links: Meine Projekte, Werkzeuge, Mein Studium\n- Fragezeichen oben rechts: erklärt jede Seite\n- Profil: Name, Fach, Hochschule, Farbe ändern, alles zurücksetzen"; }
  function upSenden() {
    var text = trim(wert("up-text") || UP.text); UP.text = text; UP.fehler = "";
    if (text.length < 8 && !UP.bild) { UP.fehler = "Schreib kurz, was dich stört oder was fehlt."; zeichne(true); fokus("up-text"); return; }
    if (text.length < 8) { text = UP.text = "(nur ein Bild, ohne Text)"; }
    var r = UP.bild ? HWMELD.rahmen(UP.striche, UP.bild.width, UP.bild.height) : null, markiert = "";
    function lesen() {
      if (!UP.bild) { return Promise.resolve(); } UP.laeuft = r ? "Ich lese, was du eingekreist hast …" : "Ich lese dein Bild …"; zeichne(true);
      var c2 = document.createElement("canvas"), q = r || { x: 0, y: 0, w: UP.bild.width, h: UP.bild.height }, f = Math.max(1, Math.min(2.5, 900 / q.w)); c2.width = Math.round(q.w * f); c2.height = Math.round(q.h * f); c2.getContext("2d").drawImage(UP.bild, q.x, q.y, q.w, q.h, 0, 0, c2.width, c2.height);
      return Promise.race([FBDateien.bildText(c2), new Promise(function (ok) { setTimeout(function () { ok(null); }, 45000); })]).then(function (o) { markiert = o && o.text ? HWMELD.glatt(o.text).slice(0, r ? 500 : 300) : ""; }, function () {});
    }
    lesen().then(function () {
      if (!LR.kiDa() || navigator.onLine === false) { return null; } UP.laeuft = "Ich überlege, was du meinst …"; zeichne(true);
      return Promise.race([LR.kiText(HWMELD.auftrag(text, markiert, UP.von, upKoennen()), { rahmen: false }), new Promise(function (ok) { setTimeout(function () { ok(null); }, 60000); })]).then(null, function () { return null; });
    }).then(function (a) {
      var e = HWMELD.lies(a && a.text, text); e.markiert = markiert; e.text = text; e.datum = HW.de(heute()); e.seite = UP.von; e.version = FASSUNG; e.geraet = HWMELD.geraet(navigator.userAgent, window.innerWidth); e.bild = !!UP.bild;
      Z.meldungen = (Z.meldungen || []).concat([{ datum: heute(), text: text.slice(0, 1500), markiert: markiert, verstanden: e.verstanden, art: e.art, seite: UP.von, version: FASSUNG }]).slice(-30); sichern();
      UP.erg = e; UP.laeuft = ""; zeichne(true);
    });
  }
  function upSchicken() {
    var e = UP.erg, t = HWMELD.bericht(e);
    function nurText() { try { navigator.clipboard.writeText(t).then(function () { hinweis("Der Text ist kopiert. Füg ihn in eine Nachricht ein."); }, function () { hinweis("Tipp auf „Text kopieren“."); }); } catch (x) { hinweis("Tipp auf „Text kopieren“."); } }
    if (!UP.bild) { if (navigator.share) { navigator.share({ title: "TARAMAX-Meldung", text: t }).then(null, function () {}); } else { nurText(); } return; }
    upGemalt().toBlob(function (b) {
      var f = null; try { f = new File([b], "TARAMAX-Meldung.jpg", { type: "image/jpeg" }); } catch (x) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "TARAMAX-Meldung", text: t }).then(null, function () {}); return; }
      var a = el("a", { href: URL.createObjectURL(b), download: "TARAMAX-Meldung.jpg" }); document.body.appendChild(a); a.click(); a.parentNode.removeChild(a); nurText(); hinweis("Das Bild ist gespeichert und der Text kopiert. Schick beides in einer Nachricht.");
    }, "image/jpeg", 0.85);
  }
  function zeigeUpdate() {
    var out = [], k1 = [el("h3", { text: "Neue Version holen" }), el("p", { "class": "leise klein-text", text: "Du hast Version " + FASSUNG + ". Deine Sachen bleiben bei einem Update erhalten." }), UP.stand ? el("p", { id: "up-stand", role: "status", text: UP.stand }) : null];
    k1.push(el("div", { "class": "zeile" }, [UP.neu ? knopf("Jetzt aktualisieren", updateHolen, "haupt klein", UP.sucht) : knopf("Nach Updates suchen", updateSuchen, "haupt klein", UP.sucht)]));
    out.push(el("div", { "class": "karte", id: "up-version" }, k1));
    var e = UP.erg, k2 = [el("h3", { text: "Was stört dich oder fehlt dir?" })];
    if (e) {
      k2.push(el("p", { "class": "leise klein-text", text: e.ki ? "So habe ich dich verstanden:" : "Deine Meldung:" })); k2.push(el("p", { id: "up-verstanden", text: e.verstanden }));
      if (e.markiert && UP.striche.length) { k2.push(el("p", { "class": "leise klein-text", text: "Eingekreist hast du: „" + kuerze(e.markiert, 160) + "“" })); }
      if (e.tipp) { k2.push(el("p", { "class": "klein-text", id: "up-tipp", text: "Das geht schon: " + e.tipp })); }
      if (e.tun === "merken") { k2.push(el("p", { "class": "klein-text", text: e.gemerkt ? "Gemerkt. Daran halte ich mich ab jetzt." : "Das kann ich sofort ändern: „" + e.wert + "“" })); if (!e.gemerkt) { k2.push(knopf("Ab jetzt so machen", function () { Z.vorlieben = (Z.vorlieben || []).filter(function (v) { return v.regel !== e.wert; }).concat([{ regel: e.wert, bereich: "", seit: heute() }]).slice(-24); e.gemerkt = true; sichern(); zeichne(true); }, "haupt klein")); } }
      if (e.tun === "aussehen") { k2.push(knopf("Aussehen jetzt ändern", function () { oeffneChat(e.wert); }, "haupt klein")); }
      if (e.tun === "startknopf" && !toolNamens(e.wert)) { e.tun = "nichts"; }
      if (e.tun === "startknopf") { var tn = toolNamens(e.wert)[0], hat = ((Z.ansicht || {}).start || []).indexOf(tn) >= 0; k2.push(el("p", { "class": "klein-text", text: hat ? "„" + tn + "“ steht jetzt auf deiner Startseite." : "Das kann ich sofort umbauen: „" + tn + "“ kommt als Knopf auf deine Startseite." })); if (!hat) { k2.push(knopf("Startseite umbauen", function () { Z.ansicht = Z.ansicht || {}; Z.ansicht.start = [tn].concat((Z.ansicht.start || []).filter(function (x) { return x !== tn; })).slice(0, 2); sichern(); zeichne(true); }, "haupt klein")); } else { k2.push(knopf("Wieder wegnehmen", function () { Z.ansicht.start = Z.ansicht.start.filter(function (x) { return x !== tn; }); sichern(); zeichne(true); }, "leicht")); } }
      if (e.tun === "knopf") { var kn0 = e.name || "Mein Knopf"; k2.push(el("p", { "class": "klein-text", text: e.gebaut ? "Der Knopf „" + kn0 + "“ ist da. Du findest ihn bei „Eigene Knöpfe“." : "Das kann ich sofort bauen: einen eigenen Knopf „" + kn0 + "“. Er macht: " + e.wert })); k2.push(e.gebaut ? knopf("Eigene Knöpfe öffnen", function () { WG.geh("knoepfe"); }, "klein") : knopf("Knopf jetzt bauen", function () { var D = LR.daten(); D.knoepfe.push({ id: "k" + Date.now(), name: kn0, auftrag: e.wert }); LR.sichern(); e.gebaut = true; zeichne(true); }, "haupt klein")); }
      if (e.tun === "werkzeug") { k2.push(el("p", { "class": "klein-text", text: "Das kann ich dir selbst bauen, als eigenes kleines Programm: " + e.wert })); k2.push(knopf("Jetzt bauen", function () { oeffneChat(); zeigeAblauf("werkzeug", e.wert, "Ich baue dir das als eigenes Werkzeug. Ich probiere es selbst aus, bevor du es bekommst."); }, "haupt klein")); }
      k2.push(el("p", { "class": "klein-text", text: (e.tun === "nichts" && !e.tipp ? "Das kann ich nicht selbst ändern. " : "") + "Am Programm selbst kann nur der Mensch etwas ändern, der TARAMAX baut. Schick ihm deine Meldung. Ist es behoben, holst du es dir oben mit „Nach Updates suchen“." }));
      k2.push(el("div", { "class": "zeile" }, [knopf("Meldung schicken", upSchicken, e.tun === "nichts" ? "haupt klein" : "klein"), kopierKnopf("Text kopieren", function () { return HWMELD.bericht(e); }, "klein"), knopf("Stimmt nicht, neu schreiben", function () { UP.erg = null; zeichne(true); fokus("up-text"); }, "leicht"), knopf("Fertig", function () { UP.erg = null; UP.text = ""; UP.bild = null; UP.striche = []; UP.bilder = []; zeichne(true); }, "leicht")]));
      k2.push(el("p", { "class": "leise klein-text", text: "Gesendet wird nur, was du selbst abschickst. Dein Bild bleibt auf diesem Gerät." }));
    } else {
      var wahl = el("input", { type: "file", id: "up-datei", hidden: "hidden", accept: "image/*,video/*" }); wahl.addEventListener("change", function () { var f = wahl.files[0]; wahl.value = ""; UP.text = wert("up-text") || UP.text; upDatei(f); });
      k2.push(el("p", { "class": "leise klein-text", text: "Schreib es so, wie du es einem Freund sagen würdest." + (UP.von ? " Du warst gerade hier: " + UP.von + "." : "") }));
      k2.push(feld("up-text", "Deine Meldung", "", { type: "textarea", rows: "4", wert: UP.text, placeholder: "z. B. Der Knopf unten ist zu klein, ich treffe ihn nie.", merke: function (t) { UP.text = t; } })); k2.push(wahl);
      if (UP.bilder.length && !UP.bild) { k2.push(el("p", { "class": "klein-text", text: "Tipp auf das Bild, auf dem man das Problem sieht:" })); k2.push(el("div", { "class": "up-reihe" }, UP.bilder.map(function (c2, i) { var b = el("button", { type: "button", "class": "up-klein", "aria-label": "Bild " + (i + 1) + " aus dem Video", klick: function () { upBild(c2); } }); var kl = document.createElement("canvas"), fk = 150 / c2.width; kl.width = 150; kl.height = Math.round(c2.height * fk); kl.getContext("2d").drawImage(c2, 0, 0, kl.width, kl.height); b.appendChild(kl); return b; }))); }
      if (UP.bild) { k2.push(el("p", { "class": "klein-text", text: "Kreise mit dem Finger ein, was du meinst." })); k2.push(upFlaeche()); k2.push(el("p", { "class": "leise klein-text", id: "up-mal", role: "status", text: UP.striche.length ? "Markiert. Du kannst noch mehr einkreisen." : "" }));
        k2.push(el("div", { "class": "zeile" }, [knopf("Strich zurück", function () { UP.striche.pop(); if (UP.mal) { UP.mal(); } }, "klein"), knopf(UP.bilder.length ? "Anderes Bild" : "Bild entfernen", function () { UP.bild = null; UP.striche = []; zeichne(true); }, "klein")])); }
      else if (!UP.bilder.length) { k2.push(el("div", { "class": "zeile" }, [knopf("Bildschirmfoto oder Video dazu", function () { wahl.click(); }, "klein", !!UP.laeuft)])); }
      if (UP.laeuft) { k2.push(el("p", { "class": "leise", id: "up-laeuft", role: "status", text: UP.laeuft })); }
      if (UP.fehler) { k2.push(el("p", { "class": "fehler-text", role: "alert", text: UP.fehler })); }
      k2.push(el("div", { "class": "zeile" }, [knopf("Abschicken", upSenden, "haupt", !!UP.laeuft)]));
    }
    out.push(el("div", { "class": "karte", id: "up-melden" }, k2));
    var alt = (Z.meldungen || []).slice(-5).reverse(); if (alt.length && !e) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Deine letzten Meldungen (" + alt.length + ")" })].concat(alt.map(function (m) { return el("p", { "class": "klein-text", text: HW.de(m.datum) + ": " + kuerze(m.verstanden || m.text, 200) }); })))); }
    return out;
  }
  function zeigeHilfe() {
    var s = !Z ? "anmeldung" : F.offen ? "chat" : seite(), h = HWHILFE.zu(s), kn = [];
    if (Z && s !== "tools") { kn.push({ titel: "Alle Funktionen erklärt", b: "liste", haupt: true, tun: function () { WG.geh("tools"); } }); }
    if (Z && s !== "chat") { kn.push({ titel: "TARAMAX fragen", b: "fragen", tun: function () { oeffneChat(); } }); }
    if (Z && s !== "update") { kn.push({ titel: "Etwas stört oder fehlt? Melden", b: "neu", tun: function () { UP.von = h[0]; F.offen = false; WG.geh("update"); } }); }
    blatt("Hilfe: " + h[0], kn);
    var b = document.querySelector("#blatt .blatt"), t = b.querySelector(".blatt-titel"), vor = t.nextSibling, zu = b.querySelector(".leise-knopf");
    h.slice(1).forEach(function (x) { b.insertBefore(el("p", { "class": "hilfe-text", text: x }), vor); }); if (zu) { zu.textContent = "Schließen"; }
  }
  // ============================================================ Startseite: ein Satz, ein Feld, höchstens drei Sachen zum Antippen
  function zeigeStart() {
    var L = stufenLage(), rn = rufname(Z.profil.name), out = [];
    out.push(el("h1", { "class": "start-gruss", text: "Hallo" + (rn ? " " + rn : "") + "! Wobei soll ich dir helfen?" }));
    var ein = el("textarea", { id: "s-eingabe", rows: "1", placeholder: "Frag TARAMAX", "aria-label": "Deine Nachricht" });
    var los = el("button", { type: "button", "class": "start-senden leer", "aria-label": "Senden", klick: function () { var t = trim(ein.value); START_ENTWURF = ""; F.schwarmAufgabe = ""; if (t) { ein.value = ""; oeffneChat(t); } else { oeffneChat(); } } }, [zeichen("hoch", 20)]);
    if (START_ENTWURF) { ein.value = START_ENTWURF; los.className = "start-senden"; }
    ein.addEventListener("input", function () { START_ENTWURF = ein.value; los.className = "start-senden" + (trim(ein.value) ? "" : " leer"); ein.style.height = "auto"; ein.style.height = Math.min(150, ein.scrollHeight) + "px"; });
    ein.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && !e.shiftKey && window.innerWidth > 700) { e.preventDefault(); los.click(); } });
    var pille = el("div", { "class": "start-feld pille", id: "s-neu" }, [el("button", { type: "button", "class": "feld-rund ohne-rand", id: "s-plus", "aria-label": "Funktionen und Dateien", klick: faehigkeiten }, [zeichen("plus", 24)]), ein, los]);
    var ek = einstellKarte(); if (ek) { out.push(ek); }
    if (!L.arbeiten.length) { out.push(el("p", { "class": "leise start-bsp", text: "Zum Beispiel: " + fachBeispiel() })); }
    out.push(el("div", { "class": "start-drei", id: "s-drei" }, HWSTU.start(L).map(function (k) {
      return el("button", { type: "button", "class": "start-wahl" + (k.haupt ? " haupt" : ""), id: "s-" + k.id, klick: function () { startTipp(k); } }, [zeichen(k.b || HWHILFE.bild(k.titel), 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: k.titel }), k.satz ? el("span", { "class": "block klein-text", text: k.satz }) : null])]); })));
    out.push(pille);
    if (SPEICHER === OHNE_SPEICHER) { out.push(el("p", { "class": "klein-text start-warn" }, [el("a", { href: "#mitnehmen", id: "speicher", text: "Achtung: Hier wird nichts gespeichert. Tippe hier für eine Sicherung." })])); }
    out.push(el("p", { "class": "leise klein-text start-fuss" }, [      el("a", { href: "#start", id: "s-datenschutz", text: "Datenschutz", klick: function (e) { if (e && e.preventDefault) { e.preventDefault(); } oeffneChat("Datenschutz"); } })]));
    if (ST && ST.ok < ST.gesamt) { out.push(el("div", { "class": "hinweis" }, [el("strong", { text: "Der Selbsttest hat einen Fehler gefunden." }), el("p", { text: "Lade eine frische Kopie von TARAMAX. Betroffen: " + ST.liste.filter(function (t) { return !t.ok; }).map(function (t) { return t.name; }).join(", ") + "." })])); }
    return out;
  }

  /* ---------- Einmal einstellen: Nach der Anmeldung richtet sich TARAMAX auf Fach und Hochschule aus (ablauf.js: einstellen). ---------- */
  var FACH_BSP = [[/kunst|gestalt|design|malerei|bildhau/i, "Ich muss eine Hausarbeit über Goethes Farbenlehre schreiben."], [/sozial|kindheit|erzieh|pädagog|paedagog|heilp/i, "Ich muss ein Referat über Kinderarmut halten."], [/psycholog/i, "Ich muss eine Hausarbeit über Stress im Studium schreiben."], [/jura|recht/i, "Ich muss eine Hausarbeit zum Widerrufsrecht schreiben."], [/informatik|software|daten/i, "Ich muss ein Referat über Künstliche Intelligenz halten."], [/betriebswirt|bwl|vwl|wirtschaft|management/i, "Ich muss eine Hausarbeit über den Mindestlohn schreiben."], [/medizin|pflege|gesundheit|hebamm|pharma/i, "Ich muss ein Referat über Schlaf und Gesundheit halten."], [/lehramt/i, "Ich muss eine Hausarbeit über Lernen mit digitalen Medien schreiben."], [/geschicht/i, "Ich muss ein Referat über die Weimarer Republik halten."], [/german|literatur|anglist|romanist|sprach/i, "Ich muss eine Hausarbeit über Kafkas „Verwandlung“ schreiben."], [/politik|soziolog/i, "Ich muss ein Referat über Wahlbeteiligung halten."], [/musik/i, "Ich muss ein Referat über Filmmusik halten."], [/sport/i, "Ich muss eine Hausarbeit über Krafttraining schreiben."], [/biolog|chemie|physik|umwelt|geograph/i, "Ich muss ein Referat über den Klimawandel halten."], [/philosoph|theolog|ethik/i, "Ich muss eine Hausarbeit über Willensfreiheit schreiben."], [/architekt|bau|maschinen|elektro|ingenieur|technik/i, "Ich muss ein Referat über nachhaltiges Bauen halten."], [/mathe|statistik/i, "Ich muss ein Referat über Wahrscheinlichkeit halten."], [/medien|kommunikation|journalis/i, "Ich muss eine Hausarbeit über Social Media schreiben."], [/kultur/i, "Ich muss ein Referat über Erinnerungskultur halten."]];
  function fachBeispiel() { var f = (Z && Z.profil && Z.profil.studiengang) || ""; for (var i = 0; i < FACH_BSP.length; i++) { if (FACH_BSP[i][0].test(f)) { return FACH_BSP[i][1]; } } return "Ich muss ein Referat über Haie halten."; }
  function einstellLage() { var p = Z && Z.profil; if (!p || istSchule()) { return null; } var f = trim(p.studiengang || ""), h = trim(p.hochschule || ""), e = p.ausgerichtet; if (!f && !h) { return null; } var and = !!e && (e.fach !== f || e.hochschule !== h), alt = !!e && !and && !!h && e.am > 0 && Date.now() - e.am > 90 * 864e5; return { fach: f, hs: h, neu: !e, anders: and, alt: alt, key: f + "|" + h + (alt ? "|" + Math.floor(Date.now() / (90 * 864e5)) : "") }; }
  function einstellStart() { var L = einstellLage(); if (!L) { hinweis("Trag zuerst dein Fach ein. Das geht im Menü unter „Mein Studium“."); return; } if (AB.laeuft()) { hinweis("Eine Sache läuft gerade noch. Danach geht es weiter."); return; } oeffneChat(); var a = zeigeAblauf("start", L.fach, L.alt ? "Ich sehe nach, was bei deiner Hochschule jetzt gilt:" : L.anders ? "Du hast dein Studium geändert. So stelle ich mich neu ein:" : "So stelle ich mich auf dein Studium ein:"); F.warte = null; if (L.fach.length >= 3) { AB.starte(a); } }
  function einstellKarte() {
    var L = einstellLage(); if (!L || !(L.neu || L.anders || L.alt) || Z.profil.einstellenSpaeter === L.key || AB.laeuft()) { return null; }
    var was = [L.hs ? "Ich suche deinen Studiengang und die Vorgaben bei deiner Hochschule (" + L.hs + ")" : "", L.fach ? (L.hs ? "und lade" : "Ich lade") + " Grundwissen für " + L.fach : ""].filter(Boolean).join(" ") + ".";
    var b1 = knopf(L.alt ? "Jetzt nachsehen" : "Grundwissen herunterladen", einstellStart, "haupt"), b2 = knopf("Später", function () { Z.profil.einstellenSpaeter = L.key; sichern(); zeichne(true); hinweis("Okay. Du findest es später im Menü unter „Mein Studium“."); }, "klein leicht"); b1.id = "s-einstellen"; b2.id = "s-einstellen-spaeter";
    return el("div", { "class": "karte start-einstellen", id: "s-einstellen-karte" }, [el("strong", { "class": "block", text: L.alt ? "Ich habe länger nicht bei deiner Hochschule nachgesehen. Soll ich prüfen, ob sich etwas geändert hat?" : L.anders ? "Dein Studium hat sich geändert. Soll ich mich neu einstellen?" : "Soll ich mich einmal auf dein Studium einstellen?" }), el("p", { "class": "klein-text", text: was + " Danach kennt jeder Teil von mir dein Fach, und vieles geht ohne Internet." }),
      el("div", { "class": "zeile start-einstellen-knoepfe" }, [b1, b2]),
      PK.gehirnDa() ? null : el("p", { "class": "leise klein-text", text: "Beim ersten Mal lade ich etwa 120 MB. Am besten im WLAN." })]);
  }
  /* Der Rahmen für jede KI-Frage (ki.js): Fach, Abschluss, Hochschule, Vorgaben, laufende Arbeit, Grundbegriffe. Nie der Name. */
  function rahmenText(v) {
    if (!Z || !Z.profil) { return ""; } var p = Z.profil, pr = laufendesProjekt(), a = null; try { a = letzteArbeit(); } catch (e0) {}
    var bl = !!(p.blaetter && p.blaetter.length), eig = trim(p.vorgaben || ""); if (!(trim(p.studiengang || "") || trim(p.hochschule || "") || (p.regeln && p.regeln.length) || bl || eig || pr || a)) { return ""; }
    var knapp = !v || !v.kontext || v.kontext < 9000, beg = []; try { beg = PK.begriffe(p.studiengang, knapp ? 10 : 18); } catch (e1) {}
    var t = HW.kontext(Z, pr, { sparsam: true, maxGedanken: 0, knapp: knapp, begriffe: beg }), fr = a && trim(a.frage || a.idee || "");
    if (fr && t.indexOf(fr.slice(0, 40)) < 0) { t += "\n" + (pr ? "FRAGESTELLUNG DER ARBEIT: " : "AKTUELLE ARBEIT: ") + fr.slice(0, 200) + (a.frist && !pr ? " · Abgabe: " + HW.de(a.frist) : ""); }
    var name = trim(p.name || ""); if (name.length > 3) { t = t.split(name).join("die Person"); }
    if (eig) { t = "EIGENE VORGABEN DER PERSON (das hat die Lehrperson gesagt; gilt zuerst): " + eig.slice(-(knapp ? 240 : 800)).replace(/\n+/g, " | ") + "\n" + t; }
    var max = (knapp ? 900 : 2200) + (bl ? (knapp ? 700 : 1800) : 0) + (eig ? (knapp ? 260 : 820) : 0), zl = t.split("\n"), weg = ["GRUNDBEGRIFFE", "WAS DER STUDIENGANG", "ÜBLICHER ANSPRUCH", "GELERNTE VORLIEBEN", "- ", "STUDIENGANG LAUT", "WORAUF PRÜFENDE", "VORGABEN AUS", "NOCH OFFEN", "SCHWERPUNKTE"], w = 0, i;
    while (zl.join("\n").length > max && w < weg.length) { for (i = zl.length - 1; i >= 0; i--) { if (zl[i].indexOf(weg[w]) === 0) { zl.splice(i, 1); if (zl.join("\n").length <= max) { break; } } } w++; }
    t = zl.join("\n"); return t.length > max ? t.slice(0, max).replace(/\n[^\n]*$/, "") : t;
  }
  /* „Was weißt du über mich?“: alles auf einen Blick, mit dem Weg zum Ändern */
  function wasIchWeiss() {
    var p = Z.profil, P = HW.PROFILE[p.profil_id], z = [], pr = laufendesProjekt(), a = letzteArbeit(), ss = p.studienseite, e = p.ausgerichtet, pk = null, kn = []; try { pk = PK.hat(p.studiengang); } catch (e2) {}
    var ab = p.abschluss && !/offen/i.test(p.abschluss) ? " (" + p.abschluss + ")" : "";
    z.push(trim(p.studiengang || "") ? "Du studierst " + p.studiengang + ab + (p.semester ? ", " + p.semester + ". Semester" : "") + (p.hochschule ? ", an der Hochschule „" + p.hochschule + "“" : "") + "." : p.hochschule ? "Du bist an der Hochschule „" + p.hochschule + "“. Dein Fach kenne ich noch nicht." : "Über dein Studium weiß ich noch nichts.");
    if (ss && ss.ja === true) { z.push("Dein Studiengang laut deiner Hochschule: „" + ss.titel + "“ (" + ss.host + ")."); }
    z.push(p.regeln && p.regeln.length ? "Vorgaben: " + p.regeln.length + " aus " + (p.leitfaden && p.leitfaden.name ? "„" + String(p.leitfaden.name).slice(0, 70) + "“" : "deinem Leitfaden") + ". Zitierweise: " + P.name + "." : "Zitierweise: " + P.name + (P.offiziell ? " (offizielle Vorgabe)." : ". Das ist in deinem Fach üblich. Den Leitfaden deiner Hochschule habe ich noch nicht."));
    if (p.blaetter && p.blaetter.length) { z.push("Blätter deiner Lehrperson (gelten zuerst): " + p.blaetter.slice(0, 4).map(function (b) { return "„" + b.name + "“"; }).join(", ") + (p.blaetter.length > 4 ? " und " + (p.blaetter.length - 4) + " weitere" : "") + "."); }
    if (trim(p.vorgaben || "")) { z.push("Deine eigenen Vorgaben: " + trim(p.vorgaben).replace(/\n+/g, "; ").slice(-240)); }
    z.push(pk ? "Grundwissen: " + pk.artikel + " Einträge, " + pk.werke + " Bücher und " + pk.studien + " Studien zu deinem Fach, auch ohne Internet." : "Grundwissen zu deinem Fach habe ich noch nicht geladen.");
    var nk = HW.kernKriterien(p, 12).length, nz = ((p.blick && p.blick.ziele) || []).length; if (nk || nz) { z.push("So wird bei dir hingeschaut: " + [nk ? nk + (nk === 1 ? " Satz" : " Sätze") + " aus den Regeln fürs Prüfen und Bewerten" : "", nz ? nz + (nz === 1 ? " Satz" : " Sätze") + " zu den Zielen deines Studiengangs" : ""].filter(Boolean).join(" und ") + ", wörtlich von den Seiten deiner Hochschule."); }
    if (pr) { z.push("Deine Arbeit: „" + pr.titel + "“ (" + HW.typName(pr.typ) + ")" + (pr.frist ? ", Abgabe am " + HW.de(pr.frist) : "") + "."); } else if (a) { z.push("Deine Arbeit: „" + String(a.titel || a.frage || a.idee).slice(0, 90) + "“."); }
    if (Z.vorlieben && Z.vorlieben.length) { z.push("So willst du es haben: " + Z.vorlieben.slice(-4).map(function (v2) { return v2.regel; }).join("; ") + "."); }
    if (!e || !pk) { kn.push({ titel: "Grundwissen herunterladen", tun: "frage", wert: "Grundwissen herunterladen" }); }
    kn.push({ titel: "Alles ansehen", tun: "geh", wert: { z: "kennen" } }); kn.push({ titel: "Ändern", tun: "geh", wert: { z: "ich" } });
    return befehlAntwort("Das weiß ich über dich:\n\n" + z.map(function (x) { return "- " + x; }).join("\n") + "\n\nDas bleibt auf deinem Gerät. An eine KI gehen davon nur Fach, Abschluss, Hochschule, Vorgaben, Sätze von deinen Blättern und dein Thema, nie dein Name.\n\nStimmt etwas nicht? Schreib es mir einfach, zum Beispiel: „Ich bin im 3. Semester.“", kn);
  }
  /* Wachsen: Sagt die Person nebenbei etwas über ihr Studium, merkt TARAMAX es sich und sagt das auch. */
  function lerneAusSatz(t) {
    if (!Z || t.length > 170 || /\?\s*$/.test(t)) { return null; }
    var p = Z.profil, m, neu = [], hs = "", fa = "", worte = t.split(/\s+/).length;
    if ((m = /(?:^|[\s,])(?:ich bin|ich komme|bin) (?:jetzt |nun |inzwischen |gerade |schon |erst |ab jetzt )*(?:im|ins|in das) (\d{1,2})\.? ?(?:fach)?semester(?=$|[\s.,!])/i.exec(t)) && +m[1] >= 1 && +m[1] <= 30 && String(p.semester || "") !== String(+m[1])) { p.semester = String(+m[1]); neu.push("Du bist im " + p.semester + ". Semester"); }
    if ((m = /(?:^|[\s,])ich (?:mache|mach|studiere|bin) (?:jetzt |nun |inzwischen |gerade |ab jetzt )*(?:meinen |den |einen |nen |im |auf )?(bachelor|master|staatsexamen|diplom|promotion)(?=$|[\s.,!])/i.exec(t))) { var abn = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(); if (p.abschluss !== abn) { p.abschluss = abn; neu.push("Du machst den Abschluss " + abn); } }
    if (worte <= 14 && (m = /^(?:hallo[,!]? |hi[,!]? |übrigens[,:]? |also[,]? )?ich studiere (?:jetzt |nun |inzwischen |eigentlich |gerade |ab jetzt )*(?!nicht|noch|seit|gern|bald|im |in |an |bei |hier|schon|ja |auch|kein|was|wie|ob |den |einen |nen |meinen )(.{2,60}?)(?: (?:an|bei) (?:der |dem |einer )?(.{3,80}?))?[.! ]*$/i.exec(t))) { fa = trim(m[1]).replace(/ (im|auf) (bachelor|master)$/i, ""); hs = trim(m[2] || ""); }
    else if (worte <= 12 && (m = /^(?:mein (?:fach|studiengang) ist|ich habe (?:das fach |zu )?gewechselt (?:zu|auf)) (.{2,60}?)[.! ]*$/i.exec(t))) { fa = trim(m[1]); }
    else if (worte <= 14 && (m = /^(?:ich (?:studiere|bin) (?:jetzt |nun |inzwischen )*(?:an|bei) (?:der |dem |einer )?|meine (?:hochschule|uni|universität) ist (?:die |der )?)((?:.{0,40})(?:uni|universität|hochschule|fachhochschule|akademie|hawk|hbk|\bfh\b|\bth\b|\btu\b).{0,60}?)[.! ]*$/i.exec(t))) { hs = trim(m[1]); }
    if (!p.fern && /(?:^|[\s,])(?:ich (?:mache|mach|studiere|bin im|bin in einem|habe) (?:jetzt |gerade |ein |einen |im |per )*fern(?:studium|studiengang|studentin|student)|ich studiere (?:von zu ?hause|aus der ferne|online))(?=$|[\s.,!])/i.test(t)) { p.fern = true; neu.push("Du studierst im Fernstudium"); }
    if (fa) { fa = trim(fa.replace(/[,]? (?:und )?(?:statt|anstatt|anstelle von|nicht mehr|und nicht)(?=\s|$).*$/i, "")); }
    if (fa) { fa = fa.charAt(0).toUpperCase() + fa.slice(1); }
    if ((fa && fa !== trim(p.studiengang || "")) || (hs && hs !== trim(p.hochschule || ""))) { uniSetzen((hs || p.hochschule || "").slice(0, 120), (fa || p.studiengang || "").slice(0, 120), p.fakultaet || ""); var f2 = HWV.bereit(Z).funktionen; f2["frage:wofuer"] = "studium"; f2["frage:studium"] = "gefragt"; HWV.entscheide(Z, "uni", true); if (fa) { neu.push("Du studierst " + fa); } if (hs) { neu.push("Deine Hochschule ist „" + hs + "“"); } }
    if (!neu.length) { return null; } sichern();
    if (worte > 14) { return null; }          // der Satz geht noch weiter: still merken, normal weiter antworten
    var L = einstellLage(), kn = L && (L.neu || L.anders) ? [{ titel: "Grundwissen herunterladen", tun: "frage", wert: "Grundwissen herunterladen" }] : [];
    return befehlAntwort("Gemerkt: " + neu.join(". ") + ". Das gilt ab jetzt überall." + (kn.length ? " Soll ich mich darauf neu einstellen?" : "") + " Stimmt etwas nicht, schreib es mir einfach noch einmal.", kn);
  }
  /* Neuerungen: „Mein Prof sagt …“ wird sofort zur Vorgabe; „Ich habe ein Aufgabenblatt bekommen“ führt zum Hochladen */
  function vorgabeAusSatz(t) {
    if (!Z || t.length > 320 || /\?\s*$/.test(t) || /\b(hilf|hilfst|kannst du|könntest du|mach mir|schreib mir|erklär|zeig mir|was soll|wie soll)\b/i.test(t)) { return null; }
    if (/^(?:ich (?:habe|hab) |wir haben |ich möchte |ich will |ich muss )?[^.!]{0,60}\b(aufgabenblatt|merkblatt|handout|arbeitsblatt|aufgabenstellung|blatt|zettel|vorgaben?)\b[^.!]{0,60}\b(hochladen|bekommen|gekriegt|erhalten|ausgeteilt|fotografieren)\b[^.!]{0,40}[.!]*$/i.test(t) || /^(?:(?:ein|das|mein) )?(aufgabenblatt|merkblatt|handout|blatt|vorgaben?) hochladen[.!]*$/i.test(t)) {
      return befehlAntwort("Gern. Fotografiere es oder wähle die Datei. Was darauf steht, gilt dann überall zuerst.", [{ titel: "Blatt hochladen", tun: "geh", wert: { z: "uni" } }]);
    }
    if (!/^(?:übrigens[,:]? |neu[,:] )?(?:(?:mein(?:e)?|der|die|unser(?:e)?) (?:prof|professor|professorin|dozent|dozentin|lehrperson|lehrer|lehrerin|betreuer|betreuerin) (?:hat (?:heute |gestern |jetzt |noch |uns |mir )*(?:gesagt|geschrieben|angekündigt)|sagt|will|möchte|verlangt|schreibt vor)\b|neue (?:vorgabe|regel)\s*:)[,:]? .{6,}/i.test(t)) { return null; }
    var p = Z.profil, d = new Date(), satz = trim(t).replace(/\s+/g, " ");
    p.vorgaben = (trim(p.vorgaben || "") ? trim(p.vorgaben) + "\n" : "") + satz + " (notiert am " + d.getDate() + "." + (d.getMonth() + 1) + ".)"; sichern();
    return befehlAntwort("Als Vorgabe gemerkt: „" + satz + "“\n\nDas gilt ab jetzt überall zuerst. Hast du dazu ein Blatt, lade es mit hoch.", [{ titel: "Blätter vom Prof", tun: "geh", wert: { z: "uni" } }]);
  }
  /* „mein Thema“, „meine Arbeit“, „mein Fach“: TARAMAX weiß, was gemeint ist */
  function meinThema(th) {
    var m = /^(?:zu |über |ueber |für |fuer |in |aus )?(?:mein\w*|unser\w*|dem|der|das|die|dieser|diesem) (thema|projekt|arbeit|hausarbeit|seminararbeit|referat|bachelorarbeit|masterarbeit|abschlussarbeit|fach|studium|studiengang)$/i.exec(trim(th || "")); if (!m || !Z) { return th; }
    if (/^(fach|studium|studiengang)$/i.test(m[1])) { return trim(Z.profil.studiengang || ""); } var pr = laufendesProjekt(), a = letzteArbeit();
    return trim((pr && (pr.thema || pr.titel)) || (a && (a.frage || a.idee || a.titel)) || "");
  }
  /* Fragen, die nur die eigene Hochschule beantwortet: auf ihren Seiten nachsehen (ablauf.js: hochschule) */
  function hochschulFrage(t, vonIhm) { var p = (Z && Z.profil) || {}; if (!trim(p.hochschule || "") || navigator.onLine === false || AB.laeuft()) { return null; } var a = zeigeAblauf("hochschule", t, "Das legt deine Hochschule selbst fest. Ich sehe auf ihren Seiten nach:", vonIhm || ""); F.warte = null; AB.starte(a); return a; }

  // ============================================================ Bereiche: was eingebaut ist – und was es noch gibt
  function zeigeBereiche() {
    var fehlt = HWV.BAUSTEINE.filter(function (b) { return HWV.ist(Z, b.id) !== "an"; }), out = [];
    out.push(el("div", { "class": "kacheln", id: "bereiche-kacheln" }, HWP.ordne(Z, HWV.an(Z), function (b) { return b.id === "lernraum" ? "lernen" : b.ziel; }, Date.now()).map(bausteinKachel).concat(LR.daten().werkzeuge.length ? [kachel("Eigene Werkzeuge", "werkzeuge", "werkzeug")] : []).concat([kachel("Chat", "fragen", "fragen"), kachel("Profil", "person", "ich")])));
    if (fehlt.length) {
      var fe = [el("summary", { text: "Mehr Werkzeuge (" + fehlt.length + ")" })];
      fehlt.forEach(function (b) {
        fe.push(el("div", { "class": "karte reihe" }, [bild(b.bild, true), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: b.name }), el("span", { "class": "leise klein-text block", text: b.kurz })]),
          knopf("Einbauen", function () { HWV.entscheide(Z, b.id, true); sichern(); zeichne(true); }, "klein")]));
      });
      out.push(el("details", { "class": "fertig-liste" }, fe));
    }
    if (ST) { out.push(el("p", { "class": "leise klein-text", id: "selbsttest", text: "TARAMAX " + APP_VERSION + " · Selbsttest beim Start: " + ST.ok + " von " + ST.gesamt + " Prüfungen bestanden" })); }
    return out;
  }

  // ============================================================ Projekte und neues Projekt
  function zeigeProjekte() {
    var z = daten(), out = [], laufend = z.projekte.filter(function (x) { return x.status !== "fertig"; }), fertig = z.projekte.filter(function (x) { return x.status === "fertig"; });
    if (laufend.length) { out.push(el("div", { "class": "liste" }, laufend.map(projektZeile))); }
    else { out.push(el("p", { "class": "leise leer-text", text: "Noch keine laufende Arbeit." })); }
    out.push(knopf("Neue Arbeit", function () { oeffneChat("Ich habe eine neue Arbeit zu schreiben"); }, "haupt breit"));
    if (fertig.length) { out.push(el("details", { "class": "fertig-liste" }, [el("summary", { text: "Fertig (" + fertig.length + ")" }), el("div", { "class": "liste" }, fertig.map(projektZeile))])); }
    out.push(el("p", { "class": "leise klein-text", text: "Tipp: „…“ antippen, lange drücken oder nach links wischen – dann kannst du umbenennen oder löschen." }));
    return out;
  }
  function zeigeNeu() {
    var typen = [], t; for (t in HW.BAUSTEINE.typen) { typen.push([t, HW.BAUSTEINE.typen[t].name]); }
    return [el("div", { "class": "karte" }, [
      feld("np-titel", "Titel", "(Arbeitstitel genügt)"), auswahl("np-typ", "Was soll es werden?", typen, "hausarbeit"),
      feld("np-thema", "Thema", "(falls schon klar)"), feld("np-werk", "Werk", "(nur bei künstlerischen Arbeiten)"),
      feld("np-frist", "Frist", "(falls es eine gibt)", { type: "date" }),
      knopf("Projekt anlegen", function () {
        if (!wert("np-titel")) { fokus("np-titel"); return; }
        var pr = HW.neuesProjekt(daten(), { titel: wert("np-titel"), typ: wert("np-typ"), thema: wert("np-thema"), werk: wert("np-werk"), frist: wert("np-frist") }, heute());
        aktiv = pr.nr; if (Z) { sichern(); } location.hash = "#projekt"; zeichne();
      }, "haupt")])];
  }

  // ============================================================ Projekt
  function zeigeProjekt() {
    var z = daten(), out = [], i, pr = aktiv ? HW.projekt(z, aktiv) : null;
    if (!pr) { pr = laufendesProjekt(); }
    if (!pr) { out.push(el("div", { "class": "leer-zustand" }, [bild("projekte"), el("h2", { text: "Kein laufendes Projekt" }), el("p", { "class": "leise", text: "Lege zuerst ein Projekt an." }), knopf("Neues Projekt", function () { location.hash = "#neu"; }, "haupt")])); return out; }
    aktiv = pr.nr;
    out.push(el("div", { "class": "projekt-kopf" }, [
      el("button", { type: "button", "class": "projekt-titel", "aria-label": "„" + pr.titel + "“ umbenennen", klick: function () { umbenennen(pr); } }, [el("span", { text: pr.titel }), zeichen("stift", 18)]),
      el("button", { type: "button", "class": "zeile-mehr", "aria-label": "Mehr zu „" + pr.titel + "“", klick: function () { projektMenue(pr); } }, [zeichen("mehr", 22)])]));
    out.push(el("button", { type: "button", "class": "projekt-meta", klick: function () { abgabeAendern(pr); } , text: HW.typName(pr.typ).split(" / ")[0] + (pr.frist ? " · Abgabe " + HW.de(pr.frist) : " · Abgabe eintragen") }));
    if (pr.status === "fertig") { out.push(el("div", { "class": "karte" }, [pille("fertig seit " + HW.de(pr.beendet), "gut"), el("p", { text: pr.kernaussage })])); return out; }

    var l = HW.luecken(z, pr, 99);
    l.fragen.sort(function (a, b) { return HWN.reihe(a.baustein) - HWN.reihe(b.baustein); }); l.fragen = l.fragen.slice(0, 1);          // eine Frage auf einmal, in Alltagssprache
    out.push(el("div", { "class": "weiter-karte" }, [el("span", { "class": "leise klein-text block", text: "Nächster Schritt" }),
      el("p", { text: l.gesamt ? "Noch " + l.gesamt + (l.gesamt === 1 ? " kurze Frage" : " kurze Fragen") + " an dich – ich stelle sie dir im Chat, eine nach der anderen." : "Alle Fragen an dich sind beantwortet. Als Nächstes: Bücher und Texte finden." }),
      el("div", { "class": "zeile" }, [knopf(l.gesamt ? "Im Chat weitermachen" : "Bücher und Texte finden", function () { F.mitProjekt = true; oeffneChat(l.gesamt ? "Wie geht es weiter?" : "Finde Texte zu meinem Thema"); }, "haupt")])]));
    l.fragen = [];          // Fragen kommen im Chat – hier nur ein Schritt
    l.fragen.forEach(function (f) {
      var id = "antwort-" + f.baustein;
      out.push(el("div", { "class": "karte frage" }, [
        el("span", { "class": "leise klein-text block", text: "Frage an dich" + (l.gesamt > 1 ? " (noch " + l.gesamt + ")" : "") }),
        el("p", { text: HWN.EINFACH[f.baustein] || f.frage }), f.nur_wenn && !HWN.EINFACH[f.baustein] ? el("p", { "class": "leise", text: "Nur beantworten, wenn " + f.nur_wenn + "." }) : null,
        feld(id, "Deine Antwort", "(in deinen Worten – ich merke sie mir genau so)", { type: "textarea" }),
        el("div", { "class": "zeile" }, [
          knopf("Merken", function () {
            if (!wert(id)) { fokus(id); return; }
            var text = wert(id);
            aendern(function () { z.gedanken.push({ datum: heute(), thema: f.name, text: text, projekt: pr.nr, baustein: f.baustein }); pr.bausteine[f.baustein] = "erledigt"; })();
          }, "haupt klein"),
          knopf("Passt nicht", aendern(function () { pr.bausteine[f.baustein] = "entfaellt"; }), "klein")])
      ]));
    });


    var g = HW.BAUSTEINE.gruppen[HW.BAUSTEINE.typen[pr.typ].gruppe], zeilen = [el("tr", {}, [el("th", { text: "Baustein" }), el("th", { text: "Wer liefert" }), el("th", { text: "Stand" })])];
    var WER = { Q: "Recherche", P: "du", QP: "du + Recherche" };
    g.forEach(function (b) {
      var s = el("select", { "aria-label": "Stand von " + b.name }), st = ["offen", "erledigt", "entfaellt"], lab = { offen: "offen", erledigt: "erledigt", entfaellt: "entfällt" };
      for (var k = 0; k < 3; k++) { var o = el("option", { value: st[k], text: lab[st[k]] }); if ((pr.bausteine[b.id] || "offen") === st[k]) { o.selected = true; } s.appendChild(o); }
      s.addEventListener("change", function () { var v = s.value; aendern(function () { pr.bausteine[b.id] = v; })(); });
      zeilen.push(el("tr", {}, [el("td", { text: b.name }), el("td", { text: WER[b.wer] }), el("td", {}, [s])]));
    });
    var mehrTeile = [el("summary", {}, [el("strong", { text: "Mehr" })]), el("h3", { text: "Alle Teile der Arbeit" }), el("div", { style: "overflow-x:auto" }, [el("table", {}, zeilen)])];
    mehrTeile.push(el("div", { "class": "zeile" }, [
      knopf("Zeitplan", function () { WZ.reiter = "zeitplan"; WZ.frist = pr.frist || WZ.frist; WZ.plan = !!WZ.frist; location.hash = "#werkzeuge"; }, "klein"),
      knopf("Gliederung", function () { WZ.reiter = "gliederung"; WZ.typ = pr.typ; location.hash = "#werkzeuge"; }, "klein"),
      knopf("Text prüfen", function () { location.hash = "#pruefer"; }, "klein")]));

    var auftrag = el("textarea", { id: "auftrag", readonly: "readonly", "aria-label": "Recherche-Auftrag" }); auftrag.value = HW.auftrag(z, pr);
    mehrTeile.push(el("h3", { text: "Für Fortgeschrittene: ganze Arbeit mit Claude recherchieren" }));
    mehrTeile.push(el("p", { "class": "leise", text: "Kopiere den Auftrag in einen Claude-Chat, in dem der zugehörige Skill gespeichert ist (er heißt dort noch HOMEWORK). Dort recherchiert Claude live, prüft jede Quelle am Original und liefert Word-Datei und Forschungsprotokoll. Der Auftrag enthält deine Zentrale." }));
    mehrTeile.push(auftrag); mehrTeile.push(kopierKnopf("Auftrag kopieren", function () { return auftrag.value; }, "klein"));
    out.push(el("details", { "class": "karte mehr-karte" }, mehrTeile));
    return out;
  }

  // ============================================================ Fragen
  /* Baut die Nachrichten passend zur Verbindung: kleine Modelle bekommen weniger Text, fremde Dienste nichts Persoenliches. */
  function nachrichten(v, text, opts) {
    var z = daten(), pr = F.mitProjekt ? laufendesProjekt() : null;
    var sys = HW.systemText(z, pr, { quellen: opts.treffer ? "liste" : "", datenbank: datenbank(), budget: Math.floor(v.kontext * 0.45), sparsam: !v.persoenlich });
    if (F.thema === "brainstorm") {
      sys += "\n\nBRAINSTORMING: Du führst mit der Person ein Brainstorming" + (pr ? " zu ihrem Projekt" : "") + ". Deine erste Frage war: „" + HWN.BRAIN[0] + "“ " +
        "Stelle immer genau EINE offene Frage, die an ihre letzte Antwort anknüpft. Bewerte nicht. Schreibe keine Texte für sie, schlage keine fertige Fragestellung vor und nenne keine Quellen. Antworte in höchstens drei kurzen Sätzen.";
    }
    if (F.thema !== "brainstorm") { sys += STEUER_KI; }
    var gx = F.thema !== "brainstorm" && typeof HWX !== "undefined" ? HWX.waehle(text) : "";
    if (gx && v.kontext - sys.length - text.length > 3200) { sys += "\n\n" + HWX.vorspann(gx, 650, "schritte") + HWX.nachhilfe(gx, gehirnStand()); }
    var frei = v.kontext - sys.length - text.length - 1200, i;
    if (opts.treffer) {
      var block = HWQ.trefferBlock(opts.treffer, Math.max(800, Math.floor(frei * 0.7)));
      sys += "\n\n" + block; frei -= block.length;
    } else if (F.thema !== "brainstorm") {
      var gw = HWW.passend(HWQ.suchbegriffe(text), 2);
      for (i = 0; i < gw.length; i++) {
        var stueck = "\n\nGRUNDWISSEN AUS TARAMAX (geprüft – darauf darfst du dich stützen): " + gw[i].titel + "\n" + gw[i].text.join(" ");
        if (stueck.length < frei * 0.5) { sys += stueck; frei -= stueck.length; }
      }
    }
    var paare = [], vorher = F.verlauf.slice(0, Math.max(0, F.verlauf.length - 2)), blk = [], ab = 0;
    vorher.forEach(function (m) { if (m.role === "user") { blk.push({ f: String(m.content || ""), a: "" }); } else if (blk.length && m.content && !(m.meta && (m.meta.fehler || m.meta.nurAblauf))) { blk[blk.length - 1].a += (blk[blk.length - 1].a ? "\n" : "") + m.content; } });
    for (i = blk.length - 1; i >= 0 && blk.length - i <= 8; i--) {
      var ant = blk[i].a || "(erledigt)", fr = blk[i].f; if (blk.length - i > 2 && ant.length > 900) { ant = HWDR.kern(ant, 900); }          // ältere Antworten gekürzt, damit mehr Gespräch hineinpasst
      if (fr.length + ant.length > frei - 300) { break; }
      frei -= fr.length + ant.length; ab = blk.length - i; paare.unshift({ role: "assistant", content: ant }); paare.unshift({ role: "user", content: fr });
    }
    if (F.thema !== "brainstorm" && blk.length > ab && frei > 260) { var frueh = blk.slice(0, blk.length - ab).map(function (x) { return x.f.replace(/\s+/g, " ").slice(0, 110); }).filter(function (x) { return x.length > 8; }).slice(-10).join(" | "); if (frueh) { sys += "\n\nFRÜHER IM GESPRÄCH hat die Person geschrieben: " + frueh.slice(-Math.min(900, frei - 60)); } }
    return [{ role: "system", content: sys }].concat(paare).concat([{ role: "user", content: text }]);
  }
  function fehlerText(e) {
    /* Ein Fehler im Programm selbst: nie Programmtext zeigen (30.12.), sondern ehrlich sagen, dass es an mir liegt. Die Einzelheiten stehen in den Meldungen. */
    if (e && /^(TypeError|ReferenceError|RangeError|SyntaxError)$/.test(e.name || "") && !/fetch|load failed|network|abort/i.test(e.message || "")) { try { panneMerken("ablauf", e); } catch (x) {} return "Da ist mir ein Fehler im Programm passiert, das liegt nicht an dir. Deine Sachen sind gespeichert. Ist es nach „Noch einmal“ wieder so, melde es unter „Update“."; }

    if (e && e.code === "keine") { return "Es ist keine KI verbunden. Im Bereich „KI“ siehst du, welche Möglichkeiten es gibt."; }
    if (e && e.code === "alle") { return "Die Internet-KI antwortet gerade nicht."; }
    if (e && e.code === "abbruch") { return "Abgebrochen."; }
    return (e && e.message) || "Das hat nicht geklappt. Versuch es bitte noch einmal.";
  }
  // ============================================================ Eingebauter Kern: antwortet immer, ohne Netz und ohne fremde KI
  function kernCtx(kiDa) {
    return { z: daten(), projekt: laufendesProjekt(), beispiel: false, heute: heute(), datenbank: datenbank(), artefakt: ARTEFAKT, kiDa: kiDa === undefined ? HWK.kandidaten().length > 0 && !(F.kiPauseBis > Date.now()) : kiDa, ausfall: F.kiPauseBis > Date.now(), zustand: F.kern,
      geraetKI: !ARTEFAKT && typeof navigator !== "undefined" && !!navigator.gpu };
  }
  function kernName() { return HWN.NAME + " selbst"; }
  /* Schreibt die Antwort des Kerns in die Nachricht und fuehrt aus, was Netz oder Speicher braucht (Quelle pruefen, Literatur suchen, Antwort im Projekt ablegen). */
  /* Freie Suche als Grundlage: Wikipedia (kurze Erklaerung) und, wenn das nicht passt, die Websuche ohne Konto (boten.js). Gesendet wird nur die Frage. */
  function netzAntwort(text) {
    var w = HWQ.suchbegriffe(text), worte = w.split(" ").filter(function (x) { return x.length > 3; }); if (!worte.length) { return Promise.resolve(null); }
    return HWQ.wikipedia(w).then(function (r) { var t = (r.titel + " " + r.text.slice(0, 400)).toLowerCase(), n = worte.filter(function (x) { return t.indexOf(x.slice(0, 6)) >= 0; }).length; return r.text.length > 80 && n >= Math.min(2, worte.length) ? { text: HWZ.saetze(r.text, 600), von: "Wikipedia", links: [{ t: "Wikipedia: " + r.titel, u: r.url }] } : null; }, function () { return null; }).then(function (a) {
      if (a) { return a; }
      return HWB.such(text).then(function (l) { l = l.filter(function (x) { return x.x && x.x.length > 60; }).slice(0, 3); if (!l.length) { return null; } return { text: "Das habe ich im Internet gefunden:\n\n" + l.map(function (x, i) { return (i + 1) + ". " + x.t.slice(0, 120) + "\n" + HWZ.saetze(x.x.replace(/!?\[([^\]]*)\]\([^)]*\)/g, " ").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z?|\bN\/A\b|https?:\/\/\S+/g, " ").replace(/[#*_>|]+/g, " ").replace(/\s+/g, " ").replace(/^ /, ""), 260); }).join("\n\n"), von: "Freie Websuche", links: l.map(function (x) { return { t: x.t.slice(0, 90), u: x.u }; }) }; }, function () { return null; });
    });
  }
  function kernAntworten(k, antwort, suche, vorspann) {
    antwort.meta.wissen = true; antwort.meta.von = kernName() + " (" + HWN.kurz + ")";
    antwort.meta.kern = { art: k.art, knoepfe: k.knoepfe || [], sicher: k.sicher };
    antwort.content = (vorspann ? vorspann + "\n\n" : "") + k.text;
    F.kern = k.zustand;
    var a = k.aktion;
    if (k.art === "brainstorm" && k.fertig) { F.thema = ""; }
    if (a && a.typ === "gedanke" && Z && !antwort.meta.gedankeDa) {            // Brainstorming: Die Antwort der Person wandert woertlich ins Gedankenarchiv
      var prG = laufendesProjekt();
      Z.gedanken.push({ datum: heute(), thema: a.thema, text: a.text, projekt: prG ? prG.nr : null, baustein: "" }); antwort.meta.gedankeDa = true; sichern();
    }
    if (a && a.typ === "quelle") {
      return HWQ.pruefeEintrag(a.eingabe).then(function (r) {
        antwort.meta.quelle = r;
        antwort.content = r.treffer ? "Die Kennung führt zu dieser Quelle. So wird sie in deinem Zitierstil angegeben:" : "Das hat die Prüfung in der Literaturdatenbank ergeben:";
      });
    }
    if (a && a.typ === "recherche") {
      return suche(a.thema).then(function (treffer) {
        antwort.meta.treffer = treffer; antwort.meta.offen = true;
        antwort.content = treffer.length ? "Das hat die Literaturdatenbank gefunden. Ich habe nichts zusammengefasst und nichts hinzugefügt. Lies die Quellen selbst, bevor du sie zitierst."
          : "Zu diesen Suchbegriffen hat die Datenbank nichts gefunden. Versuch es mit anderen Wörtern oder auf Englisch.";
      }, function () { antwort.content = "Die Bücher-Suche hat gerade keine Verbindung. Bist du online?"; });
    }
    if (a && a.typ === "baustein") {
      var pr = laufendesProjekt();
      if (Z && pr) {
        if (a.status === "erledigt") { Z.gedanken.push({ datum: heute(), thema: a.name, text: a.text, projekt: pr.nr, baustein: a.baustein }); }
        pr.bausteine[a.baustein] = a.status; sichern();
      }
      var k2 = HWN.projektSchritt(kernCtx(), k.text, (k.zustand && k.zustand.ausgelassen) || []);
      antwort.content = k2.text; antwort.meta.kern.knoepfe = k2.knoepfe || []; F.kern = k2.zustand;
    }
    return Promise.resolve();
  }
  function kernKnopf(kn) {
    if (kn.tun === "netz") { return knopf(kn.titel, function () { try { window.open(kn.wert, "_blank", "noopener"); } catch (e) { location.href = kn.wert; } }, "haupt klein"); }
    if (kn.tun === "sag") { return knopf(kn.titel, function () { sende(kn.wert, true); }, "klein"); }
    if (kn.tun === "arbeit") { return knopf(kn.titel, function () { if (F.warte && F.warte.art === "studium") { F.warte = null; } arbeitAuf(kn.wert, kn.schritt); }, "haupt klein"); }
    if (kn.tun === "geh") { return knopf(kn.titel, function () { F.offen = false; WG.geh(kn.wert.z, kn.wert.u); }, "klein"); }
    if (kn.tun === "sicherung") {
      var sb = knopf(kn.titel, function () {
        var alt = sb.textContent, txt = Z ? HW.exportMd(Z) : "";
        function weiter() { sb.textContent = "Geht hier nicht – ich öffne die Sicherung"; setTimeout(function () { sb.textContent = alt; F.offen = false; location.hash = "#mitnehmen"; zeichneChat(); }, 1400); }
        try { navigator.clipboard.writeText(txt).then(function () { sb.textContent = "Kopiert. Füg es jetzt an einem sicheren Ort ein"; setTimeout(function () { sb.textContent = alt; }, 3000); }, weiter); } catch (e) { weiter(); }
      });
      return sb;
    }
    return knopf(kn.titel, function () {
      if (kn.tun === "wissen") { var e = HWW.finde(kn.wert); W.suche = e ? e.titel : ""; location.hash = "#wissen"; }
      else if (kn.tun === "rat") { if (kn.wert) { R.frage = kn.wert; } location.hash = "#rat"; }
      else if (kn.tun === "frei") { sende("KI einschalten"); }
      else if (kn.tun === "anmelden") { starteAnmeldung(); }
      else if (kn.tun === "link") { try { var w = window.open(kn.wert, "_blank", "noopener"); if (!w) { location.href = kn.wert; } } catch (e) { location.href = kn.wert; } }
      else if (kn.tun === "aussehen") { try { var av = JSON.parse(kn.wert); Z.ansicht = av[0] || {}; Z.farbe = av[1]; sichern(); zeichne(true); } catch (e) {} }
      else if (kn.tun === "paket") { PK.oeffne(kn.wert); location.hash = "#wissen"; }
      else if (kn.tun === "ki") { location.hash = "#ki"; }
      else if (kn.tun === "belege") { F.zwang = "belege"; sende(kn.wert); }      // nur diese eine Frage mit Datenbanksuche
      else if (kn.tun === "frage") { sende(kn.wert); }
      else if (kn.tun === "pruefer" || (kn.tun === "werkzeug" && kn.wert === "text")) { location.hash = "#pruefer"; }
      else if (kn.tun === "werkzeug") { WZ.reiter = kn.wert; location.hash = "#werkzeuge"; }
      else if (kn.tun === "projekt") { location.hash = "#projekt"; }
      else if (kn.tun === "neu") { sende("Neues Projekt"); }
      else if (kn.tun === "quellen") { location.hash = "#quellen"; }
    }, "klein");
  }
  // ============================================================ Der Chat: immer erreichbar, steuert die ganze App
  /* KI-Auswahl im Startfeld: Standard „Alle KIs“ – die Steuerzentrale nutzt alle, wie es passt. Aufklappen = einzelne abwaehlen. */
  var KI_PANEL = false, START_ENTWURF = "";
  function kiFreundlich(v) {
    var n = String(v.name || v.id), teile = n.split(" · "), m = teile[1] || "";
    if (v.gruppe === "frei") { return teile[0]; }
    if (!m) { return teile[0]; }
    m = m.replace(/^[^\/]*\//, "").replace(/:free$/, "").replace(/[-_]/g, " ").replace(/\binstruct\b|\bpreview\b|\bit\b/gi, "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    return m.charAt(0).toUpperCase() + m.slice(1) + (teile[0] === "OpenRouter" ? "" : " (" + teile[0] + ")");
  }
  function kiWahl() {
    var E = HWK.einstellungen(), gruppen = {}, liste = [];
    HWK.alle().forEach(function (v) {
      if (v.gruppe === "frei" && !E.frei) { return; }
      if (v.art === "webllm" && !E.webllm) { return; }
      if (v.art === "chrome" && !(v.status && v.status.ok === true)) { return; }
      var key = v.dienst || v.id;
      if (gruppen[key]) { return; }
      gruppen[key] = { id: key, name: kiFreundlich(v), an: E.schalter[key] !== undefined ? !!E.schalter[key] : v.an !== false };
      liste.push(gruppen[key]);
    });
    var an = liste.filter(function (x) { return x.an; }).length;
    return { liste: liste, gesamt: liste.length, an: an,
      text: !liste.length ? "KI verbinden" : an === liste.length ? (liste.length === 1 ? liste[0].name : "Alle KIs") : an === 0 ? "KI aus" : an + " von " + liste.length + " KIs" };
  }
  function kiPanel(kw, danach) {
    danach = danach || function () { zeichne(true); };
    var teile = [schalter("ki-alle", "Alle KIs", el("span", { "class": "leise klein-text block", text: "TARAMAX wählt selbst, welche gerade am besten passt – oder lässt mehrere zusammenarbeiten." }), kw.an === kw.gesamt,
      function (an) { kw.liste.forEach(function (x) { HWK.schalte(x.id, an); }); danach(); })];
    teile[0].className += " ki-alle";
    kw.liste.forEach(function (x, i) { teile.push(schalter("ki-w-" + i, x.name, null, x.an, function (an) { HWK.schalte(x.id, an); danach(); })); });
    teile.push(el("button", { type: "button", "class": "nur-text", id: "ki-weitere", text: "Weitere KI verbinden", klick: kiVerbinden }));
    return el("div", { "class": "ki-panel", id: "ki-panel" }, teile);
  }
  /* Dieselbe Auswahl als Blatt (im Chat): Schalter wirken sofort, „Fertig“ schliesst. */
  function kiBlatt() {
    schliesseBlatt();
    var kw = kiWahl(), huelle = el("div", { "class": "blatt-huelle", id: "blatt", role: "dialog", "aria-modal": "true", "aria-label": "KIs" });
    var panel = kiPanel(kw, function () { kiBlatt(); if (F.offen) { zeichneChat(); } });
    huelle.appendChild(el("div", { "class": "blatt" }, [el("div", { "class": "blatt-griff" }), el("strong", { "class": "blatt-titel", text: "Welche KIs sollen mithelfen?" }), panel,
      el("button", { type: "button", "class": "blatt-knopf haupt", id: "ki-fertig", text: "Fertig", klick: function () { schliesseBlatt(); if (F.offen) { zeichneChat(); } } })]));
    huelle.addEventListener("click", function (e) { if (e.target === huelle) { schliesseBlatt(); if (F.offen) { zeichneChat(); } } });
    document.body.appendChild(huelle);
  }
  /* Ein Tipp: auf der Webadresse direkt „Mit Google anmelden“ (OpenRouter), sonst der bekannte Weg im Chat. */
  function kiVerbinden() {
    if (ARTEFAKT) { oeffneChat("Welche KIs kann ich hier nutzen?"); return; }
    var k = [];
    if (!HWK.einstellungen().frei) { k.push({ titel: "Ohne Anmeldung: kostenlose KIs nutzen", haupt: true, tun: function () { HWK.setze("frei", true); HWV.entscheide(Z, "ki", true); sichern(); KI_PANEL = true; zeichne(true); hinweis("Kostenlose KIs sind an. Deine Fragen gehen jetzt an KI-Dienste im Internet."); } }); }
    if (webAdresse()) { k.push({ titel: "Eigenes Konto bei OpenRouter (für Fortgeschrittene)", tun: function () { starteAnmeldung(); } }); }
    else { k.push({ titel: "Mit Google verbinden", haupt: true, tun: function () { oeffneChat("Mit Google verbinden"); } }); }
    k.push({ titel: "Meine eigene KI-App benutzen (Gemini, ChatGPT …)", tun: function () { location.hash = "#rat"; } });
    blatt(webAdresse() ? "Kostenlose KIs gehen sofort, ohne Konto. Deine Fragen und Notizen gehen dann an KI-Dienste im Internet." : "KI dazuholen: Deine Fragen und Notizen gehen dann an KI-Dienste im Internet.", k);
  }
  /* Betreiber-Angaben fuer das Impressum (leer = noch nicht eingetragen). */
  var BETREIBER = "";
  /* Kleine Uebungen zum Zitieren: feste Loesungen, nichts erfunden (nur Regeln, keine echten Quellen). */
  var UEBUNGEN = [
    ["Was fehlt hier? „Bienen bestäuben etwa ein Drittel unserer Nahrungspflanzen.“ – So steht der Satz in deiner Arbeit, ohne alles.", "Die Quelle! Wer hat das herausgefunden? Hinter den Satz gehört ein Beleg, zum Beispiel (Nachname, Jahr, S. Seite). Zahlen und Fakten von anderen brauchen immer eine Quelle."],
    ["Wörtlich oder in eigenen Worten? Du schreibst: Laut Müller sind Bienen für die Landwirtschaft unverzichtbar (Müller, 2020). Bei Müller steht: „Ohne Bienen bricht die Landwirtschaft zusammen.“", "In eigenen Worten (eine Paraphrase) – darum keine Anführungszeichen. Ein Beleg braucht es trotzdem. Viele Fächer wollen auch hier die Seitenzahl: (Müller, 2020, S. 12)."],
    ["Was ist falsch? „Bienen sind wichtig“ (Müller 2020). – Der Satz steht bei Müller genau so.", "Bei einem wörtlichen Zitat gehört die Seitenzahl dazu: „Bienen sind wichtig“ (Müller, 2020, S. 12). Ob ein Komma zwischen Name und Jahr kommt, hängt von deiner Zitierweise ab – bei APA ja."],
    ["Darf Wikipedia ins Literaturverzeichnis?", "Meist nicht. Wikipedia ist gut, um ein Thema zu verstehen und Stichwörter zu finden. Zitieren solltest du die Fachliteratur, auf die Wikipedia verweist – nachdem du sie selbst gelesen hast."],
    ["Du hast einen Gedanken aus einem Buch, aber ganz anders formuliert. Brauchst du einen Beleg?", "Ja. Auch fremde Gedanken in eigenen Worten brauchen eine Quelle. Ohne Beleg wäre es ein Plagiat – selbst wenn kein Wort gleich ist."]];
  /* Aussehen per Satz: nur gepruefte Werte (gestalten.js), sofort sichtbar, mit einem Tipp zurueck */
  var AUSSEHEN_AN = [], AUSSEHEN_K = "";
  function aussehenAnwenden() {
    var a = Z && Z.ansicht || {}, k = JSON.stringify([a, Z && Z.farbe]); if (k === AUSSEHEN_K) { return; } AUSSEHEN_K = k; var w = HWD.werte({ grund: a.grund, farbe: Z && Z.farbe, art: a.art, ecken: a.ecken, luft: a.luft }), st = document.documentElement.style, n;
    AUSSEHEN_AN.forEach(function (x) { st.removeProperty(x); }); AUSSEHEN_AN = Object.keys(w.v); for (n in w.v) { st.setProperty(n, w.v[n]); } if (!w.v["--marker"]) { farbeSetzen(); } st.colorScheme = w.hell ? "light" : ""; document.documentElement.className = document.documentElement.className.replace(/\bg-(rund|eckig|eng|weit)\b/g, "").trim() + (w.klassen.length ? " " + w.klassen.join(" ") : ""); var m = document.querySelector('meta[name="theme-color"]'); if (m) { m.setAttribute("content", w.v["--grund"] || "#1b1a17"); }
  }
  function gestalte(text, o) {
    var vor = JSON.stringify([Z.ansicht || null, Z.farbe || ""]); F.offen = true; F.entwurf = ""; F.warte = null; F.verlauf.push({ role: "user", content: text });
    function sag(t, kn) { F.verlauf.push({ role: "assistant", content: t, meta: { wissen: true, kern: { art: "befehl", sicher: true, knoepfe: kn || [] } } }); }
    function setz(x) { var a = Z.ansicht = Z.ansicht || {}; if (x.farbe) { Z.farbe = x.farbe; } ["schrift", "art", "ecken", "luft", "grund"].forEach(function (k) { if (x[k]) { a[k] = x[k]; } }); sichern(); sag("Gemacht: " + HWD.sag(x) + ".", [{ titel: "Zurück", tun: "aussehen", wert: vor }]); }
    if (o.zurueck) { Z.ansicht = {}; Z.farbe = ""; sichern(); sag("Es sieht wieder aus wie am Anfang.", [{ titel: "Doch nicht", tun: "aussehen", wert: vor }]); zeichne(true); return; }
    if (!o.unklar) { setz(o); zeichne(true); return; }
    if (!HWK.kandidaten().length) { sag("Sag mir genauer, was anders sein soll. Zum Beispiel: „Mach die Knöpfe grün“, „heller Hintergrund“, „größere Schrift“ oder „mehr Abstand“."); zeichne(true); return; }
    F.laeuft = true; F.status = "Ich überlege, wie das aussehen könnte …"; F.verlauf.push({ role: "assistant", content: "", meta: {} }); zeichneChat(); var platz = F.verlauf.length - 1;
    HWK.frage([{ role: "user", content: HWD.auftrag(text, { farbe: Z.farbe, ansicht: Z.ansicht }) }], { maxVersuche: 3, rahmen: false }).then(function (r) { var m = /\{[\s\S]*\}/.exec(r.text), j = null; try { j = JSON.parse(m[0]); } catch (e) {} return HWD.pruefe(j); }, function () { return null; }).then(function (x) { F.verlauf.splice(platz, 1); F.laeuft = false; F.status = ""; if (x) { setz(x); } else { sag("Das konnte ich nicht umsetzen. Sag es bitte genauer, zum Beispiel: „Mach die Knöpfe grün“ oder „heller Hintergrund“."); } zeichne(true); });
  }
  /* Selbst gebaute Werkzeuge: abgeschotteter Rahmen ohne Zugriff auf TARAMAX und ohne Netz */
  var WE = { id: "", weg: "" };
  window.addEventListener("message", function (e) { var f = document.getElementById("wz-rahmen"), d = e.data, w; if (!f || e.source !== f.contentWindow || !d || d.wz !== 1 || typeof d.d !== "object") { return; } w = LR.daten().werkzeuge.filter(function (x) { return x.id === WE.id; })[0]; if (w && JSON.stringify(d.d).length < 200000) { w.daten = d.d; LR.sichern(); } });
  function zeigeWerkzeug() {
    var l = LR.daten().werkzeuge, w = l.filter(function (x) { return x.id === WE.id; })[0], out = [];
    if (w) { var f = el("iframe", { id: "wz-rahmen", "class": "wz-rahmen", title: w.name, sandbox: "allow-scripts" }); f.srcdoc = window.FBApp.mitSpeicher(w.code, w.daten, Z.ansicht && Z.ansicht.schrift || 1); out.push(el("h2", { text: w.name }), f, el("div", { "class": "zeile" }, [knopf("Ändern", function () { var a = zeigeAblauf("werkzeug", w.idee, "Was soll anders sein? Schreib es dazu."); a.offen = true; zeichneChat(); }, "klein"), knopf(WE.weg === w.id ? "Wirklich löschen?" : "Löschen", function () { if (WE.weg !== w.id) { WE.weg = w.id; this.textContent = "Wirklich löschen?"; return; } LR.daten().werkzeuge = l.filter(function (x) { return x !== w; }); LR.sichern(); WE.id = WE.weg = ""; location.hash = "#bereiche"; }, "leicht")]), el("p", { "class": "leise klein-text", text: "Von einer KI gebaut und von mir ausprobiert. Rechne Wichtiges einmal nach." })); return out; }
    out.push(el("p", { "class": "leise", text: "Schreib mir, was du brauchst, zum Beispiel „Bau mir einen Notenrechner“." })); l.forEach(function (x) { out.push(el("button", { type: "button", "class": "lern-zeile", klick: function () { WE.id = x.id; zeichne(); } }, [el("span", { "class": "zeile-titel", text: x.name }), el("span", { "class": "zeile-unter", text: x.idee.slice(0, 90) })])); }); out.push(knopf("Neues Werkzeug", function () { zeigeAblauf("werkzeug", "", "So gehe ich vor:"); }, "haupt")); return out;
  }
  function schriftAnwenden() {
    aussehenAnwenden();
    var f = Z && Z.ansicht && Z.ansicht.schrift || 1;
    try { document.documentElement.style.zoom = f === 1 ? "" : String(f); document.documentElement.style.setProperty("--zoom", String(f)); } catch (e) {}
  }
  function plaketteMerken() {
    try { if (/\.netlify\.app$/i.test(location.hostname) || document.querySelector("script[data-nf-variant]")) { document.documentElement.className += /plakette/.test(document.documentElement.className) ? "" : " plakette"; } } catch (e) {}
  }
  plaketteMerken(); window.addEventListener("load", plaketteMerken);
  function oeffneChat(text) { F.offen = true; zeichneChat(); if (text) { setTimeout(function () { sende(text); }, 0); } else { setTimeout(function () { fokus("f-frage"); }, 30); } }
  function schliesseChat() { F.offen = false; F.schwarmAufgabe = ""; zeichneChat(); }
  function bausteinName(id) { var b = HWV.finde(id); return b ? b.name : id; }
  /* Verbesserungsvorschlaege bleiben auf dem Geraet (in der Zentrale, also auch in jeder Sicherung). Verschickt wird nichts. */
  function merkeVorschlag(text, woher) {
    if (!Z) { return; }
    if (!Z.vorschlaege) { Z.vorschlaege = []; }
    Z.vorschlaege.push({ datum: heute(), text: String(text).slice(0, 2000), woher: woher || "chat", version: APP_VERSION });
    sichern();
  }
  function vorschlagWeg() {
    return "Er bleibt auf deinem Gerät. Mit „Sicherung kopieren“ kannst du ihn zusammen mit allem anderen weitergeben.";
  }
  // ============================================================ Lenken: einfache Sätze steuern TARAMAX, auch ganz ohne KI
  function letzteArbeit() { var l = LR.daten().arbeiten; return l.filter(function (x) { return HWA.schritt(x)[0] !== "fertig"; })[0] || l[0] || null; }
  function arbeitName(a) { return a.titel || a.frage || a.idee || "Arbeit"; }
  function arbeitKnopf(a, titel, schritt) { return { titel: titel || "Öffnen", tun: "arbeit", wert: a.id, schritt: schritt || 0 }; }
  function woerterVon(a) { return a.kapitel.reduce(function (n, k) { return n + ((k.text || "").match(/\S+/g) || []).length; }, 0); }
  function keineArbeit() { return befehlAntwort("Du hast noch keine Arbeit angefangen. Schreib mir einfach, worüber du schreiben musst. Zum Beispiel: Ich brauche ein Referat über Haie."); }
  function schuleMerken() { HWV.bereit(Z).funktionen["frage:wofuer"] = "schule"; sichern(); }
  function studiumFrage(vor) {
    HWV.bereit(Z).funktionen["frage:studium"] = "gefragt"; sichern();
    return befehlAntwort((vor ? vor + "\n\n" : "") + "Kurze Frage nebenbei: Was studierst du, und wo? Dann halte ich mich an die Regeln dort.", [{ titel: "Überspringen", tun: "frage", wert: "Überspringen" }], { art: "studium" });
  }
  function studiumMerken(text) {
    var r = HWSTU.studium(text), f = HWV.bereit(Z).funktionen, p = Z.profil;
    if (r.schule) { schuleMerken(); return befehlAntwort("Alles klar, du gehst zur Schule. Dann lasse ich alles weg, was nur für die Uni ist."); }
    if (r.leer || (!r.fach && !r.hochschule)) { return befehlAntwort("Okay, kein Problem."); }
    uniSetzen((r.hochschule || p.hochschule || "").slice(0, 120), (r.fach || p.studiengang || "").slice(0, 120), p.fakultaet || "");
    if (r.genau) { p.schwerpunkte = [r.genau.slice(0, 300)]; } f["frage:wofuer"] = "studium"; f["frage:studium"] = "gefragt"; HWV.entscheide(Z, "uni", true); sichern();
    return befehlAntwort("Gemerkt: " + [r.fach, r.hochschule, r.genau].filter(Boolean).join(", ") + ". Stimmt etwas nicht, schreib es mir einfach noch einmal.");
  }
  function lenke(text, warte) {
    var D = LR.daten(), a = letzteArbeit(), t = trim(text), r, n, kiDa = HWK.kandidaten().length > 0 && !(F.kiPauseBis > Date.now());
    function selbst(neu) { setTimeout(function () { sende(neu, true); }, 0); return true; }
    if (warte && warte.art === "studienseite") {
      var jn0 = HWS.jaNein(t) || (/^nein\b|nicht mein/i.test(t) ? "nein" : /^ja\b/i.test(t) ? "ja" : ""), ss0 = Z.profil.studienseite;
      if (jn0 && ss0) { if (jn0 === "ja") { ss0.ja = true; sichern(); return befehlAntwort("Gut. Dann weiß ich jetzt, wo dein Studiengang steht: „" + ss0.titel + "“. Fragen zu Zulassung, Fristen oder Modulen sehe ich dort für dich nach."); } Z.profil.studienseite = null; sichern(); return befehlAntwort("Okay, die Seite nehme ich nicht. Schreib mir, wie dein Studiengang genau heißt, zum Beispiel: „Ich studiere Gestaltung.“ Dann suche ich neu."); }
      warte = null;
    }
    var frei = !warte || warte.art === "ja";          // ein offenes „Soll ich …?“ hält nichts auf
    if (frei && /^(bitte )?(das )?grundwissen (herunterladen|runterladen|laden|holen)[.!]?$|^(bitte )?(richte|stell|stelle) dich (bitte )?(neu )?(auf mein (studium|fach) )?(aus|ein)[.!]?$|^(bitte )?stell(e)? dich (neu )?auf mein (studium|fach) ein[.!]?$|^neu (ausrichten|einstellen)[.!]?$/i.test(t)) { setTimeout(einstellStart, 0); return true; }
    if (frei && /\bwas wei(ß|ss)t du (alles |schon |denn |eigentlich |so )*((über|ueber|von) (mich|mir|mein\w* (studium|fach|hochschule|uni|arbeit))|noch von mir)|\bwas hast du (dir )?(alles |schon )?((über|ueber) mich |von mir )?gemerkt\b|\bkennst du (mich|mein (fach|studium))\b|^(was|wo) studiere ich\b|^wer bin ich\b/i.test(t)) { return wasIchWeiss(); }
    if (frei && !HWS.jaNein(t)) { var mk = /^(?:bitte )?merk(?:e)? dir(?: bitte)?[,:]? (?:dass |das |folgendes: ?)?(.{8,220})$/i.exec(t); if (mk && !/\?\s*$/.test(t)) { var mr = trim(mk[1]).replace(/[.!]+$/, ""); if (/^(?:bitte )?merk(?:e)? dir(?: bitte)?[,:]? dass /i.test(t)) { mr = "Denk daran, dass " + mr; } mr = mr.charAt(0).toUpperCase() + mr.slice(1); Z.vorlieben = (Z.vorlieben || []).filter(function (v) { return v.regel !== mr; }); Z.vorlieben.push({ regel: mr, bereich: "", seit: heute() }); if (Z.vorlieben.length > 24) { Z.vorlieben.shift(); } sichern(); return befehlAntwort("Gemerkt: „" + mr + "“\n\nDanach richte ich mich ab jetzt überall. Du findest es im Menü unter „Mein Studium“, Gedächtnis. Dort kannst du es auch wieder löschen.", [{ titel: "Gedächtnis ansehen", tun: "geh", wert: { z: "kennen" } }]); } }
    if (frei && !HWS.jaNein(t)) { var vg = vorgabeAusSatz(t); if (vg) { return vg; } var gl = lerneAusSatz(t); if (gl) { return gl; } }
    if (frei) { var fx = HWLENK.fest(t); if (fx) { if (fx.wort) { fx.typ = HWS.typVon(fx.wort.toLowerCase().replace(/é/g, "e")) || (/referat|vortrag/i.test(fx.wort) ? "referat" : ""); } return fx.tun ? fuehreAus(fx) : befehlAntwort(fx.text, fx.knoepfe); } }
    if (warte && warte.art === "studium") { if (/\?\s*$/.test(t) || t.split(/\s+/).length > 14 || HWLENK.lies(t)) { warte = null; } else { return studiumMerken(t); } }
    if (warte && warte.art === "lenk-text") {
      if (HWS.jaNein(t) === "nein" || /^(abbrechen|doch nicht|egal|nichts)$/i.test(t)) { return befehlAntwort("Okay."); }
      if (t.length < 40) { return befehlAntwort("Das ist sehr kurz. Füg bitte den ganzen Text ein.", [], warte); }
      if (!kiDa) { return befehlAntwort("Dafür brauche ich die KI, und die antwortet gerade nicht. Versuch es gleich noch einmal."); }
      return selbst(HWLENK.auftrag(warte.was, t.slice(0, 12000)));
    }
    if (warte && warte.art === "karte-vorn") { if (t.length < 2) { return befehlAntwort("Schreib bitte die Frage für die Vorderseite.", [], warte); } return befehlAntwort("Und was ist die Antwort?", [], { art: "karte-hinten", f: t.slice(0, 400) }); }
    if (warte && warte.art === "karte-hinten") {
      var k = HWL.neu({ f: warte.f, a: t.slice(0, 1200) }, "eigen", Date.now()); if (!D.karten.some(function (y) { return y.id === k.id; })) { D.karten.push(k); } LR.sichern();
      return befehlAntwort("Gespeichert. Die Karte liegt jetzt bei „Lernen“.", [{ titel: "Noch eine Karte", tun: "frage", wert: "Ich will eine neue Karteikarte selbst schreiben" }, { titel: "Jetzt lernen", tun: "geh", wert: { z: "lernen" } }]);
    }
    if (warte && warte.art === "themawahl") { n = parseInt(t, 10); var idee = n >= 1 && n <= warte.liste.length && /^\d\.?$/.test(t) ? warte.liste[n - 1] : ""; if (idee) { return fuehreAus({ tun: "projekt", titel: idee.replace(/[?.!]+$/, "").slice(0, 120), typ: "" }); } warte = null; }
    if (warte) { return null; }
    if (!warte && HWLENK.orga(t)) { if (hochschulFrage(t, t)) { F.entwurf = ""; return true; } return orgaAntwort(t); }
    r = HWLENK.lies(t); if (!r) { return null; }
    switch (r.tun) {
    case "frage": return selbst(r.text);
    case "einfacher":
      if (!F.verlauf.some(function (m) { return m.role === "assistant" && String(m.content).length > 40; })) { return befehlAntwort("Gern. Was soll ich einfacher erklären? Schreib mir das Wort, oder füg den Text hier ein."); }
      return kiDa ? null : befehlAntwort("Dafür brauche ich die KI, und die antwortet gerade nicht. Versuch es gleich noch einmal.");
    case "neu": F.verlauf = []; F.kern = null; F.thema = ""; zeichneChat(); return true;
    case "name": Z.profil.name = r.name; sichern(); return befehlAntwort("Schön, " + r.name + ". Das merke ich mir.");
    case "schule": schuleMerken(); return befehlAntwort("Alles klar, du gehst zur Schule. Dann lasse ich alles weg, was nur für die Uni ist.");
    case "studium": return studiumMerken(t);
    case "schreiben": return befehlAntwort("Gern! Worüber? Schreib mir das Thema in ein paar Wörtern. Zum Beispiel: Referat über Haie.", [], { art: "titel" });
    case "weiter": if (!a) { return keineArbeit(); } arbeitAuf(a.id); return true;
    case "word":
      if (!a) { return keineArbeit(); } if (woerterVon(a)) { arbeitAuf(a.id, 4); return true; }
      return befehlAntwort("„" + arbeitName(a) + "“ hat noch keinen Text. Schreib zuerst ein Kapitel, dann gibt es die Word-Datei.", [arbeitKnopf(a, "Zum Schreiben", 3)]);
    case "umfang":
      n = Math.max(10, Math.ceil(r.woerter / r.tage / 10) * 10);
      return befehlAntwort((r.seiten ? r.seiten + " Seiten sind etwa " + r.woerter + " Wörter. " : "") + "Bei " + r.tage + " Tagen sind das rund " + n + " Wörter am Tag. Das " + (n <= 150 ? "ist etwa ein Absatz" : "sind etwa " + Math.round(n / 120) + " Absätze") + " täglich." + (r.seiten ? " (Gerechnet mit 300 Wörtern pro Seite.)" : ""));
    case "woerter":
      if (!a) { return keineArbeit(); } n = woerterVon(a);
      return befehlAntwort(n ? "„" + arbeitName(a) + "“ hat jetzt " + n + (n === 1 ? " Wort." : " Wörter.") : "„" + arbeitName(a) + "“ hat noch keinen Text.", [arbeitKnopf(a, "Öffnen")]);
    case "seiten":
      if (!a) { return keineArbeit(); } if (!woerterVon(a)) { return befehlAntwort("„" + arbeitName(a) + "“ hat noch keinen Text. Darum fehlt auch noch keine Seitenzahl.", [arbeitKnopf(a, "Öffnen")]); }
      n = (HWA.zusammen(a, HW, Z.profil.profil_id).match(/\?\?/g) || []).length;
      return befehlAntwort(n ? "An " + n + (n === 1 ? " Stelle" : " Stellen") + " steht noch „??“. Dort fehlt die Seitenzahl. Schlag sie in der Quelle nach und trag sie im Text ein." : "Ich finde keine Stelle ohne Seitenzahl.", [arbeitKnopf(a, "Zur Arbeit", 3)]);
    case "loeschen":
      if (!a) { return keineArbeit(); }
      return befehlAntwort("Ich lösche nichts von selbst, damit nichts verloren geht. So geht es: Öffne die Arbeit, geh zum letzten Schritt, tippe auf „Mehr“ und dann auf „Arbeit löschen“.", [{ titel: "Meine Arbeiten", tun: "geh", wert: { z: "werkstatt", u: { id: "" } } }]);
    case "sichern": return befehlAntwort("Deine Sachen liegen nur auf diesem Gerät. So nimmst du sie mit: Auf dem alten Gerät machst du eine Sicherung als Datei. Auf dem neuen Gerät liest du diese Datei wieder ein.", [{ titel: "Daten sichern", tun: "geh", wert: { z: "mitnehmen" } }]);
    case "langsam": return befehlAntwort("Die kostenlose KI teilen sich viele Leute. Darum macht sie manchmal eine kurze Pause. Deine Arbeit geht dabei nicht verloren. Schneller wird es, wenn du dich kostenlos mit Google anmeldest.", [{ titel: "Schneller machen", tun: "geh", wert: { z: "ki" } }]);
    case "regeln":
      if (istSchule()) { return befehlAntwort("Frag am besten deine Lehrerin oder deinen Lehrer, was gilt. Schreib es mir dann, und ich halte mich daran."); }
      if (Z.profil.hochschule) { return befehlAntwort("Die Regeln von „" + Z.profil.hochschule + "“ sammle ich für dich.", [{ titel: "Regeln ansehen", tun: "geh", wert: { z: "uni" } }]); }
      return studiumFrage("Dafür muss ich wissen, wo du studierst.");
    case "karte": return befehlAntwort("Gern. Was soll vorn auf der Karte stehen? Schreib die Frage.", [], { art: "karte-vorn" });
    case "abfragen":
      if (D.karten.length) { F.offen = false; if (LR.faellig() && LR.uebe()) { WG.geh("lernen", { sicht: "ueben" }); } else { WG.geh("lernen"); } return true; }
      return befehlAntwort("Gern. Dafür brauche ich etwas zum Lernen: ein Foto, eine PDF oder einen Text von dir. Daraus mache ich Karten und frage dich ab.", [{ titel: "Unterlagen auswählen", tun: "geh", wert: { z: "lernen" } }, { titel: "Karte selbst schreiben", tun: "frage", wert: "Ich will eine neue Karteikarte selbst schreiben" }]);
    case "arbeitFrage":
      var th = r.thema.toLowerCase(), da = D.arbeiten.filter(function (x) { return arbeitName(x).toLowerCase().indexOf(th) >= 0 || String(x.idee || "").toLowerCase().indexOf(th) >= 0; })[0];
      if (!da) { da = HWA.neu({ idee: r.thema.charAt(0).toUpperCase() + r.thema.slice(1), typ: istSchule() ? "referat" : "hausarbeit" }, Date.now()); D.arbeiten.unshift(da); LR.sichern(); }
      arbeitAuf(da.id, 1); return true;
    case "thema":
      if (kiDa) { return selbst("Schlag mir drei gute, einfache Themen für eine Arbeit im Fach " + r.fach + " vor. Nummeriere sie. Je ein kurzer Satz, ohne Fachwörter."); }
      var li = HWID.einfach("w-neu", r.fach).slice(0, 3);
      return befehlAntwort("Drei Ideen für " + r.fach + ":\n\n" + li.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") + "\n\nSchreib mir die Nummer oder dein eigenes Thema.", [], { art: "themawahl", liste: li });
    case "arbeiten":
      if (!a) { return keineArbeit(); } n = D.arbeiten.length;
      if (n === 1) { return befehlAntwort("Du hast eine Arbeit: „" + arbeitName(a) + "“.", [arbeitKnopf(a, "Öffnen")]); }
      return befehlAntwort("Du hast " + n + " Arbeiten. Die letzte ist „" + arbeitName(a) + "“.", [arbeitKnopf(a, "Weiter mit der letzten"), { titel: "Alle zeigen", tun: "geh", wert: { z: "werkstatt", u: { id: "" } } }]);
    case "text":
      var lang = ""; F.verlauf.slice(-4).forEach(function (m) { if (String(m.content).length >= 200 && !(m.meta && m.meta.befehl)) { lang = String(m.content); } });
      if (lang && /\b(daraus|davon|diesen|diesem|dieses|das|den)\b/i.test(t)) { return kiDa ? selbst(HWLENK.auftrag(r.was, lang.slice(0, 12000))) : befehlAntwort("Dafür brauche ich die KI, und die antwortet gerade nicht. Versuch es gleich noch einmal."); }
      return befehlAntwort(r.bitte, [], { art: "lenk-text", was: r.was });
    }
    return null;
  }
  /* Fragen, die nur die eigene Hochschule beantwortet: ehrlich sagen, wo es steht, und den Weg dorthin anbieten. */
  function orgaAntwort(t) {
    var p = (Z && Z.profil) || {}, hs = trim(p.hochschule || ""), wer = [hs, trim(p.studiengang || ""), trim(p.abschluss || "")].filter(Boolean).join(" ");
    return befehlAntwort("Das legt deine Hochschule selbst fest" + (hs ? " (" + hs + ")" : "") + ". Verlässlich steht es nur auf ihrer Seite. " + (!hs ? "Trag deine Hochschule im Menü unter „Mein Studium“ ein, dann sehe ich auf ihren Seiten für dich nach." : navigator.onLine === false ? "Ohne Internet kann ich dort gerade nicht nachsehen." : "Gerade läuft noch etwas anderes. Frag mich gleich noch einmal, dann sehe ich auf ihren Seiten nach."),
      [{ tun: "netz", titel: "Im Internet nachsehen", wert: "https://duckduckgo.com/?q=" + encodeURIComponent(trim(wer + " " + t).slice(0, 160)) }, { tun: "sag", titel: "Allgemein erklären", wert: "Erkläre mir kurz und allgemein, wie das an deutschen Hochschulen meist geregelt ist: " + t.slice(0, 300) + " Sag deutlich dazu, dass die genauen Regeln nur bei meiner Hochschule stehen, und erfinde keine Zahlen oder Fristen." }]);
  }
  function befehlAntwort(text, knoepfe, warte) { return { text: text, knoepfe: knoepfe || [], warte: warte || null }; }
  /* Fuehrt einen Steuerbefehl aus (aus dem Chat, aus einer Ja-Antwort oder aus dem Vorschlag einer KI). Alles ist umkehrbar; nur das Einschalten freier Internet-KIs fragt vorher. */
  function fuehreAus(bf) {
    var pr = laufendesProjekt(), b, name;
    if (bf.tun === "unklar") {
      return befehlAntwort("Kein Problem! Erzähl mir einfach, worüber du gerade schreibst oder was dich interessiert. Oder tipp auf einen Vorschlag:", chatVorschlaege().map(function (v) { return { titel: v, tun: "frage", wert: v }; }));
    }
    if (bf.tun === "google" || bf.tun === "openrouter" || bf.tun === "kiwahl" || bf.tun === "gemini") {
      if (ARTEFAKT) { return befehlAntwort("Hier in Claude bin ich schon mit Claude als KI verbunden. Ein Google-Konto kannst du in der Datei- oder Web-Version von TARAMAX verbinden."); }
      var g = bf.tun === "gemini";          // Standard ist OpenRouter (Anmeldung mit Google, viele KIs); Gemini direkt nur auf ausdrücklichen Wunsch
      if (bf.tun === "kiwahl") {
        return befehlAntwort("Mit deinem eigenen Konto bekommst du stärkere KIs – kostenlos, nur für dich. Am einfachsten: Du meldest dich mit deinem Google-Konto bei OpenRouter an. Darüber laufen viele KIs, und ich suche die passenden selbst aus.",
          [{ titel: "Mit Google verbinden", tun: "frage", wert: "Mit Google verbinden" }]);
      }
      if (webAdresse() && !g) {
        return befehlAntwort("Ganz einfach: Tipp auf „Mit Google anmelden“. Du meldest dich dann mit deinem Google-Konto bei OpenRouter an – das ist ein Dienst, über den viele KIs laufen, einige davon kostenlos. Danach kommst du automatisch hierher zurück, und ich suche die passenden KIs selbst aus.\n\nDein Name und dein Gedankenarchiv gehen nur mit, wenn du es im Bereich „KI“ einschaltest. Kostenlos sind dort etwa 50 Fragen am Tag. Bei kostenlosen KIs können Anbieter deine Fragen auswerten – schreib also nichts Privates hinein.",
          [{ titel: "Mit Google anmelden", tun: "anmelden" }]);
      }
      var url = g ? "https://aistudio.google.com/apikey" : "https://openrouter.ai/settings/keys";
      return befehlAntwort((g ? "Achtung: Googles Bedingungen sehen die kostenlose Gemini-Schnittstelle nur für Entwickler vor. Für Apps, die Menschen in der EU nutzen, verlangt Google den bezahlten Zugang. Der saubere Weg ist „Mit Google verbinden“.\n\nWenn du es trotzdem willst:\n\n1. Tipp auf „Google-Seite öffnen“ und melde dich mit deinem Google-Konto an.\n2. Tipp dort auf „API-Schlüssel erstellen“ (englisch: „Create API key“).\n3. Kopier den Schlüssel (er beginnt mit „AIza“) und füg ihn hier im Chat ein."
          : "So verbindest du dein Google-Konto (dauert 2 Minuten):\n\n1. Tipp auf „Anmelden“ und melde dich bei OpenRouter mit „Continue with Google“ an. Über OpenRouter laufen viele KIs, einige kostenlos.\n2. Tipp auf „Create Key“ und gib ihm einen Namen, zum Beispiel TARAMAX.\n3. Kopier den Schlüssel (er beginnt mit „sk-or-“) und füg ihn hier im Chat ein.") +
        "\n\nDen Schlüssel speichere ich nur auf diesem Gerät. Ich schicke ihn nirgendwo anders hin, und er erscheint nicht im Chat. Dein Name und dein Gedankenarchiv gehen nur mit, wenn du es im Bereich „KI“ einschaltest. Bei der kostenlosen Nutzung " + (g ? "kann Google deine Fragen auswerten" : "können manche Anbieter deine Fragen auswerten") + " – schreib also nichts Privates hinein.\n\nFalls der Knopf nicht geht, öffne diese Adresse: " + url,
        [{ titel: g ? "Google-Seite öffnen" : "Anmelden", tun: "link", wert: url }]);
    }
    if (bf.tun === "trennen") {
      var weg2 = HWK.einstellungen().eigene.filter(function (v) { return /^konto-/.test(v.id); });
      if (!weg2.length) { return befehlAntwort("Es ist kein eigenes Konto verbunden."); }
      weg2.forEach(function (v) { HWK.eigeneLoeschen(v.id); }); sichern();
      return befehlAntwort("Getrennt. Der Schlüssel ist von diesem Gerät gelöscht. Im Konto bei " + weg2.map(function (v) { return v.name.split(" · ")[0]; }).join(" und ") + " kannst du ihn auch ganz löschen.");
    }
    if (bf.tun === "installieren") {
      if (ARTEFAKT || location.protocol !== "https:") { return befehlAntwort("Als App aufs Handy geht das, wenn du TARAMAX über seine Webadresse im Browser öffnest. Hier (als Datei oder in Claude) geht es leider nicht."); }
      var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      var istApp = (window.navigator.standalone === true) || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
      if (istApp) { return befehlAntwort("TARAMAX ist schon als App installiert. Es geht auch ohne Internet – nur KI und Bücher-Suche brauchen Netz."); }
      return befehlAntwort(ios ? "So kommt TARAMAX als App auf deinen Home-Bildschirm:\n\n1. Tipp auf das Teilen-Symbol (Viereck mit Pfeil nach oben). Fehlt es, öffne die Seite im Browser Safari.\n2. Dann geht eine Liste auf.\n3. Wähle „Zum Home-Bildschirm“ und tipp auf „Hinzufügen“.\n\nDann startet TARAMAX wie eine App – auch ohne Internet."
        : "So kommt TARAMAX als App auf dein Gerät:\n\n" + (handy() === "android" ? "1. Tipp im Browser auf das Menü (drei Punkte oder drei Striche).\n2. Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“." : /Macintosh/.test(navigator.userAgent) && !/Chrome|Firefox/.test(navigator.userAgent) ? "1. Klick oben in der Menüleiste auf „Ablage“.\n2. Wähle „Zum Dock hinzufügen“." : "Am Computer geht das mit Chrome oder Edge: Klick rechts in der Adresszeile auf das Installieren-Symbol, oder im Menü auf „App installieren“. In Firefox speicherst du TARAMAX einfach als Lesezeichen.") + "\n\nDann startet TARAMAX wie eine App – auch ohne Internet.");
    }
    if (bf.tun === "datenschutz") {
      var E2 = HWK.einstellungen(), kis = kiWahl().liste.filter(function (x) { return x.an; }).map(function (x) { return x.name; });
      var dt = "So gehe ich mit deinen Daten um – ehrlich und kurz:\n\n" +
        "• Alles, was du anlegst, speichere ich nur auf diesem Gerät (im Browser). Es gibt kein TARAMAX-Konto und keinen TARAMAX-Server, der deine Texte sammelt.\n" +
        (ARTEFAKT ? "• Hier in Claude antwortet Claude über dein Claude-Konto.\n" : kis.length ? "• Wenn du fragst, gehen deine Frage, dein Name und Notizen zur Arbeit an die eingeschalteten KI-Dienste: " + kis.join(", ") + "." + (orVerbindung() ? " Mit deinem OpenRouter-Konto fragt der KI-Schwarm mehrere kostenlose Modelle; manche Gratis-Modelle dürfen Anfragen zum Training nutzen." : "") + " Die Dienste haben eigene Regeln; manche speichern Anfragen. Abschalten: im Eingabefeld auf „Alle KIs“ tippen.\n" : "• Es ist keine Internet-KI eingeschaltet – deine Fragen bleiben auf dem Gerät.\n") +
        "• Wenn du Bücher oder Quellen suchst, gehen nur die Suchwörter an Literaturdatenbanken (z. B. Crossref).\n" +
        (location.protocol === "https:" ? "• Die Seite liegt bei einem Hoster (Netlify). Wie bei jeder Webseite sieht er beim Aufruf technische Daten wie deine IP-Adresse.\n" : "") +
        "• Schriften und alles andere sind eingebaut – beim Öffnen geht nichts an Google oder andere.\n\nLöschen: schreib „Alle meine Daten löschen“.";
      if (bf.impressum) { dt = (BETREIBER ? "Impressum:\n" + BETREIBER : "Ein Impressum ist noch nicht eingetragen. TARAMAX ist ein privates Projekt in der Testphase.") + "\n\n" + dt; }
      return befehlAntwort(dt, [{ titel: "Alle meine Daten löschen", tun: "frage", wert: "Alle meine Daten löschen" }]);
    }
    if (bf.tun === "allesloeschen") {
      return befehlAntwort("Das geht mit zwei Tipps: Öffne dein Profil und tipp ganz unten auf „Alles zurücksetzen“. Mach vorher eine Sicherung, falls du etwas behalten willst – gelöscht ist gelöscht.", [{ titel: "Profil öffnen", tun: "geh", wert: { z: "ich" } }]);
    }
    if (bf.tun === "alter") {
      return befehlAntwort("Ja! TARAMAX selbst kannst du in jedem Alter nutzen – ohne KI bleibt alles auf deinem Gerät.\n\nFür die Internet-KIs gilt: In Deutschland brauchst du unter 16 Jahren für solche Dienste meist die Erlaubnis deiner Eltern. Frag sie also kurz, bevor du „KI verbinden“ antippst. Und schreib nie Adresse, Telefonnummer oder Passwörter in den Chat.");
    }
    if (bf.tun === "mut") {
      return befehlAntwort("Das kenne ich – und es ist ganz normal. Fast alle fühlen sich vor einer großen Arbeit so.\n\nDas Geheimnis: Wir machen sie klein. Heute nur ein Schritt, fünf Minuten: Schreib mir in einem Satz, worum es gehen soll. Mehr nicht.\n\nDen Rest planen wir zusammen – Stück für Stück. Du musst das nicht allein schaffen.",
        [{ titel: "Ich habe eine Arbeit zu schreiben", tun: "frage", wert: "Ich habe eine neue Arbeit zu schreiben" }, { titel: "Hilf mir, ein Thema zu finden", tun: "frage", wert: "Hilf mir, ein Thema zu finden" }]);
    }
    if (bf.tun === "uebung") {
      var U2 = UEBUNGEN[(Z.uebungNr || 0) % UEBUNGEN.length]; Z.uebungNr = (Z.uebungNr || 0) + 1; sichern();
      return befehlAntwort("Übung " + Z.uebungNr + ": " + U2[0] + "\n\nÜberleg kurz – dann tipp auf „Lösung“.", [{ titel: "Lösung", tun: "frage", wert: "Lösung zu Übung " + Z.uebungNr }, { titel: "Nächste Übung", tun: "frage", wert: "Noch eine Übung" }]);
    }
    if (bf.tun === "loesung") {
      var nr2 = bf.nr || Z.uebungNr || 1, U3 = UEBUNGEN[(nr2 - 1) % UEBUNGEN.length];
      return befehlAntwort("Lösung zu Übung " + nr2 + ": " + U3[1], [{ titel: "Nächste Übung", tun: "frage", wert: "Noch eine Übung" }]);
    }
    if (bf.tun === "schrift") {
      var st = Z.ansicht || (Z.ansicht = {}), alt = st.schrift || 1;
      st.schrift = bf.mehr ? Math.min(1.45, Math.round((alt + 0.15) * 100) / 100) : 1;
      sichern(); schriftAnwenden();
      return befehlAntwort(bf.mehr ? (st.schrift >= 1.45 ? "Größer geht es nicht mehr. Du kannst auch mit zwei Fingern auseinanderziehen." : "So besser? Sag einfach nochmal „Schrift größer“, wenn es noch mehr sein soll.") : "Die Schrift ist wieder normal groß.");
    }
    if (bf.tun === "kineu") { F.kiPauseBis = 0; F.kiFehlt = 0; try { HWK.pruefeAlle(); } catch (e) {} return befehlAntwort("Okay, ab jetzt frage ich wieder die KIs. Stell deine Frage einfach nochmal."); }
    if (bf.tun === "testbericht") {
      var tb = schwarmBericht();
      if (!tb) { return befehlAntwort("Den Testbericht gibt es erst, wenn der KI-Schwarm läuft. Dafür brauchst du die Anmeldung mit Google bei OpenRouter.", [{ titel: "KI verbinden", tun: "frage", wert: "KI verbinden" }]); }
      var ok = dateiHerunterladen("TARAMAX-Schwarm-Testbericht-" + heute() + ".json", typeof tb === "string" ? tb : JSON.stringify(tb, null, 2));
      return befehlAntwort(ok ? "Der Testbericht ist gespeichert (Datei „TARAMAX-Schwarm-Testbericht-" + heute() + ".json“). Er enthält keinen Schlüssel. Du kannst ihn im AI-RMY-Projekt hochladen." : "Speichern hat hier nicht geklappt. Versuch es auf der Webadresse von TARAMAX.");
    }
    if (bf.tun === "kistatus") {
      var kand = HWK.kandidaten().length, pause = F.kiPauseBis && F.kiPauseBis > Date.now(), online = navigator.onLine !== false;
      var ks = ARTEFAKT ? "Hier in Claude antwortet Claude über dein Konto. Wenn nichts kommt, bist du vielleicht nicht angemeldet." :
        !online ? "Du bist gerade offline. Ohne Internet antworte ich selbst – so gut es geht." :
        !kand && (HWK.einstellungen().frei || HWK.einstellungen().eigene.length) ? "Die eingeschalteten KIs antworten gerade nicht – vermutlich überlastet oder ohne Verbindung. Ich probiere es gleich wieder; bis dahin antworte ich selbst." :
        !kand ? "Es ist keine KI eingeschaltet. Tipp im Eingabefeld auf „KI verbinden“ – ein Tipp genügt." :
        pause ? "Die Internet-KIs haben eben nicht geantwortet – sie sind wohl überlastet. Ich versuche es in " + Math.max(1, Math.round((F.kiPauseBis - Date.now()) / 60000)) + " Minuten wieder. Bis dahin antworte ich selbst." :
        "Es sind " + kand + " KIs bereit. Wenn eine nicht antwortet, nehme ich automatisch die nächste.";
      return befehlAntwort(ks, pause || (!kand && (HWK.einstellungen().frei || HWK.einstellungen().eigene.length)) ? [{ titel: "Jetzt nochmal versuchen", tun: "frage", wert: "KI nochmal versuchen" }] : []);
    }
    if (bf.tun === "kurz") {
      var KURZ = "Antworte kurz: höchstens drei, vier Sätze, ohne Einleitung und ohne Wiederholungen.";
      Z.vorlieben = (Z.vorlieben || []).filter(function (v) { return v.regel !== KURZ; });
      if (bf.an) { Z.vorlieben.push({ regel: KURZ, bereich: "antworten", seit: heute() }); sichern(); return befehlAntwort("Okay – ab jetzt antworte ich kürzer. Willst du wieder mehr, schreib „ausführlicher“."); }
      sichern();
      var letzteFrage = null; for (var lf = F.verlauf.length - 1; lf >= 0; lf--) { var vm = F.verlauf[lf]; if (vm.role === "user" && !/^(ausf|lang|mehr det|genauer|wieder normal|normal lang|bitte)/i.test(vm.content)) { letzteFrage = vm.content; break; } }
      var letzteA = F.verlauf.length ? F.verlauf[F.verlauf.length - 1] : null, warKI = letzteA && letzteA.role === "assistant" && letzteA.meta && !letzteA.meta.befehl && !letzteA.meta.wissen;
      if (letzteFrage && warKI && letzteFrage.split(/\s+/).length >= 3 && HWK.kandidaten().length > 0) { setTimeout(function () { F.zwang = "schnell"; sende(letzteFrage); }, 60); return befehlAntwort("Gern, ich erkläre es genauer."); }
      return befehlAntwort("Okay – ab jetzt antworte ich wieder ausführlicher.");
    }
    if (bf.tun === "startseite") {
      setTimeout(function () { schliesseChat(); if (seite() !== "start") { location.hash = "#start"; } }, 250);
      return befehlAntwort("Okay, zur Startseite.");
    }
    if (bf.tun === "ueberblick") {
      var lauf = Z.projekte.filter(function (x) { return x.status !== "fertig"; }), fert = Z.projekte.length - lauf.length, zeilen = [];
      lauf.forEach(function (x) {
        var b = x.bausteine || {}, ids = Object.keys(b), erl = ids.filter(function (k) { return b[k] === "erledigt" || b[k] === "entfaellt"; }).length;
        zeilen.push("• „" + x.titel + "“: " + erl + " von " + ids.length + " Schritten erledigt" + (x.frist ? ", Abgabe am " + HW.de(x.frist) : ""));
      });
      var g = (Z.gedanken || []).length, vs = (Z.vorschlaege || []).length;
      var txt = lauf.length ? "Dein Stand:\n" + zeilen.join("\n") : "Du hast noch keine laufende Arbeit.";
      txt += (fert ? "\n• Fertig: " + fert + (fert === 1 ? " Arbeit" : " Arbeiten") : "") + (g ? "\n• Gedanken gesammelt: " + g : "") + (vs ? "\n• Vorschläge für TARAMAX: " + vs : "");
      return befehlAntwort(txt, lauf.length ? [{ titel: "Wie geht es weiter?", tun: "frage", wert: "Wie geht es weiter?" }] : [{ titel: "Neue Arbeit", tun: "frage", wert: "Ich habe eine neue Arbeit zu schreiben" }]);
    }
    if (bf.tun === "vorschlag") {
      if (!bf.text) { return befehlAntwort("Gern! Was sollen wir an TARAMAX besser machen? Schreib es einfach in ein, zwei Sätzen – auch Kritik ist willkommen.", [], { art: "vorschlag" }); }
      merkeVorschlag(bf.text, "chat");
      return befehlAntwort("Danke! Dein Vorschlag ist gespeichert: „" + (bf.text.length > 140 ? bf.text.slice(0, 140) + " …" : bf.text) + "“\n\n" + vorschlagWeg());
    }
    if (bf.tun === "speichern") {
      var skn = [{ titel: "Sicherung kopieren", tun: "sicherung" }, { titel: "Sicherung laden", tun: "frage", wert: "Öffne die Sicherung" }];
      if (driveMoeglich()) { skn.unshift({ titel: DR.an ? "Online-Sicherung ansehen" : "Online sichern (Google Drive)", tun: "frage", wert: "Öffne die Sicherung" });
        if (bf.online) { return befehlAntwort(DR.an ? "Die Online-Sicherung ist an. " + driveText() : "Gern. Standard ist: alles bleibt auf diesem Gerät. Zusätzlich kann ich in deinem eigenen Google Drive sichern – in einem versteckten Ordner, den nur TARAMAX sieht. Dann ist alles auch auf einem anderen Gerät da. Tipp auf „Online sichern“ und dann auf „Mit Google verbinden“.", skn); } }
      if (dbGelesen) { return befehlAntwort("Du musst nichts tun: Ich speichere alles automatisch in deinem Claude-Konto. Wenn du TARAMAX auf einem anderen Gerät über denselben Link öffnest, ist alles da.\n\nWenn du ganz sicher gehen willst, mach ab und zu eine Sicherung.", skn); }
      var anleitung = "\n\nSo behältst du alles:\n1. Tipp auf „Sicherung kopieren“.\n2. Füg den Text dort ein, wo er bleibt – zum Beispiel in einer Notiz oder einer E-Mail an dich selbst.\n3. Beim nächsten Mal tippst du auf „Sicherung laden“ und fügst den Text wieder ein.";
      if (SPEICHER === OHNE_SPEICHER) { return befehlAntwort("Ehrlich gesagt: Hier kann ich nichts speichern. Wenn du diese Ansicht schließt, ist dein Stand weg." + anleitung + "\n\nMach das am besten jedes Mal, bevor du aufhörst.", skn); }
      if (!ARTEFAKT && location.protocol === "https:") { anleitung += "\n\nNoch sicherer: Hol dir TARAMAX als App auf den Startbildschirm (schreib „als App installieren“). Sonst kann dein Browser Daten löschen, wenn du die Seite länger als eine Woche nicht öffnest."; }
      if (warSchonDa) { return befehlAntwort("Du musst nichts tun: Ich speichere alles automatisch auf diesem Gerät. Das klappt hier – dein Stand vom letzten Mal war noch da.\n\nAuf einem anderen Gerät ist er aber nicht. Und wenn du die App oder die Datei löschst, ist er weg. Darum mach ab und zu eine Sicherung." + anleitung, skn); }
      return befehlAntwort("Ich speichere alles automatisch auf diesem Gerät. Ob diese Ansicht sich das nach dem Schließen wirklich merkt, kann ich erst beim nächsten Öffnen sehen. Manche Vorschauen vergessen alles.\n\nDarum geh auf Nummer sicher:" + anleitung.replace(/^\n\nSo behältst du alles:/, ""), skn);
    }
    if (bf.tun === "hilfe") {
      return befehlAntwort("Schreib mir einfach ganz normal, was du willst. Zum Beispiel:\n\n" +
        "• „Ich muss eine Hausarbeit über Bienen schreiben, Abgabe 15.03.“ – dann richte ich alles ein.\n" +
        "• „Was ist ein Zitat?“ – ich erkläre es einfach.\n" +
        "• „Finde Texte über Bienensterben“ – ich suche echte, geprüfte Bücher und Artikel.\n" +
        "• „Wie geht es weiter?“ – ich sage dir den nächsten Schritt.\n" +
        "• Einen Text einfügen – ich prüfe ihn.\n" +
        "• „Bau mir einen Zeitplan ein“ oder „Das ist mir zu viel“ – ich baue die App für dich um.\n\n" +
        "Wenn ich etwas nicht sicher weiß, sage ich es dir.", [{ titel: "Ich habe eine Arbeit zu schreiben", tun: "frage", wert: "Ich habe eine neue Arbeit zu schreiben" }, { titel: "Erklär mir, wie Forschen geht", tun: "frage", wert: "Noch nie studiert? Das Wichtigste in zwei Minuten" }]);
    }
    if (bf.tun === "oeffne") {
      if (bf.id === "projekt" && !pr) { return befehlAntwort("Du hast noch kein Projekt. Soll ich eins anlegen?", [{ titel: "Ja", tun: "frage", wert: "Ja" }, { titel: "Nein", tun: "frage", wert: "Nein" }], { art: "ja", bf: { tun: "projekt" } }); }
      var zielSeite = HWV.finde(bf.id) ? oeffne(bf.id) : bf.id;
      if (zielSeite === "fragen") { return befehlAntwort("Los geht's – wir sind schon hier im Chat."); }
      F.offen = false; setTimeout(function () { location.hash = "#" + zielSeite; zeichneChat(); }, 450);
      return befehlAntwort("Ich öffne „" + (SEITEN[zielSeite] && SEITEN[zielSeite].titel || (zielSeite === "start" ? "Start" : bausteinName(bf.id))) + "“. Mit der Sprechblase oben kommst du zurück.");
    }
    if (bf.tun === "baustein") {
      b = HWV.finde(bf.id); if (!b) { return null; } name = b.name;
      if (bf.an) {
        var schon = HWV.ist(Z, bf.id) === "an"; HWV.entscheide(Z, bf.id, true); sichern();
        return befehlAntwort((schon ? "„" + name + "“ ist schon da." : "Erledigt: „" + name + "“ ist jetzt eingebaut.") + " Du findest es auf der Startseite.", [{ titel: "„" + name + "“ öffnen", tun: "frage", wert: "Öffne " + name }]);
      }
      HWV.entscheide(Z, bf.id, false); sichern();
      return befehlAntwort("Ausgeblendet: „" + name + "“. Was darin gespeichert ist, bleibt erhalten. Sag einfach „Bau " + name + " wieder ein“, wenn du es zurückwillst.");
    }
    if (bf.tun === "projekt") {
      if (bf.titel) { bf.titel = trim(bf.titel).replace(/^(den|die|das|der|dem|einen|eine|ein|meine|mein)\s+/i, "").replace(/(\s+(und|oder|aber|mit|die|der|das|ist|am|bis))+$/i, ""); bf.titel = bf.titel.charAt(0).toUpperCase() + bf.titel.slice(1); }
      if (!bf.titel) { return befehlAntwort("Gern! Worum geht es? Schreib mir das Thema in ein paar Wörtern – zum Beispiel „Warum Bienen sterben“.", [], { art: "titel", typ: bf.typ, frist: bf.frist }); }
      if (!bf.typ) {
        return befehlAntwort("Was wird „" + bf.titel + "“?", [["Referat", "Referat"], [istSchule() ? "Facharbeit" : "Hausarbeit", "Hausarbeit"], ["Etwas anderes", "Eigene Forschung"]].map(function (x) { return { titel: x[0], tun: "frage", wert: x[1] }; }),
          { art: "typ", titel: bf.titel, frist: bf.frist });
      }
      var neu = HW.neuesProjekt(Z, { titel: bf.titel, typ: bf.typ, thema: bf.titel, frist: bf.frist || "" }, heute());
      aktiv = neu.nr; HWV.entscheide(Z, "projekte", true); if (bf.frist) { HWV.entscheide(Z, "zeitplan", true); } F.kern = null;
      var ar = arbeitFuer(neu), fz = HWV.bereit(Z).funktionen, uniFrage = /^(hausarbeit|bachelorarbeit|masterarbeit|dissertation|expose)$/.test(bf.typ) && !istSchule() && !Z.profil.hochschule && !Z.profil.studiengang && !fz["frage:studium"];
      sichern();
      var satz = "Alles klar: " + (bf.typ === "referat" ? "Referat" : istSchule() && bf.typ === "hausarbeit" ? "Facharbeit" : HW.typName(bf.typ).split(" / ")[0]) + " über „" + bf.titel + "“" + (bf.frist ? ", Abgabe am " + HW.de(bf.frist) : "") + ". Als Erstes suchen wir die Frage, die deine Arbeit beantwortet.";
      try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().then(null, function () {}); } } catch (ep) {}
      if (handy() === "ios" && !alsApp() && !fz["hinweis:woche"]) { fz["hinweis:woche"] = "gesagt"; sichern(); satz += "\n\nTipp: Leg TARAMAX auf deinen Startbildschirm oder mach ab und zu eine Sicherung (im Menü unter „Mein Studium“, dann „Daten sichern“). Sonst kann das iPhone deine Sachen löschen, wenn du eine Woche nicht hier warst."; }
      if (uniFrage) { var sf = studiumFrage(satz); sf.knoepfe.unshift(arbeitKnopf(ar, "Los geht’s", 1)); return sf; }
      return befehlAntwort(satz, [arbeitKnopf(ar, "Los geht’s", 1)]);
    }
    if (bf.tun === "zeitplan") {
      if (!pr || !pr.frist) { return befehlAntwort("Das rechne ich dir gern aus. Wann ist die Abgabe? Schreib zum Beispiel „Abgabe am 20.12.“." + (pr ? "" : " Und lege am besten vorher ein Projekt an: „Ich muss eine Hausarbeit über … schreiben“.")); }
      var zc = kernCtx(false); zc.zustand = null; var zpl = HWN.antworte("Zeitplan", zc);
      return befehlAntwort(zpl.text, zpl.knoepfe);
    }
    if (bf.tun === "frist") {
      if (!pr) { return null; }
      if (pr.frist && pr.frist !== bf.frist && !bf.sicher) {
        return befehlAntwort("Bei „" + pr.titel + "“ steht als Abgabe der " + HW.de(pr.frist) + ". Soll ich das auf den " + HW.de(bf.frist) + " ändern?", [{ titel: "Ja", tun: "frage", wert: "Ja" }, { titel: "Nein", tun: "frage", wert: "Nein" }],
          { art: "ja", bf: { tun: "frist", frist: bf.frist, sicher: true } });
      }
      var neuEingetragen = pr.frist !== bf.frist; pr.frist = bf.frist; HWV.entscheide(Z, "zeitplan", true); sichern();
      var zctx = kernCtx(false); zctx.zustand = null;
      var zp = HWN.antworte("Zeitplan", zctx);
      return befehlAntwort((neuEingetragen ? "Eingetragen: Abgabe für „" + pr.titel + "“ am " + HW.de(bf.frist) + ".\n\n" : "") + zp.text, zp.knoepfe);
    }
    if (bf.tun === "zitierweise") { Z.profil.profil_id = bf.id; Q.profil = null; sichern(); return befehlAntwort("Erledigt: Ab jetzt nutze ich die Zitierweise „" + HW.PROFILE[bf.id].name + "“."); }
    if (bf.tun === "name") { Z.profil.name = bf.name; sichern(); return befehlAntwort("Okay, ich nenne dich ab jetzt " + bf.name + "."); }
    if (bf.tun === "ki_an") {
      if (F.kiPauseBis > Date.now()) { F.kiPauseBis = 0; F.kiFehlt = 0; return befehlAntwort("Okay, ich versuche es ab jetzt wieder mit der Internet-KI. Wenn sie nicht antwortet, antworte ich selbst."); }
      if (ARTEFAKT) { return befehlAntwort(HWK.kandidaten().length ? "Hier ist Claude schon als KI verbunden." : "Hier läuft die KI über Claude. Bestätige die Nachfrage der App, dann ist sie verbunden."); }
      if (HWK.einstellungen().frei && HWK.kandidaten().length) { return befehlAntwort("Die KI ist schon eingeschaltet."); }
      if (!bf.sicher) {
        return befehlAntwort("Dann schicke ich deine Fragen an kostenlose KI-Dienste im Internet, zuerst an einen in Europa. Deinen Namen und deine Notizen schicke ich nicht mit. Schreib trotzdem nichts Geheimes hinein. Soll ich sie einschalten?",
          [{ titel: "Ja, einschalten", tun: "frage", wert: "Ja" }, { titel: "Nein", tun: "frage", wert: "Nein" }], { art: "ja", bf: { tun: "ki_an", sicher: true } });
      }
      HWK.setze("frei", true); HWV.entscheide(Z, "ki", true); sichern(); HWK.auffrischen(false).then(function () { zeichne(true); }, function () {});
      return befehlAntwort("Eingeschaltet. Ab jetzt kann ich auch frei formulieren. Was ich selbst sicher kann – rechnen, prüfen, Quellen suchen –, mache ich weiter selbst.\n\nTipp: Mit deinem eigenen Google-Konto werden die Antworten meist besser und zuverlässiger.", [{ titel: "Mit Google verbinden", tun: "frage", wert: "Mit Google verbinden" }]);
    }
    if (bf.tun === "ki_aus") { HWK.setze("frei", false); sichern(); return befehlAntwort("Ausgeschaltet. Ich antworte jetzt wieder nur selbst, ohne Internet-KI."); }
    if (bf.tun === "aufraeumen") {
      var behalten = ["projekte", "quellen", "ki"], weg = HWV.an(Z).filter(function (x) { return behalten.indexOf(x.id) === -1; });
      if (!bf.sicher) {
        if (!weg.length) { return befehlAntwort("Es ist schon fast nichts eingebaut. Du brauchst eigentlich nur mich: Tipp auf die Sprechblase und schreib, was du willst."); }
        return befehlAntwort("Ich kann aufräumen. Dann bleiben nur deine Projekte und die Quellen sichtbar. Ausblenden würde ich: " + weg.map(function (x) { return x.name; }).join(", ") +
          ". Nichts geht verloren, und du kannst mich jederzeit danach fragen. Soll ich?", [{ titel: "Ja, aufräumen", tun: "frage", wert: "Ja" }, { titel: "Nein", tun: "frage", wert: "Nein" }], { art: "ja", bf: { tun: "aufraeumen", sicher: true } });
      }
      weg.forEach(function (x) { HWV.entscheide(Z, x.id, false); }); sichern();
      return befehlAntwort("Aufgeräumt. Alles Weitere erledige ich hier im Chat – frag einfach.");
    }
    return null;
  }
  /* Ein-Tipp-Anmeldung bei OpenRouter (geht mit dem eigenen Google-Konto). Nur auf einer echten Webadresse (https), nicht als Datei. */
  var OR_PKCE = "homework.or.pkce";
  function webAdresse() { return !ARTEFAKT && /^https:$/.test(location.protocol) && !!(window.crypto && window.crypto.subtle); }
  function b64url(buf) { var b = "", a = new Uint8Array(buf), i; for (i = 0; i < a.length; i++) { b += String.fromCharCode(a[i]); } return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  /* Vor dem Sprung zu OpenRouter: in einfachen Worten sagen, was dort auf Englisch steht und was zu tippen ist (26.12.2026: eine Testerin stand ratlos vor „Authorize“). */
  var OR_ERKLAERT = [
    "Gleich öffnet sich eine Seite auf Englisch. Sie gehört zu OpenRouter. Über diesen Dienst erreicht TARAMAX mehr und bessere KIs.",
    "1. Melde dich dort an. Am einfachsten mit „Continue with Google“.",
    "2. Danach kommt eine Seite mit vielen Feldern. Lass alle Felder, wie sie sind.",
    "3. Tippe ganz unten auf den blauen Knopf „Authorize“. Das heißt: erlauben. Dann bist du wieder hier.",
    "Dort steht, die App dürfe dein Guthaben („credits“) nutzen. Du hast dort kein Guthaben, solange du selbst kein Geld einzahlst. Ohne Guthaben kann nichts abgebucht werden.",
    "Auf der Seite steht die Adresse von TARAMAX (atzelarry-design.github.io). Daran erkennst du, dass alles stimmt. Der rote Knopf „Deny“ bricht ab."];
  function starteAnmeldung() {
    schliesseBlatt();
    var huelle = el("div", { "class": "blatt-huelle", id: "blatt", role: "dialog", "aria-modal": "true", "aria-label": "Kurz erklärt: die Anmeldung" });
    var inhalt = [el("div", { "class": "blatt-griff" }), el("h3", { id: "or-titel", text: "Kurz erklärt, bevor es losgeht" })];
    OR_ERKLAERT.forEach(function (s) { inhalt.push(el("p", { "class": "or-satz", text: s })); });
    inhalt.push(el("button", { type: "button", "class": "blatt-knopf haupt", id: "or-weiter", text: "Verstanden, weiter", klick: function () { schliesseBlatt(); geheZuOpenRouter(); } }));
    inhalt.push(el("button", { type: "button", "class": "blatt-knopf leise-knopf", text: "Abbrechen", klick: schliesseBlatt }));
    huelle.appendChild(el("div", { "class": "blatt" }, inhalt));
    huelle.addEventListener("click", function (e) { if (e.target === huelle) { schliesseBlatt(); } });
    document.body.appendChild(huelle); WG.horche("blatt", schliesseBlatt);
  }
  function geheZuOpenRouter() {
    var r = new Uint8Array(32); window.crypto.getRandomValues(r); var ver = b64url(r);
    try { localStorage.setItem(OR_PKCE, ver); } catch (e) { try { sessionStorage.setItem(OR_PKCE, ver); } catch (e2) {} }
    window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(ver)).then(function (h) {
      var zurueck = location.href.split("#")[0].split("?")[0];
      location.href = "https://openrouter.ai/auth?callback_url=" + encodeURIComponent(zurueck) + "&code_challenge=" + b64url(h) + "&code_challenge_method=S256";
    });
  }
  function anmeldungZurueck() {
    var m = /[?&]code=([^&#]+)/.exec(location.search); if (!m || !webAdresse()) { return; }
    var ver = ""; try { ver = localStorage.getItem(OR_PKCE) || sessionStorage.getItem(OR_PKCE) || ""; } catch (e) {}
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    if (!ver && Z) {
      // Rueckkehr in einem anderen Fenster (iPhone: App auf dem Home-Bildschirm und Safari haben getrennte Speicher): ehrlich sagen statt still nichts tun
      F.offen = true; F.verlauf.push({ role: "assistant", content: "Die Anmeldung ist in einem anderen Fenster gelandet als dem, in dem du sie gestartet hast – darum konnte ich sie nicht abschließen. Tipp hier noch einmal auf „Mit Google verbinden“. Am besten beginnst du die Anmeldung in dem Fenster, in dem du TARAMAX benutzt.", meta: { wissen: true, befehl: true, kern: { art: "befehl", knoepfe: [{ titel: "Mit Google verbinden", tun: "frage", wert: "Mit Google verbinden" }], sicher: true } } });
      zeichne(true); return;
    }
    if (!Z) {      // mitten in der Einrichtung: Zugang holen und die Zeile abhaken, die Einrichtung geht am selben Schritt weiter
      A.frei = A.frei || {};
      if (!ver) { A.frei.google = "Die Anmeldung kam in einem anderen Fenster an. Tippe noch einmal auf „Einschalten“."; zeichne(true); return; }
      try { localStorage.removeItem(OR_PKCE); } catch (e3) {}
      A.frei.google = "laeuft"; zeichne(true);
      fetch("https://openrouter.ai/api/v1/auth/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: decodeURIComponent(m[1]), code_verifier: ver, code_challenge_method: "S256" }) })
        .then(function (r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
        .then(function (j) { if (!j.key) { throw new Error("kein Schlüssel"); } return kontoAnlegen(j.key); })
        .then(function (namen) { A.frei.google = "an"; A.frei.googleName = namen; anfangHalten(); zeichne(true); },
          function (e) { panneMerken("anmeldung", e); A.frei.google = "Das hat nicht geklappt. Tippe noch einmal auf „Einschalten“."; zeichne(true); });
      return;
    }
    if (!ver) { return; }
    try { localStorage.removeItem(OR_PKCE); } catch (e) {}
    F.offen = true; zeichneChat();
    fetch("https://openrouter.ai/api/v1/auth/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: decodeURIComponent(m[1]), code_verifier: ver, code_challenge_method: "S256" }) })
      .then(function (r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
      .then(function (j) { if (!j.key) { throw new Error("kein Schlüssel"); } verbindeSchluessel(j.key, true); },
        function () { F.verlauf.push({ role: "assistant", content: "Die Anmeldung hat nicht geklappt. Versuch es bitte noch einmal.", meta: { wissen: true, befehl: true, kern: { art: "befehl", knoepfe: [{ titel: "Noch einmal", tun: "frage", wert: "Mit Google verbinden" }], sicher: true } } }); zeichne(true); });
  }
  /* Ein eingefuegter Schluessel (Google oder OpenRouter): nie im Verlauf zeigen, Modell selbst waehlen, verbinden. */
  /* Legt aus einem Schluessel die Verbindungen an und meldet die gewaehlten KIs. Der Schluessel bleibt im Geraet. */
  function kontoAnlegen(key, nurWennDa) {
    var g = /^AIza/.test(key), basis = g ? "https://generativelanguage.googleapis.com/v1beta/openai" : "https://openrouter.ai/api/v1";
    return HWK.modelle({ basis: basis, schluessel: key }).then(function (l) {
      var ms = g ? [waehleModell(l, true)] : waehleModelle(l);
      if (!ms[0]) { throw new Error("leer"); }
      if (nurWennDa && !HWK.einstellungen().eigene.some(function (v) { return v.id.indexOf("konto-openrouter") === 0; })) { return ""; }          // inzwischen getrennt: nicht wieder anlegen
      HWK.einstellungen().eigene.filter(function (v) { return v.id.indexOf(g ? "konto-google" : "konto-openrouter") === 0; }).forEach(function (v) { HWK.eigeneLoeschen(v.id); });
      ms.forEach(function (mm, i) { if (mm) { HWK.eigeneSpeichern({ id: (g ? "konto-google" : "konto-openrouter") + (i ? "-" + i : ""), name: (g ? "Google Gemini" : "OpenRouter") + " · " + mm, art: "openai", basis: basis, modell: mm, schluessel: key }); } });
      return ms.filter(function (x) { return x; }).join(", ");
    });
  }
  function verbindeSchluessel(key, perAnmeldung) {
    var g = /^AIza/.test(key), basis = g ? "https://generativelanguage.googleapis.com/v1beta/openai" : "https://openrouter.ai/api/v1";
    if (!perAnmeldung) { F.verlauf.push({ role: "user", content: "🔑 Schlüssel eingefügt (versteckt)" }); }
    var antwort = { role: "assistant", content: "Ich prüfe den Schlüssel …", meta: { wissen: true, befehl: true, kern: { art: "befehl", knoepfe: [], sicher: true } } };
    F.verlauf.push(antwort); F.laeuft = true; zeichne(true);
    if (ARTEFAKT) { antwort.content = "Hier in Claude kann ich keine anderen KIs verbinden. Das geht in der Datei- oder Web-Version."; F.laeuft = false; zeichne(true); return; }
    kontoAnlegen(key).then(function (m) {
      HWV.entscheide(Z, "ki", true); F.kiPauseBis = 0; F.kiFehlt = 0; sichern();
      antwort.content = "Verbunden: " + (g ? "dein Google-Konto (KI: " : "dein OpenRouter-Konto (KI: ") + m + "). Ab jetzt kann ich frei formulieren. Was ich selbst sicher kann – rechnen, prüfen, Quellen suchen –, mache ich weiter selbst.\n\nDer Schlüssel bleibt nur auf diesem Gerät. Wenn du ihn löschen willst: schreib „Konto trennen“.";
      return HWK.auffrischen(false);
    }).then(null, function (e) {
      if (/Verbunden/.test(antwort.content)) { return; }
      var t = e && e.message || "", grund = /401|403|invalid|API key|ungültig/i.test(t) ? "Der Schlüssel wurde nicht angenommen. Kopier ihn bitte noch einmal ganz." :
        /leer/.test(t) ? "Der Dienst hat mir keine passende KI genannt." : "Ich komme gerade nicht zu " + (g ? "Google" : "OpenRouter") + " durch. Bist du online? In manchen Vorschau-Ansichten ist das Internet gesperrt – dann öffne TARAMAX im Browser.";
      antwort.content = "Das hat noch nicht geklappt. " + grund; antwort.meta.kern.knoepfe = [{ titel: "Anleitung noch mal", tun: "frage", wert: g ? "Mit Google verbinden" : "OpenRouter verbinden" }];
    }).then(function () { F.laeuft = false; zeichne(true); });
  }
  function waehleModell(l, g) {
    var i, kand = [];
    for (i = 0; i < l.length; i++) { if (!/image|vision-only|audio|tts|live|embedding|aqa|learnlm|robotics|computer-use/i.test(l[i])) { kand.push(l[i]); } }
    function erstes(re) { for (var j = 0; j < kand.length; j++) { if (re.test(kand[j])) { return kand[j]; } } return ""; }
    if (g) {
      var flash = kand.filter(function (m) { return /^gemini-[\d.]+-flash$/.test(m); }).sort(function (a, b) { return parseFloat(b.slice(7)) - parseFloat(a.slice(7)); });
      return flash[0] || erstes(/gemini-.*flash(-latest)?$/) || erstes(/flash/) || erstes(/gemini/) || kand[0] || "";
    }
    return erstes(/deepseek.*:free$/) || erstes(/llama-3\.3-70b.*:free$/) || erstes(/(qwen|gemma|mistral|llama).*:free$/) || erstes(/:free$/) || erstes(/openrouter\/auto/) || kand[0] || "";
  }
  /* OpenRouter: bis zu drei kostenlose KIs von verschiedenen Herstellern, die größten zuerst (30.12.2026: Namen wechseln oft, darum nach Größe statt nach fester Liste).
     Reine Programmier-, Werkzeug-, Bild- und Kleinst-Modelle bleiben draußen. */
  function waehleModelle(l) {
    var frei = l.filter(function (m) { return /:free$/.test(m) && m.charAt(0) !== "~" && !/image|audio|tts|embedding|toolcall|guard|safety|coder|omni|-vl\b|particle|flint|mini|small|nano|tiny|lite|[-_ \/:](?:[1-9]|1[0-9])(?:\.\d+)?b\b/i.test(m); }), out = [], fam = {};
    frei.map(function (m, i) { return { m: m, s: HWK.staerkeVon(m) + (+(/(\d+)b\b/i.exec(m) || [0, 0])[1]) / 10000, i: i }; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).forEach(function (x) { var f = x.m.split("/")[0]; if (out.length < 3 && !fam[f]) { fam[f] = true; out.push(x.m); } });
    return out.length ? out : [waehleModell(l, false)];
  }
  /* Wer schon verbunden ist, bekommt die besseren KIs von selbst: einmal am Tag nachsehen, ohne neue Anmeldung. */
  function kontoFrisch() {
    if (ARTEFAKT || navigator.onLine === false) { return Promise.resolve(0); } var FK = OR_PKCE + ".frisch", w = 0, e = HWK.einstellungen().eigene.filter(function (v) { return v.id.indexOf("konto-openrouter") === 0 && v.schluessel; })[0]; if (!e) { return Promise.resolve(0); }
    try { w = +localStorage.getItem(FK) || 0; } catch (x) {} if (Date.now() - w < 86400000) { return Promise.resolve(0); }
    return kontoAnlegen(e.schluessel, true).then(function () { try { localStorage.setItem(FK, String(Date.now())); } catch (x) {} return 1; }, function () { return 0; });
  }
  function beschreibe(bf) {
    if (bf.tun === "oeffne") { return "„" + bausteinName(bf.id) + "“ öffnen"; }
    if (bf.tun === "baustein") { return "„" + bausteinName(bf.id) + "“ " + (bf.an ? "einbauen" : "ausblenden"); }
    if (bf.tun === "zitierweise") { return "die Zitierweise auf „" + HW.PROFILE[bf.id].name + "“ umstellen"; }
    if (bf.tun === "projekt") { return "ein Projekt „" + bf.titel + "“ anlegen"; }
    if (bf.tun === "frist") { return "die Abgabe auf den " + HW.de(bf.frist) + " setzen"; }
    return "";
  }
  /* Beleg-Waechter: nennt eine KI Quellen aus dem Gedaechtnis, sagt die App das offen und sieht nach, ob es sie gibt. */
  function belegNorm(s) { return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z]+/g, ""); }
  function belegeIn(t, ausFrage) {
    var out = [], gesehen = {}, m, re, schon = belegNorm(ausFrage);
    function dazu(b) { var k = b.doi || belegNorm(b.name) + b.jahr; if (!gesehen[k] && out.length < 4 && (b.doi ? schon.indexOf(belegNorm(b.doi)) === -1 : schon.indexOf(belegNorm(b.name) ) === -1)) { gesehen[k] = 1; out.push(b); } }
    re = /\b(10\.\d{4,9}\/[^\s"<>,;)\]]*[^\s"<>,;)\].])/g;
    while ((m = re.exec(t))) { dazu({ doi: m[1].toLowerCase(), zeige: "doi:" + m[1] }); }
    // Woerter, die vor einer Jahreszahl stehen, aber keine Namen sind (Falschalarme vermeiden)
    var NICHT = /^(Jahr|Jahre|Jahren|Stand|Studie|Studien|Daten|Bericht|Berichte|Umfrage|Ausgabe|Auflage|Seit|Ab|Bis|Ende|Anfang|Mitte|Herbst|Sommer|Winter|Frühjahr|Frühling|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Version|Kapitel|Seite|Gesetz|Reform|Wahl|Zensus|Abgabe|Semester|Sommersemester|Wintersemester|Schuljahr|Zeitraum|Erhebung|Statistik|Stichtag|Beginn|Vergleich|Quelle|Stichprobe|Welle|Corona|Krise|Euro|Prozent|Ca|Etwa|Rund|Vor|Nach|Im|In|Um|Von|Seitdem)$/;
    function kein(m) { return NICHT.test(m[1]) && !/(?:et\s+al|u\.\s?a\.|&|\bund\b|\band\b)/.test(m[0]); }
    var NAME = "([A-ZÄÖÜ][a-zäöüßéèá\\-]+(?:\\s+(?:van|von|de|der)\\s+[A-ZÄÖÜ][a-zäöüß\\-]+)?)", MIT = "(?:\\s+(?:et\\s+al\\.?|u\\.\\s?a\\.|(?:&|und|and)\\s+[A-ZÄÖÜ][a-zäöüßéè\\-]+))?";
    re = new RegExp("\\((?:vgl\\.\\s*|siehe\\s+|z\\.\\s?B\\.\\s*)?" + NAME + MIT + ",?\\s+((?:19|20)\\d{2})[a-z]?(?:[,:][^()]{0,20})?\\)", "g");
    while ((m = re.exec(t))) { if (kein(m)) { continue; } dazu({ name: m[1], jahr: m[2], zeige: m[0].replace(/^\(|\)$/g, "") }); }
    re = new RegExp(NAME + MIT + "\\s+\\(((?:19|20)\\d{2})[a-z]?\\)", "g");
    while ((m = re.exec(t))) { if (!kein(m)) { dazu({ name: m[1], jahr: m[2], zeige: m[0] }); } }
    return out;
  }
  function belegPruefen(b) {
    if (b.doi) { return HWQ.doiSuche(b.doi).then(function (q) { return { b: b, ok: true, q: q }; }, function (e) { return { b: b, ok: e && e.code === "nicht_gefunden" ? false : null }; }); }
    return HWQ.crossrefAngabe(b.name + " " + b.jahr, 6).then(function (l) {
      var n = belegNorm(b.name), i, j;
      for (i = 0; i < l.length; i++) { if (String(l[i].jahr) === String(b.jahr)) { for (j = 0; j < (l[i].autoren || []).length; j++) { if (belegNorm(String(l[i].autoren[j]).split(",")[0]) === n) { return { b: b, ok: true, q: l[i] }; } } } }
      return { b: b, ok: false };
    }, function () { return { b: b, ok: null }; });
  }
  function belegWaechter(antwort, frageText) {
    if (antwort.meta.treffer && antwort.meta.treffer.length) { return; }        // Liste aus echten Treffern: schon geprueft
    var belege = belegeIn(antwort.content || "", frageText);
    if (!belege.length) { return; }
    var kopf = "\n\n⚠️ Quellen-Check: Die KI nennt hier Quellen aus dem Gedächtnis. KIs erfinden manchmal welche – übernimm keine, bevor sie geprüft ist.";
    if (!datenbank()) { antwort.content += kopf; return; }
    var block = kopf + "\nIch sehe gerade nach, ob es sie gibt …";
    antwort.content += block; antwort.meta.belege = belege.map(function (b) { return b.zeige; });
    Promise.all(belege.map(belegPruefen)).then(function (erg) {
      var zeilen = erg.map(function (r) {
        if (r.ok) { return "✓ " + r.b.zeige + " – gefunden" + (r.q && r.q.titel ? ": „" + String(r.q.titel).slice(0, 90) + "“" : "") + ". Lies trotzdem selbst nach, ob sie das wirklich sagt."; }
        if (r.ok === false) { return "✗ " + r.b.zeige + " – in der Datenbank nicht gefunden. Vielleicht erfunden (oder ein Buch, das dort fehlt). Nicht übernehmen, bevor du sie selbst gefunden hast."; }
        return "? " + r.b.zeige + " – konnte ich gerade nicht prüfen.";
      });
      var neu = kopf + "\n" + zeilen.join("\n");
      antwort.content = antwort.content.replace(block, neu); antwort.meta.belegeGeprueft = erg.map(function (r) { return r.ok; });
      sichern(); zeichne(true);
    });
  }
  /* Vorschlag einer KI, die App zu aendern: nur bekannte, umkehrbare Schritte, und erst nach deinem Ja. */
  function kiAktion(antwort) {
    var m = /(?:^|\n)\s*AKTION:\s*(\{[^\n]*\})\s*$/.exec(antwort.content || ""), j, bf = null;
    if (!m) { antwort.content = String(antwort.content || "").replace(/(^|\n)\s*AKTION:\s*\{[^\n]*\}[ \t]*/g, "$1").replace(/^\s+/, ""); return; }      // AKTION nur ganz am Ende gilt; sonst still entfernen
    antwort.content = antwort.content.slice(0, m.index).replace(/\s+$/, "");
    try { j = JSON.parse(m[1]); } catch (e) { return; }
    if (j.tun === "oeffne" && (HWV.finde(j.ziel) || SEITEN[j.ziel]) && j.ziel !== "fragen") { bf = { tun: "oeffne", id: j.ziel }; }
    else if (j.tun === "baustein" && HWV.finde(j.id)) { bf = { tun: "baustein", id: j.id, an: j.an !== false }; }
    else if (j.tun === "zitierweise" && HW.PROFILE[j.id]) { bf = { tun: "zitierweise", id: j.id }; }
    else if (j.tun === "projekt" && j.titel && String(j.titel).length < 150) { bf = { tun: "projekt", titel: String(j.titel), typ: HW.BAUSTEINE.typen[j.typ] ? j.typ : "hausarbeit", frist: /^\d{4}-\d{2}-\d{2}$/.test(j.frist || "") ? j.frist : "" }; }
    else if (j.tun === "frist" && laufendesProjekt() && /^\d{4}-\d{2}-\d{2}$/.test(j.frist || "")) { bf = { tun: "frist", frist: j.frist, sicher: true }; }
    if (!bf) { return; }
    antwort.content += "\n\nSoll ich " + beschreibe(bf) + "?";
    antwort.meta.kern = { art: "befehl", sicher: true, knoepfe: [{ titel: "Ja", tun: "frage", wert: "Ja" }, { titel: "Nein", tun: "frage", wert: "Nein" }] };
    F.warte = { art: "ja", bf: bf };
  }
  var STEUER_KI = "\n\nAPP-STEUERUNG: Du bist in die App TARAMAX eingebaut. Sprich einfach und ohne Fachwörter, so dass auch ein Kind es versteht. " +
    "Nur wenn die Person ausdrücklich will, dass sich in der App etwas ändert, schreibe ganz am Ende eine einzelne Zeile AKTION: {…} mit genau einem dieser Befehle: " +
    "{\"tun\":\"oeffne\",\"ziel\":\"quellen|projekte|projekt|wissen|gedanken|werkzeuge|pruefer|ich|mitnehmen|ki|rat|start\"} · {\"tun\":\"baustein\",\"id\":\"projekte|brainstorm|zeitplan|quellen|gliederung|pruefer|wissen|gedanken|ki|rat|mitnehmen\",\"an\":true} · " +
    "{\"tun\":\"zitierweise\",\"id\":\"apa7-de|fussnote-de|hawk-sag|hbk-bs-ikw\"} · {\"tun\":\"projekt\",\"titel\":\"…\",\"typ\":\"hausarbeit|bachelorarbeit|masterarbeit|dissertation|expose|werkreflexion\",\"frist\":\"JJJJ-MM-TT\"} · {\"tun\":\"frist\",\"frist\":\"JJJJ-MM-TT\"}. " +
    "Die App fragt die Person dann, ob sie das will. Sonst schreibe keine AKTION-Zeile.";
  function chatVorschlaege() {
    var pr = laufendesProjekt();
    if (pr || LR.daten().arbeiten.length) { return ["Mach weiter, wo ich aufgehört habe", "Finde Texte zu meinem Thema"]; }
    return ["Ich möchte einen Text schreiben", "Was kannst du?"];
  }
  /* Die 3-Knöpfe-Grenze im Gespräch: Unter der letzten Antwort bleiben höchstens drei Sachen zum Antippen. Das Wichtigste gewinnt. */
  function dreiKnoepfe(w) {
    if (!w) { return; } var l = [], alle = w.querySelectorAll("button, a[href], summary"), i, e, d, zu;
    for (i = 0; i < alle.length; i++) {
      e = alle[i]; zu = false; d = e.parentNode; while (d && d !== w) { if (d.tagName === "DETAILS" && !d.open && !(e.tagName === "SUMMARY" && e.parentNode === d)) { zu = true; } d = d.parentNode; }
      if (zu || e.offsetParent === null) { continue; }
      if (e.closest && e.closest(".ab-tiefe")) { continue; } /* ein Schalter mit drei Stellungen zählt nicht als drei Knöpfe */
      l.push({ e: e, n: i, w: /\bhaupt\b/.test(e.className) ? 4 : e.closest && e.closest(".angebot") ? 3 : e.closest && e.closest(".kern-knoepfe") ? 2 : /kopier/i.test(e.className + " " + e.textContent) ? 0 : 1 });
    }
    if (l.length <= HWSTU.GRENZE) { return; }
    l.sort(function (a, b) { return b.w - a.w || a.n - b.n; }).slice(HWSTU.GRENZE).forEach(function (x) { x.e.style.display = "none"; });
  }
  function zeichneChat() { zeichneChatKern(); chatMerken(); WG.pruefe(); IDEE.anbringen(); if (F.offen && !F.laeuft) { var aw = document.querySelectorAll("#chat .antwort"); dreiKnoepfe(aw[aw.length - 1]); } }
  function zeichneChatKern() {
    var kn = document.getElementById("chat-knopf"), bl = document.getElementById("chat-blatt");
    if (!kn || !bl) { return; }
    if (!Z) { kn.setAttribute("hidden", "hidden"); bl.setAttribute("hidden", "hidden"); return; }
    if (!F.offen) { kn.removeAttribute("hidden"); bl.setAttribute("hidden", "hidden"); document.documentElement.style.overflow = ""; return; }
    kn.setAttribute("hidden", "hidden");
    var altFeld = document.getElementById("f-frage"), hatFokus = altFeld && document.activeElement === altFeld;
    if (altFeld) { F.entwurf = istNachhall(altFeld.value) ? "" : altFeld.value; }
    if (bl.hasAttribute("hidden")) { bl.className = "auf"; setTimeout(function () { bl.className = ""; }, 300); }
    bl.removeAttribute("hidden"); document.documentElement.style.overflow = "hidden";
    while (bl.firstChild) { bl.removeChild(bl.firstChild); }
    var kand = HWK.kandidaten(), pr = laufendesProjekt(), brain = F.thema === "brainstorm", i;
    var status = kand.length ? "mit KI-Hilfe" : "antwortet aus eigenem Wissen";
    bl.appendChild(el("div", { "class": "cb-leiste", id: "chat-leiste" }));
    var log = el("div", { "class": "cb-log", id: "chat" }), innen = el("div", { "class": "cb-innen chat" });
    if (brain) {
      innen.appendChild(el("div", { "class": "karte reihe" }, [bild("funke", true), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: "Ideen sammeln" }),
        el("span", { "class": "leise klein-text block", text: "Ich frage, du antwortest in Stichworten. Alles landet in deinen Gedanken." })]), knopf("Fertig", function () { sende("fertig"); }, "klein", F.laeuft)]));
    }
    if (!F.verlauf.length) {
      var vor = trim(daten().profil.name || "").split(" ")[0];
      innen.appendChild(el("div", { "class": "antwort" }, [el("div", { "class": "blase", text: "Hallo" + (vor ? " " + vor : "") + "! Schreib mir einfach, was du brauchst. In deinen eigenen Worten." })]));
      innen.appendChild(el("div", { "class": "zeile" }, chatVorschlaege().map(function (v) { return knopf(v, function () { sende(v); }, "klein"); })));
    }
    for (i = 0; i < F.verlauf.length; i++) {
      var m = F.verlauf[i];
      if (m.role === "user") { innen.appendChild(el("div", { "class": "blase ich", text: m.content })); continue; }
      innen.appendChild(antwortKarte(m, i === F.verlauf.length - 1 && F.laeuft));
    }
    log.appendChild(innen); bl.appendChild(log);
    var ta = el("textarea", { id: "f-frage", rows: "1", placeholder: brain ? "Deine Antwort …" : "Schreib mir einfach …", "aria-label": "Deine Nachricht" });
    ta.value = F.entwurf || "";
    ta.addEventListener("input", function () { if (istNachhall(ta.value)) { ta.value = ""; } F.entwurf = ta.value; ta.style.height = "auto"; ta.style.height = Math.min(160, ta.scrollHeight) + "px"; });
    ta.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && !e.shiftKey && !e.isComposing && window.innerWidth > 700) { e.preventDefault(); sende(ta.value); } });
    if (!ARTEFAKT) {
      var kwc = kiWahl(), cbk = el("button", { type: "button", "class": "ki-chip" + (kwc.gesamt ? "" : " verbinden"), id: "chat-ki", klick: function () { if (!kwc.gesamt) { kiVerbinden(); } else { kiBlatt(); } } },
        [zeichen("ki", 16), el("span", { text: kwc.text }), kwc.gesamt ? el("span", { "class": "pfeil", text: "▼" }) : null]);
      if (!kwc.gesamt) { bl.appendChild(el("div", { "class": "cb-kopfzeile" }, [cbk])); }          // laeuft eine KI, waehlt TARAMAX selbst
    }
    var cbp = el("button", { type: "button", "class": "cb-mikro", id: "chat-plus", "aria-label": "Was TARAMAX für dich machen kann", klick: faehigkeiten }, [zeichen("plus", 22)]);
    bl.appendChild(el("div", { "class": "cb-fuss" }, [F.laeuft ? null : cbp, ta, F.laeuft ? null : F.laeuft ? el("button", { type: "button", "class": "cb-senden stop", id: "chat-stopp", "aria-label": "Abbrechen", text: "■" })
      : el("button", { type: "button", "class": "cb-senden", id: "chat-senden", "aria-label": "Senden", text: "↑" })]));
    var sb = document.getElementById("chat-senden"); if (sb) { sb.addEventListener("click", function () { sende(document.getElementById("f-frage").value); }); }
    var sp = document.getElementById("chat-stopp"); if (sp) { sp.addEventListener("click", function () { if (F.stopp) { F.stopp.abort(); } }); }
    log.scrollTop = log.scrollHeight;
    if (hatFokus) { fokus("f-frage"); }
  }
  /* Aus einem Vorschlag wird, wo es geht, gleich die fertige Karte mit Plan und „Starten“ */
  var TAT_ART = { suche: "recherche", kurz: "kurz", karten: "karten", plagiat: "plagiat", paket: "paket", "a-zeitplan": "plan", "a-werkstatt": "gliederung" };
  function zeigeAblauf(art, thema, satz, vonIhm) { var a = AB.neu(art, { thema: thema }); F.offen = true; if (vonIhm) { F.verlauf.push({ role: "user", content: vonIhm }); } F.verlauf.push({ role: "assistant", content: satz, meta: { wissen: true, nurAblauf: true, ablauf: a } }); F.warte = { art: "ja", tat: { id: "ablauf", ablauf: a } }; F.entwurf = ""; zeichneChat(); return a; }
  /* Die beiden versteckten Datei-Felder: Stoff zum Lernen und Blätter vom Prof */
  function waehler(art) {
    var wahl = document.getElementById("plus-datei"), vom = document.getElementById("plus-blatt");
    if (!wahl) { wahl = el("input", { type: "file", id: "plus-datei", multiple: "multiple", hidden: "hidden", accept: ".pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.html,application/pdf,text/plain,image/*" }); wahl.addEventListener("change", function () { var l = [].slice.call(wahl.files); if (!l.length) { return; } F.offen = false; WG.geh("lernen"); LR.dateien(l); wahl.value = ""; }); document.body.appendChild(wahl); }
    if (!vom) { vom = el("input", { type: "file", id: "plus-blatt", multiple: "multiple", hidden: "hidden", accept: ".pdf,.docx,.pptx,.xlsx,.txt,.md,application/pdf,text/plain,image/*" }); vom.addEventListener("change", function () { var l = [].slice.call(vom.files); vom.value = ""; if (!l.length) { return; } F.offen = false; WG.geh("uni"); UR.blaetterDazu(l); }); document.body.appendChild(vom); }
    return art === "blatt" ? vom : wahl;
  }
  function faehigkeiten() {
    var ta = document.getElementById("f-frage") || document.getElementById("s-eingabe"), t = trim(ta ? ta.value : F.entwurf || ""), wahl = waehler("stoff"), vom = waehler("blatt");
    blatt("Was soll ich machen?", [{ titel: "Blatt vom Prof hochladen", b: "blatt", haupt: true, tun: function () { vom.click(); } }, { titel: "Stoff zum Lernen hochladen", b: "hochladen", tun: function () { wahl.click(); } }, { titel: "Neues Projekt anfangen", b: "plus", tun: function () { oeffneChat("Ich möchte einen Text schreiben"); } }]
      .concat(AB.ARTEN.map(function (x) { return { titel: x[1], b: x[2] || "funke", tun: function () { F.offen = true; zeigeAblauf(x[0], t, "So gehe ich vor:"); } }; }), [{ titel: "Mich abfragen", b: "fragen", tun: function () { oeffneChat("Frag mich ab"); } }, { titel: "Alle Tools mit Erklärung", b: "liste", tun: function () { F.offen = false; WG.geh("tools"); } }]));
  }
  /* Ein „Soll ich …?“ wurde beantwortet, getippt oder geschrieben */
  function tatUrteil(t, ja) {
    if (t.entschieden) { return; } t.entschieden = ja ? "ja" : "nein"; F.warte = null; var n = Z.vorschlagNein = Z.vorschlagNein || {};
    if (t.ablauf) { if (ja) { n[t.id] = 0; AB.starte(t.ablauf); return; } t.ablauf.weg = true; F.verlauf = F.verlauf.filter(function (m) { return !(m.meta && m.meta.nurAblauf && m.meta.ablauf === t.ablauf); }); F.verlauf.forEach(function (m) { if (m.meta && m.meta.ablauf === t.ablauf) { m.meta.ablauf = null; } }); }
    if (!ja) { n[t.id] = (n[t.id] || 0) + 1; sichern(); zeichne(true); return; } n[t.id] = 0; sichern();
    if (t.ziel) { if (t.ziel === "werkzeuge") { WZ.reiter = "zeitplan"; } location.hash = "#" + t.ziel; }
    else if (t.id === "suche") { F.zwang = "belege"; sende(t.text); }
    else if (t.id === "kurz") { sende("Fass mir diesen Text kurz und einfach zusammen:\n\n" + t.text); }
    else if (t.id === "dokument") { LR.neuerText({ titel: t.text.replace(/[?.!]+$/, "").slice(0, 80), text: t.antwort }); location.hash = "#schreibtisch"; }
    else if (t.id === "karten") { var z = LR.ablegen("Aus dem Chat, " + HW.de(heute()), t.text, true); LR.sichern(); hinweis(z ? z + (z === 1 ? " Karte liegt" : " Karten liegen") + " im Lernraum." : "Der Text liegt im Lernraum."); location.hash = "#lernen"; }
    else if (t.id === "plagiat") { SR.pruefeFrei(t.text); }
    else if (t.id === "paket") { PK.lade(); location.hash = "#wissen"; }
  }
  /* Nach dem Abschicken ist das Feld leer (26.12.2026: auf einem Android-Handy blieb der Text stehen und musste von Hand gelöscht werden).
     Das Gespräch wird neu gezeichnet und las dabei den alten Text aus dem Feld zurück. Jetzt wird das Feld selbst geleert.
     Manche Tastaturen melden ihr letztes Wort erst danach: Kommt kurz nach dem Abschicken genau der abgeschickte Text wieder, wird er verworfen. */
  function leereFrage(text) {
    var ff = document.getElementById("f-frage");
    if (ff && trim(ff.value) === text) { ff.value = ""; ff.style.height = "auto"; }
    F.gesendet = text; F.gesendetUm = Date.now();
  }
  function istNachhall(v) { return !!F.gesendet && Date.now() - (F.gesendetUm || 0) < 800 && trim(v) === F.gesendet; }
  function sende(text, roh) {
    var hin = F.laeuft || F.warte ? null : HWWEG.wohin(text); if (hin) { F.entwurf = ""; var ff = document.getElementById("f-frage"); if (ff) { ff.value = ""; } WG.geh(hin.z, hin.u); return; }          // „Öffne den Schreibtisch“ passiert einfach
    text = trim(text); if (!text || F.laeuft) { return; }
    F.entwurf = ""; F.offen = true; leereFrage(text);
    var sm = /\b(AIza[0-9A-Za-z_\-]{30,45})\b/.exec(text) || /\b(sk-or-v1-[0-9a-f]{40,80})\b/.exec(text);
    if (sm && Z) { verbindeSchluessel(sm[1]); return; }
    var gest = Z && !(F.warte && F.warte.art !== "ja") && HWD.lies(text, Z.ansicht); if (gest) { gestalte(text, gest); return; }
    var best = Z && !(roh && /\n\n/.test(text)) && !(F.warte && F.warte.art !== "ja") && HWO_UI.befehl(text); if (best && best.art === "recherche" && HWLENK.orga(text)) { best = null; } if (best && /^(recherche|gliederung|paket)$/.test(best.art)) { best.thema = meinThema(best.thema); }          // Fragen zur eigenen Hochschule gehören nicht in die Literatursuche
    if (best) { if (!best.thema && best.art === "gliederung") { F.verlauf.forEach(function (m) { var mu = m.role === "user" && /\b(?:arbeit|\w+arbeit|referat|vortrag|essay|text|paper)\b.{0,20}?\b(?:über|zum thema|zu|zum|zur) (.{4,100})$/i.exec(String(m.content)); if (mu) { best.thema = trim(mu[1]).replace(/[.!?]+$/, "").replace(/ schreiben$/i, ""); } }); }
      if (!best.thema && best.art === "arbeit" && LR.daten().arbeiten.length) { best.thema = LR.daten().arbeiten[0].idee; } /* „Schreib meine Arbeit fertig“: die zuletzt angelegte Arbeit */
      if (!best.thema && /\b(daraus|hieraus|davon|das|dies|diese antwort)\b/i.test(text)) { F.verlauf.forEach(function (m) { if (m.role === "assistant" && String(m.content).length > 200) { best.thema = m.content; } }); } zeigeAblauf(best.art, best.thema, "So gehe ich vor:", text); return; }
    if (Z && F.warte && F.warte.tat && F.warte.tat.ablauf && /^(start(en)?|los( geht.?s)?|recherche starten|mach das)[.!]?$/i.test(text)) { tatUrteil(F.warte.tat, true); return; }
    // 1 Hat TARAMAX eben etwas gefragt? Dann ist „ja“, „nein“ oder die Antwort darauf gemeint.
    var warte = F.warte, sofort = null, jn = HWS.jaNein(text), lageB = { heute: heute(), projekt: laufendesProjekt(), datumAus: HWN.datumAus }; F.warte = null;
    if (Z && HWSTU.schulSatz(text) && !Z.profil.hochschule && !istSchule()) { schuleMerken(); }
    if (Z && !roh) { var lk = lenke(text, warte); if (lk === true) { F.entwurf = ""; var fl = document.getElementById("f-frage"); if (fl) { fl.value = ""; } return; } if (lk) { sofort = lk; warte = null; } else if (warte && /^(studium|lenk-text|karte-vorn|karte-hinten|themawahl)$/.test(warte.art)) { warte = null; } }
    if (warte && warte.tat && Z && jn) { tatUrteil(warte.tat, jn === "ja"); return; }
    if (warte && Z) {
      if (warte.art === "ja" && jn) {
        if (warte.angebot) { warte.angebot.entschieden = jn === "ja" ? "an" : "nein"; }
        if (jn === "ja") { sofort = fuehreAus(warte.bf); }
        else { if (warte.nein) { fuehreAus(warte.nein); } sofort = befehlAntwort("Okay, dann nicht."); }
      } else if (warte.art === "titel") {
        if (jn === "nein") { sofort = befehlAntwort("Okay, dann lege ich kein Projekt an."); }
        else if (!/\?\s*$/.test(text) && !/^(wie (finde|kann|mache|geht|soll)|was (ist|sind|bedeutet|soll)|kannst|hilf|gibt es|wo finde)\b/i.test(text) && !HWS.befehl(text, lageB)) {
          var tt = trim(text).replace(/[.!]+$/, ""), ty2 = HWS.typVon(String(tt).toLowerCase().replace(/é/g, "e")) || (/\b(referat|vortrag|präsentation|praesentation)\b/i.test(tt) ? "referat" : "");
          tt = trim(tt.replace(/[,;]?\s*\b(abgabe|frist|deadline|bis|am|nächsten|naechsten|kommenden)\b.*$/i, "").replace(/^(eine?n?|ne|mein(e)?)\s+/i, "").replace(/^[\wäöüÄÖÜßé-]*(arbeit|referat|vortrag|präsentation|expos\S*|artikel)\s+(über|ueber|zu|zum|zur)\s+/i, "")) || tt;
          tt = tt.charAt(0).toUpperCase() + tt.slice(1);
          sofort = fuehreAus({ tun: "projekt", titel: tt.slice(0, 120), typ: ty2 || warte.typ, frist: warte.frist || HWN.datumAus(text, heute()) }); }
      } else if (warte.art === "vorschlag") {
        if (jn === "nein" || /^(nichts|egal|abbrechen|doch nicht)$/i.test(trim(text))) { sofort = befehlAntwort("Okay. Sag einfach „Vorschlag:“ und dann deinen Gedanken, wann immer dir etwas einfällt."); }
        else if (trim(text).length > 2) { sofort = fuehreAus({ tun: "vorschlag", text: trim(text) }); }
      } else if (warte.art === "typ" && jn === "nein") { sofort = befehlAntwort("Okay, dann lege ich kein Projekt an.");
      } else if (warte.art === "typ" && (/\?\s*$/.test(text) || /^(was|wie|warum|wieso|weshalb|wer|wo|wann|kannst|hilf|erklar|erklär)\b/i.test(trim(text)))) {
        F.warte = warte;          // eine Zwischenfrage: beantworten, die Frage nach der Art bleibt offen
      } else if (warte.art === "typ") {
        var ty = HWS.typVon(text.toLowerCase().replace(/é/g, "e")) || (/\b(referat|vortrag|präsentation)\b/i.test(text) ? "referat" : "") || (/\b(eigen|forschung|artikel|buch|privat)/i.test(text) ? "forschung" : /\b(einfach so|sonstig|weiß nicht|weiss nicht|egal|schule)/i.test(text) || text.split(/\s+/).length <= 3 ? "hausarbeit" : "");
        if (ty) { sofort = fuehreAus({ tun: "projekt", titel: warte.titel, typ: ty, frist: warte.frist }); }
      }
    }
    if (!sofort && !warte && jn && Z && !(F.kern && F.kern.erwartet) && !/^mach\w* (?!(das|es|mal|ruhig|bitte|so|weiter|schon)\b)/i.test(text) && text.split(/\s+/).length <= 3) {
      sofort = befehlAntwort(jn === "ja" ? "Alles klar! Was möchtest du als Nächstes machen?" : "Okay. Sag einfach Bescheid, wenn du etwas brauchst.", chatVorschlaege().slice(0, 3).map(function (v) { return { titel: v, tun: "frage", wert: v }; }));
    }
    // 2 Will die Person etwas an der App aendern? (Seite oeffnen, Baustein ein- oder ausbauen, Projekt anlegen, Abgabe eintragen, KI einschalten …)
    var imProjektGespraech = F.kern && F.kern.erwartet === "brainstorm";
    if (!sofort && Z && F.thema !== "brainstorm" && !imProjektGespraech) {
      var bf = HWS.befehl(text, lageB);
      if (bf && bf.tun === "projekt" && F.kern && F.kern.erwartet === "baustein" && !/\b(neues|neue|neuen|weiteres|weitere|anderes|noch eine|noch ein)\b/i.test(text) && (!bf.titel || !bf.typ)) { bf = null; }     // Antwort auf eine Projektfrage, kein neues Projekt
      if (bf && bf.tun === "unklar" && F.kern && F.kern.erwartet) { bf = null; }
      if (bf && bf.tun === "unklar") { var lz = F.verlauf.filter(function (m) { return m.role === "assistant"; }).slice(-1)[0]; if (lz && lz.meta && lz.meta.kiId && /\?/.test(String(lz.content))) { bf = null; } }          // „keine Ahnung“ ist die Antwort auf eine Frage der KI
      if (bf) { sofort = fuehreAus(bf); }
    }
    if (sofort) {
      F.verlauf.push({ role: "user", content: text });
      F.verlauf.push({ role: "assistant", content: sofort.text, meta: { wissen: true, befehl: true, kern: { art: "befehl", knoepfe: sofort.knoepfe || [], sicher: true } } });
      F.warte = sofort.warte; zeichne(true); return;
    }
    // 3 „mit Belegen“, „frag mehrere KIs“, „gruendlich“: Antwortart fuer diese eine Frage
    var zs = HWS.zusatz(text); if (zs && !F.zwang && HWK.kandidaten().length) { F.zwang = zs; }
    F.verlauf.push({ role: "user", content: text });
    var antwort = { role: "assistant", content: "", meta: { gehirn: typeof HWX !== "undefined" ? HWX.waehle(text) : "" } }; F.verlauf.push(antwort);
    F.laeuft = true; F.status = ""; F.stopp = typeof AbortController !== "undefined" ? new AbortController() : null;
    zeichne(true);
    function live(t) { antwort.content = t; setzeLive("f-live", t || "…"); }
    function stand(t) { F.status = t; setzeLive("f-status", t); }
    var signal = F.stopp ? F.stopp.signal : undefined, p;
    var start = Date.now();
    function eine(opts) {
      return HWK.frage(function (v) { return nachrichten(v, text, opts); }, { onText: live, onStatus: stand, signal: signal, ordnen: plan ? plan.ordnen : null }).then(function (r) {
        antwort.content = r.text; antwort.meta.von = r.verbindung.name; antwort.meta.kiId = r.verbindung.id; antwort.meta.versuche = r.versuche;
        if (plan && plan.auto) { antwort.meta.kiGrund = HWS.kiGrund(plan.aufgabe, r.verbindung); }
        return r;
      });
    }
    function suche(thema) {
      var kand = F.kiPauseBis > Date.now() ? [] : HWK.kandidaten(), wonach = thema || text;
      stand(kand.length ? "Suchbegriffe werden gebildet …" : "Suche in der Literaturdatenbank Crossref …");
      return (kand.length ? suchbegriffeKI(wonach, kand.length > 1 ? [kand[0].id] : [], signal) : Promise.resolve(null)).then(function (sb) {
        var suchen = sb && sb.length ? sb : [HWQ.suchbegriffe(wonach)];
        antwort.meta.suchen = suchen;
        stand("Suche in der Literaturdatenbank Crossref nach: " + suchen.join(" · "));
        return HWQ.recherche(suchen, 8);
      });
    }
    var kand0 = F.kiPauseBis > Date.now() ? [] : HWK.kandidaten(), kiDa = kand0.length > 0, kern = HWS.kernPruefen(text, HWN.antworte(text, kernCtx(kiDa)), kernCtx(kiDa)); if (!kiDa) { kern = PK.ergaenze(kern, text); }
    var brain = F.thema === "brainstorm", brainEnde = brain && /^\s*(fertig|stopp|stop|genug|ende|beenden)\b/i.test(text);
    // Die Steuerzentrale entscheidet: welche Aufgabe, welcher Weg, welche KI zuerst. Von Hand gewaehlte Antwortarten gelten und werden als Vorliebe gelernt.
    var modusJetzt = F.zwang || (kiDa ? F.modus : "auto"); F.zwang = "";
    var plan = HWS.plane(text, kern, { modus: modusJetzt, kiAnzahl: kand0.length, datenbank: datenbank(), brain: brain && !brainEnde, pin: HWK.einstellungen().pin,
      knapp: kand0.length > 0 && kand0.every(function (v) { return v.gruppe === "frei" || /:free$/.test(v.modell || ""); }) });
    var modus = plan.weg; if (plan.auto && kiDa && !brain && HWLENK.direkt(text)) { modus = "schnell"; kern.vorrang = false; }          // Text zum Verbessern oder andere Sprache: das kann nur die KI
    antwort.meta.steuer = { aufgabe: plan.aufgabe, aufgabeName: plan.aufgabeName, weg: plan.weg, grund: plan.grund, auto: plan.auto }; antwort.meta.frage = text;
    if (brain && kiDa && !brainEnde) {
      // Brainstorming mit KI: Was die Person sagt, wird zuerst festgehalten; dann fragt die KI weiter.
      var istIdee = !/\?\s*$/.test(text), prB = laufendesProjekt();
      if (istIdee) { Z.gedanken.push({ datum: heute(), thema: "Brainstorming", text: text, projekt: prB ? prB.nr : null, baustein: "" }); antwort.meta.gedankeDa = true; sichern(); }
      p = eine({}).then(function (r) {
        if (istIdee && F.kern && F.kern.erwartet === "brainstorm") { F.kern = { erwartet: "brainstorm", nr: F.kern.nr, ideen: (F.kern.ideen || []).concat([text]) }; }
        return r;
      });
    } else if (modus === "belege" && datenbank()) {
      p = suche().then(function (treffer) {
        antwort.meta.treffer = treffer;
        if (!treffer.length) { antwort.content = "Zu diesen Suchbegriffen hat die Datenbank nichts gefunden. Versuch es mit anderen Wörtern oder auf Englisch."; return; }
        if (!HWK.kandidaten().length) { antwort.content = "Es ist keine KI verbunden, die die Treffer zusammenfassen könnte. Hier ist, was die Datenbank gefunden hat."; antwort.meta.wissen = true; return; }
        return eine({ treffer: treffer }).then(function (r) { antwort.meta.pruefung = HWQ.belegPruefung(r.text, treffer); HWS.lerneBelege(plan.aufgabe, r.verbindung.id, antwort.meta.pruefung); });
      });
    } else if (!kiDa || brainEnde || modus === "kern" || (modus === "schnell" && kern.vorrang)) {
      p = kernAntworten(kern, antwort, suche);          // keine KI verbunden – oder das Programm rechnet und prüft es selbst genauer als jede KI
    } else if ((modus === "schnell" || modus === "team" || modus === "rat") && schwarm() && !(F.schwarmPauseBis > Date.now())) {
      p = schwarmFrage(text, antwort, plan, orVerbindung(), signal, stand).then(null, function (e) {
        if (e && (e.code === "abbruch" || e.code === "aborted" || (signal && signal.aborted))) { var ab2 = new Error("Abgebrochen."); ab2.code = "abbruch"; throw ab2; }
        antwort.meta.schwarmFehler = String(e && e.message || e).slice(0, 200);
        if ((e && (e.daily || /^(auth|budget|rate|paid|no_models)$/.test(e.code || "") || [401, 402, 403, 429].indexOf(Number(e.status)) !== -1)) || /401|403|402|Tageslimit|budget|limit/i.test(antwort.meta.schwarmFehler)) { F.schwarmPauseBis = Date.now() + 30 * 60000; }      // Schwarm erschoepft oder Schluessel abgelaufen: eine halbe Stunde die bisherigen Wege
        return eine({});
      });
    } else if (modus === "team") {
      p = (datenbank() ? suche().then(null, function () { antwort.meta.suchen = null; return []; }) : Promise.resolve([])).then(function (treffer) {
        var mit = treffer && treffer.length > 0;
        if (mit) { antwort.meta.treffer = treffer; }
        return HWK.team(function (v) { return nachrichten(v, text, mit ? { treffer: treffer } : {}); }, { onText: live, onStatus: stand, signal: signal, ordnen: plan.ordnen, pruefe: mit ? function (entwurf) {
          var b = HWQ.belegPruefung(entwurf, treffer), L = [];
          if (b.ungueltig.length) { L.push("Der Entwurf verweist auf Treffer, die es nicht gibt: " + b.ungueltig.map(function (n) { return "[" + n + "]"; }).join(", ") + ". Diese Aussagen streichen."); }
          if (b.fremdeQuellen.length) { L.push("Der Entwurf nennt Quellen, die nicht unter den geprüften Treffern sind: " + b.fremdeQuellen.join(", ") + ". Diese Quellen streichen."); }
          if (b.zahlOhneBeleg.length) { L.push("Zahlen ohne Beleg: " + b.zahlOhneBeleg.join(" | ") + " Entweder mit [Nummer] belegen oder streichen."); }
          if (!b.zitiert.length) { L.push("Der Entwurf belegt nichts mit den geprüften Treffern. Jede Sachaussage braucht eine [Nummer]."); }
          return L.join("\n");
        } : null });
      }).then(function (r) {
        antwort.content = r.text; antwort.meta.team = r.schritte; antwort.meta.kiId = r.verbindung.id;
        antwort.meta.von = "Team (" + r.schritte.filter(function (s) { return !s.fehler; }).length + " Schritte), Schlussfassung: " + r.verbindung.name;
        if (antwort.meta.treffer) { antwort.meta.pruefung = HWQ.belegPruefung(r.text, antwort.meta.treffer); }
      });
    } else if (modus === "schmiede") {
      p = HWK.schmiede(function (v) { return nachrichten(v, text, {}); }, { signal: signal, onStatus: stand, ordnen: plan.ordnen, rollen: HWS.rollenWahl(), geschmack: HWS.geschmack() }).then(function (r) {
        antwort.content = r.text; antwort.meta.schmiede = r.schritte; antwort.meta.sieger = r.sieger; antwort.meta.kiId = r.verbindung.id;
        antwort.meta.von = "Ideen-Schmiede: " + r.schritte.filter(function (s) { return s.text; }).length + " Schritte, Jury: " + r.verbindung.name + (r.herkunft ? " · Sieger: " + r.herkunft : "");
      });
    } else if (modus === "rat") {
      p = HWK.rat(function (v) { return nachrichten(v, text, {}); }, { anzahl: 3, onText: live, onStatus: stand, signal: signal, ordnen: plan.ordnen }).then(function (r) {
        antwort.content = r.text; antwort.meta.einzel = r.einzel; antwort.meta.kiId = r.verbindung ? r.verbindung.id : "";
        r.einzel.forEach(function (x) { HWS.lerne(plan.aufgabe, x.id, !!x.text, 0); });
        var gut = r.einzel.filter(function (x) { return x.text; }).length;
        antwort.meta.von = r.richter ? "Rat aus " + gut + " KIs, zusammengeführt von " + r.richter.name : (r.verbindung ? r.verbindung.name : "einer KI") + " (nur diese hat geantwortet)";
      });
    } else { p = eine({}); }
    /* Hört eine KI-Antwort mitten im Satz auf, schreibt TARAMAX sie einmal zu Ende. Klappt das nicht, endet sie am letzten ganzen Satz.
       Nur im einfachen Gespräch: Antworten mit geprüften Treffern, Team, Rat und Schmiede bleiben, wie sie sind (dort würde eine Fortsetzung ohne die Treffer raten). */
    p = p.then(function (x) {
      var t0 = String(antwort.content || ""), m = antwort.meta, wie = m.kiId && !m.treffer && !m.team && !m.einzel && !m.schmiede && !m.wissen && !brain ? HWK.abgerissen(t0.replace(/\n?AKTION:\s*\{[^\n]*\}\s*$/, ""), x && x.ende) : "";
      if (!wie || /AKTION:\s*\{[^\n]*\}\s*$/.test(t0) || (signal && signal.aborted)) { return x; }
      stand("Die Antwort hat mitten im Satz aufgehört. Ich schreibe sie zu Ende …");
      function schluss(t) { antwort.content = t; if (t !== t0) { m.zuEnde = true; } return x; }
      return HWK.frage(function (v) { return nachrichten(v, text, {}).concat([{ role: "assistant", content: t0.slice(-3000) }, { role: "user", content: HWK.WEITER }]); },
        { onText: function (t) { if (t && !/^\s*["„“]?FERTIG/i.test(t) && t.length > 6) { setzeLive("f-live", HWK.fuege(t0, t)); } }, onStatus: function () {}, signal: signal, maxVersuche: 2, timeout: 20000, ordnen: plan ? plan.ordnen : null })
        .then(function (r) { var g = HWK.fuege(t0, r.text); return schluss(HWK.abgerissen(g, r.ende) ? HWK.bisSatz(g) : g); },
          function (e) { if (signal && signal.aborted) { throw e; } return schluss(wie === "sicher" ? HWK.bisSatz(t0) : t0); });
    });
    p.then(null, function (e) {
      if (e && e.versuche) { antwort.meta.versuche = e.versuche; }
      if (e && (e.code === "abbruch" || (signal && signal.aborted))) { antwort.content = fehlerText(e); antwort.meta.fehler = true; return; }
      antwort.meta.ausfall = true; antwort.meta.treffer = null; antwort.meta.pruefung = null;
      var kc = kernCtx(false); kc.ausfall = kiDa ? "frisch" : false;
      var vorspann = kiDa ? fehlerText(e) + " Darum antworte ich selbst:" : (modus === "belege" ? "Die Bücher-Suche hat gerade keine Verbindung. Bist du online?" : "");
      if (kiDa) { F.kiFehlt = (F.kiFehlt || 0) + 1; }
      if (kiDa && F.kiFehlt >= 2) { F.kiFehlt = 0; F.kiPauseBis = Date.now() + 10 * 60000; vorspann = "Die Internet-KI ist hier gerade nicht erreichbar. Ich antworte jetzt erst mal selbst und versuche es in 10 Minuten wieder. Mit „KI einschalten“ versuche ich es sofort."; }
      return kernAntworten(PK.ergaenze(HWS.kernPruefen(text, HWN.antworte(text, kc), kc), text), antwort, suche, vorspann);      // immer eine Antwort – ehrlich, nichts Themenfremdes
    }).then(null, function (e) { antwort.content = fehlerText(e); antwort.meta.fehler = true; })
      .then(function () {      // Niemand weiss es sicher? Dann denkt das Offline-Gehirn nach: Welche gespeicherte Stelle passt der Bedeutung nach?
        var mk = antwort.meta.kern; if (antwort.meta.kiId || antwort.meta.treffer && antwort.meta.treffer.length || !mk || !(mk.sicher === false || mk.art === "unbekannt") || !PK.gehirnDa()) { return; }
        stand("Ich schaue in deinem gespeicherten Wissen nach …");
        return PK.denke(text).then(function (d) { if (d && !HWI.finde(text)) { antwort.content = d.text; antwort.meta.fehler = false; antwort.meta.kern = { art: "paket", sicher: true, knoepfe: d.knoepfe }; antwort.meta.von = "deinem gespeicherten Wissen (Offline-Gehirn)"; antwort.meta.ausWissen = true; } });
      })
      .then(function () {      // Immer noch keine Antwort? Dann von selbst im Internet nachsehen: erst Wikipedia, dann die freie Websuche. Dafuer braucht es keine KI.
        var mk = antwort.meta.kern; if (antwort.meta.kiId || antwort.meta.ausWissen || antwort.meta.treffer && antwort.meta.treffer.length || !mk || !(mk.sicher === false || mk.art === "unbekannt") || navigator.onLine === false || !datenbank() || text.length < 8 || text.length > 300 || HWI.finde(text) || (signal && signal.aborted)) { return; }
        stand("Ich suche im Internet …");
        return netzAntwort(text).then(function (n) { if (!n) { return; } antwort.content = n.text; antwort.meta.fehler = false; antwort.meta.links = n.links; antwort.meta.kern = { art: "netz", sicher: true, knoepfe: [] }; antwort.meta.von = n.von + ". Aus dem Internet, von mir nicht geprüft"; antwort.meta.ausWissen = true; }, function () {});
      })
      .then(function () {
        // Was die Frage ueber den Bedarf verraet: merken – und wenn ein passender Baustein fehlt, ihn gleich hier anbieten.
        if (!antwort.meta.einzel) {
          (antwort.meta.versuche || []).forEach(function (v) { if (v.id) { HWS.lerne(plan.aufgabe, v.id, false); } });
          if (antwort.meta.kiId && !antwort.meta.ausfall && !antwort.meta.fehler) { HWS.lerne(plan.aufgabe, antwort.meta.kiId, true, Date.now() - start); F.kiFehlt = 0; }
        }
        if (antwort.meta.ausfall || !antwort.meta.kiId) { antwort.meta.weg = "kern"; } else { antwort.meta.weg = plan.weg; }
        if (Z && !antwort.meta.fehler) {
          HWV.merke(Z, kern.art, brain ? "" : text);
          var ang = brain || antwort.meta.ausfall || kern.sicher === false || kern.passtFrage === false ? null : HWV.nachSignal(Z, kern.art === "unbekannt" ? "" : kern.art, { kiDa: kiDa, projekt: laufendesProjekt() }, text);
          if (ang && F.angeboten.indexOf(ang.id) === -1) { F.angeboten.push(ang.id); antwort.meta.angebot = ang;
            F.warte = { art: "ja", bf: ang.id === "projekte" && !laufendesProjekt() ? { tun: "projekt" } : { tun: "baustein", id: ang.id, an: true }, nein: { tun: "baustein", id: ang.id, an: false }, angebot: ang }; }
          else if (!F.warte && !brain && !(F.kern && F.kern.erwartet)) {      // „Soll ich …?“ (): TARAMAX schlaegt selbst vor, welche Faehigkeit jetzt hilft
            var mk2 = antwort.meta.kern || {}, tat = F.tatPause > 0 && !HWI.finde(text) ? null : HWE.vorschlag({ absicht: HWI.finde(text), frage: text, antwort: antwort.meta.wissen ? "" : antwort.content, kiDa: kiDa, belege: !!antwort.meta.treffer, fach: PK.fach(), paket: PK.hatPaket(), unsicher: mk2.sicher === false || mk2.art === "unbekannt" || !antwort.meta.wissen, offline: navigator.onLine === false, fehler: antwort.meta.ausfall, nein: Z.vorschlagNein || {} });
            F.tatPause = tat && !tat.ziel ? 1 : 0; if (tat && tat.ziel && (mk2.sicher === false || mk2.art === "unbekannt") && !antwort.meta.kiId) { antwort.content = "Dabei kann ich dir helfen."; antwort.meta.fehler = false; antwort.meta.kern = { art: "befehl", sicher: true, knoepfe: [] }; } if (tat) { tat.text = text; tat.antwort = antwort.content; antwort.meta.tat = tat; var ta0 = TAT_ART[tat.id], ab0 = ta0 && AB.neu(ta0, { thema: /^a-|paket/.test(tat.id) ? "" : text, frist: ta0 === "plan" ? HWN.datumAus(text, heute()) || (laufendesProjekt() || {}).frist : "", frage: true }); if (ab0 && !(ta0 === "gliederung" && !ab0.thema)) { tat.ablauf = ab0; ab0.tat = tat; antwort.meta.ablauf = ab0; } F.warte = { art: "ja", tat: tat }; }
          }
          sichern();
        }
        if (antwort.meta.kiId && !antwort.meta.ausfall && !antwort.meta.fehler) { kiAktion(antwort); belegWaechter(antwort, text); }
        F.laeuft = false; F.status = ""; F.stopp = null; zeichne(true);
      });
  }
  // ============================================================ KI-Schwarm AI-RMY (Baustein im eigenen Skriptblock)
  // Nur mit eigenem OpenRouter-Konto (dieselbe Google-Anmeldung wie bisher – kein zweites Verbinden). Faellt der Schwarm aus, antwortet der bisherige Weg.
  var SW = { obj: null, key: "", aus: false, kette: null, tag: "", letzte: null };
  var SCHWARM_AUFGABE = { rechnen: "logik", pruefen: "schreiben", quelle: "quellen", zitieren: "quellen", fuehren: "einfach", gespraech: "einfach", wissen: "wissen",
    sachfrage: "wissen", recherche: "quellen", schreiben: "schreiben", abwaegen: "abwaegung", ideen: "ideen", brainstorm: "ideen" };
  var START_AUFGABE = { projekte: "schreiben", funke: "ideen", hilfe: "einfach", pruefen: "schreiben" };
  function orVerbindung() { var l = HWK.alle(), i; for (i = 0; i < l.length; i++) { if (l[i].gruppe === "eigen" && /openrouter\.ai/.test(l[i].basis || "") && l[i].schluessel && l[i].an) { return l[i]; } } return null; }
  function schwarm() {
    if (ARTEFAKT || SW.aus || !window.AIRMY || typeof window.AIRMY.create !== "function") { return null; }
    var v = orVerbindung(); if (!v) { return null; }
    if (!SW.obj) { try { SW.obj = window.AIRMY.create({ appName: "TARAMAX", prefix: "workmax-airmy:", images: false, ownLogin: false }); } catch (e) { SW.aus = true; return null; } }
    if (SW.key !== v.schluessel) { try { SW.obj.connectWithKey(v.schluessel); SW.key = v.schluessel; } catch (e) { return null; } }
    return SW.obj;
  }
  function schwarmFrage(text, antwort, plan, v, signal, stand) {
    var sw = schwarm(), msgs = nachrichten(v, text, {}), sys = "", frage = text, rest;
    msgs.forEach(function (m) { if (m.role === "system") { sys += String(m.content) + "\n"; } });
    rest = msgs.filter(function (m) { return m.role !== "system"; });
    if (rest.length) { frage = String(rest[rest.length - 1].content || text); rest = rest.slice(0, -1).slice(-6); }
    var auftrag = { system: sys.slice(0, 7900), hard: plan.weg !== "schnell", lookup: false, signal: signal || undefined,
      history: rest.map(function (m) { return { role: m.role === "user" ? "user" : "assistant", content: String(m.content).slice(0, 1500) }; }),
      onStep: function (st) { if (st && st.role) { stand("KI-Schwarm · " + st.role + (st.ok === false ? " (Ausweichen)" : "") + " …"); } } }, task = F.schwarmAufgabe || SCHWARM_AUFGABE[plan.aufgabe];
    if (task) { auftrag.task = task; }
    var heute0 = heute();
    stand("Der KI-Schwarm arbeitet (mehrere kostenlose Modelle) …");
    var vorher = SW.tag !== heute0 ? (SW.tag = heute0, Promise.resolve(sw.daily({ probe: false, lab: false })).then(null, function () {})) : Promise.resolve();
    return vorher.then(function () {
      try { var vs = sw.estimate ? sw.estimate(frage, { task: auftrag.task, hard: auftrag.hard }) : null; if (vs && vs.enough === false) { var eb = new Error("Die Gratis-Aufrufe für heute reichen nicht mehr."); eb.code = "budget"; throw eb; } } catch (e) { if (e.code === "budget") { throw e; } }
      return sw.ask(frage, auftrag);       // AI-RMY 0.5.2 reiht gleichzeitige Fragen selbst hintereinander
    }).then(function (r) {
      if (signal && signal.aborted) { var ab = new Error("Abgebrochen."); ab.code = "abbruch"; throw ab; }
      if (!r || !String(r.answer || "").replace(/\s+/g, "")) { throw new Error("Der Schwarm hat nichts geantwortet."); }
      var t = String(r.answer), zus = [];
      if (r.uncertain && r.uncertain.length) { zus.push("Bitte selbst prüfen:\n" + r.uncertain.slice(0, 5).map(function (x) { return "• " + x; }).join("\n")); }
      if (r.stale) { zus.push("Achtung: Das kann veraltet sein" + (r.knowledge ? " (Wissensstand der KI: " + r.knowledge + ")" : "") + "."); }
      antwort.content = t + (zus.length ? "\n\n" + zus.join("\n\n") : "");
      var conf = { hoch: "hoch", mittel: "mittel", niedrig: "niedrig" }[r.confidence] || "unklar";
      antwort.meta.kiId = "ai-rmy"; antwort.meta.schwarm = { id: r.id, sicherheit: conf, grund: r.confidenceReason || "", einig: r.agreement || "", aufrufe: r.calls, rest: r.budgetLeft, modus: r.mode || "", quellen: r.sources || [], weg: (r.path || []).map(function (x) { return (x.role || "") + ": " + (x.model || ""); }) };
      var schritte = (r.path || []).length || r.calls || 1;
      antwort.meta.von = "KI-Schwarm (" + schritte + (schritte === 1 ? " Schritt)" : " Schritte)") + (conf !== "unklar" ? " · Sicherheit " + conf : "") + (r.agreement ? " · " + r.agreement : "") + (typeof r.budgetLeft === "number" ? " · heute noch " + r.budgetLeft + " Gratis-Aufrufe" : "");
      SW.letzte = r;
      if (typeof r.budgetLeft === "number" && r.budgetLeft <= 1) { F.schwarmPauseBis = Date.now() + 60 * 60000; }      // Gratis-Aufrufe fast aufgebraucht: die restlichen freien Dienste uebernehmen
      return r;
    });
  }
  function schwarmBericht() {
    var sw = schwarm(); if (!sw || !sw.exportReport) { return null; }
    try { return sw.exportReport({ extra: { app: "TARAMAX", version: APP_VERSION } }); } catch (e) { return null; }
  }
  function dateiHerunterladen(name, text, typ) {
    try { var b = new Blob([text], { type: typ || "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 60000); return true; } catch (e) { return false; }
  }

  function suchbegriffeKI(text, meiden, signal) {
    var auftrag = "Erzeuge Suchbegriffe für eine internationale Literaturdatenbank. Antworte NUR mit JSON in genau dieser Form: {\"suchen\":[\"…\",\"…\"]}. " +
      "Gib zwei kurze Suchanfragen: zuerst auf Englisch, dann auf Deutsch, je 2 bis 6 Fachwörter, ohne Füllwörter." + (Z && Z.profil && Z.profil.studiengang ? " Die Person studiert " + String(Z.profil.studiengang).slice(0, 80) + ". Bleib in diesem Fach, wenn die Frage dazu passt." : "") + "\n\nFRAGE: " + text;
    return HWK.frage([{ role: "user", content: auftrag }], { meiden: meiden, maxVersuche: 2, signal: signal }).then(function (r) {
      var m = /\{[\s\S]*\}/.exec(r.text), out = [];
      if (!m) { return null; }
      try { var j = JSON.parse(m[0]); (j.suchen || []).forEach(function (s) { s = trim(s); if (typeof s === "string" && s.length > 2 && s.length < 90 && out.length < 3) { out.push(s); } }); } catch (e) { return null; }
      return out;
    }, function () { return null; });
  }
  /* Brainstorming: ein eigenes Gespraech. Ohne KI stellt der Kern feste Fragen, mit KI fragt sie weiter. Jede Antwort wird ein Gedanke. */
  function starteBrainstorm() {
    if (F.laeuft || !Z) { return; }
    if (HWV.ist(Z, "brainstorm") !== "an") { HWV.entscheide(Z, "brainstorm", true); sichern(); }
    F.thema = "brainstorm"; F.mitProjekt = true; F.entwurf = ""; F.kern = null;
    var k = HWN.brainstormStart(kernCtx());
    F.verlauf = [{ role: "assistant", content: k.text, meta: { wissen: true, kern: { art: k.art, knoepfe: [], sicher: true } } }];
    F.kern = k.zustand;
  }
  function zeigeFragen() {
    var out = [], kand = HWK.kandidaten(), beste = kand[0], pr = laufendesProjekt(), brain = F.thema === "brainstorm", i;
    var mitKI = !!beste || HWV.ist(Z, "ki") === "an" || F.zustimmung;        // solange keine KI im Spiel ist, bleibt der Chat schlicht: Verlauf und Eingabefeld
    if (brain) {
      out.push(el("div", { "class": "karte reihe", id: "f-brain" }, [bild("funke", true), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: "Brainstorming" + (pr ? " zu „" + pr.titel + "“" : "") }),
        el("span", { "class": "leise klein-text block", text: "Ich frage, du antwortest in Stichworten. Jede Antwort landet in deinem Gedankenarchiv." })]),
        knopf("Beenden", function () { sende("fertig"); }, "klein", F.laeuft)]));
    }
    if (beste) {
      out.push(el("a", { "class": "karte reihe", href: "#ki", title: "KI wählen" }, [el("span", { "class": "wachse" }, [el("span", { "class": "leise klein-text block", text: F.modus === "auto" ? "Sprachzentrum, wenn nötig:" : "Es antwortet:" }), el("strong", { "class": "block", text: beste.name }),
        el("span", { "class": "leise klein-text block", text: beste.privatText.charAt(0).toUpperCase() + beste.privatText.slice(1) + "." })]),
        el("span", { "class": "staerke", title: "geschätzte Stärke", text: punkte(beste.staerke) }), zeichen("weiter")]));
    } else if (mitKI) {
      out.push(el("a", { "class": "karte reihe", href: "#ki", title: "KI verbinden", id: "f-kern" }, [el("span", { "class": "wachse" }, [el("span", { "class": "leise klein-text block", text: "Es antwortet:" }), el("strong", { "class": "block", text: kernName() }),
        el("span", { "class": "leise klein-text block", text: "Eingebautes Wissen und feste Regeln. Ohne Internet, immer gleich – aber kein Sprachmodell." })]),
        el("span", { "class": "staerke", title: "geschätzte Stärke", text: punkte(1) }), zeichen("weiter")]));
      var karte = [el("strong", { text: "Für freie Antworten und ganze Texte: eine KI dazuholen." })];
      if (ARTEFAKT) {
        karte.push(el("p", { text: "In dieser Ansicht antwortet Claude über dein Konto. Die Verbindung wird hergestellt, sobald du die Nachfrage der App bestätigst." }));
      } else if (F.zustimmung) {
        karte.push(el("p", { text: "Dann gehen deine Fragen an freie KI-Dienste im Internet, zuerst an einen in der EU. Dein Name und dein Gedankenarchiv gehen dabei nicht mit. Schreib trotzdem nichts Vertrauliches hinein." }));
        karte.push(el("div", { "class": "zeile" }, [knopf("Ja, einschalten", function () { HWK.setze("frei", true); F.zustimmung = false; HWV.entscheide(Z, "ki", true); sichern(); zeichne(); }, "haupt"), knopf("Lieber nicht", function () { F.zustimmung = false; zeichne(); })]));
      } else {
        karte.push(el("p", { "class": "klein-text", text: "Erklären, planen, gliedern und prüfen kann TARAMAX allein. Frei formulieren kann nur eine KI." }));
        karte.push(el("div", { "class": "zeile" }, [knopf("Freie Internet-KI einschalten (ohne Konto)", function () { F.zustimmung = true; zeichne(); }, "haupt"), knopf("Alle Möglichkeiten", function () { location.hash = "#ki"; })]));
      }
      if (!brain || F.zustimmung) { out.push(el("div", { "class": "hinweis" }, karte)); }
    }
    if (!brain && mitKI) { out.push(reiter([["auto", "Auto"], ["schnell", "Schnell"], ["belege", "Belege"], ["rat", "Rat"], ["team", "Team"]], F.modus, function (m) { F.modus = m; zeichne(true); }, "Art der Antwort")); }
    var erkl = { auto: beste ? "Die Steuerzentrale entscheidet selbst: TARAMAX allein, mit geprüften Quellen, mehrere KIs oder Team – und welche KI. Unter jeder Antwort steht, warum. Mit 👍 und 👎 lernt sie, was dir hilft."
        : "Die Steuerzentrale entscheidet bei jeder Frage selbst. Solange keine KI verbunden ist, antwortet TARAMAX selbst und sagt offen, wenn etwas nicht sicher passt.",
      schnell: beste ? "Die stärkste verbundene KI antwortet. Sie nennt keine Quellen, weil sie die nicht prüfen kann. Was TARAMAX selbst genauer kann – Zeitplan, Gliederung, Kennungen prüfen –, erledigt es selbst."
        : "TARAMAX antwortet selbst: aus eingebautem Wissen und mit festen Regeln.",
      belege: datenbank() ? (beste ? "TARAMAX sucht zuerst in der Literaturdatenbank Crossref. Die KI darf nur schreiben, was diese Treffer hergeben, und muss jeden Satz belegen. Danach prüft TARAMAX die Antwort selbst."
        : "TARAMAX sucht in der Literaturdatenbank Crossref und zeigt dir die geprüften Treffer. Zusammenfassen kann sie nur eine verbundene KI.")
        : "In dieser Ansicht sind Datenbankabfragen gesperrt. Nutze dafür die Datei-Version von TARAMAX; hier antwortet die KI ohne Belege.",
      rat: kand.length >= 2 ? "Bis zu drei verschiedene KIs antworten unabhängig. Die stärkste führt zusammen, worin sie sich einig sind, und nennt Widersprüche als unsicher."
        : (beste ? "Dafür müssen mindestens zwei KIs verbunden sein. Im Moment antwortet eine." : "Dafür müssen mindestens zwei KIs verbunden sein. Bis dahin antwortet TARAMAX selbst."),
      team: !beste ? "Dafür muss eine KI verbunden sein. Bis dahin antwortet TARAMAX selbst." : "Ein Team aus Rollen arbeitet nacheinander: " + (datenbank() ? "Recherche in der Datenbank, " : "") + "Entwurf, Kritik" + (kand.length >= 2 ? " durch eine zweite KI" : "") +
        (datenbank() ? ", Belegprüfung durch TARAMAX" : "") + ", Schlussfassung. Gründlicher als „Schnell“, dauert aber länger." };
    if (!brain && mitKI) { out.push(el("p", { "class": "leise klein-text", text: erkl[F.modus] })); }
    if (!brain && mitKI) { var ratLink = el("a", { "class": "klein-text", id: "f-rat-link", href: "#rat", text: F.modus === "rat" ? "Auch ChatGPT, Claude, Gemini und andere dazuholen: Großer Rat" : "Abkürzung: dieselbe Frage an ChatGPT, Gemini, Perplexity und andere geben" }); ratLink.addEventListener("click", function () { var letzte = F.verlauf.filter(function (x) { return x.role === "user"; }).pop(); if (trim(F.entwurf || "")) { R.frage = trim(F.entwurf); } else if (letzte && !trim(R.frage)) { R.frage = String(letzte.content || "").slice(0, 2000); } }); out.push(ratLink); }
    if (pr && !brain && mitKI) { out.push(schalter("f-projekt", "Mein Projekt einbeziehen", "„" + pr.titel + "“", F.mitProjekt, function (an) { F.mitProjekt = an; })); }

    var log = el("div", { "class": "chat", id: "chat" });
    if (!F.verlauf.length) {
      var vorschlaege = pr ? ["Hilf mir, eine Fragestellung für mein Projekt zu finden.", "Wie fange ich am besten an?", "Was ist eine Fragestellung?"] : ["Was ist eine Hausarbeit?", "Wie finde ich ein Thema?", "Wie zitiere ich richtig?"];
      log.appendChild(el("div", { "class": "zeile" }, vorschlaege.map(function (v) { return knopf(v, function () { sende(v); }, "klein"); })));
    }
    for (i = 0; i < F.verlauf.length; i++) {
      var m = F.verlauf[i], letzte = i === F.verlauf.length - 1;
      if (m.role === "user") { log.appendChild(el("div", { "class": "blase ich", text: m.content })); continue; }
      log.appendChild(antwortKarte(m, letzte && F.laeuft));
    }
    out.push(log);
    out.push(feld("f-frage", brain ? "Deine Antwort" : "Deine Frage oder dein Text", "", { type: "textarea", wert: F.entwurf, merke: function (v) { F.entwurf = v; } }));
    out.push(el("div", { "class": "zeile" }, [
      F.laeuft ? knopf("Abbrechen", function () { if (F.stopp) { F.stopp.abort(); } }, "stop") : knopf("Senden", function () { sende(wert("f-frage")); }, "haupt"),
      F.verlauf.length && !F.laeuft ? knopf("Neues Gespräch", function () { F.verlauf = []; F.kern = null; F.thema = ""; zeichne(); }, "klein") : null]));
    return out;
  }
  function antwortKarte(m, laeuft) {
    var teile = [], meta = m.meta || {}, i;
    if (laeuft) { teile.push(el("p", { "class": "leise klein-text", id: "f-status", text: F.status || "TARAMAX arbeitet …" })); }
    teile.push(el("div", { "class": "blase", id: laeuft ? "f-live" : null, text: String(m.content || (laeuft ? "…" : "")).replace(/\*\*([^*\n]+)\*\*/g, "$1") }));
    if (laeuft) { return el("div", { "class": "antwort" }, teile); }
    if (meta.ablauf) { if (meta.ablauf.frage && meta.ablauf.stand === "plan") { teile.push(el("p", { text: AB.FRAGE(meta.ablauf.art) })); } teile.push(AB.karte(meta.ablauf)); if (meta.nurAblauf) { return el("div", { "class": "antwort" }, teile); } }
    if (meta.pruefung) {
      var p = meta.pruefung, punkteListe = [];
      if (p.zitiert.length && !p.ungueltig.length) { punkteListe.push(el("li", { text: "Alle Verweise zeigen auf Treffer aus der Datenbank (" + p.zitiert.length + " von " + meta.treffer.length + " genutzt)." })); }
      if (!p.zitiert.length) { punkteListe.push(el("li", { text: "Die Antwort belegt nichts mit den Treffern. Behandle sie als unbelegt." })); }
      if (p.ungueltig.length) { punkteListe.push(el("li", { text: "Verweis auf Treffer " + p.ungueltig.map(function (n) { return "[" + n + "]"; }).join(", ") + ", den es nicht gibt. Diese Aussage nicht übernehmen." })); }
      if (p.fremdeQuellen.length) { punkteListe.push(el("li", { text: "Nennt Quellen, die nicht in der Trefferliste stehen: " + p.fremdeQuellen.join("; ") + ". Nicht verwenden, bevor du sie selbst geprüft hast." })); }
      p.zahlOhneBeleg.forEach(function (s) { punkteListe.push(el("li", { text: "Zahl ohne Beleg: „" + s + "“" })); });
      punkteListe.push(el("li", { text: "Die KI kannte nur Titel und Kurzfassungen. Lies die Quellen selbst, bevor du sie zitierst; Seitenzahlen findest du nur dort." }));
      teile.push(el("div", { "class": "pruefung" + (p.ok ? "" : " warn") }, [el("strong", { text: p.ok ? "Selbstprüfung bestanden" : "Selbstprüfung: bitte beachten" }), el("ul", {}, punkteListe)]));
    }
    if (meta.treffer && meta.treffer.length) {
      var profil = daten().profil.profil_id, liste = el("ol", { "class": "treffer" });
      meta.treffer.forEach(function (q) {
        var zeile = [el("span", { text: HW.text(HW.vollbeleg(q, profil)) + " " })];
        zeile.push(QK.fuss(q));
        zeile.push(knopf("In die Zitierhilfe", function () { uebernimm(q); location.hash = "#quellen"; }, "klein"));
        liste.appendChild(el("li", {}, zeile));
      });
      var offen = el("details", {}, [el("summary", {}, [el("strong", { text: "Treffer aus der Datenbank (" + meta.treffer.length + ")" })]),
        meta.suchen ? el("p", { "class": "leise klein-text", text: "Gesucht nach: " + meta.suchen.join(" · ") + " · gefunden bei Crossref am " + HW.de(heute()) }) : null, liste]);
      if (meta.wissen || meta.offen) { offen.setAttribute("open", "open"); }
      teile.push(offen);
    }
    if (meta.quelle) {
      var qr = meta.quelle, qt = [el("div", { "class": "zeile" }, [pille(STATUS[qr.status][0], STATUS[qr.status][1]), el("span", { "class": "leise klein-text", text: "geprüft über " + qr.weg })]), el("p", { text: qr.meldung })];
      if (qr.abweichungen.length) { qt.push(el("ul", { "class": "klein-text" }, qr.abweichungen.map(function (x) { return el("li", { text: x }); }))); }
      if (qr.treffer) {
        qt.push(el("div", { "class": "ausgabe klein-text", text: "Laut " + qr.treffer.geprueft.dienst + ": " + HW.text(HW.vollbeleg(qr.treffer, daten().profil.profil_id)) }));
        qt.push(el("div", { "class": "zeile" }, [knopf("In die Zitierhilfe", function () { uebernimm(qr.treffer); location.hash = "#quellen"; }, "klein")]));
      }
      teile.push(el("div", { "class": "verbindung", id: "f-quelle" }, qt));
    }
    if (meta.links && meta.links.length) { teile.push(el("ul", { "class": "netz-links klein-text" }, meta.links.map(function (x) { return el("li", {}, [el("a", { href: x.u, target: "_blank", rel: "noopener noreferrer", text: x.t })]); }))); }
    if (meta.kern && meta.kern.knoepfe.length) { teile.push(el("div", { "class": "zeile kern-knoepfe" }, meta.kern.knoepfe.slice(0, 2).map(kernKnopf))); if (meta.kern.knoepfe.length > 2) { teile.push(el("details", { "class": "warum" }, [el("summary", { text: "Mehr" }), el("div", { "class": "zeile kern-knoepfe" }, meta.kern.knoepfe.slice(2, 5).map(kernKnopf))])); } }
    if (meta.team && meta.team.length) {
      var gang = meta.team.map(function (s) {
        return el("div", { "class": "verbindung" }, [el("strong", { text: s.rolle + " · " + s.name }), s.text || s.fehler ? el("div", { "class": "blase leise", text: s.text || ("ausgefallen: " + s.fehler) }) : null]);
      });
      if (meta.treffer && meta.treffer.length) { gang.unshift(el("div", { "class": "verbindung" }, [el("strong", { text: "Recherche · Crossref, " + meta.treffer.length + " Treffer" })])); }
      teile.push(el("details", {}, [el("summary", {}, [el("strong", { text: "So hat das Team gearbeitet" })])].concat(gang)));
    }
    if (meta.schmiede && meta.schmiede.length) {
      teile.push(el("details", {}, [el("summary", {}, [el("strong", { text: "So ist die Idee entstanden" })])].concat(meta.schmiede.map(function (s) {
        return el("div", { "class": "verbindung" }, [el("strong", { text: s.rolle + " · " + s.name }), el("div", { "class": "blase leise", text: s.text || ("ausgefallen: " + s.fehler) })]);
      }))));
    }
    if (meta.einzel && meta.einzel.length > 1) {
      teile.push(el("details", {}, [el("summary", {}, [el("strong", { text: "Einzelne Antworten ansehen" })])].concat(meta.einzel.map(function (x) {
        return el("div", { "class": "verbindung" }, [el("strong", { text: x.name }), el("div", { "class": "blase leise", text: x.text || ("hat nicht geantwortet: " + x.fehler) })]);
      }))));
    }
    if (meta.tat && !meta.ablauf && !meta.tat.entschieden && F.warte && F.warte.tat === meta.tat) { teile.push(el("div", { "class": "angebot", id: "soll-ich" }, [el("p", { text: meta.tat.frage }), el("div", { "class": "zeile" }, [knopf("Ja", function () { tatUrteil(meta.tat, true); }, "haupt klein"), knopf("Nein", function () { tatUrteil(meta.tat, false); }, "klein")])])); }
    if (meta.angebot) {
      var ang = meta.angebot;
      if (!ang.entschieden && !HWV.ist(Z, ang.id)) {
        teile.push(el("div", { "class": "angebot" }, [el("span", { "class": "fk-marke", text: "Vorschlag" }), el("p", { text: ang.frage }),
          el("div", { "class": "zeile" }, [knopf("Ja, einbauen", function () { HWV.entscheide(Z, ang.id, true); ang.entschieden = "an"; sichern(); zeichne(true); }, "haupt klein"),
            knopf("Nein", function () { HWV.entscheide(Z, ang.id, false); ang.entschieden = "nein"; sichern(); zeichne(true); }, "klein")])]));
      } else if (ang.entschieden === "an") {
        teile.push(el("div", { "class": "eingebaut" }, [zeichen("haken"), el("strong", { "class": "wachse", text: "Eingebaut: " + ang.name }), bausteinLink(ang.id, "Öffnen")]));
      }
    }
    // Unter der Antwort nur das Noetigste: Daumen, „Genauer erklaeren“ und – eingeklappt – warum so geantwortet wurde.
    var st = meta.steuer, warum = [];
    if (st && !meta.fehler) { warum.push(meta.ausfall ? "Die KIs haben nicht geantwortet – deshalb habe ich selbst geantwortet." : st.grund); }
    if (meta.von) { warum.push("Antwort von: " + meta.von + (meta.kiGrund && !meta.ausfall ? " (" + meta.kiGrund + ")" : "")); }
    if (meta.versuche && meta.versuche.length) { warum.push((meta.fehler ? "Versucht: " : "Vorher versucht: ") + meta.versuche.map(function (v) { return v.name + " – " + v.fehler; }).join(" · ")); }
    var reihe = [];
    if (st && !meta.fehler && m.content) {
      if (meta.bewertet) { reihe.push(el("span", { "class": "leise klein-text", text: meta.bewertet === "gut" ? "Danke!" : "Danke. Ich merke mir das." })); }
      else {
        var wer = meta.weg === "kern" ? "kern" : (meta.kiId || "kern");
        reihe.push(el("button", { type: "button", "class": "klein daumen", "aria-label": "Hilfreich" }, [zeichen("daumen", 20)]));
        reihe[reihe.length - 1].addEventListener("click", function () { gehirnNote(meta.gehirn, true); HWS.bewerte(st.aufgabe, wer, true); if (meta.schwarm && SW.obj) { try { SW.obj.feedback(meta.schwarm.id, true); } catch (e) {} } if (meta.schmiede) { HWS.geschmackLernen(meta.sieger, true, m.content); } meta.bewertet = "gut"; zeichneChat(); });
        reihe.push(el("button", { type: "button", "class": "klein daumen", "aria-label": "Nicht hilfreich" }, [zeichen("runter", 20)]));
        reihe[reihe.length - 1].addEventListener("click", function () { gehirnNote(meta.gehirn, false); HWS.bewerte(st.aufgabe, wer, false); if (meta.schwarm && SW.obj) { try { SW.obj.feedback(meta.schwarm.id, false); } catch (e) {} } if (meta.schmiede) { HWS.geschmackLernen(meta.sieger, false, m.content); } meta.bewertet = "schlecht"; zeichneChat(); });
      }
      if (meta.weg === "kern" && (st.aufgabe === "wissen" || st.aufgabe === "frei") && meta.frage && HWK.kandidaten().length && !F.laeuft) {
        reihe.push(knopf("Genauer erklären", function () { HWS.mehrGewuenscht(st.aufgabe); F.zwang = "schnell"; sende(meta.frage); }, "klein"));
      }
    }
    if (m.content && !meta.fehler && !meta.befehl && m.content.length > 280) { reihe.push(kopierKnopf("Kopieren", function () { return m.content; }, "klein")); }
    if (reihe.length) { teile.push(el("div", { "class": "zeile" }, reihe)); }
    if (warum.length) { teile.push(el("details", { "class": "warum grund" }, [el("summary", { text: "Warum so?" }), el("p", { "class": "leise klein-text", text: warum.join("\n") })])); }
    return el("div", { "class": "antwort" }, teile);
  }

  // ============================================================ Quellen
  var FELDER = { buch: ["autoren", "jahr", "titel", "untertitel", "auflage", "ort", "verlag", "doi"],
    kapitel: ["autoren", "jahr", "titel", "untertitel", "herausgeber", "sammelband", "seiten", "auflage", "ort", "verlag", "doi"],
    zeitschrift: ["autoren", "jahr", "titel", "untertitel", "zeitschrift", "jahrgang", "heft", "seiten", "doi"],
    webseite: ["autoren", "institution", "jahr", "titel", "url", "zugriff"] };
  var NAME = { autoren: ["Autor*innen", "(Nachname, Vorname; mehrere mit Semikolon trennen)"], jahr: ["Jahr"], titel: ["Titel"], untertitel: ["Untertitel"], auflage: ["Auflage", "(z. B. 2. Auflage)"], ort: ["Ort"], verlag: ["Verlag"], doi: ["DOI", "(ohne https://doi.org/)"],
    herausgeber: ["Herausgeber*innen des Sammelbands", "(Nachname, Vorname; …)"], sammelband: ["Titel des Sammelbands"], seiten: ["Seiten", "(z. B. 201-225)"], zeitschrift: ["Zeitschrift"], jahrgang: ["Jahrgang"], heft: ["Heft"],
    institution: ["Institution", "(wenn keine Person als Autor*in genannt ist)"], url: ["Internetadresse"], zugriff: ["Zugriff am"] };
  /* Uebernimmt einen geprueften Datensatz in die Zitierhilfe. */
  function uebernimm(q) {
    Q.typ = FELDER[q.typ] ? q.typ : "buch"; Q.f = {};
    FELDER[Q.typ].forEach(function (f) { var v = q[f]; Q.f[f] = Object.prototype.toString.call(v) === "[object Array]" ? v.join("; ") : (v || ""); });
    Q.geprueft = q.geprueft || null; Q.hinweise = q.hinweise || []; Q.seite = ""; QS.reiter = "zitieren";
  }
  function quelleAusFormular() {
    var q = { typ: Q.typ }, f = FELDER[Q.typ];
    for (var i = 0; i < f.length; i++) { q[f[i]] = Q.f[f[i]] || ""; }
    q.autoren = HW.liste(q.autoren); q.herausgeber = HW.liste(q.herausgeber || "");
    return q;
  }
  var STATUS = { ok: ["gefunden", "gut"], warn: ["Abweichung", "warn"], fail: ["Fehler", "stop"], offen: ["nicht prüfbar", "grau"] };
  function ergebnisKarte(r, mitEintrag) {
    var profil = Q.profil || daten().profil.profil_id, teile = [];
    teile.push(el("div", { "class": "zeile" }, [pille(STATUS[r.status][0], STATUS[r.status][1]), el("span", { "class": "leise klein-text", text: "geprüft über " + r.weg })]));
    if (mitEintrag) { teile.push(el("p", { "class": "klein-text", text: r.eintrag })); }
    teile.push(el("p", { text: r.meldung }));
    if (r.abweichungen.length) { teile.push(el("ul", { "class": "klein-text" }, r.abweichungen.map(function (a) { return el("li", { text: a }); }))); }
    if (r.treffer) {
      teile.push(el("div", { "class": "ausgabe klein-text", text: "Laut " + r.treffer.geprueft.dienst + ": " + HW.text(HW.vollbeleg(r.treffer, profil)) }));
      teile.push(el("div", { "class": "zeile" }, [knopf("In die Zitierhilfe übernehmen", function () { uebernimm(r.treffer); zeichne(); fokus("z-seite"); }, "klein")]));
    }
    return el("div", { "class": "verbindung" }, teile);
  }
  /* Suchen: Woerter rein, echte Quellen raus. Jede mit Preis und deutscher Zusammenfassung. */
  function quellenSuche() {
    if (!datenbank()) { return [el("p", { text: "Hier kann ich nicht im Internet suchen." })]; }
    function los() {
      var t = wert("qs-such"); if (!t) { fokus("qs-such"); return; } QS.such = t; QS.sucht = true; QS.treffer = null; QS.suchFehler = ""; QS.dazu = {}; QS.auf = -1; zeichne(true);
      (HWK.kandidaten().length ? suchbegriffeKI(t, [], null).then(null, function () { return null; }) : Promise.resolve(null)).then(function (sb) { return HWQ.recherche(sb && sb.length ? sb : [HWQ.suchbegriffe(t) || t], 10); })
        .then(function (l) { QS.treffer = l; }, function (e) { QS.suchFehler = fehlerText(e); }).then(function () { QS.sucht = false; if (seite() === "quellen") { zeichne(true); } });
    }
    var a = LR.daten().arbeiten.filter(function (x) { return HWA.schritt(x)[0] !== "fertig"; })[0] || LR.daten().arbeiten[0], out = [el("div", { "class": "karte" }, [
      feld("qs-such", "Wozu suchst du etwas?", "", { wert: QS.such, placeholder: "z. B. Bienen in der Stadt", enterkeyhint: "search", merke: function (v) { QS.such = v; } }), QK.wahl(function () { if (QS.treffer || QS.suchFehler) { los(); } else { zeichne(true); } }), knopf(QS.sucht ? "Sucht …" : "Suchen", los, "haupt", QS.sucht)])];
    out[0].addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && e.target.id === "qs-such" && !QS.sucht) { e.preventDefault(); los(); } });
    if (QS.suchFehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: QS.suchFehler })); }
    if (QS.treffer && !QS.treffer.length) { out.push(el("p", { id: "qs-nichts", text: nurFrei() ? "Kostenlos lesbar habe ich dazu nichts gefunden. Probier andere Wörter oder tippe auf „Alle Quellen“." : "Dazu habe ich nichts gefunden. Probier andere Wörter." })); }
    (QS.treffer || []).forEach(function (q, i) {
      var da = QS.dazu[i] || a && a.quellen.some(function (x) { return (x.doi || x.titel) === (q.doi || q.titel) && x.an; });
      var kn = a ? knopf(da ? "Ist in deiner Arbeit" : "In meine Arbeit", function () { UR.quellenDazu(a, [q]); a.quellen.forEach(function (x) { if ((x.doi || x.titel) === (q.doi || q.titel)) { x.an = true; } }); QS.dazu[i] = true; QS.auf = i; LR.sichern(); zeichne(true); }, "haupt klein", !!da) : knopf("Zitieren", function () { uebernimm(q); zeichne(); }, "klein");
      var karte = el("details", { "class": "karte q-treffer", id: "qs-t" + i }, [el("summary", {}, [el("strong", { "class": "block", text: q.titel + (q.untertitel ? ": " + q.untertitel : "") }), el("span", { "class": "leise klein-text block", text: QK.zeile(q) }), QK.fuss(q)]), el("div", { "class": "zeile" }, [kn])]);
      if (QS.auf === i) { karte.setAttribute("open", "open"); } karte.addEventListener("toggle", function () { if (karte.open) { QS.auf = i; } else if (QS.auf === i) { QS.auf = -1; } }); out.push(karte);
    });
    if (QS.treffer && QS.treffer.length) { out.push(el("p", { "class": "leise klein-text", text: "Tippe eine Quelle an, dann kannst du sie lesen oder in deine Arbeit legen. Alle Quellen gibt es wirklich. Kostet etwas Geld, frag zuerst in deiner Bibliothek." })); }
    return out;
  }
  function nurFrei() { return !Z || Z.quellenAlle !== true; }          // Voreinstellung: nur kostenlose. Studierende haben oft wenig Geld
  function zeigeQuellen() {
    var z = daten(), out = [], k;
    if (!Q.profil) { Q.profil = z.profil.profil_id; }
    if (QS.reiter === "suchen") { return out.concat(quellenSuche(), [el("details", { "class": "fertig-liste", id: "qs-mehr" }, [el("summary", { text: "Mehr" }), el("div", { "class": "zeile" }, [knopf("Eine Quelle prüfen", function () { QS.reiter = "pruefen"; zeichne(); }, "klein"), knopf("Richtig zitieren", function () { QS.reiter = "zitieren"; zeichne(); }, "klein")])])]); }
    out.push(reiter([["suchen", "Suchen"], ["pruefen", "Prüfen"], ["zitieren", "Zitieren"]], QS.reiter, function (r) { QS.reiter = r; zeichne(); }, "Quellen"));
    if (QS.reiter === "zitieren") { return out.concat(zitierhilfe()); }
    out.push(el("p", { "class": "leise", text: "Hier prüfe ich, ob es ein Buch oder einen Text wirklich gibt. Unter „Zitieren“ zeige ich dir, wie du ihn richtig angibst." }));

    // --- Gibt es diese Quelle?
    if (datenbank()) {
      var pruef = [el("h3", { text: "Gibt es diese Quelle?" }),
        feld("qs-eingabe", "Titel und Autor – oder die Nummer (ISBN oder DOI)", "", { wert: QS.eingabe, merke: function (v) { QS.eingabe = v; } }),
        el("div", { "class": "zeile" }, [knopf(QS.laeuft ? "Wird geprüft …" : "Prüfen", function () {
          if (!wert("qs-eingabe")) { fokus("qs-eingabe"); return; }
          QS.eingabe = wert("qs-eingabe"); QS.laeuft = true; QS.erg = null; zeichne();
          HWQ.pruefeEintrag(QS.eingabe).then(function (r) { QS.erg = r; QS.laeuft = false; zeichne(seite() !== "quellen" ? true : undefined); });
        }, "haupt", QS.laeuft)]),
        el("p", { "class": "leise klein-text", text: "Die Abfrage geht ohne Konto an die offenen Datenbanken Crossref und doi.org, bei einer ISBN an Open Library und Google Books." })];
      if (QS.erg) { pruef.push(ergebnisKarte(QS.erg, false)); }
      out.push(el("div", { "class": "karte" }, pruef));

      var listeTeile = [el("summary", {}, [el("strong", { text: "Ganze Literaturliste prüfen" })]),
        el("p", { "class": "leise klein-text", text: "Füge dein Literaturverzeichnis ein. Jeder Eintrag wird einzeln geprüft (höchstens 40). „Nicht prüfbar“ heißt nicht „erfunden“: Bücher, Berichte und Webseiten fehlen oft in diesen Datenbanken." }),
        feld("qs-liste", "Literaturliste", "", { type: "textarea", wert: QS.liste, merke: function (v) { QS.liste = v; } }),
        el("div", { "class": "zeile" }, [knopf(QS.listeLaeuft ? "Wird geprüft …" : "Liste prüfen", function () {
          if (!wert("qs-liste")) { fokus("qs-liste"); return; }
          QS.liste = wert("qs-liste"); QS.listeLaeuft = true; QS.listeErg = null; QS.fort = ""; zeichne();
          HWQ.listePruefen(QS.liste, function (a, b) { QS.fort = a + " von " + b + " geprüft"; setzeLive("qs-fort", QS.fort); }).then(function (r) { QS.listeErg = r; QS.listeLaeuft = false; zeichne(seite() !== "quellen" ? true : undefined); });
        }, "", QS.listeLaeuft), el("span", { "class": "leise klein-text", id: "qs-fort", text: QS.fort })])];
      if (QS.listeErg) {
        var zahl = { ok: 0, warn: 0, fail: 0, offen: 0 }; QS.listeErg.forEach(function (r) { zahl[r.status]++; });
        listeTeile.push(el("p", {}, [el("strong", { text: QS.listeErg.length + " Einträge: " }), zahl.ok + " gefunden · " + zahl.warn + " mit Abweichung · " + zahl.fail + " fehlerhaft · " + zahl.offen + " nicht prüfbar"]));
        QS.listeErg.forEach(function (r) { listeTeile.push(ergebnisKarte(r, true)); });
      }
      var det = el("details", { "class": "karte" }, listeTeile); if (QS.listeErg || QS.listeLaeuft || QS.liste) { det.setAttribute("open", "open"); }
      out.push(det);
    } else {
      out.push(el("div", { "class": "karte" }, [el("h3", { text: "Gibt es diese Quelle?" }),
        el("p", { text: ARTEFAKT ? "In dieser Ansicht (Claude-Artefakt) sind Abfragen bei Literaturdatenbanken gesperrt. Die Datei-Version von TARAMAX kann Quellen bei Crossref, doi.org und Open Library prüfen." : "Dieser Browser kann keine Internetabfragen senden." })]));
    }

    return out;
  }
  function zitierhilfe() {
    var out = [], k, profile = []; for (k in HW.PROFILE) { profile.push([k, HW.PROFILE[k].name]); }
    var ausVoll = el("div", { "class": "ausgabe", id: "aus-voll" }), ausKurz = el("div", { "class": "ausgabe", id: "aus-kurz" }), status = el("p", { "class": "leise klein-text", id: "aus-status" });
    function rechne() {
      var q = quelleAusFormular(), runs = HW.vollbeleg(q, Q.profil), i;
      while (ausVoll.firstChild) { ausVoll.removeChild(ausVoll.firstChild); }
      for (i = 0; i < runs.length; i++) { ausVoll.appendChild(runs[i].i ? el("em", { text: runs[i].t }) : document.createTextNode(runs[i].t)); }
      ausKurz.textContent = HW.kurzbeleg(q, Q.profil, Q.seite, Q.para);
      var P = HW.PROFILE[Q.profil];
      status.textContent = (Q.geprueft ? "Angaben übernommen aus " + Q.geprueft.dienst + " am " + HW.de(Q.geprueft.datum) + ". " : "Von Hand eingegeben – ob es die Quelle gibt, ist nicht geprüft. ") +
        (P.offiziell ? "Form nach offiziellem Leitfaden. " : "Standardprofil: vor der Abgabe mit dem Leitfaden deines Fachs vergleichen. ") +
        (P.modus === "fussnote" ? "Der Kurzbeleg gehört in die Fußnote; bei der ersten Nennung steht dort die vollständige Angabe mit Seite." : "Der Kurzbeleg steht im Text.");
    }
    var kopf = el("div", { "class": "raster" }, [auswahl("z-profil", "Zitierweise", profile, Q.profil, function (v) { Q.profil = v; rechne(); }),
      auswahl("z-typ", "Art der Quelle", [["buch", "Buch"], ["kapitel", "Beitrag in einem Sammelband"], ["zeitschrift", "Zeitschriftenartikel"], ["webseite", "Internetseite"]], Q.typ, function (v) { Q.typ = v; Q.geprueft = null; Q.hinweise = []; zeichne(); })]);
    var felder = el("div", { "class": "raster" });
    FELDER[Q.typ].forEach(function (name) {
      felder.appendChild(feld("z-" + name, NAME[name][0], NAME[name][1] || "", { type: name === "zugriff" ? "date" : "text", wert: Q.f[name] || "",
        merke: function (v) { Q.f[name] = v; if (Q.geprueft) { Q.geprueft = null; } rechne(); } }));
    });
    var para = el("input", { type: "checkbox", id: "z-para" }); para.checked = Q.para; para.addEventListener("change", function () { Q.para = para.checked; rechne(); });
    var formular = [kopf];
    if (Q.hinweise.length) { formular.push(el("div", { "class": "pruefung warn" }, [el("strong", { text: "Bitte ergänzen oder prüfen" }), el("ul", {}, Q.hinweise.map(function (h) { return el("li", { text: h }); }))])); }
    formular.push(felder);
    formular.push(el("div", { "class": "raster" }, [feld("z-seite", "Zitierte Seite", "(für den Kurzbeleg – steht nur in der Quelle selbst)", { wert: Q.seite, merke: function (v) { Q.seite = v; rechne(); } }),
      el("label", { "for": "z-para", "class": "schalter", style: "align-self:end;padding-bottom:10px" }, [para, "sinngemäß wiedergegeben (Paraphrase)"])]));
    formular.push(knopf("Felder leeren", function () { Q.f = {}; Q.geprueft = null; Q.hinweise = []; Q.seite = ""; zeichne(); }, "klein"));
    out.push(el("div", { "class": "karte" }, formular));
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Im Literaturverzeichnis" }), ausVoll, kopierKnopf("Kopieren", function () { return ausVoll.textContent; }),
      el("h3", { text: "Kurzbeleg" }), ausKurz, kopierKnopf("Kopieren", function () { return ausKurz.textContent; }), status]));
    rechne();
    return out;
  }

  // ============================================================ Wissen
  function zeigeWissen() {
    if (PK.offen()) { return PK.zeige(); }
    var out = PK.zeige(), liste = el("div", { id: "w-liste" });
    function fuelle() {
      while (liste.firstChild) { liste.removeChild(liste.firstChild); }
      var tr = HWW.suche(W.suche);
      if (!tr.length) { liste.appendChild(el("p", { "class": "leise", text: "Dazu steht nichts im Grundwissen. Stell die Frage im Bereich „Fragen“." })); }
      tr.forEach(function (e) {
        var kinder = [el("summary", {}, [el("strong", { text: e.titel }), el("div", { "class": "leise klein-text", text: e.kurz })])];
        e.text.forEach(function (absatz) { kinder.push(el("p", { text: absatz })); });
        kinder.push(knopf("Dazu eine Frage stellen", function () { F.entwurf = "Ich habe eine Frage zu „" + e.titel + "“: "; oeffneChat(); }, "klein"));
        var d = el("details", { "class": "karte" }, kinder); d.style.marginTop = "12px";
        if (W.suche && tr.length === 1) { d.setAttribute("open", "open"); }
        liste.appendChild(d);
      });
    }
    out.push(el("h2", { text: "Wissenschaftlich arbeiten" })); out.push(el("p", { "class": "leise", text: "Fest eingebaut, funktioniert ohne Internet und ohne KI. Was genau gilt, legt jede Hochschule selbst fest." }));
    out.push(feld("w-suche", "Suchen", "(z. B. Fußnote, Fragestellung, Plagiat)", { wert: W.suche, merke: function (v) { W.suche = v; fuelle(); } }));
    fuelle(); out.push(liste);
    return out;
  }

  // ============================================================ Werkzeuge (ohne KI, ohne Internet)
  function zeigeWerkzeuge() {
    var out = [], pr = laufendesProjekt();
    out.push(reiter([["zeitplan", "Zeitplan"], ["gliederung", "Gliederung"]], WZ.reiter, function (r) { WZ.reiter = r; zeichne(); }, "Werkzeug"));
    out.push(el("p", { "class": "leise", text: "Das erledigt TARAMAX allein: ohne KI, ohne Internet, nach festen Regeln." }));
    if (WZ.reiter === "zeitplan") {
      if (!WZ.frist && pr && pr.frist) { WZ.frist = pr.frist; }
      out.push(el("div", { "class": "karte" }, [feld("wz-frist", "Abgabe am", "", { type: "date", wert: WZ.frist, merke: function (v) { WZ.frist = v; } }),
        knopf("Plan erstellen", function () { WZ.frist = wert("wz-frist"); WZ.plan = true; zeichne(); }, "haupt")]));
      if (WZ.plan) {
        var zp = HWT.zeitplan(WZ.frist, heute());
        if (zp.fehler) { out.push(el("div", { "class": "hinweis" }, [el("p", { text: zp.fehler })])); }
        else {
          var schritte = zp.etappen.map(function (e) {
            return el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: e.name }),
              el("span", { "class": "leise klein-text", text: (e.von === e.bis ? HW.de(e.von) : HW.de(e.von) + " bis " + HW.de(e.bis)) + " · " + e.tage + (e.tage === 1 ? " Tag" : " Tage") })]);
          });
          out.push(el("div", { "class": "karte", id: "wz-plan" }, [el("h3", { text: zp.tage + " Tage bis zur Abgabe" }), zp.hinweis ? el("p", { style: "color:var(--warn)", text: zp.hinweis }) : null].concat(schritte)
            .concat([el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: "Abgabe" }), el("span", { "class": "leise klein-text", text: HW.de(zp.abgabe) })])])));
        }
      }
    } else {
      if (!WZ.typ) { WZ.typ = pr ? pr.typ : "hausarbeit"; }
      var arten = [["hausarbeit", "Hausarbeit"], ["bachelorarbeit", "Bachelorarbeit"], ["masterarbeit", "Masterarbeit"], ["dissertation", "Dissertation"], ["werkreflexion", "Werkreflexion (Kunst und Gestaltung)"], ["expose", "Exposé"]];
      if (!arten.filter(function (a) { return a[0] === WZ.typ; }).length) { WZ.typ = "hausarbeit"; }
      out.push(el("div", { "class": "karte" }, [auswahl("wz-typ", "Art der Arbeit", arten, WZ.typ, function (v) { WZ.typ = v; }),
        feld("wz-seiten", "Geplanter Umfang in Seiten", "(ohne Titelblatt und Verzeichnisse)", { inputmode: "decimal", wert: WZ.seiten, merke: function (v) { WZ.seiten = v; } }),
        knopf("Gliederung vorschlagen", function () { WZ.seiten = wert("wz-seiten"); WZ.typ = wert("wz-typ"); WZ.gliederung = true; zeichne(); }, "haupt")]));
      if (WZ.gliederung) {
        var gl = HWT.gliederung(WZ.typ, WZ.seiten);
        if (gl.fehler) { out.push(el("div", { "class": "hinweis" }, [el("p", { text: gl.fehler })])); }
        else {
          var text = gl.kapitel.map(function (k) { return k.nr + " " + k.titel + " (etwa " + k.woerter + " Wörter)"; }).join("\n");
          out.push(el("div", { "class": "karte", id: "wz-gliederung" }, [el("h3", { text: "Etwa " + gl.woerter + " Wörter insgesamt" })].concat(gl.kapitel.map(function (k) {
            return el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: k.nr + " " + k.titel }), el("span", { "class": "leise klein-text block", text: "etwa " + k.woerter + " Wörter (" + k.anteil + " %) · " + k.inhalt })]);
          })).concat([el("p", { "class": "leise klein-text", text: gl.hinweis }), kopierKnopf("Kopieren", function () { return text; })])));
        }
      }
    }
    return out;
  }
  // ============================================================ Zwischenpruefer: feste Regeln, Vorgaben aus dem Profil, auf Wunsch eine unabhaengige KI
  function hinweisListe(hinweise) {
    return hinweise.map(function (h) {
      return el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: h.art }), el("p", { text: h.text }),
        h.stellen && h.stellen.length ? el("ul", { "class": "klein-text leise" }, h.stellen.map(function (st) { return el("li", { text: st }); })) : null]);
    });
  }
  function anzahlHinweise(n) { return n ? n + (n === 1 ? " Hinweis" : " Hinweise") : "nichts Auffälliges"; }
  /* Eine KI liest den Text als fremde Gutachterin – wenn moeglich eine andere als die, die sonst antwortet. */
  function prueferKI() {
    var text = trim(ZP.text), kandA = HWK.kandidaten(), oeff = kandA.filter(function (x) { return x.privat === "oeffentlich"; }), kand = oeff.length < kandA.length ? kandA.filter(function (x) { return x.privat !== "oeffentlich"; }) : kandA, meiden = (kand.length > 1 ? [kand[0].id] : []).concat(oeff.length < kandA.length ? oeff.map(function (x) { return x.id; }) : []), P = HW.PROFILE[Z.profil.profil_id], vorg = trim([HWBL.voll(Z.profil, 3000), trim(Z.profil.vorgaben), HWU.alsText(Z.profil.regeln), (Z.profil.kriterien || []).length ? "Bewertungskriterien der Hochschule: " + Z.profil.kriterien.map(function (k) { return k.t; }).join(" | ").slice(0, 1500) : ""].filter(Boolean).join("\n"));
    if (!text || ZP.laeuft || !kand.length) { return; }
    var woP = [trim(Z.profil.studiengang || "") ? "im Studiengang " + trim(Z.profil.studiengang) : "", trim(Z.profil.hochschule || "") ? "an der Hochschule „" + trim(Z.profil.hochschule) + "“" : "an einer Hochschule"].filter(Boolean).join(" ");
    var sys = "Du bist eine unabhängige Gutachterin " + woP + " und prüfst einen Ausschnitt aus einer studentischen Arbeit. Du kennst die Person nicht. Du bist streng, aber sachlich.\n" +
      "Prüfe NUR, was im Text steht: 1. roter Faden und Aufbau, 2. Behauptungen ohne Beleg, 3. Widersprüche und Gedankensprünge, 4. unklare oder umgangssprachliche Stellen" + (vorg ? ", 5. Verstöße gegen die VORGABEN" : "") + ".\n" +
      "Regeln: Erfinde keine Quellen und keine Fakten. Schreibe den Text nicht um. Nenne höchstens sechs Punkte, die wichtigsten zuerst. Jeder Punkt: die Stelle (wenige Wörter wörtlich) – das Problem – ein Vorschlag in einem Satz. " +
      "Schließe mit einem Satz dazu, was am Text gelungen ist. Antworte auf Deutsch, ohne Einleitung.\nZITIERWEISE LAUT PROFIL: " + P.name + (vorg ? "\nVORGABEN (von der Person eingetragen):\n" + vorg : "");
    function platz(v) { return Math.max(1500, v.kontext - sys.length - 1500); }
    ZP.laeuft = true; ZP.ki = ""; ZP.kiVon = ""; ZP.fehler = ""; ZP.gekuerzt = false; ZP.stopp = typeof AbortController !== "undefined" ? new AbortController() : null;
    zeichne(true);
    HWK.frage(function (v) { return [{ role: "system", content: sys }, { role: "user", content: "TEXT:\n" + text.slice(0, platz(v)) }]; },
      { meiden: meiden, maxVersuche: 3, signal: ZP.stopp ? ZP.stopp.signal : undefined, onText: function (t) { setzeLive("zp-live", t || "…"); }, onStatus: function (t) { setzeLive("zp-status", t); } })
      .then(function (r) { ZP.ki = r.text; ZP.kiVon = r.verbindung.name; ZP.gekuerzt = text.length > platz(r.verbindung); }, function (e) { ZP.fehler = fehlerText(e); })
      .then(function () { ZP.laeuft = false; ZP.stopp = null; if (seite() === "pruefer") { zeichne(true); } });
  }
  function zeigePruefer() {
    var out = [], P = HW.PROFILE[Z.profil.profil_id], kandAlle = HWK.kandidaten(), kand = kandAlle.some(function (x) { return x.privat !== "oeffentlich"; }) ? kandAlle.filter(function (x) { return x.privat !== "oeffentlich"; }) : kandAlle, gut = kand.length > 1 ? kand[1] : kand[0], e = ZP.regeln, v = ZP.vorgaben;
    out.push(el("p", { "class": "leise", text: "Prüft deinen Text jederzeit unabhängig: nach festen Regeln und nach den Vorgaben in deinem Profil. Das geht ohne KI und ohne Internet." }));
    out.push(el("div", { "class": "karte" }, [feld("zp-text", "Dein Text", "(bleibt auf diesem Gerät)", { type: "textarea", wert: ZP.text, merke: function (t) { ZP.text = t; } }),
      el("div", { "class": "zeile", id: "zp-knoepfe" }, [knopf("Prüfen", function () {
        ZP.text = wert("zp-text"); ZP.regeln = HWT.textCheck(ZP.text); ZP.vorgaben = ZP.regeln.fehler ? null : HWT.vorgabenCheck(ZP.text, P); ZP.ki = ""; ZP.kiVon = ""; ZP.fehler = ""; zeichne();
      }, "haupt"), knopf("Auf Plagiat prüfen", function () { ZP.text = wert("zp-text"); SR.pruefeFrei(ZP.text); }, "klein"),
      knopf("Korrigieren", function () { ZP.text = wert("zp-text"); var kt0 = trim(ZP.text); oeffneChat(kt0.length > 8 ? "Korrigiere diesen Text: " + kt0 : "Korrigiere meinen Text"); }, "klein")])]));
    if (e && e.fehler) { out.push(el("div", { "class": "hinweis", id: "zp-fehler" }, [el("p", { text: e.fehler })])); }
    else if (e && v) {
      out.push(el("div", { "class": "karte", id: "zp-regeln" }, [el("h3", { text: "Feste Regeln: " + anzahlHinweise(e.hinweise.length) }),
        el("p", { "class": "leise klein-text", text: e.woerter + " Wörter (etwa " + String(e.seiten).replace(".", ",") + " Seiten) · " + e.saetze + " Sätze, im Schnitt " + e.satzlaenge + " Wörter · „ich“ " + e.ich + "×, „man“ " + e.man + "×" })]
        .concat(hinweisListe(e.hinweise)).concat([el("p", { "class": "leise klein-text", text: e.grenze })])));
      var vt = [el("h3", { text: "Vorgaben aus deinem Profil: " + anzahlHinweise(v.hinweise.length) }),
        el("p", { "class": "leise klein-text", text: "Zitierweise: " + P.name + " · gefunden: " + v.klammern + (v.klammern === 1 ? " Beleg" : " Belege") + " in Klammern, " + v.fussnoten + " Fußnotenzeichen" })].concat(hinweisListe(v.hinweise));
      HWU.check(Z.profil.regeln, ZP.text, (laufendesProjekt() || {}).typ).forEach(function (t) { vt.push(el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: "Leitfaden" }), el("p", { text: t })])); });
      var soll = HWN.seitenAus(Z.profil.vorgaben || "");
      if (soll) { vt.push(el("div", { "class": "verbindung" }, [el("strong", { "class": "block", text: "Umfang" }), el("p", { text: "In deinen Vorgaben stehen " + soll.replace(".", ",") + " Seiten. Dieser Text hat etwa " + String(e.seiten).replace(".", ",") + " Seiten." })])); }
      vt.push(el("p", { "class": "leise klein-text", text: "Geprüft wird die Form der Belege. Ob eine Quelle stimmt und ob die Seitenzahl richtig ist, zeigt nur der Blick ins Original." }));
      out.push(el("div", { "class": "karte", id: "zp-vorgaben" }, vt));
    }
    var kt = [el("h3", { text: "Unabhängige KI-Prüfung" })];
    out.push(el("div", { "class": "karte", id: "zp-gutachten" }, [el("h3", { text: "Vorab-Gutachten" }), el("p", { "class": "klein-text", text: "Ich lese deine Arbeit so, wie deine Prüfenden sie lesen: mit den Vorgaben und Kriterien deiner Hochschule. Du bekommst die größten Angriffspunkte, mögliche Fragen und was du zuerst ändern solltest." }), knopf("Vorab-Gutachten starten", function () { var tx = trim(wert("zp-text") || ZP.text || ""); oeffneChat(); zeigeAblauf("gutachten", tx, "So gehe ich vor:"); }, "klein")]));
    if (!gut) {
      kt.push(el("p", { "class": "leise", text: "Dafür muss eine KI verbunden sein. Die Prüfung nach festen Regeln läuft immer." }));
      kt.push(el("a", { "class": "app-link", href: "#ki", text: "KI-Verbindungen" }));
    } else {
      kt.push(el("p", { "class": "klein-text", text: "Eine KI liest deinen Text wie eine fremde Gutachterin" + (kand.length > 1 ? " – eine andere als die, die dir sonst antwortet" : "") + ". Dafür geht der Text an eine verbundene KI, zuerst an: " + gut.name + " (" + gut.privatText + ")." }));
      if (ZP.laeuft) {
        kt.push(el("p", { "class": "leise klein-text", id: "zp-status", text: "Die Gutachterin liest …" })); kt.push(el("div", { "class": "blase", id: "zp-live", text: "…" }));
        kt.push(knopf("Abbrechen", function () { if (ZP.stopp) { ZP.stopp.abort(); } }, "stop klein"));
      } else {
        if (ZP.ki) {
          kt.push(el("div", { "class": "blase", id: "zp-ki", text: ZP.ki }));
          kt.push(el("p", { "class": "leise klein-text", text: "Antwort von: " + ZP.kiVon + ". Eine KI kann sich irren: Prüfe jeden Einwand selbst." + (ZP.gekuerzt ? " Der Text war für diese KI zu lang; sie hat nur den Anfang gelesen." : "") }));
        }
        if (ZP.fehler) { kt.push(el("p", { "class": "fehler-text", id: "zp-ki-fehler", text: ZP.fehler })); }
        if (gut.privat === "oeffentlich") { kt.push(el("p", { "class": "hinweis klein-text", id: "zp-offen", text: "Achtung: Gerade ist nur diese eine KI frei. Sie läuft auf Rechnern von Freiwilligen. Schick dorthin nichts Geheimes, zum Beispiel keine unveröffentlichte Abschlussarbeit. Die Prüfung nach festen Regeln oben bleibt auf deinem Gerät." })); }
        kt.push(knopf(ZP.ki ? "Noch einmal prüfen lassen" : "KI-Prüfung starten", function () {
          ZP.text = wert("zp-text");
          if (trim(ZP.text).length < 200) { ZP.fehler = "Füge zuerst oben einen Text ein (mindestens einen Absatz)."; zeichne(true); return; }
          if (gut.privat === "oeffentlich" && window.confirm && !window.confirm("Dein Text geht an Rechner von Freiwilligen. Behandle ihn dort wie öffentlich.\n\nTrotzdem senden?")) { return; }
          prueferKI();
        }, "klein"));
      }
    }
    out.push(el("div", { "class": "karte", id: "zp-ki-karte" }, kt));
    out.push(el("div", { "class": "karte", id: "zp-eigene" }, [el("h3", { text: "Vorgaben deiner Hochschule oder Lehrperson" }),
      el("p", { "class": "leise klein-text", text: "Trag hier ein, was für deine Arbeit gilt – am besten wörtlich aus dem Leitfaden: Umfang, Schrift, Zitierweise. Die KI-Prüfung hält sich daran." }),
      feld("zp-vorgaben-text", "Vorgaben", "", { type: "textarea", wert: Z.profil.vorgaben || "" }),
      el("div", { "class": "zeile" }, [knopf("Speichern", function () { Z.profil.vorgaben = wert("zp-vorgaben-text"); ZP.gemerkt = true; sichern(); zeichne(true); }, "klein"),
        ZP.gemerkt ? el("span", { "class": "leise klein-text", role: "status", text: "Gespeichert." }) : null])]));
    return out;
  }
  /* Prueft beim Start die eigenen Kernfunktionen mit festen Beispielen. */
  function selbsttest() {
    var liste = [], ok = 0;
    function p(name, bed) { liste.push({ name: name, ok: !!bed }); if (bed) { ok++; } }
    try {
      p("Literaturangabe", HW.text(HW.vollbeleg({ typ: "buch", autoren: ["Eco, U."], jahr: 2007, titel: "Wie man eine wissenschaftliche Abschlussarbeit schreibt", ort: "Weinheim", verlag: "Juventa" }, "hawk-sag")) === "Eco, U. (2007). Wie man eine wissenschaftliche Abschlussarbeit schreibt. Weinheim: Juventa.");
      p("Kurzbeleg in der Fußnote", HW.kurzbeleg({ autoren: ["Panofsky, Erwin"], jahr: 1980 }, "hbk-bs-ikw", "12", false) === "Panofsky 1980, S. 12.");
      var z = HW.neueZentrale({ name: "Test" }, "2026-01-01"), pr = HW.neuesProjekt(z, { titel: "T", typ: "hausarbeit" }, "2026-01-01"), l = HW.luecken(z, pr, 3);
      p("Lücken-Radar", l.fragen.length === 3 && l.fragen.filter(function (f) { return f.wer === "Q"; }).length === 0);
      p("Tragbare Zentrale", JSON.stringify(HW.importMd(HW.exportMd(z))) === JSON.stringify(z));
      p("DOI erkennen", HWQ.erkenne("doi.org/10.1000/abc.").wert === "10.1000/abc");
      p("Selbstprüfung von Antworten", HWQ.belegPruefung("Das ist eine längere Aussage mit einem falschen Verweis [9].", [{ autoren: [], institution: "" }]).ungueltig[0] === 9);
      p("Zeitplan", HWT.zeitplan("2026-03-01", "2026-01-01").etappen.reduce(function (a, e) { return a + e.tage; }, 0) === 59);
      p("Textprüfung", HWT.textCheck("Das ist eigentlich immer so, wie man es in jedem Lehrbuch lesen kann, und es bleibt auch dabei, weil sich daran seit vielen Jahren nichts geändert hat, wie alle wissen.").hinweise.length === 2);
      p("Antwort ohne Denkabschnitt", HWK.ohneDenken("<think>x</think>Antwort") === "Antwort");
      p("Grundwissen", HWW.passend("fragestellung", 1).length === 1);
      var kz = { z: z, projekt: null, beispiel: false, heute: "2026-01-01", datenbank: false, artefakt: false, kiDa: false, zustand: null };
      p("Eingebauter Kern: Begriff", HWN.antworte("Was ist ein Exposé?", kz).text.indexOf("Exposé: der kurze Plan") === 0);
      p("Eingebauter Kern: Zeitplan aus einem Satz", /sind es 59 Tage/.test(HWN.antworte("Abgabe am 01.03.", kz).text));
      var zv = HW.neueZentrale({ name: "Test", erfahrung: "neu" }, "2026-01-01"), kv = HWV.karten(zv, {});
      p("Vorschläge: leerer Anfang, eine Frage", HWV.an(zv).length === 0 && kv.length === 1 && kv[0].id === "wissen");
      HWV.entscheide(zv, "wissen", true);
      p("Vorschläge: Ja baut ein", HWV.an(zv).length === 1 && HWV.an(zv)[0].id === "wissen" && HWV.karten(zv, {}).length === 0);
      p("Steuerzentrale: Rechnen macht TARAMAX selbst", HWS.plane("Abgabe am 01.03.", HWN.antworte("Abgabe am 01.03.", kz), { modus: "auto", kiAnzahl: 2, datenbank: true, still: true }).weg === "kern");
      var kd = HWS.kernPruefen("Erklär mir die Methode der Diskursanalyse", HWN.antworte("Erklär mir die Methode der Diskursanalyse", kz), kz);
      p("Steuerzentrale: sagt offen, wenn das Wissen nicht passt", kd.sicher === false && kd.text.indexOf("„Diskursanalyse“") !== -1);
      var bt = HWS.befehl("Bau mir einen Zeitplan ein", { heute: "2026-01-01" });
      p("Chat steuert die App: Baustein einbauen", bt && bt.tun === "baustein" && bt.id === "zeitplan" && bt.an === true);
      p("Chat versteht Ja und Nein", HWS.jaNein("Ja, mach das") === "ja" && HWS.jaNein("nee lieber nicht") === "nein" && HWS.jaNein("Was ist ein Exposé?") === "");
      p("Zitier-Muster aus dem Profil", HWN.antworte("Wie zitiere ich ein Buch?", kz).art === "zitiermuster");
      p("Zwischenprüfer: Vorgaben aus dem Profil", HWT.vorgabenCheck("Das ist so (Müller, 2020: 5).", HW.PROFILE["hawk-sag"]).hinweise.length === 1);
    } catch (e) { p("Programmfehler (" + e.message + ")", false); }
    return { ok: ok, gesamt: liste.length, liste: liste };
  }

  // ============================================================ Profil
  function zeigeIch() {
    var out = [], p = Z.profil;

    var fiktiv = el("input", { type: "checkbox", id: "p-fiktiv" }); fiktiv.checked = !!p.fiktiv;
    out.push(el("div", { "class": "karte" }, [
      feld("p-name", "Name", "", { wert: p.name || "" }),
      el("details", { "class": "profil-mehr" }, [el("summary", { text: "Mehr Angaben (Hochschule, Fach …)" }), el("p", { "class": "leise klein-text", text: "Alles freiwillig. Bitte keine Ausweis-, Konto- oder Gesundheitsdaten eintragen." }),
      el("label", { "for": "p-fiktiv", "class": "schalter" }, [fiktiv, "Fiktive Forschungsperson (TARAMAX forscht eigenständig unter diesem Namen)"]),
      auswahl("p-erfahrung", "Wie vertraut bist du mit dem Studieren?", [["", "keine Angabe"], ["neu", "Ich bin neu oder habe noch nie studiert – bitte alles erklären"], ["erfahren", "Ich kenne mich aus"]], p.erfahrung || ""),
      el("div", { "class": "raster" }, [feld("p-hochschule", "Hochschule", "(leer lassen: privat oder freie Forschung)", { wert: p.hochschule || "" }), feld("p-fakultaet", "Fakultät oder Institut", "", { wert: p.fakultaet || "" }),
        feld("p-studiengang", "Studiengang oder Fach", "", { wert: p.studiengang || "" }), feld("p-abschluss", "Abschluss", "(z. B. B.A., Diplom)", { wert: p.abschluss || "" }),
        feld("p-semester", "Semester", "", { wert: p.semester || "" }),
        auswahl("p-schreibweise", "Gendern", [["", "keine Vorgabe"], ["mit Sternchen (Student*innen)", "mit Sternchen (Student*innen)"], ["mit Doppelpunkt (Student:innen)", "mit Doppelpunkt (Student:innen)"], ["neutral (Studierende)", "neutral (Studierende)"], ["wie es die Hochschule vorgibt", "wie es die Hochschule vorgibt"]], p.schreibweise || "")]),
      feld("p-schwerpunkte", "Schwerpunkte", "(mehrere mit Semikolon trennen)", { wert: (p.schwerpunkte || []).join("; ") })]),
      knopf("Profil speichern", function () {
        if (!wert("p-name")) { fokus("p-name"); return; }
        var a = { name: wert("p-name"), fiktiv: document.getElementById("p-fiktiv").checked, hochschule: wert("p-hochschule"), fakultaet: wert("p-fakultaet"), studiengang: wert("p-studiengang"), abschluss: wert("p-abschluss"),
          semester: wert("p-semester"), schwerpunkte: wert("p-schwerpunkte"), schreibweise: wert("p-schreibweise"), erfahrung: wert("p-erfahrung") };
        var neu = HW.neueZentrale(a, heute()).profil;
        neu.vorgaben = Z.profil.vorgaben || "";
        if (neu.hochschule === Z.profil.hochschule && neu.studiengang === Z.profil.studiengang) { ["regeln", "leitfaden", "kriterien"].forEach(function (k) { if (Z.profil[k]) { neu[k] = Z.profil[k]; } }); if (neu.regeln && neu.regeln.length) { neu.profil_id = Z.profil.profil_id; neu.profil_status = Z.profil.profil_status; } }
        // Eine selbst gewaehlte Zitierweise bleibt stehen – ausser Hochschule oder Fach wurden geaendert und bringen ein offizielles Profil mit.
        var ortGleich = neu.hochschule === Z.profil.hochschule && neu.studiengang === Z.profil.studiengang && neu.fakultaet === Z.profil.fakultaet;
        if (HWV.ist(Z, "frage:zitierweise") && (ortGleich || !/^offizielles/.test(neu.profil_status))) { neu.profil_id = Z.profil.profil_id; neu.profil_status = Z.profil.profil_status; }
        Z.profil = neu; Q.profil = null; KA.neu = null; sichern(); zeichne();
      }, "haupt")]));

    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Farbe" }), el("div", { "class": "farben" }, FARBEN.map(function (f) { var an = (Z.farbe || WM.farbe || FARBEN[0][0]) === f[0], b = el("button", { type: "button", "class": "farbe", role: "radio", "aria-checked": an ? "true" : "false", "aria-label": f[1], klick: function () { Z.farbe = f[0]; farbeSetzen(); sichern(); zeichne(true); } }, [an ? zeichen("haken", 24) : null]); b.style.background = f[0]; return b; })), ]));
    var bs = [el("summary", {}, [el("strong", { text: "Bausteine ein- und ausschalten" })]), el("p", { "class": "leise", text: "Was eingeschaltet ist, siehst du in deinem TARAMAX. Alles andere bleibt ausgeblendet, bis du es brauchst." })];
    HWV.BAUSTEINE.forEach(function (b) {
      bs.push(schalter("bs-" + b.id, b.name, b.kurz, HWV.ist(Z, b.id) === "an", function (an) { HWV.entscheide(Z, b.id, an); sichern(); zeichne(true); }));
    });

    var wahl = [], pid; for (pid in HW.PROFILE) { wahl.push([pid, HW.PROFILE[pid].name]); }
    var P = HW.PROFILE[Z.profil.profil_id], passt = P.offiziell && /passen/.test(Z.profil.profil_status);
    out.push(el("details", { "class": "karte" }, [el("summary", {}, [el("strong", { text: "Zitierweise" })]), el("div", { "class": "zeile" }, [el("strong", { text: P.name }), pille(passt ? "offizielles Profil" : "prüfen", passt ? "gut" : "warn")]),
      el("p", { "class": "leise", text: Z.profil.profil_status + "." }),
      auswahl("p-zitier", "Zitierweise selbst wählen", wahl, Z.profil.profil_id, function (v) {
        Z.profil.profil_id = v; Z.profil.profil_status = "von dir gewählt – der Leitfaden deines Fachs geht vor";
        HWV.bereit(Z).funktionen["frage:zitierweise"] = "gewaehlt"; Q.profil = null; sichern(); zeichne(true);
      })]));
    out.push(el("details", { "class": "karte", id: "p-bausteine" }, bs));
    return (out.slice(0, 2).concat([el("details", { "class": "fertig-liste", id: "ich-mehr" }, [el("summary", { text: "Mehr" }), el("p", {}, [el("a", { "class": "app-link", href: "#kennen", text: "Was ich über dich gelernt habe" })])].concat(out.slice(2)))])).concat([resetKarte()]);
  }

  // ============================================================ Gedanken und Vorlieben
  function zeigeGedanken() {
    var out = [], z = daten(), i;
    out.push(el("p", { "class": "leise", text: "Alles, was nur von dir kommen kann: Positionen, Erfahrungen, Absichten. TARAMAX verwendet daraus nur, was du wirklich gesagt hast, und stellt damit gezieltere Fragen." }));
    out.push(el("div", { "class": "karte" }, [feld("g-thema", "Worum geht es?", "(ein Stichwort)"), feld("g-text", "Dein Gedanke", "", { type: "textarea" }),
      knopf("Festhalten", function () {
        if (!wert("g-text")) { fokus("g-text"); return; }
        var thema = wert("g-thema") || "Notiz", text = wert("g-text");
        aendern(function () { z.gedanken.push({ datum: heute(), thema: thema, text: text, projekt: null, baustein: "" }); })();
      }, "haupt")]));
    for (i = z.gedanken.length - 1; i >= 0; i--) {
      (function (idx) {
        var g = z.gedanken[idx];
        out.push(el("div", { "class": "karte" }, [el("div", { "class": "zeile" }, [el("strong", { text: g.thema }), el("span", { "class": "leise", text: HW.de(g.datum) + (g.projekt ? " · Projekt " + g.projekt : "") })]),
          el("p", { text: g.text }), knopf("Entfernen", aendern(function () { z.gedanken.splice(idx, 1); }), "klein")]));
      })(i);
    }
    out.push(abschnitt("Gelernte Vorlieben"));
    out.push(el("p", { "class": "leise", text: "So möchtest du es immer haben. Gilt für jede Antwort, bis du es änderst." }));
    var vl = el("div", { "class": "karte" });
    (z.vorlieben || []).forEach(function (v, idx) {
      vl.appendChild(el("div", { "class": "zeile" }, [el("span", { text: v.regel }), knopf("Entfernen", aendern(function () { z.vorlieben.splice(idx, 1); }), "klein")]));
    });
    vl.appendChild(feld("v-regel", "Neue Vorliebe", "(z. B. „Erst die Gliederung zeigen, dann schreiben“)"));
    vl.appendChild(knopf("Merken", function () { if (!wert("v-regel")) { return; } var regel = wert("v-regel"); aendern(function () { z.vorlieben.push({ regel: regel, bereich: "", seit: heute() }); })(); }));
    out.push(vl);
    return out;
  }

  // ============================================================ Mitnehmen (sichern, laden, loeschen)
  var IMPORT_WARTET = null;
  function sicherungText() { return JSON.stringify({ art: "taramax-sicherung", v: 1, geaendert: Date.now(), z: Z, lr: LR.daten() }); }
  function sicherungNimm(d) {
    Z = HWV.bereit(d.z); if (d.lr && typeof d.lr === "object") { LR.setze(d.lr); } A = neuerAnfang(); KA = neueKarten(); aktiv = null; F.verlauf = []; Q.profil = null; importFehler = ""; IMPORT_WARTET = null; ALT_GEHOLT = false;
    sichern(); try { farbeSetzen(); } catch (e) {} location.hash = "#start"; zeichne(); try { hinweis("Deine Sicherung ist geladen."); } catch (e2) {}
  }
  function sicherungLies(text) {
    var d = null, L0 = LR.daten(); try { d = JSON.parse(text); } catch (e) { d = null; }
    if (d && d.z && typeof d.z === "object" && d.z.profil && Array.isArray(d.z.projekte)) {
      if (!(Z.projekte || []).length && !(Z.gedanken || []).length && !L0.docs.length && !L0.texte.length && !L0.arbeiten.length && !L0.karten.length) { sicherungNimm(d); } else { IMPORT_WARTET = d; zeichne(); } return;
    }
    try { var z2 = HWV.bereit(HW.importMd(text)); IMPORT_WARTET = { z: z2 }; importFehler = ""; } catch (e3) { importFehler = "Das ist keine Sicherung von TARAMAX."; } zeichne();
  }
  function zeigeMitnehmen() {
    var out = [el("p", { "class": "leise", text: "Alles liegt nur auf diesem Gerät. Mit einer Sicherung nimmst du es auf ein anderes Gerät mit." })], wahl = el("input", { type: "file", id: "sich-datei", accept: ".json,.md,.txt,application/json,text/*", hidden: "hidden" });
    wahl.addEventListener("change", function () { var f = wahl.files[0]; if (!f) { return; } var r = new FileReader(); r.onload = function () { sicherungLies(String(r.result)); }; r.readAsText(f); });
    if (IMPORT_WARTET) { out.push(el("div", { "class": "hinweis", id: "sich-frage" }, [el("strong", { text: "Diese Sicherung ersetzt alles, was jetzt hier ist." }), el("div", { "class": "zeile" }, [knopf("Ja, laden", function () { sicherungNimm(IMPORT_WARTET); }, "haupt klein"), knopf("Abbrechen", function () { IMPORT_WARTET = null; zeichne(); }, "klein")])])); return out; }
    out.push(wahl, knopf("Sicherung speichern", function () { LR.teile(sicherungText(), "TARAMAX-Sicherung.json", "application/json"); }, "haupt breit"), knopf("Sicherung laden", function () { wahl.click(); }, "breit"));
    if (importFehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: importFehler })); }
    out.push(el("details", { "class": "fertig-liste", id: "sich-mehr" }, [el("summary", { text: "Mehr" })].concat(mitnehmenAlt())));
    return out;
  }
  function mitnehmenAlt() {
    var out = [];
    out.push(el("p", { "class": "leise", id: "speicher", text: SPEICHER }));
    out.push(rettungKarte());
    var ex = el("textarea", { id: "export", readonly: "readonly", "aria-label": "Sicherung als Text" }); ex.value = HW.exportMd(Z);
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Sichern" }), el("p", { "class": "leise", text: "Dein ganzer TARAMAX als Text: als Sicherung aufbewahren, auf einem anderen Gerät wieder laden oder in einen Claude-Chat mit dem zugehörigen Skill einfügen. Zugangsschlüssel für KI-Dienste sind nicht enthalten." }), ex,
      el("div", { "class": "zeile" }, [kopierKnopf("Kopieren", function () { return ex.value; }),
        downloads ? knopf("Als Datei sichern", function () { downloads.save({ filename: "TARAMAX-Zentrale.md", data: ex.value }).then(null, function () {}); }, "klein") : null])]));
    out.push(driveKarte());
    out.push(ladeKarte());
    out.push(resetKarte());
    return out;
  }
  function resetKarte() {
    if (loeschFrage && loeschFrage !== seite()) { loeschFrage = false; }
    return el("div", { "class": "karte", id: "reset-karte" }, [el("h3", { text: "Alles zurücksetzen" }), el("p", { "class": "leise klein-text", text: "Löscht alles auf diesem Gerät. Danach startest du ganz frisch und meldest dich neu an." }),
      loeschFrage ? el("div", { "class": "zeile" }, [el("span", { text: "Wirklich alles löschen? Profil, Projekte, Blätter, Gedanken, Unterlagen, Karten und Texte sind dann weg. Das lässt sich nicht rückgängig machen. Dein KI-Zugang bleibt, bis du im Chat „Konto trennen“ schreibst." }),
        knopf("Ja, alles löschen", function () {
          /* „Alles“ heisst alles: auch Lernraum, Aufnahmen, der aufgehobene alte Stand und die angefangene Einrichtung (23.12.2026: vorher blieben diese liegen) */
          try { GR.halt(); } catch (eG) {} try { LR.leeren().then(null, function () {}); } catch (eL) {} try { indexedDB.deleteDatabase("workmax-ton" + (WM.variante ? "-" + WM.variante : "")); } catch (eM) {} try { PK.leeren().then(null, function () {}); } catch (eP) {}
          /* auch die Sicherung bei Google, sonst waere nach der naechsten Anmeldung alles wieder da */
          if (driveTokenOk() && DR.dateiId) { driveFetch("/drive/v3/files/" + DR.dateiId, { method: "DELETE" }).then(null, function () {}); } DR.an = false; DR.dateiId = ""; DR.zuletzt = 0; driveMerken();
          try { localStorage.removeItem(RETT_KEY); localStorage.removeItem("workmax.ohr.frage"); localStorage.removeItem("homework.steuer.v1"); } catch (eR) {} RETTUNG = ""; anfangVergessen(); try { HWS.zuruecksetzen(); } catch (eS) {}
          Z = null; aktiv = null; F.verlauf = []; F.kern = null; F.thema = ""; F.angeboten = []; A = neuerAnfang(); KA = neueKarten(); loeschFrage = false; geaendert = Date.now(); try { localStorage.removeItem(KEY); if (SW.obj && SW.obj.forget) { try { SW.obj.forget({ keepKey: true }); } catch (e3) {} } for (var lk = localStorage.length - 1; lk >= 0; lk--) { var lkn = localStorage.key(lk); if (lkn && lkn.indexOf("workmax-airmy:") === 0) { localStorage.removeItem(lkn); } } } catch (e) {} if (dbDoc) { dbDoc["delete"]().then(null, function () {}); } try { WG.menueZu(); } catch (eW) {} if (location.hash && location.hash !== "#start") { location.hash = "#start"; } zeichne(); try { window.scrollTo(0, 0); } catch (eY) {} }, "stop klein"),
        knopf("Abbrechen", function () { loeschFrage = false; zeichne(true); }, "klein")])
        : knopf("Alles zurücksetzen …", function () { loeschFrage = seite(); zeichne(true); }, "stop klein")]);
  }
  // ============================================================ Online-Sicherung (freiwillig): versteckter App-Ordner im EIGENEN Google Drive
  // Standard bleibt das Geraet. Erst nach zwei bewussten Tipps geht etwas zu Google. Den Ordner sieht nur TARAMAX in diesem Konto – kein Server von uns.
  var GOOGLE_CLIENT_ID = "";      // Betreiber: einmal eintragen (Google Cloud → OAuth-Client „Webanwendung“, autorisierte Herkunft = eigene Webadresse)
  var DRIVE_KEY = "homework.drive.v1", DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata", DRIVE_NAME = "workmax-sicherung.json", DRIVE_API = "https://www.googleapis.com";
  var DR = { an: false, dateiId: "", zuletzt: 0, token: "", bis: 0, status: "", angebot: null, laeuft: false, timer: null };
  (function () { try { var d = JSON.parse(localStorage.getItem(DRIVE_KEY) || "null"); if (d) { DR.an = !!d.an; DR.dateiId = d.dateiId || ""; DR.zuletzt = d.zuletzt || 0; DR.mail = d.mail || ""; } var t = JSON.parse(sessionStorage.getItem(DRIVE_KEY + ".kurz") || "null"); if (t && t.bis > Date.now() + 60000) { DR.token = t.t; DR.bis = t.bis; } } catch (e) {} })();
  function driveMerken() { try { localStorage.setItem(DRIVE_KEY, JSON.stringify({ an: DR.an, dateiId: DR.dateiId, zuletzt: DR.zuletzt, mail: DR.mail || "" })); } catch (e) {} }
  function driveMoeglich() { return !ARTEFAKT && !!GOOGLE_CLIENT_ID && location.protocol === "https:" && typeof fetch !== "undefined"; }
  function driveGisDa() { var g = window.google; return !!(g && g.accounts && g.accounts.oauth2); }
  function driveGis() {
    return new Promise(function (ja, nein) {
      if (driveGisDa()) { ja(); return; }
      var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      s.onload = function () { if (driveGisDa()) { ja(); } else { nein(new Error("Die Google-Anmeldung ließ sich nicht laden.")); } };
      s.onerror = function () { nein(new Error("Google ist gerade nicht erreichbar. Bist du online?")); };
      document.head.appendChild(s);
    });
  }
  function driveTokenOk() { return !!DR.token && DR.bis > Date.now() + 30000; }
  function driveZeit(ms) { try { return new Date(ms).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return new Date(ms).toISOString().slice(0, 16).replace("T", " "); } }
  function driveText() { return DR.zuletzt ? "Zuletzt online gesichert: " + driveZeit(DR.zuletzt) : "Noch nicht online gesichert."; }
  /* Laeuft direkt aus einem Tipp heraus – sonst blockt der Browser das Google-Fenster. */
  function driveAnmelden() { googleFrag(); }
  function driveZugang(r) { DR.token = r.access_token; DR.bis = Date.now() + (parseInt(r.expires_in, 10) || 3600) * 1000; DR.nurWeiterleiten = false; try { sessionStorage.setItem(DRIVE_KEY + ".kurz", JSON.stringify({ t: DR.token, bis: DR.bis })); } catch (e) {} }
  function driveZugangWeg() { DR.token = ""; DR.bis = 0; try { sessionStorage.removeItem(DRIVE_KEY + ".kurz"); } catch (e) {} }
  /* Der Anfang: ein Tipp auf „Mit Google starten“. Name kommt von Google; gibt es schon eine Sicherung, ist sofort alles wieder da. */
  function googleVor() { if (driveMoeglich() && !driveGisDa() && !DR.holt) { DR.holt = true; driveGis().then(function () { DR.holt = false; }, function () { DR.holt = false; }); } }
  function googleStart() {
    if (DR.laeuft) { return; } DR.status = "";
    if (driveGisDa()) { googleFrag(); return; }
    DR.laeuft = true; zeichne(true); driveGis().then(function () { DR.laeuft = false; DR.status = "Bereit. Tipp noch einmal."; zeichne(true); }, function (e) { DR.laeuft = false; DR.fehl = (DR.fehl || 0) + 1; DR.status = e.message; zeichne(true); });
  }
  /* Gemini-Bericht 23.12.2026: EIN Recht genuegt (drive.appdata), Name und Mail liefert Drive selbst. Kein zweites Haekchen, das man abwaehlen koennte. */
  function googleFrag() {
    if (DR.nurWeiterleiten) { googleWeiterleiten(); return; } var uhr = null, o = DR.an ? { prompt: "", login_hint: DR.mail || undefined } : { prompt: "select_account" };
    if (alsApp()) { uhr = setTimeout(function () { DR.nurWeiterleiten = true; DR.status = "Kein Google-Fenster gesehen? Tipp noch einmal."; zeichne(true); }, 9000); }
    try {
      window.google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: DRIVE_SCOPE, callback: function (r) { clearTimeout(uhr); if (r && r.access_token) { googleDa(r); } else { DR.status = "Es fehlt noch dein Ja bei Google. Tipp noch einmal."; zeichne(true); } },
        error_callback: function (e) { clearTimeout(uhr); if (e && e.type === "popup_failed_to_open") { googleWeiterleiten(); return; } DR.status = "Das Google-Fenster ist zu. Tipp noch einmal."; zeichne(true); } }).requestAccessToken(o);
    } catch (x) { clearTimeout(uhr); googleWeiterleiten(); }
  }
  /* Nur wenn das iPhone das Fenster nicht oeffnet: ganze Seite zu Google und zurueck. Google raet vom direkten Weg ab, darum nur als Ausweg,
     mit Pruefwert gegen untergeschobene Antworten, und der Zugang verschwindet sofort aus der Adresse. */
  var G_WERT = "homework.google.wert";
  function googleWeiterleiten() {
    var b = new Uint8Array(24); window.crypto.getRandomValues(b); var w = b64url(b); try { localStorage.setItem(G_WERT, JSON.stringify({ w: w, t: Date.now() })); } catch (e) {} if (!Z) { anfangHalten(); }
    location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + [["client_id", GOOGLE_CLIENT_ID], ["redirect_uri", location.origin + location.pathname.replace(/index\.html$/, "")], ["response_type", "token"], ["scope", DRIVE_SCOPE], ["state", w]].concat(DR.mail ? [["login_hint", DR.mail]] : [["prompt", "select_account"]]).map(function (x) { return x[0] + "=" + encodeURIComponent(x[1]); }).join("&"));
  }
  function googleZurueck() {
    var h = location.hash || "", o = {}, g = null; if (!/[#&](access_token|error)=/.test(h) || !/[#&]state=/.test(h)) { return null; }
    try { history.replaceState(null, "", location.pathname); } catch (e) {} h.slice(1).split("&").forEach(function (x) { var i = x.indexOf("="); o[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, " ")); });
    try { g = JSON.parse(localStorage.getItem(G_WERT) || "null"); localStorage.removeItem(G_WERT); } catch (e2) {}
    if (!g || g.w !== o.state || Date.now() - g.t > 600000) { DR.status = "Die Anmeldung kam in einem anderen Fenster an. Geh zurück zu TARAMAX und tipp noch einmal."; return null; }
    if (!o.access_token) { DR.status = "Es fehlt noch dein Ja bei Google. Tipp noch einmal."; return null; } return o;
  }
  function googleDa(r) {
    var darf = String(r.scope || "").split(" ").indexOf(DRIVE_SCOPE) >= 0; if (darf) { driveZugang(r); } DR.laeuft = true; DR.status = ""; zeichne(true);
    if (!darf) { DR.laeuft = false; DR.status = "Fast. Setz bei Google noch den Haken bei Drive. Tipp noch einmal."; zeichne(true); return; }
    function weiter() { DR.laeuft = false; if (!DR.an) { zeichne(true); return; } if (Z) { return; } A.schritt = 0; anfangHalten(); zeichne(); fokus("a-h"); }
    driveFetch("/drive/v3/about?fields=" + encodeURIComponent("user(displayName,emailAddress)")).then(function (x) { return x.json(); }).then(null, function () { return {}; }).then(function (u) {
      u = u && u.user || {}; if (u.emailAddress) { DR.mail = String(u.emailAddress).slice(0, 120); } var n = trim(String(u.displayName || "")).split(/\s+/)[0].slice(0, 60); if (n && !A.d.name) { A.d.name = n; A.d.vonGoogle = true; }
      if (Z) { DR.an = true; driveMerken(); DR.status = "Mit Google verbunden."; driveAbgleich(); return; }
      return driveFinden().then(function (id) { DR.dateiId = id; return id ? driveLesen(id) : null; }).then(function (d) { DR.an = true; driveMerken(); if (d && d.z && d.z.profil) { DR.laeuft = false; driveUebernehmen(d); } });
    }).then(weiter, function (e) { panneMerken("google", e); DR.an = false; DR.fehl = (DR.fehl || 0) + 1; DR.status = "Google antwortet gerade nicht. Tipp noch einmal."; weiter(); });
  }
  function driveFetch(pfad, init) {
    init = init || {}; init.headers = init.headers || {}; init.headers.Authorization = "Bearer " + DR.token;
    return fetch(/^https:/.test(pfad) ? pfad : DRIVE_API + pfad, init).then(function (r) {
      if (r.status === 401) { driveZugangWeg(); throw new Error("anmelden"); }
      if ((r.status === 429 || r.status >= 500) && (init.mal || 0) < 3) { init.mal = (init.mal || 0) + 1; return new Promise(function (ok) { setTimeout(ok, Math.pow(2, init.mal) * 700 + Math.random() * 400); }).then(function () { return driveFetch(pfad, init); }); }
      if (r.status === 403) { return r.text().then(function (t) { var q = new Error(/storageQuota/.test(t) ? "Dein Google Drive ist voll. Auf dem Handy ist alles sicher." : "Google Drive erlaubt das gerade nicht."); q.status = 403; throw q; }); }
      if (!r.ok) { var e = new Error("Google Drive meldet Fehler " + r.status + "."); e.status = r.status; throw e; }
      return r;
    });
  }
  function driveFinden() {
    return driveFetch("/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&orderBy=" + encodeURIComponent("modifiedTime desc") + "&q=" + encodeURIComponent("name='" + DRIVE_NAME + "'"))
      .then(function (r) { return r.json(); }).then(function (j) { var f = (j.files || [])[0]; return f ? f.id : ""; });
  }
  function driveLesen(id) { return driveFetch("/drive/v3/files/" + id + "?alt=media").then(function (r) { return r.json(); }); }
  function driveSchreiben() {
    if (!Z) { return Promise.resolve(); }
    if (!driveTokenOk()) { return Promise.reject(new Error("anmelden")); }
    if (DR.dateiId && !DR.verglichen) { DR.verglichen = true; return driveLesen(DR.dateiId).then(function (d) { if (d && d.z && (d.geaendert || 0) > Math.max(DR.zuletzt, 0) + 60000 && (d.geaendert || 0) > geaendert + 1000) { DR.angebot = d; zeichne(true); return; } return driveSchreiben(); }, function (e) { if (e.status === 404) { DR.dateiId = ""; return driveSchreiben(); } DR.verglichen = false; throw e; }); }
    if (!LR.geladen()) { return new Promise(function (ok) { setTimeout(ok, 500); }).then(driveSchreiben); }      // nie eine halbe Sicherung ueber eine ganze schreiben
    /* wirklich alles: auch Unterlagen, Karten, Texte und Arbeiten aus dem Lernraum */
    var inhalt = JSON.stringify({ app: "TARAMAX", version: APP_VERSION, geaendert: geaendert, z: Z, lr: LR.daten() }), p; DR.gross = inhalt.length;
    if (inhalt.length > 4000000) {      // ab 5 MB verlangt Google das Hochladen in zwei Schritten
      p = driveFetch("/upload/drive/v3/files" + (DR.dateiId ? "/" + DR.dateiId : "") + "?uploadType=resumable&fields=id", { method: DR.dateiId ? "PATCH" : "POST", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "application/json" }, body: JSON.stringify(DR.dateiId ? {} : { name: DRIVE_NAME, parents: ["appDataFolder"] }) })
        .then(function (r) { var z = r.headers.get("Location"); if (!z) { throw new Error("Google hat keinen Platz zum Hochladen genannt."); } return driveFetch(z, { method: "PUT", headers: { "Content-Type": "application/json" }, body: inhalt }); }).then(function (r) { return r.json(); }).then(function (j) { DR.dateiId = j.id || DR.dateiId; }, function (e) { if (e.status === 404 && DR.dateiId) { DR.dateiId = ""; return driveSchreiben(); } throw e; });
    } else if (DR.dateiId) {
      p = driveFetch("/upload/drive/v3/files/" + DR.dateiId + "?uploadType=media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: inhalt })
        .then(null, function (e) { if (e.status === 404) { DR.dateiId = ""; return driveSchreiben(); } throw e; });
    } else {
      var grenze = "wmx" + Date.now(), meta = JSON.stringify({ name: DRIVE_NAME, parents: ["appDataFolder"] });
      var body = "--" + grenze + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + meta + "\r\n--" + grenze + "\r\nContent-Type: application/json\r\n\r\n" + inhalt + "\r\n--" + grenze + "--";
      p = driveFetch("/upload/drive/v3/files?uploadType=multipart&fields=id", { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + grenze }, body: body })
        .then(function (r) { return r.json(); }).then(function (j) { DR.dateiId = j.id || ""; });
    }
    return p.then(function () { DR.zuletzt = Date.now(); driveMerken(); setzeLive("drive-stand", driveText()); });
  }
  /* Nach dem Verbinden: liegt online ein neuerer Stand? Auf leerem Geraet einfach uebernehmen, sonst fragen. */
  function driveAbgleich() {
    DR.laeuft = true; zeichne();
    (DR.dateiId ? Promise.resolve(DR.dateiId) : driveFinden()).then(function (id) {
      DR.dateiId = id; driveMerken();
      if (!id) { return driveSchreiben(); }
      return driveLesen(id).then(function (d) {
        var neuer = d && d.z && (d.geaendert || 0) > (geaendert || 0) + 1000;
        var L0 = LR.daten(), hierLeer = !Z || (!(Z.projekte || []).length && !(Z.gedanken || []).length && !L0.docs.length && !L0.texte.length && !L0.arbeiten.length && !L0.karten.length);
        if (neuer && hierLeer) { driveUebernehmen(d); return; }
        if (neuer) { DR.angebot = d; return; }
        return driveSchreiben();
      }, function (e) { if (e.status === 404) { DR.dateiId = ""; return driveSchreiben(); } throw e; });
    }).then(function () { DR.laeuft = false; if (!DR.angebot && DR.status === "Mit Google verbunden.") { DR.status = "Verbunden. Ab jetzt sichere ich jede Änderung auch online."; } zeichne(); },
      function (e) { DR.laeuft = false; DR.status = e.message === "anmelden" ? "Bitte noch einmal mit Google verbinden." : e.message; zeichne(); });
  }
  function driveUebernehmen(d) {
    Z = HWV.bereit(d.z); A = neuerAnfang(); KA = neueKarten(); aktiv = null; F.verlauf = []; Q.profil = null; DR.angebot = null; importFehler = "";
    if (d.lr && typeof d.lr === "object") { LR.setze(d.lr); }
    DR.status = "Dein Online-Stand ist geladen."; sichern(); location.hash = "#start"; zeichne();
  }
  var driveBereitGemacht = false;
  function driveSpaeter() {
    if (!DR.an || !driveMoeglich()) { return; } if (!driveTokenOk() && !document.getElementById("sicher-streifen") && driveOffen()) { setTimeout(function () { zeichne(true); }, 1500); }
    if (!driveBereitGemacht && !driveGisDa()) { driveBereitGemacht = true; driveGis().then(function () { zeichne(true); }, function () {}); }      // einmal eingeschaltet: Google-Teil vorab laden, damit „Weiter sichern“ mit einem Tipp geht
    if (!driveTokenOk() || DR.angebot) { return; }
    clearTimeout(DR.timer); DR.timer = setTimeout(function () { driveSchreiben().then(null, function (e) { if (e.message === "anmelden") { zeichne(true); } }); }, DR.gross > 1500000 ? 25000 : 4000);
  }
  function driveOffen() { return DR.an && driveMoeglich() && !driveTokenOk() && geaendert > DR.zuletzt + 1000; }
  function driveKarte() {
    if (ARTEFAKT) { return null; }
    var k = [el("h3", { text: "Online-Sicherung (freiwillig)" })];
    if (!driveMoeglich()) {
      k.push(el("p", { "class": "leise", text: GOOGLE_CLIENT_ID ? "Das geht nur auf der Webadresse von TARAMAX." : "Kommt bald: Sicherung in deinem eigenen Google Drive. Bis dahin: Sicherung kopieren oder als Datei sichern." }));
      return el("div", { "class": "karte", id: "drive-karte" }, k);
    }
    k.push(el("p", { "class": "leise", text: "Standard: Alles bleibt nur auf diesem Gerät. Wenn du willst, sichert TARAMAX zusätzlich in einen versteckten Ordner in deinem eigenen Google Drive. Den sieht nur TARAMAX – wir nicht. Dann ist alles auch auf einem neuen Handy wieder da. Kostenlos." }));
    if (DR.angebot) {
      k.push(el("p", { text: "Online liegt ein neuerer Stand vom " + driveZeit(DR.angebot.geaendert) + "." }),
        el("div", { "class": "zeile" }, [knopf("Online-Stand laden", function () { driveUebernehmen(DR.angebot); }, "klein", false), knopf("Den Stand hier behalten", function () { DR.angebot = null; driveSchreiben().then(function () { zeichne(); }, function (e) { DR.status = e.message; zeichne(); }); }, "klein")]));
    }
    if (DR.an) { k.push(el("p", { "class": "leise", id: "drive-stand", text: driveText() })); }
    if (!driveTokenOk()) {
      var da = driveGisDa();
      k.push(knopf(DR.laeuft ? "Einen Moment …" : !da ? (DR.an ? "Online-Sicherung fortsetzen" : "Online-Sicherung einschalten") : (DR.an ? "Weiter sichern: mit Google verbinden" : "Mit Google verbinden"), function () {
        if (driveGisDa()) { driveAnmelden(); return; }
        DR.laeuft = true; DR.status = ""; zeichne();
        driveGis().then(function () { DR.laeuft = false; DR.status = "Jetzt noch auf „Mit Google verbinden“ tippen."; zeichne(); }, function (e) { DR.laeuft = false; DR.status = e.message; zeichne(); });
      }, "", DR.laeuft));
    } else {
      k.push(knopf(DR.laeuft ? "Sichert …" : "Jetzt online sichern", function () { DR.laeuft = true; zeichne(); driveSchreiben().then(function () { DR.laeuft = false; DR.status = "Gesichert."; zeichne(); }, function (e) { DR.laeuft = false; DR.status = e.message === "anmelden" ? "Bitte noch einmal mit Google verbinden." : e.message; zeichne(); }); }, "klein", DR.laeuft));
    }
    if (DR.an) {
      k.push(knopf("Google trennen", function () {
        try { if (DR.token && driveGisDa()) { window.google.accounts.oauth2.revoke(DR.token, function () {}); } } catch (e) {}
        DR.an = false; driveZugangWeg(); DR.mail = ""; DR.angebot = null; driveMerken();
        DR.status = "Ausgeschaltet. Die Datei in deinem Google Drive bleibt, bis du sie dort löschst (Drive → Einstellungen → Apps verwalten → TARAMAX).";
        zeichne();
      }, "nur-text"));
    }
    if (DR.status) { k.push(el("p", { "class": "leise", role: "status", text: DR.status })); }
    return el("div", { "class": "karte", id: "drive-karte" }, k);
  }

  function ladeKarte() {
    var datei = el("input", { type: "file", id: "imp-datei", accept: ".md,.txt,.json,text/*" });
    function lade(text) { try { Z = HWV.bereit(HW.importMd(text)); A = neuerAnfang(); KA = neueKarten(); importFehler = ""; aktiv = null; F.verlauf = []; Q.profil = null; sichern(); location.hash = "#start"; } catch (e) { importFehler = e.message; } zeichne(); }
    datei.addEventListener("change", function () { if (!datei.files[0]) { return; } var r = new FileReader(); r.onload = function () { lade(String(r.result)); }; r.readAsText(datei.files[0]); });
    return el("div", { "class": "karte" }, [el("h3", { text: "Sicherung laden" }), el("label", { "for": "imp-datei" }, ["Datei auswählen", datei]),
      feld("imp-text", "… oder ihren Inhalt hier einfügen", "", { type: "textarea" }),
      knopf("Laden", function () { if (wert("imp-text")) { lade(wert("imp-text")); } }),
      importFehler ? el("p", { "class": "fehler-text", role: "alert", text: importFehler }) : null,
      Z ? el("p", { "class": "leise", text: "Achtung: Laden ersetzt alles, was gerade hier gespeichert ist." }) : null]);
  }

  // ============================================================ KI
  /* Was die Selbstprüfung zuletzt ergeben hat: welche freien Dienste noch ohne Konto antworten und was sich geändert hat. */
  function zeitText(ms) {
    var d = new Date(ms), h = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
    return (d.toDateString() === h.toDateString() ? "heute" : "am " + z(d.getDate()) + "." + z(d.getMonth() + 1) + ".") + ", " + z(d.getHours()) + ":" + z(d.getMinutes()) + " Uhr";
  }
  function standKarte() {
    var s = HWK.stand(), aktiv = s.dienste.filter(function (d) { return d.an; }), teile = [el("h3", { text: "Stand der kostenlosen Wege" })];
    teile.push(el("p", { "class": "klein-text", text: "TARAMAX prüft das bei jeder Nutzung selbst: welche Modelle die freien Dienste gerade anbieten (höchstens alle sechs Stunden neu) und ob sie noch ohne Konto antworten (bei jeder Antwort)." }));
    if (!aktiv.length) { teile.push(el("p", { "class": "leise klein-text", text: "Im Moment ist kein freier Dienst eingeschaltet. Dann gibt es nichts zu prüfen." })); }
    aktiv.forEach(function (d) {
      var marke = d.pause ? pille("verlangt jetzt ein Konto", "stop") : d.frei === "ja" ? pille("antwortet ohne Konto", "gut") : d.erreichbar === false ? pille("nicht erreichbar", "warn")
        : d.erreichbar ? pille("erreichbar", "gut") : pille("noch nicht geprüft", "grau"), wann = Math.max(d.freiZeit, d.listeZeit);
      teile.push(el("div", { "class": "zeile" }, [el("strong", { text: d.name }), marke, wann ? el("span", { "class": "leise klein-text", text: "geprüft " + zeitText(wann) }) : null]));
    });
    if (s.neues.length) {
      teile.push(el("div", { "class": "verbindung" }, [el("strong", { "class": "klein-text", text: "Zuletzt geändert" }),
        el("ul", { "class": "klein-text" }, s.neues.slice(0, 4).map(function (n) { return el("li", { text: zeitText(n.zeit) + ": " + n.text }); }))]));
    }
    teile.push(el("p", { "class": "leise klein-text", text: "Die Liste der Dienste und die Hinweise zu den Regeln der Anbieter stammen vom " + HW.de(s.stand) + ". " +
      (s.veraltet ? "Das ist über drei Monate her. Hol dir eine neue Fassung: Angebote und Bedingungen ändern sich." : "Neue Dienste und geänderte Bedingungen kann nur eine neue Fassung bringen.") }));
    return el("div", { "class": "karte", id: "ki-stand" }, teile);
  }
  function statusPille(v) {
    if (v.kontoNoetig) { return pille("verlangt jetzt ein Konto", "stop"); }
    if (v.art === "webllm" && !HWK.einstellungen().webllm) { return pille("nicht eingerichtet", "grau"); }
    if (v.gesperrt) { return pille("pausiert kurz (Limit)", "warn"); }
    if (v.bereit === "ja") { return pille(v.status.chat ? "hat geantwortet" : "erreichbar", "gut"); }
    return v.bereit === "nein" ? pille("nicht erreichbar", "stop") : pille("nicht geprüft", "grau");
  }
  /* Ein freier Dienst mit seinen Modellen: ein Schalter für den Dienst, die Modelle wählt und aktualisiert TARAMAX selbst. */
  function dienstBlock(d, verb) {
    var E = HWK.einstellungen(), c = el("input", { type: "checkbox", id: "an-" + d.id, "aria-label": d.name + " benutzen" });
    c.checked = E.frei && (E.schalter[d.id] !== undefined ? E.schalter[d.id] : d.an); c.disabled = !E.frei;
    c.addEventListener("change", function () { HWK.schalte(d.id, c.checked); zeichne(); });
    return el("div", { "class": "verbindung" }, [el("label", { "class": "schalter", "for": "an-" + d.id }, [c, el("strong", { text: d.name })]),
      el("p", { "class": "leise klein-text", text: HWK.PRIVAT[d.privat].text.charAt(0).toUpperCase() + HWK.PRIVAT[d.privat].text.slice(1) + "." }),
      el("ul", { "class": "klein-text" }, verb.map(function (v) { return el("li", {}, [el("span", { text: (v.modell || "Modell wird bei Bedarf gewählt") + " " }), el("span", { "class": "staerke", text: punkte(v.staerke) }), document.createTextNode(" "), statusPille(v)]); }))]);
  }
  function verbindungsZeile(v) {
    var c = el("input", { type: "checkbox", id: "an-" + v.id, "aria-label": v.name + " benutzen" }); c.checked = v.an;
    c.addEventListener("change", function () { HWK.schalte(v.id, c.checked); zeichne(); });
    var st = statusPille(v);
    var zeile = [el("div", { "class": "zeile" }, [c, el("strong", { text: v.name }), el("span", { "class": "staerke", title: "geschätzte Stärke", text: punkte(v.staerke) }), st,
      HWK.einstellungen().pin === v.id ? pille("bevorzugt", "blau") : null])];
    zeile.push(el("p", { "class": "leise klein-text", text: v.privatText.charAt(0).toUpperCase() + v.privatText.slice(1) + (v.bereit === "nein" && v.status.fehler ? " · Zuletzt: " + String(v.status.fehler).replace(/\.$/, "") : "") + "." }));
    var knoepfe = [knopf(HWK.einstellungen().pin === v.id ? "Nicht mehr bevorzugen" : "Bevorzugen", function () { HWK.bevorzuge(v.id); zeichne(); }, "klein")];
    if (v.gruppe === "eigen") { knoepfe.push(knopf("Löschen", function () { HWK.eigeneLoeschen(v.id); zeichne(); }, "stop klein")); }
    zeile.push(el("div", { "class": "zeile" }, knoepfe));
    return el("div", { "class": "verbindung" }, zeile);
  }
  // ============================================================ Grosser Rat: mehrere Top-KIs ueber ihre eigenen Apps, von Hand
  /* Abkürzung: Ein Tipp auf die App kopiert den Auftrag. Wo die App es erlaubt (drittes Feld), steht er dort schon im Eingabefeld. */
  var APPS = [["ChatGPT", "https://chatgpt.com/", "?q="], ["Claude", "https://claude.ai/new", ""], ["Gemini", "https://gemini.google.com/app", ""], ["Perplexity", "https://www.perplexity.ai/search", "?q="], ["Grok", "https://grok.com/", "?q="], ["Copilot", "https://copilot.microsoft.com/", ""], ["Mistral", "https://chat.mistral.ai/", ""]];
  function ratAppLink(a) {
    var l = el("a", { "class": "app-link", href: a[1], target: "_blank", rel: "noopener noreferrer", text: a[0] });
    l.addEventListener("click", function () { var auf = ratAuftragText(), enc = encodeURIComponent(auf); R.letzteApp = a[0]; l.href = a[1] + (a[2] && trim(R.frage) && enc.length < 6000 ? a[2] + enc : ""); try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(auf).then(function () { hinweis("Auftrag kopiert. " + (a[2] && trim(R.frage) && enc.length < 6000 ? "Bei " + a[0] + " steht er schon im Feld." : "Setz ihn bei " + a[0] + " ein.")); }, function () {}); } } catch (e) {} });
    return l;
  }
  function ratEinfuegen() {
    navigator.clipboard.readText().then(function (x) { x = trim(x); if (x.length < 20) { hinweis("In der Zwischenablage ist keine Antwort. Kopier sie erst in der KI-App."); return; } if (R.antworten.some(function (y) { return trim(y.text) === x; })) { hinweis("Diese Antwort ist schon eingefügt."); return; }
      var frei = R.antworten.filter(function (y) { return !trim(y.text); })[0]; if (!frei) { if (R.antworten.length >= 6) { hinweis("Es sind schon sechs Antworten da."); return; } frei = { name: "", text: "" }; R.antworten.push(frei); }
      frei.text = x; if (!trim(frei.name) && R.letzteApp) { frei.name = R.letzteApp; } R.letzteApp = ""; zeichne(true); hinweis("Antwort eingefügt" + (frei.name ? " (" + frei.name + ")" : "") + "."); }, function () { hinweis("Ich darf die Zwischenablage nicht lesen. Setz die Antwort von Hand ins Feld."); });
  }
  function ratKontext() { var pr = R.mitProjekt ? laufendesProjekt() : null; return pr ? HW.kontext(daten(), pr, { sparsam: true, maxGedanken: 0 }) : ""; }
  function ratAuftragText() { return HWK.handAuftrag(trim(R.frage) || "(hier steht deine Frage)", ratKontext()); }
  function ratBenannt() { return HWK.handGut(R.antworten).map(function (x, i) { return { name: trim(x.name) || "KI " + (i + 1), text: x.text }; }); }
  function ratAuswerten() {
    var frageText = trim(R.frage), gut = ratBenannt();
    R.fehler = ""; R.ergebnis = null; R.doi = null; R.vergleich = null;
    if (!frageText) { R.fehler = "Schreib zuerst deine Frage in Schritt 1."; zeichne(true); return; }
    if (gut.length < 2) { R.fehler = "Füge mindestens zwei Antworten ein – von zwei verschiedenen KIs."; zeichne(true); return; }
    R.gut = gut; R.vergleich = HWQ.nennungen(gut);
    function neu() { if (seite() === "rat") { zeichne(true); } }
    if (R.vergleich.dois.length && datenbank()) {
      R.doi = {};
      R.vergleich.dois.slice(0, 8).forEach(function (d) {
        R.doi[d.doi] = { status: "laeuft" };
        HWQ.doiSuche(d.doi).then(function (q) { R.doi[d.doi] = { status: "ok", titel: q.titel, jahr: q.jahr }; },
          function (e) { R.doi[d.doi] = { status: e && e.code === "nicht_gefunden" ? "fehlt" : "offen" }; }).then(neu);
      });
    }
    if (HWK.kandidaten().length) {
      R.laeuft = true; R.status = "Die Antworten werden zusammengeführt …"; R.stopp = typeof AbortController !== "undefined" ? new AbortController() : null;
      HWK.handZusammen(frageText, gut, { onStatus: function (s) { R.status = s; setzeLive("r-status", s); }, onText: function (t) { setzeLive("r-live", t || "…"); }, signal: R.stopp ? R.stopp.signal : undefined })
        .then(function (r) { R.ergebnis = { text: r.text, von: r.verbindung.name }; },
          function (e) { R.fehler = "Das Zusammenführen hat nicht geklappt: " + fehlerText(e) + " Der Vergleich unten gilt trotzdem."; })
        .then(function () { R.laeuft = false; neu(); });
    }
    zeichne(true);
  }
  function ratVergleichKarte() {
    var v = R.vergleich, teile = [el("h3", { text: "Prüfung durch TARAMAX" })], namen = R.gut.map(function (x) { return x.name; });
    function von(x) { return x.von.length > 1 ? "genannt von " + x.von.length + " KIs" : "nur von " + namen[x.von[0]]; }
    if (!v.quellen.length && !v.dois.length) {
      teile.push(el("p", { text: "Keine der Antworten nennt eine Quelle, die sich prüfen lässt. Nimm sie als Denkanstoß, nicht als Beleg." }));
    } else {
      teile.push(el("p", { "class": "leise klein-text", text: "Was mehrere KIs unabhängig nennen, ist eher echt – aber erst die Datenbank beweist es. Was nur eine nennt, zuerst prüfen." }));
    }
    v.dois.slice(0, 8).forEach(function (d) {
      var s = R.doi && R.doi[d.doi], marke = !s ? pille("ungeprüft", "grau") : s.status === "ok" ? pille("gibt es", "gut") : s.status === "fehlt" ? pille("nicht gefunden", "stop") : s.status === "laeuft" ? pille("wird geprüft", "grau") : pille("nicht prüfbar", "warn");
      teile.push(el("div", { "class": "verbindung" }, [el("div", { "class": "zeile" }, [el("strong", { text: "DOI " + d.doi }), marke]),
        el("p", { "class": "leise klein-text", text: (s && s.status === "ok" ? "Eingetragen als: " + s.titel + (s.jahr ? " (" + s.jahr + ")" : "") + ". Prüfe, ob das zur Aussage passt. " : s && s.status === "fehlt" ? "Diese Kennung kennt keine Datenbank – vermutlich erfunden. " : "") + "Genannt " + (d.von.length > 1 ? "von " + d.von.length + " KIs" : "nur von " + namen[d.von[0]]) + "." })]));
    });
    if (v.dois.length && !datenbank()) { teile.push(el("p", { "class": "leise klein-text", text: "In dieser Ansicht sind Datenbankabfragen gesperrt. Prüfe die Kennungen in der Datei-Version unter „Quellen“." })); }
    if (v.quellen.length) {
      teile.push(el("div", { "class": "verbindung" }, v.quellen.slice(0, 12).map(function (q) {
        return el("div", { "class": "zeile" }, [el("span", { text: q.name }), q.von.length > 1 ? pille(von(q), "gut") : pille(von(q), "warn")]);
      })));
    }
    if (v.quellen.length) { teile.push(el("p", { "class": "leise klein-text", text: "Namen mit Jahr kann TARAMAX nicht allein bestätigen. Such den Titel unter „Quellen“ und übernimm nur, was dort gefunden wird." })); teile.push(el("a", { href: "#quellen", text: "Zu den Quellen" })); }
    return el("div", { "class": "karte", id: "r-vergleich" }, teile);
  }
  function zeigeRat() {
    var out = [], kand = HWK.kandidaten(), pr = laufendesProjekt(), i;
    out.push(el("p", { "class": "leise", text: "Mehrere Top-KIs beantworten dieselbe Frage – über ihre eigenen Apps, mit deinem eigenen kostenlosen Zugang. TARAMAX schreibt den Auftrag, vergleicht die Antworten und prüft die genannten Quellen." }));
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "1 · Deine Frage" }),
      feld("r-frage", "Frage", "", { type: "textarea", wert: R.frage, merke: function (v) { R.frage = v; } }),
      pr ? schalter("r-projekt", "Mein Projekt mitgeben", "„" + pr.titel + "“ – ohne deinen Namen", R.mitProjekt, function (an) { R.mitProjekt = an; }) : null]));
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "2 · An die KIs geben" }),
      el("p", { "class": "leise klein-text", text: "Tipp auf zwei bis vier verschiedene KI-Apps. Der Auftrag wird dabei kopiert. Bei ChatGPT, Perplexity und Grok steht er dort schon im Feld. Verschiedene KIs bringen mehr als dieselbe mehrfach." }),
      el("div", { "class": "zeile" }, [kopierKnopf("Auftrag kopieren", ratAuftragText, "haupt")]),
      el("div", { "class": "zeile", id: "r-apps" }, APPS.map(ratAppLink)),
      el("p", { "class": "leise klein-text", text: "Die Links öffnen die Seiten der Anbieter. Steht der Auftrag schon im Feld, ging er in der Adresse dorthin. Schreib nichts Vertrauliches in den Auftrag." })]));
    var antw = [el("h3", { text: "3 · Antworten einfügen" })];
    if (navigator.clipboard && navigator.clipboard.readText) { antw.push(el("div", { "class": "zeile" }, [knopf("Kopierte Antwort einfügen", ratEinfuegen, "haupt klein")])); antw.push(el("p", { "class": "leise klein-text", text: "Kopier in der KI-App die Antwort, komm zurück und tipp hier. Ich setze sie ins nächste freie Feld." })); }
    for (i = 0; i < R.antworten.length; i++) {
      (function (nr) {
        antw.push(el("div", { "class": "verbindung" }, [
          feld("r-name-" + nr, "KI " + (nr + 1), "(Name)", { wert: R.antworten[nr].name, merke: function (v) { R.antworten[nr].name = v; } }),
          feld("r-text-" + nr, "Antwort", "", { type: "textarea", wert: R.antworten[nr].text, merke: function (v) { R.antworten[nr].text = v; } })]));
      })(i);
    }
    if (R.antworten.length < 6) { antw.push(knopf("Weitere Antwort", function () { R.antworten.push({ name: "", text: "" }); zeichne(true); }, "klein")); }
    out.push(el("div", { "class": "karte" }, antw));
    var aus = [el("h3", { text: "4 · Auswerten" })];
    aus.push(el("p", { "class": "leise klein-text", text: kand.length ? "TARAMAX vergleicht die Quellen selbst. Zusammenführen wird: " + kand[0].name + "."
      : "TARAMAX vergleicht die Quellen selbst. Zum Zusammenführen ist keine KI verbunden: Kopiere den Schiedsauftrag und gib ihn der stärksten deiner KI-Apps." }));
    aus.push(el("div", { "class": "zeile" }, [R.laeuft ? knopf("Abbrechen", function () { if (R.stopp) { R.stopp.abort(); } }, "stop") : knopf("Auswerten", ratAuswerten, "haupt"),
      kopierKnopf("Schiedsauftrag kopieren", function () { return HWK.ratAuftrag(trim(R.frage), ratBenannt(), 60000); }, "klein")]));
    if (R.fehler) { aus.push(el("p", { style: "color:var(--stop)", id: "r-fehler", text: R.fehler })); }
    out.push(el("div", { "class": "karte" }, aus));
    if (R.laeuft) { out.push(el("div", { "class": "antwort" }, [el("p", { "class": "leise klein-text", id: "r-status", text: R.status }), el("div", { "class": "blase", id: "r-live", text: "…" })])); }
    if (R.ergebnis) {
      out.push(el("div", { "class": "antwort", id: "r-ergebnis" }, [el("div", { "class": "blase", text: R.ergebnis.text }),
        el("p", { "class": "leise klein-text", text: "Zusammengeführt von: " + R.ergebnis.von + " · aus " + R.gut.length + " Antworten" }),
        el("div", { "class": "zeile" }, [kopierKnopf("Kopieren", function () { return R.ergebnis.text; })])]));
    }
    if (R.vergleich) { out.push(ratVergleichKarte()); }
    return out;
  }

  /* Die Steuerzentrale: was sie entscheidet und was sie bisher gelernt hat – offen einsehbar und zuruecksetzbar. */
  function steuerKarte(alle) {
    var b = HWS.bericht(alle), t = [el("div", { "class": "zeile" }, [el("strong", { "class": "wachse", text: "Steuerzentrale" }), pille(F.modus === "auto" ? "entscheidet selbst" : "Antwortart von Hand", F.modus === "auto" ? "gut" : "grau")]),
      el("p", { "class": "leise klein-text", text: "Die interne Instanz von TARAMAX. Sie erkennt bei jeder Frage die Aufgabe und entscheidet: TARAMAX allein, eine KI als Sprachzentrum, erst Datenbank und dann KI, Rat oder Team – und welche KI. " +
        "Sie lernt aus Antworten, Ausfällen, der Belegprüfung und deinen Daumen hoch und runter. Alles bleibt auf diesem Gerät." })];
    if (!b.zeilen.length) { t.push(el("p", { "class": "klein-text", text: "Noch nichts gelernt. Stell ein paar Fragen und bewerte die Antworten." })); }
    else {
      t.push(el("ul", { "class": "klein-text" }, b.zeilen.map(function (z) {
        var teile = [];
        if (z.beste) { teile.push("am besten: " + z.beste + " (" + z.quote + " %, " + z.beobachtungen + (z.beobachtungen === 1 ? " Beobachtung)" : " Beobachtungen)")); }
        if (z.vorliebe) { teile.push("deine Vorliebe: " + z.vorliebe); }
        if (!z.kernReicht) { teile.push("eingebautes Wissen reicht dir hier nicht – eine KI formuliert"); }
        else if (z.kern && z.kern.gut) { teile.push("eingebautes Wissen reicht"); }
        return el("li", {}, [el("strong", { text: z.name + ": " }), document.createTextNode(teile.join(" · ") || "beobachtet")]);
      })));
    }
    if (b.protokoll.length) {
      t.push(el("details", {}, [el("summary", { text: "Letzte Entscheidungen" }), el("ul", { "class": "klein-text" }, b.protokoll.map(function (p) {
        return el("li", { text: zeitText(p.zeit) + " · " + (b.AUFGABEN[p.aufgabe] || p.aufgabe) + " → " + (b.WEGE[p.weg] || p.weg) + (p.auto ? "" : " (von Hand)") });
      }))]));
    }
    t.push(el("div", { "class": "zeile" }, [F.modus === "auto" ? null : knopf("Wieder selbst entscheiden lassen", function () { F.modus = "auto"; zeichne(true); }, "klein"),
      b.zeilen.length || b.protokoll.length ? knopf("Gelerntes vergessen", function () { HWS.zuruecksetzen(); zeichne(true); }, "klein") : null]));
    return el("div", { "class": "karte", id: "ki-steuer" }, t);
  }
  function zeigeKI() {
    var out = [], E = HWK.einstellungen(), alle = HWK.alle(), beste = HWK.beste();
    function gruppe(name) { return alle.filter(function (v) { return v.gruppe === name; }); }
    out.push(el("p", { "class": "leise", text: "TARAMAX bringt Regeln, Arbeitsweise und Prüfungen mit. Rechnen kann jede KI, die erreichbar ist: TARAMAX nimmt die stärkste und weicht aus, wenn eine ausfällt." }));
    out.push(el("div", { "class": "karte" }, [
      el("div", { "class": "zeile" }, [el("span", { "class": "leise", text: "Im Moment antwortet: " }), el("strong", { text: beste ? beste.name : kernName() }), el("span", { "class": "staerke", text: punkte(beste ? beste.staerke : 1) })]),
      el("div", { "class": "zeile" }, [knopf(KI.prueft ? "Wird geprüft …" : "Alle Verbindungen prüfen", function () {
        KI.prueft = true; zeichne(true);
        HWK.pruefeAlle().then(function () { KI.prueft = false; zeichne(true); });
      }, "haupt", KI.prueft)]),
      el("p", { "class": "leise klein-text", text: "Die Prüfung fragt nur, ob die Dienste erreichbar sind, und sucht KI-Programme auf diesem Gerät. Sie sendet keine Inhalte. Die Punkte zeigen eine geschätzte Stärke, keine Messung." })]));

    out.push(steuerKarte(alle));
    out.push(el("div", { "class": "karte", id: "ki-kern" }, [el("div", { "class": "zeile" }, [el("strong", { text: kernName() }), el("span", { "class": "staerke", title: "geschätzte Stärke", text: punkte(1) }), pille("immer bereit", "gut")]),
      el("p", { "class": "leise klein-text", text: "Der eingebaute Kern: Er erklärt aus fest eingebautem Wissen, rechnet Zeitplan und Gliederung, prüft Texte, Fragestellungen und – mit Internet – Quellen, und führt dich durch dein Projekt. " +
        "Er ist kein Sprachmodell und schreibt keine freien Texte. Er antwortet immer dann, wenn keine KI verbunden ist oder alle ausfallen." })]));
    if (ARTEFAKT) {
      var cl = gruppe("claude");
      out.push(el("div", { "class": "karte" }, [el("h3", { text: "Claude" })].concat(cl.length ? cl.map(verbindungsZeile) : [el("p", { text: "Claude wird verbunden, sobald du die Nachfrage der App bestätigst." })])
        .concat([el("p", { "class": "leise klein-text", text: "In dieser Ansicht (Claude-Artefakt) sind andere KI-Dienste und Datenbanken gesperrt. Die Datei-Version von TARAMAX kann freie KIs, KIs auf deinem Gerät und Literaturdatenbanken nutzen." })])));
      return out;
    }

    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Grundeinstellungen" }),
      schalter("ki-frei", "Freie KI-Dienste im Internet benutzen (ohne Konto)", "Deine Fragen gehen dann an fremde Dienste. Schreib nichts Vertrauliches hinein.", E.frei, function (an) { HWK.setze("frei", an); zeichne(); }),
      schalter("ki-geraet", "Nur auf diesem Gerät rechnen", "Für Vertrauliches und ohne Internet. Dann antworten nur KIs, die auf diesem Gerät laufen.", E.nurGeraet, function (an) { HWK.setze("nurGeraet", an); zeichne(); }),
      schalter("ki-pers", "Persönliches an mein eigenes KI-Konto senden", "Aus: KIs erfahren nur Fach, Projekt und Vorlieben. An: Dein eigenes Konto bekommt auch Name und Gedankenarchiv, die Antworten werden persönlicher. Dienste ohne Konto bekommen beides nie.", E.persoenlich, function (an) { HWK.setze("persoenlich", an); zeichne(); })]));

    // --- auf diesem Geraet
    var geraet = [el("h3", { text: "Auf diesem Gerät (privat, auch ohne Internet)" })], gv = gruppe("geraet");
    var chromeDa = false;
    gv.forEach(function (v) {
      if (v.art === "webllm") { return; }
      if (v.art === "chrome" && v.status.ok !== true) { return; }      // vorhanden, aber auf diesem Geraet nicht nutzbar: unten als Hinweis
      if (v.art === "chrome") { chromeDa = true; }
      geraet.push(verbindungsZeile(v));
    });
    if (!chromeDa) { geraet.push(el("p", { "class": "leise klein-text", text: "Die in Chrome eingebaute KI steht hier nicht bereit. Es gibt sie in Chrome ab Version 148 auf leistungsstarken Computern (viel Arbeitsspeicher, 22 GB freier Platz), nicht auf Handys." })); }
    if (!gv.filter(function (v) { return v.erkannt; }).length) {
      geraet.push(el("p", { "class": "leise klein-text", text: HWK.lokalHinweis() || "KI-Programme wie Ollama oder LM Studio: bisher keines gefunden. Das sind kostenlose Programme für Computer, die offene KI-Modelle ohne Internet laufen lassen. Nach der Installation hier auf „Alle Verbindungen prüfen“ tippen." }));
    }
    geraet.push(offlineKarte(gv.filter(function (v) { return v.art === "webllm"; })[0]));
    out.push(el("div", { "class": "karte" }, geraet));

    // --- frei im Internet
    out.push(standKarte()); HWK.gesehen();
    out.push(el("div", { "class": "karte" }, [el("h3", { text: "Frei im Internet, ohne Konto" }),
      el("p", { "class": "leise klein-text", text: E.frei ? "Solche Angebote sind eng begrenzt und können jederzeit enden. Welche Modelle ein Dienst gerade anbietet, fragt TARAMAX bei jeder Nutzung von selbst ab und nimmt die stärksten." : "Ausgeschaltet. Schalte oben „Freie KI-Dienste im Internet benutzen“ ein, um sie zu verwenden." })]
      .concat(HWK.DIENSTE.map(function (d) { return dienstBlock(d, alle.filter(function (v) { return v.dienst === d.id; })); }))));

    out.push(el("div", { "class": "karte", id: "ki-mehr" }, [el("h3", { text: "Mehr KIs, kostenlos und erlaubt" }),
      el("p", { "class": "klein-text", text: "Großer Rat: Du gibst denselben Auftrag in die kostenlosen Apps von ChatGPT, Claude, Gemini und anderen. TARAMAX vergleicht die Antworten und prüft die Quellen. Dafür brauchst du keinen Schlüssel." }),
      el("div", { "class": "zeile" }, [knopf("Großen Rat öffnen", function () { location.hash = "#rat"; }, "klein")]),
      el("p", { "class": "klein-text", text: "Kostenlose Zugänge mit je einem eigenen Konto (Stand 10.12.2026): Mistral aus der EU (Handynummer nötig; Anfragen dürfen dort zum Training genutzt werden), Groq und OpenRouter (50 Anfragen am Tag). Den Schlüssel trägst du unten ein; dann fragt der „Rat der KIs“ sie von selbst." }),
      el("p", { "class": "leise klein-text", text: "Mehrere Konten beim selben Anbieter bringen nichts: Die Grenzen gelten je Person, und Anbieter sperren Mehrfachkonten." })]));
    // --- eigene
    var eigen = [el("h3", { text: "Eigenes Konto verbinden" }), el("p", { "class": "leise klein-text", text: "Hast du ein Konto bei einem KI-Anbieter, nimmt TARAMAX dessen stärkere Modelle. Dafür brauchst du dort einen Zugangsschlüssel („API-Key“); abgerechnet wird beim Anbieter nach Verbrauch, manche haben ein kostenloses Kontingent. Ein Abo für eine Chat-App (etwa ChatGPT Plus) enthält meist keinen solchen Schlüssel. Ein Claude-Abo nutzt du über die Claude-Ansicht von TARAMAX. Der Schlüssel bleibt nur auf diesem Gerät." })]
      .concat(gruppe("eigen").map(verbindungsZeile));
    if (KI.neu) { eigen.push(neuFormular()); } else { eigen.push(knopf("Konto verbinden", function () { KI.neu = { vorlage: "openrouter", name: "", art: "openai", basis: HWK.VORLAGEN[0].basis, modell: "", schluessel: "", lokal: false }; KI.modelle = null; KI.modellFehler = ""; zeichne(); })); }
    out.push(el("div", { "class": "karte" }, eigen));
    if (ARTEFAKT) { return out; }
    /* Einfach zuerst: Was laeuft, und der eine Schritt, der es besser macht. Alles andere ist eingeklappt. */
    var eig = gruppe("eigen").length, einzel = el("details", { "class": "fertig-liste", id: "ki-alles" }, [el("summary", { text: "Alle Einzelheiten (für Neugierige)" })].concat(out)); if (KI.neu || KI.prueft || KI.offen) { einzel.setAttribute("open", "open"); } einzel.addEventListener("toggle", function () { KI.offen = einzel.open; });
    return [el("div", { "class": "karte", id: "ki-einfach" }, [el("h2", { text: "Du musst hier nichts tun" }), el("p", { text: E.frei ? "TARAMAX nutzt von selbst kostenlose KIs und freie Suchmaschinen. Du brauchst dafür kein Konto." : "Die kostenlosen KIs sind gerade ausgeschaltet. TARAMAX antwortet nur aus eigenem Wissen und mit freien Suchmaschinen." }), E.frei ? null : knopf("Kostenlose KIs einschalten", function () { HWK.setze("frei", true); zeichne(); }, "haupt breit")]),
      el("div", { "class": "karte", id: "ki-besser" }, [el("h3", { text: eig ? "Dein eigenes Konto ist verbunden" : "Freiwillig: bessere Antworten" }), el("p", { text: eig ? "Darüber laufen stärkere KIs. Die kostenlosen springen ein, wenn dein Konto Pause hat." : "Die kostenlosen KIs machen oft Pause. Wenn du dich einmal mit deinem Google-Konto bei OpenRouter anmeldest, bekommst du stärkere KIs mit weniger Wartezeit. Das kostet nichts. OpenRouter ist ein Dienst, über den viele KIs laufen." }), eig ? null : knopf("Mit Google anmelden (kostenlos)", function () { oeffneChat("Mit Google verbinden"); }, "haupt breit"), el("p", { "class": "leise klein-text", text: "Dein Passwort sieht TARAMAX dabei nie." })]), einzel];
  }
  function neuFormular() {
    var n = KI.neu, teile = [];
    teile.push(auswahl("kn-vorlage", "Dienst", HWK.VORLAGEN.map(function (v) { return [v.id, v.name]; }), n.vorlage, function (id) {
      var v = HWK.VORLAGEN.filter(function (x) { return x.id === id; })[0];
      n.vorlage = id; n.art = v.art; n.basis = v.basis; n.lokal = !!v.lokal; n.modell = ""; KI.modelle = null; KI.modellFehler = ""; zeichne();
    }));
    teile.push(feld("kn-basis", "Adresse der Schnittstelle", "", { wert: n.basis, merke: function (v) { n.basis = trim(v); } }));
    if (!n.lokal) { teile.push(feld("kn-schluessel", "Schlüssel", "(API-Key aus deinem Konto bei diesem Dienst)", { type: "password", wert: n.schluessel, autocomplete: "off", merke: function (v) { n.schluessel = trim(v); } })); }
    if (KI.modelle && KI.modelle.length) {
      teile.push(auswahl("kn-modell-wahl", "Modell", KI.modelle.map(function (m) { return [m, m]; }), n.modell || KI.modelle[0], function (v) { n.modell = v; }));
      if (!n.modell) { n.modell = KI.modelle[0]; }
    } else {
      teile.push(feld("kn-modell", "Modell", "(genauer Name, oder „Modelle laden“)", { wert: n.modell, merke: function (v) { n.modell = trim(v); } }));
    }
    if (KI.modellFehler) { teile.push(el("p", { style: "color:var(--stop)", "class": "klein-text", text: KI.modellFehler })); }
    teile.push(el("div", { "class": "zeile" }, [
      n.art === "openai" ? knopf("Modelle laden", function () {
        KI.modellFehler = ""; KI.modelle = null;
        HWK.modelle({ basis: n.basis, schluessel: n.schluessel }).then(function (l) { KI.modelle = l; if (!l.length) { KI.modellFehler = "Der Dienst hat keine Modelle genannt. Trag den Namen von Hand ein."; } zeichne(true); },
          function (e) { KI.modellFehler = "Modelle konnten nicht geladen werden: " + e.message; zeichne(true); });
      }, "klein") : null,
      knopf("Speichern", function () {
        if (!n.basis) { fokus("kn-basis"); return; }
        if (!n.modell) { KI.modellFehler = "Bitte ein Modell angeben."; zeichne(true); return; }
        var v = HWK.VORLAGEN.filter(function (x) { return x.id === n.vorlage; })[0];
        HWK.eigeneSpeichern({ name: v.name.split(" (")[0] + " · " + n.modell, art: n.art, basis: n.basis, modell: n.modell, schluessel: n.schluessel, lokal: n.lokal });
        KI.neu = null; KI.modelle = null; zeichne();
      }, "haupt klein"),
      knopf("Abbrechen", function () { KI.neu = null; zeichne(); }, "klein")]));
    return el("div", { "class": "verbindung" }, teile);
  }
  function offlineKarte(v) {
    var E = HWK.einstellungen(), teile = [el("strong", { text: "Offline-KI im Browser (experimentell)" })];
    if (!v) {
      teile.push(el("p", { "class": "leise klein-text", text: "Dieser Browser unterstützt die nötige Grafik-Schnittstelle (WebGPU) nicht. Die Offline-KI im Browser braucht einen aktuellen Chrome oder Edge auf einem Computer oder neueren Android-Gerät." }));
      return el("div", { "class": "verbindung" }, teile);
    }
    teile.push(el("p", { "class": "leise klein-text", text: "Lädt einmal ein offenes KI-Modell auf dieses Gerät (1 bis 5 GB, am besten im WLAN). Danach rechnet es ohne Internet. Kleine Modelle machen deutlich mehr Fehler als große KIs – nutze sie für Erklärungen und Formulierungen, nicht für Fakten. Auf echten Geräten wurde dieser Teil noch nicht erprobt." }));
    if (E.webllm) {
      teile.push(verbindungsZeile(v));
      teile.push(el("p", { "class": "leise klein-text", text: "Eingerichtet. Das Modell startet beim ersten Gebrauch; das dauert je nach Gerät Sekunden bis Minuten." }));
      teile.push(knopf("Offline-KI entfernen", function () { HWK.webEntfernen().then(function () { KI.web = null; zeichne(true); }); }, "stop klein"));
      return el("div", { "class": "verbindung" }, teile);
    }
    if (KI.webFehler) { teile.push(el("p", { style: "color:var(--stop)", "class": "klein-text", text: KI.webFehler })); }
    if (!KI.web) {
      teile.push(knopf(KI.webLaeuft ? "Wird vorbereitet …" : "Passende Modelle suchen", function () {
        KI.webLaeuft = true; KI.webFehler = ""; zeichne(true);
        HWK.webModelle().then(function (a) { KI.web = a; KI.webLaeuft = false; KI.webWahl = a.mittel && (navigator.deviceMemory || 4) >= 8 ? "mittel" : (a.klein ? "klein" : (a.mittel ? "mittel" : "gross")); zeichne(true); },
          function (e) { KI.webLaeuft = false; KI.webFehler = "Die Vorbereitung ist fehlgeschlagen (dafür ist einmal Internet nötig): " + (e && e.message || e); zeichne(true); });
      }, "klein", KI.webLaeuft));
      return el("div", { "class": "verbindung" }, teile);
    }
    var NAMEN = { klein: "Klein", mittel: "Mittel", gross: "Groß" }, opts = [];
    ["klein", "mittel", "gross"].forEach(function (g) { if (KI.web[g]) { opts.push([g, NAMEN[g] + " – " + KI.web[g].id.replace(/-MLC$/, "") + " (etwa " + (KI.web[g].mb / 1000).toFixed(1).replace(".", ",") + " GB)"]); } });
    if (!opts.length) { teile.push(el("p", { text: "Für dieses Gerät wurde kein passendes Modell gefunden." })); return el("div", { "class": "verbindung" }, teile); }
    teile.push(auswahl("web-wahl", "Modellgröße", opts, KI.webWahl, function (g) { KI.webWahl = g; }));
    teile.push(el("p", { "class": "leise klein-text", id: "web-status", text: KI.webStatus }));
    teile.push(el("div", { "class": "balken" }, [el("div", { id: "web-balken" })]));
    teile.push(knopf(KI.webLaeuft ? "Wird geladen …" : "Herunterladen und einrichten", function () {
      KI.webLaeuft = true; KI.webFehler = ""; KI.webStatus = "Download beginnt …"; zeichne(true);
      HWK.webStarten(KI.web[KI.webWahl].id, function (t) { KI.webStatus = t; setzeLive("web-status", t); var b = document.getElementById("web-balken"); if (b) { b.style.width = Math.round(HWK.webZustand().fortschritt * 100) + "%"; } })
        .then(function () { KI.webLaeuft = false; KI.webStatus = ""; zeichne(true); }, function (e) { KI.webLaeuft = false; KI.webStatus = ""; KI.webFehler = e.message; zeichne(true); });
    }, "haupt klein", KI.webLaeuft));
    return el("div", { "class": "verbindung" }, teile);
  }

  // ------------------------------------------------------------ Lernraum und Schreibtisch (lernraum.js)
  var LR = HWL_UI({ el: el, bereit: function () { if (!Z && A.schritt >= 0 && /^(mitbringen|fertig)$/.test(anfangSchritte()[A.schritt])) { zeichne(true); } }, knopf: knopf, feld: feld, wert: wert, setzeLive: setzeLive, seite: seite, zeichne: function (p) { if (Z) { zeichne(p); } }, dateiHerunterladen: dateiHerunterladen, hinweisDatei: function (n) { hinweis("„" + n + "“ liegt in deinen Downloads."); }, fehlerText: fehlerText, Z: function () { return Z; },
    chips: function (f) { return UR.chips(f); }, gesichert: function () { if (!Z) { return; } geaendert = Date.now(); try { localStorage.setItem(KEY, JSON.stringify({ z: Z, geaendert: geaendert })); } catch (e) {} driveSpaeter(); }, plagiat: function (z) { SR.pruefeText(z); }, pruefe: function (t) { ZP.text = t; ZP.regeln = HWT.textCheck(t); ZP.vorgaben = ZP.regeln.fehler ? null : HWT.vorgabenCheck(t, HW.PROFILE[Z.profil.profil_id]); ZP.ki = ZP.kiVon = ZP.fehler = ""; location.hash = "#pruefer"; } });

  // ------------------------------------------------------------ Meine Uni, Werkstatt, eigene Knoepfe (uniraum.js)
  var CK = { laufKey: "workmax.lauf" + (WM.variante ? "." + WM.variante : ""), el: el, knopf: knopf, feld: feld, wert: wert, auswahl: auswahl, zeichen: zeichen, kopierKnopf: kopierKnopf, setzeLive: setzeLive, seite: seite, zeichne: function (p) { if (Z) { zeichne(p); } }, fehlerText: fehlerText, sichern: sichern, pille: pille, nurFrei: nurFrei, setzNurFrei: function (an) { Z.quellenAlle = !an; sichern(); }, listen: listen, uniSetzen: uniSetzen, wischbar: wischbar, Z: function () { return Z; } };
  var QK = CK.quelle = HWZ_UI(CK, LR); HWQ.api.nurFrei = nurFrei;
  var UR = HWU_UI(CK, LR), GR = HWG_UI(CK, LR, UR), SR = CK.sauber = HWC_UI(CK, LR, UR), PK = CK.paket = HWF_UI(CK, LR);
  CK.starte = function (art, thema) { zeigeAblauf(art, thema, "So gehe ich vor:"); };
  CK.letzteFrage = function () { for (var i = F.verlauf.length - 1; i >= 0; i--) { if (F.verlauf[i].role === "user") { return String(F.verlauf[i].content); } } return ""; }; CK.suchworte = function (t) { return suchbegriffeKI(t, [], null); }; CK.orga = function (t) { if (!HWLENK.orga(t)) { return false; } setTimeout(function () { if (hochschulFrage(t, "")) { return; } var r = orgaAntwort(t); F.verlauf.push({ role: "assistant", content: r.text, meta: { wissen: true, befehl: true, kern: { art: "befehl", knoepfe: r.knoepfe, sicher: true } } }); zeichneChat(); }, 0); return true; };
  CK.sag = function (text, o) { o = o || {}; F.verlauf.push({ role: "assistant", content: text, meta: { wissen: true, befehl: true, ausWissen: true, von: o.von || "", links: o.links || [], kern: { art: "befehl", knoepfe: o.knoepfe || [], sicher: true } } }); if (o.warte) { F.warte = o.warte; } zeichneChat(); zeichne(true); };
  CK.mobil = function () { return HWWACH.mobil(); }; HWK.RAHMEN.fn = rahmenText; CK.projekt = function () { return laufendesProjekt(); };
  /* „Was TARAMAX kennt“: das Studium auf einen Blick, mit dem Weg zum Bestätigen, Ändern und Neu-Einstellen */
  CK.studiumKarte = function () {
    var p = Z.profil, P = HW.PROFILE[p.profil_id], ss = p.studienseite, L = einstellLage(), pk = null, z = []; try { pk = PK.hat(p.studiengang); } catch (e) {}
    z.push(el("h3", { text: "Dein Studium" }));
    z.push(el("p", { text: [trim(p.studiengang || "") || "Fach fehlt noch", p.abschluss && !/offen/i.test(p.abschluss) ? p.abschluss : "", p.semester ? p.semester + ". Semester" : "", trim(p.hochschule || "") || "Hochschule fehlt noch"].filter(Boolean).join(" · ") }));
    if (ss && ss.titel) {
      z.push(el("p", { "class": "klein-text" }, [ss.ja === true ? "Dein Studiengang laut deiner Hochschule: " : "Auf den Seiten deiner Hochschule gefunden: ", el("a", { href: ss.url, target: "_blank", rel: "noopener noreferrer", text: ss.titel + " (" + ss.host + ")" })]));
      if (ss.ja !== true) { z.push(el("div", { "class": "zeile" }, [knopf("Ja, das ist mein Studiengang", function () { ss.ja = true; sichern(); zeichne(true); }, "klein"), knopf("Nein", function () { p.studienseite = null; sichern(); zeichne(true); }, "klein leicht")])); }
    }
    z.push(el("p", { "class": "klein-text", text: p.regeln && p.regeln.length ? "Vorgaben: " + p.regeln.length + (p.leitfaden && p.leitfaden.name ? " aus „" + String(p.leitfaden.name).slice(0, 70) + "“" : "") + ". Zitierweise: " + P.name + "." : "Zitierweise: " + P.name + (P.offiziell ? " (offizielle Vorgabe)." : ". Das ist in deinem Fach üblich. Den Leitfaden deiner Hochschule habe ich noch nicht.") }));
    z.push(el("p", { "class": "klein-text", text: pk ? "Grundwissen: " + pk.artikel + " Einträge, " + pk.werke + " Bücher, " + pk.studien + " Studien. Auch ohne Internet." : "Grundwissen zu deinem Fach ist noch nicht geladen." }));
    if (p.blaetter && p.blaetter.length) { z.push(el("p", { "class": "klein-text", text: "Blätter deiner Lehrperson (gelten überall zuerst): " + p.blaetter.map(function (b) { return "„" + b.name + "“ (" + HWBL.datum(b.am) + ")"; }).join(", ") + "." })); }
    if (trim(p.vorgaben || "")) { z.push(el("p", { "class": "klein-text", text: "Was deine Lehrperson gesagt hat: " + trim(p.vorgaben).replace(/\n+/g, " · ").slice(-400) })); }
    if (p.ausgerichtet && p.ausgerichtet.am) { z.push(el("p", { "class": "leise klein-text", text: "Zuletzt bei deiner Hochschule nachgesehen: " + HWBL.datum(p.ausgerichtet.am) + ". Einmal in der Woche prüfe ich still, ob sich dein Leitfaden geändert hat." })); }
    z.push(el("div", { "class": "zeile" }, [knopf("Blatt oder Vorgabe dazu", function () { WG.geh("uni"); }, "klein")]));
    var bk = HW.kernKriterien(p, 6), bz = ((p.blick && p.blick.ziele) || []).slice(0, 4);
    function fundListe(titel, l) { return el("details", { "class": "klein-text" }, [el("summary", { text: titel + " (" + l.length + ")" }), el("ul", {}, l.map(function (x) { return el("li", {}, [String(x.t).slice(0, 240) + " ", x.u ? el("a", { href: x.u, target: "_blank", rel: "noopener noreferrer", text: "Fundstelle" }) : null]); }))]); }
    if (bk.length || bz.length) { z.push(el("p", { "class": "klein-text", text: "So denke ich ab jetzt: wie jemand, der dich in deinem Studiengang betreut und bewertet. Das habe ich dazu wörtlich auf den Seiten deiner Hochschule gefunden:" })); if (bk.length) { z.push(fundListe("Worauf beim Bewerten geachtet wird", bk)); } if (bz.length) { z.push(fundListe("Was dein Studiengang will", bz)); } }
    else if (trim(p.hochschule || "")) { z.push(el("p", { "class": "klein-text", text: "Wie an deiner Hochschule bewertet wird, weiß ich noch nicht. Tipp auf „Grundwissen herunterladen“, oder gib mir Aufgabe und Merkblatt beim Vorab-Gutachten." })); }
    z.push(el("p", { "class": "leise klein-text", text: "Das nutzt jeder Teil von mir: Chat, Recherche, Gliederung, Lernkarten und Prüfer. An eine KI geht davon nie dein Name." }));
    var kn = []; if (L) { kn.push(knopf(L.neu || L.anders || !pk ? "Grundwissen herunterladen" : "Neu einstellen", function () { Z.profil.einstellenSpaeter = ""; einstellStart(); }, L.neu || L.anders || !pk ? "haupt klein" : "klein")); }
    kn.push(knopf("Angaben ändern", function () { location.hash = "#ich"; }, "klein")); kn.push(knopf("Vorgaben", function () { location.hash = "#uni"; }, "klein"));
    z.push(el("div", { "class": "zeile" }, kn)); return el("div", { "class": "karte", id: "kennen-studium" }, z);
  }; CK.hinweis = function (t) { hinweis(t); }; CK.zeichneChat = function () { zeichneChat(); }; CK.chatOffen = function () { return F.offen; };
  CK.werkzeug = function (id) { WE.id = id; }; CK.wartetNicht = function (a) { if (F.warte && F.warte.tat && F.warte.tat.ablauf === a) { F.warte = null; } };
  CK.geh = function (z) { schliesseChat(); if (seite() === z) { zeichne(); } else { location.hash = "#" + z; } }; CK.zeitplan = function (frist) { WZ.reiter = "zeitplan"; WZ.frist = frist; WZ.plan = true; }; CK.nein = function (a) { if (a.tat) { tatUrteil(a.tat, false); } };
  CK.gehirnStand = gehirnStand;
  var AB = HWO_UI(CK, LR, UR, SR, PK);

  var IDEE = HWID_UI({ el: el, zeichen: zeichen, blatt: blatt, hinweis: function (t) { hinweis(t); }, kiAn: function () { return HWK.kandidaten().length > 0; }, kiEin: function () { HWK.setze("frei", true); if (Z) { HWV.entscheide(Z, "ki", true); sichern(); } },
    fach: function () { if (!Z) { anfangMerken(); return A.d.fach; } return Z.profil.studiengang; },
    person: function () { if (!Z) { anfangMerken(); } var p = Z ? Z.profil : { studiengang: A.d.fach, schwerpunkte: [A.d.genau], abschluss: A.d.abschluss }, l = [p.studiengang ? "Fach: " + p.studiengang : "", (p.schwerpunkte || []).filter(Boolean).length ? "genauer: " + p.schwerpunkte.filter(Boolean).join("; ").slice(0, 300) : "", p.abschluss && p.abschluss !== "offen" ? p.abschluss : ""]; if (!Z && A.d.vorhaben && A.d.vorhaben !== "nichts") { l.push("schreibt oder lernt für: " + A.d.vorhaben); } return l.filter(Boolean).join(" · "); },
    material: function (id) { return LR.ideenText(id); }, frage: function (t) { var st = typeof AbortController !== "undefined" ? new AbortController() : null, uhr, zuLang = new Promise(function (x, nein) { uhr = setTimeout(function () { if (st) { st.abort(); } nein(new Error("zeit")); }, 40000); }); return Promise.race([zuLang, HWK.frage(function () { return [{ role: "user", content: FBSchleuse.schwaerzen(t, Z && Z.profil.name && Z.profil.name.length > 3 ? [Z.profil.name] : [], {}).text }]; }, { maxVersuche: 3, timeout: 22000, signal: st ? st.signal : undefined }).then(function (r) { clearTimeout(uhr); return r.text; })]); } });
  var WG = HWWEG_UI({ einstellen: function () { var L = einstellLage(); return L ? { titel: L.neu || L.anders ? "Grundwissen herunterladen" : "Neu auf mein Studium einstellen", los: function () { if (Z.profil.einstellenSpaeter) { Z.profil.einstellenSpaeter = ""; } einstellStart(); } } : null; }, el: el, zeichen: zeichen, seite: seite, seitenTitel: seitenTitel, haeufig: function () { var l = HWV.ist(Z, "frage:bedarf") === "lernen" ? ["lernen", "werkstatt", "quellen"] : ["werkstatt", "lernen", "quellen"]; return HWP.ordne(Z, l.concat(["schreibtisch", "pruefer", "uni", "knoepfe"]), function (x) { return x; }, Date.now()).slice(0, 3); }, da: function () { return !!Z && !torZu(); }, arbeitDa: function (nr) { var x = HW.projekt(Z, nr), w = x && UR.passend(x); if (!w) { return false; } schliesseChat(); UR.oeffne(w.id); if (seite() === "werkstatt") { zeichne(); } else { location.hash = "#werkstatt"; } return true; }, blattZu: schliesseBlatt, installieren: function () { return kannInstalliert() ? installiere : null; }, chatOffen: function () { return !!F.offen; }, chat: function (an) { F.offen = an; if (!an) { F.schwarmAufgabe = ""; } },
    lies: ortLies, setz: ortSetz, name: ortName, zeichne: zeichne, zeichneChat: zeichneChat, mehr: function () { return HWSTU.leiste(stufenLage()); }, hilfe: zeigeHilfe, neuChat: function () { F.verlauf = []; F.kern = null; F.thema = ""; F.warte = null; oeffneChat(); }, sag: function (t) { oeffneChat(t); }, arbeiten: function () { return Z.projekte.filter(function (x) { return x.status !== "fertig"; }).map(function (x) { return { nr: x.nr, titel: x.titel, unter: HW.typName(x.typ).split(" / ")[0] }; }); } });

  // ------------------------------------------------------------ Start
  HWK.laden();
  HWS.laden();
  lokalLesen();
  if (!Z) { anfangHolen(); } var gz = GOOGLE_CLIENT_ID ? googleZurueck() : null; if (gz) { setTimeout(function () { googleDa(gz); }, 0); } googleVor();
  if (DR.an && driveMoeglich()) { driveBereitGemacht = true; driveGis().then(function () { zeichne(true); }, function () {}); }      // Online-Sicherung war eingeschaltet: Google-Teil vorab laden, damit Weitersichern ein Tipp ist
  ST = selbsttest(); farbeSetzen(); setTimeout(function () { try { UR.nachsehen(); } catch (e) {} try { if (Z) { GR.beimStart(); } } catch (e2) {} }, 4000);
  function rein() { var m = /^#rein=([\s\S]+)$/.exec(location.hash || ""); if (!m) { return false; } var tx = m[1]; try { tx = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) {} F.entwurf = String(tx).slice(0, 8000); F.offen = true; try { history.replaceState(null, "", location.pathname + location.search + "#fragen"); } catch (e2) { location.hash = "#fragen"; } setTimeout(function () { if (Z) { oeffneChat(); } }, 80); return true; }
  window.addEventListener("hashchange", function () { if (rein()) { zeichne(); return; } if (WG.schonDa()) { return; } if (Z) { var hs = (location.hash || "").slice(1); if (/^(lernen|werkstatt|schreibtisch|quellen|pruefer|knoepfe|uni|werkzeuge|projekte)$/.test(hs)) { HWP.merke(Z, hs, Date.now()); sichern(); } } KA.neu = null; ZP.gemerkt = false; if (location.hash === "#fragen") { F.offen = true; } else if (F.offen && !F.laeuft) { F.offen = false; } zeichne(); });
  if (location.hash === "#fragen") { F.offen = true; }
  document.addEventListener("click", function (e) {         // alle alten Wege zur Fragen-Seite oeffnen jetzt den Chat
    var a = e.target; while (a && a.nodeName !== "A") { a = a.parentNode; }
    if (a && a.getAttribute && a.getAttribute("href") === "#fragen") { e.preventDefault(); oeffneChat(); }
  }, true);
  (function () { var k = document.getElementById("chat-knopf"); k.appendChild(zeichen("fragen", 30)); k.addEventListener("click", function () { oeffneChat(); }); })();
  (function () { var fab = document.getElementById("fab"); fab.appendChild(zeichen("plus")); fab.appendChild(document.createTextNode("Neu")); })();
  rein();
  zeichne();
  /* Lief beim Schliessen noch eine Aufgabe? Dann hier weitermachen. Gelesen wird sofort, damit ein neuer Auftrag nie doppelt erscheint. */
  (function () { var o = Z ? AB.offen() : null; if (!o) { return; } setTimeout(function () { if (!Z || AB.laeuft()) { return; } var a = zeigeAblauf(o.art, o.thema, "Ich mache hier weiter:"); if (o.frist) { a.frist = o.frist; a.offen = false; } if (!a.offen) { AB.starte(a); } }, 500); })();
  try { anmeldungZurueck(); } catch (e) {}
  setTimeout(function () { try { kontoFrisch(); } catch (e) {} }, 3000);
  // Auf einer eigenen Webadresse: als App installierbar und offline nutzbar (nicht als Datei, nicht im Artefakt).
  if (!ARTEFAKT && (location.protocol === "https:" || location.hostname === "localhost")) {
    try {
      if (navigator.serviceWorker) { navigator.serviceWorker.register((WM.basis || "") + "sw.js").then(null, function () {}); }
    } catch (e) {}
  }
  // iPhone/iPad: Wenn die Tastatur aufgeht, passt sich der Chat dem sichtbaren Bereich an (Eingabefeld bleibt sichtbar).
  if (window.visualViewport) {
    var vvAnpassen = function () { var bl = document.getElementById("chat-blatt"), vv = window.visualViewport; if (!bl) { return; }
      if (vv.height < window.innerHeight - 80) { bl.style.height = vv.height + "px"; bl.style.top = vv.offsetTop + "px"; bl.style.bottom = "auto"; bl.setAttribute("data-eng", "1"); } else { bl.removeAttribute("data-eng"); bl.style.height = ""; bl.style.top = ""; bl.style.bottom = ""; } };
    window.visualViewport.addEventListener("resize", vvAnpassen); window.visualViewport.addEventListener("scroll", vvAnpassen);
  }
  HWK.pruefeGeraet().then(function (r) { if (r) { zeichne(true); } }, function () {});      // ohne Netz: nur die im Browser eingebaute KI
  // Selbstprüfung bei jeder Nutzung: nur wenn freie Dienste schon erlaubt wurden, und erst nach dem ersten Bild
  setTimeout(function () { HWK.auffrischen(false).then(function (r) { if (r && (seite() === "ki" || seite() === "start")) { zeichne(true); } }, function () {}); }, 1500);
  if (!verbindeClaude()) { [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(verbindeClaude, ms); }); }
  window.addEventListener("error", function (ev) { panneMerken("fehler", ev && (ev.error || ev.message)); });
  window.addEventListener("unhandledrejection", function (ev) { panneMerken("zusage", ev && ev.reason); });
  window.APPTEST = { daten: function () { return LR.daten(); }, wege: WG, pannen: function () { return PANNE.liste; }, lernraum: LR.test, uniraum: UR.test, kompass: GR.test, sauber: SR, paket: PK, ablauf: AB, zeigeAblauf: zeigeAblauf, laeuft: function () { return F.laeuft; }, verlauf: function () { return F.verlauf; }, anfang: function () { return A; }, sende: sende, zeichne: zeichne, selbsttest: function () { return ST; },         // fuer Tests
    alleBausteine: function () { HWV.alleAn(Z); sichern(); zeichne(); }, F: F, karten: function () { return Z ? kartenJetzt() : []; }, zentrale: function () { return Z; }, texte: function () { return LR.daten().texte; }, rahmen: rahmenText };
})();

