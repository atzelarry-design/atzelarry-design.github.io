/* FLINK-BOT Schleuse 1.0 (POCKET P03 / AEGIS): schwärzt Privates, bevor Text an Cloud-Gehirne geht, und setzt es danach wieder ein.
   Reine Logik, läuft auf dem Handy, ohne Netz. Grenze: Namen ohne Sperrwort erkennt sie nicht sicher. Browser: FBSchleuse. Node: module.exports. */
(function (root, f) { var S = f(); if (typeof module === "object" && module.exports) module.exports = S; else root.FBSchleuse = S; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var S = { version: "1.0" };
  var MUSTER = [
    ["SCHLUESSEL", /AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|gsk_[A-Za-z0-9]{16,}|ya29\.[A-Za-z0-9_\-]{20,}/g],
    ["MAIL", /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g],
    ["IBAN", /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,4})?\b/g],
    ["KARTE", /\b(?:\d[ \-]?){13,19}\b/g],
    ["TEL", /(?:\+|\b00)\d{1,3}[\s\-\/]?\(?\d{2,5}\)?[\s\-\/]?\d{3,}(?:[\s\-]?\d{2,})*|\b0\d{2,5}[\s\-\/]?\d{4,}(?:[\s\-]?\d{2,})*/g]
  ];
  function esc(w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  /* sperr: Atzes Sperrwörter (nur lokal, nie im Repo). Rückgabe: Text mit Platzhaltern [MAIL_1] … und die Karte zum Zurücksetzen. */
  S.schwaerzen = function (text, sperr) {
    var t = String(text || ""), karte = {}, zahl = {}, liste = MUSTER.slice();
    (sperr || []).filter(function (w) { return w && String(w).trim().length > 1; }).forEach(function (w) { liste.push(["PRIVAT", new RegExp(esc(String(w).trim()), "gi")]); });
    liste.forEach(function (m) {
      t = t.replace(m[1], function (x) {
        for (var k in karte) if (karte[k] === x) return k;
        zahl[m[0]] = (zahl[m[0]] || 0) + 1; var p = "[" + m[0] + "_" + zahl[m[0]] + "]"; karte[p] = x; return p;
      });
    });
    var n = Object.keys(karte).length;
    return { text: t, karte: karte, n: n, ampel: n ? "🟡" : "🟢" };
  };
  S.zurueck = function (text, karte) { var t = String(text || ""); Object.keys(karte || {}).forEach(function (p) { t = t.split(p).join(karte[p]); }); return t; };
  /* Privat: ja geht nie an Cloud-Gehirne. */
  S.darfInsNetz = function (kopf) { return !/^\s*ja\b/i.test(String((kopf || {}).privat || "")); };
  return S;
});
