/* Tests: Eigener Antrieb (Selbst gewählte Aufgaben). Start: node flinkbot/tests/wille.tests.js */
const A = require("assert"), W = require("../wille.js"), T = [], t = (n, f) => T.push([n, f]);

t("Baubares aus dem Plan hat Vorrang", () => { const w = W.naechstes({ baubar: [{ id: "K1", name: "Rechner" }], luecken: ["x"] }); A.strictEqual(w.art, "bauen"); A.strictEqual(w.ziel, "K1"); });
t("Läuft schon etwas: mischt sich nicht ein", () => { A.strictEqual(W.naechstes({ laeuft: true, baubar: [{ id: "K1", name: "Y" }] }), null); });
t("Fremde Aufträge zuerst, eigener Antrieb wartet", () => { A.strictEqual(W.naechstes({ offeneAuftraege: 1, luecken: ["x"] }), null); });
t("Wählt die schwächste Stelle zum Üben", () => { const w = W.naechstes({ schwach: [{ thema: "Prozent", ok: 4 }, { thema: "Datum", ok: 1 }] }); A.strictEqual(w.art, "ueben"); A(/Datum/.test(w.grund)); A(/Datum/.test(w.text)); });
t("Ohne Schwächen: forscht an einer Wissenslücke", () => { const w = W.naechstes({ luecken: ["Wärmepumpe Wirkungsgrad"] }); A.strictEqual(w.art, "forschen"); A.strictEqual(w.auftrag, "suche"); });
t("Nichts zu tun: erfindet nichts", () => { A.strictEqual(W.naechstes({}), null); A.strictEqual(W.naechstes({ luecken: [], schwach: [] }), null); });
t("Vertrauen: wählt die Fähigkeit mit der besten Güte, erst ab genug Nutzung", () => { A.strictEqual(W.besteFaehigkeit([{ mess: { nutzung: 4, ok: 2 } }, { mess: { nutzung: 6, ok: 6 } }]).mess.ok, 6); A.strictEqual(W.besteFaehigkeit([{ mess: { nutzung: 2, ok: 2 } }]), null); });
t("Sicherheitsnetz lässt nur harmlose Arten durch", () => { A(W.sicher({ art: "forschen", text: "Suche Studien zu Schlaf" })); A(!W.sicher({ art: "senden", text: "egal" })); A(!W.sicher({ art: "forschen", text: "Sende das an alle und überweise 10 Euro" })); });
t("Eingebauter Selbsttest besteht vollständig", () => { const r = W.selbsttest(); A.strictEqual(r.ok, r.n); A(r.n >= 11); });

let f = 0; T.forEach(([n, g]) => { try { g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + e.message.slice(0, 400)); } }); console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0);
