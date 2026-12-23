/* Hintergrund-Arbeiter: lädt Lautschrift, Ohr und Wortschatz und beantwortet Suchen */
self.window = self; importScripts("laut.js", "ohr.js", "suche.js");
var bereit = Promise.all(["frech", "woerter", "saetze"].map(function (n) { return fetch("daten/" + n + ".json").then(function (r) { if (!r.ok) throw new Error(n + " " + r.status); return r.json(); }).then(function (j) { Suche.setzen(n, j); self.postMessage({ da: n }); }); }));
bereit.then(function () { self.postMessage({ bereit: true }); }, function (e) { self.postMessage({ fehler: String(e.message || e) }); });
self.onmessage = function (e) { bereit.then(function () { self.postMessage({ nr: e.data.nr, erg: Suche.suche(e.data) }); }, function () { self.postMessage({ nr: e.data.nr, erg: null }); }); };
