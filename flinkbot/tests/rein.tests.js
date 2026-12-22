/* Tests: Reine Oberfläche ohne Bildzeichen. Start: node flinkbot/tests/rein.tests.js */
const A = require("assert"), R = require("../rein.js"), T = [], t = (n, f) => T.push([n, f]);
t("Bildzeichen vorn, mittendrin und hinten verschwinden samt Lücke", () => {
  A.strictEqual(R.text("🔬 Forscher-Gehirn"), "Forscher-Gehirn"); A.strictEqual(R.text("🧭 Zerlegt das Thema"), "Zerlegt das Thema"); A.strictEqual(R.text("⏸ Anhalten"), "Anhalten");
  A.strictEqual(R.text("Sucht 🔎 im Netz"), "Sucht im Netz"); A.strictEqual(R.text("Geschafft 🎉."), "Geschafft."); A.strictEqual(R.text("Fertig 🎉"), "Fertig");
  A.strictEqual(R.text("🤝 Assistent · 1 Schritt"), "Assistent · 1 Schritt");
});
t("Zusammengesetzte Zeichen bleiben nicht als Reste stehen", () => { ["⚠️ Achtung", "🏋️ Achtung", "👩‍💻 Achtung", "👍🏽 Achtung", "🇩🇪 Achtung", "✍️ Achtung", "☁️ Achtung", "🕵️‍♀️ Achtung"].forEach(x => A.strictEqual(R.text(x), "Achtung", JSON.stringify(R.text(x)))); A.strictEqual(R.text("Schritt 1️⃣ zuerst"), "Schritt 1 zuerst"); });
t("Zeichen mit Bedeutung werden schlichte Schriftzeichen", () => { A.strictEqual(R.text("✅ Startet ohne Fehler"), "✓ Startet ohne Fehler"); A.strictEqual(R.text("✖ abgelehnt"), "✕ abgelehnt"); A.strictEqual(R.text("❌ nein"), "✕ nein"); A.strictEqual(R.text("⬇️ Datei"), "↓ Datei"); A.strictEqual(R.text("🟡 nicht geprüft"), "● nicht geprüft"); });
t("Schrift, Pfeile und Satzzeichen bleiben", () => { ["Größe: 12 € – „gut“ → weiter ✓ ✕ ☰ ⋯ ■ ↑ · ©", "日本語 und العربية", "a\u200Db", "x² ≤ 3 × 4"].forEach(x => A.strictEqual(R.text(x), x)); A.strictEqual(R.text("▶ Start"), "▶\uFE0E Start"); A.strictEqual(R.text("↩️ Zurück"), "↩\uFE0E Zurück"); });
t("Zweimal anwenden ändert nichts mehr, Leeres wirft nicht", () => { ["🔬 A ▶ B ✅ C 🟢 D", "▶\uFE0E Start", "nur Text"].forEach(x => { const e = R.text(x); A.strictEqual(R.text(e), e); }); A.strictEqual(R.text(null), ""); A.strictEqual(R.text(undefined), ""); A.strictEqual(R.text(7), "7"); });
t("Im Programm stehen keine Bildzeichen in Platzhaltern oder Beschriftungen von Feldern", () => { const s = require("fs").readFileSync(require("path").join(__dirname, "../index.html"), "utf8"); (s.match(/(placeholder|aria-label|title)="[^"]*"/g) || []).forEach(x => A(!R.hatBild(x), x)); });
let f = 0; T.forEach(([n, g]) => { try { g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.message).slice(0, 300)); } }); console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0);
