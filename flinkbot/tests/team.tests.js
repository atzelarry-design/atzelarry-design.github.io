(function () {
/* Tests für team.js (Node, mit nachgestellten Gehirnen). */
const T = (typeof module === "object") ? require("../team.js") : window.FBTeam;
let fehler = 0, n = 0; const liste = [];
function t(name, fn) { liste.push([name, fn]); }
function ist(a, b, m) { if (a !== b) throw new Error((m || "") + " erwartet " + JSON.stringify(b) + ", bekommen " + JSON.stringify(a)); }
function wahr(x, m) { if (!x) throw new Error(m || "erwartet wahr"); }

t("zehn Experten, eigene kommen dazu, doppelte und kaputte nicht", function () {
  ist(T.EXPERTEN.length, 11); ist(T.alle([{ id: "jurist", name: "Jurist", anleitung: "Prüft Verträge" }, { id: "schreiber", anleitung: "x" }, { id: "X Y", anleitung: "z" }]).length, 12);
});
t("planLesen: liest Zeilen, Schreiber immer zuletzt, Unbekanntes raus", function () {
  const p = T.planLesen("1. recherche | Preise von Wärmepumpen 2026\n- rechner: Kosten über 15 Jahre\nfantasie | quatsch\nschreiber | fertig\nprogrammierer – Tabelle");
  ist(p.map((x) => x.id).join(), "recherche,rechner,programmierer,schreiber"); ist(T.planLesen("Hallo"), null);
});
t("regelPlan: passt sich der Aufgabe an", function () {
  ist(T.regelPlan("Bau mir eine Webseite mit einem Würfel", { online: true }).map((x) => x.id).join(), "gedaechtnis,gestalter,schreiber");
  ist(T.regelPlan("Warum ist der Himmel blau?", { online: true }).map((x) => x.id).join(), "gedaechtnis,recherche,schreiber");
  ist(T.regelPlan("Wie viel sind 15 Prozent von 80?", { online: false, handy: true }).map((x) => x.id).join(), "gedaechtnis,rechner,rat,schreiber");
});
t("ideeAufgabe: erkennt Ideen und ungelöste Probleme, nicht Alltagsfragen oder Befehle", function () {
  wahr(T.ideeAufgabe("Ich habe eine Idee: eine App, die Rechnungen automatisch sortiert."));
  wahr(T.ideeAufgabe("Ich komme nicht weiter bei meinem Reim-Automaten, er wiederholt sich."));
  wahr(T.ideeAufgabe("Gibt es einen Weg, ohne Strom die Regentonne frostfrei zu halten?"));
  wahr(T.ideeAufgabe("Ich brauche eine Lösung, wie ich Fotos ohne Cloud sichern kann."));
  ist(T.ideeAufgabe("Wie spät ist es in Tokio gerade bei uns?"), false); ist(T.ideeAufgabe("Wie viel sind 15 Prozent von 80 Euro?"), false);
  ist(T.ideeAufgabe("/team Ich habe eine Idee für eine große Aufgabe mit vielen Schritten"), false, "Befehle gehen vor"); ist(T.ideeAufgabe("Idee"), false, "zu kurz"); ist(T.ideeAufgabe(""), false); ist(T.ideeAufgabe(null), false);
});
t("grosseAufgabe: nur lange Aufgaben mit Planungswort", function () {
  wahr(T.grosseAufgabe("Plane mir bitte eine komplette Woche Training für einen Halbmarathon mit Zeiten, Strecken und Ernährung, ich laufe bisher dreimal pro Woche fünf Kilometer und habe sonntags mehr Zeit.")); ist(T.grosseAufgabe("Plane den Tag"), false);
});
t("codeAus und kurz", function () { ist(T.codeAus("x\n```python\nprint(1)\n```", "python"), "print(1)"); ist(T.codeAus("nichts"), null); ist(T.kurz("a ```b``` c"), "a [Code] c"); });
t("tafelText bleibt im Budget und behält das Neueste", function () {
  const tf = []; for (let i = 0; i < 10; i++) tf.push({ name: "E" + i, auftrag: "A", ergebnis: "x".repeat(900) });
  const s = T.tafelText(tf, 3000); wahr(s.length <= 3100); wahr(s.indexOf("[E9]") >= 0, "Neuestes fehlt");
});
async function teamLauf(o) {
  const rufe = [];
  const A = Object.assign({ online: true, cloudDa: true, handyDa: true, eigene: [], stil: "STIL",
    cloud: async (p, r, opt) => { rufe.push(["cloud", r.slice(0, 40), p.slice(0, 60)]); if (/Teile die Aufgabe/.test(p)) return { t: "recherche | Fakten suchen\nrechner | 15% von 200\nprogrammierer | Tabelle\nschreiber | fertig" };
      if (/Python-Programm hat einen Fehler/.test(p)) return { t: "```python\nprint(30)\n```" };
      if (/Python-Programm/.test(p)) return { t: "```python\nprint(30\n```" };
      if (/Widerspricht die Antwort/.test(p)) return { t: o && o.pruefMangel ? "Die Zahl fehlt." : "OK" };
      if (/Rechercheur/.test(r)) return { t: "Fakt: Wärmepumpen kosten 2026 etwa 30 Prozent weniger.", q: [{ u: "https://q.example/1", t: "Q" }] };
      if (/DER PRÜFER FAND/.test(p)) return { t: "Überarbeitet: Es sind 30." };
      return { t: "Antwort: Es sind 30 Euro." }; },
    handy: async (p, r, opt) => { rufe.push(["handy", r.slice(0, 40)]); return "30"; },
    rechnen: async () => null, python: async (c) => /print\(30\)$/.test(c) ? { ok: true, t: "30" } : { ok: false, t: "SyntaxError" },
    lesen: async () => "Seiteninhalt " + "y".repeat(300), wiki: async () => "Wiki", gedaechtnis: async () => "" }, o || {});
  const melde = []; const r = await T.lauf("Wie viel sind 15 Prozent von 200 Euro und was kosten Wärmepumpen 2026? Bitte mit einer kleinen Tabelle als Programm berechnen und genau erklären.", A, (b) => melde.push(b.map((x) => x.id + ":" + x.status).join()));
  return { r, rufe, melde };
}
t("Teamlauf: Dirigent plant, Programmierer verbessert seinen Fehler, Prüfer und Quellen", async function () {
  const { r, rufe, melde } = await teamLauf();
  ist(r.board.map((x) => x.id).join(), "dirigent,recherche,rechner,programmierer,schreiber,pruefer,gedaechtnis".split(",").filter((x) => x !== "gedaechtnis").join());
  wahr(r.board.every((x) => x.status === "fertig"), "alle fertig"); wahr(/```python\nprint\(30\)\n```/.test(r.text), "verbesserter Code angehängt");
  ist(r.quellen.length, 1); wahr(r.tafel.some((x) => /SELBST GELESEN/.test(x.ergebnis))); wahr(r.tafel.some((x) => /lief fehlerfrei/.test(x.ergebnis)));
  wahr(melde.length > 8, "Live-Anzeige"); ist(rufe.filter((x) => x[0] === "handy").length, 0, "Cloud da, Handy bleibt frei");
});
t("Teamlauf: Prüfer findet Mangel, Schreiber überarbeitet", async function () {
  const { r } = await teamLauf({ pruefMangel: true }); wahr(/^Überarbeitet/.test(r.text)); wahr(/überarbeitet/.test(r.board.filter((x) => x.id === "pruefer")[0].kurz));
});
t("Teamlauf ohne Internet: alles im Handy, Regelwerk-Plan, Rat entscheidet", async function () {
  const { r, rufe } = await teamLauf({ online: false, cloudDa: false });
  ist(rufe.filter((x) => x[0] === "cloud").length, 0); wahr(r.board.some((x) => x.id === "dirigent" && /Regelwerk/.test(x.kurz)));
  const rat = r.tafel.filter((x) => x.name === "Rat der Unabhängigen")[0]; wahr(!rat || /Mehrheit 3 von 3/.test(rat.ergebnis));
});
t("Teamlauf: Rechner-Ergebnis muss in der Antwort stehen", async function () {
  const { r } = await teamLauf({ cloud: async (p, rr) => { if (/Teile die Aufgabe/.test(p)) return { t: "rechner | 15% von 200\nschreiber | fertig" }; if (/Widerspricht/.test(p)) return { t: "OK" }; if (/DER PRÜFER FAND/.test(p)) return { t: "Es sind 30." }; return { t: "Es sind ungefähr 31." }; } });
  ist(r.text, "Es sind 30."); });
t("Teamlauf: bleibt das Rechenergebnis falsch, hängt der Prüfer das exakte Ergebnis an", async function () {
  const { r } = await teamLauf({ cloud: async (p) => { if (/Teile die Aufgabe/.test(p)) return { t: "rechner | 15% von 200\nschreiber | fertig" }; if (/Widerspricht/.test(p)) return { t: "OK" }; return { t: "Es sind ungefähr 31." }; } });
  wahr(/🧮 Exakt gerechnet: 15 % von 200 sind 30\./.test(r.text), r.text); });

t("Erfinder: zerlegt, drei getrennte Richtungen, Logik-Prüfung", async function () {
  const calls = [];
  const r = await T.lauf("Erfinde eine Lösung, wie man im Winter ohne Strom Wasser im Garten vor dem Einfrieren schützt.", { online: false, cloudDa: true, handyDa: false, eigene: [], stil: "",
    cloud: async (p, rolle, o) => { calls.push({ p: p.slice(0, 200), temp: o && o.temp }); if (/Widerspricht die Antwort/.test(p)) return { t: "OK" }; if (/Prüfe jede Idee/.test(p)) return { t: "Idee 2 Note 1. Verbindung: IDEE: …" }; if (/DENKRICHTUNG/.test(p)) return { t: "IDEE: x\nWARUM: y\nMECHANISMUS: z\nKLEINSTER TEST: t" }; return { t: "Text" }; },
    handy: async () => "", rechnen: async () => null, python: async () => ({ ok: true, t: "" }), lesen: async () => "", wiki: async () => "", gedaechtnis: async () => "" }, null);
  wahr(r.board.some((x) => x.id === "erfinder" && x.status === "fertig"), "Erfinder fertig");
  ist(calls.filter((c) => /DENKRICHTUNG/.test(c.p)).length, 3); wahr(calls.filter((c) => /DENKRICHTUNG/.test(c.p)).every((c) => c.temp === 0.9), "kreativ");
  const e = r.tafel.filter((x) => x.name === "Erfinder")[0]; wahr(/IDEEN AUS DREI RICHTUNGEN/.test(e.ergebnis) && /LOGIK-PRÜFUNG/.test(e.ergebnis));
});
if (typeof module === "object") (async () => {
  for (const [name, fn] of liste) { n++; try { await fn(); console.log("ok   " + name); } catch (e) { fehler++; console.log("FAIL " + name + " - " + e.message); } }
  console.log("\n" + (n - fehler) + " von " + n + " Team-Tests bestanden"); process.exit(fehler ? 1 : 0);
})();
else window.FBTeamTests = liste.map(function (x) { return { name: x[0], fn: x[1] }; });
})();
