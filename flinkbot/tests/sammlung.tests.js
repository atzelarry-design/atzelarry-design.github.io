(function () {
/* Tests für die reine Logik von sammlung.js (welches Handy-Gehirn, Absturz-Gedächtnis, Adressen). */
const F = (typeof module === "object") ? require("../sammlung.js") : window.FBSammlung;
let fehler = 0, n = 0; const liste = [];
function t(name, fn) { liste.push([name, fn]); }
function ist(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || "") + " erwartet " + JSON.stringify(b) + ", bekommen " + JSON.stringify(a)); }
const J = 1766000000000, G = "gemma-4-E2B-it-q4f16_1-MLC", Q = "Qwen3.5-4B-q4f16_1-MLC", L = "LFM2.5-1.2B-Instruct-q4f16_1-MLC";
t("Adresse wie das Handy-KI-Programm", function () {
  ist(F.basis("https://huggingface.co/mlc-ai/" + G), "https://huggingface.co/mlc-ai/" + G + "/resolve/main/");
  ist(F.basis("https://huggingface.co/mlc-ai/x/"), "https://huggingface.co/mlc-ai/x/resolve/main/");
  ist(F.basis("https://huggingface.co/mlc-ai/x/resolve/abc/"), "https://huggingface.co/mlc-ai/x/resolve/abc/");
});
t("LFM3 wird nachgetragen, genau einmal", function () { const w = { prebuiltAppConfig: { model_list: [{ model_id: "LFM2.5-1.2B-Instruct-q4f16_1-MLC", model_lib: "https://x.test/a/b.wasm", overrides: {} }] } }; F.erweitern(w); F.erweitern(w); ist(w.prebuiltAppConfig.model_list.length, 2); ist(w.prebuiltAppConfig.model_list[1].model_lib, "https://x.test/a/LFM3-1.7B-q4f16_1_cs256-webgpu.wasm"); });
t("Neun Gehirne, jedes mit Größe und Stärke", function () { ist(F.MODELLE.length, 9); ist(F.MODELLE.every((m) => m.id && m.name && m.mb > 500 && m.kann), true); ist(F.MODELLE[0].id, G); });
t("Absturz-Gedächtnis: gilt je Umgebung 7 Tage, nach zwei Abstürzen überall", function () {
  let a = F.absturzBuchen({}, { modell: Q, zeit: J, umgebung: "Fenster innerhalb einer App" });
  ist(F.abgestuerzt(a, Q, "Fenster innerhalb einer App", J + 1), true); ist(F.abgestuerzt(a, Q, "Home-Bildschirm-App", J + 1), false, "andere Umgebung darf es versuchen");
  ist(F.abgestuerzt(a, Q, "Fenster innerhalb einer App", J + 8 * 864e5), false, "nach 7 Tagen neuer Versuch");
  a = F.absturzBuchen(a, { modell: Q, zeit: J + 5, umgebung: "Home-Bildschirm-App" }); ist(a[Q].n, 2); ist(F.abgestuerzt(a, Q, "Browser", J + 10), true, "zweimal: überall aus");
  ist(F.absturzBuchen(null, null), {}); ist(F.abgestuerzt(null, Q, "x"), false);
});
t("Handy-Wahl: Wunsch zuerst, sonst das beste vorhandene ohne Absturz", function () {
  ist(F.handyWahl([L, Q, G], {}), G); ist(F.handyWahl([L, Q], { wunsch: L }), L); ist(F.handyWahl([L, Q], {}), Q);
  const a = F.absturzBuchen({}, { modell: Q, zeit: J, umgebung: "Home-Bildschirm-App" });
  ist(F.handyWahl([L, Q], { absturz: a, umgebung: "Home-Bildschirm-App", jetzt: J + 1 }), L, "abgestürztes wird übersprungen");
  ist(F.handyWahl([Q], { wunsch: Q, absturz: a, umgebung: "Home-Bildschirm-App", jetzt: J + 1 }), null); ist(F.handyWahl([], {}), null); ist(F.handyWahl(null), null);
});
if (typeof module === "object") (async () => {
  for (const [name, fn] of liste) { n++; try { await fn(); console.log("ok   " + name); } catch (e) { fehler++; console.log("FAIL " + name + " - " + e.message); } }
  console.log("\n" + (n - fehler) + " von " + n + " Sammlung-Tests bestanden"); process.exit(fehler ? 1 : 0);
})();
else window.FBSammlungTests = liste.map(function (x) { return { name: x[0], fn: x[1] }; });
})();
