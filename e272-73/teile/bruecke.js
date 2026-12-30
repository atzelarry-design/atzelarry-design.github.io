/* Die Brücke zwischen den beiden Ohren.
   Das Schreibwerk (Gehirn, Methode, Bausatz, Suche) fragt weiter das erste Ohr: Es gibt Noten von 0 bis 100 und sagt, welche Silbe falsch klingt.
   Woher das erste Ohr den Klang nahm, war seine Schwäche: Buchstaben-Regeln. Bei den 135 von Hand gezählten Zeilen der Sichtung zählte es 20 falsch.
   Ab hier holt es den Klang jeder Silbe beim zweiten Ohr (Aussprache-Wörterbuch mit rund 198.000 Wörtern, dazu die Sprech-Regeln des Erfinders).
   Vom ersten Ohr bleiben das Urteil und die Mitlaute hinter den Silben (für reine Reime), wo beide Ohren gleich viele Silben hören.
   Ohne zweites Ohr ändert diese Datei nichts. */
(function (root) {
  "use strict";
  var O = root.Ohr, N = root.Ohr2, B = root.Baukasten;
  if (!O || !N || !B || typeof N.nachWort !== "function" || O.bruecke) { return; }
  /* Klang des zweiten Ohrs in der Schreibweise des ersten */
  var Q = { A: "a", E: "e", I: "i", O: "o", U: "u", Q: "ö", Y: "ü", x: "ə", r: "ɐ", J: "ai", W: "au", V: "oy", Z: "e", i: "i", u: "u", e: "e", q: "ö", y: "ü" };
  var ZEIG = { ai: "ei", oy: "eu" };
  var ALT = O.silben, MERK = {}, ZAHL = 0, WMERK = {}, WZAHL = 0;
  /* Mitlaute nach der Schreibung in die Laut-Zeichen des ersten Ohrs: S = sch, X = ch, N = ng */
  function laute(c, ende) {
    var k = N.mitlaut(c, ende).replace(/ck/g, "k").replace(/(.)\1/g, "$1").replace(/w/g, "v").replace(/[^kgXNpbfvmszStdnl]/g, "");
    return k ? k.split("") : [];
  }
  /* Je Wort gemerkt: Mitlaute hinter jeder Silbe und Länge der Vokale. Wo beide Ohren gleich viele Silben hören, vom ersten Ohr, sonst nach der Schreibung. */
  function wortDaten(wort, n) {
    var k = wort.toLowerCase() + "|" + n, d = WMERK[k], a, sp, j; if (d !== undefined) { return d; }
    try { a = B.silben(O.sprech(wort)); } catch (e) { a = []; }
    if (a.length === n) { d = a.map(function (x) { return { nach: x.nach, lang: !!x.lang }; }); }
    else { sp = null; try { sp = N.nachWort(wort.replace(/'/g, ""), n); } catch (e2) { sp = null; } d = []; for (j = 0; j < n; j++) { d.push({ nach: sp ? laute(sp[j], j === n - 1) : [], lang: false }); } }
    if (WZAHL++ > 80000) { WMERK = {}; WZAHL = 0; } WMERK[k] = d; return d;
  }
  O.silben = function (t) {
    var roh = String(t || "").replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim(), S, aus = [], i, x, wort, d = null, q, k, anfang = 0;
    if (!roh) { return []; }
    if (MERK[roh]) { return MERK[roh]; }
    try { S = N.silben(roh); } catch (e) { return ALT(t); }
    for (i = 0; i < S.length; i++) {
      x = S[i]; if (i === 0 || S[i - 1].w !== x.w) { anfang = i; wort = S.woerter[x.w].t; d = x.abk ? null : wortDaten(wort, x.n); }
      q = Q[x.k] || "\u0259"; k = x.k === "x" || x.k === "r" ? "S" : x.s === 2 ? "H" : x.s === 1 ? "N" : "U";
      aus.push({ q: q, d: ZEIG[q] || q, k: k, fw: x.n === 1 && N.klein(wort), lang: d ? d[i - anfang].lang : false, nach: d ? d[i - anfang].nach : [], w: x.w });
    }
    if (ZAHL++ > 60000) { MERK = {}; ZAHL = 0; }
    MERK[roh] = aus; return aus;
  };
  O.silbenAlt = ALT; O.bruecke = true;
  /* Ein Reim braucht einen Ton. Zwei Regeln, die dem ersten Ohr fehlten:
     1. Der Reim muss auf beiden Seiten die letzte betonte Silbe einschließen. „Mutter / Vater“ gleicht sich nur in der unbetonten Endsilbe: kein Reim.
     2. Endet eine Seite betont und die andere mitten im Wort unbetont („Bier / Comedy“, „Zeit / Arbeit“), ist es auch keiner.
     Kleine Wörter am Zeilenende (mir, nich) dürfen beides sein: „mir / Bier“ und „blutig / hupt nich“ bleiben Reime. */
  function ton(x) { return (x.k === "H" || x.k === "N") && !x.fw; }
  function kern(S) { for (var i = S.length - 1; i >= 0; i--) { if (ton(S[i])) { return S.length - i; } } return 1; }
  var URTEIL = O.urteil;
  O.kern = function (t) { return kern(O.silben(t)); };
  /* Dasselbe Wort in anderer Form ist kein Reim: Marke / Marken, Tasche / Taschen */
  var FORM = /^(?:n|en|s|e|es|er|ern|em|nen|se)$/;
  function letztes(t) { return String(t).toLowerCase().replace(/[^a-z\u00e4\u00f6\u00fc\u00df ]+/g, "").trim().split(" ").pop() || ""; }
  function selbeForm(x, y) { var l = x.length > y.length ? x : y, k = x.length > y.length ? y : x; return k.length >= 3 && l !== k && l.slice(0, k.length) === k && FORM.test(l.slice(k.length)); }
  O.urteil = function (ziel, text, spanne) {
    var u = URTEIL(ziel, text, spanne), T, C, a, b, e, n;
    /* Das zweite Ohr hat das letzte Wort: Hört es einen betonten Reim über mindestens zwei Silben, den das erste ablehnt (Style / Gewalt, ai und a liegen für ihn nah), gilt er als lockerer Reim. */
    if (u && !u.stufe && u.grund !== "endet auf dasselbe Wort" && N.endreim) { try { e = N.endreim(ziel, text); n = Math.min(spanne || 7, e.tiefe, 7); if (e.betont && e.tiefe >= 2 && n >= 2 && !O.gleichesEnde(ziel, text)) { u = { stufe: 3, note: 60, n: n, fremd: [] }; } } catch (f) {} }
    if (!u || !u.stufe) { return u; }
    if (selbeForm(letztes(ziel), letztes(text))) { return { stufe: 0, note: 0, n: u.n, grund: "endet auf dasselbe Wort in anderer Form" }; }
    T = O.silben(ziel); C = O.silben(text); a = T[T.length - 1]; b = C[C.length - 1];
    if (kern(T) > u.n || kern(C) > u.n) { return { stufe: 0, note: 0, n: u.n, grund: "reimt nur auf unbetonten Silben: Die letzte betonte Silbe muss mitreimen" }; }
    /* Ausnahme, aus seinen eigenen Reimketten gelernt (ober geil / Bewusstlosigkeit): Am Ende eines Wortes mit drei oder mehr Silben trägt der Beat die letzte Silbe,
       wenn sie voll klingt und auf einen Mitlaut endet oder ein Zwielaut ist. „Comedy“ und „Arbeit“ bleiben draußen. */
    function traegt(S, x) { var n = 0, i; for (i = 0; i < S.length; i++) { if (S[i].w === x.w) { n++; } } return n >= 3 && x.k === "U" && ((x.nach && x.nach.length > 0) || x.q.length > 1); }
    if ((ton(a) && !b.fw && (b.k === "U" || b.k === "S") && !traegt(C, b)) || (ton(b) && !a.fw && (a.k === "U" || a.k === "S") && !traegt(T, a))) { return { stufe: 0, note: 0, n: u.n, grund: "die letzte Silbe ist auf einer Seite betont, auf der anderen nicht" }; }
    /* Der Hauptton muss an derselben Stelle liegen (30.12., sein Fall: „ein Problem hast / du Volleyball“ reimt kaum): Trifft die betonte Silbe der einen Seite
       mitten im Wort auf eine unbetonte kurze Silbe der anderen, ist es kein Reim, wenn es die letzte betonte Silbe trifft, sonst nur ein lockerer. Kleine Wörter zählen nicht. */
    try {
      var A = N.silben(ziel), B = N.silben(text), mm = Math.min(u.n, A.length, B.length), ii, xa, xb, fehl = 0, kernFehl = false, la = -1, lb = -1;
      /* Einsilbige Wörter haben im Rap keinen festen Ton: Den setzt der Beat (blutig / hupt nicht). Fest ist der Ton nur in Wörtern mit zwei oder mehr Silben. */
      function ton2(y) { return y.s === 2 && y.n >= 2; }
      function schwach(y) { return y.s === 0 && y.k !== "x" && y.k === y.k.toLowerCase(); }
      for (ii = 1; ii <= mm; ii++) { if (la < 0 && ton2(A[A.length - ii])) { la = ii; } if (lb < 0 && ton2(B[B.length - ii])) { lb = ii; } }
      for (ii = 1; ii <= mm; ii++) { xa = A[A.length - ii]; xb = B[B.length - ii]; if ((ton2(xa) && schwach(xb)) || (ton2(xb) && schwach(xa))) { fehl++; if ((ton2(xa) && ii === la) || (ton2(xb) && ii === lb)) { kernFehl = true; } } }
      if (kernFehl) { return { stufe: 0, note: 0, n: u.n, grund: "der Hauptton liegt nicht an derselben Stelle" }; }
      if (fehl) { u = { stufe: 3, note: Math.max(20, (u.note || 60) - 30), n: u.n, fremd: u.fremd || [] }; }
    } catch (g) {}
    try { u = feiner(ziel, text, u, T, C); } catch (h) {}
    return u;
  };
  /* Feinere Noten (30.12., Anstoß aus Geminis „Klang-Schleuse“). Es wird nur herabgestuft, nie verworfen: Sein Ohr lässt lockere Reime gelten.
     1. Lang gegen kurz (Staat / Stadt, Lehrer / Bäcker) ist bei kurzen Reimen kein reiner Reim.
     2. Zweimal dasselbe Grundwort (Krankenhaus / Waisenhaus) reimt nur auf sich selbst. Reimt auch das Wort davor (Garten- / Kartenhaus), ist es noch gut. */
  function bekannt(w) { var r = N.rang ? N.rang(w) : -1; return r >= 0 && r < 25000; }
  O.endglied = function (wort) {
    var w = String(wort || "").toLowerCase(), i, v; if (w.length < 7) { return ""; }
    for (i = 3; i <= w.length - 3; i++) { v = w.slice(0, w.length - i); if (bekannt(w.slice(-i)) && (bekannt(v) || (/(?:n|s)$/.test(v) && v.length > 4 && bekannt(v.slice(0, -1))) || (/(?:en|es)$/.test(v) && v.length > 5 && bekannt(v.slice(0, -2))))) { return w.slice(-i); } }
    return "";
  };
  /* Vor r verschwimmt die Länge: „fahr'n / Arm / Darm“ ist für ihn rein. */
  function vorR(x) { return /^[rRɐʁ]/.test(String(x.nach || "")); }
  function feiner(ziel, text, u, T, C) {
    var wa = letztes(ziel), wb = letztes(text), g = O.endglied(wa), va, vb, uv, i, x, y;
    if (g && wa !== wb && g === O.endglied(wb)) {
      va = wa.slice(0, -g.length); vb = wb.slice(0, -g.length); uv = URTEIL(va, vb, 2);
      return uv && uv.stufe && uv.stufe < 3 ? { stufe: Math.max(u.stufe, 2), note: Math.min(u.note, 80), n: u.n, fremd: u.fremd || [] } : { stufe: 3, note: Math.min(u.note, 40), n: u.n, fremd: u.fremd || [], grund: "dasselbe Grundwort „" + g + "“" };
    }
    if (u.n <= 2) { for (i = 1; i <= u.n; i++) { x = T[T.length - i]; y = C[C.length - i]; if (x && y && (ton(x) || ton(y))) { if (typeof x.lang === "boolean" && typeof y.lang === "boolean" && x.q.length === 1 && y.q.length === 1 && x.lang !== y.lang && !vorR(x) && !vorR(y)) { return { stufe: Math.max(u.stufe, u.n === 1 ? 3 : 2), note: Math.max(20, u.note - 25), n: u.n, fremd: u.fremd || [] }; } break; } } }
    return u;
  }
  /* Der Reimfinder des zweiten Ohrs, fertig beurteilt vom ersten: Wörter aus dem großen Wörterbuch, die auf das Ziel reimen. */
  O.finde = function (ziel, spanne, zahl) {
    var T = O.silben(ziel), n = Math.min(spanne || T.length, T.length, 7), aus = [], da = {}, glied = {}, g;
    if (!n || typeof N.reime !== "function") { return aus; }
    N.reime(ziel, { spanne: n, zahl: zahl || 300 }).forEach(function (r) {
      var k = r.t.toLowerCase(), u; if (da[k]) { return; } da[k] = 1; u = O.urteil(ziel, r.t, n); if (!u.stufe) { return; }
      g = O.endglied(k); if (g) { glied[g] = (glied[g] || 0) + 1; if (glied[g] > 3) { return; } }          // höchstens drei Wörter auf dasselbe Grundwort
      aus.push({ t: r.t, stufe: u.stufe, note: u.note, n: n, rein: r.rein, rang: r.rang });
    });
    return aus;
  };
})(typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : globalThis);
