/* Fehler-Immunsystem: jede Seite muss fehlerfrei lesbar sein (Anlass: Tippfehler in 0.8 hätte FLINK-BOT lahmgelegt). */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fehler = 0;
for (const f of ["index.html", "selbsttest.html", "geraetetest.html", "gehirn.html"]) {
  const s = fs.readFileSync(path.join(__dirname, "..", f), "utf8"), re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g; let m, n = 0;
  while ((m = re.exec(s))) { n++; try { if (/module/.test(m[1])) new vm.SourceTextModule ? 0 : 0; else new vm.Script(m[2]); } catch (e) { fehler++; console.log("FEHLER " + f + " Skript " + n + ": " + e.message); } }
  console.log("ok   " + f + " (" + n + " Skripte)");
}
process.exit(fehler ? 1 : 0);
