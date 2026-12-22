/* Tests für turbo-kern.js und die Einbau-Korrekturen in turbo.js. Start: node flinkbot/tests/turbo-kern.tests.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), D = path.join(__dirname, "..");
const lade = f => fs.readFileSync(path.join(D, f), "utf8");
function welt() {
  const m = {}, ls = { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
  const w = { localStorage: ls, FBKern: require("../kern.js"), Promise, Date, JSON, Math, Object, String, WeakMap };
  w.window = w; vm.createContext(w);
  vm.runInContext('function lies(k,s){var v=localStorage.getItem(k);return v===null?s:JSON.parse(v);} function schreib(k,v){localStorage.setItem(k,JSON.stringify(v));return true;}', w);
  vm.runInContext(lade("turbo-kern.js"), w); vm.runInContext(lade("turbo.js"), w);
  return w;
}
const gleich = (a, b, t) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(t + ": " + JSON.stringify(a)); };
const T = welt().FBTurbo, R = [{ id: "R001", text: "Preise immer in Euro angeben", gut: 1, schlecht: 0 }];
const tests = {
  "fester Teil bleibt gleich, Wechselndes steht vor der letzten Frage": () => {
    const v = [{ r: "user", t: "Hallo" }, { r: "bot", t: "Hi" }, { r: "user", t: "Was kostet das?" }];
    const a = T.kontext({ systemStatisch: "S", playbook: R, verlauf: v, lern: "L1" }), b = T.kontext({ systemStatisch: "S", playbook: R, verlauf: v, lern: "L2" });
    gleich(a.system, b.system, "System ändert sich"); if (/L1|Heute ist/.test(a.system)) throw new Error("Wechselndes im System");
    if (!/L1[\s\S]*Was kostet das\?$/.test(a.contents[2].parts[0].text)) throw new Error("Kontext nicht vor der Frage");
    gleich(a.contents[0].parts[0].text, "Hallo", "alte Nachricht verändert");
  },
  "ähnliche Regeln werden zusammengelegt, schlechte entfernt": () => {
    let p = T.aceMerge([], ["Preise immer in Euro angeben bitte"]); p = T.aceMerge(p, ["Preise immer in Euro angeben"]); gleich([p.length, p[0].gut], [1, 2], "nicht zusammengelegt");
    p[0].schlecht = 3; gleich(T.aceMerge(p, []).length, 0, "schlechte Regel bleibt");
  },
  "Bewertung trifft nur die genannten Regeln": () => { const p = T.aceWerten(R.concat([{ id: "R002", text: "x", gut: 1, schlecht: 0 }]), ["R001"], false); gleich([p[0].schlecht, p[1].schlecht], [1, 0], "falsch gezählt"); },
  "neue Korrektur ersetzt die alte, auch wenn sie das Gegenteil sagt": () => {
    const w = welt(); w.turboRegel("Bei Preisen immer die Quelle und das heutige Datum nennen"); w.turboRegel("Bei Preisen nie die Quelle und das heutige Datum nennen");
    const p = w.turboRegeln(); gleich(p.length, 1, "zwei Regeln"); if (!/ nie /.test(p[0].text)) throw new Error("alte Regel blieb: " + p[0].text);
  },
  "vergiss entfernt auch die Regel": () => { const w = welt(); w.turboRegel("Preise immer in Euro angeben"); w.turboRegel("Antworten ohne Tabellen schreiben"); w.turboVergiss("Preise Euro"); gleich(w.turboRegeln().map(r => r.text), ["Antworten ohne Tabellen schreiben"], "nicht vergessen"); },
  "👎 zählt nur bei passender Frage": () => { const w = welt(); w.turboRegel("Preise immer in Euro angeben"); gleich(w.turboPassend("Wie wird das Wetter morgen?"), [], "unpassend gewertet"); gleich(w.turboPassend("Kannst du die Preise in Euro sagen?").length, 1, "passend nicht erkannt"); },
  "Assistent bleibt der Standard-Kopf vor Schwarm, Team und Fachgehirnen": () => { const s = lade("index.html"), a = s.indexOf("asKann() && !sm"), b = s.indexOf("else if(fach) lauf"); if (a < 0 || b < 0 || a > b) throw new Error("Reihenfolge geändert"); }
};
let ok = 0, n = 0;
for (const [name, f] of Object.entries(tests)) { n++; try { f(); ok++; console.log("ok   " + name); } catch (e) { console.log("FAIL " + name + " - " + e.message); } }
console.log("\n" + ok + " von " + n + " Tests bestanden"); process.exit(ok === n ? 0 : 1);
