/* Prüft den Lader 2: holt die Freigabe, lädt nur bei richtigem Fingerabdruck, fällt sicher auf die eingebaute Fassung zurück. */
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const W = path.join(__dirname, "..", "werkbank"); let ok = 0, n = 0; const t = (x, b) => { n++; if (b) ok++; else console.log("FEHLT: " + x); };
const sha = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
function welt(o) {
  o = o || {}; const props = Object.assign({}, o.props || {}), rufe = [];
  const ctx = { JSON, Date, Math, Object, String, Array, Error, RegExp, encodeURIComponent, Buffer, console,
    CacheService: { getScriptCache: () => ({ get: (k) => (o.cache && k in o.cache ? o.cache[k] : null), put: (k, v) => { if (o.cache) o.cache[k] = v; }, remove: (k) => { if (o.cache) delete o.cache[k]; } }) },
    UrlFetchApp: { fetch: (u) => { rufe.push(u); const d = u.split("/").pop();
      if (d === "freigabe.json") { if (o.freigabe === 404) return { getResponseCode: () => 404, getContentText: () => "" }; const c = o.freigabe !== undefined ? o.freigabe : fs.readFileSync(path.join(W, d), "utf8"); return { getResponseCode: () => 200, getContentText: () => c }; }
      let c = fs.readFileSync(path.join(W, d), "utf8"); if (o.faelschen && d === "Werkbank.gs") c += "\n// böse"; return { getResponseCode: () => 200, getContentText: () => c }; } },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, formatDate: () => "2026-12-21 09:30", computeDigest: (a, s) => Array.from(crypto.createHash("sha256").update(s, "utf8").digest()).map((b) => (b > 127 ? b - 256 : b)) },
    ContentService: { createTextOutput: (s) => ({ s }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => false, releaseLock: () => {} }) }
  };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(W, "Lader.gs"), "utf8"), ctx); return { ctx, rufe };
}
const lader = fs.readFileSync(path.join(W, "Lader.gs"), "utf8"), fg = JSON.parse(fs.readFileSync(path.join(W, "freigabe.json"), "utf8"));
for (const d of ["Schwarm.gs", "Werkbank.gs"]) t("Freigabe hat aktuellen Fingerabdruck: " + d, fg.teile.some((x) => x.datei === d && x.sha256 === sha(fs.readFileSync(path.join(W, d), "utf8"))));
t("Freigabe: Commit hat 40 Zeichen", /^[0-9a-f]{40}$/.test(fg.commit));
let { ctx, rufe } = welt({ cache: {} }); /* wie in Apps Script: Freigabe 10 Min. zwischengespeichert */
t("Takt läuft über die echte Werkbank (Sperre greift)", /läuft schon/.test(ctx.takt()));
t("Lädt die freigegebene Fassung", rufe[0].endsWith("/main/flinkbot/werkbank/freigabe.json") && rufe.slice(1).every((u) => u.includes("/" + fg.commit + "/flinkbot/werkbank/")) && rufe.length === 3);
t("Zweiter Aufruf lädt nicht neu", (ctx.takt(), rufe.length === 3));
({ ctx } = welt({ faelschen: true })); let fehler = "";
try { ctx.takt(); } catch (e) { fehler = e.message; }
t("Gefälschter Code wird abgelehnt", /Fingerabdruck falsch/.test(fehler) && !ctx.WB_VERSION);
const eingebaut = lader.match(/commit: "([0-9a-f]{40})"/)[1];
({ ctx, rufe } = welt({ freigabe: 404 })); try { ctx.takt(); } catch (e) {}
t("Freigabe fehlt: eingebaute Fassung", rufe.slice(1).every((u) => u.includes("/" + eingebaut + "/")));
({ ctx, rufe } = welt({ freigabe: "{kaputt" })); try { ctx.takt(); } catch (e) {}
t("Freigabe kaputt: eingebaute Fassung", rufe.slice(1).every((u) => u.includes("/" + eingebaut + "/")));
({ ctx, rufe } = welt({ freigabe: JSON.stringify({ commit: fg.commit, teile: [{ datei: "../böse.gs", sha256: "a".repeat(64) }, fg.teile[1]] }) })); try { ctx.takt(); } catch (e) {}
t("Freigabe mit fremdem Dateinamen: eingebaute Fassung", rufe.slice(1).every((u) => u.includes("/" + eingebaut + "/") && !u.includes("böse")));
({ ctx, rufe } = welt({ freigabe: JSON.stringify({ commit: fg.commit, teile: [fg.teile[0], { datei: "Werkbank.gs", sha256: "b".repeat(64) }] }) })); fehler = "";
try { ctx.takt(); } catch (e) { fehler = e.message; }
t("Freigabe mit falschem Fingerabdruck: nichts läuft", /Fingerabdruck falsch/.test(fehler) && !ctx.WB_VERSION);
({ ctx, rufe } = welt({ props: { LADER: "fest" } })); try { ctx.takt(); } catch (e) {}
t("LADER=fest: keine Freigabe geholt", !rufe.some((u) => u.includes("freigabe.json")) && rufe.every((u) => u.includes("/" + eingebaut + "/")));
const seite = fs.readFileSync(path.join(W, "einrichten.html"), "utf8"), pre = (seite.match(/<pre id="lader">([\s\S]*?)<\/pre>/) || [])[1] || "";
const roh = pre.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
t("Einrichtungsseite zeigt genau den aktuellen Lader", roh.trim() === lader.trim());
t("Lader enthält keine Schlüsselmuster", !/AIza|sk-|gsk_|ya29/.test(lader + JSON.stringify(fg)));
console.log(ok + " von " + n + " Lader-Tests bestanden"); process.exit(ok === n ? 0 : 1);
