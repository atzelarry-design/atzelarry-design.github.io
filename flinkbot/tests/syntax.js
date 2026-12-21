/* Fehler-Immunsystem: jede Seite muss fehlerfrei lesbar sein (Anlass: Tippfehler in 0.8 hätte FLINK-BOT lahmgelegt). */
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
let fehler = 0;
for (const f of ["index.html", "selbsttest.html", "geraetetest.html", "gehirn.html", "gehirne.html", "gesamttest.html", "stand.html", "werkbank/einrichten.html"]) {
  const s = fs.readFileSync(path.join(__dirname, "..", f), "utf8"), re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g; let m, n = 0;
  while ((m = re.exec(s))) { n++; try { if (/module/.test(m[1])) { const t = path.join(os.tmpdir(), "fb_check_" + n + ".mjs"); fs.writeFileSync(t, m[2]); cp.execFileSync(process.execPath, ["--check", t], { stdio: "pipe" }); } else new vm.Script(m[2]); } catch (e) { fehler++; console.log("FEHLER " + f + " Skript " + n + ": " + String(e.stderr || e.message).slice(0, 300)); } }
  console.log("ok   " + f + " (" + n + " Skripte)");
}
process.exit(fehler ? 1 : 0);
