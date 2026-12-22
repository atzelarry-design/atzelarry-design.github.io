/* Abnahme am Gerät: prüft gebaute Plan-Schritte an der echten App, mit nachgestelltem Gehirn und getrenntem Probe-Speicher.
   Kein Limit, keine KI, nichts wird im echten Speicher geändert. Ergebnis je Schritt: ok oder Grund. */
(function (w) {
  "use strict";
  var X = {}, warte = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  /* läuft im Probefenster VOR der App: eigener Speicher, eigenes Netz */
  X.vorspann = function () {
    var m = {}, sp = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, key: function (i) { return Object.keys(m)[i] || null; }, clear: function () { m = {}; } };
    Object.defineProperty(sp, "length", { get: function () { return Object.keys(m).length; } });
    Object.defineProperty(window, "localStorage", { value: sp, configurable: true });
    if (window.localStorage !== sp) { window.__keinProbeSpeicher = true; throw new Error("kein Probe-Speicher"); }
    window.alert = function () {}; window.confirm = function () { return true; };
    try { Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }); } catch (e) {}
    var P = window.__P = { rufe: [], jetzt: 0, max: 0, regel: null, speicher: sp }, echt = window.fetch.bind(window);
    function text(b) { return b && b.contents ? b.contents.map(function (c) { return c.parts.map(function (p) { return p.text || ""; }).join(""); }).join("\n") : b && b.messages ? b.messages.map(function (x) { return x.content; }).join("\n") : ""; }
    window.fetch = function (u, o) {
      u = String(u && u.url || u); o = o || {};
      if (!/^https?:/i.test(u) || u.indexOf(location.origin + "/") === 0 || u.indexOf(P.basis) === 0) return echt(u, o);
      var b = null; try { b = JSON.parse(o.body); } catch (e) {}
      var r = { u: u, b: b, kopf: o.headers || {}, t: text(b), sys: b && b.system_instruction ? b.system_instruction.parts[0].text : "" }; P.rufe.push(r); P.jetzt++; P.max = Math.max(P.max, P.jetzt);
      return new Promise(function (ok, nein) {
        setTimeout(function () {
          P.jetzt--; var a = P.regel ? P.regel(r) : null; if (a === null || a === undefined) a = "Hallo Welt, das ist die Probe-Antwort.";
          var js = function (x, st) { ok(new Response(typeof x === "string" ? x : JSON.stringify(x), { status: st || 200, headers: { "Content-Type": "application/json" } })); };
          if (a.status) return js({ error: { message: "quota exceeded" } }, a.status);
          if (a.roh !== undefined) return js(a.roh);
          if (/generativelanguage/.test(u)) {
            if (!b) return js({ models: ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemma-4-31b-it"].map(function (n) { return { name: "models/" + n, supportedGenerationMethods: ["generateContent"] }; }) });
            var teil = function (t) { return { candidates: [{ content: { parts: [{ text: t }] }, groundingMetadata: b.tools ? { groundingChunks: [{ web: { uri: "https://beispiel.de/quelle", title: "Probe-Quelle" } }] } : undefined }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } }; };
            if (!/stream/.test(u)) return js(teil(a));
            var h = Math.ceil(a.length / 2); return ok(new Response("data: " + JSON.stringify(teil(a.slice(0, h))) + "\n\ndata: " + JSON.stringify(teil(a.slice(h))) + "\n\n", { status: 200, headers: { "Content-Type": "text/event-stream" } }));
          }
          if (/\/models$/.test(u)) return js({ data: [{ id: "probe/llama-70b:free" }, { id: "llama-70b" }, { id: "gpt-5-mini" }, { id: "claude-haiku-x" }] });
          if (/anthropic/.test(u)) return js({ content: [{ text: a }], usage: {} });
          if (/chat\/completions/.test(u)) return js({ choices: [{ message: { content: a } }], usage: {} });
          nein(new TypeError("Probe: kein Netz nach draußen"));
        }, 15);
      });
    };
  };
  /* Hilfen: h.sende(Text) schickt wie ein Tipp auf den Pfeil und wartet auf die Antwort */
  X.hilfen = function (f, tests) {
    var h = { P: f.__P };
    h.leer = function (regel) { h.P.speicher.clear(); h.P.rufe.length = 0; h.P.max = 0; h.P.regel = regel || null; f.schreib("fb_key", "PROBE"); f.schreib("fb_schwarm_an", false); f.schreib("fb_auftrag_auto", false); f.CHATS = {}; f.AKT = null; f.ANH = null; f.SCHWARM = null; f.MODCACHE = {}; f.HANDY_DA = false; };
    h.sende = function (t) {
      var zahl = function () { return Object.keys(f.CHATS).reduce(function (x, k) { return x + f.CHATS[k].msgs.length; }, 0); }, vor = zahl(), n = 0, st = 0; f.document.getElementById("feld").value = t; f.sendenKlick();
      return (function los() { return warte(20).then(function () { if (!f.LAUF && zahl() === vor && st++ < 150) return los(); return f.LAUF && n++ < 700 ? los() : h.letzte(); }); })();
    };
    h.letzte = function () { var c = f.AKT && f.CHATS[f.AKT]; return c ? c.msgs[c.msgs.length - 1] : {}; };
    h.test = function (re) { var l = tests.filter(function (x) { return re.test(x.name); }); if (!l.length) throw new Error("kein Test gefunden"); l.forEach(function (x) { if (x.fehler) throw new Error(x.name + ": " + x.fehler); }); return true; };
    h.soll = function (b, t) { if (!b) throw new Error(t || "stimmt nicht"); return true; };
    return h;
  };
  /* [Plan-Schritte, was geprüft wird, Prüfung(App-Fenster, Hilfen)] */
  X.LISTE = [
    [["V1"], "Antwort kommt stückweise an", async function (f, h) { var b = await h.sende("Schreib einen Gruß"); h.soll(b.t === "Hallo Welt, das ist die Probe-Antwort." && /stream/.test(h.P.rufe[0].u)); }],
    [["V2"], "zweite Frage kennt die erste", async function (f, h) { await h.sende("Mein Hund heißt Bello"); h.P.rufe.length = 0; await h.sende("Schreib ein Gedicht über ihn"); h.soll(h.P.rufe[0].t.indexOf("Bello") >= 0); }],
    [["V3"], "zwei Gespräche getrennt, Wechsel klappt", async function (f, h) { await h.sende("Thema Anker"); var a = f.AKT; f.neuerChat(); await warte(5); await h.sende("Thema Birne"); h.soll(Object.keys(f.CHATS).length === 2 && f.AKT !== a); f.oeffne(a); var t = f.document.getElementById("liste").textContent; h.soll(/Anker/.test(t) && !/Birne/.test(t)); }],
    [["V4", "K2"], "Fett, Listen, Code, Tabelle, Zitat, Linie; fremdes HTML bleibt Text", function (f, h) { var t = f.md("# T\n**fett**\n- a\n\n| A | B |\n|---|--:|\n| 1 | <b>x</b> |\n\n> Zitat\n\n---\n```js\n1<2\n```"); h.soll(/<b>fett/.test(t) && /<li>a/.test(t) && /<table>/.test(t) && /<blockquote>/.test(t) && /<hr>/.test(t) && /1&lt;2/.test(t) && t.indexOf("<b>x") < 0); }],
    [["V5"], "Bild und Textdatei gehen mit", async function (f, h) { f.ANH = { name: "b.png", typ: "image/png", daten: "QUJD" }; await h.sende("Was siehst du?"); h.soll(JSON.stringify(h.P.rufe[0].b).indexOf("QUJD") >= 0, "Bild fehlt"); h.P.rufe.length = 0; f.ANH = { name: "n.txt", text: "Geheimwort Zebra" }; await h.sende("Lies das"); h.soll(h.P.rufe[0].t.indexOf("Zebra") >= 0, "Text fehlt"); }],
    [["V6"], "„Merke dir“ gilt im nächsten Gespräch", async function (f, h) { await h.sende("Merke dir: Lieblingsfarbe ist Türkis"); f.neuerChat(); h.P.rufe.length = 0; await h.sende("Schreib einen Satz über mein Zimmer"); h.soll(/Türkis/.test(h.P.rufe[0].sys)); }],
    [["V7"], "Python rechnet wirklich auf diesem Gerät", async function (f, h) { var r = await f.pyLauf("print(6*7)"); h.soll(r.ok && /42/.test(r.t), r.t); }, 60000],
    [["V23"], "kaputtes Python wird erkannt, Team verbessert den Fehler", async function (f, h) { h.test(/Programmierer verbessert seinen Fehler/); var r = await f.pyLauf("print(1/0)"); h.soll(!r.ok && /ZeroDivision/.test(r.t), r.t); }, 60000],
    [["V8"], "Webseite wird als Vorschau geöffnet", function (f, h) { f.md("```html\n<h1>Probe-Seite</h1>\n```"); f.vorschau("c" + f.CBN); h.soll(/Probe-Seite/.test(f.document.getElementById("rahmen").srcdoc)); f.vorschau(null); }],
    [["V9"], "Websuche an, Quelle steht unter der Antwort", async function (f, h) { var b = await h.sende("Wer gewann die Wahl?"); h.soll(h.P.rufe[0].b.tools && b.q.length && /beispiel\.de/.test(f.blase(b, 1))); }],
    [["V10"], "App-Symbol und App-Beschreibung da", async function (f, h) { var r = await fetch("manifest.json"), j = await r.json(), i = await fetch(j.icons[0].src); h.soll(j.name && i.ok); }],
    [["Q1"], "Regeln gehen mit, Prüfer liest gegen", async function (f, h) { f.schreib("fb_modus", "gruendlich"); h.P.regel = function (r) { return /Prüfe den Entwurf streng/.test(r.t) ? "OK" : "Fertige Antwort"; }; var b = await h.sende("Vergleiche Äpfel und Birnen"); h.soll(/EHRLICH/.test(h.P.rufe[0].sys) && /Geprüft/.test(b.s) && b.t === "Fertige Antwort"); }],
    [["V12", "K11"], "Antwort wird Word-, Text- und Tabellen-Datei", function (f, h) { var d = f.FBMehr.datei("# Titel\nHallo", "docx"), z = d.inhalt; h.soll(/\.docx$/.test(d.name) && z[0] === 80 && z[1] === 75, "Word"); h.soll(f.FBMehr.datei("Hallo", "txt").inhalt); }],
    [["V14", "K43"], "Korrektur wird gelernt und beim nächsten Mal mitgeschickt", async function (f, h) { await h.sende("Welche Farbe hat mein Fahrrad?"); await h.sende("Nein, das stimmt nicht, mein Fahrrad ist violett"); h.soll(f.lies("fb_lernbuch", []).some(function (x) { return x.a === "korrektur"; }), "nicht im Lernbuch"); f.neuerChat(); h.P.rufe.length = 0; await h.sende("Welche Farbe hat mein Fahrrad noch gleich?"); h.soll(/violett/.test(h.P.rufe[0].sys + h.P.rufe[0].t), "nicht mitgeschickt"); }],
    [["V15", "K61"], "Team aus zehn Experten arbeitet in Schritten", function (f, h) { h.test(/^(zehn Experten|Teamlauf|planLesen)/); h.soll(f.FBTeam.EXPERTEN.length >= 10); }],
    [["V16", "K35"], "eigene Fähigkeit anlegen und mit /name benutzen", async function (f, h) { await h.sende("neue fähigkeit: pirat: Sprich wie ein Seeräuber mit Holzbein"); h.P.rufe.length = 0; await h.sende("/pirat Begrüße mich"); h.soll(/Holzbein/.test(h.P.rufe[0].sys + h.P.rufe[0].t)); }],
    [["K25", "V17"], "Anleitungs-Wächter meldet nackte Adressen", async function (f, h) { h.test(/^anleitung:/); h.P.regel = function () { return "Geh auf beispielseite.de und tippe auf Start."; }; var b = await h.sende("Wie melde ich mich an?"); h.soll(/Wächter/.test(b.h || "")); }],
    [["V18", "K23", "K27", "K32"], "Gemini voll: Ersatz-Gehirn antwortet", async function (f, h) { h.test(/^(fehlerAktion|naechsterAnbieter)/); f.schreib("fb_key_groq", "PROBE"); h.P.regel = function (r) { return /generativelanguage/.test(r.u) ? { status: 429 } : /wikipedia/.test(r.u) ? { roh: { pages: [] } } : "Ersatz antwortet"; }; var b = await h.sende("Schreib einen Gruß"); h.soll(b.t === "Ersatz antwortet" && /Groq/.test(b.s), b.t); }],
    [["V22"], "alle vier Zusatz-Anbieter werden richtig angesprochen", async function (f, h) { h.P.regel = function (r) { return /wikipedia/.test(r.u) ? { roh: { pages: [] } } : "Da"; }; for (var i = 0; i < f.EXTRA.length; i++) { f.EXTRA.forEach(function (x) { f.schreib(x.sp, ""); }); f.schreib(f.EXTRA[i].sp, "PROBE" + i); var b = { t: "", q: [], stumm: true }; await f.ersatzFrage({ msgs: [{ r: "user", t: "Hallo" }] }, b, new AbortController().signal, {}); var r = h.P.rufe.filter(function (x) { return x.b; }).pop(); h.soll(b.t === "Da" && r.u.indexOf(f.EXTRA[i].base) === 0 && JSON.stringify(r.kopf).indexOf("PROBE" + i) >= 0, f.EXTRA[i].name); } }],
    [["V19", "K12"], "Vorlesen: Stimme da, Text sauber zerlegt", function (f, h) { h.soll("speechSynthesis" in f && f.FBMehr.sprechText("Das kostet **3.50** Euro. Gut!").join(" ").indexOf("3.50") >= 0 && /vorlesen/.test(f.blase({ r: "bot", t: "Hallo" }, 0))); }],
    [["V20", "K1"], "Sicherung und Rückweg, nie mit Schlüssel", function (f, h) { h.test(/^sicherung:/); var s = f.FBKern.sicherungErstellen({ fb_key: "AIzaSyEXAMPLEEXAMPLEEXAMPLEEXAMPLE12345", fb_merk: "x" }, 1); h.soll(!/AIzaSy/.test(s.datei)); }],
    [["V21", "K40"], "passende Stufe je Frage, Sparmodus", function (f, h) { h.test(/^(stufenplan|aufgabenArt)/); }],
    [["K0", "K21", "K54"], "Kern-Tests alle grün, auch rückwärts", function (f, h) { h.test(/^(rechne|beleg|bericht|warnungen)/); h.test(/^RÜCKWÄRTS/); }],
    [["K4"], "langes Gespräch wird gekürzt und du siehst den Hinweis", async function (f, h) { f.AKT = "p"; f.CHATS.p = { titel: "p", zeit: 1, msgs: [] }; for (var i = 0; i < 14; i++) f.CHATS.p.msgs.push({ r: i % 2 ? "bot" : "user", t: new Array(80).join("Wort" + i + " "), q: [] }); var b = await h.sende("Weiter"); h.soll(/gekürzt/.test(b.h || "")); }],
    [["K5", "K18"], "Rechnen, Datum, Einheiten ganz ohne KI", async function (f, h) { h.test(/^weiche:/); var b = await h.sende("Wie viel ist 17 * 23?"); h.soll(/391/.test(b.t) && !h.P.rufe.length); }],
    [["K6", "K44"], "Suche in früheren Gesprächen", async function (f, h) { h.test(/^bm25:/); f.CHATS.alt = { titel: "a", zeit: 1, msgs: [{ r: "user", t: "Der Kuchen braucht Kardamom" }] }; h.soll(/Kardamom/.test(f.erinnerung("Was habe ich letztens über den Kuchen gesagt?"))); }],
    [["K9"], "App liegt für offline im Handy bereit", async function (f, h) { var n = (await caches.keys()).filter(function (x) { return /^flinkbot-v/.test(x); }); h.soll(n.length, "noch nicht gespeichert"); var c = await caches.open(n[n.length - 1]), k = (await c.keys()).map(function (x) { return x.url; }).join(" "); h.soll(/kern\.js/.test(k) && /bauer\.js/.test(k), "Dateien fehlen"); }],
    [["K17"], "Selbst-Training übernimmt nur Besseres", function (f, h) { h.test(/^(HANDY_REGELN|antwortPruefen)/); h.soll(typeof f.FBSelbst.training === "function"); }],
    [["K19"], "neue Modelle werden selbst gefunden", async function (f, h) { h.test(/^modellWahl/); f.schreib("fb_schwarm_an", true); var l = await f.schwarmListe(); h.soll(l.length === 3 && l.some(function (m) { return /gemma/.test(m.modell); })); }],
    [["K20"], "alles voll: Knopf reicht die Frage weiter", async function (f, h) { h.test(/^ueberlauf/); h.P.regel = function () { return { status: 429 }; }; var b = await h.sende("Schreib einen Gruß"); h.soll(b.f && b.ue && /weiterfragen/.test(f.blase(b, 1))); }, 30000],
    [["K22"], "Bericht nennt Version und nie den Schlüssel", async function (f, h) { f.berichtKopieren(); await warte(100); var t = f.document.getElementById("einstinfo").textContent; h.soll(t.indexOf(f.VERSION) >= 0 && t.indexOf("PROBE") < 0, t.slice(0, 60)); }],
    [["K24"], "Knöpfe unter der Antwort ändern den Stil", async function (f, h) { h.test(/^(steckbrief|signal)/); var b = f.document.createElement("button"); for (var i = 0; i < 7; i++) { await h.sende("Schreib Satz Nummer " + i); f.signal(f.CHATS[f.AKT].msgs.length - 1, "kuerzer", b); for (var k = 0; k < 100 && f.LAUF; k++) await warte(20); } h.soll(/Fasse dich kurz/.test(f.systemText())); }],
    [["K26"], "Teilen-Eingang nimmt Text sicher an", function (f, h) { h.test(/^teilen:/); }],
    [["K36", "K37"], "Recherche: drei Teilfragen gleichzeitig, mit Quellen", async function (f, h) { h.P.regel = function (r) { return /Zerlege/.test(r.t) ? "Frage eins?\nFrage zwei?\nFrage drei?" : "Ergebnis der Recherche"; }; var b = await h.sende("/recherche Wärmepumpe"); h.soll(h.P.max >= 3 && b.q.length && /Ergebnis/.test(b.t), "gleichzeitig: " + h.P.max); }],
    [["K58"], "Tiefen-Recherche läuft bis zum Ende", async function (f, h) { h.P.regel = function (r) { return /Zerlege/.test(r.t) ? "Eins?\nZwei?\nDrei?\nVier?" : /jina|wikipedia/.test(r.u) ? { roh: "Quelltext der Seite, lang genug zum Lesen und Auswerten im Bericht." } : "Bericht"; }; var b = await h.sende("/tief Wärmepumpe"); h.soll(/Bericht/.test(b.t) && h.P.max >= 4 && !b.f, b.t); }, 60000],
    [["K41"], "Webseite aus einem Link wird gelesen und sicher verpackt", async function (f, h) { h.P.regel = function (r) { return /jina/.test(r.u) ? { roh: "Der Drache wohnt im Turm und isst am liebsten Pflaumenkuchen mit Sahne." } : null; }; await h.sende("Fasse zusammen: https://beispiel.de/drache"); var r = h.P.rufe.filter(function (x) { return x.b; })[0]; h.soll(/Pflaumenkuchen/.test(r.t)); h.test(/^umhüllen/); }],
    [["K45"], "Rechen-Werkzeug fürs Handy-Gehirn", function (f, h) { h.test(/^(rechenFrage|ausdruckAus)/); }],
    [["K48"], "Messbuch zählt Antworten und Tokens", async function (f, h) { h.test(/^messen/); await h.sende("Schreib einen Gruß"); h.soll(/1 Antworten/.test(f.messText()), f.messText()); }],
    [["K49"], "Klang-Suche findet falsch Geschriebenes", function (f, h) { h.test(/^(koelner|bm25 mit Klang)/); }],
    [["K50"], "Handy unsicher: Internet-Gehirn übernimmt, Handy lernt", async function (f, h) { h.test(/^unsicher/); f.HANDY_DA = true; var alt = f.lokalFrage; f.lokalFrage = function (c, b) { b.t = "Das weiß ich leider nicht."; b.vh = true; return Promise.resolve(); }; try { h.P.regel = function () { return "Das Internet-Gehirn weiß es genau."; }; var b = await h.sende("Formuliere diesen Text schöner: Der Hund rennt."); h.soll(b.treppe && /Internet-Gehirn weiß/.test(b.t), b.s); } finally { f.lokalFrage = alt; f.HANDY_DA = false; } }],
    [["K51"], "nur passende Regeln gehen mit", function (f, h) { h.test(/^darmok/); h.soll(f.darmokSystem("Formuliere den Text schöner").length < f.SYSTEM.length); }],
    [["K52"], "alte Gesprächsteile als Umriss", function (f, h) { h.test(/^verlaufKuerzen/); }],
    [["K53"], "„Vergiss:“ löscht wirklich", async function (f, h) { h.test(/^(Widerruf|vergessen)/); await h.sende("Merke dir: Katze heißt Minka"); await h.sende("Vergiss: Katze Minka"); h.soll(!/Minka/.test(f.lies("fb_merk", "") + JSON.stringify(f.lies("fb_lernbuch", [])))); }],
    [["K56"], "Selbst-Update: Plan stimmt, Rückgängig stellt den alten Stand her", async function (f, h) { h.test(/^analyse/); f.schreib("fb_lokal_mod", "neu"); f.schreib("fb_update_backup", { zeit: 1, daten: { fb_lokal_mod: '"alt"' } }); f.updZurueck(); await warte(20); h.soll(f.lies("fb_lokal_mod", "") === "alt"); }],
    [["K59"], "Photoshop-Methode als /nachbau", async function (f, h) { h.soll(f.skills().some(function (x) { return x.name === "nachbau"; })); await h.sende("/nachbau Notizblock"); h.soll(h.P.rufe.length); }],
    [["K62"], "Mehrheit aus drei Versuchen", function (f, h) { h.test(/^(mehrheit|ratSchluessel)/); }],
    [["K63"], "eigenen Experten anlegen, Team auch offline", async function (f, h) { h.test(/^Teamlauf ohne Internet/); await h.sende("Neuer Experte: Gärtner: Du kennst jede Pflanze und ihren Boden"); h.soll(f.FBTeam.alle(f.lies("fb_experten", [])).some(function (x) { return /Gärtner/.test(x.name); })); }],
    [["K64"], "Erfinder: drei Richtungen, Logik geprüft", function (f, h) { h.test(/^Erfinder/); }],
    [["K65", "K66"], "Änderungswunsch öffnet, gefährliche Umbauten gesperrt", function (f, h) { h.test(/^umbau/); f.wunsch(true); h.soll(f.getComputedStyle(f.document.getElementById("wunsch")).display !== "none" && f.document.getElementById("w_leinwand")); f.wunsch(false); }],
    [["K67", "K70"], "ruhiger Startbildschirm, einfach und mit Kacheln", function (f, h) { f.EINFACH = true; f.zeige(); var a = f.document.querySelectorAll(".start button").length; f.EINFACH = false; f.zeige(); var b = f.document.querySelectorAll(".kacheln button").length; f.EINFACH = true; f.zeige(); h.soll(a === 4 && b === 9, a + "/" + b); }],
    [["K68"], "alle Testsammlungen grün auf diesem Gerät", function (f, h) { h.test(/./); }],
    [["K69", "K77"], "Absturz-Schutz fürs Handy-Gehirn", function (f, h) { h.test(/^(Absturz-Gedächtnis|Handy-Wahl)/); }],
    [["K71"], "drei Gehirne gleichzeitig, eines führt zusammen", async function (f, h) { h.test(/^(Auswahl|Zusammenführ|Urteil)/); f.schreib("fb_schwarm_an", true); h.P.regel = function (r) { return r.b ? (/VORSCHLAG/i.test(r.t) ? "Gemeinsame Antwort\nBESTE: 1" : "Einzelantwort") : null; }; var b = { t: "", q: [], stumm: true }; await f.schwarmLauf({ msgs: [{ r: "user", t: "Vergleiche A und B" }] }, "Vergleiche A und B", b, new AbortController().signal, false); h.soll(h.P.max >= 2 && b.br === "schwarm" && /Gemeinsame Antwort/.test(b.t), b.t + " " + h.P.max); }, 30000],
    [["K72"], "Selbst-Rat, wenn ein Gehirn klar besser ist", function (f, h) { h.test(/^Misch-Rat/); }],
    [["K73"], "Bestenliste lernt aus Urteilen, Ausfällen und Daumen", function (f, h) { h.test(/^(Lernen|Rückmeldung|Bestenliste)/); }],
    [["K74"], "Erfinder-Schwarm denkt in drei Richtungen", async function (f, h) { f.schreib("fb_schwarm_an", true); h.P.regel = function (r) { return r.b ? "Idee\nBESTE: 1" : null; }; var b = { t: "", q: [], stumm: true }; await f.schwarmLauf({ msgs: [{ r: "user", t: "Idee für ein Spiel" }] }, "Idee für ein Spiel", b, new AbortController().signal, true); var t = {}; h.P.rufe.forEach(function (r) { if (r.b) t[r.t] = 1; }); h.soll(Object.keys(t).length >= 3 && b.t, "Richtungen: " + Object.keys(t).length); }, 30000],
    [["P03"], "Privates wird vor dem Senden geschwärzt und kommt richtig zurück", async function (f, h) { h.P.regel = function (r) { return "Schreib an " + ((r.t.match(/[\[⟦<{][^\s\]⟧>}]*MAIL[^\s\]⟧>}]*[\]⟧>}]/i) || ["?"])[0]); }; var b = await h.sende("Formuliere eine Mail an max.muster@beispiel.de"); h.soll(JSON.stringify(h.P.rufe[0].b).indexOf("max.muster") < 0, "Adresse ging raus"); h.soll(/max\.muster@beispiel\.de/.test(b.t), b.t); }],
    [["T01"], "Lern-Motor rechnet Bit für Bit wie der Prüfrechner", function (f, h) { h.soll(f.FBMotor.selbsttest().ok === true); }],
    [["T02"], "Training öffnet mit einem großen Knopf", function (f, h) { f.trainer(true); h.soll(f.document.querySelector("#tr_feld .tr-haupt")); f.trainer(false); }],
    [["T11"], "Daumen hoch und runter zählt im Lernbuch", async function (f, h) { f.schreib("fb_lernbuch", f.FBKern.lernNeu([], { a: "korrektur", f: "Welche Farbe hat mein Rad?", t: "Mein Rad ist violett" })); await h.sende("Welche Farbe hat mein Rad?"); var vor = JSON.stringify(f.lies("fb_lernbuch", [])); f.signal(1, "runter", f.document.createElement("button")); h.soll(JSON.stringify(f.lies("fb_lernbuch", [])) !== vor); }],
    [["A7", "A4", "A6", "K7", "K8"], "Rechenprobe, Wortgrenze, Ampel und Schlüssel-Warnung melden sich", async function (f, h) { h.P.regel = function () { return "Das ist klar: 7 * 8 = 54 und noch viel mehr Text dazu."; }; await h.sende("Schreib in höchstens 3 Wörtern etwas. Passwort: abcdef"); for (var i = 0; i < 60 && !/Rechenfehler/.test(h.letzte().h || ""); i++) await warte(50); var b = h.letzte(); h.soll(/Rechenfehler/.test(b.h) && /Zu lang/.test(b.h), b.h); }],
    [["V13"], "Gespräche in Projekte sortieren", async function (f, h) { await h.sende("Projekt: Musik"); for (var i = 0; i < 40 && !f.AKT; i++) await warte(50); h.soll(Object.keys(f.CHATS).some(function (k) { return f.CHATS[k].projekt === "Musik"; })); }],
    [["A1", "A3"], "/auftrag versteht schlampige Aufträge", async function (f, h) { f.document.getElementById("feld").value = "/auftrag schreib drei Varianten für einen Gruß"; f.sendenKlick(); for (var i = 0; i < 60 && !f.lies("fb_auftraege", []).length; i++) await warte(50); h.soll(f.lies("fb_auftraege", []).length === 1); }],
    [["K10"], "Word-, Excel- und PDF-Dateien werden gelesen", async function (f, h) { var w1 = f.FBMehr.datei("# Titel\nGeheimwort Zebra", "docx"), b = await new Blob([w1.inhalt]).arrayBuffer(), r = await f.FBDateien.lesen("a.docx", b); h.soll(/Zebra/.test(r.text), "Word"); var o = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 300]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 42>>stream\nBT /F1 18 Tf 20 200 Td (Pinguin 42) Tj ET \nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF"; r = await f.FBDateien.lesen("b.pdf", new TextEncoder().encode(o).buffer); h.soll(/Pinguin 42/.test(r.text), "PDF: " + JSON.stringify(r).slice(0, 60)); }, 40000],
    [["K30"], "Klick-Lotse malt den roten Kreis ins Bildschirmfoto", async function (f, h) { var c = f.document.createElement("canvas"); c.width = c.height = 100; c.getContext("2d").fillRect(0, 0, 100, 100); f.ANH = { name: "s.png", typ: "image/png", daten: c.toDataURL("image/png").split(",")[1] }; h.P.regel = function () { return "1. Tippe auf Weiter.\nZIEL: 500,250"; }; var b = await h.sende("Wo muss ich hier klicken?"); h.soll(/^data:image\/jpeg/.test(b.bild || "") && !/ZIEL/.test(b.t) && /<img/.test(f.blase(b, 1)), b.t); }],
    [["GI13"], "Rezept antwortet sofort, ganz ohne Gehirn", async function (f, h) { var x = f.FBBau.finde("R02"); h.soll(!f.bauTeil("R02"), "Rezept gilt schon vor dem Bau"); f.bauSetz("R02", { ab: f.FBBau.abdruck(x), v: 0, n: 6, quelle: "Handy", code: f.FBBauReserve.R02 }); var b = await h.sende("20 % Rabatt auf 80 Euro"); h.soll(/64,00/.test(b.t) && !h.P.rufe.length, b.t + " " + h.P.rufe.length); await h.sende("Gibt es Rabatt auf Schuhe?"); h.soll(h.P.rufe.length, "Gehirn wurde nicht gefragt"); }],
    [["GI14"], "Antikörper: Korrektur wird zur Prüfung", async function (f, h) { f.schreib("fb_schwarm_an", true); f.schreib("fb_lernbuch", f.FBKern.lernNeu([], { a: "korrektur", f: "Welche Farbe hat mein Rad?", t: "Nein, mein Rad ist violett" })); h.P.regel = function (r) { return r.b ? (/violett/.test(r.sys + r.t) ? "Dein Rad ist violett." : "Grün.") : null; }; h.soll(f.antiOffen().length === 1, "keine Prüfung angelegt"); await f.antikoerper({ d: "x", n: 0 }); var a = f.lies("fb_antik", {}), k = Object.keys(a); h.soll(k.length === 1 && a[k[0]].ok && !f.antiOffen().length, JSON.stringify(a)); }, 30000],
    [["GI15"], "Bericht für Claude ohne Gespräche und Schlüssel", async function (f, h) { await h.sende("Mein Geheimnis ist Zebra"); f.pultZeige(); var t = f.pultBericht(); h.soll(/FLINK-BOT BERICHT/.test(t) && !/Zebra|PROBE/.test(t) && /G1:/.test(t), t.slice(0, 80)); }],
    [["K75"], "Team verteilt Arbeit auf mehrere Gehirne", async function (f, h) { f.schreib("fb_schwarm_an", true); h.P.regel = function (r) { return r.b ? "Ein brauchbarer Beitrag zur Aufgabe." : null; }; await h.sende("/team Vergleiche Fahrrad und Auto für kurze Wege"); var m = {}; h.P.rufe.forEach(function (r) { if (r.b) m[(r.u.match(/models\/([^:]+)/) || [])[1]] = 1; }); h.soll(Object.keys(m).length >= 2, "nur " + Object.keys(m).join(", ")); }, 60000],
    [["K28"], "Alle Programmteile liegen fest im Projekt", async function (f, h) { h.soll(!/https:\/\/(cdn|unpkg|esm)\./.test(f.document.documentElement.outerHTML), "lädt noch von außen"); var l = ["lib/web-llm-0.2.89.js", "lib/pdf-6.5.438.min.js", "lib/pyodide-0.26.4/pyodide.js", "lib/pyodide-0.26.4/pyodide.asm.wasm"]; for (var i = 0; i < l.length; i++) { var r = await fetch(l[i], { method: "HEAD" }); h.soll(r.ok, l[i]); } }],
    [["FG1"], "Such-Gehirn: mehrere Suchdienste, eine Antwort, Privates bleibt da", async function (f, h) { f.schreib("fb_schwarm_an", true); h.P.regel = function (r) { if (/wikipedia/.test(r.u)) return { roh: { query: { search: [{ title: "Eiffelturm", snippet: "gebaut 1889" }] } } }; if (/openlibrary/.test(r.u)) return { roh: { docs: [{ title: "Der Eiffelturm", key: "/works/1" }] } }; if (/openalex|crossref/.test(r.u)) return { status: 503 }; return r.b ? (/Suchwörter/.test(r.t) ? "DE: Eiffelturm Bau\nEN: Eiffelturm built" : "Er wurde 1889 fertig [1].") : null; }; var b = await h.sende("/suche Wann wurde der Eiffelturm gebaut? Antwort an max@beispiel.de"); h.soll(/1889/.test(b.t) && b.q.length >= 2 && /3 von 5/.test(b.s), b.t + b.s); h.soll(!h.P.rufe.some(function (r) { return /max(%40|@)beispiel/.test(r.u); }), "Mailadresse ging raus"); }, 30000],
    [["FG2"], "Programmier-Gehirn: führt alle Programme aus, nimmt das beste", async function (f, h) { f.schreib("fb_schwarm_an", true); var n = 0; h.P.regel = function (r) { if (!r.b) return null; n++; return n === 2 ? "```python\ndef v(x):\n    return x*2\nassert v(2)==4\nassert v(0)==0\nprint('gewonnen', v(21))\n```" : "```python\nassert 1==2\n```"; }; var b = await h.sende("Schreib ein Python Programm, das Zahlen verdoppelt"); h.soll(/gewonnen 42/.test(b.t) && /3 Programme, 1 bestanden/.test(b.s) && /Läuft auf deinem Handy/.test(b.h), b.t + b.s + b.h); }, 60000],
    [["FG3"], "Mathe-Gehirn: Köpfe und Python stimmen ab", async function (f, h) { f.schreib("fb_schwarm_an", true); var n = 0; h.P.regel = function (r) { if (!r.b) return null; if (/Python-Codeblock/.test(r.sys + r.t)) return "```python\nprint(5*3)\n```"; n++; return n === 1 ? "Weg\nERGEBNIS: 14" : "Rechnung\nERGEBNIS: 15 km"; }; var b = await h.sende("/mathe Fünf Etappen zu je drei Kilometern, wie weit insgesamt"); h.soll(/15 km/.test(b.t) && /3 von 4 einig/.test(b.s) && !b.h, b.t + b.s + b.h); }, 60000],
    [["FG4"], "Allround-Gehirn: alle antworten, eines führt zusammen", async function (f, h) { f.schreib("fb_schwarm_an", true); h.P.regel = function (r) { return r.b ? (/VORSCHLAG/i.test(r.t) ? "Gemeinsam\nBESTE: 1" : "Einzeln") : null; }; var b = await h.sende("/alle Was macht einen guten Tag aus?"); h.soll(/Gemeinsam/.test(b.t) && h.P.max >= 2, b.t); }, 30000],
    [["GI17"], "Brücke zum KI-Modus: Frage geschützt hin, Antwort zurück", async function (f, h) {
      var u = "", alt = f.kiOeffnen; f.kiOeffnen = function (x) { u = x; };
      try {
        await h.sende("/ki Schreib eine Mail an max.muster@beispiel.de"); for (var i = 0; i < 40 && !u; i++) await warte(20);
        h.soll(/^https:\/\/www\.google\.com\/search\?udm=50/.test(u) && !/max\.muster/.test(decodeURIComponent(u)), "Adresse: " + u.slice(0, 120)); h.soll(!h.P.rufe.length, "Gehirn gefragt");
        var p = decodeURIComponent(u).match(/\[MAIL_\d\]/)[0]; h.soll(f.kiAnnehmen("https://google.com/x") !== "", "Link angenommen"); h.soll(f.kiAnnehmen("Gern! Geht an " + p) === "" && /max\.muster@beispiel\.de/.test(h.letzte().t), h.letzte().t);
        f.schreib("fb_auftraege", [{ nr: "A-1", text: "Erste Aufgabe", stand: "offen" }, { nr: "A-2", text: "Zweite Aufgabe", stand: "offen" }, { nr: "A-3", text: "Privat: ja\nTagebuch", stand: "offen" }]); f.kiPaket();
        h.soll(/Aufgabe 2/.test(decodeURIComponent(u)) && !/Tagebuch/.test(decodeURIComponent(u)), "Paket"); h.soll(f.kiAnnehmen("### 1\nnur eins") !== "", "halbe Antwort angenommen");
        h.soll(f.kiAnnehmen("### 1\nAntwort eins\n1. Punkt\n2. Punkt\n### 2\nAntwort zwei") === "", "Paket nicht angenommen"); var a = f.lies("fb_auftraege", []); h.soll(a[0].stand === "erledigt" && /1\. Punkt\n2\. Punkt/.test(a[0].ergebnis) && a[1].ergebnis === "Antwort zwei" && a[2].stand === "offen", JSON.stringify(a));
      } finally { f.kiOeffnen = alt; } }],
    [["K31"], "Vorverdauer kürzt lange Texte ohne Inhalt zu verlieren", function (f, h) { var l = ""; for (var i = 1; i < 40; i++) l += "Muster GmbH Seite " + i + "\n\n\n\nPunkt " + i + "     ist wichtig und bleibt stehen\n"; var r = f.FBMehr.vorverdauen(l); h.soll(r.gespart > 300 && /Punkt 39 ist wichtig/.test(r.text)); }],
    [["A8"], "Schleuse: Telefon, IBAN und Schlüssel gehen nie raus", async function (f, h) { await h.sende("Schreib einen Brief. IBAN DE89 3704 0044 0532 0130 00, Telefon 0511 1234567, Code AIzaSyEXAMPLEEXAMPLEEXAMPLE1234567"); var x = JSON.stringify(h.P.rufe[0].b); h.soll(!/3704|1234567|AIzaSy/.test(x), "etwas ging raus"); }],
    [["A10"], "Wachmodus findet neue Aufträge und erledigt sie", async function (f, h) { f.PB.wachZ = 0; f.schreib("fb_suchdienste", { v: f.VERSION, l: [] }); var alt = f.aufHolen; f.aufHolen = function () { f.aufDazu([{ nr: "A-PROBE-1", art: "Entwurf", von: "Probe", text: "Schreib einen Gruß", stand: "offen", zeit: 1 }]); return Promise.resolve(); }; try { await f.wachModus(); } finally { f.aufHolen = alt; } h.soll(f.lies("fb_auftraege", [])[0].stand === "erledigt"); }],
    [["K60"], "LFM3 ist als Handy-Gehirn eingetragen", async function (f, h) { h.test(/^LFM3/); h.soll(f.FBSammlung.MODELLE.length === 9); }],
    [["G2"], "Handbuch da und verlinkt", async function (f, h) { var r = await fetch("handbuch.html"), t = await r.text(); h.soll(r.ok && /Jeden Tag/.test(t) && f.document.querySelector('a[href="handbuch.html"]')); }]
  ];
  /* Alle vorhandenen Testsammlungen laufen lassen: [{name, fehler}] */
  X.sammlungen = async function () {
    var l = [], K = w.FBTests(w.FBKern), eins = async function (T, vor, davor) { for (var i = 0; i < T.length; i++) { var e = ""; try { if (davor) davor(); await T[i].fn(); } catch (x) { e = String(x && x.message || x).slice(0, 120); } l.push({ name: (vor || "") + T[i].name, fehler: e }); } };
    await eins(K, "", w.FBKern.lueckenLeeren); await eins(K.slice().reverse(), "RÜCKWÄRTS ", w.FBKern.lueckenLeeren); w.FBKern.lueckenLeeren();
    await eins([].concat(w.FBSelbstTests || [], w.FBTeamTests || [], w.FBSchwarmTests || [], w.FBSammlungTests || [])); return l;
  };
  X.fenster = async function () {
    var html = await (await fetch("index.html", { cache: "no-store" })).text(), basis = new URL("./", location.href).href;
    html = html.replace(/<head[^>]*>/i, function (m) { return m + '<base href="' + basis + '"><script>(' + X.vorspann + ")();window.__P.basis=" + JSON.stringify(new URL("../", basis).href) + ";<\/script>"; });
    var r = document.createElement("iframe"); r.style.cssText = "position:fixed;left:-9999px;width:390px;height:800px;border:0"; r.srcdoc = html;
    await new Promise(function (ok) { r.onload = ok; document.body.appendChild(r); setTimeout(ok, 15000); }); await warte(300);
    var f = r.contentWindow; if (!f.__P || f.localStorage !== f.__P.speicher || !f.VERSION) { r.remove(); throw new Error("Probefenster startet nicht"); }
    return { f: f, weg: function () { r.remove(); } };
  };
  X.lauf = async function (melde) {
    var erg = {}, tests = await X.sammlungen(), p = await X.fenster(), h = X.hilfen(p.f, tests);
    try {
      for (var i = 0; i < X.LISTE.length; i++) {
        var z = X.LISTE[i], g = "", uhr;
        try { h.leer(); await Promise.race([Promise.resolve(z[2](p.f, h)), new Promise(function (ok, nein) { uhr = setTimeout(function () { nein(new Error("Zeit abgelaufen")); }, z[3] || 15000); })]); } catch (e) { g = String(e && e.message || e).slice(0, 140) || "stimmt nicht"; }
        clearTimeout(uhr); if (p.f.LAUF) { try { p.f.LAUF.abort(); } catch (e2) {} await warte(100); }
        z[0].forEach(function (id) { if (!erg[id] || erg[id].ok) erg[id] = { ok: !g, was: z[1], grund: g }; });
        if (melde) melde(i + 1, X.LISTE.length, z[1], !g, g);
      }
    } finally { p.weg(); }
    return { version: p.f.VERSION, zeit: Date.now(), schritte: erg };
  };
  if (typeof module !== "undefined" && module.exports) module.exports = X; else w.FBAbnahme = X;
})(typeof window !== "undefined" ? window : this);
