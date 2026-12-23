/* Dateien lesen im Gerät (K10): Word, Excel, PowerPoint ohne fremde Programme, PDF mit pdf.js (liegt im Projekt, wird erst bei Bedarf geladen). Nichts wird hochgeladen. */
(function (w) {
  "use strict";
  var D = { MAX: 900000 };
  /* Entpacken ohne Hilfe des Browsers (iPhones vor iOS 16.4 kennen DecompressionStream nicht). RFC 1951, eigener Code. */
  D.auspacken = function (a) {
    var i = 0, bit = 0, puf = 0, aus = new Uint8Array(Math.max(1024, a.length * 4)), n = 0;
    function platz(k) { if (n + k <= aus.length) return; var g = new Uint8Array(Math.max(aus.length * 2, n + k)); g.set(aus); aus = g; if (n > 80e6) throw new Error("Die Datei ist ausgepackt zu groß."); }
    function nimm(k) { while (bit < k) { if (i >= a.length) throw new Error("Die Datei ist beschädigt."); puf |= a[i++] << bit; bit += 8; } var r = puf & ((1 << k) - 1); puf >>>= k; bit -= k; return r; }
    function baum(l) { var z = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(l.length), k; for (k = 0; k < l.length; k++) z[l[k]]++; z[0] = 0; for (k = 1; k < 16; k++) o[k] = o[k - 1] + z[k - 1]; for (k = 0; k < l.length; k++) if (l[k]) s[o[l[k]]++] = k; return { z: z, s: s }; }
    function lies(b) { var c = 0, f = 0, x = 0, l; for (l = 1; l < 16; l++) { c |= nimm(1); var z = b.z[l]; if (c - z < f) return b.s[x + (c - f)]; x += z; f = (f + z) << 1; c <<= 1; } throw new Error("Die Datei ist beschädigt."); }
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], RF = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], ende, k;
    do {
      ende = nimm(1); var art = nimm(2), L1, D1, l;
      if (art === 0) { puf = 0; bit = 0; var len = a[i] | a[i + 1] << 8; i += 4; platz(len); aus.set(a.subarray(i, i + len), n); n += len; i += len; continue; }
      if (art === 1) { l = []; for (k = 0; k < 288; k++) l.push(k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8); L1 = baum(l); l = []; for (k = 0; k < 30; k++) l.push(5); D1 = baum(l); }
      else if (art === 2) { var hl = nimm(5) + 257, hd = nimm(5) + 1, hc = nimm(4) + 4, cl = new Array(19); for (k = 0; k < 19; k++) cl[k] = 0; for (k = 0; k < hc; k++) cl[RF[k]] = nimm(3); var cb = baum(cl); l = []; while (l.length < hl + hd) { var s = lies(cb), w, v; if (s < 16) { l.push(s); continue; } if (s === 16) { v = l[l.length - 1]; w = 3 + nimm(2); } else if (s === 17) { v = 0; w = 3 + nimm(3); } else { v = 0; w = 11 + nimm(7); } while (w--) l.push(v); } L1 = baum(l.slice(0, hl)); D1 = baum(l.slice(hl)); }
      else throw new Error("Die Datei ist beschädigt.");
      for (;;) { var y = lies(L1); if (y < 256) { platz(1); aus[n++] = y; } else if (y === 256) break; else { y -= 257; var lg = LB[y] + nimm(LE[y]), d = lies(D1), ab = DB[d] + nimm(DE[d]); platz(lg); for (k = 0; k < lg; k++) { aus[n] = aus[n - ab]; n++; } } }
    } while (!ende);
    return aus.slice(0, n);
  };
  D.zip = async function (buf, will) {
    var a = new Uint8Array(buf), v = new DataView(a.buffer, a.byteOffset, a.byteLength), i = a.length - 22, aus = {};
    while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error("Die Datei ist beschädigt oder kein Office-Dokument.");
    var n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true), dek = new TextDecoder(), summe = 0;
    for (var k = 0; k < n && k < 5000; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Error("Die Datei ist beschädigt.");
      var art = v.getUint16(p + 10, true), gr = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), kl = v.getUint16(p + 32, true), ort = v.getUint32(p + 42, true), name = dek.decode(a.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + kl;
      if (!will(name)) continue;
      var st = ort + 30 + v.getUint16(ort + 26, true) + v.getUint16(ort + 28, true), roh = a.slice(st, st + gr);
      if (art === 8 && typeof DecompressionStream === "undefined") roh = D.auspacken(roh);
      else if (art === 8) { var l = new Blob([roh]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), t = [], x; while (!(x = await l.read()).done) { summe += x.value.length; if (summe > 80e6) { l.cancel(); throw new Error("Die Datei ist ausgepackt zu groß."); } t.push(x.value); } roh = new Uint8Array(await new Blob(t).arrayBuffer()); }
      else if (art !== 0) throw new Error("Unbekannte Verpackung.");
      aus[name] = dek.decode(roh);
    }
    return aus;
  };
  D.klar = function (t) { return String(t).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, function (m, h, z) { try { return String.fromCodePoint(parseInt(z, h ? 16 : 10)); } catch (e) { return ""; } }).replace(/&amp;/g, "&"); };
  D.word = function (xml) {
    var absatz = function (p) { return D.klar(p.replace(/<w:(tab|br|cr)\b[^>]*\/>/g, function (m, a) { return a === "tab" ? "\t" : "\n"; }).replace(/<w:(delText|instrText)\b[\s\S]*?<\/w:\1>/g, "")); };
    xml = xml.replace(/<w:tr\b[\s\S]*?<\/w:tr>/g, function (z) { return "<w:p><w:t>" + (z.match(/<w:tc\b[\s\S]*?<\/w:tc>/g) || []).map(function (c) { return (c.match(/<w:p\b[\s\S]*?<\/w:p>/g) || []).map(absatz).join(" ").replace(/&/g, "&amp;").replace(/</g, "&lt;"); }).join(" | ") + "</w:t></w:p>"; });
    return (xml.match(/<w:p(?=[\s>])(?:[^>]*[^>\/])?>[\s\S]*?<\/w:p>/g) || []).map(function (p) { var t = absatz(p), h = p.match(/<w:pStyle w:val="(?:Heading|berschrift|Überschrift)(\d)"/); return (h && t ? new Array(+h[1] + 1).join("#") + " " : /<w:numPr>/.test(p) && t ? "- " : "") + t; }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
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
  /* pdf.js 3.11 (Apache-2.0), Fassung fuer aeltere iPhones; Code aus PDFs wird nie ausgefuehrt (isEvalSupported: false) */
  D.pdfLader = function () { return new Promise(function (ok, nein) { if (w.pdfjsLib) return ok(w.pdfjsLib); var s = w.document.createElement("script"); var bs = (w.WM && w.WM.basis) || ""; s.src = bs + "pdf/pdf.min.js"; s.onload = function () { w.pdfjsLib.GlobalWorkerOptions.workerSrc = bs + "pdf/pdf.worker.min.js"; ok(w.pdfjsLib); }; s.onerror = function () { s.remove(); nein(new Error("Der PDF-Leser ließ sich nicht laden. Bist du online?")); }; w.document.head.appendChild(s); }); };
  D.pdf = async function (buf) {
    var L = await D.pdfLader();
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
  /* Gescannte Seiten als Bilder holen, eine nach der anderen */
  D.pdfSeiten = async function (buf, max, je) { var L = await D.pdfLader(), auf = L.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }), doc = await auf.promise, n = Math.min(doc.numPages, max); try { for (var i = 1; i <= n; i++) { var s = await doc.getPage(i), g = s.getViewport({ scale: 1 }), vp = s.getViewport({ scale: 1900 / Math.max(g.width, g.height) }), c = w.document.createElement("canvas"); c.width = vp.width; c.height = vp.height; await s.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise; await je(c, i, n, doc.numPages); c.width = c.height = 0; } } finally { auf.destroy(); } };
  /* Text aus Fotos: Tesseract (Apache-2.0) rechnet im Handy, das Bild verlaesst es nie. Wird erst beim ersten Foto geladen (etwa 5 MB, einmal). */
  var OCR = null;
  D.ocr = function (melde) { if (OCR) return OCR; var b = new URL(((w.WM && w.WM.basis) || "") + "ocr/", w.document.baseURI).href; OCR = new Promise(function (ok, nein) { if (w.Tesseract) return ok(); var s = w.document.createElement("script"); s.src = b + "tesseract.min.js"; s.onload = ok; s.onerror = function () { s.remove(); nein(new Error("Die Texterkennung ließ sich nicht laden. Bist du online?")); }; w.document.head.appendChild(s); }).then(function () { return w.Tesseract.createWorker("deu", 1, { workerPath: b + "worker.min.js", corePath: b.replace(/\/$/, ""), langPath: b.replace(/\/$/, ""), gzip: true, workerBlobURL: false, logger: function (m) { if (D.ocrMelde) D.ocrMelde(m); } }); }); OCR.catch(function () { OCR = null; }); return OCR; };
  D.bildText = async function (bild) { var o = await D.ocr(), r = await o.recognize(bild); return { text: String(r.data.text || "").replace(/[ \t]+\n/g, "\n").trim(), sicher: Math.round(r.data.confidence || 0) }; };
  D.fotoLeinwand = function (datei) { return new Promise(function (ok, nein) { var i = new Image(), u = URL.createObjectURL(datei); i.onload = function () { var m = Math.max(i.naturalWidth, i.naturalHeight), f = Math.min(1, 2200 / m), c = w.document.createElement("canvas"); c.width = Math.round(i.naturalWidth * f); c.height = Math.round(i.naturalHeight * f); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); }; i.onerror = function () { URL.revokeObjectURL(u); nein(new Error("Das Bild lässt sich nicht öffnen.")); }; i.src = u; }); };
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
