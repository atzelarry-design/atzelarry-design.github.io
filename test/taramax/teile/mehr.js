/* FLINK-BOT mehr.js: Tabellen, Vorlese-Text, Dateien (txt, md, csv, docx), Kürzungs-Hinweis. Rein, ohne Netz, ohne Browser prüfbar. Eigenbau. */
(function (w) {
  "use strict";
  var X = {};
  function zellen(l) {
    var s = String(l).trim().replace(/^\|/, ""), aus = [], z = "", i;
    if (/(^|[^\\])\|$/.test(s)) s = s.slice(0, -1);
    for (i = 0; i < s.length; i++) { if (s[i] === "\\" && s[i + 1] === "|") { z += "|"; i++; } else if (s[i] === "|") { aus.push(z.trim()); z = ""; } else z += s[i]; }
    aus.push(z.trim()); return aus;
  }
  /* Tabelle ab Zeile i? Kopf, dann Trennzeile |---|:--:|, dann Zeilen mit |. ende = erste Zeile danach. */
  X.tabelle = function (z, i) {
    if (!z[i] || z[i].indexOf("|") < 0 || z[i + 1] === undefined || z[i + 1].indexOf("-") < 0) return null;
    var kopf = zellen(z[i]), tr = zellen(z[i + 1]);
    if (tr.length !== kopf.length || !tr.every(function (c) { return /^:?-+:?$/.test(c); }) || (kopf.length < 2 && z[i + 1].indexOf("|") < 0)) return null;
    var ausr = tr.map(function (c) { return /^:-*:$/.test(c) ? "center" : /:$/.test(c) ? "right" : "left"; }), zl = [], k = i + 2;
    while (k < z.length && z[k].trim() && z[k].indexOf("|") >= 0) { var r = zellen(z[k]).slice(0, kopf.length); while (r.length < kopf.length) r.push(""); zl.push(r); k++; }
    return { kopf: kopf, ausr: ausr, zeilen: zl, ende: k };
  };
  X.linie = function (l) { return /^\s*(-\s*){3,}$|^\s*(\*\s*){3,}$|^\s*(_\s*){3,}$/.test(l); };
  X.zitat = function (l) { var m = String(l).match(/^\s*>\s?(.*)$/); return m ? m[1] : null; };
  /* Text zerlegt in Blöcke, gemeinsam für Vorlesen und Dateien */
  X.bloecke = function (t) {
    var z = String(t || "").replace(/\r/g, "").split("\n"), b = [], i = 0, m, code = null;
    while (i < z.length) {
      var l = z[i];
      if (/^\s*```/.test(l)) { if (code) { b.push({ a: "code", t: code.join("\n") }); code = null; } else code = []; i++; continue; }
      if (code) { code.push(l); i++; continue; }
      var tab = X.tabelle(z, i);
      if (tab) { b.push({ a: "tabelle", kopf: tab.kopf, zeilen: tab.zeilen }); i = tab.ende; continue; }
      if (X.linie(l)) b.push({ a: "linie" });
      else if ((m = l.match(/^(#{1,6})\s+(.*)/))) b.push({ a: "titel", n: m[1].length, t: m[2] });
      else if ((m = l.match(/^\s*[-*]\s+(.*)/))) b.push({ a: "punkt", t: m[1] });
      else if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)/))) b.push({ a: "nummer", n: m[1], t: m[2] });
      else if ((m = X.zitat(l)) !== null) b.push({ a: "zitat", t: m });
      else if (l.trim()) b.push({ a: "absatz", t: l.trim() });
      i++;
    }
    if (code) b.push({ a: "code", t: code.join("\n") });
    return b;
  };
  X.glatt = function (s) {
    return String(s || "").replace(/!?\[([^\]]*)\]\((?:[^)]*)\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1$2").replace(/`([^`]*)`/g, "$1");
  };
  /* Vorlesen: Stücke mit höchstens max Zeichen, Satz für Satz (lange Texte brechen auf dem iPhone sonst ab) */
  X.sprechText = function (t, max) {
    max = max || 220;
    var s = X.bloecke(t).map(function (b) {
      if (b.a === "code") return "Hier steht ein Stück Code.";
      if (b.a === "linie") return "";
      if (b.a === "tabelle") return "Tabelle. " + b.zeilen.map(function (r) { return r.map(function (c, i) { return b.kopf[i] + ": " + c; }).join(", ") + "."; }).join(" ");
      var x = (b.a === "nummer" ? b.n + ". " : "") + b.t; return /[.!?:…]$/.test(x.trim()) ? x : x + ".";
    }).filter(Boolean).map(function (x) {
      return X.glatt(x).replace(/https?:\/\/(?:www\.)?([^\s\/)]+)\S*/g, "Link zu $1").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
    }).filter(function (x) { return /[\p{L}\p{N}]/u.test(x); });
    var aus = [];
    s.forEach(function (x) {
      x.replace(/([.!?…])\s+/g, "$1\u0001").split("\u0001").forEach(function (satz) {
        satz = satz.trim();
        while (satz.length > max) { var p = satz.lastIndexOf(" ", max); if (p < max / 3) p = max; aus.push(satz.slice(0, p).trim()); satz = satz.slice(p).trim(); }
        if (!satz) return;
        var l = aus.length - 1;
        if (l >= 0 && aus[l].length + satz.length + 1 <= max) aus[l] += " " + satz; else aus.push(satz);
      });
    });
    return aus;
  };
  X.csv = function (t) {
    var tab = X.bloecke(t).filter(function (b) { return b.a === "tabelle"; })[0]; if (!tab) return "";
    var f = function (c) { c = X.glatt(c); if (/^[=+@\t]|^-(?![\d.,]+\s*[%€]?$)/.test(c)) c = "'" + c; return /[";\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; };
    return "\uFEFF" + [tab.kopf].concat(tab.zeilen).map(function (r) { return r.map(f).join(";"); }).join("\r\n") + "\r\n";
  };
  X.dateiName = function (t, endung) {
    var b = X.bloecke(t)[0] || {}, n = X.glatt(b.t || (b.kopf || []).join(" ")).replace(/[^\p{L}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40).trim();
    return (n || "Text") + "." + endung;
  };
  /* ZIP ohne Packen, damit Word-Dateien ohne fremde Bibliothek entstehen */
  var CRC = null;
  function crc(b) { var i, k, c; if (!CRC) { CRC = []; for (i = 0; i < 256; i++) { c = i; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[i] = c >>> 0; } } c = 0xFFFFFFFF; for (i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  X.zip = function (dateien) {
    var enc = new TextEncoder(), teile = [], mitte = [], pos = 0;
    var kopf = function (sig, felder) { var a = [], p = function (n, l) { for (var i = 0; i < l; i++) a.push((n / Math.pow(256, i)) & 255); }; p(sig, 4); felder.forEach(function (f) { p(f[0], f[1]); }); return a; };
    dateien.forEach(function (d) {
      var n = enc.encode(d.name), b = enc.encode(d.text), c = crc(b), g = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
      var k = kopf(0x04034b50, g); teile.push(k, n, b);
      mitte.push(kopf(0x02014b50, [[20, 2]].concat(g, [[0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]])), n); pos += k.length + n.length + b.length;
    });
    var ml = mitte.reduce(function (s, x) { return s + x.length; }, 0);
    var alle = teile.concat(mitte, [kopf(0x06054b50, [[0, 2], [0, 2], [dateien.length, 2], [dateien.length, 2], [ml, 4], [pos, 4], [0, 2]])]);
    var aus = new Uint8Array(alle.reduce(function (s, x) { return s + x.length; }, 0)), o = 0;
    alle.forEach(function (x) { aus.set(x, o); o += x.length; }); return aus;
  };
  function xml(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function lauf(t, o) { o = o || {}; return "<w:r><w:rPr>" + (o.code ? '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/>' : "") + (o.b ? "<w:b/>" : "") + (o.i ? "<w:i/>" : "") + (o.gr ? '<w:sz w:val="' + o.gr + '"/>' : "") + '</w:rPr><w:t xml:space="preserve">' + xml(t) + "</w:t></w:r>"; }
  function laeufe(t, o) { return String(t).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(function (s) { var f = /^\*\*[^*]+\*\*$/.test(s); return lauf(X.glatt(s), Object.assign({}, o, f ? { b: true } : {})); }).join(""); }
  function absatz(inh, ppr) { return "<w:p><w:pPr>" + (ppr || "") + "</w:pPr>" + inh + "</w:p>"; }
  X.docx = function (t) {
    var rand = ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) { return "<w:" + s + ' w:val="single" w:sz="4" w:space="0" w:color="999999"/>'; }).join("");
    var k = X.bloecke(t).map(function (b) {
      if (b.a === "titel") return absatz(laeufe(b.t, { b: true, gr: [36, 30, 26, 24, 24, 24][b.n - 1] }), '<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="' + (b.n - 1) + '"/>');
      if (b.a === "punkt" || b.a === "nummer") return absatz(laeufe((b.a === "punkt" ? "• " : b.n + ". ") + b.t), '<w:spacing w:after="60"/><w:ind w:left="425" w:hanging="283"/>');
      if (b.a === "zitat") return absatz(laeufe(b.t, { i: true }), '<w:spacing w:after="80"/><w:ind w:left="567"/>');
      if (b.a === "linie") return absatz("", '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>');
      if (b.a === "code") return b.t.split("\n").map(function (z) { return absatz(lauf(z, { code: true, gr: 20 }), '<w:spacing w:after="0"/>'); }).join("") + absatz("");
      if (b.a === "tabelle") return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + rand + "</w:tblBorders></w:tblPr><w:tblGrid>" + b.kopf.map(function () { return '<w:gridCol w:w="' + Math.floor(9000 / b.kopf.length) + '"/>'; }).join("") + "</w:tblGrid>" + [b.kopf].concat(b.zeilen).map(function (r, i) { return "<w:tr>" + r.map(function (c) { return "<w:tc><w:tcPr/>" + absatz(laeufe(c, i ? {} : { b: true })) + "</w:tc>"; }).join("") + "</w:tr>"; }).join("") + "</w:tbl>" + absatz("");
      return absatz(laeufe(b.t), '<w:spacing w:after="140"/>');
    }).join("");
    var K = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return X.zip([
      { name: "[Content_Types].xml", text: K + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
      { name: "_rels/.rels", text: K + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: "word/document.xml", text: K + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + k + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>' }
    ]);
  };
  X.datei = function (t, art) {
    if (art === "docx") return { name: X.dateiName(t, "docx"), typ: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", inhalt: X.docx(t) };
    if (art === "pptx") return { name: X.dateiName(t, "pptx"), typ: "application/vnd.openxmlformats-officedocument.presentationml.presentation", inhalt: (typeof require !== "undefined" && typeof module !== "undefined" ? require("./koennen.js") : w.FBKoennen).pptx(t, X.zip).inhalt };
    if (art === "csv") return { name: X.dateiName(t, "csv"), typ: "text/csv", inhalt: X.csv(t) };
    if (art === "md") return { name: X.dateiName(t, "md"), typ: "text/markdown", inhalt: String(t) };
    return { name: X.dateiName(t, "txt"), typ: "text/plain", inhalt: X.glatt(String(t).replace(/^#{1,6}\s+/gm, "")) };
  };
  /* ---------- Dauerlauf ---------- */
  /* Ist der Fehler vorübergehend (Netz, Limit, Überlast, Zeit)? Dann zählt er nie als Fehlversuch. */
  X.voruebergehend = function (t, online) { return online === false || /fetch|network|netz|load failed|verbindung|abort|abgebrochen|zeit|timeout|limit|quota|\b(408|409|425|429|5\d\d)\b|überlast|overload|unavailable|exhausted/i.test(String(t || "")); };
  /* Wartezeit nach n Fehlern in Folge: 1, 2, 5, 10, dann immer 15 Minuten */
  /* K31 Vorverdauer: gleicher Inhalt, weniger Tokens. Entfernt nur Leerraum, Trennlinien und Kopf-/Fußzeilen, die sich ab dem dritten Mal wiederholen. Code bleibt unberührt. */
  X.vorverdauen = function (t) {
    t = String(t || ""); if (t.length < 1500 || /```|^\s*(def |function |class |import |#include|<\/?[a-z]+[ >])/m.test(t)) return { text: t, gespart: 0 };
    var da = {}, neu = t.replace(/\r/g, "").split("\n").map(function (z) { return z.replace(/[ \t\u00a0]+/g, " ").trim(); }).filter(function (z) {
      if (/^[-_=*.· ]{4,}$/.test(z)) return false; var k = z.replace(/\d+/g, "#"); if (z.length < 4 || /\|/.test(z) || !/\p{L}{3}/u.test(z)) return true; da[k] = (da[k] || 0) + 1; return da[k] < 3 || !/seite|page|©|copyright|vertraulich|www\.|https?:/i.test(z);
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    return { text: neu, gespart: t.length - neu.length };
  };
  /* Interne Sätze der Zusammenführung („Vorschlag A“) gehören nicht in die fertige Antwort */
  X.ohneIntern = function (t, frage) {
    t = String(t || ""); if (/vorschlag|vorschläge/i.test(String(frage || "")) || !/Vorschl(ag|äge[n]?) [A-F]\b/.test(t) || /```/.test(t)) return t;
    var neu = t.replace(/ ?\([^()]*Vorschl(?:ag|äge[n]?) [A-F]\b[^()]*\)/g, "").split("\n").map(function (z) { return /Vorschl(ag|äge[n]?) [A-F]\b/.test(z) ? z.replace(/([.!?])\s+/g, "$1\u0001").split("\u0001").filter(function (s) { return !/Vorschl(ag|äge[n]?) [A-F]\b/.test(s); }).join(" ") : z; }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    return neu.length > t.length * 0.3 ? neu : t;
  };
  /* Steht das Gelernte in der Antwort? Vergleicht die Wörter der Korrektur, die nicht schon in der Frage stehen. */
  X.sitzt = function (frage, korrektur, antwort) {
    var w = function (t) { return (String(t || "").toLowerCase().match(/[\p{L}\d]+/gu) || []); }, leer = " nein falsch stimmt richtig nicht das ist sind war der die den dem ein eine einen mein meine dein deine ich du es er sie und oder doch sondern heißt heisst hat habe zu im in am an von auf mit für aber auch so ja quatsch ", f = w(frage), k = w(korrektur).filter(function (x, i, a) { return leer.indexOf(" " + x + " ") < 0 && f.indexOf(x) < 0 && a.indexOf(x) === i; }), a = " " + w(antwort).join(" ") + " ";
    if (!k.length) return true; return k.filter(function (x) { return a.indexOf(x.length > 5 ? x.slice(0, -1) : " " + x + " ") >= 0; }).length >= k.length / 2;
  };
  X.grund = function (t) { t = String(t || ""); return /quota|limit|exceeded|exhausted|\b429\b/i.test(t) ? "Das Gratis-Limit ist gerade erreicht" : /overload|unavailable|\b503\b/i.test(t) ? "Das Gratis-Gehirn ist überlastet" : /failed to fetch|load failed|network/i.test(t) ? "Das Netz war kurz weg" : t.slice(0, 80); };
  X.wartezeit = function (n) { return [0, 1, 2, 5, 10, 15][Math.min(5, Math.max(0, n | 0))] * 60000; };
  /* Leises Rauschen als WAV, damit das iPhone die App als Tonwiedergabe wach hält. Ende und Anfang gehen weich ineinander über. */
  X.rauschen = function (sek, rate) {
    rate = rate || 8000; var n = Math.floor(sek * rate), u = Math.floor(rate / 2), b = new Uint8Array(44 + n * 2), d = new DataView(b.buffer), i, h = 20261221, roh = new Float32Array(n + u), y = 0;
    var tx = function (o, t) { for (var k = 0; k < t.length; k++) b[o + k] = t.charCodeAt(k); };
    for (i = 0; i < n + u; i++) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; y = y * 0.96 + (h / 4294967296 - 0.5) * 0.28; roh[i] = y; }
    tx(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); tx(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); tx(36, "data"); d.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) { var v = i < u ? roh[i] * i / u + roh[n + i] * (1 - i / u) : roh[i]; d.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, v * 0.05)) * 32767), true); }
    return b;
  };
  /* Wie viele alte Nachrichten gehen nur gekürzt mit? */
  X.gekuerzt = function (msgs, voll, umriss) { var m = msgs || [], g = m.length - (voll || 8); return m.filter(function (x, i) { return i < g && (String(x.t || "").length > (umriss || 200) || x.web); }).length; };
  if (typeof module !== "undefined" && module.exports) module.exports = X; else w.FBMehr = X;
})(typeof window !== "undefined" ? window : this);
