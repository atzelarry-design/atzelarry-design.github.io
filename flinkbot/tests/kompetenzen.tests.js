/* Kompetenz-Bibliothek: jede Kompetenz ist nur aktiv, wenn ihr Prüffall die eigene Abnahme besteht. */
const fs = require("fs"), path = require("path"), P = require("../pruef.js"), D = path.join(__dirname, "..", "kompetenzen");
let ok = 0, n = 0; const t = (x, b) => { n++; if (b) ok++; else console.log("FEHLT: " + x); };
const lies = (f) => { const k = {}; fs.readFileSync(path.join(D, f), "utf8").split("\n").forEach((z) => { const i = z.indexOf("|"); if (i > 0) k[z.slice(0, i)] = z.slice(i + 1).replace(/\\n/g, "\n"); }); return k; };
const liste = fs.readdirSync(D).filter((f) => f.endsWith(".md") && f !== "README.md");
t("mindestens 2 Kompetenzen", liste.length >= 2);
liste.forEach((f) => { const k = lies(f);
  t(f + ": alle Felder", ["ZWECK", "ART", "FORMAT", "GRENZEN", "ABNAHME", "PRUEFFALL", "QUELLE"].every((x) => k[x]));
  const e = P.alle(k.ABNAHME || "", { text: k.PRUEFFALL, quelle: k.QUELLE });
  t(f + ": Prüffall besteht die eigene Abnahme (" + e.kurz + ")", e.ok);
  const schlecht = P.alle(k.ABNAHME || "", { text: "Nur ein Satz ohne Form, erfunden 9999.", quelle: k.QUELLE });
  t(f + ": Abnahme lehnt Schrott ab", !schlecht.ok);
});
console.log(ok + " von " + n + " Kompetenz-Tests bestanden"); process.exit(ok === n ? 0 : 1);
