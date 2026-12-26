/* Hintergrund-Arbeiter des Rap-Automaten: lädt Lautschrift, Ohr, Wortschatz und Bausatz. Beantwortet Suchen und liefert die Baupläne (Kästen mit Wörtern, die schon richtig klingen). */
self.window = self; importScripts("laut.js", "ohr.js", "suche.js", "bausatz.js", "kind.js");
var bereit = Promise.all(["frech", "woerter", "saetze"].map(function (n) { return fetch("daten/" + n + ".json").then(function (r) { if (!r.ok) { throw new Error(n + " " + r.status); } return r.json(); }).then(function (j) { Suche.setzen(n, j); self.postMessage({ da: n }); }); }));
bereit.then(function () { self.postMessage({ bereit: true }); }, function (e) { self.postMessage({ fehler: String(e.message || e) }); });
function plaene(d) {
  if (!d.bau) { return []; }
  try {
    if (!Bausatz.gelernt()) { Bausatz.lerne(Suche.saetze()); }
    var T = Ohr.silben(d.ziel);
    return Bausatz.plaene(T, d.spanne || T.length, Suche.woerter, { plaene: 5, max: 30 }).map(function (p) { return { teile: p.teile, kaesten: p.kaesten.map(function (k) { return k.map(function (x) { return x.t; }); }) }; });
  } catch (e) { return []; }
}
self.onmessage = function (e) { var d = e.data; bereit.then(function () {
  if (d.kind) { var z = []; try { Kind.basis(Suche.saetze()); Kind.eigene(d.kind.eigene || []); z = Kind.zeilen(d.kind); } catch (f) {} self.postMessage({ nr: d.nr, kind: { zeilen: z, folgen: Kind.folgen() } }); return; } self.postMessage({ nr: d.nr, erg: Suche.suche(d), bau: plaene(d) }); }, function () { self.postMessage({ nr: d.nr, erg: null, bau: [] }); }); };
