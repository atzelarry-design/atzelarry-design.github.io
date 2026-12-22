/* Tests: Lehren. Start: node flinkbot/tests/lehren.tests.js */
const A = require("assert"), L = require("../lehren.js"), T = [], t = (n, f) => T.push([n, f]);
t("Jede Lehre hat Regel, Beleg und Organ", () => L.ALLE.forEach(x => A(x.r.length > 20 && x.b.length > 5 && x.o.length, x.r)));
t("Organ liest nur Eigenes, höchstens vier", () => { A(L.fuer("app").length <= 4 && L.fuer("app").every(x => !/Suche mit englischen/.test(x))); A(L.fuer("such").some(x => /englischen/.test(x))); A.strictEqual(L.text("gibtsnicht"), ""); });
t("Lernt erst aus wiederholten Fehlern, gleiche Form zählt zusammen", () => { let b = L.buchen({}, "app", ["Fehler im Code: x is not defined (Zeile 12)"], 1); A(!/öfter/.test(L.text("app", b))); b = L.buchen(b, "app", ["Fehler im Code: x is not defined (Zeile 99)"], 2); A(/öfter.*not defined/.test(L.text("app", b))); A(!/öfter/.test(L.text("code", b))); });
t("Buch bleibt klein", () => { let b = {}; for (let i = 0; i < 60; i++) b = L.buchen(b, "app", ["Fehler Nummer " + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + i / 26 | 0)], i); A(Object.keys(b.app).length <= 20); });
let f = 0; T.forEach(([n, g]) => { try { g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + e.message.slice(0, 300)); } }); console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0);
