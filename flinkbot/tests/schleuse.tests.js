const S = require("../schleuse.js"); let ok = 0, n = 0; const t = (x, b) => { n++; if (b) ok++; else console.log("FEHLT: " + x); };
const roh = "Schreib an max.muster@example.de, Tel +49 170 1234567 oder 030 12345678. IBAN DE89 3704 0044 0532 0130 00. Karte 4111 1111 1111 1111. Schlüssel AIzaSyA1234567890abcdefghijk. Kundin Erika Beispiel.";
const s = S.schwaerzen(roh, ["Erika Beispiel"]);
t("Mail weg", !/example\.de/.test(s.text) && /\[MAIL_1\]/.test(s.text));
t("Telefone weg", !/1234567|12345678/.test(s.text) && /\[TEL_1\]/.test(s.text) && /\[TEL_2\]/.test(s.text));
t("IBAN weg", !/DE89/.test(s.text) && /\[IBAN_1\]/.test(s.text));
t("Karte weg", !/4111/.test(s.text));
t("Schlüssel weg", !/AIza/.test(s.text) && /\[SCHLUESSEL_1\]/.test(s.text));
t("Sperrwort weg", !/Erika/.test(s.text) && /\[PRIVAT_1\]/.test(s.text));
t("Ampel gelb bei Funden, grün ohne", s.ampel === "🟡" && S.schwaerzen("Hallo Welt").ampel === "🟢");
t("Zurück ergibt das Original", S.zurueck(s.text, s.karte) === roh);
t("Gleicher Wert, gleicher Platzhalter", S.schwaerzen("a@b.de und a@b.de").text === "[MAIL_1] und [MAIL_1]");
t("Privat: ja geht nie ins Netz", !S.darfInsNetz({ privat: "Ja" }) && S.darfInsNetz({}) && S.darfInsNetz({ privat: "nein" }));
t("Normale Zahlen bleiben", S.schwaerzen("20 % von 150 sind 30, Jahr 2026.").n === 0);
t("Karte weiterführen: gleiche Mail, gleicher Platzhalter; neue Mail, neue Nummer", (() => { const k = {}; S.schwaerzen("a@b.de", [], k); const r = S.schwaerzen("x a@b.de c@d.de", [], k); return r.text === "x [MAIL_1] [MAIL_2]"; })());
t("Sperrwörter auch als Text je Zeile", S.schwaerzen("Gruß an Erika und Hans Huber", "Erika\nHans Huber").n === 2);
t("Nur KI-Aufrufe zählen (POST an bekannte Endpunkte)", S.istKi("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse", { method: "POST" }) && S.istKi("https://api.groq.com/openai/v1/chat/completions", { method: "POST" }) && !S.istKi("https://generativelanguage.googleapis.com/v1beta/models?pageSize=50", {}) && !S.istKi("https://docs.googleapis.com/v1/documents/x:batchUpdate", { method: "POST" }) && !S.istKi("https://openrouter.ai/api/v1/chat/completions", { method: "GET" }));
t("Bilder und Modellname bleiben unberührt", (() => { const r = S.schwaerzenTief({ model: "a@b.de", contents: [{ parts: [{ text: "Mail a@b.de" }, { inline_data: { mime_type: "image/png", data: "4111111111111111AAAA" } }] }] }, []); return r.obj.model === "a@b.de" && r.obj.contents[0].parts[0].text === "Mail [MAIL_1]" && r.obj.contents[0].parts[1].inline_data.data === "4111111111111111AAAA" && r.n === 1; })());
t("Zurücksetzen in JSON bleibt gültiges JSON", (() => { const k = { "[PRIVAT_1]": 'Er sagte "Hi"\\' }; return JSON.parse(S.zurueckJson(JSON.stringify({ t: "x [PRIVAT_1]" }), k)).t === 'x Er sagte "Hi"\\'; })());
(async () => {
  const gesehen = [], amp = [];
  const roh = async (url, opt) => {
    gesehen.push({ url, body: opt && opt.body });
    if (/streamGenerateContent/.test(url)) {
      const z = ['data: {"candidates":[{"content":{"parts":[{"text":"Antwort an [MAIL_1]"}]}}]}', 'data: {"candidates":[{"content":{"parts":[{"text":" und [PRIVAT_1]."}]}}]}', ""].join("\n");
      const enc = new TextEncoder().encode(z), st = new ReadableStream({ start(c) { c.enqueue(enc.slice(0, 37)); c.enqueue(enc.slice(37)); c.close(); } });
      return new Response(st, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    if (/chat\/completions/.test(url)) return new Response(JSON.stringify({ choices: [{ message: { content: "Hallo [PRIVAT_1], Mail [MAIL_1]" } }] }), { status: 200, headers: { "content-type": "application/json" } });
    return new Response("frei", { status: 200 });
  };
  const karte = {}, f = S.huelle(roh, () => "Erika Beispiel", karte, (n) => amp.push(n));
  const g = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse";
  const r1 = await f(g, { method: "POST", body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "Schreib Erika Beispiel an max@example.de" }] }] }) });
  t("Hülle: Gemini sieht weder Name noch Mail", !/Erika|example/.test(gesehen[0].body) && /\[PRIVAT_1\]/.test(gesehen[0].body) && /\[MAIL_1\]/.test(gesehen[0].body));
  const sse = await r1.text();
  t("Hülle: Strom kommt zurückgesetzt an", /Antwort an max@example\.de/.test(sse) && /und Erika Beispiel\./.test(sse) && !/\[MAIL_1\]|\[PRIVAT_1\]/.test(sse));
  t("Hülle: Ampel meldet 2 geschwärzte Stellen", amp[0] === 2);
  const r2 = await f("https://api.groq.com/openai/v1/chat/completions", { method: "POST", body: JSON.stringify({ model: "x", messages: [{ role: "user", content: "Hallo Erika Beispiel" }] }) });
  const j = await r2.json();
  t("Hülle: JSON-Antwort zurückgesetzt, Karte über Aufrufe gleich", j.choices[0].message.content === "Hallo Erika Beispiel, Mail max@example.de" && !/Erika/.test(gesehen[1].body));
  const r3 = await f("https://de.wikipedia.org/w/rest.php/v1/search/page?q=Erika", {});
  t("Hülle: andere Adressen unverändert", (await r3.text()) === "frei" && gesehen[2].url.indexOf("Erika") > 0 && amp.length === 2);
  let abgelehnt = false; try { await f(g, { method: "POST", body: "{kaputt" }); } catch (e) { abgelehnt = /nicht gesendet/.test(e.message); }
  t("Hülle: kaputte Anfrage wird nie ungeschwärzt gesendet", abgelehnt && gesehen.length === 3);
  const html = require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
  t("App: Schleuse eingehängt (Skript, Hülle, Sperrwörter lokal, Ampel, Strom zurück)", /<script src="schleuse\.js"><\/script>/.test(html) && /FBSchleuse\.huelle\(window\.fetch/.test(html) && /lies\("fb_sperr"/.test(html) && /id="schleuse_ampel"/.test(html) && (html.match(/bot\.t = schleuseZurueck\(bot\.t\)/g) || []).length === 2);
  t("App: Hülle vor dem ersten KI-Aufruf installiert", html.indexOf("FBSchleuse.huelle(") < html.indexOf("generativelanguage.googleapis.com/v1beta/models/\" + encodeURIComponent"));
  const kb = require("fs").readFileSync(require("path").join(__dirname, "..", "kurzbefehle.md"), "utf8");
  t("Kurzbefehle: alle 5 Muster wörtlich wie in der Schleuse, in derselben Reihenfolge", (() => { let ab = -1; return S.muster().every((m) => { const i = kb.indexOf("- " + m[0] + ": `" + m[1] + "`"); const gut = i > ab; ab = i; return gut; }); })());
  t("Kurzbefehle: doPost-Felder wie in der Werkbank, keine Web-App-Adresse im Repo", ["`geheim`", "`auftrag`", "`von`", "`art`", "?ki=1", "&nr="].every((x) => kb.includes(x)) && !/script\.google\.com\/macros\/s\//.test(kb));
  console.log(ok + " von " + n + " Schleusen-Tests bestanden"); process.exit(ok === n ? 0 : 1);
})();
