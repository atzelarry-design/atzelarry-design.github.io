/* FLINK-BOT PRÜF 1.0 – die Wahrheits-Schicht (Erfindung vom 21.12.2026).
   Grundsatz: Nichts gilt, weil eine KI es sagt. Es gilt, wenn ein Prüfer es nachrechnet.
   Eine kleine Prüfsprache, die jede KI schreiben kann. Dieselbe Sprache prüft
   (1) Ergebnisse von Aufträgen (Kopfzeile „Abnahme:“), (2) Behauptungen der KIs (Block „BELEG“ im Funk),
   (3) den Plan und das KI-Portal (tests/pruef.tests.js) und (4) den Funk-Handschlag (wer kann wirklich lesen und schreiben).
   Reine Logik ohne Netz und ohne KI: Dateien kommen über eine mitgegebene Lesefunktion. Kein eval, keine Suchmuster aus fremdem Text.
   Browser und Apps Script: FBPruef. Node: module.exports.

   Prüfzeilen (mehrere mit ; oder Zeilenumbruch trennen):
     zeilen>=3 · zeichen<=600 · wörter<=120          Größe des Textes (auch =, <, >)
     zeilen mit "Lösung" >= 3                         so viele Zeilen enthalten das Wort
     hat "x" · ohne "x" · genau "x"                   Text enthält x (Groß/Klein egal) · enthält x nicht · enthält x buchstabengenau
     zahlen aus quelle · links aus quelle             keine Zahl (ab 2 Ziffern) und kein Link, die nicht im Material stehen
     json                                             Text ist gültiges JSON
     repo <pfad> hat "x" · ohne "x" · genau "x" · da · sha <hex>     Datei im Repo (Hauptzweig, bis zu 5 Minuten alt)
     repo <pfad> feld a.b = wert                      JSON-Datei: Feld a.b hat genau diesen Wert
     live <pfad> hat "x" · …                          dieselbe Datei auf der veröffentlichten Seite
     funk hat "x" · funk ohne "x"                     Einträge im Funk (BELEG-Blöcke selbst zählen nicht mit)
     test <name>                                      Testdatei läuft grün (nur im Labor) */
(function (root, fabrik) {
  var P = fabrik();
  if (typeof module === "object" && module.exports) module.exports = P; else root.FBPruef = P;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var P = { version: "1.0", MAX: 12, PFAD: /^[A-Za-z0-9_][A-Za-z0-9_.\/-]{0,119}$/ };
  function norm(s) { return String(s === null || s === undefined ? "" : s).replace(/[„“”«»]/g, '"').replace(/\r/g, ""); }
  function zeilen(t) { return norm(t).split("\n").filter(function (z) { return z.trim(); }); }
  function woerter(t) { var m = norm(t).match(/\S+/g); return m ? m.length : 0; }
  function vergleich(a, op, b) { return op === ">=" ? a >= b : op === "<=" ? a <= b : op === ">" ? a > b : op === "<" ? a < b : a === b; }
  P.hash = function (t) { t = String(t); var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); };

  /* Prüfzeilen trennen: an ; und am Zeilenende, aber nicht innerhalb von "…" */
  P.teile = function (s) {
    var raus = [], akt = "", q = false; s = norm(s);
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === "\n") { raus.push(akt); akt = ""; q = false; continue; }
      if (c === '"') q = !q;
      if (c === ";" && !q) { raus.push(akt); akt = ""; } else akt += c;
    }
    raus.push(akt);
    return raus.map(function (x) { return x.trim(); }).filter(function (x) { return x; });
  };

  /* Erfindungs-Bremse: Zahlen und Links im Ergebnis müssen aus dem Material stammen. */
  function zahlTeile(t) { return norm(t).match(/\d+(?:[.,:]\d+)*/g) || []; }
  P.zahlenFremd = function (text, quelle) {
    var q = {}, fremd = [];
    zahlTeile(quelle).forEach(function (z) { q[z.replace(/\D/g, "")] = 1; z.split(/[.,:]/).forEach(function (x) { q[x] = 1; q[String(+x)] = 1; }); });
    norm(text).split("\n").forEach(function (zeile) {
      zeile = zeile.replace(/^\s*(?:(?:FAKT|Frage|Punkt|Schritt|Nr|Aufgabe|Antwort|Lösung)\s*)?\d{1,2}\s*[.:)]\s+/i, " "); /* Aufzählungen zählen nicht */
      zahlTeile(zeile).forEach(function (z) {
        var d = z.replace(/\D/g, ""); if (d.length < 2 || q[d]) return;
        var t = z.split(/[.,:]/);
        if (t.length > 1 && t.every(function (x) { return q[x] || q[String(+x)]; })) return;
        if (fremd.indexOf(z) < 0) fremd.push(z);
      });
    });
    return fremd;
  };
  P.linksFremd = function (text, quelle) {
    var q = norm(quelle), fremd = [];
    (norm(text).match(/https?:\/\/[^\s<>"')\]]+/g) || []).forEach(function (u) { u = u.replace(/[.,;:!?]+$/, ""); if (q.indexOf(u) < 0 && fremd.indexOf(u) < 0) fremd.push(u); });
    return fremd;
  };

  function enthaelt(inhalt, art, nadel) {
    if (!nadel) return { ok: false, grund: "leere Suche" };
    inhalt = norm(inhalt); art = art.toLowerCase();
    var drin = art === "genau" ? inhalt.indexOf(nadel) >= 0 : inhalt.toLowerCase().indexOf(nadel.toLowerCase()) >= 0;
    return art === "ohne" ? { ok: !drin, grund: drin ? "kommt vor" : "" } : { ok: drin, grund: drin ? "" : "nicht gefunden" };
  }

  /* Eine Prüfzeile auswerten. Ergebnis ok: true (stimmt), false (stimmt nicht), null (hier nicht prüfbar – nie stillschweigend wahr). */
  P.eins = function (ausdruck, k) {
    k = k || {}; var a = norm(ausdruck).trim(), m, e;
    var r = function (ok, grund) { return { was: a.slice(0, 160), ok: ok, grund: grund || "" }; };
    var hatText = k.text !== undefined && k.text !== null, text = norm(k.text), ohneText = function () { return r(null, "hier kein Text zu prüfen"); };
    if ((m = a.match(/^(zeilen|zeichen|w(?:ö|oe)rter)\s*(>=|<=|=|>|<)\s*(\d{1,7})$/i))) {
      if (!hatText) return ohneText();
      var ist = /^zeilen/i.test(m[1]) ? zeilen(text).length : /^zeichen/i.test(m[1]) ? text.trim().length : woerter(text);
      return r(vergleich(ist, m[2], +m[3]), "ist " + ist);
    }
    if ((m = a.match(/^zeilen\s+mit\s+"([^"]*)"\s*(>=|<=|=|>|<)\s*(\d{1,7})$/i))) {
      if (!hatText) return ohneText(); if (!m[1]) return r(false, "leere Suche");
      var n = zeilen(text).filter(function (z) { return z.toLowerCase().indexOf(m[1].toLowerCase()) >= 0; }).length;
      return r(vergleich(n, m[2], +m[3]), "ist " + n);
    }
    if ((m = a.match(/^(hat|ohne|genau)\s+"([^"]*)"$/i))) { if (!hatText) return ohneText(); e = enthaelt(text, m[1], m[2]); return r(e.ok, e.grund); }
    if ((m = a.match(/^(zahlen|links)\s+aus\s+quelle$/i))) {
      if (!hatText || k.quelle === undefined || k.quelle === null) return r(null, "hier kein Material zum Vergleich");
      var fremd = /^zahlen/i.test(m[1]) ? P.zahlenFremd(text, k.quelle) : P.linksFremd(text, k.quelle);
      return r(!fremd.length, fremd.length ? "nicht im Material: " + fremd.slice(0, 3).join(", ") : "");
    }
    if (/^json$/i.test(a)) { if (!hatText) return ohneText(); try { JSON.parse(text); return r(true); } catch (x) { return r(false, "kein gültiges JSON"); } }
    if ((m = a.match(/^(repo|live)\s+(\S+)\s+feld\s+([A-Za-z0-9_.-]{1,80})\s*=\s*(.+)$/i))) {
      if (!P.PFAD.test(m[2]) || m[2].indexOf("..") >= 0) return r(false, "Pfad nicht erlaubt");
      if (typeof k.lies !== "function") return r(null, "hier nicht prüfbar");
      var roh = k.lies(m[1].toLowerCase(), m[2]);
      if (roh === undefined) return r(null, "gerade nicht abrufbar"); if (roh === null) return r(false, "Datei fehlt");
      var wert; try { wert = JSON.parse(roh); } catch (x) { return r(false, "kein gültiges JSON"); }
      m[3].split(".").forEach(function (teil) { wert = (wert !== null && typeof wert === "object" && Object.prototype.hasOwnProperty.call(wert, teil)) ? wert[teil] : undefined; });
      if (wert === undefined || (wert !== null && typeof wert === "object")) return r(false, "Feld fehlt");
      return r(String(wert) === m[4].trim(), "ist " + String(wert).slice(0, 40));
    }
    if ((m = a.match(/^(repo|live)\s+(\S+)\s+(?:(hat|ohne|genau)\s+"([^"]*)"|(da)|sha\s+([0-9a-fA-F]{7,64}))$/i))) {
      var ort = m[1].toLowerCase(), pfad = m[2];
      if (!P.PFAD.test(pfad) || pfad.indexOf("..") >= 0) return r(false, "Pfad nicht erlaubt");
      if (typeof k.lies !== "function") return r(null, "hier nicht prüfbar");
      var inhalt = k.lies(ort, pfad);
      if (inhalt === undefined) return r(null, "gerade nicht abrufbar");
      if (m[5]) return r(inhalt !== null, inhalt !== null ? "" : "Datei fehlt");
      if (inhalt === null) return r(false, "Datei fehlt");
      if (m[6]) { if (typeof k.sha !== "function") return r(null, "hier nicht prüfbar"); var h = String(k.sha(inhalt)).toLowerCase(); return r(h.indexOf(m[6].toLowerCase()) === 0, "ist " + h.slice(0, 12)); }
      e = enthaelt(inhalt, m[3], m[4]); return r(e.ok, e.grund);
    }
    if ((m = a.match(/^funk\s+(hat|ohne|genau)\s+"([^"]*)"$/i))) {
      if (k.funk === undefined || k.funk === null) return r(null, "hier kein Funk");
      e = enthaelt(P.ohneBelege(k.funk), m[1], m[2]); return r(e.ok, e.grund);
    }
    if ((m = a.match(/^test\s+([A-Za-z0-9_.-]{1,40})$/i))) {
      if (typeof k.test !== "function") return r(null, "nur im Labor prüfbar");
      var tr = k.test(m[1]); return r(tr === true ? true : tr === false ? false : null, tr === false ? "Test rot" : tr === true ? "" : "Test unbekannt");
    }
    return r(null, "Prüfzeile nicht verstanden");
  };

  /* Mehrere Prüfzeilen: Etikett „✓ 3/3“, „✗ 2/3“ oder „? 2/3“ (etwas war nicht prüfbar) plus Gründe. */
  P.alle = function (ausdruecke, k) {
    var l = (Array.isArray(ausdruecke) ? ausdruecke.map(String) : P.teile(ausdruecke)).slice(0, P.MAX).map(function (a) { return P.eins(a, k); });
    var gut = l.filter(function (x) { return x.ok === true; }).length, offen = l.filter(function (x) { return x.ok === null; }).length, schlecht = l.length - gut - offen;
    var gruende = [];
    l.forEach(function (x, i) { if (x.ok !== true) gruende.push("[" + (i + 1) + "] " + x.was + " → " + (x.ok === null ? "nicht prüfbar" : "stimmt nicht") + (x.grund ? " (" + x.grund + ")" : "")); });
    return { ok: l.length > 0 && gut === l.length, n: l.length, gut: gut, offen: offen, schlecht: schlecht, liste: l, gruende: gruende,
      kurz: !l.length ? "– keine Prüfzeile" : (schlecht ? "✗ " : offen ? "? " : "✓ ") + gut + "/" + l.length + (schlecht && offen ? " (" + offen + " nicht prüfbar)" : "") };
  };

  /* ---------- BELEG-Blöcke im Funk ----------
     BELEG / Nr: B-… (freiwillig) / Von: <KI> / je Zeile eine Prüfzeile / === ENDE ===   Ein Block ohne ENDE zählt nicht. */
  P.belege = function (funk) {
    var raus = [], akt = null;
    norm(funk).split("\n").forEach(function (z) {
      if (/^\s*BELEG\s*$/.test(z)) { akt = { nr: "", von: "", zeilen: [] }; return; }
      if (!akt) return;
      if (/^\s*=+\s*ENDE\s*=*\s*$/i.test(z)) { raus.push(akt); akt = null; return; }
      var m = z.match(/^\s*(Nr|Von)\s*:\s*(.*)$/i);
      if (m && !akt.zeilen.length) { akt[m[1].toLowerCase()] = m[2].trim().slice(0, 40); return; }
      if (z.trim()) akt.zeilen.push(z.trim().slice(0, 300));
      if (akt.zeilen.length > 30) akt = null;
    });
    return raus.filter(function (b) { return b.zeilen.length; }).map(function (b) {
      if (!/^B-[A-Za-z0-9-]{2,40}$/.test(b.nr)) b.nr = "B-" + P.hash(b.zeilen.join("\n"));
      b.von = b.von.replace(/[^A-Za-zÄÖÜäöüß0-9 ._-]/g, "").slice(0, 30);
      return b;
    });
  };
  P.ohneBelege = function (funk) {
    var drin = false;
    return norm(funk).split("\n").filter(function (z) {
      if (/^\s*BELEG\s*$/.test(z)) { drin = true; return false; }
      if (drin) { if (/^\s*=+\s*ENDE\s*=*\s*$/i.test(z)) drin = false; return false; }
      return !/^\s*BELEG-PRÜFUNG /.test(z);
    }).join("\n");
  };

  /* ---------- Funk-Handschlag: Beweis, dass eine KI wirklich lesen UND schreiben kann ----------
     Die Werkbank stellt einen Code (4 Zeichen). Die KI antwortet mit „HANDSCHLAG <Name> <Code rückwärts>“.
     Das beweist Lesen (Code gesehen), Rechnen (umgedreht) und Schreiben (Zeile steht im Funk). Es beweist nicht, wer es war. */
  P.HAND_ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  P.handRueck = function (c) { return String(c || "").split("").reverse().join(""); };
  P.handCode = function (zufall) {
    var z = zufall || Math.random, c = "";
    for (var v = 0; v < 20; v++) {
      c = ""; for (var i = 0; i < 4; i++) c += P.HAND_ZEICHEN.charAt(Math.floor(z() * P.HAND_ZEICHEN.length) % P.HAND_ZEICHEN.length);
      if (c !== P.handRueck(c)) return c;
    }
    return "AB23";
  };
  P.handGefragt = function (funk) {
    var z = norm(funk).split("\n"), frage = -1, stell = -1;
    z.forEach(function (x, i) { if (/^\s*HANDSCHLAG\s*\?\s*$/.test(x)) frage = i; if (/^\s*HANDSCHLAG [A-Z0-9]{4} · /.test(x)) stell = i; });
    return frage > stell;
  };
  P.handFinden = function (funk, codes) {
    var raus = [], ziel = {}; (codes || []).forEach(function (c) { if (/^[A-Z0-9]{4}$/.test(String(c))) ziel[P.handRueck(c)] = String(c); });
    norm(funk).split("\n").forEach(function (z) {
      var m = z.match(/^\s*HANDSCHLAG\s+([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9-]{1,19})\s+([A-Z0-9]{4})\s*$/);
      if (m && ziel[m[2]] && !raus.some(function (x) { return x.name === m[1] && x.code === ziel[m[2]]; })) raus.push({ name: m[1], code: ziel[m[2]] });
    });
    return raus;
  };
  return P;
});
