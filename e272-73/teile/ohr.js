/* Das neue Ohr des Rap-Automaten.
   Die alte Reim-Engine (laut.js) liefert die Lautschrift: Silben, Vokale, Betonung. Ihr Urteil war zu streng: Sie verlangte in JEDER Silbe
   denselben Vokal und lehnte damit „Wackelkontakt / Jacke versackt“ ab. Im Rap tragen die betonten Silben den Reim, schwache dürfen abweichen.
   Hier wird Silbe für Silbe von hinten verglichen, jede Silbe mit eigenem Gewicht. Ergebnis: Stufe 1 „sitzt“, 2 „passt“, 3 „locker“, 0 „kein Reim“. */
(function (root) {
  "use strict";
  var B = root.Baukasten || (root.self && root.self.Baukasten), O = {};
  /* Sprechform: was die Lautschrift falsch liest oder wie man es im Rap spricht */
  function sprech(t) {
    t = String(t || "").replace(/\(.*?\)/g, " ");
    t = t.replace(/[’‘`´]/g, "'").replace(/\bsouth\b/gi, "ßauß").replace(/\bhuan?soo?h?n\b/gi, "Hua Sohn").replace(/\bnachbah\b/gi, "Nachba");
    t = t.replace(/(\S)'s\b/g, "$1s").replace(/(^|\s)'s\b/g, "$1es").replace(/(^|\s)'?(ne|ner|nem|nen)\b/gi, "$1$2").replace(/(^|\s)'n\b/g, "$1nen").replace(/([a-zäöüß])'(n|m)\b/gi, "$1e$2").replace(/([a-zäöüß])'(se|a|e|er)\b/gi, "$1 $2");
    t = t.replace(/\bdown/gi, "daun").replace(/\bdigg[ae]r?\b/gi, "Digga").replace(/\bstyle\b/gi, "Stail").replace(/\bnen\b/gi, "den").replace(/\bnem\b/gi, "dem").replace(/\bner\b/gi, "der").replace(/\bis\b/gi, "iss").replace(/hau se\b/gi, "hau sie");
    return t.replace(/'/g, "").replace(/[-–—]/g, " ").replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();
  }
  O.sprech = sprech;
  var ZU = {}, ZN = 0;
  /* Silben: q Vokal, k Klasse (H stark, N mittel, U schwach voll, S schwaches e), nach Endlaute */
  O.silben = function (t) {
    var k = sprech(t); if (!k) return []; if (ZU[k]) return ZU[k];
    var s = B.silben(k).map(function (x) { return { q: x.q, k: x.k, fw: x.fw, lang: x.lang, d: x.d, nach: x.nach }; });
    /* „andre/unsre/ihre“ mit verschlucktem e: zweisilbig sprechen */
    if (ZN++ > 60000) { ZU = {}; ZN = 0; } return (ZU[k] = s);
  };
  O.zahl = function (t) { return O.silben(t).length; };
  /* Welche Vokale klingen verwandt? 0 gleich … 1 fremd */
  var NAH = { "i|ü": .3, "e|ö": .3, "ai|oy": .3, "e|i": .55, "a|e": .75, "o|u": .55, "ö|ü": .5, "i|ö": .7, "e|ü": .7, "a|o": .7, "au|o": .7, "a|ai": .7, "a|au": .7, "ai|e": .7, "ai|i": .8, "e|ə": .25, "a|ɐ": .25, "e|ɐ": .4, "ö|ə": .4, "i|ə": .42, "ə|ɐ": .12, "a|ə": .55, "o|ə": .6, "u|ə": .6, "ü|ə": .55, "i|ɐ": .6, "o|ɐ": .5, "u|ɐ": .6, "ü|ɐ": .6 };
  function abstand(x, y) { if (x === y) return 0; var k = x < y ? x + "|" + y : y + "|" + x; return NAH[k] === undefined ? (x.length > 1 || y.length > 1 ? 1 : .9) : NAH[k]; }
  var KRAFT = { H: 1, N: .8, U: .45, S: .22 };
  function kraft(s) { return s.fw && s.k !== "S" ? .32 : KRAFT[s.k]; }
  var ORT = { k: "v", g: "v", X: "v", N: "v", p: "l", b: "l", f: "l", v: "l", m: "l", s: "s", z: "s", S: "s", t: "t", d: "t", n: "t", l: "t" }, ART = { p: 1, b: 1, t: 1, d: 1, k: 1, g: 1, f: 2, v: 2, s: 2, z: 2, S: 2, X: 2, h: 2, m: 3, n: 3, N: 3 };
  function laut(x, y) { return x === y ? 1 : ORT[x] === ORT[y] && ART[x] === ART[y] ? .85 : ART[x] === ART[y] ? .6 : ORT[x] === ORT[y] ? .4 : .1; }
  /* Endlaute: 1 gleich … 0 fremd */
  function enden(a, b) {
    a = (a || []).filter(function (c) { return c !== "R"; }); b = (b || []).filter(function (c) { return c !== "R"; });
    if (a.join() === b.join()) return 1; if (!a.length || !b.length) return Math.max(a.length, b.length) === 1 ? .5 : .25;
    var v = .65 * laut(a[0], b[0]) + .35 * laut(a[a.length - 1], b[b.length - 1]); return Math.abs(a.length - b.length) > 1 ? v * .85 : v;
  }
  var norm = function (t) { return String(t).toLowerCase().replace(/[^a-zäöüß ]+/g, "").trim(); };
  /* Dasselbe Schlusswort ist kein Reim („Stundenlohn / Lohn“) */
  O.gleichesEnde = function (a, b) {
    a = norm(a).split(" ").pop(); b = norm(b).split(" ").pop(); if (!a || !b) return true; if (a === b) return true;
    var l = a.length > b.length ? a : b, k = a.length > b.length ? b : a; if (k.length >= 4 && l.slice(-k.length) === k && /[aeiouäöüy]/.test(l.slice(0, -k.length))) return true;
    var g = 0; while (g < k.length && a[a.length - 1 - g] === b[b.length - 1 - g]) g++;
    return g >= 5 && /[aeiouäöüy].*[aeiouäöüy]/.test(a.slice(-g)) && /[bcdfghjklmnpqrstvwxz]/.test(a.slice(-g)[0]) && a.length - g >= 3 && b.length - g >= 3;
  };
  /* Vergleich der letzten n Silben. T Ziel, C Kandidat (Silbenlisten) */
  O.messen = function (T, C, n) {
    n = Math.min(n || T.length, T.length, 7); if (!n || C.length < n) return null;
    var su = 0, ge = 0, haupt = 0, fremd = [], end = T.length - 1, ce = C.length - 1, le = T[end], lc = C[ce];
    /* Letzte Silbe: Vokal muss klingen */
    var le0 = abstand(le.q, lc.q), eS = le.k === "S", eC = lc.k === "S"; if (le0 > (eS && eC ? .12 : .3)) { return null; }
    for (var i = 0; i < n; i++) {
      var t = T[end - i], c = C[ce - i], g = Math.max(kraft(t), kraft(c)), a = abstand(t.q, c.q);
      if (i === 0) g = Math.max(g, .9);
      if (i === n - 1 && n > 1) g = Math.max(g, .7); /* der Einsatz des Reims */
      /* stark gegen stark mit fremdem Vokal: kein Reim an dieser Stelle */
      if (a > .3 && kraft(t) >= .8 && kraft(c) >= .8) haupt += t.k === "H" || i === n - 1 ? 1 : .6;
      else if (a > .5 && Math.max(kraft(t), kraft(c)) >= .8) haupt += .45;
      if (t.k === "H" && c.k === "S") haupt += .6;
      if (a <= .3 && a > 0) a *= .7;
      if (a === 0 && t.lang !== c.lang && g >= .8) a = .08;
      su += a * g; ge += g; if (a > .3) fremd.push(n - i);
    }
    var kon = 0, kg = 0; for (var j = 0; j < n; j++) { var w = j === 0 ? 1.6 : kraft(T[end - j]); kon += w * enden(T[end - j].nach, C[ce - j].nach); kg += w; }
    var vok = su / ge, k = kon / kg, note = 100 * (1 - vok) - 22 * haupt - 18 * (1 - k);
    /* endet der Reim auf ein schwaches e, muss die Silbe davor tragen */
    if (eS && n > 1 && abstand(T[end - 1].q, C[ce - 1].q) > .3) return null;
    if (eS !== eC && (eS ? lc : le).k !== "U" && !(eS ? lc : le).fw) return null; /* „Baustelle / Netz“: schwacher gegen betonten Schluss */
    if (n === 1 && enden(le.nach, lc.nach) < .55) return null;
    if (le.k !== "U" && !eS && lc.k === "U" && n > 1) note -= 7; /* Schluss ohne Druck („Handy“ auf „Stiel“) */
    if (n === 2 && !eS && enden(le.nach, lc.nach) < .3) note -= 12;
    return { note: Math.round(note), n: n, fremd: fremd.reverse(), haupt: haupt };
  };
  O.stufe = function (note) { return note >= 84 ? 1 : note >= 70 ? 2 : note >= 53 ? 3 : 0; };
  /* Urteil über einen Text gegen das Reimziel. spanne: wie viele Silben des Ziels reimen sollen (Standard: das ganze Ziel, höchstens 7) */
  O.urteil = function (ziel, text, spanne) {
    var T = O.silben(ziel), C = O.silben(text); if (!T.length || !C.length) return { stufe: 0, note: 0, grund: "leer", n: 0 };
    var za = norm(ziel).split(" ").pop(), zb = norm(text).split(" ").pop(), rest = za !== zb && O.gleichesEnde(ziel, text);
    if (za === zb) return { stufe: 0, note: 0, grund: "endet auf dasselbe Wort", n: 0 };
    var n = Math.min(spanne || T.length, T.length, 7);
    if (C.length < n) return { stufe: 0, note: 0, grund: "zu kurz: " + C.length + " statt " + n + " Silben", n: n };
    var m = O.messen(T, C, n); if (!m) return { stufe: 0, note: 0, n: n, grund: "letzte Silben klingen anders: gebraucht „" + O.folge(T.slice(-2)) + "“, da steht „" + O.folge(C.slice(-2)) + "“" };
    if (rest) m.note = Math.min(78, m.note - 14); /* „Kontakt / Takt“: erlaubt, aber nie ganz oben */
    var s = O.stufe(m.note);
    return { stufe: s, note: m.note, n: n, fremd: m.fremd, gleich: rest, grund: s ? "" : "Silbe " + (m.fremd.join(" und ") || "?") + " klingt anders: gebraucht „" + O.folge(T.slice(-n)) + "“, da steht „" + O.folge(C.slice(-n)) + "“" };
  };
  O.klang = function (s) { return s.k === "S" ? (s.q === "ɐ" ? "a" : "e") : s.d; };
  O.folge = function (S) { return S.map(function (s) { var x = O.klang(s); return s.k === "H" ? x.toUpperCase() : x; }).join("-"); };
  /* Fachschlüssel für den Schnellzugriff: Klang der letzten beiden tragenden Silben */
  var GR = { "ü": "i", "ö": "e", "oy": "ai", "ɐ": "ə" };
  O.fach = function (S) { var l = S[S.length - 1]; if (!l) return ""; var g = function (s) { return GR[s.q] || s.q; }; return l.k === "S" && S.length > 1 ? g(S[S.length - 2]) + "ə" : g(l); };
  O.teile = function (t) { return B.silbenText ? B.silbenText(t) : t; };
  root.Ohr = O; if (typeof module === "object" && module.exports) module.exports = O;
})(typeof window !== "undefined" ? window : globalThis);
