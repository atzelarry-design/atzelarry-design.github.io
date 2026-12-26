/* Favoriten: Lieblingsreime, die sich von selbst nach Klang ordnen. Jeder Favorit steht bei denen, auf die er sich reimt.
   Das Ohr entscheidet. Schiebt der Nutzer etwas um, gilt das ab dann als Regel (D.favRegel: j 1 = gehört zusammen, -1 = gehört nicht zusammen).
   Eintrag: { t: Text, a: Reimwort, zu dem er gefiel (oder ""), z: Zeit } */
(function (root) {
  "use strict";
  var F = {}, O = root.Ohr, M = root.Methode, MERK = {}, GROSS = 0;
  function key(a, b) { return a < b ? a + "|" + b : b + "|" + a; }
  /* Wie gut passen zwei Texte zusammen? 0 = gar nicht. Zwei Silben müssen mindestens passen, bei längeren Reimen drei. */
  F.passt = function (a, b) {
    var x = M.norm(a), y = M.norm(b), k = key(x, y); if (!x || !y) { return 0; } if (x === y) { return 1; } if (MERK[k] !== undefined) { return MERK[k]; }
    var na = O.zahl(a), nb = O.zahl(b), brauche = Math.min(na, nb, 3), v = M.vergleich(a, b), w = 0;
    if (v.stufe >= 1 && v.stufe <= 2 && v.n >= brauche) { w = (v.stufe === 1 ? 1 : 0.8) + Math.min(v.n, 6) * 0.02; }
    if (GROSS++ > 60000) { MERK = {}; GROSS = 0; } MERK[k] = w; return w;
  };
  function regeln(D) { var r = {}; (D.favRegel || []).forEach(function (x) { r[key(x.a, x.b)] = x.j; }); return r; }
  F.hat = function (D, t) { var k = M.norm(t); return (D.favoriten || []).some(function (x) { return M.norm(x.t) === k; }); };
  F.dazu = function (D, t, anker) {
    t = String(t || "").replace(/\s+/g, " ").replace(/[.,;!?…]+$/, "").trim(); D.favoriten = D.favoriten || []; if (!M.norm(t) || !O.zahl(t) || F.hat(D, t)) { return false; }
    D.favoriten.unshift({ t: t, a: anker && M.norm(anker) !== M.norm(t) ? anker : "", z: Date.now() }); if (D.favoriten.length > 400) { D.favoriten.length = 400; } return true;
  };
  F.weg = function (D, t) { var k = M.norm(t), raus = []; D.favoriten = (D.favoriten || []).filter(function (x, i) { var w = M.norm(x.t) === k; if (w) { raus.push({ i: i, x: x }); } return !w; }); return raus; };
  F.zurueck = function (D, raus) { raus.forEach(function (e) { if (!F.hat(D, e.x.t)) { D.favoriten.splice(Math.min(e.i, D.favoriten.length), 0, e.x); } }); };
  /* Alle Gruppen: [{ titel, klang, liste: [Eintrag], neu }]. Größte zuerst, Einzelne am Schluss. */
  F.gruppen = function (D) {
    var L = D.favoriten || [], R = regeln(D), n = L.length, G, i, j, best, w;
    function paar(x, y) { var r = R[key(M.norm(x.t), M.norm(y.t))]; if (r) { return r > 0 ? 9 : -9; }
      /* Gefielen ihm beide zum selben Reimwort (oder ist eins das Reimwort des anderen), gehören sie zusammen */
      var ax = M.norm(x.a), ay = M.norm(y.a), v = F.passt(x.t, y.t); return (ax && (ax === ay || ax === M.norm(y.t))) || (ay && ay === M.norm(x.t)) ? Math.max(v, 1.15) : v; }
    G = L.map(function (x) { return [x]; });
    var S = L.map(function (x, i) { return L.map(function (y, j) { return j < i ? paar(x, y) : 0; }); });
    for (i = 0; i < n; i++) { for (j = i + 1; j < n; j++) { S[i][j] = S[j][i]; } }
    /* Gehören zwei Gruppen zusammen? Kein Verbot, und mindestens 60 % aller Paare müssen sich reimen. So reißt ein halber Reim nicht zwei fremde Gruppen zusammen. */
    var I = L.map(function (x, i) { return [i]; });
    function nah(p, q) { var s = 0, c = 0, z = 0, fest = false; p.forEach(function (a) { q.forEach(function (b) { var v = S[a][b]; z++; if (v < 0) { s = -1e9; } else if (v === 9) { fest = true; } if (v > 0) { c++; s += Math.min(v, 1.2); } }); }); return s < 0 ? 0 : fest ? 5 : c / z >= 0.6 ? s / z : 0; }
    /* Alle Nähen einmal rechnen, danach nur die der gewachsenen Gruppe */
    var N = I.map(function (p, i) { return I.map(function (q, j) { return j < i ? nah(p, q) : 0; }); });
    for (;;) {
      best = null; for (i = 0; i < I.length; i++) { if (!I[i]) { continue; } for (j = 0; j < i; j++) { if (I[j] && N[i][j] > 0 && (!best || N[i][j] > best.w)) { best = { i: i, j: j, w: N[i][j] }; } } }
      if (!best) { break; } I[best.j] = I[best.j].concat(I[best.i]); I[best.i] = null;
      for (i = 0; i < I.length; i++) { if (I[i] && i !== best.j) { w = nah(I[i], I[best.j]); if (i > best.j) { N[i][best.j] = w; } else { N[best.j][i] = w; } } }
    }
    G = I.filter(Boolean).map(function (p) {
      var l = p.map(function (i) { return L[i]; }).sort(function (a, b) { return b.z - a.z; }), za = {}, titel = "", max = 0;
      /* Überschrift: das Reimwort, zu dem die meisten gefielen und das auch wirklich passt. Sonst der älteste Eintrag. */
      l.forEach(function (x) { if (!x.a || l.filter(function (y) { return M.norm(y.t) === M.norm(x.a) || F.passt(x.a, y.t) > 0 || M.norm(y.a) === M.norm(x.a); }).length < l.length * 0.6) { return; } var k = M.norm(x.a); za[k] = (za[k] || 0) + 1; if (za[k] > max) { max = za[k]; titel = x.a; } }); if (!titel) { titel = l[l.length - 1].t; }
      var kn = O.zahl(l[0].t); l.forEach(function (x) { kn = Math.min(kn, O.zahl(x.t)); });
      return { titel: titel, klang: M.ziel(l[l.length - 1].t, Math.max(1, Math.min(kn, 4))).klang, liste: l, neu: l[0].z };
    });
    G.sort(function (a, b) { return (b.liste.length > 1) - (a.liste.length > 1) || b.liste.length - a.liste.length || b.neu - a.neu; }); return G;
  };
  function regel(D, a, b, j) { a = M.norm(a); b = M.norm(b); if (a === b) { return; } D.favRegel = (D.favRegel || []).filter(function (x) { return key(x.a, x.b) !== key(a, b); }); D.favRegel.unshift({ a: a, b: b, j: j }); if (D.favRegel.length > 1500) { D.favRegel.length = 1500; } }
  /* Umschieben: raus aus der alten Gruppe, rein in die neue (oder allein). Das merkt er sich. */
  F.schieb = function (D, t, ziel) {
    F.gruppen(D).forEach(function (g) { var drin = g.liste.some(function (x) { return M.norm(x.t) === M.norm(t); }); if (drin) { g.liste.forEach(function (x) { regel(D, t, x.t, -1); }); } });
    if (ziel) { ziel.forEach(function (x) { regel(D, t, x.t, 1); }); }
  };
  /* Alle Favoriten, die zu diesem Reimwort gehören: über das Reimwort selbst oder über seine Gruppe */
  F.zu = function (D, wort) {
    var k = M.norm(wort), aus = {}; F.gruppen(D).forEach(function (g) { if (g.liste.some(function (x) { return [x.t, x.a].some(function (t) { t = M.norm(t); return t && (t === k || k.slice(-(t.length + 1)) === " " + t); }); })) { g.liste.forEach(function (x) { var y = M.norm(x.t); if (y !== k) { aus[y] = 1; } }); } }); return aus;
  };
  /* Für den Geschmack: Jeder Favorit zählt als starkes Urteil (nur Zahlen) */
  F.urteile = function (D) { return (D.favoriten || []).slice(0, 80).map(function (x) { if (!x.a) { return null; } var v = M.vergleich(x.a, x.t); if (!v.stufe) { return null; } return M.merkmal({ art: "paar", enden: [x.a, x.t], n: v.n, stufe: v.stufe, woerter: Math.max(x.a.split(" ").length, x.t.split(" ").length), laenge: 2, silben: 0 }, 1); }).filter(Boolean); };
  root.Favoriten = F; if (typeof module === "object" && module.exports) { module.exports = F; }
})(typeof window !== "undefined" ? window : globalThis);
