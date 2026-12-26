/* Schnelle Suche im eingebauten Wortschatz. Läuft im Hintergrund (Web Worker), damit die Seite nicht hakt. */
(function (root) {
  "use strict";
  var S = {}, D = { saetze: {}, woerter: {}, frech: [] };
  S.setzen = function (n, j) { if (n === "frech") D.frech = j; else j.forEach(function (x) { D[n][x[0]] = typeof x[1] === "string" ? x[1].split("|") : x[1]; }); };
  var DERB = /\b(ich|du|dich|dein\w*|mein\w*|Bier|Geld|Arsch|scheiß\w*|Scheiß\w*|verdammt\w*|besoffen|Polizei|Mutter|Fresse|Klo|Knast|nackt|Idiot\w*|Dreck|Blut|Affe|Hose|tot|Teufel|Hölle|Schwein\w*|dumm\w*|stink\w*|kotz\w*|Bude|Kohle|Kater|kaputt|Hure\w*)\b/g;
  var letztes = function (t) { return t.toLowerCase().replace(/[^a-zäöüß ]/g, "").trim().split(" ").pop(); };
  /* o: ziel, spanne, weg (nicht mehr zeigen), max */
  S.suche = function (o) {
    var O = root.Ohr, T = O.silben(o.ziel), n = Math.min(o.spanne || T.length, T.length, 7), f = O.fach(T), weg = {}, aus = {}; (o.weg || []).forEach(function (w) { weg[w] = 1; });
    var lauf = function (liste, art, bonus) {
      var r = [], je = {};
      liste.forEach(function (t, i) { if (weg[t]) return; var u = O.urteil(o.ziel, t, n); if (!u.stufe) return; r.push({ t: t, art: art, stufe: u.stufe, note: u.note, n: n, rang: u.note + bonus(t, i, u) }); });
      r.sort(function (a, b) { return b.rang - a.rang; });
      var g = r.filter(function (x) { var e = letztes(x.t), k = e.length > 6 ? e.slice(-6) : e; je[k] = (je[k] || 0) + 1; return je[k] <= (art === "Satz" ? 2 : 2); }); return { zahl: r.length, liste: g.slice(0, o.max || 60) };
    };
    aus.frech = lauf(D.frech, "Frech", function (t) { var d = O.zahl(t) - n; return d === 0 ? 12 : d < 0 ? -20 : -d; });
    aus.woerter = lauf(D.woerter[f] || [], "Wort", function (t, i) { var d = O.zahl(t) - n; return (d === 0 ? 14 : d === 1 ? 3 : -4 * d) + Math.max(-14, 9 - Math.log(i + 2) * 2.1); });
    aus.saetze = lauf(D.saetze[f] || [], "Satz", function (t) { return Math.min(4, (t.match(DERB) || []).length) * 2.5 - Math.max(0, O.zahl(t) - 11); });
    return aus;
  };
  S.woerter = function (f) { return D.woerter[f] || []; }; S.saetze = function () { return Object.keys(D.saetze).map(function (k) { return D.saetze[k]; }); }; S.alle = function () { return D.woerter; };
  root.Suche = S; if (typeof module === "object" && module.exports) module.exports = S;
})(typeof window !== "undefined" ? window : self);
