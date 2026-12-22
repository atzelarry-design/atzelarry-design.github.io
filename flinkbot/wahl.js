/* Gehirnwahl (7.1): Wer bekommt welche Arbeit? Zählt nur echte Arbeit, kein Üben: Hat ein fremder Prüfer das Ergebnis angenommen? Wer etwas gemacht hat, prüft es nicht selbst. */
(function (w) {
  "use strict";
  var Q = {};
  Q.buchen = function (buch, ids, feld, gut) { var b = JSON.parse(JSON.stringify(buch || {})); (ids || []).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).forEach(function (m) { var o = b[m] = b[m] || {}, k = o[feld] || [0, 0]; k = [k[0] + (gut ? 1 : 0), k[1] + 1]; if (k[1] > 40) k = [Math.round(k[0] / 2), Math.round(k[1] / 2)]; o[feld] = k; }); return b; };
  Q.wert = function (buch, m, feld) { var k = ((buch || {})[m] || {})[feld] || [0, 0]; return (k[0] + 2) / (k[1] + 4); };
  Q.feld = function (sys) { sys = String(sys || ""); return /pr[üu]f|urteil|streng/i.test(sys) ? "pruefen" : /planst|bauplan|projektleiter/i.test(sys) ? "planen" : /python|programm|html|entwickler/i.test(sys) ? "code" : /rechn|mathe/i.test(sys) ? "rechnen" : /quelle|material|beleg/i.test(sys) ? "lesen" : ""; };
  /* Güte zuerst, bei ähnlicher Güte das schnellere. tempo in Millisekunden */
  Q.ordnen = function (l, buch, feld, nicht, tempo) { nicht = nicht || []; return l.map(function (m, i) { return { m: m, i: i, w: (feld ? Math.round(Q.wert(buch, m.id, feld) * 8) / 8 : 0) - 0.12 * Math.min(1, ((tempo || {})[m.id] || 8000) / 40000), x: nicht.indexOf(m.id) >= 0 ? 1 : 0 }; }).sort(function (a, b) { return a.x - b.x || (Math.abs(b.w - a.w) > 1e-9 ? b.w - a.w : 0) || a.i - b.i; }).map(function (x) { return x.m; }); };
  if (typeof module !== "undefined" && module.exports) { module.exports = Q; return; } w.FBWahl = Q;
})(typeof window !== "undefined" ? window : this);
