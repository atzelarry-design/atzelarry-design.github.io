#!/usr/bin/env node
/* PRÜF im Labor: rechnet Prüfzeilen gegen den Arbeitsstand des Repos nach. Für jede KI mit Repo-Zugriff – ein Befehl statt Nachdenken.
   node flinkbot/tools/pruef.js 'repo flinkbot/llms.txt hat "KISTATUS"; test lader.tests.js'    einzelne Behauptung(en) prüfen
   node flinkbot/tools/pruef.js --plan      Plan hakt sich selbst ab (Schritte mit Prüfzeile „p“ in plan.json)
   node flinkbot/tools/pruef.js --portal    KI-Portal und Wissen gegen den Code prüfen (flinkbot/pruef/*.txt)
   Endet mit Code 0, wenn alles stimmt. */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const P = require("../pruef.js"), ROOT = path.join(__dirname, "..", "..");
function welt(extra) {
  const tests = {};
  return Object.assign({
    lies: (ort, pfad) => { if (ort !== "repo") return undefined; const f = path.join(ROOT, pfad); if (!f.startsWith(ROOT + path.sep)) return null; try { return fs.statSync(f).isFile() ? fs.readFileSync(f, "utf8") : null; } catch (e) { return null; } },
    sha: (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex"),
    test: (name) => { if (!(name in tests)) { const f = path.join(ROOT, "flinkbot", "tests", name); if (!fs.existsSync(f)) return (tests[name] = null); try { cp.execFileSync(process.execPath, [f], { stdio: "pipe", timeout: 120000 }); tests[name] = true; } catch (e) { tests[name] = false; } } return tests[name]; }
  }, extra || {});
}
/* Datei mit Prüfzeilen: „# Kommentar“ und Leerzeilen zählen nicht. Zeile „Text | Prüfzeile“ = Wissenssatz mit eigener Prüfung. */
function dateiPruefen(datei, k) {
  const raus = [];
  fs.readFileSync(datei, "utf8").replace(/\r/g, "").split("\n").forEach((z, i) => {
    if (!z.trim() || /^\s*#/.test(z)) return;
    const t = z.lastIndexOf(" | "), satz = t >= 0 ? z.slice(0, t).trim() : "", pz = t >= 0 ? z.slice(t + 3) : z;
    raus.push({ zeile: i + 1, satz, e: P.alle(pz, k) });
  });
  return raus;
}
/* Plan hakt sich selbst ab: ein Schritt mit „p“ wird nachgerechnet. Stimmt alles, steht er mindestens auf „lauf“ (🟡 gebaut und
   vom Prüfer bestätigt). „fertig“ (✅) vergibt weiterhin nur Atze als Abnehmer. Das Etikett „b“ zeigt das Prüfergebnis. */
function planPruefen(plan, k) {
  let n = 0, gut = 0; const liste = [];
  plan.etappen.forEach((e) => e.schritte.forEach((s) => {
    if (!s.p) return; n++;
    const r = P.alle(s.p, k); s.b = r.kurz;
    if (r.ok) { gut++; if (s.s === "offen") s.s = "lauf"; }
    liste.push({ id: s.id, kurz: r.kurz, gruende: r.gruende });
  }));
  return { n, gut, liste };
}
module.exports = { welt, dateiPruefen, planPruefen, ROOT };
if (require.main === module) {
  const a = process.argv.slice(2); let rot = 0;
  if (a[0] === "--plan") {
    const f = path.join(ROOT, "plan.json"), plan = JSON.parse(fs.readFileSync(f, "utf8")), r = planPruefen(plan, welt());
    r.liste.forEach((x) => { console.log(x.kurz + "  " + x.id + (x.gruende.length ? "\n     " + x.gruende.join("\n     ") : "")); });
    fs.writeFileSync(f, JSON.stringify(plan, null, 1) + "\n"); console.log(r.gut + " von " + r.n + " Plan-Schritten mit Prüfzeile bestätigt"); rot = 0;
  } else if (a[0] === "--portal") {
    const dir = path.join(ROOT, "flinkbot", "pruef"), k = welt(); let n = 0;
    fs.readdirSync(dir).filter((x) => /\.txt$/.test(x)).sort().forEach((d) => dateiPruefen(path.join(dir, d), k).forEach((x) => { n++; if (!x.e.ok) { rot++; console.log("✗ " + d + ":" + x.zeile + " " + (x.satz || "") + "\n     " + x.e.gruende.join("\n     ")); } }));
    console.log((n - rot) + " von " + n + " Wissens- und Portal-Zeilen stimmen");
  } else if (a.length) {
    const r = P.alle(a.join(" "), welt()); console.log(r.kurz); r.gruende.forEach((g) => console.log("  " + g)); rot = r.ok ? 0 : 1;
  } else { console.log("Aufruf: node flinkbot/tools/pruef.js '<Prüfzeilen>' | --plan | --portal"); }
  process.exit(rot ? 1 : 0);
}
