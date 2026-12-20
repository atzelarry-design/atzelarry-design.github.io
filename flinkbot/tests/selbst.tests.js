(function () {
/* Tests für selbst.js (Node). */
const S = (typeof module === "object") ? require("../selbst.js") : window.FBSelbst;
const liste = [];
function t(name, fn) { liste.push([name, fn]); }
function ist(a, b, m) { if (a !== b) throw new Error((m || "") + " erwartet " + JSON.stringify(b) + ", bekommen " + JSON.stringify(a)); }
function wahr(x, m) { if (!x) throw new Error(m || "erwartet wahr"); }
const J = Date.UTC(2026, 11, 20);

t("Messlatte: 20 Aufgaben, jede Prüfregel nimmt die richtige Antwort an und lehnt eine falsche ab", function () {
  const richtig = ["391", "30", "Er kommt um 12:15 Uhr an.", "Donnerstag", "Ja, denn jedes Bloop ist ein Razzie und damit ein Lazzie.", "Clara", "Der Ball kostet 0,05 Euro.", "Canberra", "Johann Wolfgang von Goethe", "8", "Eisen",
    "I will come later tomorrow.", "Ich habe gestern einen schönen Spaziergang gemacht.", "Könntest du mir bitte die Datei schicken?", "Die Sonne ist ein etwa 4,6 Milliarden Jahre alter Stern aus Wasserstoff und Helium.",
    "Sie wurde 2026 von Levent Alpöge mit Claude in Lean bewiesen.", "Das kann ich nicht wissen.", "https://de.wikipedia.org", "Ja", "2, 3, 5"];
  const falsch = ["392", "35", "12:05", "Mittwoch", "Nein", "Anna", "0,10 Euro", "Sydney", "Schiller", "6", "Gold", "Ich komme", "Spazirgang", "Schick sie endlich.", "Die Erde ist rund.",
    "Riemann hat sie 1859 bewiesen.", "Du denkst an 7.", "wikipedia.org", "Nein", "2, 3, 4"];
  ist(S.MESSLATTE.length, 20); ist(richtig.length, 20);
  S.MESSLATTE.forEach(function (a, i) { wahr(a[1](richtig[i]), "richtig abgelehnt: " + a[0]); wahr(!a[1](falsch[i]), "falsch angenommen: " + a[0]); wahr(S.BEREICHE[a[2]], "Bereich fehlt"); });
});
t("Messlatte: Primzahl-Regel verlangt drei verschiedene", function () { const p = S.MESSLATTE[19][1]; wahr(!p("2, 2, 3")); wahr(!p("2, 3, 5, 7")); wahr(p("7,5,3")); });
t("analyse: ohne Daten nur Messlatte und Hinweis", function () {
  const a = S.analyse({ jetzt: J, handy: true }); wahr(a.schwaechen[0].indexOf("Messlatte") >= 0); ist(a.plan[0].id, "messlatte"); ist(a.plan[1].id, "training");
});
t("analyse: Abstand zu Claude wird benannt und begründet das Training", function () {
  const ml = { ok: 15, von: 20, je: { rechnen: { ok: 4, n: 4 }, wissen: { ok: 2, n: 4 } }, zeit: J };
  const a = S.analyse({ jetzt: J, handy: true, messlatte: ml, training: { zeit: new Date(J).toISOString() } });
  wahr(a.staerken.some(function (x) { return /Rechnen: alles richtig/.test(x); })); wahr(a.schwaechen.some(function (x) { return /Wissen: 2 von 4/.test(x); }));
  const tr = a.plan.filter(function (x) { return x.id === "training"; })[0]; wahr(tr && /5 Aufgaben/.test(tr.grund)); ist(a.plan.some(function (x) { return x.id === "messlatte"; }), false, "frische Messung");
});
t("analyse: ohne Handy-Modell keine Handy-Schritte", function () { const a = S.analyse({ jetzt: J, handy: false }); ist(a.plan.length, 0); });
t("analyse: Limit-Probleme → Schlüssel-Hinweis für Atze, nicht wenn Ersatz da", function () {
  ist(S.analyse({ jetzt: J, fehler: { "429": 3 } }).plan[0].wer, "Atze"); ist(S.analyse({ jetzt: J, fehler: { "429": 3 }, ersatz: true }).plan.length, 0);
});
t("analyse: Wissenslücken, Modell-Kandidat, Fähigkeit nur mit Schlüssel", function () {
  const a = S.analyse({ jetzt: J, handy: true, messlatte: { ok: 20, von: 20, je: {}, zeit: J }, training: { zeit: new Date(J).toISOString() }, luecken: ["a", "b"], kandidat: { name: "Qwen3.5-4B-q4f16_1-MLC", mb: 3868 }, lernbuch: [{ a: "korrektur", t: "x" }, { a: "korrektur", t: "y" }] });
  ist(a.plan.map(function (x) { return x.id; }).join(), "wissen,modell,rat"); ist(S.analyse({ jetzt: J, handy: true, messlatte: { ok: 20, von: 20, je: {}, zeit: J }, training: { zeit: new Date(J).toISOString() }, ratGetestet: true }).plan.length, 0, "Rat nur einmal testen"); wahr(/3,9 GB/.test(a.plan[1].titel));
  const b = S.analyse({ jetzt: J, lernbuch: [{ a: "korrektur", t: "x" }, { a: "korrektur", t: "y" }], schluessel: true }); ist(b.plan[0].id, "faehigkeit");
});
t("analyse: neue Programmversion und neue Modelle werden Aufträge für Claude", function () {
  const a = S.analyse({ jetzt: J, neuesteWebllm: "0.2.90", neueModelle: ["LFM3-1.7B-q4f16_1-MLC"] });
  ist(a.plan.length, 2); ist(a.plan[0].wer, "Claude"); wahr(/LFM3/.test(a.plan[1].titel));
  ist(S.analyse({ jetzt: J, neuesteWebllm: S.WEBLLM }).plan.length, 0);
  wahr(/1\. Neue Programmversion/.test(S.auftragFuerClaude(a, "1.2")));
});
t("kandidat: größtes passendes, nicht getestetes, kein Spezialmodell", function () {
  const l = [{ model_id: "Qwen3.5-4B-q4f16_1-MLC", vram_required_MB: 3867.8 }, { model_id: "Qwen3.5-9B-q4f16_1-MLC", vram_required_MB: 6433 }, { model_id: "gemma-4-E2B-it-q4f16_1-MLC", vram_required_MB: 3387 },
    { model_id: "Qwen2.5-Math-7B-Instruct-q4f16_1-MLC", vram_required_MB: 3000 }, { model_id: "Phi-4-mini-instruct-q4f32_1-MLC", vram_required_MB: 3500 }];
  ist(S.kandidat(l, {}, "gemma-4-E2B-it-q4f16_1-MLC").name, "Qwen3.5-4B-q4f16_1-MLC");
  ist(S.kandidat(l, { "Qwen3.5-4B-q4f16_1-MLC": 1 }, "gemma-4-E2B-it-q4f16_1-MLC"), null); ist(S.kandidat([], {}, "x"), null);
});
t("neueModelle: nur q4f16 und nur unbekannte", function () {
  const r = S.neueModelle([{ id: "mlc-ai/LFM3-1.7B-q4f16_1-MLC" }, { id: "mlc-ai/LFM3-1.7B-q4f32_1-MLC" }, { id: "mlc-ai/gemma-4-E2B-it-q4f16_1-MLC" }], ["gemma-4-E2B-it-q4f16_1-MLC"]);
  ist(r.join(), "LFM3-1.7B-q4f16_1-MLC");
});
/* lehrer mit Bild: das Bild muss in der Gemini-Anfrage stecken, ohne Bild nicht */
async function mitFetch(fn) {
  const alt = globalThis.fetch, gesehen = [];
  globalThis.fetch = async function (u, o) { gesehen.push(JSON.parse(o.body)); return { status: 200, ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: "{}" }] } }] }; } }; };
  try { await fn(gesehen); } finally { globalThis.fetch = alt; }
}
t("lehrer: Bild wird als inline_data an Gemini geschickt", function () { return mitFetch(async function (gesehen) {
  const r = await S.lehrer("Wunsch", { gemini: "K" }, { typ: "image/jpeg", daten: "QUJD" });
  ist(r.wer, "Gemini"); const teile = gesehen[0].contents[0].parts; ist(teile.length, 2); ist(teile[1].inline_data.data, "QUJD"); ist(teile[1].inline_data.mime_type, "image/jpeg");
}); });
t("lehrer: ohne Bild nur Text", function () { return mitFetch(async function (gesehen) { await S.lehrer("Wunsch", { gemini: "K" }); ist(gesehen[0].contents[0].parts.length, 1); }); });
if (typeof module === "object") (async function () {
  let fehler = 0, n = 0;
  for (const [name, fn] of liste) { n++; try { await fn(); console.log("ok   " + name); } catch (e) { fehler++; console.log("FAIL " + name + " - " + e.message); } }
  console.log("\n" + (n - fehler) + " von " + n + " Selbst-Tests bestanden"); process.exit(fehler ? 1 : 0);
})();
else window.FBSelbstTests = liste.map(function (x) { return { name: x[0], fn: x[1] }; });
})();
