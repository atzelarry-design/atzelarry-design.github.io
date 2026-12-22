/* Tests: Oberfläche nach dem Entwurf vom 22.12. Start: node flinkbot/tests/design.tests.js
   Prüft die Logik (Modus-Vorsatz) und dass kein Knopf der neuen Flächen ins Leere zeigt. Das Aussehen prüft nur ein Auge. */
const A = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm"), T = [], t = (n, f) => T.push([n, f]);
const D = path.join(__dirname, ".."), html = fs.readFileSync(path.join(D, "index.html"), "utf8"), js = fs.readFileSync(path.join(D, "design.js"), "utf8");
const c = vm.createContext({}); vm.runInContext(js, c);
t("Modus setzt den Befehl davor, eigene Befehle und Leeres bleiben", () => {
  A.strictEqual(c.dsVorsatz("Wärmepumpen", "tief"), "/tief Wärmepumpen"); A.strictEqual(c.dsVorsatz("  Uhr ", "bau"), "/bau Uhr"); A.strictEqual(c.dsVorsatz("Rechnung", "haus"), "/haus Rechnung");
  A.strictEqual(c.dsVorsatz("/team x", "tief"), "/team x"); A.strictEqual(c.dsVorsatz("  ", "bau"), "  "); A.strictEqual(c.dsVorsatz("x", null), "x"); A.strictEqual(c.dsVorsatz("x", "gibtsnicht"), "x");
});
t("Jeder Modus führt zu einem Befehl, den die App kennt", () => {
  const namen = vm.runInContext("Object.keys(DS_MODI).map(function(k){ return DS_MODI[k].vor.trim().slice(1); })", c);
  namen.forEach(n => A(new RegExp('name: "' + n + '"').test(html) || new RegExp("\\|" + n + "\\||\\(" + n + "\\||\\|" + n + "\\)").test(html) || fs.readFileSync(path.join(D, "haus.js"), "utf8").includes("/" + n), n));
});
t("Kein Knopf im Blatt oder in der Steuerung zeigt ins Leere", () => {
  const stueck = html.slice(html.indexOf('<div id="d_schleier"'), html.indexOf('<div id="schleier"'));
  const alle = [html, js].concat(fs.readdirSync(D).filter(f => /\.js$/.test(f)).map(f => fs.readFileSync(path.join(D, f), "utf8"))).join("\n");
  const rufe = [...stueck.matchAll(/on(?:click|change)="([a-zA-Z]+)\(/g)].map(m => m[1]); A(rufe.length >= 15);
  rufe.forEach(f => A(new RegExp("function " + f + "\\(").test(alle), f + " fehlt"));
  [...js.matchAll(/\b(googleWechsel|sprechen|trainer|pult|werkzeuge|einst|sicherungLaden|berichtKopieren|sendenKlick|seite)\(/g)].forEach(m => A(new RegExp("function " + m[1] + "\\(").test(alle), m[1] + " fehlt"));
  ["d_blatt", "d_steuer", "d_schleier", "d_moduszeile", "d_modustext", "d_as", "d_t1", "d_t2", "d_info", "d_ver", "d_schutz", "d_googletext"].forEach(i => A(html.includes('id="' + i + '"'), i));
});
t("Schutz ist kein Schalter: Schleuse und Wächter lassen sich in der Steuerung nicht abschalten", () => {
  const st = html.slice(html.indexOf('<aside id="d_steuer"'), html.indexOf("</aside>", html.indexOf('<aside id="d_steuer"')));
  A.strictEqual((st.match(/type="checkbox"/g) || []).length, 1); A(/id="d_as"/.test(st)); A(!/type="password"/.test(st));
});
t("Senden läuft über den Modus, Design-Datei ist offline dabei", () => { A(html.includes('onclick="dsSenden()"')); A(html.includes('<script src="design.js">')); A(fs.readFileSync(path.join(D, "sw.js"), "utf8").includes('"design.js"')); });
let f = 0; T.forEach(([n, g]) => { try { g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.message).slice(0, 400)); } }); console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0);
