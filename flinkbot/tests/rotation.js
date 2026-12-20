/* Rotationstest (Idee aus dem Drive, Lean-Analyse): dieselben Tests in verschobener und umgekehrter Reihenfolge.
   Hängt ein Test heimlich von einem anderen ab (gemeinsamer Zustand), fällt er hier auf. */
const K = require("../kern.js"), tests = require("./kern.tests.js");
(async () => {
  const T = tests(K), n = T.length, laeufe = [];
  for (const schritt of [0, 1, Math.floor(n / 3), Math.floor(n / 2), n - 1]) laeufe.push(T.map((x, i) => T[(i + schritt) % n]));
  laeufe.push(T.slice().reverse());
  let fehler = 0;
  for (let l = 0; l < laeufe.length; l++) for (const t of laeufe[l]) { try { K.lueckenLeeren(); await t.fn(); } catch (e) { fehler++; console.log("FEHLER in Lauf " + (l + 1) + ": " + t.name + " – " + e.message); } }
  console.log(laeufe.length + " Reihenfolgen × " + n + " Tests: " + (fehler ? fehler + " Fehler" : "alle bestanden"));
  process.exit(fehler ? 1 : 0);
})();
