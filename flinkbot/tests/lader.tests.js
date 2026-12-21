/* Prüft den Lader: lädt nur bei richtigem Fingerabdruck, danach laufen die echten Werkbank-Funktionen. */
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const W = path.join(__dirname, "..", "werkbank"); let ok = 0, n = 0; const t = (x, b) => { n++; if (b) ok++; else console.log("FEHLT: " + x); };
function welt(faelschen) {
  const props = {}, rufe = [];
  const ctx = { JSON, Date, Math, Object, String, Array, Error, RegExp, encodeURIComponent, Buffer, console,
    CacheService: { getScriptCache: () => ({ get: () => null, put: () => {} }) },
    UrlFetchApp: { fetch: (u) => { rufe.push(u); const d = u.split("/").pop(); let c = fs.readFileSync(path.join(W, d), "utf8"); if (faelschen && d === "Werkbank.gs") c += "\n// böse"; return { getResponseCode: () => 200, getContentText: () => c }; } },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, formatDate: () => "2026-12-21 09:30", computeDigest: (a, s) => Array.from(crypto.createHash("sha256").update(s, "utf8").digest()).map((b) => (b > 127 ? b - 256 : b)) },
    ContentService: { createTextOutput: (s) => ({ s }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => false, releaseLock: () => {} }) }
  };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(W, "Lader.gs"), "utf8"), ctx); return { ctx, rufe };
}
const lader = fs.readFileSync(path.join(W, "Lader.gs"), "utf8");
for (const d of ["Schwarm.gs", "Werkbank.gs"]) { const h = crypto.createHash("sha256").update(fs.readFileSync(path.join(W, d), "utf8"), "utf8").digest("hex"); t("Fingerabdruck im Lader aktuell: " + d, lader.includes(h)); }
let { ctx, rufe } = welt(false);
t("Takt läuft über die echte Werkbank (Sperre greift)", ctx.takt() === "läuft schon");
t("Lädt fest genagelte Fassung", rufe.every((u) => /\/[0-9a-f]{40}\/flinkbot\/werkbank\//.test(u)) && rufe.length === 2);
t("Zweiter Aufruf lädt nicht neu", (ctx.takt(), rufe.length === 2));
({ ctx } = welt(true)); let fehler = "";
try { ctx.takt(); } catch (e) { fehler = e.message; }
t("Gefälschter Code wird abgelehnt", /Fingerabdruck falsch/.test(fehler) && !ctx.WB_VERSION);
const seite = fs.readFileSync(path.join(W, "einrichten.html"), "utf8"), pre = (seite.match(/<pre id="lader">([\s\S]*?)<\/pre>/) || [])[1] || "";
const roh = pre.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
t("Einrichtungsseite zeigt genau den aktuellen Lader", roh.trim() === lader.trim());
t("Lader enthält keine Schlüsselmuster", !/AIza|sk-|gsk_|ya29/.test(lader));
console.log(ok + " von " + n + " Lader-Tests bestanden"); process.exit(ok === n ? 0 : 1);
