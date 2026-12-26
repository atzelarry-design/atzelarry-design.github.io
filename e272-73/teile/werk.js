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
/* Tippfehler-Hilfe: Kennt der Wortschatz (160 000 Wortformen) das Wort? Welche bekannten Wörter sind fast gleich geschrieben?
   Abstand = wie viele Tasten daneben (ein Buchstabe falsch, zu viel, zu wenig, oder zwei vertauscht). */
var NAH = null;
function nahBau() { if (NAH) { return; } NAH = { da: {}, lang: {} }; var W = Suche.alle(); Object.keys(W).forEach(function (f) { W[f].forEach(function (t, i) { if (t.indexOf(" ") >= 0) { return; } var k = t.toLowerCase(); if (!NAH.da[k] || NAH.da[k].r > i) { NAH.da[k] = { t: t, r: i }; } }); }); Object.keys(NAH.da).forEach(function (k) { (NAH.lang[k.length] = NAH.lang[k.length] || []).push(k); }); }
function abstand(a, b, max) {
  var la = a.length, lb = b.length, i, j, p2 = null, p1 = [], c, mn, k; if (Math.abs(la - lb) > max) { return max + 1; } for (j = 0; j <= lb; j++) { p1[j] = j; }
  for (i = 1; i <= la; i++) { c = [i]; mn = i; for (j = 1; j <= lb; j++) { k = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1; c[j] = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + k); if (p2 && i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) { c[j] = Math.min(c[j], p2[j - 2] + 1); } if (c[j] < mn) { mn = c[j]; } } if (mn > max) { return max + 1; } p2 = p1; p1 = c; }
  return p1[lb];
}
function teilbar(k) { for (var i = 3; i <= k.length - 3; i++) { var a = k.slice(0, i), b = k.slice(i); if ((NAH.da[a] || (a.slice(-1) === "s" && NAH.da[a.slice(0, -1)])) && NAH.da[b]) { return true; } } return false; }
function nahe(w, max) {
  nahBau(); var k = String(w).toLowerCase().replace(/[^a-zäöüß]/g, ""), aus = [], L, l, i, d; if (!k) { return { w: w, bekannt: true, teilbar: false, nah: [] }; }
  for (L = Math.max(1, k.length - max); L <= k.length + max; L++) { l = NAH.lang[L] || []; for (i = 0; i < l.length; i++) { if (l[i] === k) { continue; } d = abstand(k, l[i], max); if (d <= max) { aus.push({ t: NAH.da[l[i]].t, d: d, r: NAH.da[l[i]].r }); } } }
  /* Unbekanntes zusammengesetztes Wort („Pfannenschuam“): Ist eine Hälfte bekannt, wird in der anderen der Tippfehler gesucht */
  if (!NAH.da[k] && k.length >= 7) { var da = {}, n = 0; aus.forEach(function (x) { da[x.t.toLowerCase()] = 1; });
    for (i = 3; i <= k.length - 3 && n < 6; i++) { var a = k.slice(0, i), b = k.slice(i);
      if (NAH.da[a]) { n++; einfach(b).forEach(function (x) { var t = a + x.t.toLowerCase(); if (!da[t]) { da[t] = 1; aus.push({ t: t, d: x.d, r: 90000 + x.r, h: b, c: x.t.toLowerCase() }); } }); }
      if (NAH.da[b]) { n++; einfach(a).forEach(function (x) { var t = x.t.toLowerCase() + b; if (!da[t]) { da[t] = 1; aus.push({ t: t, d: x.d, r: 90000 + x.r, h: a, c: x.t.toLowerCase() }); } }); } } }
  aus.sort(function (x, y) { return x.d - y.d || x.r - y.r; }); return { w: w, bekannt: !!NAH.da[k], teilbar: !NAH.da[k] && teilbar(k), nah: aus.slice(0, 40) };
}
function einfach(k) { var aus = [], L, l, i, d; if (k.length < 3) { return aus; } for (L = k.length - 1; L <= k.length + 1; L++) { l = NAH.lang[L] || []; for (i = 0; i < l.length; i++) { if (l[i] === k) { continue; } d = abstand(k, l[i], 1); if (d <= 1) { aus.push({ t: NAH.da[l[i]].t, d: d, r: NAH.da[l[i]].r }); } } } aus.sort(function (x, y) { return x.r - y.r; }); return aus.slice(0, 4); }
self.onmessage = function (e) { var d = e.data; bereit.then(function () {
  if (d.nah) { var r = []; try { r = d.nah.woerter.map(function (w) { return nahe(w, d.nah.max || 1); }); } catch (f2) {} self.postMessage({ nr: d.nr, nah: r }); return; }
  if (d.kind) { var z = []; try { Kind.basis(Suche.saetze()); Kind.eigene(d.kind.eigene || []); z = Kind.zeilen(d.kind); } catch (f) {} self.postMessage({ nr: d.nr, kind: { zeilen: z, folgen: Kind.folgen() } }); return; } self.postMessage({ nr: d.nr, erg: Suche.suche(d), bau: plaene(d) }); }, function () { self.postMessage({ nr: d.nr, erg: null, bau: [] }); }); };
