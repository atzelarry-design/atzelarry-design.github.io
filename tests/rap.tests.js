/* Tests: Rap-Automat (rap/). Start: node tests/rap.tests.js */
const A = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "../rap"), T = [], t = (n, f) => T.push([n, f]), lies = f => fs.readFileSync(path.join(R, f), "utf8");
const welt = () => { const c = vm.createContext({ console, setTimeout, TextDecoder, AbortController }); c.self = c; c.window = c; c.FBAs = require("../rap/anbindung.js"); c.lager = {}; c.localStorage = { getItem: k => k in c.lager ? c.lager[k] : null }; ["laut.js", "ohr.js", "suche.js", "gehirn.js", "analyse.js", "hirn.js"].forEach(f => vm.runInContext(lies(f), c)); return c; };
const W = welt(), O = W.Ohr;
const strom = teile => ({ ok: true, status: 200, text: async () => "data: " + JSON.stringify({ candidates: [{ content: { parts: teile } }] }) + "\n" }), nein = (s, m) => ({ ok: false, status: s, text: async () => JSON.stringify({ error: { message: m } }), json: async () => ({ error: { message: m } }) });
const modelle = { ok: true, status: 200, json: async () => ({ models: [{ name: "models/gemini-9.1-flash" }, { name: "models/gemini-9.0-flash" }] }) };
t("Das Ohr: gute Reime ja, falsche nein", () => {
  for (const [a, b] of [["Wackelkontakt", "Schnacker vom Amt"], ["Wackelkontakt", "Jacke versackt"], ["Hosenstall", "ohne Knall"]]) A(O.urteil(a, b).stufe, a + " / " + b);
  for (const [a, b] of [["Wackelkontakt", "Hundefutter"], ["Lohn", "dein Lohn"], ["Wasserfall", "Tasse voll"]]) A(!O.urteil(a, b).stufe, a + " / " + b);
  A(O.urteil("Lohn", "Stundenlohn").note <= 78, "gleiches Endstück steht nie ganz oben");
});
t("Suche findet Reime im echten Wortschatz", () => { for (const n of ["frech", "woerter", "saetze"]) W.Suche.setzen(n, JSON.parse(lies("daten/" + n + ".json"))); const e = W.Suche.suche({ ziel: "Wackelkontakt", spanne: 4 }); A(e.woerter.liste.length > 3 && e.saetze.liste.length > 0); });
t("Das Gehirn fragt das Ohr und liefert dann die Antwort", async () => {
  const c = welt(), ruf = []; c.lager.fb_key = '"g"'; let n = 0; c.fetch = async (u, o) => { if (/pageSize/.test(u)) return modelle; ruf.push(JSON.parse(o.body)); return n++ ? strom([{ text: '{"beste":["Schnacker vom Amt"]}' }]) : strom([{ functionCall: { name: "ohr", args: { vorschlaege: ["Schnacker vom Amt", "Quatsch"] } }, thoughtSignature: "s1" }]); };
  const da = [], o = { ziel: "Wackelkontakt", spanne: 4 }, e = await c.Hirn.ruf(c.Gehirn.reimAuftrag(o), { tools: [c.Gehirn.reimWerkzeug(o, x => da.push(x.t))] });
  A.strictEqual(e.modell, "gemini-9.1-flash"); A.strictEqual(JSON.stringify(da), '["Schnacker vom Amt"]'); A(/NEIN/.test(ruf[1].contents[2].parts[0].functionResponse.response.result)); A.strictEqual(ruf[1].contents[1].parts[0].thoughtSignature, "s1");
});
t("Ist ein Modell voll, kommt das nächste; ist alles voll, steht es ehrlich da", async () => {
  const c = welt(); c.lager.fb_key = '"g"'; c.fetch = async u => /pageSize/.test(u) ? modelle : /9\.1/.test(u) ? nein(429, "per day") : strom([{ text: "ok" }]); A.strictEqual((await c.Hirn.ruf("x", {})).modell, "gemini-9.0-flash");
  c.fetch = async () => nein(429, "voll"); await A.rejects(c.Hirn.ruf("x", {}), e => e.code === "voll");
});
t("Kein Zugang und falscher Zugang werden unterschieden, der Ersatz springt ein", async () => {
  const c = welt(); await A.rejects(c.Hirn.ruf("x", {}), e => e.code === "kein_schluessel"); c.lager.fb_key = '"g"'; c.fetch = async () => nein(400, "API key not valid"); await A.rejects(c.Hirn.ruf("x", {}), e => e.code === "schluessel_falsch");
  c.lager.fb_key_or = '"o"'; c.fetch = async u => /openrouter/.test(u) ? { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "ersatz" } }] }) } : nein(400, "API key not valid"); A.strictEqual((await c.Hirn.ruf("x", {})).text, "ersatz");
});
t("Anhalten hält wirklich an", async () => { const c = welt(), a = new AbortController(); c.lager.fb_key = '"g"'; let n = 0; c.fetch = async u => { if (/pageSize/.test(u)) return modelle; n++; a.abort(); const e = new Error("x"); e.name = "AbortError"; throw e; }; await A.rejects(c.Hirn.ruf("x", { signal: a.signal })); A.strictEqual(n, 1); });
t("Ohne Konto: erst nach Zustimmung; das Ohr urteilt, das Gehirn bessert einmal nach", async () => {
  const c = welt(), b = []; c.fetch = async (u, o) => { b.push([u, JSON.parse(o.body)]); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: b.length === 1 ? '{"beste":["Quatsch mit Soße"]}' : '{"beste":["Schnacker vom Amt"]}' } }] }) }; };
  await A.rejects(c.Hirn.ruf("x", {}), e => e.code === "kein_schluessel"); A.strictEqual(b.length, 0); c.lager.rap_frei = '"ja"';
  const o = { ziel: "Wackelkontakt", spanne: 4 }, e = await c.Hirn.ruf("x", { tools: [c.Gehirn.reimWerkzeug(o, () => { })] }); A(/ovh/.test(b[0][0]) && /NEIN/.test(b[1][1].messages[2].content) && /Schnacker/.test(e.text));
});
t("Analyse: Reimschema, längster Reim, Alleinstehende, Ausreißer, gleiches Endwort", () => {
  const r = W.Analyse.lies("[Part]\nDigga, dein Verstand hat einen Wackelkontakt\nDein Vater ist im Rathaus nur der Schnacker vom Amt\nIch fress die Bratwurst kalt auf dem Balkon\nUnd du kriegst den Applaus nur vom Telefon\n\nMein Hund ist weg"), z = r.zeilen;
  A.strictEqual(z.map(x => x.buchst).join(""), "AABB–"); A(z[1].n >= 4); A(r.bericht.tipps.some(x => /Zeile 5 reimt/.test(x.t))); A.strictEqual(r.bericht.quote, 80);
  A(W.Analyse.lies("Ich geh nach Haus\nDu gehst nach Haus").bericht.tipps.some(x => /dasselbe Wort/.test(x.t))); A.strictEqual(W.Analyse.tempo(12, 90), 4.5); A.strictEqual(W.Analyse.lies("").zeilen.length, 0);
});
t("Eigene App: alles in der Offline-Hülle, nichts Privates, keine Emojis", () => {
  const sw = lies("sw.js"), html = lies("index.html"); [...html.matchAll(/<script src="([^"]+)"/g)].forEach(m => A(sw.includes('"' + m[1] + '"') && fs.existsSync(path.join(R, m[1])), m[1])); const m = JSON.parse(lies("manifest.webmanifest")); A.strictEqual(m.display, "standalone"); m.icons.forEach(i => A(fs.existsSync(path.join(R, i.src))));
  A(!/REIM_BIBLIOTHEK|nutzer:/.test(lies("laut.js"))); for (const f of ["app.js", "gehirn.js", "index.html", "hirn.js", "analyse.js"]) A(!/[Cc]laude|\p{Extended_Pictographic}/u.test(lies(f)), f);
});
(async () => { let f = 0; for (const [n, g] of T) { try { await g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.stack).slice(0, 400)); } } console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0); })();
