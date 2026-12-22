/* Tests: Eigene Gehirne (eigen.js). Das Handy-Gehirn ist hier nachgestellt: belegt wird die Technik (Schlange, Vorrang, Ruhe), nicht die Güte der Antworten.
   Start: node flinkbot/tests/eigen.tests.js */
const A = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm"), T = [], t = (n, f) => T.push([n, f]);
function welt(mehr) {
  const sp = {}, w = Object.assign({ Promise, Date, Math, JSON, String, Error, setTimeout, console, sp, LAUF: null, LOKAL: null, HANDY_DA: false, navigator: { onLine: true, gpu: null }, addEventListener: () => {}, rufe: [], langsam: 0 }, mehr || {});
  w.window = w; vm.createContext(w);
  vm.runInContext('function lies(k,s){return k in sp?sp[k]:s;} function schreib(k,v){sp[k]=v;} function lokalStart(){return Promise.resolve(LOKAL);} function strom(e,msgs,max,bei){rufe.push(msgs);return new Promise(function(ok){setTimeout(function(){ok(e.halt?"":"Antwort");e.halt=false;},langsam);});}', w);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../eigen.js"), "utf8"), w);
  return w;
}
const gehirn = () => ({ halt: false, interruptGenerate() { this.halt = true; } });
t("Bereit nur mit eigenem Gehirn und eingeschaltetem Schalter", () => { const w = welt(); A.strictEqual(vm.runInContext("eigenBereit()", w), false); w.LOKAL = gehirn(); A.strictEqual(vm.runInContext("eigenBereit()", w), true); w.sp.fb_eigen = false; A.strictEqual(vm.runInContext("eigenBereit()", w), false); w.sp.fb_eigen = true; w.LOKAL = null; w.HANDY_DA = true; A.strictEqual(vm.runInContext("eigenBereit()", w), false, "ohne WebGPU kein eigenes Gehirn"); w.navigator.gpu = {}; A.strictEqual(vm.runInContext("eigenBereit()", w), true); });
t("Lange Aufträge behalten Anfang und Ende", () => { const w = welt(), k = vm.runInContext("eigenKuerzen", w); A.strictEqual(k("kurz"), "kurz"); const l = k("A".repeat(8000) + "B".repeat(8000), 9000); A(l.length < 9100 && l.startsWith("AAAA") && l.endsWith("BBBB") && /gekürzt/.test(l)); });
t("Nie zwei Rechnungen zugleich", async () => { const w = welt({ langsam: 15 }); w.LOKAL = gehirn(); const r = vm.runInContext("eigenRuf", w); await Promise.all([1, 2, 3, 4].map(i => r("S", "Auftrag " + i))); A.strictEqual(w.rufe.length, 4); A.strictEqual(vm.runInContext("EIGEN_ZAHL.max", w), 1); });
t("Das Gespräch überholt Wartendes und unterbricht Laufendes", async () => {
  const w = welt({ langsam: 40 }); w.LOKAL = gehirn(); const r = vm.runInContext("eigenRuf", w), d = vm.runInContext("eigenDran", w), folge = [];
  const h1 = r("S", "eins").then(() => folge.push("h1"), e => folge.push("h1 weg: " + e.message)), h2 = r("S", "zwei").then(() => folge.push("h2"), e => folge.push("h2 weg"));
  await new Promise(x => setTimeout(x, 10)); const g = d(() => { folge.push("gespräch"); return 1; }, true);
  await Promise.all([h1, h2, g]); A.deepStrictEqual(folge, ["h1 weg: Das Gespräch geht vor", "gespräch", "h2"]);
});
t("Liegt das Handy still, ruht das Gehirn. Ein Start weckt es", async () => {
  const w = welt(); w.LOKAL = gehirn(); const r = vm.runInContext("eigenRuf", w); vm.runInContext("EIGEN.tipp = Date.now() - 600000", w);
  await A.rejects(r("S", "x"), /ruht/); A.strictEqual(w.rufe.length, 0);
  w.LAUF = {}; A.strictEqual(await r("S", "x"), "Antwort"); w.LAUF = null; w.PB = { an: true }; A.strictEqual(await r("S", "x"), "Antwort");
});
t("Abbruch und leere Antwort werden gemeldet, die Schlange läuft weiter", async () => {
  const w = welt({ langsam: 20 }); w.LOKAL = gehirn(); const r = vm.runInContext("eigenRuf", w), sig = { aborted: false, l: [], addEventListener(k, f) { this.l.push(f); }, removeEventListener() {} };
  const p = r("S", "x", 0.2, sig); await new Promise(x => setTimeout(x, 5)); sig.aborted = true; sig.l.forEach(f => f());
  await A.rejects(p, e => e.name === "AbortError"); A.strictEqual(await r("S", "y"), "Antwort");
});
t("Im Programm: eigenes Gehirn steht vor allen Internet-Gehirnen, Bilder bleiben ausgenommen", () => { const s = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), a = s.indexOf("if(eigen){"), b = s.indexOf("else if(googleAn()"); A(a > 0 && b > a, "Reihenfolge"); A(/eigenBereit\(\) && !\(anh && \(anh\.daten \|\| anh\.bilder\)\)\) return eigenFrage/.test(s)); A(/if\(m\.anbieter === "handy"\) return eigenRuf/.test(s)); });
(async () => { let f = 0; for (const [n, g] of T) { try { await g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.message).slice(0, 300)); } } console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0); })();
