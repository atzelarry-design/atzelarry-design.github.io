/* Dateien lesen im Gerät (K10): Word, Excel, PowerPoint ohne fremde Programme, PDF mit pdf.js (liegt im Projekt, wird erst bei Bedarf geladen). Nichts wird hochgeladen. */
(function (w) {
  "use strict";
  var D = { MAX: 60000 };
  D.zip = async function (buf, will) {
    var a = new Uint8Array(buf), v = new DataView(a.buffer, a.byteOffset, a.byteLength), i = a.length - 22, aus = {};
    while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error("Die Datei ist beschädigt oder kein Office-Dokument.");
    var n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true), dek = new TextDecoder(), summe = 0;
    for (var k = 0; k < n && k < 5000; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Error("Die Datei ist beschädigt.");
      var art = v.getUint16(p + 10, true), gr = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), kl = v.getUint16(p + 32, true), ort = v.getUint32(p + 42, true), name = dek.decode(a.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + kl;
      if (!will(name)) continue;
      var st = ort + 30 + v.getUint16(ort + 26, true) + v.getUint16(ort + 28, true), roh = a.slice(st, st + gr);
      if (art === 8) { var l = new Blob([roh]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), t = [], x; while (!(x = await l.read()).done) { summe += x.value.length; if (summe > 80e6) { l.cancel(); throw new Error("Die Datei ist ausgepackt zu groß."); } t.push(x.value); } roh = new Uint8Array(await new Blob(t).arrayBuffer()); }
      else if (art !== 0) throw new Error("Unbekannte Verpackung.");
      aus[name] = dek.decode(roh);
    }
    return aus;
  };
  D.klar = function (t) { return String(t).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, function (m, h, z) { try { return String.fromCodePoint(parseInt(z, h ? 16 : 10)); } catch (e) { return ""; } }).replace(/&amp;/g, "&"); };
  D.word = function (xml) {
    var absatz = function (p) { return D.klar(p.replace(/<w:(tab|br|cr)\b[^>]*\/>/g, function (m, a) { return a === "tab" ? "\t" : "\n"; }).replace(/<w:(delText|instrText)\b[\s\S]*?<\/w:\1>/g, "")); };
    xml = xml.replace(/<w:tr\b[\s\S]*?<\/w:tr>/g, function (z) { return "<w:p><w:t>" + (z.match(/<w:tc\b[\s\S]*?<\/w:tc>/g) || []).map(function (c) { return (c.match(/<w:p\b[\s\S]*?<\/w:p>/g) || []).map(absatz).join(" ").replace(/&/g, "&amp;").replace(/</g, "&lt;"); }).join(" | ") + "</w:t></w:p>"; });
    return (xml.match(/<w:p(?=[\s>])[^>]*(?<!\/)>[\s\S]*?<\/w:p>/g) || []).map(function (p) { var t = absatz(p), h = p.match(/<w:pStyle w:val="(?:Heading|berschrift|Überschrift)(\d)"/); return (h && t ? new Array(+h[1] + 1).join("#") + " " : /<w:numPr>/.test(p) && t ? "- " : "") + t; }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };
  D.spalte = function (r) { var n = 0, m = String(r).match(/^[A-Z]+/); if (!m) return -1; for (var i = 0; i < m[0].length; i++) n = n * 26 + m[0].charCodeAt(i) - 64; return n - 1; };
  D.excel = function (d) {
    var st = ((d["xl/sharedStrings.xml"] || "").match(/<si>[\s\S]*?<\/si>/g) || []).map(function (s) { return D.klar((s.replace(/<rPh[\s\S]*?<\/rPh>/g, "").match(/<t[^>]*>[\s\S]*?<\/t>/g) || []).join("")); });
    var namen = ((d["xl/workbook.xml"] || "").match(/<sheet [^>]*>/g) || []).map(function (s) { return D.klar((s.match(/name="([^"]*)"/) || [])[1] || ""); });
    return Object.keys(d).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort(function (a, b) { return a.match(/\d+/)[0] - b.match(/\d+/)[0]; }).map(function (k, i) {
      var z = (d[k].match(/<row\b[^>]*>[\s\S]*?<\/row>/g) || []).map(function (r) {
        var f = []; (r.match(/<c\b[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g) || []).forEach(function (c) { var o = D.spalte((c.match(/\br="([A-Z]+\d+)"/) || [])[1]), art = (c.match(/^<c\b[^>]*\bt="(\w+)"/) || [])[1], w = (c.match(/<v>([\s\S]*?)<\/v>/) || [])[1]; if (o < 0) o = f.length; if (o > 200) return; f[o] = art === "s" ? st[+w] : art === "inlineStr" ? D.klar((c.match(/<is>[\s\S]*<\/is>/) || [""])[0]) : art === "b" ? (w === "1" ? "WAHR" : "FALSCH") : D.klar(w || ""); });
        return Array.from(f, function (x) { return String(x === undefined ? "" : x).replace(/[|\n]/g, " "); }).join(" | ");
      }).filter(function (x) { return x.replace(/[| ]/g, ""); });
      return "## Blatt " + (namen[i] || i + 1) + "\n" + z.join("\n");
    }).join("\n\n");
  };
  D.folien = function (d) { return Object.keys(d).sort(function (a, b) { return a.match(/\d+/)[0] - b.match(/\d+/)[0]; }).map(function (k, i) { return "## Folie " + (i + 1) + "\n" + (d[k].match(/<a:p>[\s\S]*?<\/a:p>/g) || []).map(D.klar).filter(Boolean).join("\n"); }).join("\n\n"); };
  D.pdf = async function (buf) {
    var L = await import(new URL("lib/pdf-6.5.438.min.js", w.document.baseURI).href); L.GlobalWorkerOptions.workerSrc = new URL("lib/pdf-6.5.438.worker.min.js", w.document.baseURI).href;
    var auf = L.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }), doc;
    try { doc = await auf.promise; } catch (e) { throw new Error(/password/i.test(e.name + e.message) ? "Das PDF ist mit einem Passwort geschützt." : "Das PDF lässt sich nicht öffnen."); }
    try {
      var t = "", n = doc.numPages, i;
      for (i = 1; i <= n && t.length < D.MAX; i++) { var s = await (await doc.getPage(i)).getTextContent(), z = ""; s.items.forEach(function (x) { z += x.str + (x.hasEOL ? "\n" : ""); }); if (z.trim()) t += "[Seite " + i + "]\n" + z.trim() + "\n\n"; }
      if (t.trim()) return { text: t.trim(), seiten: n, gelesen: i - 1 };
      /* Scan ohne Text: erste Seite als Bild, das Gehirn liest es */
      var s1 = await doc.getPage(1), g = s1.getViewport({ scale: 1 }), vp = s1.getViewport({ scale: 1400 / Math.max(g.width, g.height) }), c = w.document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
      await s1.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: vp }).promise; return { bild: c.toDataURL("image/jpeg", 0.85).split(",")[1], seiten: n };
    } finally { auf.destroy(); }
  };
  D.art = function (name) { var m = String(name).toLowerCase().match(/\.(pdf|docx|xlsx|xlsm|pptx|doc|xls|ppt)$/); return m ? m[1] : ""; };
  /* ergibt {text, hinweis} oder {daten, typ, hinweis} */
  D.lesen = async function (name, buf) {
    var a = D.art(name), t = "", hin = "";
    if (/^(doc|xls|ppt)$/.test(a)) throw new Error("Das alte Format ." + a + " geht nicht. Bitte als ." + a + "x speichern.");
    if (a === "pdf") { var p = await D.pdf(buf); if (p.bild) return { daten: p.bild, typ: "image/jpeg", hinweis: "Eingescanntes PDF: Seite 1 von " + p.seiten + " geht als Bild mit." }; t = p.text; if (p.gelesen < p.seiten) hin = "Nur Seite 1 bis " + p.gelesen + " von " + p.seiten + " passen hinein."; }
    else if (a === "docx") { var d = await D.zip(buf, function (n) { return n === "word/document.xml"; }); if (!d["word/document.xml"]) throw new Error("Kein Word-Dokument."); t = D.word(d["word/document.xml"]); }
    else if (a === "pptx") t = D.folien(await D.zip(buf, function (n) { return /^ppt\/slides\/slide\d+\.xml$/.test(n); }));
    else t = D.excel(await D.zip(buf, function (n) { return /^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$/.test(n); }));
    if (!t.trim()) throw new Error("In der Datei steht kein lesbarer Text.");
    if (t.length > D.MAX) { t = t.slice(0, D.MAX); hin = hin || "Die Datei ist lang. Nur der Anfang geht mit."; }
    return { text: t, hinweis: hin };
  };
  if (typeof module !== "undefined" && module.exports) module.exports = D; else w.FBDateien = D;
})(typeof window !== "undefined" ? window : this);
