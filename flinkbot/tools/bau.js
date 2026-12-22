#!/usr/bin/env node
/* Werkzeuge für die KI, die an FLINK-BOT baut. Sparen Lesen und Handgriffe.
   node flinkbot/tools/bau.js karte [wort]     alle Funktionen mit Datei, Zeile, Länge
   node flinkbot/tools/bau.js zeig NAME        nur diese eine Funktion
   node flinkbot/tools/bau.js wo "Text"        Fundstellen, kurz geschnitten
   node flinkbot/tools/bau.js test             alle schnellen Tests, nur Fehler und Summe
   node flinkbot/tools/bau.js version "7.1 Beta"   Nummer überall setzen, Offline-Speicher erneuern
   node flinkbot/tools/bau.js raus "Was ist neu"   prüfen, Werkbank-Kopie und Freigabe erneuern, speichern, hochladen, live vergleichen */
const fs = require("fs"), path = require("path"), { execFileSync: ex } = require("child_process"), D = path.join(__dirname, ".."), W = path.join(D, ".."), [was, a] = process.argv.slice(2);
const lies = f => fs.readFileSync(path.join(D, f), "utf8"), schreib = (f, t) => fs.writeFileSync(path.join(D, f), t), git = (...x) => ex("git", x, { cwd: W, encoding: "utf8" }).trim();
const DAT = ["index.html"].concat(fs.readdirSync(D).filter(f => /\.js$/.test(f)));
const fn = () => { const l = []; DAT.forEach(f => { const z = lies(f).split("\n"); z.forEach((s, i) => { const m = s.match(/^(?:async )?function (\w+)|^  ([A-Z]\w*\.\w+) = (?:async )?function/); if (!m) return; const e = s.match(/^\s*/)[0]; let n = i; if (!/[};]\s*$/.test(s) || (s.split("{").length > s.split("}").length)) { while (++n < z.length && !(z[n].startsWith(e + "}"))); } l.push({ n: m[1] || m[2], f, i, e: Math.min(n, z.length - 1), z }); }); }); return l; };
const T = {
  karte: () => fn().filter(x => !a || (x.n + x.f).toLowerCase().includes(a.toLowerCase())).forEach(x => console.log(x.f + ":" + (x.i + 1) + " " + x.n + " " + x.z.slice(x.i, x.e + 1).join("\n").length)),
  zeig: () => { const l = fn().filter(x => x.n === a || x.n.split(".")[1] === a); if (!l.length) throw new Error("nicht gefunden: " + a); l.forEach(x => console.log("// " + x.f + ":" + (x.i + 1) + "\n" + x.z.slice(x.i, x.e + 1).join("\n"))); },
  wo: () => DAT.forEach(f => lies(f).split("\n").forEach((s, i) => { const p = s.indexOf(a); if (p >= 0) console.log(f + ":" + (i + 1) + " …" + s.slice(Math.max(0, p - 60), p + a.length + 90).trim()); })),
  test: () => { let g = 0, s = 0; fs.readdirSync(path.join(D, "tests")).filter(f => /\.tests\.js$/.test(f)).forEach(f => { let o = "", c = 0; try { o = ex("node", [path.join(D, "tests", f)], { cwd: W, encoding: "utf8", stdio: "pipe" }); } catch (e) { c = 1; o = (e.stdout || "") + (e.stderr || ""); } const z = o.match(/(\d+) von (\d+)[^\n]*bestanden/); if (z) { g += +z[1]; s += +z[2]; } if (c) { process.exitCode = 1; console.log("✖ " + f + "\n" + o.split("\n").filter(x => /FAIL|Error/.test(x)).slice(0, 5).join("\n").slice(0, 900)); } }); console.log(g + " von " + s + " Tests bestanden"); },
  version: () => { const alt = lies("index.html").match(/VERSION = "([^"]+)"/)[1]; ["index.html", "stand.json", "handbuch.html"].forEach(f => schreib(f, lies(f).replace(f === "index.html" ? 'VERSION = "' + alt + '"' : alt, f === "index.html" ? 'VERSION = "' + a + '"' : a))); schreib("sw.js", lies("sw.js").replace(/flinkbot-v(\d+)/, (x, n) => "flinkbot-v" + (+n + 1))); console.log(alt + " → " + a); },
  raus: async () => {
    if (!a) throw new Error("Text fehlt"); const sw = lies("sw.js"), fehlt = [...lies("index.html").matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !sw.includes('"' + f + '"')); if (fehlt.length) throw new Error("fehlt offline in sw.js: " + fehlt);
    const v = lies("index.html").match(/VERSION = "([^"]+)"/)[1]; ["stand.json", "handbuch.html"].forEach(f => { if (!lies(f).includes(v)) throw new Error("Version fehlt in " + f); });
    const S = lies("schwarm.js"), P = lies("pruef.js"), G = lies("werkbank/Schwarm.gs"), kopf = G.split("\n").slice(0, 1).join("\n"), soll = kopf + "\n" + S + P, neu = !G.includes(S) || !G.includes(P); if (neu) { schreib("werkbank/Schwarm.gs", soll); }
    const lauf = (...x) => { try { return ex("node", x, { cwd: W, encoding: "utf8", stdio: "pipe" }); } catch (e) { throw new Error((e.stdout + e.stderr).split("\n").filter(z => /✖|FAIL|fehl|Error/i.test(z)).slice(0, 8).join("\n")); } };
    if (!neu) console.log(lauf("flinkbot/tools/bau.js", "test").trim().split("\n").pop()); ["--plan", "--portal"].forEach(x => console.log(lauf("flinkbot/tools/pruef.js", x).trim().split("\n").pop()));
    const plus = lies("../plan.json") && git("status", "--short"); if (plus) { git("add", "-A"); git("commit", "-qm", "FLINK-BOT " + v + ": " + a); }
    if (neu) { const c = git("rev-parse", "HEAD"), j = JSON.parse(lies("werkbank/freigabe.json")); j.commit = c; j.teile.forEach(t => { t.sha256 = require("crypto").createHash("sha256").update(lies("werkbank/" + t.datei)).digest("hex"); }); schreib("werkbank/freigabe.json", JSON.stringify(j, null, 1) + "\n"); console.log("Freigabe erneuert. Kurz-Commit in stand.json prüfen, dann nochmal raus."); return; }
    git("push", "-q", "origin", "HEAD:main"); /* Stoppt GitHub wegen eines Schlüssels: Datei weglassen, Schutz nie umgehen */ const dat = git("show", "--name-only", "--format=", "HEAD").split("\n").filter(f => f && fs.existsSync(path.join(W, f)) && !/^\.github|\/tests\/|\.gs$/.test(f)); let off = dat;
    for (let i = 0; i < 30 && off.length; i++) { await new Promise(r => setTimeout(r, 10000)); off = off.filter(f => { try { return !ex("curl", ["-sf", "https://atzelarry-design.github.io/" + encodeURI(f) + "?x=" + Date.now()], { maxBuffer: 1e8, stdio: "pipe" }).equals(fs.readFileSync(path.join(W, f))); } catch (e) { return true; } }); }
    console.log(off.length ? "NICHT live: " + off : "Live und gleich: " + dat.length + " Dateien, Version " + v); if (off.length) process.exitCode = 1;
  }
};
Promise.resolve().then(() => (T[was] || (() => console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].split("/*")[1].trim())))()).catch(e => { console.error("Halt: " + e.message); process.exit(1); });
