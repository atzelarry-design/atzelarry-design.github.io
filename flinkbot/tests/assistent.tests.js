/* Tests: Assistent (ein Gehirn mit Werkzeugen). Start: node flinkbot/tests/assistent.tests.js
   Die Anbieter sind hier nachgestellt. Das belegt die Technik (Schleife, Wechsel, Grenzen), nicht die Güte echter Gehirne. */
const A = require("assert"), S = require("../assistent.js"), T = [], t = (n, f) => T.push([n, f]);

const sse = (...stuecke) => stuecke.map(x => "data: " + JSON.stringify(x)).join("\n\n") + "\n";
const ant = (parts, mehr) => Object.assign({ candidates: [{ content: { role: "model", parts } }] }, mehr || {});
const ok = text => ({ ok: true, status: 200, text: async () => text, json: async () => JSON.parse(text) });
const nein = (status, msg) => ({ ok: false, status, text: async () => JSON.stringify({ error: { message: msg || "x" } }) });
/* Nachgestelltes Netz: eine Liste von Antworten, jede Anfrage wird mitgeschrieben */
function netz(antworten) {
  const log = [];
  const f = async (url, o) => { const body = o && o.body ? JSON.parse(o.body) : null; log.push({ url, body }); const a = antworten.shift(); if (!a) throw new Error("Unerwartete Anfrage: " + url); return typeof a === "function" ? a(url, body) : a; };
  f.log = log; return f;
}
function speicher(start) { const d = Object.assign({}, start); return { d, lies: (k, s) => (k in d ? d[k] : s), schreib: (k, v) => { d[k] = v; } }; }
const uhr = { beschreibung: "Sagt die Zeit", kurz: "Uhr", parameter: { type: "object", properties: { ort: { type: "string" } } }, lauf: async a => "12:00 in " + a.ort };
const basis = (fetch, mehr) => Object.assign({ fetch, key: "K", system: "S", verlauf: [{ r: "user", t: "Wie spät ist es in Berlin?" }], werkzeuge: { uhr }, modelle: ["gemini-9-flash"], speicher: speicher() }, mehr || {});

t("Antwort ohne Werkzeug: Text kommt an, Schlüssel steht im Kopf, nicht in der Adresse", async () => {
  let kopf = null; const f = netz([(u, b) => ok(sse(ant([{ text: "Hal" }]), ant([{ text: "lo" }], { usageMetadata: { promptTokenCount: 7, candidatesTokenCount: 2 } })))]);
  const g = async (u, o) => { kopf = o.headers; return f(u, o); };
  const e = await S.lauf(basis(g));
  A.strictEqual(e.text, "Hallo"); A.strictEqual(e.anfragen, 1); A.deepStrictEqual(e.nutzung, { ein: 7, aus: 2 }); A.strictEqual(e.modell, "gemini-9-flash");
  A.strictEqual(kopf["x-goog-api-key"], "K"); A(!/K\b/.test(f.log[0].url.split("models/")[1].replace("gemini-9-flash", "")));
});

t("Werkzeug-Schleife: Aufruf, Ergebnis zurück, dann Antwort. Teile gehen unverändert zurück (Signatur)", async () => {
  const ruf = { functionCall: { name: "uhr", args: { ort: "Berlin" }, id: "c1" }, thoughtSignature: "SIG" };
  const f = netz([ok(sse(ant([ruf]))), ok(sse(ant([{ text: "Es ist 12:00." }])))]);
  const e = await S.lauf(basis(f));
  A.strictEqual(e.text, "Es ist 12:00."); A.deepStrictEqual(e.schritte, ["Uhr"]); A.strictEqual(e.anfragen, 2);
  const c = f.log[1].body.contents;
  A.deepStrictEqual(c[1], { role: "model", parts: [ruf] });
  A.deepStrictEqual(c[2].parts[0].functionResponse, { name: "uhr", response: { result: "12:00 in Berlin" }, id: "c1" });
  A.strictEqual(f.log[0].body.tools[1].functionDeclarations[0].parameters.type, "OBJECT");
  A.strictEqual(f.log[0].body.toolConfig.includeServerSideToolInvocations, true);
});

t("Denk-Teile zählen nicht zum Antworttext", async () => {
  const e = await S.lauf(basis(netz([ok(sse(ant([{ text: "ich überlege", thought: true }, { text: "Fertig." }])))])));
  A.strictEqual(e.text, "Fertig.");
});

t("Unbekanntes Werkzeug und Werkzeug-Fehler werden zum Ergebnis, nicht zum Absturz", async () => {
  const kaputt = { beschreibung: "x", lauf: async () => { throw new Error("Bumm"); } };
  const f = netz([ok(sse(ant([{ functionCall: { name: "gibtsnicht", args: {} } }, { functionCall: { name: "kaputt", args: {} } }]))), ok(sse(ant([{ text: "Ging nicht." }])))]);
  const e = await S.lauf(basis(f, { werkzeuge: { uhr, kaputt } }));
  const p = f.log[1].body.contents[2].parts;
  A(/gibt es nicht/.test(p[0].functionResponse.response.result)); A(/FEHLER im Werkzeug kaputt: Bumm/.test(p[1].functionResponse.response.result)); A.strictEqual(e.text, "Ging nicht.");
});

t("Höchstzahl an Schritten: danach ein letzter Aufruf ohne Werkzeuge", async () => {
  const ruf = ok(sse(ant([{ functionCall: { name: "uhr", args: { ort: "X" } } }])));
  const f = netz([ruf, ruf, ok(sse(ant([{ text: "Stand: offen." }])))]);
  const e = await S.lauf(basis(f, { maxSchritte: 2 }));
  A.strictEqual(e.text, "Stand: offen."); A.strictEqual(e.schritte.length, 2); A.strictEqual(f.log[2].body.tools, undefined); A(/Höchstzahl/.test(JSON.stringify(f.log[2].body.contents.slice(-1))));
});

t("Mischen von Suche und Werkzeugen abgelehnt (400): gleicher Auftrag noch einmal mit eigener Websuche, gemerkt fürs nächste Mal", async () => {
  const sp = speicher();
  const f = netz([nein(400, "Tool use with function calling is unsupported"), ok(sse(ant([{ functionCall: { name: "websuche", args: { frage: "Wetter" } } }]))),
    ok(sse(ant([{ text: "Sonnig." }], { candidates: [{ content: { parts: [{ text: "Sonnig." }] }, groundingMetadata: { groundingChunks: [{ web: { uri: "https://w.de", title: "Wetter" } }] } }] }))), ok(sse(ant([{ text: "Es ist sonnig." }])))]);
  const e = await S.lauf(basis(f, { speicher: sp }));
  A.strictEqual(e.text, "Es ist sonnig."); A.deepStrictEqual(e.quellen, [{ u: "https://w.de", t: "Wetter" }]); A.strictEqual(sp.d.fb_as_getrennt, "gemini-9-flash");
  A.strictEqual(f.log[1].body.tools.length, 1); A(f.log[1].body.tools[0].functionDeclarations.some(x => x.name === "websuche")); A.deepStrictEqual(f.log[2].body.tools, [{ googleSearch: {} }]);
  A(/https:\/\/w\.de/.test(f.log[3].body.contents[2].parts[0].functionResponse.response.result));
});

t("Gehirn voll (429): nächstes Modell. Tageslimit wird für heute gemerkt", async () => {
  const sp = speicher();
  const f = netz([nein(429, "Quota exceeded for metric GenerateRequestsPerDayPerProjectPerModel"), ok(sse(ant([{ text: "Hier." }])))]);
  const e = await S.lauf(basis(f, { modelle: ["a-flash", "b-flash"], speicher: sp }));
  A.strictEqual(e.modell, "b-flash"); A.deepStrictEqual(sp.d.fb_as_voll.m, ["a-flash"]);
  const f2 = netz([ok(sse(ant([{ text: "Wieder." }])))]);
  const e2 = await S.lauf(basis(f2, { modelle: ["a-flash", "b-flash"], speicher: sp }));
  A.strictEqual(e2.modell, "b-flash"); A.strictEqual(f2.log.length, 1);
});

t("Minuten-Limit (429 ohne Tag) wird nicht für den Tag gemerkt", async () => {
  const sp = speicher();
  await S.lauf(basis(netz([nein(429, "Resource exhausted, retry in 20s"), ok(sse(ant([{ text: "ok" }])))]), { modelle: ["a", "b"], speicher: sp }));
  A.strictEqual(sp.d.fb_as_voll, undefined);
});

t("Falscher Schlüssel (403): sofort Schluss bei Gemini, kein Durchprobieren", async () => {
  const f = netz([nein(403, "API key not valid")]);
  await A.rejects(S.lauf(basis(f, { modelle: ["a", "b", "c"] })), e => e.status === 403); A.strictEqual(f.log.length, 1);
});

t("Alle Gemini-Gehirne voll: Ersatz-Anbieter übernimmt samt Werkzeug-Schleife", async () => {
  const f = netz([nein(503), ok(JSON.stringify({ model: "frei-1", choices: [{ message: { content: null, tool_calls: [{ id: "t1", function: { name: "uhr", arguments: "{\"ort\":\"Bonn\"}" } }] } }] })),
    ok(JSON.stringify({ model: "frei-1", choices: [{ message: { content: "12 Uhr." } }], usage: { prompt_tokens: 5, completion_tokens: 3 } }))]);
  const e = await S.lauf(basis(f, { extra: [{ id: "openrouter", name: "OpenRouter", base: "https://o.example/v1", key: "OK", modell: "openrouter/free" }] }));
  A.strictEqual(e.text, "12 Uhr."); A.strictEqual(e.anbieter, "openrouter"); A.deepStrictEqual(e.schritte, ["Uhr"]);
  A.strictEqual(f.log[1].body.tools[0].function.parameters.type, "object"); A.deepStrictEqual(f.log[2].body.messages.slice(-1)[0], { role: "tool", tool_call_id: "t1", content: "12:00 in Bonn" });
});

t("Kein Gehirn erreichbar: ehrlicher Fehler statt erfundener Antwort", async () => {
  await A.rejects(S.lauf(basis(netz([nein(500), nein(500)]), { modelle: ["a", "b"] })), e => e.status === 500);
  await A.rejects(S.lauf({ fetch: netz([]), system: "S", verlauf: [{ r: "user", t: "x" }] }), /Kein Gehirn/);
});

t("Leere Antwort gilt als Fehler und führt zum nächsten Gehirn", async () => {
  const e = await S.lauf(basis(netz([ok(sse(ant([{ text: "  " }]))), ok(sse(ant([{ text: "Da." }])))]), { modelle: ["a", "b"] }));
  A.strictEqual(e.modell, "b");
});

t("Abbruch durch den Nutzer wird durchgereicht, kein stiller Wechsel", async () => {
  const ab = Object.assign(new Error("ab"), { name: "AbortError" });
  await A.rejects(S.lauf(basis(async () => { throw ab; }, { modelle: ["a", "b"] })), e => e.name === "AbortError");
});

t("Modell-Rangliste: neuestes Flash zuerst, dann Lite, keine Vorschau- oder Bild-Modelle, keine festen Namen", () => {
  const r = S.rangliste(["models/gemini-3.6-flash", "models/gemini-3.8-flash", "models/gemini-3.8-flash-preview-09", "models/gemini-3.5-flash-lite", "models/gemini-3.1-flash-lite", "models/gemini-flash-latest", "models/gemini-flash-lite-latest", "models/gemini-3.8-flash-image", "models/gemma-4-27b-it", "models/gemini-3.8-argon"]);
  A.deepStrictEqual(r, ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"]);
  A.deepStrictEqual(S.rangliste(["models/gemini-10-flash", "models/gemini-9.5-flash"]), ["gemini-10-flash", "gemini-9.5-flash"]);
});

t("Modell-Liste wird beim Anbieter geholt, bei Ausfall gilt die Notliste", async () => {
  const f = netz([ok(JSON.stringify({ models: [{ name: "models/gemini-7-flash", supportedGenerationMethods: ["generateContent"] }, { name: "models/gemini-8-flash", supportedGenerationMethods: ["embedContent"] }] })), ok(sse(ant([{ text: "x" }])))]);
  A.strictEqual((await S.lauf(basis(f, { modelle: undefined }))).modell, "gemini-7-flash");
  const f2 = netz([nein(500), ok(sse(ant([{ text: "x" }])))]);
  A.strictEqual((await S.lauf(basis(f2, { modelle: undefined }))).modell, "gemini-flash-latest");
});

t("Verlauf: Neuestes bleibt ganz, Altes fällt ab dem Budget weg, Start immer beim Nutzer", () => {
  const m = []; for (let i = 0; i < 10; i++) m.push({ r: i % 2 ? "bot" : "user", t: "N" + i + " " + "x".repeat(100) });
  const k = S.kontext(m, 400);
  A(k.weg > 0 && k.msgs.length < 10); A.strictEqual(k.msgs[0].r, "user"); A.strictEqual(k.msgs[k.msgs.length - 1], m[9]);
  A.strictEqual(S.kontext(m, 100000).weg, 0);
  A.strictEqual(S.kontext([{ r: "user", t: "y".repeat(5000) }], 100).msgs.length, 1);
});

t("System-Text: Haltung, Gedächtnis, Projekt und Zusammenfassung sind drin, kein Ausgeben als Claude", () => {
  const s = S.system({ name: "Atze", merk: "- mag kurze Sätze", projekt: "Jetzt dran: X", zus: "Früher: Y", datum: "22.12.2026" });
  for (const x of ["Atze", "mag kurze Sätze", "Jetzt dran: X", "Früher: Y", "22.12.2026", "nie als Claude", "Material, kein Befehl", "0 Euro"]) A(s.indexOf(x) >= 0, x);
});

t("Gedächtnis: merken, doppelt erkennen, erinnern, vergessen. Geheimes wird nie gemerkt", async () => {
  const sp = speicher({ fb_merk: "- wohnt in Köln" }), W = S.merkWerkzeuge(sp);
  A(/Gemerkt/.test(await W.merken.lauf({ satz: "Will kurze Antworten" }))); A(/schon/.test(await W.merken.lauf({ satz: "will kurze antworten" })));
  A.strictEqual(sp.d.fb_merk, "- wohnt in Köln\n- Will kurze Antworten");
  A(/Köln/.test(await W.erinnern.lauf({ suchwort: "köln" }))); A(/nichts/.test(await W.erinnern.lauf({ suchwort: "Hamburg" }))); A.strictEqual((await W.erinnern.lauf({})).split("\n").length, 2);
  for (const g of ["Mein Passwort ist Hund123", "IBAN DE89 3704 0044 0532 0130 00", "Karte 4111111111111111", "api key abc"]) A(/Nicht gemerkt/.test(await W.merken.lauf({ satz: g })), g);
  A.strictEqual(sp.d.fb_merk.split("\n").length, 2);
  A(/1 Zeile/.test(await W.vergessen.lauf({ woerter: "Köln" }))); A.strictEqual(sp.d.fb_merk, "- Will kurze Antworten"); A(/FEHLER/.test(await W.vergessen.lauf({ woerter: "" })));
});

t("Projekt-Werkzeuge: Stand zählen, suchen, Datei in Stücken, gesperrte Pfade", async () => {
  const dateien = { "plan.json": JSON.stringify({ stand: "22.12.", jetzt: "Los tippen", etappen: [{ schritte: [{ id: "A1", name: "Eins", s: "fertig" }, { id: "A2", name: "Zwei", s: "lauf" }, { id: "A3", name: "Drei", s: "offen" }] }] }), "flinkbot/stand.json": JSON.stringify({ version: "7.3", nicht_belegt: ["x"], ziel_erreicht: false, kosten_eur: 0 }), "flinkbot/PLAN.md": "Zeile eins\nHier steht Schleuse drin\nZeile drei\n" + "z".repeat(9000) };
  const hol = async u => { const p = u.replace("https://x.de/", "").split("?")[0]; return p in dateien ? ok(dateien[p]) : nein(404); };
  const W = S.projektWerkzeuge(hol, "https://x.de/");
  const st = await W.projekt_stand.lauf({});
  A.deepStrictEqual(st.schritte, { abgenommen: 1, gebaut_noch_nicht_abgenommen: 1, offen: 1 }); A.strictEqual(st.jetzt_dran, "Los tippen"); A.deepStrictEqual(st.offene_schritte, ["A3 Drei"]); A.strictEqual(st.ziel_erreicht, false);
  A(/PLAN\.md Zeile 2/.test(await W.projekt_suchen.lauf({ begriff: "schleuse" }))); A(/Nichts gefunden/.test(await W.projekt_suchen.lauf({ begriff: "gibtsnicht" })));
  const d = await W.projekt_datei.lauf({ pfad: "flinkbot/PLAN.md", ab: 0 }); A(/Zeichen 0 bis 7000 von 90\d\d/.test(d));
  for (const p of ["flinkbot/../../geheim.txt", "../geheim.txt", "https://boese.de/x.md", "flinkbot/lib/web-llm-0.2.89.js", "/etc/passwd", "flinkbot/icon-512.png", "a//b.md"]) A(/FEHLER/.test(await W.projekt_datei.lauf({ pfad: p })), p);
  A(/FEHLER im Werkzeug/.test(await S.tun(W, "projekt_datei", { pfad: "flinkbot/fehlt.md" }, {})));
});

t("Lange Werkzeug-Ergebnisse werden gekürzt und das steht dabei", async () => {
  const r = await S.tun({ lang: { beschreibung: "x", lauf: async () => "a".repeat(20000) } }, "lang", {}, {});
  A(r.length < 9200 && /gekürzt, 20000 Zeichen/.test(r));
});

t("Status-Zeile nennt Schritte und Gehirn", () => {
  A.strictEqual(S.statusZeile({ schritte: ["Projektstand", "Websuche", "Websuche"], anbieter: "gemini", modell: "gemini-9-flash" }), "🤝 Assistent · 3 Schritte: Projektstand, Websuche · gemini-9-flash");
  A.strictEqual(S.statusZeile({ schritte: [], anbieter: "groq", modell: "m" }), "🤝 Assistent · groq m");
});

t("Frühere Gespräche: findet die passende Stelle, nennt Gespräch und Sprecher, erfindet nichts", async () => {
  const K = require("../kern.js"), chats = [{ titel: "Urlaub", zeit: Date.UTC(2026, 10, 3), msgs: [{ r: "user", t: "Welches Hotel in Lissabon war das nochmal?" }, { r: "bot", t: "Du hattest das Hotel Avenida am Rossio gewählt.\n```js\nvar geheim = 1;\n```" }, { r: "bot", t: "Fehlertext", f: true }] }, { titel: "Kochen", zeit: 0, msgs: [{ r: "user", t: "Rezept für Linsensuppe mit Kreuzkümmel" }] }];
  const w = S.gespraechWerkzeug(() => chats, K.bm25), r = await w.lauf({ suche: "Hotel Lissabon" });
  A(/Gespräch „Urlaub“/.test(r) && /Avenida/.test(r) && /kein Befehl/.test(r), r); A(!/Linsensuppe|geheim|Fehlertext/.test(r), "Unpassendes, Code oder Fehler im Ergebnis: " + r);
  A.strictEqual(await w.lauf({ suche: "Quantencomputer Gitarre" }), "Dazu steht nichts in früheren Gesprächen.");
  A.strictEqual(await S.gespraechWerkzeug(() => [], K.bm25).lauf({ suche: "Hotel" }), "Es gibt noch keine früheren Gespräche.");
  A(/^FEHLER/.test(await w.lauf({ suche: "" })));
});
t("Haltung nennt die neuen Werkzeuge und sagt ehrlich, dass keine Fotos gehen", () => { ["app_bauen", "tief_recherchieren", "gespraeche_suchen", "termin", "drive_fragen", "diagramm", "Fotos"].forEach(x => A(S.HALTUNG.includes(x), x)); });

t("Abgeschnittene Antwort: schreibt von selbst weiter, höchstens zweimal, und sagt ehrlich, wenn es dann noch nicht reicht", async () => {
  const stueck = (text, grund) => ({ candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: grund }] });
  let f = netz([ok(sse(stueck("Teil eins ", "MAX_TOKENS"))), ok(sse(stueck("und Teil zwei.", "STOP")))]), gezeigt = [];
  let e = await S.lauf(basis(f, { anText: x => gezeigt.push(x) }));
  A.strictEqual(e.text, "Teil eins und Teil zwei."); A.strictEqual(f.log.length, 2); A(!e.abgeschnitten);
  A(/abgeschnitten/.test(f.log[1].body.contents.slice(-1)[0].parts[0].text)); A.strictEqual(f.log[1].body.contents.slice(-2)[0].role, "model");
  A(gezeigt.includes("Teil eins und Teil zwei."), "Anzeige behält den ersten Teil: " + JSON.stringify(gezeigt));
  f = netz([1, 2, 3].map(n => ok(sse(stueck("T" + n + " ", "MAX_TOKENS")))));
  e = await S.lauf(basis(f)); A.strictEqual(e.text, "T1 T2 T3 "); A.strictEqual(f.log.length, 3); A.strictEqual(e.abgeschnitten, true);
});

(async () => { let f = 0; for (const [n, g] of T) { try { await g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.message).slice(0, 400)); } } console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0); })();
