/* Tests: TARAMAX Lernraum. Start: node tests/workmax.tests.js */
const A = require("assert"), fs = require("fs"), path = require("path"), zlib = require("zlib"), W = path.join(__dirname, "../workmax"), L = require(W + "/teile/lernen.js"), D = require(W + "/teile/dateien.js"), M = require(W + "/teile/mehr.js"), T = [], t = (n, f) => T.push([n, f]);
const TX = "[Seite 1]\nArmut\nUnter relativer Armut versteht man ein Einkommen, das deutlich unter dem Durchschnitt der Gesellschaft liegt.\nDie Sozialisation ist der lebenslange Prozess, in dem ein Mensch in die Gesellschaft hineinwächst.\nDas ist ein wichtiger Punkt für die Praxis.\n\n[Seite 2]\nDas Grundgesetz trat 1949 in Kraft und gilt bis heute. Rund 17 Prozent der Menschen waren armuts-\ngefährdet.";
t("Karten ohne KI: nur klare Begriffe und Jahre, mit richtiger Seite", () => { const k = L.kartenOhneKi(TX); A.strictEqual(k.length, 3); A.deepStrictEqual(k.map(x => x.s), [1, 1, 2]); A.strictEqual(k[2].a, "1949"); A(!k.some(x => /„Das“/.test(x.f))); });
t("Karten mit KI: ohne Beleg im Text oder mit falscher Zahl fliegen sie raus", () => { const b = "Rund 17 Prozent der Menschen waren armutsgefährdet", r = L.kartenPruefen([{ frage: "Wie viele waren arm?", antwort: "17 Prozent", beleg: b }, { frage: "Wie viele waren es?", antwort: "19 Prozent", beleg: b }, { frage: "Was ist erfunden?", antwort: "X", beleg: "steht hier gar nicht" }, null], TX); A.strictEqual(r.gut.length, 1); A.strictEqual(r.gut[0].s, 2); A.strictEqual(r.raus, 3); });
t("Wiederholen: Abstand wächst, Fehler kommen heute wieder, vor der Prüfung wird es enger", () => { const j = Date.UTC(2026, 11, 23, 12), h = L.tag(j), k = L.neu({ f: "a", a: "b" }, "q", j); A.strictEqual(L.antwort(k, "ja", j).dran, h + 1); A.strictEqual(L.antwort(k, "ja", j).dran, h + 3); A.strictEqual(L.antwort(k, "ja", j).dran, h + 7); A.strictEqual(L.antwort(k, "ja", j, h + 6).dran, h + 3); A.strictEqual(L.antwort(k, "nein", j).dran, h); A.strictEqual(k.fach, 0); });
t("Suche nennt die richtige Seite, die Prüfung findet falsche Zahlen und Nummern", () => { const s = L.suche([{ id: "a", name: "S", text: TX }], "Wann trat das Grundgesetz in Kraft?"); A.strictEqual(s[0].s, 2); A.deepStrictEqual(L.frageCheck("Es trat 1949 in Kraft [1].", s), []); A.strictEqual(L.frageCheck("Es trat 1950 in Kraft [1]. Mehr dazu [9].", s).length, 2); A.strictEqual(L.suche([{ id: "a", name: "S", text: TX }], "Photosynthese").length, 0); });
t("Entpacken ohne Browser-Hilfe ist genau", () => { const b = fs.readFileSync(W + "/teile/kern.js"); for (const o of [{ level: 9 }, { level: 0 }, { strategy: zlib.constants.Z_FIXED }]) A.strictEqual(Buffer.compare(Buffer.from(D.auspacken(new Uint8Array(zlib.deflateRawSync(b, o)))), b), 0); });
t("Word-Datei: Nummern, Verzeichnis, Sonderzeichen, kein Herkunftsvermerk", () => { const s = Buffer.from(L.word({ text: "# Einleitung\nA & <b>.\n## Frage\nx\n# Literaturverzeichnis\nBowlby", titel: "T", verzeichnis: true, titelblatt: [["Name", "Lena"]] }, M)).toString("utf8"); A(s.includes("1.1 Frage") && s.includes("A &amp; &lt;b&gt;.") && s.includes("Name: Lena") && s.includes("TOC ")); A(!/work-?max|flink|claude/i.test(s)); });
t("Eigene App: alle Teile da und in der Offline-Hülle, kein Lookbehind (ältere iPhones)", () => { const h = fs.readFileSync(W + "/index.html", "utf8"), sw = fs.readFileSync(W + "/sw.js", "utf8"); [...h.matchAll(/<script[^>]* src="([^"]+)"/g)].forEach(m => { A(sw.includes('"' + m[1] + '"'), m[1]); const q = fs.readFileSync(path.join(W, m[1]), "utf8"); new Function(q); A(!/\(\?<[=!]/.test(q), m[1]); }); JSON.parse(fs.readFileSync(W + "/manifest.webmanifest", "utf8")).icons.forEach(i => A(fs.existsSync(path.join(W, i.src)))); });
/* ---- 9.0-Prüfung vom 23.12.2026: Robustheit, Takt der freien KI, Privates, sparsame Planung ---- */
global.window = global; const HW9 = require(W + "/teile/zentrale.js"); global.HW = HW9; const V9 = require(W + "/teile/bausteine.js"), K9 = require(W + "/teile/ki.js"), S9 = require(W + "/teile/steuer.js"), KO9 = require(W + "/teile/koennen.js");
t("Stand in Form bringen: Kaputtes wird repariert, Gutes bleibt, Text wird abgelehnt", () => {
  const gut = HW9.neueZentrale({ name: "A", hochschule: "U", studiengang: "F", erfahrung: "neu" }, "2026-12-23"); HW9.neuesProjekt(gut, { titel: "T", typ: "hausarbeit" }, "2026-12-23"); const vor = JSON.stringify(gut); V9.bereit(gut); const n = JSON.parse(JSON.stringify(gut)), v = JSON.parse(vor); delete n.funktionen; delete n.signale; delete v.funktionen; delete v.signale; A.deepStrictEqual(n, v);
  const b = V9.bereit({ projekte: "falsch", profil: null, dateien: 7 }); A(Array.isArray(b.projekte) && Array.isArray(b.dateien) && typeof b.profil.name === "string");
  const c = V9.bereit({ profil: { name: 5 }, projekte: [null, { titel: { a: 1 }, typ: "gibtsnicht", nr: "x" }, { nr: 2, titel: "ok", typ: "hausarbeit", bausteine: [] }, { nr: 2, titel: "doppelt" }], naechste_nr: "9" });
  A.strictEqual(c.profil.name, "5"); A.strictEqual(c.projekte.length, 3); A.strictEqual(new Set(c.projekte.map(x => x.nr)).size, 3); A(c.projekte.every(x => HW9.BAUSTEINE.typen[x.typ] && typeof x.titel === "string" && !Array.isArray(x.bausteine))); A(c.naechste_nr > Math.max(...c.projekte.map(x => x.nr)));
  A.throws(() => V9.bereit("nur Text"));
});
t("Freie KI: wartet im Takt statt zu scheitern, eine Absage sperrt nur kurz", async () => {
  K9.zuruecksetzen(); let jetzt = 1e12, gewartet = [], rufe = 0, absage = false; const mem = {};
  K9.U.jetzt = () => jetzt; K9.U.speicher = { lies: () => mem.t || null, schreib: (x) => { mem.t = x; } }; K9.U.timer = (fn, ms) => { gewartet.push(ms); jetzt += ms; return setTimeout(fn, 0); };
  K9.U.fetch = (url, init) => { if (!/chat\/completions/.test(url)) return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, json: () => Promise.resolve({ data: [] }), text: () => Promise.resolve('{"data":[]}') }); rufe++; if (absage) return Promise.reject(new TypeError("Failed to fetch")); return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, text: () => Promise.resolve(JSON.stringify({ choices: [{ message: { content: "Antwort " + rufe } }] })) }); };
  K9.setze("frei", true); const frei = K9.alle().filter(v => v.gruppe === "frei" && v.nutzbar); A(frei.length > 0 && frei.every(v => v.dienst !== "ovh" && v.dienst !== "pollinations"), "tote Dienste sind aus");
  const kilo = frei.filter(v => v.dienst === "kilo")[0].id, n = [{ role: "user", content: "Hallo" }];
  for (let i = 0; i < 6; i++) { const r = await K9.frage(n, { verbindung: kilo }); A(/^Antwort/.test(r.text)); }
  A.strictEqual(rufe, 6); A(gewartet.filter(ms => ms >= 15000).length >= 2, "ab der fünften Frage wird gewartet: " + gewartet.join(","));
  absage = true; await K9.frage(n, { verbindung: kilo }).then(() => A.fail("sollte scheitern"), () => {}); const st = K9.finde(kilo);
  A(st.status.gesperrtBis > jetzt && st.status.gesperrtBis - jetzt <= 30000, "nur kurze Sperre"); A.notStrictEqual(st.bereit, "nein", "keine Zehn-Minuten-Sperre");
  K9.U.fetch = null; K9.U.timer = null; K9.U.jetzt = () => Date.now(); K9.zuruecksetzen();
});
t("Privates: Dienste ohne Konto bekommen Name und Notizen nie, das eigene Konto nur auf Wunsch", () => {
  K9.zuruecksetzen(); const mem = {}; K9.U.speicher = { lies: () => mem.t || null, schreib: (x) => { mem.t = x; } };
  A.strictEqual(K9.einstellungen().persoenlich, false, "von Anfang an aus"); K9.setze("frei", true); K9.eigeneSpeichern({ id: "konto-openrouter", name: "OpenRouter · x:free", art: "openai", basis: "https://openrouter.ai/api/v1", modell: "x:free", schluessel: "k" });
  const p = () => { const l = K9.alle(); return [l.filter(v => v.gruppe === "frei").some(v => v.persoenlich), l.filter(v => v.gruppe === "eigen").every(v => v.persoenlich)]; };
  A.deepStrictEqual(p(), [false, false]); K9.setze("persoenlich", true); A.deepStrictEqual(p(), [false, true]); K9.zuruecksetzen();
});
t("Sparsam planen: bei kostenlosen Zugängen nur eine KI-Frage je Auftrag, außer auf Wunsch", () => {
  const txt = "Schreib mir bitte einen Text für die Einleitung meiner Hausarbeit über Armut", basis = { modus: "auto", kiAnzahl: 3, datenbank: true, still: true };
  A.strictEqual(S9.aufgabe(txt, null), "schreiben"); A.strictEqual(S9.plane(txt, null, Object.assign({ knapp: true }, basis)).weg, "schnell"); A.strictEqual(S9.plane(txt, null, basis).weg, "team");
  A.strictEqual(S9.plane(txt, null, Object.assign({}, basis, { modus: "team", knapp: true })).weg, "team", "ausdrücklicher Wunsch gilt");
});
t("Google Kalender: fertige Adresse mit Ortszeit", () => { const u = KO9.googleKalender({ start: new Date(2027, 1, 3, 8, 0, 0).getTime(), titel: "Prüfung & Test", dauer: 120 }); A(/^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE&text=Pr%C3%BCfung%20%26%20Test&dates=20270203T080000\/20270203T100000$/.test(u), u); });
t("Quellensuche: fällt Crossref aus, sucht OpenAlex allein weiter (früher brach alles ab)", async () => {
  const Q9 = require(W + "/teile/quellen.js"); let cr = 0, oa = 0, crGeht = false;
  const oaAntwort = { results: [{ id: "https://openalex.org/W1", doi: "https://doi.org/10.1000/a1", title: "Personalmangel in Kitas", type: "article", publication_year: 2023, authorships: [{ author: { display_name: "Erika Muster" } }], primary_location: { source: { display_name: "Zeitschrift" } }, biblio: {}, abstract_inverted_index: { Ein: [0], Text: [1] }, open_access: {} }] };
  const crAntwort = { message: { items: [{ DOI: "10.1000/c1", title: ["Fachkräfte in der Kita"], author: [{ family: "Beispiel", given: "Bo" }], issued: { "date-parts": [[2022]] }, type: "journal-article", "container-title": ["Journal"], score: 9 }] } };
  Q9.api.fetch = (u) => { if (/crossref/.test(u)) { cr++; return crGeht ? Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(crAntwort) }) : Promise.reject(new TypeError("Failed to fetch")); } oa++; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(oaAntwort) }); };
  let l = await Q9.recherche(["kita personalmangel", "fachkräfte kita", "erzieherinnen mangel"], 8); A.strictEqual(cr, 1, "nach dem ersten Ausfall nicht dreimal warten"); A(oa >= 1); A.strictEqual(l.length, 1); A.strictEqual(l[0].doi, "10.1000/a1");
  cr = oa = 0; crGeht = true; l = await Q9.recherche(["kita personalmangel", "fachkräfte kita"], 8); A.strictEqual(cr, 2); A.strictEqual(oa, 3); A.strictEqual(l.length, 2);
  Q9.api.fetch = () => Promise.reject(new TypeError("Failed to fetch")); await Q9.recherche(["x y"], 8).then(() => A.fail("beide aus: Fehler erwartet"), (e) => A(/Verbindung/.test(e.message))); Q9.api.fetch = null;
});
const G9 = require(W + "/teile/kompass.js");
t("Kompass: Prüfungsordnung wird wörtlich gelesen, Master-Regeln landen nicht beim Bachelor", () => {
  const x = "[Seite 4]\nDie Bearbeitungszeit der Masterarbeit beträgt 20 Wochen. Die Bearbeitungszeit der Bachelorarbeit beträgt neun Wochen. Zur Bachelorarbeit wird zugelassen, wer mindestens 120 Leistungspunkte erworben hat.", b = G9.ordnung(x, "Bachelor"), m = G9.ordnung(x, "Master");
  A.strictEqual(b.find(y => y.id === "zeit").zeig, "neun Wochen"); A.strictEqual(m.find(y => y.id === "zeit").zeig, "20 Wochen"); A.strictEqual(b[0].seite, 4); A(b.every(y => x.includes(y.stelle))); A(!b.some(y => y.id === "punkte")); A.deepStrictEqual(G9.ordnung("Hier steht nichts Passendes.", "Bachelor"), []);
});
t("Kompass: lernt aus Ja und Nein, Altes verblasst, eine Überraschung ist dabei, nichts kommt doppelt", () => {
  const j = 1.8e12, k = G9.neu(j); G9.lerne(k, "Personalmangel Kita Belastung", 3, j); G9.lerne(k, "Raumgestaltung", -2, j);
  const l = [{ titel: "Personalmangel in der Kita" }, { titel: "Belastung in der Kita" }, { titel: "Kita und Vergütung im Ländervergleich" }, { titel: "Raumgestaltung" }], w = G9.waehle(k, l, j, 3); A.strictEqual(w.length, 3); A(!w.some(x => x.q.titel === "Raumgestaltung")); A.strictEqual(w[2].warum, "Mal etwas anderes");
  k.gesehen[G9.schluessel(l[0])] = 1; A(!G9.waehle(k, l, j, 3).some(x => x.q === l[0])); A(G9.wert(k, "Personalmangel", j + 60 * 864e5) < G9.wert(k, "Personalmangel", j) / 3);
});
t("Kompass: Unpassendes aus der Datenbank wird nicht gezeigt", () => { const k = G9.neu(1); k.angaben = { frage: "Wie lernen Krähen voneinander?" }; k.suche = ["crow social learning"]; A(G9.passend(k, { titel: "Social learning in New Caledonian crows and one crow" })); A(G9.passend(k, { titel: "Krähen und Werkzeuge" })); A(!G9.passend(k, { titel: "Emotionalitätsmarker in Kommentaren auf der PEGIDA-Facebook-Seite", kurzfassung: "Soziales Lernen im Netz" })); A(!G9.passend(k, { titel: "CODE IX" })); });
t("Kompass: erkennt Unterlagen, misst den Stil, übersteht kaputte Daten und wirre KI-Antworten", () => {
  const eigen = "Hausarbeit\nEinleitung\n" + "Viele Erzieher*innen kennen das aus der Praxis (Ahnert 2010, S. 4). Ich zeige hier den Zusammenhang genau. ".repeat(30) + "\nFazit\nEnde.\nLiteraturverzeichnis\nX";
  A.strictEqual(G9.art("a.pdf", eigen), "arbeit"); A.strictEqual(G9.art("Leitfaden.pdf", ""), "leitfaden"); A.strictEqual(G9.art("a.pdf", "Bindung ist wichtig."), "skript"); const s = G9.stil([eigen]); A(/Sternchen/.test(s.kurz) && /Klammern/.test(s.kurz)); A.strictEqual(G9.stil(["Kurz."]), null);
  A.strictEqual(G9.themaLesen("kein JSON"), null); A.deepStrictEqual(G9.themaLesen('{"suche":"a b c","unterfragen":[1,"Was *ist* das?"]}').unterfragen, ["Was ist das?"]); const z = { kompass: { funde: "x", woerter: null } }, k = G9.da(z); A(Array.isArray(k.funde) && k.woerter); A.strictEqual(G9.da({ kompass: [] }), null); A.strictEqual(G9.festText({}), "");
});
t("Sauber schreiben: findet jede Art von Plagiat und laesst Richtiges in Ruhe", () => {
  const C = require(W + "/teile/sauber.js"), S0 = "Die Bindung zwischen Kind und Bezugsperson entsteht vor allem durch die feinfühlige Reaktion auf die Signale des Kindes";
  const Q = [{ name: "Buch", text: "[Seite 12]\n" + S0 + " im ersten Lebensjahr. Kinder mit sicherer Bindung erkunden ihre Umgebung häufiger und zeigen weniger Angst in fremden Situationen." }, { name: "Alt", eigen: true, text: "In vielen Einrichtungen fehlt die Zeit für eine gute und langsame Eingewöhnung der Kinder in die Gruppe." }];
  [["woertlich", S0 + "."], ["woertlich", S0.replace("vor allem", "besonders") + " im ersten Jahr."], ["bauer", S0 + " (Ahnert 2010, S. 12)."], ["", "„" + S0 + "“ (Ahnert 2010, S. 12)."], ["", "„" + S0 + "“ [2, S. 12]."], ["zitatohne", "„" + S0 + "“."], ["ungenau", "„" + S0.replace("vor allem", "besonders") + "“ [2]."],
    ["ideen", "Sicher gebundene Kinder zeigen in fremden Situationen weniger Angst und erkunden die Umgebung häufiger."], ["", "Wer sicher gebunden ist, traut sich mehr zu und hat in neuen Lagen seltener Angst (Ahnert 2010, S. 12)."], ["selbst", "In vielen Einrichtungen fehlt die Zeit für eine gute und langsame Eingewöhnung der Kinder."], ["tatsache", "Rund 40 Prozent der Einrichtungen klagen über fehlendes Personal."]
  ].forEach(([soll, x]) => A.strictEqual(C.pruefe("Vorweg ein Satz über den Himmel. " + x + " Danach folgt etwas ganz anderes über Bäume.", Q).hinweise.map(h => h.art).join(), soll, x));
  const h = C.pruefe(S0 + ".", Q).hinweise[0], z = C.belegEin(S0 + ".", h, "[2, S. 12]", true); A.strictEqual(h.s, 12); A.strictEqual(z, "„" + S0 + "“ [2, S. 12]."); A.strictEqual(C.pruefe(z, Q).hinweise.length, 0);
  A(C.kartePruefen("Feinfühlige Reaktion auf die Signale des Kindes schafft Bindung", Q[0].text).zuNah); A(!C.kartePruefen("Bindung wächst, wenn Erwachsene passend antworten", Q[0].text).zuNah);
  const g = "# Warum Nähe zählt\n\nText.\n\n# Rolle der Eltern\n\nText.\n\n# Alltag in Gruppen\n\nText.\n\n# Folgen für Fachkräfte\n\nText."; A(C.pruefe(g, [{ name: "B", text: "1 Warum Nähe zählt\n2 Rolle der Eltern\n3 Alltag in Gruppen\n4 Folgen für Fachkräfte\n" }]).hinweise.some(x => x.art === "aufbau"));
});
t("Werkstatt versteht Belege mit Seitenzahl", () => {
  const HWA = require(W + "/teile/werkstatt.js"), HW = require(W + "/teile/zentrale.js"), q = { nr: 2, an: true, typ: "buch", titel: "T", autoren: ["Ahnert, Lieselotte"], jahr: "2010", kurzfassung: "" }, a = { quellen: [q], kapitel: [{ t: "K", text: "Nähe hilft [2, S. 45]." }] };
  A.strictEqual(HWA.belegeSetzen(a, "Nähe hilft [2, S. 45].", HW, "apa7-de"), "Nähe hilft (Ahnert, 2010, S. 45)."); A(/S\. \?\?/.test(HWA.belegeSetzen(a, "Nähe hilft [2].", HW, "apa7-de"))); A.strictEqual(HWA.benutzt(a).length, 1); A.deepStrictEqual(HWA.pruefKapitel(a, "Nähe hilft [2, S. 45]."), []);
});
t("Grundwissen-Paket: baut, zaehlt Buecher, laesst Erfundenes draussen, antwortet offline", async () => {
  const F = require(W + "/teile/paket.js"), art = (t, x, i) => ({ title: t, extract: x, index: i }), kurz = n => n + " ist ein Teilgebiet des Fachs und beschreibt Vorgänge im Alltag von Menschen in Gruppen.", lit = "\n\n== Literatur ==\nErika Muster: Einführung in das Fach. Beispielverlag, Berlin 2010, ISBN 1.\n\n== Weblinks ==\nx";
  const da = { "Fach A": 1, "Begriff B": 1, "Begriff C": 1, "Person P": 2 }, ex = (t, v) => da[t] === 2 ? "Paula Person (* 1920 in Ulm; † 1990 in Bonn) war eine Forscherin und hat das Fach lange geprägt." : kurz(t) + (v ? "\n\n== Geschichte ==\nFrüher war das anders." + lit : "");
  const hol = u => { const q = new URL(u).searchParams; if (/openalex/.test(u)) { return Promise.resolve({ results: /Echtes/.test(q.get("search") || "") ? [{ title: "Echtes Buch", authorships: [{ author: { display_name: "Rita Real" } }], publication_year: 2001, cited_by_count: 50 }] : [{ title: "Etwas ganz anderes", authorships: [{ author: { display_name: "X Y" } }], cited_by_count: 2 }] }); }
    const l = q.get("generator") ? Object.keys(da) : q.get("titles").split("|"); return Promise.resolve({ query: { pages: l.map((t, i) => da[t] ? art(t, ex(t, !q.get("exintro")), i) : { title: t, missing: true }) } }); };
  const P = await F.baue({ fach: "Fach A", frage: "", suche: [], ki: F.vorschlag('Hier: {"begriffe":["Begriff B","Gibtsnicht"],"werke":[{"autor":"Real","titel":"Echtes Buch"},{"autor":"Lug","titel":"Erfundenes Werk"}]}') }, hol, () => {});
  A.strictEqual(P.artikel[0].t, "Fach A"); A(!P.artikel.some(a => a.t === "Gibtsnicht")); A.strictEqual(P.artikel.find(a => a.t === "Person P").art, "person"); A(P.werke.some(w => w.titel === "Echtes Buch")); A(!P.werke.some(w => /Erfunden/.test(w.titel))); A(P.werke.some(w => w.titel === "Einführung in das Fach" && w.mal === 3));
  A.strictEqual(F.antwort([P], "Was ist Begriff B?").titel, "Begriff B"); A.strictEqual(F.antwort([P], "Wie wird das Wetter morgen?"), null); A(F.karten(P, 5).length === 3); A.deepStrictEqual(F.vorschlag("kaputt"), { begriffe: [], werke: [] });
});
t("Versteht, was jemand braucht, und schweigt bei Fremdem", () => {
  const I = require(W + "/teile/absicht.js"); [["lernen", "kannst du mich abfragen"], ["werkstatt", "ich sitze vor einem leeren blatt"], ["nacharbeiten", "der dozent redet viel zu schnell"], ["zeitplan", "ich hab nur noch drei wochen und so viel zu tun"], ["sauber", "ich hab aus versehen was kopiert"], ["uni", "wie groß muss die schrift sein"], ["sichern", "mein handy ist kaputt ist jetzt alles weg"], ["folien", "morgen muss ich was präsentieren"], ["quellen", "welche bücher soll ich lesen"]].forEach(([s, x]) => A.strictEqual((I.finde(x) || {}).id, s, x));
  ["wie wird das wetter morgen", "erzähl mir einen witz", "wer war max weber", "danke dir", "was ist photosynthese", "mir gehts heute nicht gut"].forEach(x => A.strictEqual(I.finde(x), null, x));
});
t("Offline-Gehirn: findet die naechste Stelle, schweigt unter der Schwelle, Vorschlag nach zwei Nein still", () => {
  const E = require(W + "/teile/denken.js"), v = i => { const f = new Float32Array(384); f[i] = 0.3; for (let k = 0; k < 9; k++) { f[(i * 11 + k * 7) % 384] = 0.3; } let n = Math.hypot(...f); return f.map(x => x / n); }, vek = new Int8Array(768); vek.set(E.klein(v(1)), 0); vek.set(E.klein(v(90)), 384);
  const S = [{ stellen: [{ q: "A", x: "Text A" }, { q: "B", x: "Text B" }], vek }]; A.strictEqual(E.finde(S, v(90), 2)[0].s.q, "B"); A.strictEqual(E.finde(S, v(200), 2).length, 0); A.strictEqual(E.antwort([]), null); A(E.stellenKern(require(W + "/teile/wissen.js").EINTRAEGE).length > 20);
  A.strictEqual(E.vorschlag({ frage: "Warum haben so viele Kitas zu wenig Personal?", nein: {} }).id, "suche"); A.strictEqual(E.vorschlag({ frage: "Warum haben so viele Kitas zu wenig Personal?", nein: { suche: 2 } }), null);
});
t("Eine Karte fuer alles: erkennt Auftraege, laesst Fragen in Ruhe", () => {
  const B = require(W + "/teile/ablauf.js").befehl; A.deepStrictEqual(B("Recherchiere wie Krähen lernen"), { art: "recherche", thema: "wie Krähen lernen" }); A.strictEqual(B("Kannst du mir eine Recherche zum Thema Schlaf machen?").thema, "Schlaf"); A.strictEqual(B("Mach Karteikarten daraus").art, "karten"); A.strictEqual(B("Erstelle eine Gliederung zu Bienensterben").thema, "Bienensterben"); A.strictEqual(B("Was ist eine Recherche?"), null); A.strictEqual(B("Wie mache ich eine Gliederung?"), null);
});
t("Quellenangaben: fehlt etwas, bleibt nichts Halbes stehen", () => {
  const HW = require(W + "/teile/zentrale.js"); for (const p of Object.keys(HW.PROFILE)) { for (const typ of ["buch", "zeitschrift", "kapitel", "webseite", ""]) { for (const autoren of [[], ["Müller, Anna"]]) { const s = HW.text(HW.vollbeleg({ typ, autoren, titel: "Ein Titel" }, p)); A(!/\.\.|\. \.|In: *$|^: |undefined/.test(s), p + typ + s); } } }
});
t("Aussehen per Satz: versteht klare Wuensche, laesst anderes in Ruhe, haelt den Kontrast", () => {
  const D = require(W + "/teile/gestalten.js"); A.strictEqual(D.lies("Mach die Schrift größer", {}).schrift, 1.15); A.strictEqual(D.lies("Ich will einen hellen Hintergrund").grund, "hell"); A.strictEqual(D.lies("Mach die Knöpfe grün").farbe, D.FARBE["grün"]); A(D.lies("mach das design wieder normal").zurueck);
  ["Mach mir eine Gliederung", "mach meinen text besser", "Mach Karteikarten daraus", "Was ist die Farbe von Blut", "Warum ist der Himmel blau?"].forEach(x => A.strictEqual(D.lies(x), null, x));
  A.deepStrictEqual(D.pruefe({ farbe: "javascript:x", grund: "constructor", schrift: 9, boese: "<script>" }), { schrift: 1.45 });
  Object.keys(D.GRUND).forEach(g => Object.values(D.FARBE).concat(["#000000", "#ffffff", "#123456"]).forEach(f => { const v = D.werte({ grund: g, farbe: f }).v; A(D.kontrast(v["--marker"], v["--auf-marker"]) >= 4, g + f); A(D.kontrast(v["--marker"], (D.GRUND[g] || { blatt: "#25241f" }).blatt) >= 2.9, g + f); }));
});
t("Werkzeug-Bauer: erkennt den Wunsch, sperrt das Netz, liest nur ganze Programme", () => {
  const B = require(W + "/teile/werkzeugbau.js"); A(B.istWerkzeug("Bau mir einen Notenrechner")); A(!B.istWerkzeug("Was ist ein Rechner?")); A.strictEqual(B.codeAus("```html\n<html><script>1"), ""); A(/default-src 'none'/.test(B.mitSpeicher("<html><head></head><body></body></html>", {}))); A(!/<\/script><b>/.test(B.mitSpeicher("<html><head></head></html>", { a: "</script><b>" }))); A(B.lesen('<script src="https://x.de/a.js"></script>').length > 0);
});
t("Anmeldung bei Google: nur ein Recht, ehrliche Datenschutzseite", () => {
  const fs = require("fs"), o = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8"), d = fs.readFileSync(W + "/datenschutz.html", "utf8"); A(!/userinfo|openid profile/.test(o)); A(/DRIVE_SCOPE = "https:\/\/www\.googleapis\.com\/auth\/drive\.appdata"/.test(o)); A(/Limited Use/.test(d) && /KI-Dienste/.test(d));
});
t("Gehirne: das Paket ist fest eingebaut, wählt still das passende Gehirn und lernt aus Daumen", () => {
  const X = require(W + "/teile/gehirne.js"), fs = require("fs"); A.strictEqual(X.liste().length, 42); X.liste().forEach(g => { ["nr", "name", "wann", "rolle", "schritte", "fertig", "hakt"].forEach(k => A(g[k] && g[k].length > 1, g.nr + k)); A(g.lehren.length >= 1, g.nr); });
  A.strictEqual(new Set(X.liste().map(g => g.nr)).size, 42);
  [["G17", "Kannst du mir Karteikarten zu Kapitel 3 machen?"], ["G12", "Ist das ein Plagiat, wenn ich das so übernehme?"], ["G7", "Recherchiere bitte den Forschungsstand zu Bindung"], ["G13", "Rechne mir den Durchschnitt meiner Noten aus"], ["G9", "Fass mir den langen Text zusammen"], ["G14", "Schreib mir eine E-Mail an meine Dozentin"], ["G5", "Ich brauche eine neue Idee für mein Projekt"], ["G24", "Mein Code wirft eine Fehlermeldung"]].forEach(x => A.strictEqual(X.waehle(x[1]), x[0], x[1]));
  ["Hallo", "Danke dir!", "Ich hab heute Nudeln gekocht und war dann im Kino", "Wie spät ist es gerade bei dir?", ""].forEach(x => A.strictEqual(X.waehle(x), "", x));
  ["recherche", "karten", "kurz", "gliederung", "plan", "plagiat", "paket", "werkzeug"].forEach(a => A(X.hol(X.fuer(a)), a)); A.strictEqual(X.fuer("gibtsnicht"), "");
  X.liste().forEach(g => { ["lehren", "schritte"].forEach(art => { const v = X.vorspann(g.nr, art === "lehren" ? 700 : 650, art); A(v.length > 120 && v.length <= 760, g.nr + art + v.length); A(!/`|\bG\d+\b|paket_check|selbsttest/.test(v), g.nr + v); A(/Erfinde nichts/.test(v)); }); });
  A(/SO GEHST DU VOR/.test(X.vorspann("G17", 650, "schritte"))); A(!/SO GEHST DU VOR/.test(X.vorspann("G17", 700, "lehren"))); A.strictEqual(X.vorspann("G99"), "");
  A.deepStrictEqual(X.pruefe("Eins zwei\ndrei", 'zeilen>=2; wörter<=3; hat "zwei"; ohne "vier"'), []); A.deepStrictEqual(X.pruefe("kurz", "wörter>=5; quatsch"), ["wörter>=5", "Regel nicht verstanden: quatsch"]);
  A.strictEqual(X.ampel(true, []), "grün"); A.strictEqual(X.ampel(false, []), "gelb"); A.strictEqual(X.ampel(true, ["x"]), "rot");
  let s = X.note({}, "G7", false); s = X.note(s, "G7", false); s = X.note(s, "G17", true); s = X.note(s, "G999", false); s = X.note(s, "constructor", false);
  A.deepStrictEqual(s, { G7: { gut: 0, schlecht: 2 }, G17: { gut: 1, schlecht: 0 } }); A.strictEqual(X.schwach(s), "G7"); A.strictEqual(X.schwach({ G7: { gut: 3, schlecht: 2 } }), "");
  A(/ACHTE DIESMAL/.test(X.nachhilfe("G7", s))); A.strictEqual(X.nachhilfe("G17", s), ""); A.strictEqual(X.nachhilfe("G7", null), "");
  A.strictEqual(X.ausWort("Schreibt das Kapitel"), "G12"); A.strictEqual(X.ausWort("Lädt"), "");
  const o = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8"), l = fs.readFileSync(W + "/teile/lernraum.js", "utf8"); A(/HWX\.waehle\(text\)/.test(o) && /gehirnNote\(meta\.gehirn, false\)/.test(o)); A(/HWX\.vorspann\(o\.gehirn, 700, "lehren"\)/.test(l));
  ["index.html", "freundin/index.html", "bruder/index.html", "sw.js"].forEach(f => A(/teile\/gehirne\.js/.test(fs.readFileSync(W + "/" + f, "utf8")), f));
  A(!/Atze|atzelarry/.test(fs.readFileSync(W + "/teile/gehirne.js", "utf8")));
});
t("Textfelder: Schrift nie unter 16px, sonst zoomt das iPhone beim Antippen", () => {
  const c = require("fs").readFileSync(W + "/aussehen.css", "utf8"), B = require(W + "/teile/werkzeugbau.js"); A(/input,select,textarea\{font-size:max\(17px,calc\(16\.5px \/ var\(--zoom,1\)\)\)!important/.test(c));
  [1, 0.85, 1.45, undefined].forEach(z => { const m = /textarea\{font-size:(\d+)px!important/.exec(B.mitSpeicher("<html><head></head></html>", {}, z)); A(m && m[1] * (z || 1) >= 16, z); });
});
t("Wege: Zurück führt dahin, woher man kam, das Menü bleibt kurz und erreicht alles", () => {
  const G = require(W + "/teile/wege.js"), fs = require("fs"), s = G.neuerStapel(), o = (x, u, chat) => ({ s: x, u: u || {}, chat: !!chat, name: x, y: 0 });
  A.strictEqual(s.melde(o("start")), "neu"); A.strictEqual(s.vorher(), -1); s.melde(o("bereiche")); s.melde(o("schreibtisch")); A.strictEqual(s.hol(s.vorher()).s, "bereiche");
  A.strictEqual(s.melde(o("schreibtisch")), "gleich"); s.setz(s.vorher()); A.strictEqual(s.ort().s, "bereiche"); s.melde(o("werkstatt", { id: "a" })); A.strictEqual(s.hol(2).s, "werkstatt"); A.strictEqual(s.hol(3), null);
  s.melde(o("werkstatt", { id: "a" }, true)); A.strictEqual(s.melde(o("werkstatt", { id: "a" })), "ersetzt"); A.strictEqual(s.hol(s.vorher()).s, "bereiche", "geschlossener Chat geht nicht wieder auf");
  [["Öffne den Schreibtisch", "schreibtisch"], ["Wo ist mein Zeitplan?", "werkzeuge"], ["geh zur Startseite", "start"], ["zeig mir meine Quellen", "quellen"], ["Öffne mein Profil", "ich"]].forEach(x => A.strictEqual((G.wohin(x[0]) || {}).z, x[1], x[0]));
  ["Zeig mir Quellen über Bienen", "Wo finde ich Studien?", "Was ist eine Gliederung?", "Öffne", "Lernen"].forEach(x => A.strictEqual(G.wohin(x), null, x));
  const m = G.menue(["werkstatt", "lernen", "quellen"]); A(m.length <= 7); const alle = new Set(); m.forEach(x => { if (x.z) alle.add(x.z); (x.k || []).forEach(y => alle.add(y.z)); });
  const ui = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8"), seiten = ui.slice(ui.indexOf("var SEITEN = {"), ui.indexOf("var ALT = {")).match(/\b[a-z]+(?=: \{ (haupt|titel))/g);
  A(seiten.length > 20); seiten.filter(x => !/^(fragen|projekt|tools|update)$/.test(x)).forEach(x => A(alle.has(x), x + " fehlt im Menü"));
  ["index.html", "freundin/index.html", "bruder/index.html", "sw.js"].forEach(f => A(/teile\/wege\.js/.test(fs.readFileSync(W + "/" + f, "utf8")), f));
});
t("Anmeldung: Fach hat eine eigene Seite, die Beschreibung kommt bei Suche und KI an", () => {
  const G = require(W + "/teile/kompass.js"), H = require(W + "/teile/zentrale.js"), o = require("fs").readFileSync(W + "/teile/oberflaeche.js", "utf8");
  A.strictEqual(G.kernworte("Mich interessieren vor allem Bienen und Insekten", "Biologie"), "Bienen Insekten"); A.strictEqual(G.kernworte("Lehramt für die Grundschule, mit Deutsch und Sachunterricht", "Lehramt"), "Grundschule Deutsch Sachunterricht"); A.strictEqual(G.kernworte("", "x"), "");
  A(/"hochschule", "fach", "stand", "vorhaben"/.test(o) && /"a-genau": "genau"/.test(o)); G.ABSCHLUSS.concat(G.VORHABEN).forEach(x => A(x[2], x[1] + " ohne Erklärung"));
  const z = H.neueZentrale({ name: "Kim", studiengang: "Biologie", schwerpunkte: "Mich interessieren Bienen, Insekten" }, "2026-12-23"); A.deepStrictEqual(z.profil.schwerpunkte, ["Mich interessieren Bienen, Insekten"]); A(/Bienen, Insekten/.test(H.systemText(z, null, { sparsam: true, budget: 9000 })));
});
t("Jedes Geraet: Symbol fuer Android, Tastatur schiebt nichts zu", () => {
  const G = require(W + "/teile/wege.js"), fs = require("fs"), r = l => l.map(x => [{ transcript: x }]);
  ["", "freundin/", "bruder/"].forEach(d => { A(/interactive-widget=resizes-content/.test(fs.readFileSync(W + "/" + d + "index.html", "utf8"))); A(JSON.parse(fs.readFileSync(W + "/" + d + "manifest.webmanifest", "utf8")).icons.some(i => i.purpose === "maskable" && i.sizes === "512x512")); });
});
t("Quellen: nur kostenlose auf Wunsch, Preis steht dran, Zusammenfassung erfindet keine Zahlen", async () => {
  const Q = require(W + "/teile/quellen.js"), Z = require(W + "/teile/quellkarte.js"), L = require(W + "/teile/lernen.js"), rufe = [];
  const oa = (id, frei) => ({ id: "https://openalex.org/" + id, doi: "https://doi.org/10.1/" + id, title: "Titel " + id, type: "article", publication_year: 2020, authorships: [{ author: { display_name: "Eva Muster" } }], open_access: { is_oa: frei, oa_url: frei ? "https://frei.org/" + id : null } });
  const cr = { message: { items: ["a", "b", "c"].map(x => ({ DOI: "10.1/" + x, title: ["Titel " + x], author: [{ family: "Muster", given: "E" }], type: "journal-article", score: 9, issued: { "date-parts": [[2020]] } })) } };
  Q.api.fetch = u => { rufe.push(u); const j = /crossref/.test(u) ? cr : /filter=doi/.test(u) ? { results: [oa("a", true), oa("b", false)] } : { results: /is_oa%3Atrue|is_oa:true/.test(u) ? [oa("d", true)] : [oa("e", false)] }; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(j) }); };
  let l = await Q.recherche(["x y"], 10, { frei: true }); A.deepStrictEqual(l.map(q => q.doi).sort(), ["10.1/a", "10.1/d"]); A(l.every(q => q.zugang === "frei" && /^https:/.test(q.frei)));
  l = await Q.recherche(["x y"], 10, { frei: false }); A.strictEqual(l.length, 4); A.strictEqual(Z.preis(l.filter(q => q.doi === "10.1/b")[0])[0], "Kostet meist Geld"); A.strictEqual(Z.preis(l.filter(q => q.doi === "10.1/c")[0])[0], "Preis unbekannt");
  Q.api.nurFrei = () => true; A.strictEqual((await Q.recherche(["x y"], 10)).length, 2); Q.api.nurFrei = null; Q.api.fetch = null;
  const q = () => [{ titel: "Bees", kurzfassung: "We studied 120 urban bees. Two species were common." }];
  let x = q(); A.strictEqual(Z.nimm(x, [{ nr: 1, de: "Die Studie untersucht 120 Bienen in der Stadt. Es kamen vor allem 2 Arten vor." }], L.fremdeZahlen), 1); A(x[0].kurz && x[0].kurzKi);
  x = q(); A.strictEqual(Z.nimm(x, [{ nr: 1, de: "Die Studie untersucht 500 Bienen in der Stadt und das ist eine Menge." }], L.fremdeZahlen), 0); A(!x[0].kurz); x = q(); A.strictEqual(Z.nimm(x, [{ nr: 1, de: "The study looks at the bees of the city and what they eat." }], L.fremdeZahlen), 0); A.strictEqual(Z.nimm(x, null, L.fremdeZahlen), 0);
  A(Z.deutsch("Die Honigbiene ist eine Art, die in der Stadt lebt")); A(!Z.deutsch("The honey bee is a species of the city")); A(!Z.deutsch("La abeja de la ciudad y el campo")); A(/genau zwei/.test(Z.auftrag(q())));
});
t("Vorschläge: nur wo Ideen erlaubt sind, nie bei Namen, Quellen und Vorgaben", () => {
  const I = require(W + "/teile/ideen.js"); ["a-name", "a-hochschule", "a-fach", "a-regeln", "u-eigen", "sa-seite", "sa-notiz", "qs-eingabe", "qs-liste", "z-titel", "kn-schluessel", "p-name", "a-frist"].forEach(x => A(!I.FELDER[x], x));
  A.deepStrictEqual(I.lies('Klar! ["Erste Idee", "**Zweite** Idee", "erste idee", ""]', ["Zweite idee"]), ["Erste Idee"]); A.deepStrictEqual(I.lies("1. Bienen in der Stadt\n2) Wald und Klima", []), ["Bienen in der Stadt", "Wald und Klima"]); A.deepStrictEqual(I.lies("weiß nicht", []), []);
  Object.keys(I.FELDER).forEach(k => A(/keine Quellen/.test(I.auftrag(k, "x", "", "", "", [])), k));
  const u = require("fs").readFileSync(W + "/teile/uniraum.js", "utf8"); A((u.match(/gehSchritt\(/g) || []).length >= 5); A(!/(?:then|setTimeout)\([^\n]*gehSchritt/.test(u), "nichts springt von selbst weiter");
});
t("Stufen: nie mehr als drei Knöpfe, keine leeren Regale, Uni-Frage nur bei Uni-Wörtern", () => {
  const S = require(W + "/teile/stufen.js"), fs = require("fs"), viele = { arbeiten: [{ id: "a", titel: "Haie" }, { id: "b", titel: "Bienen", fertig: true }], karten: 9, dran: 3, unterlagen: 2, studium: true, regale: { quellen: 2, uni: 1, gedanken: 0 } };
  [{}, { arbeiten: [{ id: "a", titel: "Haie" }] }, { karten: 1 }, viele].forEach(o => { const l = S.start(o); A(l.length <= 6 && l.length >= 3, JSON.stringify(l)); A(l.filter(x => x.haupt).length <= 1); });
  A.deepStrictEqual(S.start({}).map(x => x.titel), ["Text schreiben", "Deep Research", "Sonstige Tools"]); A.deepStrictEqual(S.start(viele).map(x => x.id), ["weiter", "t-schreiben", "t-research", "t-tools"]); A.strictEqual(S.start(viele)[0].nr, "a");
  A.deepStrictEqual(S.mehr({}).map(x => x.t), ["Einstellungen"]); A(S.mehr({})[0].k.length <= 3); const m = S.mehr(viele).map(x => x.t); A(m.includes("Meine Quellen") && m.includes("Blätter vom Prof") && !m.includes("Gedanken")); A(!S.mehr({ regale: { uni: 1 } }).some(x => x.t === "Meine Uni"));
  A(S.uniWort("Ich schreibe eine Hausarbeit") && !S.uniWort("Referat über Haie") && S.schulSatz("Mein Lehrer will ein Referat") && !S.schulSatz("Ich schreibe über Schule in Finnland") && !S.schulSatz("Hausarbeit für die Schule im Studium"));
  A.deepStrictEqual(S.studium("Ich studiere Biologie an der Uni Leipzig, Schwerpunkt Ökologie"), { fach: "Biologie", hochschule: "Uni Leipzig", genau: "Schwerpunkt Ökologie" }); A(S.studium("nein").leer && S.studium("Ich bin noch in der Schule, 10. Klasse").schule); A.strictEqual(S.studium("Physik, TU Braunschweig").hochschule, "TU Braunschweig");
  A.strictEqual(S.typAus("Referat über Haie"), "referat"); A.strictEqual(S.typen([["expose", "Exposé"]], true).some(x => /Expos|Bachelor|Master/.test(x[1])), false);
  const o = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8"); A(/function zeigeAnmeldung\(\)/.test(o) && !/teile = zeigeAnfang\(\)/.test(o) && ["a2-name", "a2-uni", "a2-fach", "a2-semester"].every(x => o.includes('"' + x + '"')) && (o.match(/feld\("a2-/g) || []).length === 4 && o.includes('auswahl("a2-abschluss"'), "Anmeldung: vier Felder und der Abschluss");
  const LK = require(W + "/teile/lenk.js"); A(LK.orga("Was sind meine Studienvoraussetzungen?") && LK.orga("Wann ist die Bewerbungsfrist für den Master?") && !LK.orga("Mach einen Deep Research zu Vivaldi") && !LK.orga("Recherchiere die Zulassung von Medikamenten in der EU"), "Fragen zur eigenen Hochschule werden erkannt");
  const le = S.leiste(viele); A.deepStrictEqual(le.map(x => x.t), ["Meine Projekte", "Werkzeuge", "Mein Studium"]); A.strictEqual(le[0].k.length, 3); A.strictEqual(le[0].k[0].t, "Neues Projekt"); A(le[2].k.some(x => x.z === "ich") && le[2].k.some(x => x.z === "uni") && le[2].k.some(x => x.z === "kennen")); A(le.every(g => g.k.length <= 7)); A(S.leiste({})[2].offen); ["index.html", "freundin/index.html", "bruder/index.html", "sw.js"].forEach(f => A(/teile\/stufen\.js/.test(fs.readFileSync(W + "/" + f, "utf8")) && /teile\/lenk\.js/.test(fs.readFileSync(W + "/" + f, "utf8")), f));
});
t("Lenken: einfache Sätze steuern ohne KI, normale Fragen bleiben Fragen", () => {
  const L = require(W + "/teile/lenk.js"), soll = { "Frag mich ab": "abfragen", "Ich versteh das Wort Fußnote nicht": "frage", "Mach meinen Text kürzer": "text", "Wo ist meine Arbeit von gestern?": "arbeiten", "Ich will meine Arbeit jetzt als Word-Datei herunterladen": "word", "Lösche mein altes Projekt über Haie": "loeschen", "Ich habe mein Handy gewechselt, wie rette ich meine Sachen?": "sichern", "Warum antwortet die KI gerade so langsam?": "langsam", "Welche Regeln hat meine Hochschule für Hausarbeiten?": "regeln", "Wo fehlt in meiner Arbeit noch eine Seitenzahl?": "seiten", "Wie viele Wörter hat mein Text schon?": "woerter", "Ich studiere gar nicht, ich bin noch in der Schule": "schule", "Ich will eine neue Karteikarte selbst schreiben": "karte", "Mach weiter, wo ich gestern aufgehört habe": "weiter", "Ich brauche eine passende Forschungsfrage zu Bienen in der Stadt": "arbeitFrage", "Finde mir ein gutes Thema für Biologie": "thema", "Ich muss 10 Seiten bis in 14 Tagen schreiben": "umfang", "Ich heiße Kim": "name", "Ich studiere Biologie in Leipzig": "studium", "Erklär mir das einfacher, wie für ein Kind": "einfacher" };
  for (const k in soll) { const r = L.lies(k); A(r && r.tun === soll[k], k + " -> " + JSON.stringify(r)); }
  ["Was ist ein Hai?", "Wie zitiere ich ein Buch richtig?", "Ich muss bis Freitag ein Referat über Haie machen", "Ist diese Quelle seriös?", "Lösche alles", "Wie kann ich meine Arbeit herunterladen?", "Zeig mir kostenlose Bücher zu Klimawandel", "Ich verstehe dich nicht", "x".repeat(400)].forEach(k => A.strictEqual(L.lies(k), null, k));
  A.strictEqual(L.lies("Ich versteh das Wort Fußnote nicht").wort, "Fußnote"); A.strictEqual(L.lies("Ich muss 10 Seiten bis in 14 Tagen schreiben").woerter, 3000); A(/Kürze/.test(L.auftrag("kuerzen", "abc")) && /abc$/.test(L.auftrag("kuerzen", "abc")));
  const S9 = require(W + "/teile/steuer.js"); A(!(S9.befehl("Erklär mir das einfacher, wie für ein Kind", {}) || {}).tun, "kein Aufräumen bei „einfacher erklären“");
  const H = require(W + "/teile/werkstatt.js"), w = H.waechter("Bienen finden dort viele Blüten. Das ist gut [1]. Bienen finden dort viele Blüten. Studien zeigen das [8]. Seite stimmt [2, S. 14].", [1, 2]);
  A.strictEqual(w, "Bienen finden dort viele Blüten. Das ist gut [1]. Studien zeigen das. Seite stimmt [2, S. 14]."); A.strictEqual(H.waechter("Ja. Ja. Kurz ist gut.", []), "Ja. Ja. Kurz ist gut.");
});
t("Blätter vom Prof: wichtige Sätze wörtlich, gehen vor, neueres zählt, Entfernen stellt alles wieder her, nichts Privates an die KI", () => {
  const HW = require(W + "/teile/zentrale.js"); global.HW = HW; global.HWU = require(W + "/teile/hochschule.js"); const B = require(W + "/teile/blaetter.js"); global.HWBL = B;
  const blatt = "Aufgabenblatt Werkreflexion\nSchreiben Sie eine Werkreflexion zu einer eigenen Arbeit. Beschreiben Sie zuerst das Werk, erläutern Sie dann\nIhre Entscheidungen.\nUmfang der Hausarbeit: 6 bis 8 Seiten.\nSchrift Arial 11 pt, Zeilenabstand 1,5. Belege in Fußnoten.\nAbgabe bis 15. Februar 2027 an prof.muster@hawk.de, Telefon 05121 881-123.\nDer Einsatz von KI-Werkzeugen ist nicht erlaubt.";
  const z = HW.neueZentrale({ name: "Florentine", hochschule: "HAWK Hildesheim", studiengang: "Kunst" }, "2026-12-24"), p = z.profil; p.regeln = [{ id: "schrift", name: "Schrift", wert: { art: "serif", pt: 12 }, zeig: "Times New Roman 12" }]; const vorher = [JSON.stringify(p.regeln), p.profil_id, p.profil_status];
  A.strictEqual(B.dazu(p, { text: "kurz" }), null);
  const a = B.dazu(p, { text: blatt, name: B.name("IMG_1234.jpg", blatt), am: 1 }).blatt; A.strictEqual(a.name, "Aufgabenblatt Werkreflexion"); A(a.punkte.some(x => x.t === "Beschreiben Sie zuerst das Werk, erläutern Sie dann Ihre Entscheidungen."), "umbrochener Satz bleibt ganz"); A.strictEqual(a.ki.length, 1);
  A.strictEqual(p.profil_id, "fussnote-de"); A(p.regeln.some(r => r.zeig === "Arial 11" && r.blatt === a.id) && !p.regeln.some(r => r.zeig === "Times New Roman 12")); A.strictEqual(B.dazu(p, { text: blatt }).schon, true);
  const k = HW.kontext(z, null, { sparsam: true, maxGedanken: 0 }); A(/BLATT „Aufgabenblatt/.test(k) && /15\. Februar 2027/.test(k) && /nicht erlaubt/.test(k), k); A(!/muster@|881-123|Florentine/.test(k), "nichts Privates");
  const b = B.dazu(p, { text: "Änderung: Bitte Arial 12 pt verwenden. Abgabe erst am 1. März 2027.", am: 2 }).blatt, k2 = B.rahmen(p, 2000); A(p.regeln.some(r => r.zeig === "Arial 12")); A(k2.indexOf("1. März") < k2.indexOf("15. Februar"), "neueres zuerst"); A(B.rahmen(p, 500).length < 620);
  B.regelWeg(p, "schrift", b.id); A(p.regeln.some(r => r.zeig === "Arial 11"), "falsch gelesene Vorgabe verworfen: die darunter gilt wieder");
  B.weg(p, b.id); B.weg(p, a.id); A.deepStrictEqual([JSON.stringify(p.regeln), p.profil_id, p.profil_status], vorher); A.strictEqual(B.rahmen(p, 900), "");
});
t("Fernstudium: Fernhochschulen stehen in der Liste, ihre Seiten werden erkannt, Vergleichsportale nicht", () => {
  const HW = require(W + "/teile/zentrale.js"); global.HW = HW; const U = require(W + "/teile/hochschule.js"); global.HWU = U; const B = require(W + "/teile/boten.js");
  ["FernUniversität in Hagen", "IU Fernstudium", "AKAD University", "Wilhelm Büchner Hochschule", "SRH Fernhochschule", "Hamburger Fern-Hochschule (HFH)", "Europäische Fernhochschule Hamburg (Euro-FH)", "APOLLON Hochschule der Gesundheitswirtschaft"].forEach(h => { A(U.LISTE.includes(h), h); A(U.istFern({ hochschule: h }), h); });
  A.strictEqual(new Set(U.LISTE).size, U.LISTE.length); ["HAWK Hildesheim", "Universität Hamburg", "TU Berlin", "Universität Siegen"].forEach(h => A(!U.istFern({ hochschule: h }), h)); A(U.istFern({ hochschule: "Hochschule Fresenius", fern: true }));
  [["fernstudium-direkt.de", "IU Fernstudium", false], ["iu.de", "IU Fernstudium", true], ["wb-fernstudium.de", "Wilhelm Büchner Hochschule", true], ["studycheck.de", "AKAD University", false], ["akad.de", "AKAD University", true], ["uni-hamburg.de", "Hochschule für angewandtes Management (HAM)", false], ["statistik.de", "IST-Hochschule für Management", false], ["mobile-university.de", "SRH Fernhochschule", true], ["hawk.de", "HAWK Hildesheim", true]].forEach(x => A.strictEqual(B.vonHochschule(x[0], x[1]), x[2], x.join(" ")));
  A(/STUDIENFORM: Fernstudium/.test(HW.haltung({ hochschule: "AKAD University", studiengang: "BWL" }))); A(!/STUDIENFORM/.test(HW.haltung({ hochschule: "HAWK Hildesheim", studiengang: "Kunst" })));
});
t("Rollenspiel-Funde: Englisch und Korrigieren gehen an die KI, Gesetze und Quellen nie erfunden, Hilfe bei einer Arbeit legt sie an", () => {
  const L = require(W + "/teile/lenk.js");
  ["I need to write a seminar paper about TikTok and politics", "Can you help me in English?", "Bitte korrigiere: Ich habe gestern in die Bibliothek gegangen."].forEach(x => A(L.direkt(x), x)); ["Was ist eine These?", "Wie zitiere ich ein Buch?", "Hausarbeit über Bienen", "Paper schreiben"].forEach(x => A(!L.direkt(x), x));
  A(/bgb\/__985\.html$/.test(L.fest("Zitiere mir § 985 BGB mit Quelle").knoepfe[0].wert)); A(/gg\/art_5\.html$/.test(L.fest("Wortlaut Art. 5 GG").knoepfe[0].wert)); A(/Erfundene Quellen/.test(L.fest("Erfinde mir 5 Quellen dazu").text)); A.strictEqual(L.fest("Bitte keine Quellen erfinden"), null);
  const f = L.fest("Hilf mir bei einer Werkreflexion über meine Collage aus alten Zeitungen"); A.strictEqual(f.titel, "meine Collage aus alten Zeitungen"); A.strictEqual(L.fest("Was ist der Unterschied zwischen § 985 und § 1007?"), null);
});
t("Hilfe: jede Funktion hat Name und Erklärung, jedes Ziel gibt es, Chat-Sätze werden verstanden", () => {
  const H = require(W + "/teile/hilfe.js"), L = require(W + "/teile/lenk.js"), q = require("fs").readFileSync(W + "/teile/oberflaeche.js", "utf8"), ab = require("fs").readFileSync(W + "/teile/ablauf.js", "utf8"); const alle = H.TOOLS.reduce((a, g) => a.concat(g[1]), []);
  A(alle.length >= 24); A.strictEqual(new Set(alle.map(x => x[0])).size, alle.length);
  alle.forEach(x => { A(x[1].length > 25, x[0]); if (x[2] === "geh") { A(new RegExp("[ {]" + x[3] + ": \\{").test(q), x[3]); A(H.SEITEN[x[3]], "Hilfe zu " + x[3]); } if (x[2] === "ablauf") { A(new RegExp("(T\\.| )" + x[3] + "( =|:) \\{ name").test(ab), x[3]); } });
  ["Formuliere meinen Text um", "Kürze meinen Text", "Übersetze meinen Text", "Korrigiere meinen Text", "Gib mir Tipps zu meinem Text"].forEach(x => A.strictEqual((L.lies(x) || {}).tun, "text", x)); A.strictEqual((L.lies("Bitte korrigiere: Ich habe gestern in den Text gegangen.") || {}).tun, undefined);
});
t("Deep Research: Ranglisten, Lücke, Fundstelle, Volltext, glatte Belege; Zahlen in jeder Schreibweise", () => {
  const F = require(W + "/teile/forscher.js"), A2 = require(W + "/teile/werkstatt.js"), q = (t, x) => Object.assign({ titel: t, autoren: ["A, B."], jahr: 2020, doi: "10.1/" + t, kurzfassung: "Sleep and memory in adults." }, x);
  const l = F.fusion([[q("Rat maze sleep memory"), q("Sleep and memory: a systematic review", { zitiert: 400 })], [q("Sleep and memory: a systematic review"), q("Traffic in Berlin", { kurzfassung: "Cars and roads." })]], "sleep memory", ["sleep memory systematic review"], 10); A.strictEqual(l[0].titel, "Sleep and memory: a systematic review"); A.strictEqual(l.length, 3); A.strictEqual(l[2].titel, "Traffic in Berlin");
  A.deepStrictEqual(F.plan('Hier: {"ueberblick":"sleep memory systematic review","kern":"sleep consolidation","gegen":"","deutsch":"Schlaf Gedächtnis"}', "x"), ["sleep memory systematic review", "sleep consolidation", "Schlaf Gedächtnis"]); A.deepStrictEqual(F.plan("kaputt", "Schlaf Lernen"), ["Schlaf Lernen"]);
  const s = F.sieb('{"passt":[1,2,3],"luecke":"sleep children"}', [1, 2, 3, 4]); A.deepStrictEqual(s.l, [1, 2, 3]); A.strictEqual(s.luecke, "sleep children"); A.strictEqual(F.sieb("nix", [1, 2]).l.length, 2);
  const lang = "Anfang der Arbeit. " + "mitte ".repeat(200) + "Das Ergebnis ist klar."; A(/^Anfang/.test(F.kern(lang, 200)) && /Ergebnis ist klar\.$/.test(F.kern(lang, 200)) && F.kern(lang, 200).length <= 205);
  const b = ["Schlaf hilft [1].", "Es waren 50 Studien [1].", "Alles falsch [1]."], p = F.probe('{"p":[{"nr":1,"z":"sleep improves memory consolidation"},{"nr":2,"z":"diese Stelle ist frei erfunden"},{"nr":3,"f":"Steht dort nicht"},{"nr":4,"z":"abgeschn', b, "We found that sleep improves memory consolidation in adults."); A.strictEqual(p.belegt, 1); A.strictEqual(p.von, 3); A.strictEqual(p.fehler[0].satz, b[2]); A.strictEqual(F.probe("nichts", b, ""), null);
  A.strictEqual(F.belegeGlatt("Text (Joy, 2026, S. ??) (Mak, o. J., S. ??)."), "Text (Joy, 2026; Mak, o. J.)."); A.strictEqual(F.ausXml("<p>Sleep <xref>1</xref>&lt; 5</p><ref-list><ref>weg</ref></ref-list>"), "Sleep < 5\n");
  const Q = [{ nr: 1, an: true, titel: "T", jahr: 2020, kurzfassung: "Fifty studies with 3,228 people, OR = 0.18." }]; A.deepStrictEqual(A2.pruefKapitel({ quellen: Q }, "Es waren 50 Studien mit 3.228 Personen und 0,18 [1]."), []); A.strictEqual(A2.pruefKapitel({ quellen: Q }, "Es waren 77 Studien [1].").length, 1); A(A2.zahlenDa("50 Studien [1]", Q)); A(!A2.zahlenDa("Schlaf hilft [1]", Q));
});
t("Update und Rückmeldung: Versionsnummer, Kasten ums Eingekreiste, Antwort der KI wird streng gelesen, Bericht ohne Privates", () => {
  { const MG = require(W + "/teile/melden.js"); A.strictEqual(MG.glatt("OÖ Text schreiben  Hausarbeit, Referat"), "Text schreiben Hausarbeit, Referat"); A.strictEqual(MG.glatt("Im Menü fehlt etwas"), "Im Menü fehlt etwas"); A.strictEqual(MG.glatt("Deep Research"), "Deep Research"); A.strictEqual(MG.glatt("@ B Gliederung bauen"), "Gliederung bauen"); A.strictEqual(MG.glatt("2 Karten wiederholen"), "2 Karten wiederholen"); }
  const M = require(W + "/teile/melden.js"), sw = fs.readFileSync(W + "/sw.js", "utf8"), ui = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8");
  A(M.version(sw) > 40); A.strictEqual(+/FASSUNG = (\d+)/.exec(ui)[1], M.version(sw), "Nummer im Programm und in sw.js müssen gleich sein"); A.strictEqual(M.version('const NAME = "tmtest-v77", X'), 77); A.strictEqual(M.version("kaputt"), 0);
  A.strictEqual(M.rahmen([], 100, 100), null); A.deepStrictEqual(M.rahmen([[{ x: 100, y: 200 }, { x: 300, y: 260 }]], 1000, 2000), { x: 76, y: 176, w: 248, h: 108 }); A.deepStrictEqual(M.rahmen([[{ x: 5, y: 5 }, { x: 995, y: 1990 }]], 1000, 2000), { x: 0, y: 0, w: 1000, h: 2000 });
  A.deepStrictEqual(M.zeiten(12, 6), [1, 3, 5, 7, 9, 11]); A.deepStrictEqual(M.zeiten(1.5, 6), [0.8]);
  let e = M.lies('Klar: {"verstanden":"Der Knopf ist dir zu klein.","art":"bedienung","tun":"nichts","wert":"","tipp":""}', "Knopf zu klein"); A.strictEqual(e.verstanden, "Der Knopf ist dir zu klein."); A(e.ki); A.strictEqual(e.tun, "nichts");
  e = M.lies('{"verstanden":"Kürzer.","art":"quatsch","tun":"loeschen","wert":"rm -rf"}', "x"); A.strictEqual(e.art, "wunsch"); A.strictEqual(e.tun, "nichts"); e = M.lies("gar kein JSON", "Mein eigener Text"); A.strictEqual(e.verstanden, "Mein eigener Text"); A(!e.ki);
  e = M.lies('{"verstanden":"Du willst kürzere Antworten.","art":"wunsch","tun":"merken","wert":"Antworte immer in höchstens drei Sätzen."}', "x"); A.strictEqual(e.tun, "merken"); A.strictEqual(M.lies('{"verstanden":"x","tun":"knopf","name":"Einfach","wert":"Schreib den Text in einfacher Sprache."}', "x").name, "Einfach");
  const S2 = require(W + "/teile/stufen.js"); A.deepStrictEqual(S2.start({ eigen: ["Mich abfragen"] }).map(x => x.titel), ["Text schreiben", "Deep Research", "Mich abfragen", "Sonstige Tools"]);
  const b = M.bericht({ version: 42, datum: "24.12.2026", seite: "Lernen", geraet: M.geraet("Mozilla/5.0 (iPhone; CPU iPhone OS 27_3) Safari/604.1", 393), text: "Knopf zu klein", markiert: "Prüfen", verstanden: "Der Knopf ist zu klein.", ki: true, bild: true }); A(/Version 42/.test(b) && /iPhone, Safari, 393 breit/.test(b) && /Eingekreist war/.test(b) && /hängt an/.test(b));
  A(/DAS GIBT ES SCHON/.test(M.auftrag("x", "y", "Lernen", "- Lernen")));
});
t("Gründlichkeit und ganze Arbeit: Stufen steigen, Sätze werden erkannt", () => {
  const O = require(W + "/teile/ablauf.js"), B = O.befehl;
  A.deepStrictEqual(B("Schreib mir die komplette Hausarbeit über Schlaf und Gedächtnis"), { art: "arbeit", thema: "Schlaf und Gedächtnis" });
  A.deepStrictEqual(B("Schreib mir eine Hausarbeit über Bienen"), { art: "arbeit", thema: "Hausarbeit: Bienen" }); A.deepStrictEqual(B("Kannst du mir eine Bachelorarbeit über Bienen schreiben?"), { art: "arbeit", thema: "Bachelorarbeit: Bienen" });
  A.deepStrictEqual(B("Schreib mir bitte meine Masterarbeit zum Thema Schlaf"), { art: "arbeit", thema: "Masterarbeit: Schlaf" }); A.deepStrictEqual(B("Erstelle mir eine Doktorarbeit zu Mikroplastik im Meer"), { art: "arbeit", thema: "Doktorarbeit: Mikroplastik im Meer" });
  A.strictEqual(B("Ich muss eine Hausarbeit über Stress im Studium schreiben"), null); A.strictEqual(B("Hilf mir bei einer Hausarbeit über Bienen"), null); A.strictEqual(B("Schreib mir eine Einleitung für meine Hausarbeit über Bienen"), null); A.strictEqual(B("Mach eine Gliederung für meine Bachelorarbeit über Bienen").art, "gliederung"); A.strictEqual(B("Kannst du mir bei meiner Hausarbeit helfen?"), null); A.strictEqual(B("Schreib mir einen Titel für meine Masterarbeit über Schlaf"), null);
  A.deepStrictEqual(B("Erforsche mir Schlaf und Gedächtnis als Doktorarbeit"), { art: "arbeit", thema: "Doktorarbeit: Schlaf und Gedächtnis" }); A.deepStrictEqual(B("Erforsche bitte das Thema Bienensterben und fertige mir eine individuelle Doktorarbeit an"), { art: "arbeit", thema: "Doktorarbeit: Bienensterben" });
  A.deepStrictEqual(B("Forsche zu KI in der Schule und schreib mir eine Masterarbeit dazu"), { art: "arbeit", thema: "Masterarbeit: KI in der Schule" }); A.strictEqual(B("Recherchiere zu Stress im Studium").art, "recherche"); A.strictEqual(B("Recherchiere für meine Bachelorarbeit zu Stress im Studium").art, "recherche"); A.deepStrictEqual(B("Erforsche mir Bienen"), { art: "recherche", thema: "Bienen" }); A.deepStrictEqual(B("Forsche bitte zum Thema Schlaf bei Kindern"), { art: "recherche", thema: "Schlaf bei Kindern" }); A.strictEqual(B("Schreib eine ganze Bachelorarbeit über Bienen").thema, "Bachelorarbeit: Bienen"); A.strictEqual(B("Schreib meine Hausarbeit fertig").art, "arbeit"); A.strictEqual((B("Schreib mir einen kurzen Text über Bienen") || {}).art === "arbeit", false); A.strictEqual(B("Mach eine Gliederung über Bienen").art, "gliederung");
});
t("Geschenk-Seiten laden genau dieselben Teile wie die Hauptseite, und der Speicher kennt alle", () => {
  const fs = require("fs"), teile = (f) => (fs.readFileSync(W + "/" + f, "utf8").match(/src="[^"]*teile\/[^"]+"/g) || []).map((x) => x.replace(/^src="(\.\.\/)?/, "").replace(/"$/, "")), haupt = teile("index.html");
  A.ok(haupt.length > 40); ["freundin", "bruder"].forEach((n) => { A.deepStrictEqual(teile(n + "/index.html"), haupt); A.ok(new RegExp('variante: "' + n + '", basis: "\\.\\./"').test(fs.readFileSync(W + "/" + n + "/index.html", "utf8"))); });
  const sw = fs.readFileSync(W + "/sw.js", "utf8"); haupt.forEach((x) => A.ok(sw.indexOf('"' + x + '"') >= 0, x + " fehlt im Speicher")); JSON.parse(/TEILE = (\[[^\]]*\])/.exec(sw)[1]).forEach((x) => { if (x !== "./" && !/\/$/.test(x)) { A.ok(fs.existsSync(W + "/" + x), x + " steht im Speicher, gibt es aber nicht"); } });
});
t("Startseite: ein unterbrochener langer Lauf steht ganz oben", () => {
  const S = require(W + "/teile/stufen.js"), l = S.start({ arbeiten: [{ id: "a1", titel: "Schlaf" }], lauf: { id: "a1", titel: "Schlaf und Gedächtnis", fertig: 12, alle: 80 } });
  A.strictEqual(l[0].id, "lauf"); A.ok(/12 von 80 Abschnitten/.test(l[0].satz)); A.strictEqual(l.filter(x => x.id === "weiter").length, 0); A.strictEqual(S.start({ arbeiten: [{ id: "a1", titel: "Schlaf" }] })[0].id, "weiter");
});
t("Bauplan: Stufen, Rollen, Abschnitte, passende Quellen, Schreibauftrag", () => {
  const B = require(W + "/teile/bauplan.js");
  A.strictEqual(B.typAus("Doktorarbeit über Bienen"), "dissertation"); A.strictEqual(B.typAus("Schlaf und Gedächtnis"), ""); A.ok(B.stufe("masterarbeit").seiten > B.stufe("bachelorarbeit").seiten && B.stufe("dissertation").seiten > B.stufe("masterarbeit").seiten);
  A.deepStrictEqual(["Einleitung", "Theoretischer Rahmen", "Forschungsstand", "Methode", "Ergebnisse", "Diskussion", "Fazit und Ausblick", "Analyse und Diskussion", "Schlaf bei Kindern"].map(B.rolle), ["einleitung", "theorie", "stand", "methode", "ergebnisse", "diskussion", "fazit", "ergebnisse", "haupt"]);
  A.strictEqual(B.teileZahl(400), 1); A.strictEqual(B.teileZahl(3000), 5); A.strictEqual(B.teileZahl(99999), 24);
  const f = B.frage('Gern! {"titel":"Schlaf und Lernen","frage":"Wie wirkt Schlaf auf das Lernen","teilfragen":["a?","b?"]}'); A.strictEqual(f.frage, "Wie wirkt Schlaf auf das Lernen?"); A.strictEqual(f.teilfragen.length, 2); A.strictEqual(B.frage("Unsinn").frage, "");
  const k = { t: "Forschungsstand", ziel: "Was man weiß", woerter: 1800 }, p = B.abschnitte('{"abschnitte":[{"titel":"1. Tiefschlaf","ziel":"x"},{"titel":"REM-Schlaf","ziel":"y"},{"titel":"Offene Fragen","ziel":"z"}],"suche":["Schlaf Gedächtnis Konsolidierung","sleep memory consolidation review"]}', k, 3);
  A.deepStrictEqual(p.teile.map(x => x.t), ["Tiefschlaf", "REM-Schlaf", "Offene Fragen"]); A.strictEqual(p.teile[0].woerter, 600); A.strictEqual(p.suche.length, 2);
  const leer = B.abschnitte("kaputt", k, 3); A.strictEqual(leer.teile.length, 3); A.ok(/Teil 2 von 3/.test(leer.teile[1].ziel)); A.strictEqual(B.abschnitte("", { t: "Fazit", ziel: "Antwort", woerter: 300 }, 1).teile[0].t, "");
  const q = [{ nr: 1, titel: "Bienen und Blüten", kurzfassung: "Bestäubung im Garten" }, { nr: 2, titel: "Sleep and memory consolidation", kurzfassung: "Slow wave sleep supports memory" }, { nr: 3, titel: "Gedächtnis im Schlaf", kurzfassung: "Tiefschlaf festigt Gelerntes" }];
  A.deepStrictEqual(B.passend(q, "Gedächtnis Schlaf memory sleep", 2).map(x => x.nr), [2, 3]);
  A.deepStrictEqual(B.passend(q, "Gedächtnis Schlaf", 1, { 1: 0.1, 2: 0.9, 3: 0.2 }).map(x => x.nr), [2]); A.strictEqual(B.naehe([1, 0, 2], [3, 5, 1]), 5);
  A.ok(/Aus dem ganzen Text: Lange Stelle/.test(B.quellenText(q.slice(1), 2000, { 2: "Lange Stelle" })));
  const a = { typ: "masterarbeit", idee: "Schlaf", frage: "Wie wirkt Schlaf?", kapitel: [{ t: "Einleitung" }, { t: "Methode", ziel: "Vorgehen", teile: p.teile }, Object.assign({}, k, { teile: p.teile })] };
  const auftrag = B.schreibAuftrag(a, 2, 1, { quellen: "[2] X", vor: "davor", protokoll: "Gesucht am 1.1." });
  A.ok(/Abschnitt „REM-Schlaf“ im Kapitel „Forschungsstand“ einer Masterarbeit/.test(auftrag) && /nicht Quelle für Quelle/.test(auftrag) && /Positionen vergleichen/.test(auftrag) && /Erfinde keine eigene Erhebung/.test(auftrag) && /2\. REM-Schlaf \(HIER\)/.test(auftrag) && !/SO WURDE GESUCHT \(nur/.test(auftrag));
  A.ok(/SO WURDE GESUCHT \(nur das beschreiben/.test(B.schreibAuftrag(a, 1, 0, { protokoll: "Gesucht am 1.1." })));
  A.ok(/Crossref, OpenAlex und Europe PMC/.test(B.protokoll({ begriffe: ["a b"], gefunden: 40, genommen: 12, datum: "24.12.2026" }))); A.strictEqual(B.protokoll({ begriffe: [] }), "");
  p.teile[0].text = "Eins."; p.teile[1].text = "Zwei."; A.strictEqual(B.zusammenSetzen({ teile: p.teile }), "## Tiefschlaf\n\nEins.\n\n## REM-Schlaf\n\nZwei."); A.deepStrictEqual(B.standVon({ kapitel: [{ woerter: 1800, teile: p.teile }] }), { alle: 3, fertig: 2, woerter: 2 });
  const vt = B.verteile([{ t: "Einleitung", woerter: 400 }, { t: "Theoretischer Rahmen", woerter: 1000 }, { t: "Forschungsstand", woerter: 900 }, { t: "Methode", woerter: 500 }, { t: "Ergebnisse", woerter: 1100 }, { t: "Diskussion", woerter: 700 }, { t: "Fazit und Ausblick", woerter: 400 }], 66000);
  A.strictEqual(vt[0], 2400); A.strictEqual(vt[3], 1800); A.strictEqual(vt[6], 2400); A.ok(Math.abs(vt.reduce((a, b) => a + b, 0) - 66000) < 100); A.ok(vt[4] > vt[1] && vt[1] > vt[2]);
  A.deepStrictEqual(B.verteile([{ t: "Einleitung", woerter: 500 }, { t: "Hauptteil", woerter: 3500 }, { t: "Schluss", woerter: 500 }], 4500), [500, 3500, 500]);
  A.ok(/Minuten/.test(B.dauer("hausarbeit", 15, 0)) && /Stunden/.test(B.dauer("dissertation", 200, 2)));
});
t("Zusammenhang: jede KI-Frage kennt Fach und Hochschule, kein fremder Leitfaden, Hochschul-Fragen nur mit belegten Zahlen", async () => {
  const HW = require(W + "/teile/zentrale.js"), K = require(W + "/teile/ki.js"), B = require(W + "/teile/boten.js"), D = require(W + "/teile/gestalten.js"), O = require(W + "/teile/ablauf.js"), fs = require("fs");
  /* gleiche Hochschule, anderes Fach: der Leitfaden der anderen Fakultät ist keine „offizielle Vorgabe“ */
  A.strictEqual(HW.profilFinden("HAWK Hildesheim", "Kunst", "")[0], "fussnote-de"); A(!/offiziell/.test(HW.profilFinden("HAWK Hildesheim", "Kunst", "")[1])); A.strictEqual(HW.profilFinden("HAWK Hildesheim", "Soziale Arbeit", "")[0], "hawk-sag");
  /* der Rahmen: ohne Namen, mit Fach, Abschluss, Hochschule, bestätigtem Studiengang und Grundbegriffen */
  const z = HW.neueZentrale({ name: "Florentine", hochschule: "HAWK Hildesheim", studiengang: "Kunst", abschluss: "Bachelor", semester: "1" }, "2026-12-24"); z.profil.studienseite = { titel: "B.A. Gestaltung", host: "hawk.de", url: "https://www.hawk.de/x", auszug: "Dauer 6 Semester", ja: null };
  let k = HW.kontext(z, null, { sparsam: true, maxGedanken: 0, knapp: true, begriffe: ["Farbenlehre", "Ikonografie"] });
  A(/Kunst Bachelor/.test(k) && /Semester 1/.test(k) && /HAWK Hildesheim/.test(k) && /Farbenlehre/.test(k) && !/Florentine/.test(k) && !/Gestaltung/.test(k), k); A(/im Fach üblich/.test(k), "nicht als offizielle Vorgabe ausgeben");
  z.profil.studienseite.ja = true; A(/STUDIENGANG LAUT SEITE DER HOCHSCHULE \(hawk\.de\): B\.A\. Gestaltung/.test(HW.kontext(z, null, { sparsam: true })), "erst nach dem Ja der Person");
  K.RAHMEN.fn = () => "PERSON: Kunst Bachelor"; const n1 = K.mitRahmen([{ role: "user", content: "Mach Lernkarten" }], { kontext: 8000 }, {});
  A.strictEqual(n1.length, 2); A(n1[0].role === "system" && /FÜR WEN DU ARBEITEST/.test(n1[0].content) && /Kunst Bachelor/.test(n1[0].content) && n1[1].content === "Mach Lernkarten");
  A.strictEqual(K.mitRahmen([{ role: "system", content: "x WAS DU ÜBER DIE PERSON WEISST y" }, { role: "user", content: "a" }], {}, {}).length, 2, "der Chat bringt sein Wissen selbst mit");
  A.strictEqual(K.mitRahmen([{ role: "user", content: "a" }], {}, { rahmen: false }).length, 1); K.RAHMEN.fn = () => { throw new Error("x"); }; A.strictEqual(K.mitRahmen([{ role: "user", content: "a" }], {}, {}).length, 1, "ein Fehler im Rahmen hält keine Frage auf"); K.RAHMEN.fn = null;
  const o = fs.readFileSync(W + "/teile/oberflaeche.js", "utf8"); A(/HWK\.RAHMEN\.fn = rahmenText/.test(o) && /sparsam: true, maxGedanken: 0/.test(o) && /split\(name\)\.join\("die Person"\)/.test(o), "die Oberfläche liefert den Rahmen ohne Namen");
  /* „Thema“ ist das Thema der Arbeit, kein Design */
  A.strictEqual(D.lies("Mach eine Recherche zu meinem Thema", {}), null); A.strictEqual(D.lies("Erklär mir bitte Farben bei Monet", {}), null); A(D.lies("Mach die Knöpfe grün", {}).farbe); A.strictEqual(D.lies("Ich will ein dunkles Thema", {}).grund, "dunkel"); A(D.lies("Mach das Design schöner", {}).unklar);
  /* Seiten der Hochschule: aufräumen, passende Stellen, Zahlen prüfen */
  const seite = "[Direkt zum Inhalt](#m)\n\nB.A. Gestaltung\n\nDauer (Anzahl der Semester)\n\n6\n\nECTS\n\n180\n\nVoraussetzung\n\nKünstlerische Befähigungsprüfung\n\n|Online bewerben |01.06. bis 15.07. |";
  A.strictEqual(B.kern(seite, 300), "B.A. Gestaltung · Dauer (Anzahl der Semester) · 6 · ECTS · 180 · Voraussetzung · Künstlerische Befähigungsprüfung · Online bewerben 01.06. bis 15.07.");
  const b = B.belegt("Die Bewerbung läuft vom 01.06. bis 15.07. [1]. Das Studium dauert 6 Semester [1]. Du brauchst 240 ECTS. Die Frist endet am 31.08.2027.", B.sauber(seite));
  A.strictEqual(b.raus, 2); A(/15\.07\./.test(b.text) && /6 Semester/.test(b.text) && !/240/.test(b.text) && !/31\.08/.test(b.text), b.text);
  A(/Mappe/.test(B.stellen("Anfang\n" + "Füllzeile\n".repeat(40) + "Für die Zulassung brauchst du eine Mappe.\nEnde", "Welche Zulassung brauche ich?", 300)));
  A(B.vonHochschule("www.hawk.de", "HAWK Hildesheim") && !B.vonHochschule("www.studycheck.de", "HAWK Hildesheim") && !B.vonHochschule("www.uni-hildesheim.de", "HAWK Hannover"));
  /* ein gefundener Leitfaden gilt nur ohne Rückfrage, wenn Fach (nicht bloß der Name der Hochschule) und Abschluss passen */
  A(!B.sicherMeiner({ name: "Hinweise zur Anfertigung der Master-Thesis | HAWK Hochschule für angewandte Wissenschaft und Kunst", url: "https://www.hawk.de/sites/default/files/hinweise_thesis.pdf" }, "Kunst", "Bachelor"), "Name der Hochschule ist kein Fach");
  A(B.sicherMeiner({ name: "Leitfaden wissenschaftliches Arbeiten – Soziale Arbeit", url: "https://www.hawk.de/s/leitfaden.pdf" }, "Soziale Arbeit", "Bachelor") && !B.sicherMeiner({ name: "Leitfaden Master Soziale Arbeit", url: "https://x.de/a.pdf" }, "Soziale Arbeit", "Bachelor") && B.sicherMeiner({ name: "Leitfaden", url: "https://www.uni-x.de/psychologie/leitfaden.pdf" }, "Psychologie", "Master"));
  /* Suche und Lesen nachgestellt: fremde Seiten zählen nie, der Studiengang kommt von der Hochschule selbst */
  const antwort = l => ({ ok: true, status: 200, text: async () => "data: " + JSON.stringify({ result: { content: [{ type: "text", text: l.map(x => "Title: " + x[0] + "\nURL: " + x[1] + "\n" + x[2]).join("\n") }] } }) });
  B.fetch = async (u) => /r\.jina\.ai/.test(u) ? { ok: true, status: 200, text: async () => "Title: x\n\nDie Bewerbung ist vom 01.06. bis 15.07. möglich. Voraussetzung ist die künstlerische Befähigungsprüfung mit einer Mappe und vielen eigenen Arbeiten." } : antwort([["Kunst studieren – Tipps | Studycheck", "https://www.studycheck.de/kunst", "Werbung und Tipps zum Kunststudium an vielen Hochschulen in Deutschland, lange genug."], ["B.A. Gestaltung | HAWK", "https://www.hawk.de/de/studium/studiengaenge/ba-gestaltung", "Standort Hildesheim. Dauer 6 Semester. Voraussetzung: Künstlerische Befähigungsprüfung."]]);
  const sg = await B.studiengang("HAWK Hildesheim", "Kunst", "Bachelor"); A.strictEqual(sg.length, 1); A.strictEqual(sg[0].titel, "B.A. Gestaltung"); A.strictEqual(sg[0].host, "hawk.de");
  const hf = await B.beiHochschule("HAWK Hildesheim", "Kunst", "Bachelor", "Was sind meine Studienvoraussetzungen?"); A.strictEqual(hf.length, 1); A(/Befähigungsprüfung/.test(hf[0].text) && hf[0].host === "hawk.de"); B.fetch = null;
  /* die zwei neuen Abläufe stehen im Programm und starten aus Anmeldung, Chat und Einstellungen */
  const ab = fs.readFileSync(W + "/teile/ablauf.js", "utf8"); A(/T\.start = \{ name: "Grundwissen herunterladen"/.test(ab) && /T\.hochschule = \{/.test(ab) && /HWB\.belegt\(/.test(ab) && /p\.ausgerichtet = E/.test(ab));
  A(/id = "s-einstellen"/.test(o) && /function einstellKarte\(\)/.test(o) && /function wasIchWeiss\(\)/.test(o) && /function lerneAusSatz\(/.test(o) && /hochschulFrage\(t, t\)/.test(o) && /einstellen: function \(\)/.test(o));
  /* Die Haltung: Lehrperson genau dieses Studiengangs; nur Sätze der Hochschule, die vom Bewerten handeln; nichts erfunden */
  z.profil.kriterien = [{ t: " Hausarbeit (H)", u: "u" }, { t: "(3) Formen für Studien- und Prüfungsleistungen:", u: "u" }, { t: "Bewertet werden die Qualität der inhaltlichen Aussagen, das rhetorische Verhalten und der Vortragsstil.", u: "u" }, { t: "Die einzelne Prüfung soll innerhalb von sechs Wochen bewertet werden.", u: "u" }];
  z.profil.blick = { ziele: [{ t: "Das Studium verbindet künstlerische Praxis mit Theorie.", u: "v" }] };
  A.deepStrictEqual(HW.kernKriterien(z.profil, 7).map(x => x.t.slice(0, 20)), ["Bewertet werden die "]); const ha = HW.haltung(z.profil, false);
  A(/HALTUNG: Denke wie eine Lehrperson im Studiengang B\.A\. Gestaltung an der Hochschule „HAWK Hildesheim“/.test(ha) && /WORAUF PRÜFENDE DORT ACHTEN[^\n]*Qualität der inhaltlichen Aussagen/.test(ha) && /WAS DER STUDIENGANG WILL[^\n]*künstlerische Praxis/.test(ha) && /Studienanfang/.test(ha) && !/Hausarbeit \(H\)/.test(ha) && !/sechs Wochen/.test(ha), ha);
  A(/eigene Forschungsfrage/.test(HW.haltung({ studiengang: "Psychologie", abschluss: "Master" }, true)) && HW.haltung({}, false) === "" && !/WORAUF/.test(HW.haltung({ studiengang: "Biologie" }, false)), "ohne Funde wird nichts über die Hochschule behauptet");
  A(/HALTUNG: Denke wie eine Lehrperson/.test(HW.kontext(z, null, { sparsam: true })) && /HALTUNG/.test(HW.systemText(z, null, {})), "die Haltung steckt im Rahmen und im Chat");
  A.strictEqual(B.zielSaetze("Menü\nDas Studium verbindet künstlerische Praxis mit Theorie und bereitet auf gestalterische Berufe vor. Bewerben Sie sich bis zum 15.07. über das Portal der Hochschule mit allen Unterlagen.\nKurz.", "u").length, 1);
  /* Vorab-Gutachten: Rolle der Prüfenden, Stellen werden nachgeprüft, nichts wird versprochen, abgeschnittene KI-Antworten gehen nicht verloren */
  A.deepStrictEqual(O.befehl("Bewerte meine Hausarbeit wie mein Prof"), { art: "gutachten", thema: "" }); A.strictEqual(O.befehl("Mach ein Vorab-Gutachten").art, "gutachten"); A.strictEqual(O.befehl("Prüf meinen Text"), null); A.strictEqual(O.befehl("Bewerte meine Arbeit wie meine Dozentin:\n" + "Das ist mein Text. ".repeat(20)).thema.length > 200, true);
  A(/T\.gutachten = \{ name: "Vorab-Gutachten"/.test(ab) && /Du hast die Aufgabe gestellt und kennst die Vorgaben/.test(ab) && /tn\.indexOf\(st\) < 0\) \{ weg\+\+/.test(ab) && /keine Note/.test(ab) && /Was ich nicht wissen kann/.test(ab) && /HWT\.textCheck\(text\)/.test(ab));
  const objekt = new Function(/  function objekt\(t\) \{[\s\S]*?\n  \}\n/.exec(ab)[0] + "; return objekt;")(), ganz = '{"prognose":"gut","angriff":[{"stelle":"a b c","problem":"x } y"},{"stelle":"d","problem":"z"}],"fragen":["eins"]}';
  A.deepStrictEqual(objekt("Hier: " + ganz + " Ende"), JSON.parse(ganz)); A.strictEqual(objekt(ganz.slice(0, 70)).angriff.length, 1, "bis zum letzten vollständigen Eintrag"); A.strictEqual(objekt("kein json"), null);
  A(/Einstellen auf dein Studium/.test(fs.readFileSync(W + "/datenschutz.html", "utf8")) && /rahmen: false/.test(o), "Datenschutzseite nennt, was mitgeht; Design-Aufträge bleiben ohne Rahmen");
});
/* ---- 26.12.2026: Hinweise aus der Prüfung mit zwölf Testpersonen ---- */
t("Abgerissene Antwort: erkannt, zu Ende gefügt oder auf den letzten ganzen Satz gekürzt; Fertiges bleibt unberührt", async () => {
  const lang = "Sure, I can help you with that. First we look at the task and the rules of your university. ";
  A.strictEqual(K9.abgerissen(lang + "Do you want me to explain it or do you want to keep"), "wohl");
  A.strictEqual(K9.abgerissen("Die Weimarer Republik entstand 1918. Sie hatte von Anfang an viele Gegner,"), "wohl");
  A.strictEqual(K9.abgerissen("Kurz und gut.", "length"), "sicher");
  for (const fertig of ["Die Weimarer Republik entstand 1918. Sie endete 1933.", lang + "Viel Erfolg", lang + "\n- Einleitung\n- Hauptteil\n- Schluss: Warum scheiterte sie", lang + "Hier steht es: https://www.gesetze-im-internet.de/bgb/__985.html", lang + "\n| A | B |", lang + "Ich sehe nach:", lang + "\nAKTION: {\"tun\":\"oeffne\",\"ziel\":\"start\"}", "Ja"]) A.strictEqual(K9.abgerissen(fertig), "", fertig.slice(-40));
  A.strictEqual(K9.fuege("do you want to keep", " the old outline?"), "do you want to keep the old outline?");
  A.strictEqual(K9.fuege("Sie hatte viele Gegner,", "Sie hatte viele Gegner, vor allem rechts."), "Sie hatte viele Gegner, vor allem rechts.");
  A.strictEqual(K9.fuege("Das war alles", "FERTIG"), "Das war alles"); A.strictEqual(K9.fuege("Das war alles", "„FERTIG“."), "Das war alles");
  A.strictEqual(K9.bisSatz("Erster Satz. Zweiter Satz ist auch da. Und der dritte hört mitten"), "Erster Satz. Zweiter Satz ist auch da.");
  A.strictEqual(K9.bisSatz("Das ist die ganze Erklärung zum Thema.\n\nKleine Rückfrage: Meins"), "Das ist die ganze Erklärung zum Thema.");
  A.strictEqual(K9.bisSatz("Nur ein angefangener Satz ohne"), "Nur ein angefangener Satz ohne");
  K9.zuruecksetzen(); const mem = {}; K9.U.speicher = { lies: () => mem.t || null, schreib: (x) => { mem.t = x; } }; let grund = "length";
  K9.U.fetch = (url) => { if (!/chat\/completions/.test(url)) return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, json: () => Promise.resolve({ data: [] }), text: () => Promise.resolve('{"data":[]}') });
    const zeilen = ['data: {"choices":[{"delta":{"content":"Halber Satz ohne"}}]}', 'data: {"choices":[{"delta":{},"finish_reason":"' + grund + '"}]}', "data: [DONE]"].join("\n");
    return Promise.resolve({ ok: true, status: 200, headers: { get: () => "text/plain" }, text: () => Promise.resolve(zeilen) }); };
  K9.setze("frei", true); const kilo = K9.alle().filter(v => v.dienst === "kilo" && v.nutzbar)[0].id;
  let r = await K9.frage([{ role: "user", content: "Hallo" }], { verbindung: kilo }); A.strictEqual(r.text, "Halber Satz ohne"); A.strictEqual(r.ende, "length"); A.strictEqual(K9.abgerissen(r.text, r.ende), "sicher");
  grund = "stop"; r = await K9.frage([{ role: "user", content: "Hallo" }], { verbindung: kilo }); A.strictEqual(r.ende, "stop"); A.strictEqual(K9.abgerissen(r.text, r.ende), "");
  K9.U.fetch = null; K9.zuruecksetzen();
});
t("Ein Name je Bildschirm, AI Horde ohne doppelten Zusatz", () => {
  A.strictEqual(V9.finde("mitnehmen").name, "Daten sichern"); A.strictEqual(V9.finde("pruefer").name, "Text prüfen");
  const alles = ["bausteine", "wege", "stufen", "uniraum", "kern", "hilfe", "oberflaeche"].map(n => fs.readFileSync(W + "/teile/" + n + ".js", "utf8")).join("\n");
  A(!/"(Zwischenprüfer|Meine Uni|Mitnehmen|Blätter und Vorgaben)"/.test(alles), "alter Name als Titel");
  K9.zuruecksetzen(); K9.setze("frei", true); const h = K9.alle().filter(v => v.dienst === "horde")[0]; A.strictEqual((h.name + " (" + h.privatText + ")").match(/Rechner von Freiwilligen/g).length, 1);
  K9.zuruecksetzen();
});
(async () => { let f = 0; for (const [n, g] of T) { try { await g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + String(e.stack).slice(0, 400)); } } console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0); })();
