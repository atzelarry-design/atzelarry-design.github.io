/* TARAMAX – Vorlesung aufnehmen und abtippen, Oberflaeche. Rechnet mit HWM (mitschrift.js). */
function HWM_UI(c, H) {
  "use strict";
  var el = c.el, knopf = c.knopf, R = { k: null, A: null, offen: [], tippt: false, status: "", fehler: "", pegel: 0, sek: 0, fertigBei: null };
  function zugang() { return HWM.zugang(HWK.einstellungen().eigene); }
  function weg() { var w = ""; try { w = localStorage.getItem("tmtest.ohr"); } catch (e) {} return w === "netz" && zugang() ? "netz" : "handy"; }
  /* Modell schon vor der ersten Vorlesung laden, dann geht es auch ohne Netz im Hoersaal */
  function bereit() { try { return localStorage.getItem("tmtest.ohr.da") === "1"; } catch (e) { return false; } }
  function vorladen() { sag("Lädt …"); HWM.imHandy(new Float32Array(16000), sag).then(function () { try { localStorage.setItem("tmtest.ohr.da", "1"); } catch (e) {} HWM.aus(); sag("Fertig. Mitschreiben geht jetzt auch ohne Internet."); setTimeout(zeichne, 2500); }, function (e) { sag("Das hat nicht geklappt: " + (e && e.message || "")); }); }
  function zeichne() { if (c.seite() === "lernen") { c.zeichne(true); } }
  function sag(t) { R.status = t; c.setzeLive("m-status", t); }
  function rest(k) { return k.st.filter(function (s) { return !s.fertig; }).length; }
  function text(k) { return HWM.absaetze(k.st.filter(function (s) { return s.text; })); }
  function lade() { HWM.alle().then(function (l) { R.offen = l.filter(function (k) { return !R.k || k.id !== R.k.id; }); if (R.offen.length) { zeichne(); } }, function () {}); }
  if (typeof indexedDB !== "undefined") { lade(); }

  function worte() { var p = c.Z().profil || {}; return HWM.fachwoerter(p.studiengang || "", H.texte(), 500); }
  /* Ein Stueck nach dem anderen abtippen. Laeuft schon waehrend der Vorlesung mit. */
  function tippe() {
    var k = R.k; if (R.tippt || !k) { return; } var i = -1; k.st.some(function (s, n) { if (!s.fertig) { i = n; return true; } return false; });
    if (i < 0) { if (!R.A && k.st.length) { abschluss(); } return; }
    R.tippt = true; var s = k.st[i];
    function weiter() { R.tippt = false; if (R.k === k) { c.setzeLive("m-text", text(k).slice(-1200) || "…"); setTimeout(tippe, 20); } }
    (s.laut === false ? Promise.resolve("") : HWM.hole(k.id, i).then(function (b) {
      if (!b) { return ""; } sag("Tippt Teil " + (i + 1) + " von " + k.st.length + " ab …");
      return k.weg !== "netz" || !zugang() ? HWM.ton(b).then(function (f) { return HWM.still(f) ? "" : HWM.imHandy(f, sag); }) : HWM.schicke(b, "teil." + HWM.endung(b.type), R.worte || (R.worte = worte()), sag, function () { return R.k === k && k.weg === "netz"; }, zugang());
    })).then(function (t) { s.text = t; s.fertig = 1; if (t && k.weg !== "netz") { try { localStorage.setItem("tmtest.ohr.da", "1"); } catch (e) {} } return HWM.kopf(k).then(function () { return HWM.tonWeg(k.id, i); }); }).then(weiter, function (e) {
      R.tippt = false; if (R.k !== k) { return; } var m = e && e.message || ""; if (m === "angehalten") { setTimeout(tippe, 20); return; }
      if ((m === "kein Netz" || /fetch|network|load failed|erreichbar/i.test(m)) && R.A) { sag("Kein Netz. Ich nehme weiter auf und tippe später ab."); setTimeout(tippe, 15000); return; }
      /* Der Speicher fuer das Sprachmodell bremst manchmal (Fehler 429, 23.12.2026 erlebt): von selbst noch zweimal versuchen, dann in einfachen Worten melden */
      if (/\b(429|503)\b|too many requests/i.test(m)) { R.brems = (R.brems || 0) + 1; if (R.brems <= 2) { sag("Das Sprachmodell lädt gerade langsam. Ich versuche es gleich noch einmal."); setTimeout(tippe, 20000 * R.brems); return; } R.brems = 0; R.fehler = "Das Sprachmodell lässt sich gerade nicht laden, der Speicher dafür ist überlastet. Versuch es in ein paar Minuten noch einmal. Deine Aufnahme ist sicher gespeichert."; zeichne(); return; }
      R.fehler = m === "besetzt" ? "Der Dienst ist gerade überlastet. Deine Aufnahme ist sicher gespeichert." : m === "kein Netz" ? "Kein Internet. Deine Aufnahme ist sicher gespeichert." : "Das Abtippen hakt: " + m + ". Deine Aufnahme ist sicher gespeichert."; zeichne();
    });
  }
  function abschluss() {
    var k = R.k, t = text(k); R.k = null; R.status = R.fehler = ""; HWM.aus(); if (!t) { HWM.weg(k); H.melde("In der Aufnahme habe ich keine Sprache gehört.", true); H.zeig(""); return; }
    H.aufnehmen(k.name, t, "Automatisch abgetippt. Prüf Namen und Zahlen.").then(function () { return HWM.weg(k); }).then(null, function () { lade(); });
  }
  function neu(name) { return { id: Date.now(), name: name, weg: weg(), st: [] }; }
  function start() {
    if (!HWM.kann()) { H.melde("Dieser Browser kann nicht aufnehmen. Nimm mit der App „Sprachmemos“ auf und wähl die Datei hier aus.", true); return; }
    var k = neu("Vorlesung " + new Date().toLocaleDateString("de-DE")); R.worte = ""; R.fehler = "";
    HWM.aufnahme({
      pegel: function (p, s) { R.sek = s; var b = document.getElementById("m-pegel"); if (b) { b.style.width = Math.round(p * 100) + "%"; } c.setzeLive("m-zeit", HWM.zeit(s)); },
      stueck: function (b, ab, d, laut) { var i = k.st.length; k.st.push({ ab: ab, d: d, laut: laut }); HWM.lege(k.id, i, b).then(function () { return HWM.kopf(k); }).then(tippe, function () { R.fehler = "Das Handy hat keinen Platz mehr für die Aufnahme."; if (R.A) { R.A.stopp(""); } zeichne(); }); },
      ende: function (grund) { R.A = null; R.fehler = grund; zeichne(); setTimeout(tippe, 300); }
    }).then(function (a) { R.k = k; R.A = a; H.zeig("mitschrift"); }, function (e) { H.melde(e && e.name === "NotAllowedError" ? "Das Mikrofon ist gesperrt. Erlaub es, wenn das Handy fragt." : "Das Mikrofon ging nicht an.", true); });
  }
  function datei(f) {
    if (f.size > 250e6) { H.melde("Die Datei ist größer als 250 MB.", true); return; } H.melde("Liest die Aufnahme …");
    HWM.zerlege(f, function (t) { H.melde(t); }).then(function (l) { var k = neu(f.name.replace(/\.[^.]+$/, "")), i = 0; R.worte = ""; return (function leg() { if (i >= l.length) { return HWM.kopf(k).then(function () { R.k = k; R.fehler = ""; H.melde(""); H.zeig("mitschrift"); tippe(); }); } var x = l[i]; k.st.push({ ab: x.ab, d: x.d, laut: x.still ? false : undefined }); return HWM.lege(k.id, i++, x.blob).then(leg); })(); }).then(null, function (e) { H.melde(e && e.message || "Die Aufnahme ließ sich nicht lesen.", true); });
  }
  function wechsel(w) { try { localStorage.setItem("tmtest.ohr", w); } catch (e) {} if (R.k) { R.k.weg = w; HWM.kopf(R.k); } R.fehler = ""; zeichne(); tippe(); }
  function wegWahl() { var w = R.k ? R.k.weg : weg(); if (!zugang()) { return el("p", { "class": "leise klein-text", id: "m-weg", text: "Der Ton bleibt auf diesem Gerät. Beim ersten Mal lade ich dafür 80 MB, am besten im WLAN." }); }
    return el("details", { "class": "fertig-liste", id: "m-weg" }, [el("summary", { text: "Abtippen: " + (w === "netz" ? "über Groq" : "nur im Handy") }), el("p", { "class": "leise klein-text", text: "Über deinen Groq-Zugang ist es genauer, der Ton geht dafür in kurzen Stücken dorthin. Nur im Handy bleibt alles hier." }), el("div", { "class": "zeile" }, [knopf("Über Groq", function () { wechsel("netz"); }, w === "netz" ? "haupt klein" : "klein"), knopf("Nur im Handy", function () { wechsel("handy"); }, w === "handy" ? "haupt klein" : "klein")])]); }

  function karte() {
    var w = el("input", { type: "file", id: "m-datei", accept: "audio/*,.m4a,.mp3,.wav,.aac", hidden: "hidden" }); w.addEventListener("change", function () { if (w.files[0]) { datei(w.files[0]); } w.value = ""; });
    if (R.k) { return el("button", { type: "button", "class": "lern-zeile", id: "m-laeuft", klick: function () { H.zeig("mitschrift"); } }, [el("span", { "class": "zeile-titel", text: R.A ? "Aufnahme läuft" : "Wird abgetippt" }), el("span", { "class": "zeile-unter", text: R.k.name })]); }
    return el("div", { "class": "karte", id: "m-karte" }, [el("h3", { text: "Vorlesung mitschreiben lassen" }), el("p", { "class": "leise klein-text", text: "Ich höre zu und tippe mit. Daraus werden Karten und eine Zusammenfassung." }),
      el("p", { "class": "leise klein-text", id: "m-tipp", text: "Lange Vorlesung? Nimm sie mit der App „Sprachmemos“ auf, die läuft auch bei gesperrtem Handy. Danach tippst du hier auf „Aufnahme wählen“." }), w, el("p", { "class": "klein-text", id: "m-status", role: "status" }), R.frage ? el("div", { "class": "hinweis", id: "m-frage" }, [el("p", { text: "Eine Vorlesung darfst du nur aufnehmen, wenn die Lehrperson einverstanden ist. Dein eigenes Diktat geht immer." }),
        el("div", { "class": "zeile" }, [knopf("Ich darf aufnehmen", function () { R.frage = false; try { localStorage.setItem("tmtest.ohr.frage", "1"); } catch (e) {} start(); }, "haupt klein"), knopf("Abbrechen", function () { R.frage = false; zeichne(); }, "klein")]),
        el("a", { "class": "app-link", id: "m-vorlage", href: "mailto:?subject=" + encodeURIComponent("Darf ich Ihre Vorlesung aufnehmen?") + "&body=" + encodeURIComponent("Guten Tag,\n\nich besuche Ihre Veranstaltung und lerne mit einer App, die aus einer Tonaufnahme eine Mitschrift macht. Die Aufnahme bleibt auf meinem Handy. Sie ist nur für mich zum Lernen, ich gebe sie nicht weiter.\n\nDarf ich Ihre Vorlesung dafür aufnehmen?\n\nVielen Dank und freundliche Grüße"), text: "Vorlage: Lehrperson per Mail fragen" })]) : null,
      el("div", { "class": "zeile" }, [knopf("Aufnehmen", function () { var ok = false; try { ok = localStorage.getItem("tmtest.ohr.frage") === "1"; } catch (e) {} if (ok) { start(); } else { R.frage = true; zeichne(); } }, "haupt klein"), knopf("Aufnahme wählen", function () { w.click(); }, "klein"), bereit() || weg() === "netz" ? null : knopf("Jetzt vorbereiten", vorladen, "leicht")]), bereit() && !zugang() ? null : wegWahl()].concat(R.offen.map(function (k) { return el("div", { "class": "zeile" }, [el("span", { "class": "klein-text wachse", text: "Noch nicht fertig: " + k.name }), knopf("Weiter abtippen", function () { R.offen = R.offen.filter(function (x) { return x !== k; }); R.k = k; R.fehler = ""; H.zeig("mitschrift"); tippe(); }, "klein"), knopf(R.nochmal === k.id ? "Wirklich weg?" : "Löschen", function () { if (R.nochmal !== k.id) { R.nochmal = k.id; zeichne(); return; } R.offen = R.offen.filter(function (x) { return x !== k; }); HWM.weg(k); zeichne(); }, "leicht")]); })));
  }
  function zeige() {
    var k = R.k; if (!k) { return null; } var out = [el("h2", { text: R.A ? "Ich höre zu" : "Ich tippe ab" })];
    out.push(el("div", { "class": "karte" }, [c.feld("m-name", "Name", "", { wert: k.name, merke: function (t) { k.name = t || k.name; } }), R.A ? el("p", { "class": "mit-zeit", id: "m-zeit", text: HWM.zeit(R.sek) }) : el("p", { "class": "klein-text", text: k.st.length - rest(k) + " von " + k.st.length + " Teilen fertig" }), R.A ? el("div", { "class": "mit-balken" }, [el("div", { id: "m-pegel" })]) : null, el("p", { "class": "leise klein-text", id: "m-status", role: "status", text: R.status || (R.A ? "Der erste Text kommt nach etwa einer Minute." : "Startet …") }),
      R.A ? knopf("Vorlesung ist vorbei", function () { R.A.stopp(""); }, "haupt breit") : null, R.A ? el("p", { "class": "leise klein-text", text: "Lass TARAMAX offen, der Bildschirm bleibt an. Frag kurz, ob du aufnehmen darfst." }) : null]));
    if (R.fehler) { out.push(el("div", { "class": "karte" }, [el("p", { "class": "warn-text", id: "m-fehler", text: R.fehler })].concat(R.A || !rest(k) ? [] : [el("div", { "class": "zeile" }, [knopf("Noch einmal", function () { R.fehler = ""; zeichne(); tippe(); }, "klein"), k.weg === "netz" ? knopf("Im Handy abtippen", function () { wechsel("handy"); }, "haupt klein") : null, knopf("Mit dem fertigen Teil weiter", function () { if (text(k)) { H.aufnehmen(k.name + " (Teil)", text(k), ""); } }, "klein"), knopf("Später", function () { R.offen.unshift(k); R.k = null; HWM.aus(); H.zeig(""); }, "leicht")])]))); }
    out.push(el("div", { "class": "blase", id: "m-text", text: text(k).slice(-1200) || "…" })); out.push(wegWahl()); return out;
  }
  return { karte: karte, zeige: zeige, laeuft: function () { return !!R.A; }, _R: R, _datei: datei };
}
