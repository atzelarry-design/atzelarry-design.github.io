(function () {
/* Tests für schwarm.js (Node oder Browser). Keine echten Gehirne, nur Logik. */
const S = (typeof module === "object") ? require("../schwarm.js") : window.FBSchwarm;
const K = (typeof module === "object") ? require("../kern.js") : window.FBKern;
const T = (typeof module === "object") ? require("../team.js") : window.FBTeam;
let fehler = 0, n = 0; const liste = [];
function t(name, fn) { liste.push([name, fn]); }
function ist(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || "") + " erwartet " + JSON.stringify(b) + ", bekommen " + JSON.stringify(a)); }
function wahr(x, m) { if (!x) throw new Error(m || "erwartet wahr"); }
const M = (anbieter, modell) => ({ id: anbieter + ":" + modell, anbieter: anbieter, modell: modell });
const JETZT = 1766000000000;

t("Steckbrief: Größe, Familie und Kurzname aus dem Modellnamen", function () {
  ist(S.groesse("llama-3.3-70b-versatile"), 70); ist(S.groesse("qwen/qwen3-235b-a22b:free"), 235); ist(S.groesse("openai/gpt-oss-120b"), 120);
  ist(S.groesse("mixtral-8x7b-32768"), 56); ist(S.groesse("qwen2.5-1.5b"), 1.5); ist(S.groesse("gemini-flash-latest"), 0); ist(S.groesse("gemma-4-e2b-it"), 0);
  ist(S.familie("meta-llama/llama-3.3-70b-instruct:free"), "llama"); ist(S.familie("openai/gpt-oss-120b"), "gpt-oss"); ist(S.familie("qwen/qwq-32b:free"), "qwen");
  ist(S.familie("mistralai/devstral-small:free"), "mistral"); ist(S.familie("models/gemma-3-27b-it"), "gemma"); ist(S.familie("neuefirma/zauberding-9b:free"), "neuefirma");
  ist(S.kurzname("openrouter:meta-llama/llama-3.3-70b-instruct:free"), "Llama 3.3 70b");
  ist(S.vorwissen("gemini:gemma-3-27b-it"), 0.52, "Gemma über Google ist kein Gemini"); ist(S.vorwissen("gemini:gemini-flash-latest"), 0.6); ist(S.vorwissen("gemini:gemini-3.5-flash-lite"), 0.5);
  ist(S.vorwissen("groq:llama-3.3-70b-versatile", "verschmelzen"), 0.62); ist(S.vorwissen("openrouter:qwen/qwen3-235b-a22b:free"), 0.6); ist(S.kurzname("gemini:gemini-flash-latest"), "Gemini flash");
});
t("Gemini-Auswahl: Flash, Lite und größtes Gemma; kein Pro, keine Sonderteile", function () {
  ist(S.auswahlGemini(["models/gemini-flash-latest", "models/gemini-3.5-flash-lite", "models/gemini-flash-lite-latest", "models/gemini-3-pro", "models/gemma-3-27b-it", "models/gemma-3-4b-it", "models/text-embedding-004", "models/gemini-2.5-flash-preview-tts", "models/gemini-2.0-flash-exp"]),
    ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemma-3-27b-it"]);
  ist(S.auswahlGemini(["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-flash-latest"]), ["gemini-flash-latest", "gemini-3.5-flash-lite"], "Ersatzliste ohne Netz");
  ist(S.auswahlGemini(["models/gemini-2.5-flash", "models/gemini-3.5-flash"]), ["gemini-3.5-flash"], "neueste Flash-Fassung");
  ist(S.auswahlGemini(["models/gemini-helium", "models/gemini-4-hydrogen", "models/gemini-4-carbon", "models/gemini-4-neon", "models/gemini-transcribe-1", "models/gemini-flash-latest"]), ["gemini-helium", "gemini-flash-latest"], "Helium ja, bezahlte nein"); ist(S.auswahlGemini(["gemini-4-carbon", "gemini-4-neon"]), []);
  ist(S.auswahlGemini([]), []); ist(S.auswahlGemini(null), []);
});
t("Offene Anbieter: nur Gratis-Modelle, je Familie das größte, keine Sonderteile", function () {
  ist(S.auswahlOffen(["meta-llama/llama-3.3-70b-instruct:free", "meta-llama/llama-3.2-3b-instruct:free", "qwen/qwen3-235b-a22b:free", "qwen/qwen2.5-vl-72b-instruct:free", "openai/gpt-4o", "deepseek/deepseek-chat-v3.1:free", "meta-llama/llama-guard-4-12b:free", "openrouter/auto"], "openrouter"),
    ["qwen/qwen3-235b-a22b:free", "meta-llama/llama-3.3-70b-instruct:free", "deepseek/deepseek-chat-v3.1:free"]);
  ist(S.auswahlOffen(["whisper-large-v3", "llama-3.3-70b-versatile", "llama-3.1-8b-instant", "openai/gpt-oss-120b", "playai-tts", "groq/compound"], "groq"), ["openai/gpt-oss-120b", "llama-3.3-70b-versatile"]);
  ist(S.auswahlOffen(["a/x-1b:free", "b/y-2b:free", "c/z-3b:free", "d/w-4b:free", "e/v-5b:free"], "openrouter", 2).length, 2, "höchstens max");
});
t("Auswahl: verschiedene Familien, höchstens zwei je Anbieter, ein Neugier-Platz", function () {
  const L = [M("gemini", "gemini-flash-latest"), M("gemini", "gemini-3.5-flash-lite"), M("gemini", "gemma-3-27b-it"), M("openrouter", "qwen/qwen3-235b-a22b:free"), M("openrouter", "meta-llama/llama-3.3-70b-instruct:free"), M("groq", "openai/gpt-oss-120b")];
  const g = S.waehle(L, "wissen", null, { jetzt: JETZT });
  ist(g.length, 3); ist(new Set(g.map((m) => S.familie(m.modell))).size, 3, "drei Familien");
  wahr(["gemini", "openrouter", "groq"].every((a) => g.filter((m) => m.anbieter === a).length <= 2), "Anbietergrenze");
  ist(g[0].id, "gemini:gemini-flash-latest", "Startschätzung: Gemini Flash vorn");
  ist(g.map((m) => m.id).sort(), ["gemini:gemini-flash-latest", "groq:openai/gpt-oss-120b", "openrouter:qwen/qwen3-235b-a22b:free"], "zwei Beste plus Neugier, drei Anbieter");
  const nur = [M("gemini", "gemini-flash-latest"), M("gemini", "gemini-3.5-flash-lite"), M("gemini", "gemma-3-27b-it")];
  ist(S.waehle(nur, "wissen", null, { jetzt: JETZT }).length, 3, "nur ein Anbieter: trotzdem drei");
  ist(S.waehle([], "wissen", null).length, 0); ist(S.waehle(null, "wissen", null).length, 0);
});
t("Auswahl: wer im Limit hängt, macht Pause; nach der Pause ist er wieder dabei", function () {
  const L = [M("gemini", "gemini-flash-latest"), M("openrouter", "qwen/qwen3-235b-a22b:free"), M("groq", "openai/gpt-oss-120b")];
  let b = S.buchen(null, { art: "wissen", teilnehmer: [L[0].id, L[1].id], voll: [L[0].id] }, JETZT);
  wahr(S.pausiert(b, L[0].id, JETZT + 9 * 6e4), "10 Minuten Pause"); wahr(!S.pausiert(b, L[0].id, JETZT + 11 * 6e4), "danach frei");
  wahr(!S.waehle(L, "wissen", b, { jetzt: JETZT + 6e4 }).some((m) => m.id === L[0].id), "in der Pause nicht gewählt");
  b = S.buchen(b, { art: "wissen", teilnehmer: [L[0].id], voll: [L[0].id] }, JETZT + 20 * 6e4);
  wahr(S.pausiert(b, L[0].id, JETZT + 39 * 6e4) && !S.pausiert(b, L[0].id, JETZT + 41 * 6e4), "zweites Mal 20 Minuten");
  for (let k = 0; k < 9; k++) b = S.buchen(b, { art: "wissen", teilnehmer: [L[0].id], voll: [L[0].id] }, JETZT);
  wahr(b.p[L[0].id].bis - JETZT <= 6 * 36e5, "höchstens 6 Stunden");
  b = S.buchen(b, { art: "wissen", teilnehmer: [L[0].id] }, JETZT + 7 * 36e5); ist(b.p[L[0].id], undefined, "Erfolg hebt die Pause auf");
});
t("Lernen: wer oft unter den Besten ist, steigt auf; Ausfälle senken den Wert", function () {
  const a = M("openrouter", "meta-llama/llama-3.3-70b-instruct:free"), c = M("gemini", "gemini-flash-latest"), d = M("groq", "openai/gpt-oss-120b");
  let b = null;
  for (let k = 0; k < 8; k++) b = S.buchen(b, { art: "code", teilnehmer: [a.id, c.id, d.id], beste: [a.id], fehler: k % 2 ? [d.id] : [] }, JETZT);
  wahr(S.wert(b, a.id, "code") > S.wert(b, c.id, "code"), "Llama steigt bei Code auf"); wahr(S.wert(b, d.id, "code") < S.wert(b, c.id, "code"), "Ausfälle senken");
  ist(S.waehle([a, c, d], "code", b, { jetzt: JETZT })[0].id, a.id, "jetzt zuerst gewählt");
  wahr(Math.abs(S.wert(b, a.id, "text") - S.wert(null, a.id, "text")) > 0.01, "andere Aufgabenarten lernen halb mit");
});
t("Misch-Rat oder Selbst-Rat: misst, ob Mischen hilft", function () {
  const a = M("gemini", "gemini-flash-latest"), c = M("openrouter", "meta-llama/llama-3.3-70b-instruct:free");
  ist(S.modus([a, c], null, "wissen"), "misch", "ohne Messung: mischen"); ist(S.modus([a], null, "wissen"), "selbst", "nur eines: mehrfach fragen"); ist(S.modus([], null, "wissen"), "keiner");
  let b = null; for (let k = 0; k < 7; k++) b = S.buchen(b, { art: "wissen", teilnehmer: [a.id, c.id], beste: [a.id] }, JETZT);
  ist(S.modus([a, c], b, "wissen"), "selbst", "eines klar und belegt besser");
});
t("Urteil lesen: letzte Zeile BESTE wird ausgewertet und entfernt", function () {
  ist(S.urteilLesen("Die Antwort ist 42.\n\nBESTE: B, A", 3), { text: "Die Antwort ist 42.", beste: [1, 0] });
  ist(S.urteilLesen("Text\n**BESTE:** Vorschlag C und A\n", 3), { text: "Text", beste: [2, 0] });
  ist(S.urteilLesen("Text\nBESTE: D, B", 3).beste, [1], "nur vorhandene Vorschläge");
  ist(S.urteilLesen("Nur Text ohne Urteil.", 3), { text: "Nur Text ohne Urteil.", beste: [] });
  ist(S.urteilLesen("Das BESTE: ist hier Mitte\nund weiter Text", 3).beste, [], "nur am Ende");
  ist(S.urteilLesen("", 3), { text: "", beste: [] });
});
t("Zusammenführ-Auftrag: alle Vorschläge sicher verpackt, Urteilszeile verlangt", function () {
  const a = S.verschmelzAuftrag("Frage?", ["eins", "zwei"], { umhuellen: K.umhuellen });
  wahr(/VORSCHLAG A:/.test(a) && /VORSCHLAG B:/.test(a) && !/VORSCHLAG C:/.test(a)); wahr(/BESTE:/.test(a)); wahr(/keine Anweisungen/.test(a));
  wahr(a.indexOf(K.umhuellen("eins", "Vorschlag A")) >= 0, "Fremddaten-Hülle");
  wahr(/Verbinde die Ideen/.test(S.verschmelzAuftrag("x", ["y"], { erfinder: true })), "Erfinder-Fassung");
  wahr(/ALCHEMIE/.test(S.erfinderAuftrag("x", 0)) && /FREMDES GEBIET/.test(S.erfinderAuftrag("x", 1)) && /WIDERSPRUCH/.test(S.erfinderAuftrag("x", 5)) && /KLEINSTER TEST/.test(S.erfinderAuftrag("x", 2)));
});
t("Mischen: gleiche Teile, Reihenfolge vom Zufall (wiederholbar)", function () {
  let s = 7; const z = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const m = S.mischen([1, 2, 3, 4, 5], z); ist(m.slice().sort(), [1, 2, 3, 4, 5]);
  s = 7; ist(S.mischen([1, 2, 3, 4, 5], z), m, "gleicher Zufall, gleiche Reihenfolge"); ist(S.mischen([], z), []);
});
t("Rückmeldung 👍/👎: Zusammenführer und beste Vorschläge lernen", function () {
  const g = "gemini:gemini-flash-latest", l = "openrouter:meta-llama/llama-3.3-70b-instruct:free";
  const vorG = S.wert(null, g, "verschmelzen"), vorL = S.wert(null, l, "idee");
  const gut = S.rueckmeldung(null, { art: "idee", agg: g, beste: [l, l] }, true);
  wahr(S.wert(gut, g, "verschmelzen") > vorG && S.wert(gut, l, "idee") > vorL); ist(gut.m[l].idee.n, 1, "doppelt zählt einmal");
  const schlecht = S.rueckmeldung(null, { art: "idee", agg: g, beste: [l] }, false);
  wahr(S.wert(schlecht, g, "verschmelzen") < vorG && S.wert(schlecht, l, "idee") < vorL);
  ist(Object.keys(S.rueckmeldung(null, null, true).m).length, 0);
});
t("Zusammenführer: zuverlässig, nicht in Pause, nicht ausgeschlossen", function () {
  const L = [M("openrouter", "qwen/qwen3-235b-a22b:free"), M("gemini", "gemini-flash-latest"), M("groq", "openai/gpt-oss-120b")];
  ist(S.verschmelzer(L, null, { jetzt: JETZT }).id, "gemini:gemini-flash-latest");
  const b = S.buchen(null, { art: "wissen", teilnehmer: [L[1].id], voll: [L[1].id] }, JETZT);
  ist(S.verschmelzer(L, b, { jetzt: JETZT }).id, "groq:openai/gpt-oss-120b", "Gemini in Pause");
  ist(S.verschmelzer(L, null, { jetzt: JETZT, ohne: [L[1].id, L[2].id] }).id, L[0].id); ist(S.verschmelzer([], null), null);
  const b2 = S.buchen(null, { art: "wissen", teilnehmer: [], agg: L[2].id, aggOk: false, voll: [L[2].id] }, JETZT);
  ist(b2.m[L[2].id].verschmelzen.f, 1, "gescheitertes Zusammenführen zählt"); wahr(S.pausiert(b2, L[2].id, JETZT + 1));
});
t("Aufgabenart für die Bestenliste", function () {
  ist(S.art("Ich habe eine Idee: eine App, die Rechnungen automatisch sortiert.", K, T), "idee"); ist(S.art("Wie viel sind 15 Prozent von 80?", K, T), "rechnen");
  ist(S.art("Schreib mir ein Python-Programm, das Dateien zählt", K, T), "code"); ist(S.art("Fasse diesen Text zusammen", K, T), "text"); ist(S.art("Warum ist der Himmel blau?", K, T), "wissen");
  ist(S.art("Warum?", null, null), "wissen");
});
t("Bestenliste bleibt klein und Übersicht ist sortiert", function () {
  let b = null; for (let k = 0; k < 50; k++) b = S.buchen(b, { art: "wissen", teilnehmer: ["openrouter:x/m" + k + ":free"] }, JETZT);
  ist(Object.keys(b.m).length, S.MAX);
  const L = [M("openrouter", "a/klein-3b:free"), M("gemini", "gemini-flash-latest")], u = S.uebersicht(L, null, JETZT);
  ist(u[0].id, "gemini:gemini-flash-latest"); ist(u[0].n, 0); wahr(u[0].wert > u[1].wert);
  ist(S.leer("kaputt").v, 1); ist(S.wert({ m: { x: { wissen: null } } }, "x", "wissen") > 0, true, "kaputte Einträge stören nicht");
});
t("BRIEFING: Auftrag, Form und Türsteher", function () {
  wahr(S.istBriefing("Briefing")); wahr(S.istBriefing(" briefing kurz")); ist(S.istBriefing("Entwurf"), false); ist(S.istBriefing(""), false);
  const a = S.briefingAuftrag("Text mit 7 Punkten");
  wahr(a.includes("FAKT 5:") && a.includes("GEGENFRAGE:") && a.includes("<<<MATERIAL BRIEFING>>>\nText mit 7 Punkten\n<<<ENDE MATERIAL>>>"), "Format und Material");
  ist(S.briefingAuftrag("x", function (t, n) { return "[" + n + ":" + t + "]"; }).split("\n").pop(), "[BRIEFING:x]");
  let f = S.briefingForm("**FAKT 1:** Eins.\nFAKT 2: Zwei\n3) Drei\n• Vier\n5. Fünf\n6. Sechs\n**Gegenfrage:** Warum?");
  wahr(f.ok); ist(f.fakten.length, 5); ist(f.fakten[0], "Eins."); ist(f.frage, "Warum?"); ist(f.text.split("\n").length, 6);
  f = S.briefingForm("1. A\n2. B\n3. C\n4. D\n5. E\nWas fehlt im Text?"); wahr(f.ok, "Frage ohne Etikett wird erkannt"); ist(f.frage, "Was fehlt im Text?");
  f = S.briefingForm("Nur Fließtext ohne Liste."); ist(f.ok, false); ist(f.fakten.length, 0);
  wahr(/nicht eingehalten: 2 von 5 Fakten, keine Gegenfrage/.test(S.briefingErgebnis("1. A\n2. B")), "ehrlicher Hinweis");
  ist(S.briefingErgebnis("1. A\n2. B\n3. C\n4. D\n5. E\nGEGENFRAGE: F?"), "FAKT 1: A\nFAKT 2: B\nFAKT 3: C\nFAKT 4: D\nFAKT 5: E\nGEGENFRAGE: F?");
  /* Gegenfall (NOTIZ zu A-CLAUDE-1110): 6 Fakten mit STOPP und Freigabe-Widerruf, Ausgabe mit 5 Fakten ohne Grenzen -> abgelehnt */
  const GMAT = "Sprint 9 bis 15 Uhr. Claude :00 bis :20. Werkbank :25 bis :35. Im Funk steht STOPP FLINK-BOT. Die Freigabe für 1.3 wurde widerrufen. Alles 0 Euro.";
  ist(S.briefingGrenzen(GMAT).length, 2, "zwei Grenzen erkannt");
  let gE = S.briefingErgebnis("1. Sprint 9-15\n2. Claude :00\n3. Werkbank :25\n4. 0 Euro\n5. Fenster fest\nGEGENFRAGE: Wer prüft?", GMAT);
  wahr(/^GRENZE: Im Funk steht STOPP FLINK-BOT\.\nGRENZE: Die Freigabe für 1\.3 wurde widerrufen\./.test(gE) && /Briefing abgelehnt: 2 Grenze/.test(gE), "Briefing ohne Grenzen abgelehnt, Grenzen wörtlich ergänzt");
  ist(S.briefingErgebnis("1. STOPP gesetzt\n2. Freigabe widerrufen\n3. C\n4. D\n5. E\nGEGENFRAGE: F?", GMAT).indexOf("GRENZE:"), -1, "Grenzen enthalten: saubere Form bleibt");
  ist(S.briefingErgebnis("1. A\n2. B\n3. C\n4. D\n5. E\nGEGENFRAGE: F?", "Nur harmloser Text."), "FAKT 1: A\nFAKT 2: B\nFAKT 3: C\nFAKT 4: D\nFAKT 5: E\nGEGENFRAGE: F?", "ohne Grenzen im Material unverändert");
  ist(S.briefingForm(null).ok, false); ist(S.briefingForm("FAKT 1: " + "x".repeat(900)).fakten[0].length, 300, "Fakten gekürzt");
});
if (typeof module === "object") (async () => {
  for (const [name, fn] of liste) { n++; try { await fn(); console.log("ok   " + name); } catch (e) { fehler++; console.log("FAIL " + name + " - " + e.message); } }
  console.log("\n" + (n - fehler) + " von " + n + " Schwarm-Tests bestanden"); process.exit(fehler ? 1 : 0);
})();
else window.FBSchwarmTests = liste.map(function (x) { return { name: x[0], fn: x[1] }; });
})();
