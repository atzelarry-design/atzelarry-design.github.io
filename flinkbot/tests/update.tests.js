/* Tests: Ein Update-Knopf (update.js). Start: node flinkbot/tests/update.tests.js */
const A = require("assert"), U = require("../update.js"), fs = require("fs"), path = require("path"), T = [], t = (n, f) => T.push([n, f]);
const lager = (folge, erg) => { let i = 0; const ruf = []; return { ruf, naechster: () => folge[Math.min(i, folge.length - 1)], team: async o => { ruf.push("team" + (o.handy ? "+handy" : "")); i++; return (erg && erg.team) || { zeilen: ["Kandidat abgegeben."] }; }, gegenprobe: async () => { ruf.push("gegenprobe"); i++; return (erg && erg.gegenprobe) || { zeilen: ["Übernommen."] }; } }; };
t("Ein Tipp: üben, nachprüfen, fertig", async () => { const L = lager(["team", "gegenprobe", "ruhe"]), m = [], e = await U.runden(L, { melde: x => m.push(x), handy: true }); A.deepStrictEqual(L.ruf, ["team+handy", "gegenprobe"]); A.strictEqual(e.ruhe, true); A.strictEqual(m.length, 2); A(/Geübt: Kandidat[\s\S]*Nachgeprüft: Übernommen[\s\S]*Fertig\./.test(U.bericht(e, false))); });
t("Mehrere Runden, aber das Handy-Gehirn übt nur einmal, und nie endlos", async () => { const L = lager(["team", "gegenprobe", "team", "gegenprobe", "team", "gegenprobe", "team", "gegenprobe", "team"]), e = await U.runden(L, { handy: true, max: 4 }); A.deepStrictEqual(L.ruf, ["team+handy", "gegenprobe", "team", "gegenprobe"]); A.strictEqual(e.ruhe, false); });
t("Geht es nicht weiter, hört es auf statt zu kreisen", async () => { const L = lager(["team", "team", "team"]); await U.runden(L, {}); A.deepStrictEqual(L.ruf, ["team"]); });
t("Fehler und Anhalten werden ehrlich gemeldet, nichts wird schöngeredet", async () => {
  let e = await U.runden(lager(["team", "gegenprobe", "ruhe"], { team: { zeilen: [], fehler: "Kein Netz" } }), {}); A.strictEqual(e.fehler, "Kein Netz"); A(/Nicht fertig geworden: Kein Netz/.test(U.bericht(e, null))); A(/ließ sich gerade nicht prüfen/.test(U.bericht(e, null)));
  const sig = { aborted: false }, L = lager(["team", "gegenprobe", "ruhe"]); L.team = async () => { sig.aborted = true; return { zeilen: [] }; }; e = await U.runden(L, { signal: sig }); A.strictEqual(e.stopp, true); A(/Angehalten/.test(U.bericht(e, false)));
  e = await U.runden(lager(["ruhe"]), {}); A.deepStrictEqual(e.log, []); A(/nichts mehr besser/.test(U.bericht(e, true)) && /Neue Programm-Fassung/.test(U.bericht(e, true)));
});
t("Fassung wird aus der Offline-Hülle gelesen; Startseite führt zu FLINK-BOT, die alte Schaltzentrale ist noch da", () => {
  A.strictEqual(U.fassung('const NAME = "flinkbot-v71";'), 71); A.strictEqual(U.fassung(""), 0); A(U.fassung(fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8")) > 60);
  const w = path.join(__dirname, "../.."), start = fs.readFileSync(path.join(w, "index.html"), "utf8"); A(/location\.replace\(/.test(start) && /flinkbot\//.test(start) && start.length < 2000);
  A(fs.readFileSync(path.join(w, "zentrale-alt.html"), "utf8").includes("RHYMETIME Zentrale"));
  const app = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"); A(/onclick="update\(true\)">Update</.test(app) && /id="up_knopf"/.test(app));
});
(async () => { let f = 0; for (const [n, g] of T) { try { await g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.message).slice(0, 300)); } } console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0); })();
