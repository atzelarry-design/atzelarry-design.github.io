/* FLINK-BOT Werkstatt: Das Handy baut Bausteine selbst. Ein Gratis-Gehirn schreibt den Code, hier stehen Auftrag, Prüfungen und Sandbox.
   Ein Baustein ist genau eine Funktion baustein(e): bekommt Daten, gibt Daten zurück. Er läuft IMMER in der Sandbox (eigener Rahmen ohne Zugriff
   auf Schlüssel, Gespräche und Netz) und wird nur eingebaut, wenn alle Prüfungen stimmen. Eingebaut wird nur in dieses Gerät, nie ins Repo. */
(function (w) {
  "use strict";
  var B = { version: "1.0", RESERVE_AB: 6 }, L = [];
  function b(id, name, nutzen, auftrag, bsp, geheim) { L.push({ id: id, name: name, nutzen: nutzen, auftrag: auftrag, bsp: bsp, geheim: geheim }); }
  var TAG = 86400000, X35 = "AbCdE12345".repeat(4).slice(0, 35);

  b("A7", "Rechenprobe", "Prüft Rechnungen in jeder Antwort nach.",
    "e ist ein Text. Finde einfache Rechnungen der Form ZAHL ZEICHEN ZAHL = ZAHL mit genau einem Rechenzeichen (+ - * / × · ÷). Zahlen sind deutsch geschrieben: Punkt trennt Tausender (1.200), Komma die Nachkommastellen (2,5). Gib eine Liste nur der FALSCHEN Rechnungen zurück, je {rechnung: der Textteil genau wie im Text, richtig: das richtige Ergebnis als Zahl, auf 2 Stellen gerundet}. Eine Abweichung bis 0.01 gilt als richtig. Ketten mit mehreren Rechenzeichen (2 + 3 + 4 = 9) komplett überspringen, auch keinen Teil davon melden. Teilen durch 0 überspringen.",
    [["Es gilt 3 + 4 = 8.", [{ rechnung: "3 + 4 = 8", richtig: 7 }]], ["12 * 3 = 36 und 10 / 4 = 2,5", []]],
    [["leerer Text", "", []], ["Tausenderpunkt", "1.200 + 300 = 1.500", []], ["Tausenderpunkt falsch", "1.200 - 200 = 100", [{ rechnung: "1.200 - 200 = 100", richtig: 1000 }]], ["Kette", "2 + 3 + 4 = 9", []], ["Kette falsch", "2 * 3 + 4 = 11", []], ["gerundet", "10 / 3 = 3,33", []], ["mehrere", "5 × 5 = 20, 9 - 1 = 8, 2 · 2 = 5", [{ rechnung: "5 × 5 = 20", richtig: 25 }, { rechnung: "2 · 2 = 5", richtig: 4 }]], ["durch null", "5 / 0 = 0", []], ["ohne Leerzeichen", "7+7=15", [{ rechnung: "7+7=15", richtig: 14 }]]]);
  b("K7", "Schlüssel-Warnung", "Warnt, wenn du aus Versehen einen Schlüssel oder ein Passwort schreibst.",
    "e ist ein Text. Erkenne geheime Zugangsdaten und gib {warnung: true/false, art: Text} zurück. art ist: 'Gemini-Schlüssel' bei AIza gefolgt von mindestens 35 Zeichen aus A-Z a-z 0-9 _ -; 'GitHub-Schlüssel' bei ghp_ oder github_pat_ gefolgt von mindestens 20 Zeichen aus A-Z a-z 0-9 _; 'OpenAI-Schlüssel' bei sk- gefolgt von mindestens 20 Zeichen aus A-Z a-z 0-9 _ -; 'Passwort' bei Passwort: oder Kennwort: (Groß/klein egal, Leerzeichen nach dem Doppelpunkt erlaubt) gefolgt von mindestens 4 Zeichen ohne Leerzeichen. Ohne Fund: {warnung: false, art: ''}. Reihenfolge der Prüfung wie hier genannt.",
    [["Hallo", { warnung: false, art: "" }], ["Passwort: geheim123", { warnung: true, art: "Passwort" }]],
    [["leer", "", { warnung: false, art: "" }], ["Gemini", "key AIza" + X35 + " ok", { warnung: true, art: "Gemini-Schlüssel" }], ["zu kurz", "AIza123", { warnung: false, art: "" }], ["GitHub", "ghp_" + X35, { warnung: true, art: "GitHub-Schlüssel" }], ["OpenAI", "sk-" + X35, { warnung: true, art: "OpenAI-Schlüssel" }], ["Gespräch über Passwörter", "Ich habe mein Passwort vergessen", { warnung: false, art: "" }], ["klein geschrieben", "kennwort:abcd", { warnung: true, art: "Passwort" }], ["zu kurzes Passwort", "Passwort: abc", { warnung: false, art: "" }]]);
  b("K8", "Code-Wächter", "Sagt dir bei Code in einer Antwort, was er anfassen will.",
    "e ist Programmcode als Text. Gib eine alphabetisch sortierte Liste ohne Doppelte zurück. Mögliche Einträge: 'endlos' bei while(true), while(1) oder for(;;) (Leerzeichen dazwischen erlaubt); 'loeschen' bei .removeItem( oder .clear( oder .deleteDatabase( oder rm -rf; 'netz' bei fetch( oder XMLHttpRequest oder WebSocket oder sendBeacon; 'speicher' bei localStorage oder sessionStorage oder indexedDB oder document.cookie. Zeilen, die (nach Leerzeichen) mit // anfangen, zählen nicht.",
    [["var a = 1;", []], ["fetch('x'); localStorage.clear();", ["loeschen", "netz", "speicher"]]],
    [["leer", "", []], ["endlos mit Leerzeichen", "while ( true ) { }", ["endlos"]], ["for", "for (;;) {}", ["endlos"]], ["Kommentar", "  // fetch('x')\nvar b=2;", []], ["doppelt", "fetch('a');fetch('b')", ["netz"]], ["Konsole", "rm -rf /tmp", ["loeschen"]], ["Cookie", "x = document.cookie", ["speicher"]], ["harmloses while", "while(i<3){i++}", []]]);
  b("K3", "Limit-Wächter", "Zählt, wie oft jedes Gehirn heute schon gefragt wurde.",
    "e ist {jetzt: Millisekunden, log: Liste von {s: Name, z: Millisekunden}, grenzen: {Name: Anzahl}}. Gib für jeden Namen in grenzen, alphabetisch sortiert, {s, heute, rest, ampel} als Liste zurück. heute = Einträge mit diesem Namen, bei denen jetzt - z mindestens 0 und kleiner als 86400000 ist. rest = Grenze minus heute, nie unter 0. ampel = 'rot' bei rest 0, 'gelb' wenn rest höchstens 20 Prozent der Grenze ist, sonst 'gruen'.",
    [[{ jetzt: TAG * 2, log: [{ s: "gemini", z: TAG * 2 - 5 }], grenzen: { gemini: 10 } }, [{ s: "gemini", heute: 1, rest: 9, ampel: "gruen" }]]],
    [["kein Log, zwei Namen", { jetzt: 5, log: [], grenzen: { b: 3, a: 2 } }, [{ s: "a", heute: 0, rest: 2, ampel: "gruen" }, { s: "b", heute: 0, rest: 3, ampel: "gruen" }]], ["genau 24 Stunden alt zählt nicht", { jetzt: TAG, log: [{ s: "a", z: 0 }, { s: "a", z: 1 }], grenzen: { a: 10 } }, [{ s: "a", heute: 1, rest: 9, ampel: "gruen" }]], ["über der Grenze", { jetzt: 9, log: [{ s: "a", z: 1 }, { s: "a", z: 2 }, { s: "a", z: 3 }], grenzen: { a: 2 } }, [{ s: "a", heute: 3, rest: 0, ampel: "rot" }]], ["20 Prozent", { jetzt: 9, log: [1, 2, 3, 4].map(function (z) { return { s: "a", z: z }; }), grenzen: { a: 5 } }, [{ s: "a", heute: 4, rest: 1, ampel: "gelb" }]], ["fremder Name und Zukunft", { jetzt: 9, log: [{ s: "x", z: 1 }, { s: "a", z: 50 }], grenzen: { a: 5 } }, [{ s: "a", heute: 0, rest: 5, ampel: "gruen" }]]]);
  b("V13", "Projekte", "Gespräche in Projekten sammeln: „Projekt: Name“ und „Projekte“.",
    "e ist eine Liste von Gesprächen {titel, projekt, zeit}. projekt kann fehlen oder leer sein. Gruppiere nach projekt; Groß/klein und Leerzeichen am Rand sind egal. Gib eine Liste {projekt, anzahl, titel: Liste der Titel, neueste zuerst} zurück. Als Name gilt die Schreibweise (ohne Leerzeichen am Rand) des neuesten Gesprächs der Gruppe. Reihenfolge: die Gruppe mit dem neuesten Gespräch zuerst. Gespräche ohne Projekt kommen als 'Ohne Projekt' immer ganz ans Ende.",
    [[[{ titel: "A", projekt: "Haus", zeit: 1 }, { titel: "B", zeit: 9 }], [{ projekt: "Haus", anzahl: 1, titel: ["A"] }, { projekt: "Ohne Projekt", anzahl: 1, titel: ["B"] }]]],
    [["leere Liste", [], []], ["Schreibweisen", [{ titel: "A", projekt: "haus ", zeit: 1 }, { titel: "B", projekt: "Haus", zeit: 2 }], [{ projekt: "Haus", anzahl: 2, titel: ["B", "A"] }]], ["Reihenfolge", [{ titel: "A", projekt: "X", zeit: 1 }, { titel: "B", projekt: "Y", zeit: 5 }, { titel: "C", projekt: "X", zeit: 3 }], [{ projekt: "Y", anzahl: 1, titel: ["B"] }, { projekt: "X", anzahl: 2, titel: ["C", "A"] }]], ["nur Leerzeichen als Projekt", [{ titel: "A", projekt: "  ", zeit: 1 }], [{ projekt: "Ohne Projekt", anzahl: 1, titel: ["A"] }]]]);
  b("K16", "Fakten-Hinweis", "„Prüf die Fakten“ vergleicht Jahreszahlen der letzten Antwort mit Wikipedia.",
    "e ist {antwort: Text, quelle: Text}. Finde in antwort alle Jahreszahlen von 1000 bis 2099 (genau vier Ziffern, davor und danach keine weitere Ziffer; auch in '1990er'). Gib {gefunden: Liste, offen: Liste} zurück, beide als Zahlen, aufsteigend, ohne Doppelte. gefunden = steht als Jahreszahl auch in quelle, offen = steht dort nicht.",
    [[{ antwort: "Gebaut 1889, umgebaut 1950.", quelle: "Der Turm von 1889." }, { gefunden: [1889], offen: [1950] }]],
    [["leer", { antwort: "", quelle: "" }, { gefunden: [], offen: [] }], ["lange Zahl", { antwort: "Es waren 18890 Leute.", quelle: "1889" }, { gefunden: [], offen: [] }], ["doppelt und sortiert", { antwort: "1999, 1888, 1999", quelle: "" }, { gefunden: [], offen: [1888, 1999] }], ["Jahrzehnt", { antwort: "In den 1990er Jahren", quelle: "1990" }, { gefunden: [1990], offen: [] }], ["zu groß", { antwort: "3000 Euro", quelle: "3000" }, { gefunden: [], offen: [] }], ["nur Teil der Quelle", { antwort: "1889", quelle: "21889" }, { gefunden: [], offen: [1889] }]]);
  b("A1", "Annahmestelle", "Versteht schlampig geschriebene Aufträge nach „/auftrag“.",
    "e ist ein Text mit einem Auftrag. Gib {art, von, text, fehlt} zurück. Kopfzeilen dürfen in beliebiger Zeile am Anfang stehen, Groß/klein egal, Schlüssel deutsch oder englisch: Art oder Type; Von oder From; Text, Auftrag oder Task. Form 'Schlüssel: Wert', vor und um den Schlüssel dürfen Zeichen wie * # - und Leerzeichen stehen (zum Beispiel '**Art:** Entwurf' oder '- von: Claude'); solche Zeichen gehören nie zum Wert. Eine erste Zeile, die 'AUFTRAG AN FLINK-BOT' enthält, wegwerfen. Sobald eine nicht leere Zeile keine Kopfzeile ist, gehören sie und alles danach zum text; auch der Wert von Text/Auftrag/Task gehört zum text (danach folgende Zeilen ebenso). Zeilen im text mit Zeilenumbruch verbinden, außen Leerzeichen entfernen. Ohne Angabe: art 'Erledigen', von 'KI'. fehlt = ['text'], wenn text leer ist, sonst [].",
    [["Art: Entwurf\nVon: Claude\nSchreib was.", { art: "Entwurf", von: "Claude", text: "Schreib was.", fehlt: [] }], ["Mach das", { art: "Erledigen", von: "KI", text: "Mach das", fehlt: [] }]],
    [["leer", "", { art: "Erledigen", von: "KI", text: "", fehlt: ["text"] }], ["Markdown", "**Art:** Entwurf\n- von: Claude\n\nLos", { art: "Entwurf", von: "Claude", text: "Los", fehlt: [] }], ["Englisch", "TYPE: Quiz\nFrom: GPT\nTask: Fünf Fragen\nüber Berlin", { art: "Quiz", von: "GPT", text: "Fünf Fragen\nüber Berlin", fehlt: [] }], ["Überschrift", "=== AUFTRAG AN FLINK-BOT ===\nArt: Test\nHallo", { art: "Test", von: "KI", text: "Hallo", fehlt: [] }], ["Doppelpunkt im Text", "Hinweis: wichtig\nArt: x", { art: "Erledigen", von: "KI", text: "Hinweis: wichtig\nArt: x", fehlt: [] }]]);
  b("A2", "Wartezeit-Schätzer", "Schätzt im Pult, wie lange der Rest noch dauert.",
    "e ist {fertig: Liste von {art, ms}, offen: Liste von Arten}. Schätze die Restzeit: für jede offene Art den Median der ms aller fertigen Einträge gleicher Art; gibt es keine gleicher Art, den Median aller fertigen; gibt es gar keine fertigen, 120000. Median bei gerader Anzahl = Mittel der beiden mittleren. Summe in Minuten, auf ganze Minuten aufgerundet. Gib {minuten: Zahl} zurück.",
    [[{ fertig: [{ art: "a", ms: 60000 }], offen: ["a", "a"] }, { minuten: 2 }], [{ fertig: [], offen: ["a"] }, { minuten: 2 }]],
    [["nichts offen", { fertig: [{ art: "a", ms: 5 }], offen: [] }, { minuten: 0 }], ["Median mit Ausreißer", { fertig: [{ art: "a", ms: 60000 }, { art: "a", ms: 6000000 }, { art: "a", ms: 60000 }], offen: ["a"] }, { minuten: 1 }], ["gerade Anzahl, unsortiert", { fertig: [{ art: "a", ms: 180000 }, { art: "a", ms: 60000 }], offen: ["a"] }, { minuten: 2 }], ["fremde Art", { fertig: [{ art: "a", ms: 240000 }], offen: ["b"] }, { minuten: 4 }], ["aufrunden", { fertig: [{ art: "a", ms: 61000 }], offen: ["a"] }, { minuten: 2 }], ["Zahlen richtig sortieren", { fertig: [{ art: "a", ms: 100000 }, { art: "a", ms: 60000 }, { art: "a", ms: 900000 }], offen: ["a"] }, { minuten: 2 }]]);
  b("A3", "Speisekarte", "Erkennt bei „/auftrag“, welche Art Arbeit gemeint ist.",
    "e ist ein Text. Gib genau eines dieser Wörter zurück. Prüfe in dieser Reihenfolge, der erste Treffer gewinnt, Groß/klein egal, Wortteile zählen: 'UEBERSETZEN' bei übersetz oder translate; 'ZUSAMMENFASSEN' bei zusammenfass, zusammengefasst, oder wenn 'fass' und später 'zusammen' vorkommt; 'TESTFRAGEN' bei testfrage, prüffrage oder quiz; 'RECHNEN' bei rechne oder 'wie viel ist'; 'GEGENLESEN' bei gegenles, gegenlies, korrigier oder prüf; 'VARIANTEN' bei variante oder alternative; 'ENTWURF' bei schreib, entwurf, entwirf oder formulier; sonst 'FREI'.",
    [["Schreib einen Brief", "ENTWURF"], ["Hallo", "FREI"]],
    [["leer", "", "FREI"], ["getrennt", "Fass den Text bitte zusammen", "ZUSAMMENFASSEN"], ["Umlaut groß", "ÜBERSETZE das", "UEBERSETZEN"], ["Prüffragen sind Testfragen", "Fünf Prüffragen", "TESTFRAGEN"], ["prüfen", "Prüfe das", "GEGENLESEN"], ["Reihenfolge", "Schreib drei Varianten", "VARIANTEN"], ["rechnen", "Berechne 3 plus 4", "RECHNEN"], ["Fassade", "Die Fassade ist rot", "FREI"]]);
  b("A4", "Wortgrenze", "Prüft „höchstens 50 Wörter“ wirklich nach.",
    "e ist {frage: Text, antwort: Text}. Steht in frage eine Obergrenze wie 'höchstens 50 Wörter', 'maximal 50 Wörter', 'max. 50 Worte' oder 'nicht mehr als 50 Wörtern' (Groß/klein egal), gib {grenze: Zahl, ist: Wortzahl der antwort, ok: ist <= grenze} zurück, sonst null. Auch die Zahlwörter zehn, zwanzig, dreißig, fünfzig und hundert erkennen. Ein Wort ist ein durch Leerraum getrenntes Stück, das mindestens einen Buchstaben oder eine Ziffer enthält.",
    [[{ frage: "Erkläre es in höchstens 3 Wörtern", antwort: "Das ist gut" }, { grenze: 3, ist: 3, ok: true }], [{ frage: "Erkläre es", antwort: "Ja" }, null]],
    [["zu lang", { frage: "max. 2 Worte", antwort: "eins zwei drei" }, { grenze: 2, ist: 3, ok: false }], ["Zahlwort", { frage: "Maximal zehn Wörter bitte", antwort: "Hallo" }, { grenze: 10, ist: 1, ok: true }], ["Striche zählen nicht", { frage: "nicht mehr als 2 Wörter", antwort: "eins – zwei  \n" }, { grenze: 2, ist: 2, ok: true }], ["leere Antwort", { frage: "höchstens 5 Wörter", antwort: "" }, { grenze: 5, ist: 0, ok: true }], ["Untergrenze ist keine", { frage: "mindestens 50 Wörter", antwort: "a" }, null], ["Umlaut-Wort", { frage: "höchstens 1 Wörter", antwort: "Übung Öl" }, { grenze: 1, ist: 2, ok: false }]]);
  b("A5", "Spar-Zähler", "Schätzt, wie viel Schreibarbeit die Gratis-Gehirne abgenommen haben.",
    "e ist eine Liste von {zeichen: Zahl}. tokens = Summe der zeichen geteilt durch 4, auf ganze Zahl gerundet. Einträge ohne gültige positive Zahl überspringen. Gib {tokens: Zahl, text: 'geschätzt ' + tokens mit Punkt als Tausendertrenner + ' Tokens gespart'} zurück.",
    [[[{ zeichen: 4000 }, { zeichen: 936 }], { tokens: 1234, text: "geschätzt 1.234 Tokens gespart" }]],
    [["leer", [], { tokens: 0, text: "geschätzt 0 Tokens gespart" }], ["Million", [{ zeichen: 4000000 }], { tokens: 1000000, text: "geschätzt 1.000.000 Tokens gespart" }], ["kaputte Einträge", [{}, { zeichen: -5 }, { zeichen: "x" }, { zeichen: 8 }], { tokens: 2, text: "geschätzt 2 Tokens gespart" }]]);
  b("A6", "Vertrauens-Ampel", "Zeigt unter Antworten, wie sie geprüft wurden.",
    "e ist {fehler: Zahl, gerechnet: true/false, unsicher: true/false, quellen: Zahl}. Felder können fehlen (dann 0 oder false). Gib {farbe, grund} zurück, erster Treffer gewinnt: fehler über 0 -> 'rot', 'Rechenfehler gefunden'; gerechnet -> 'gruen', 'vom Code gerechnet'; unsicher -> 'rot', 'Gehirn war unsicher'; quellen über 0 -> 'gelb', 'Quellen genannt, nicht geprüft'; sonst 'gelb', 'nicht geprüft'.",
    [[{ gerechnet: true }, { farbe: "gruen", grund: "vom Code gerechnet" }]],
    [["alles fehlt", {}, { farbe: "gelb", grund: "nicht geprüft" }], ["Fehler schlägt alles", { fehler: 1, gerechnet: true }, { farbe: "rot", grund: "Rechenfehler gefunden" }], ["unsicher trotz Quellen", { unsicher: true, quellen: 3 }, { farbe: "rot", grund: "Gehirn war unsicher" }], ["Quellen", { quellen: 2 }, { farbe: "gelb", grund: "Quellen genannt, nicht geprüft" }]]);
  b("A9", "Gleiche-Frage-Finder", "Erkennt dieselbe Frage in anderen Worten und spart Limit.",
    "e ist {frage: Text, alte: Liste von Texten}. Gib die Position (ab 0) der ersten alten Frage zurück, die gleich ist, sonst -1. Zum Vergleich beide Texte vereinheitlichen: klein schreiben, ä=ae, ö=oe, ü=ue, ß=ss, alles außer Buchstaben und Ziffern wird Leerzeichen, dann die Füllwörter bitte, mal, denn, eigentlich, doch, kurz, mir entfernen. Die Reihenfolge der übrigen Wörter muss gleich sein. Ist die frage danach leer, -1.",
    [[{ frage: "Was ist denn Zucker?", alte: ["Wer bin ich", "was ist Zucker"] }, 1]],
    [["leer", { frage: "", alte: [""] }, -1], ["keine alten", { frage: "Hallo", alte: [] }, -1], ["Reihenfolge zählt", { frage: "Hund beißt Mann", alte: ["Mann beißt Hund"] }, -1], ["Umlaute", { frage: "Größe von Köln", alte: ["groesse von koeln!"] }, 0], ["Füllwort nur als ganzes Wort", { frage: "Was ist normal", alte: ["Was ist nor"] }, -1], ["nur Füllwörter", { frage: "bitte mal", alte: ["mal"] }, -1]]);
  b("A12", "Staffelstab", "„Staffelstab“ schreibt eine kurze Übergabe für jede KI.",
    "e ist {stand: Text, fertig: Liste, offen: Liste, naechster: Text}. Gib genau vier Zeilen als einen Text zurück (mit Zeilenumbruch verbunden): 'STAND: ' + stand, 'FERTIG: ' + Liste, 'OFFEN: ' + Liste, 'NÄCHSTER: ' + naechster. Listen mit ', ' verbinden, höchstens die ersten 5 Einträge; gibt es mehr, ' (+N weitere)' anhängen, N ist die Zahl der übrigen. Leere Liste: 'keine'. Leerer Text: '-'.",
    [[{ stand: "gut", fertig: ["A"], offen: [], naechster: "B" }, "STAND: gut\nFERTIG: A\nOFFEN: keine\nNÄCHSTER: B"]],
    [["leere Texte", { stand: "", fertig: [], offen: [], naechster: "" }, "STAND: -\nFERTIG: keine\nOFFEN: keine\nNÄCHSTER: -"], ["sieben Einträge", { stand: "x", fertig: ["1", "2", "3", "4", "5", "6", "7"], offen: ["a", "b"], naechster: "y" }, "STAND: x\nFERTIG: 1, 2, 3, 4, 5 (+2 weitere)\nOFFEN: a, b\nNÄCHSTER: y"], ["genau fünf", { stand: "x", fertig: ["1", "2", "3", "4", "5"], offen: [], naechster: "y" }, "STAND: x\nFERTIG: 1, 2, 3, 4, 5\nOFFEN: keine\nNÄCHSTER: y"]]);
  b("D3a", "Reim-Werkzeug", "„Reime auf Haus“ sucht Wörter und behält nur echte Reime.",
    "e ist {wort: Text, liste: Liste von Wörtern}. Gib die Wörter aus liste zurück (Reihenfolge und Schreibweise wie in liste), die sich auf wort reimen. Reimteil eines Wortes: klein schreiben, ß=ss, ä=e, äu=eu, ai=ei. Vokalgruppe = zusammenhängende Vokale (a e i o u ö ü y). Endet das Wort auf e, en, er, el oder es UND gibt es vor diesem letzten e noch eine Vokalgruppe (durch mindestens einen Konsonanten getrennt), beginnt der Reimteil bei dieser vorletzten Vokalgruppe, sonst bei der letzten Vokalgruppe. Zwei Wörter reimen sich, wenn ihre Reimteile gleich sind und die Wörter (klein geschrieben) verschieden sind. Doppelte in der liste nur einmal.",
    [[{ wort: "Haus", liste: ["Maus", "Hose", "Applaus", "Haus"] }, ["Maus", "Applaus"]], [{ wort: "gehen", liste: ["sehen", "laufen"] }, ["sehen"]]],
    [["leere Liste", { wort: "Haus", liste: [] }, []], ["zweisilbig", { wort: "Liebe", liste: ["Triebe", "Lampe", "Siebe", "Tube"] }, ["Triebe", "Siebe"]], ["ß und ss", { wort: "Fass", liste: ["Spaß", "Hass"] }, ["Spaß", "Hass"]], ["ä wie e", { wort: "Bett", liste: ["nett", "Brett", "Blatt"] }, ["nett", "Brett"]], ["äu wie eu", { wort: "Bäume", liste: ["Träume", "Räume", "Reime"] }, ["Träume", "Räume"]], ["nur gleiche Endung reicht nicht", { wort: "Lampe", liste: ["Suppe", "Rampe"] }, ["Rampe"]], ["doppelt", { wort: "rot", liste: ["Brot", "Brot", "Not"] }, ["Brot", "Not"]], ["kurzes Wort mit e am Ende", { wort: "See", liste: ["Tee", "Schnee", "Sofa"] }, ["Tee", "Schnee"]]]);
  /* ---------- Gießerei (Runde 2): Rezepte. Häufige kleine Aufgaben beantwortet danach der Code, ganz ohne Gehirn und Limit.
     e ist immer der ganze Text, die Antwort ein fertiger Satz. "" heißt: passt nicht, dann antwortet das Gehirn. muster ist der Vorfilter. ---------- */
  function rz(id, name, muster, nutzen, auftrag, bsp, geheim) { b(id, name, nutzen, "e ist ein Text. " + auftrag + " Groß/klein beim Schlüsselwort egal, Leerzeichen am Rand egal. Passt der Text nicht zur Form, gib \"\" zurück.", bsp, geheim); L[L.length - 1].muster = muster; L[L.length - 1].rezept = true; }
  var GELD = "Beträge haben höchstens 2 Nachkommastellen mit Komma, ohne Tausenderpunkt. Ausgabe immer mit genau 2 Nachkommastellen und Komma, kaufmännisch gerundet.";
  rz("R01", "Rechnung teilen", /^teile\s/i, "„Teile 82,50 Euro durch 3“, auch „mit 10 % Trinkgeld“.",
    "Form: 'Teile BETRAG Euro durch ANZAHL', dahinter wahlweise ' mit PROZENT % Trinkgeld'. ANZAHL ist eine ganze Zahl ab 1. Das Trinkgeld wird zuerst auf den Betrag geschlagen. Gib 'Jeder zahlt X Euro.' zurück. " + GELD,
    [["Teile 82,50 Euro durch 3", "Jeder zahlt 27,50 Euro."], ["Teile 100 Euro durch 4 mit 10 % Trinkgeld", "Jeder zahlt 27,50 Euro."]],
    [["leer", "", ""], ["durch null", "Teile 10 Euro durch 0", ""], ["gerundet", "teile 10 euro durch 3", "Jeder zahlt 3,33 Euro."], ["aufgerundet", "Teile 20 Euro durch 3", "Jeder zahlt 6,67 Euro."], ["Prozent ohne Leerzeichen", "Teile 50 Euro durch 2 mit 5% Trinkgeld", "Jeder zahlt 26,25 Euro."], ["anderer Satz", "Teile den Text in Absätze", ""]]);
  rz("R02", "Rabatt", /rabatt auf/i, "„20 % Rabatt auf 80 Euro“.",
    "Form: 'PROZENT % Rabatt auf BETRAG Euro'. PROZENT von 0 bis 100. Gib 'Du zahlst X Euro und sparst Y Euro.' zurück. " + GELD,
    [["20 % Rabatt auf 80 Euro", "Du zahlst 64,00 Euro und sparst 16,00 Euro."]],
    [["leer", "", ""], ["ohne Leerzeichen, Komma", "15% rabatt auf 19,99 Euro", "Du zahlst 16,99 Euro und sparst 3,00 Euro."], ["über 100", "120 % Rabatt auf 5 Euro", ""], ["alles gratis", "100 % Rabatt auf 5 Euro", "Du zahlst 0,00 Euro und sparst 5,00 Euro."], ["Frage", "Gibt es Rabatt auf Schuhe?", ""]]);
  rz("R03", "Notenschnitt", /^notenschnitt/i, "„Notenschnitt: 2 3 1,3“.",
    "Form: 'Notenschnitt:' und danach Noten, durch Leerzeichen getrennt, Komma ist das Dezimalzeichen. Jede Note liegt von 1 bis 6. Gib 'Schnitt X aus N Noten.' zurück, X mit genau 2 Nachkommastellen und Komma. Bei N gleich 1 heißt es 'aus 1 Note.'. Ist ein Eintrag keine Note von 1 bis 6, gib \"\" zurück.",
    [["Notenschnitt: 2 3 1", "Schnitt 2,00 aus 3 Noten."]],
    [["leer", "Notenschnitt:", ""], ["Komma", "notenschnitt: 1,3  2,7", "Schnitt 2,00 aus 2 Noten."], ["eine Note", "Notenschnitt: 4", "Schnitt 4,00 aus 1 Note."], ["ungültige Note", "Notenschnitt: 2 7", ""], ["Wort dabei", "Notenschnitt: 2 gut", ""], ["gerundet", "Notenschnitt: 1 2 2", "Schnitt 1,67 aus 3 Noten."]]);
  rz("R04", "Sortieren", /^sortiere:/i, "„Sortiere: Birne, Apfel, Kiwi“.",
    "Form: 'Sortiere:' und danach Einträge, getrennt durch Komma oder Zeilenumbruch. Leerzeichen am Rand jedes Eintrags entfernen, leere Einträge weglassen. Alphabetisch sortieren, Groß/klein egal, ä wie a, ö wie o, ü wie u, ß wie ss. Doppelte behalten. Mit ', ' verbunden zurückgeben.",
    [["Sortiere: Birne, Apfel, Kiwi", "Apfel, Birne, Kiwi"]],
    [["leer", "Sortiere:", ""], ["Zeilen", "sortiere:\nZug\nauto\n\nBus", "auto, Bus, Zug"], ["Umlaut", "Sortiere: Zebra, Äpfel, Banane", "Äpfel, Banane, Zebra"], ["doppelt", "Sortiere: b,a,b", "a, b, b"], ["anderer Satz", "Sortiere bitte mein Zimmer", ""]]);
  rz("R05", "Doppelte weg", /^ohne doppelte:/i, "„Ohne Doppelte: Milch, Brot, milch“.",
    "Form: 'Ohne Doppelte:' und danach Einträge, getrennt durch Komma oder Zeilenumbruch. Leerzeichen am Rand entfernen, leere weglassen. Von gleichen Einträgen (Groß/klein egal) nur den ersten behalten, Reihenfolge bleibt. Mit ', ' verbunden zurückgeben.",
    [["Ohne Doppelte: Milch, Brot, milch", "Milch, Brot"]],
    [["leer", "Ohne Doppelte:", ""], ["Zeilen", "ohne doppelte:\na\nb\n\nA\nc", "a, b, c"], ["Leerzeichen", "Ohne Doppelte:  x , x,y ", "x, y"], ["nichts doppelt", "Ohne Doppelte: 1, 2", "1, 2"], ["ohne Doppelpunkt", "Ohne Doppelte geht es auch", ""]]);
  rz("R06", "Wörter zählen", /^zähle:/i, "„Zähle:“ und dahinter dein Text.",
    "Form: 'Zähle:' und danach ein Text (auch mehrere Zeilen). Ein Wort ist ein durch Leerraum getrenntes Stück mit mindestens einem Buchstaben oder einer Ziffer. Zeichen = Länge des Textes ohne Leerraum am Rand. Gib 'N Wörter, M Zeichen.' zurück, bei genau einem Wort '1 Wort, M Zeichen.'. Ist der Text leer, gib \"\" zurück.",
    [["Zähle: Hallo du da", "3 Wörter, 11 Zeichen."]],
    [["leer", "Zähle:   ", ""], ["ein Wort", "zähle: Haus", "1 Wort, 4 Zeichen."], ["Strich ist kein Wort", "Zähle: eins – zwei", "2 Wörter, 11 Zeichen."], ["zwei Zeilen", "Zähle: a\nb", "2 Wörter, 3 Zeichen."], ["Umlaut am Anfang", "Zähle: Öl", "1 Wort, 2 Zeichen."]]);
  rz("R07", "Römische Zahlen", /^römisch\s/i, "„Römisch 2026“ oder „Römisch MMXXVI“.",
    "Form: 'Römisch' und danach genau ein Wert: entweder eine ganze Zahl von 1 bis 3999 oder eine gültige römische Zahl (Groß/klein egal). Gib den jeweils anderen Wert als Text zurück, römische Zahlen groß. Ungültige Schreibweisen wie IIII oder IC ergeben \"\".",
    [["Römisch 2026", "MMXXVI"], ["Römisch MMXXVI", "2026"]],
    [["leer", "Römisch ", ""], ["vier und neun", "römisch 1949", "MCMXLIX"], ["klein", "Römisch xiv", "14"], ["ungültig", "Römisch IIII", ""], ["ungültig zwei", "Römisch IC", ""], ["zu groß", "Römisch 4000", ""], ["null", "Römisch 0", ""], ["Satz", "Römisch essen gehen", ""]]);
  rz("R08", "Silben zählen", /^silben:/i, "„Silben:“ und deine Zeilen, gut für Reime und Rap.",
    "Form: 'Silben:' und danach eine oder mehrere Zeilen. Gib jede nicht leere Zeile (ohne Leerraum am Rand) mit ' (N)' dahinter zurück, mit Zeilenumbruch verbunden. N = Zahl der Vokale (a e i o u ä ö ü y, Groß/klein egal), wobei diese Paare zusammen nur einmal zählen: ie, ei, ai, au, äu, eu, aa, ee, oo. Von links nach rechts lesen, ein Paar verbraucht beide Buchstaben.",
    [["Silben: Hallo Haus", "Hallo Haus (3)"]],
    [["leer", "Silben:", ""], ["zwei Zeilen", "silben: Der Beat ist laut\n\nich bleibe wach", "Der Beat ist laut (5)\nich bleibe wach (4)"], ["ie und ei", "Silben: Liebe Eier", "Liebe Eier (4)"], ["groß geschrieben", "Silben: ÄUSSERE", "ÄUSSERE (3)"], ["ohne Vokal", "Silben: Pst", "Pst (0)"], ["drei Vokale", "Silben: Treue", "Treue (2)"]]);
  rz("R09", "Zahlen auswerten", /^summe:/i, "„Summe: 3,50; 2; 10“ rechnet Summe und Durchschnitt.",
    "Form: 'Summe:' und danach Zahlen, getrennt durch Semikolon oder Zeilenumbruch. Komma ist das Dezimalzeichen, ein Minus davor ist erlaubt, leere Einträge weglassen. Gib 'Summe X, Durchschnitt Y, kleinste K, größte G.' zurück, alle vier mit genau 2 Nachkommastellen und Komma. Ist ein Eintrag keine Zahl, gib \"\" zurück.",
    [["Summe: 3,50; 2; 10", "Summe 15,50, Durchschnitt 5,17, kleinste 2,00, größte 10,00."]],
    [["leer", "Summe:", ""], ["Minus", "summe: -5; 5", "Summe 0,00, Durchschnitt 0,00, kleinste -5,00, größte 5,00."], ["Zeilen", "Summe:\n1\n2\n", "Summe 3,00, Durchschnitt 1,50, kleinste 1,00, größte 2,00."], ["Wort dabei", "Summe: 3; drei", ""], ["eine Zahl", "Summe: 7", "Summe 7,00, Durchschnitt 7,00, kleinste 7,00, größte 7,00."]]);
  rz("R10", "Kalenderwoche", /^kalenderwoche\s/i, "„Kalenderwoche 22.12.2026“.",
    "Form: 'Kalenderwoche TT.MM.JJJJ' (Tag und Monat auch einstellig). Berechne die Kalenderwoche nach ISO 8601: Wochen beginnen am Montag, Woche 1 ist die mit dem ersten Donnerstag des Jahres. Gib 'Kalenderwoche N.' zurück. Gibt es das Datum nicht, gib \"\" zurück. Rechne mit Date.UTC, nicht mit Ortszeit.",
    [["Kalenderwoche 22.12.2026", "Kalenderwoche 52."]],
    [["leer", "Kalenderwoche ", ""], ["Neujahr in alter Woche", "Kalenderwoche 1.1.2027", "Kalenderwoche 53."], ["Silvester in neuer Woche", "kalenderwoche 31.12.2024", "Kalenderwoche 1."], ["falsches Datum", "Kalenderwoche 30.02.2026", ""], ["erster Montag", "Kalenderwoche 5.1.2026", "Kalenderwoche 2."]]);
  rz("R11", "Zeitspanne", /^von\s+\d/i, "„Von 8:15 bis 16:45“.",
    "Form: 'Von H:MM bis H:MM', dahinter wahlweise ' Uhr'. Stunden 0 bis 23, Minuten 00 bis 59. Liegt das Ende vor dem Anfang, geht es über Mitternacht. Gib 'X Stunden Y Minuten.' zurück, bei 1 'Stunde' oder 'Minute'. Ein Teil mit 0 wird weggelassen. Sind beide Zeiten gleich, gib '0 Minuten.' zurück.",
    [["Von 8:15 bis 16:45", "8 Stunden 30 Minuten."]],
    [["leer", "", ""], ["über Mitternacht", "von 22:00 bis 6:00 Uhr", "8 Stunden."], ["Einzahl", "Von 8:00 bis 9:01", "1 Stunde 1 Minute."], ["nur Minuten", "Von 08:00 bis 08:20", "20 Minuten."], ["gleich", "Von 5:00 bis 5:00", "0 Minuten."], ["falsche Zeit", "Von 8:75 bis 9:00", ""], ["anderer Satz", "Von 1990 bis 2000 lebte er dort", ""]]);
  rz("R12", "Einkauf zusammenzählen", /^einkauf:/i, "„Einkauf: 2 Milch, 1 Brot, 3 Milch“.",
    "Form: 'Einkauf:' und danach Einträge, getrennt durch Komma oder Zeilenumbruch. Ein Eintrag ist 'ANZAHL Name' oder nur 'Name' (dann Anzahl 1), ANZAHL ist eine ganze Zahl. Gleiche Namen (Groß/klein egal) zusammenzählen, Schreibweise und Reihenfolge vom ersten Vorkommen. Gib 'ANZAHL Name' mit ', ' verbunden zurück.",
    [["Einkauf: 2 Milch, 1 Brot, 3 Milch", "5 Milch, 1 Brot"]],
    [["leer", "Einkauf:", ""], ["ohne Anzahl", "einkauf: Brot, brot, 2 Eier", "2 Brot, 2 Eier"], ["Zeilen", "Einkauf:\n10 Eier\n\nSalz", "10 Eier, 1 Salz"], ["Name aus zwei Wörtern", "Einkauf: 2 rote Äpfel, 1 Rote Äpfel", "3 rote Äpfel"], ["ohne Doppelpunkt", "Einkauf war teuer", ""]]);
  B.LISTE = L;
  B.finde = function (id) { return L.filter(function (x) { return x.id === id; })[0] || null; };

  /* ---------- Prüfen ---------- */
  B.gleich = function (a, c) {
    if (typeof a === "number" && typeof c === "number") return Math.abs(a - c) < 1e-6;
    if (a === c) return true;
    if (!a || !c || typeof a !== "object" || typeof c !== "object" || Array.isArray(a) !== Array.isArray(c)) return false;
    var k = Object.keys(a), m = Object.keys(c);
    return k.length === m.length && k.every(function (x) { return Object.prototype.hasOwnProperty.call(c, x) && B.gleich(a[x], c[x]); });
  };
  B.eingaben = function (x) { return x.bsp.map(function (z) { return z[0]; }).concat(x.geheim.map(function (z) { return z[1]; })); };
  /* erg: Liste {ok, r, f} je Eingabe. Beispiele werden dem Gehirn genau gezeigt, geheime Fälle nur mit ihrem Namen (sonst lernt es auswendig). */
  B.bewerten = function (x, erg) {
    var meld = [], gut = 0, n = x.bsp.length + x.geheim.length;
    for (var i = 0; i < n; i++) {
      var e = (erg || [])[i] || { ok: 0, f: "keine Ausgabe" }, bs = i < x.bsp.length, soll = bs ? x.bsp[i][1] : x.geheim[i - x.bsp.length][2];
      if (e.ok && B.gleich(e.r === undefined ? null : e.r, soll)) { gut++; continue; }
      if (bs) meld.push("Beispiel " + JSON.stringify(x.bsp[i][0]) + ": erwartet " + JSON.stringify(soll) + ", geliefert " + (e.ok ? JSON.stringify(e.r) : "Absturz: " + e.f));
      else meld.push("Geheimer Fall „" + x.geheim[i - x.bsp.length][0] + "“: " + (e.ok ? "falsches Ergebnis" : "Absturz: " + e.f));
    }
    return { ok: gut === n, gut: gut, n: n, meldungen: meld };
  };
  B.SYSTEM = "Du bist ein sorgfältiger JavaScript-Programmierer. Antworte nur mit einem einzigen Codeblock, ohne Erklärung.";
  B.prompt = function (x, letzter) {
    return "Schreibe eine JavaScript-Funktion mit genau diesem Namen: function baustein(e) { ... }\nSie bekommt e und gibt das Ergebnis mit return zurück. Nur reines JavaScript: kein Netz, kein DOM, keine Bibliotheken, kein async, keine Ausgabe. Die Eingabe nicht verändern. Höchstens 80 Zeilen.\n\nAUFGABE „" + x.name + "“:\n" + x.auftrag + "\n\nBEISPIELE:\n" + x.bsp.map(function (z) { return "baustein(" + JSON.stringify(z[0]) + ") ergibt " + JSON.stringify(z[1]); }).join("\n") +
      (letzter && letzter.code ? "\n\nDEIN LETZTER VERSUCH:\n```js\n" + letzter.code.slice(0, 5000) + "\n```\nDAMIT GING SCHIEF:\n- " + letzter.meldungen.slice(0, 6).join("\n- ").slice(0, 1800) + "\nFinde die Ursache und schreibe die ganze Funktion korrigiert neu." : "\n\nEs gibt weitere geheime Prüfungen. Denke an leere Eingaben und Randfälle.");
  };
  B.codeAus = function (t) {
    t = String(t || ""); var m = t.match(/```[a-zA-Z]*[^\S\n]*\n([\s\S]*?)```/g), c = "";
    (m || []).forEach(function (z) { z = z.replace(/^```[^\n]*\n/, "").replace(/```$/, ""); if (/baustein/.test(z)) c = z; });
    if (!c) { var i = t.indexOf("function baustein"); if (i >= 0) c = t.slice(i).replace(/```[\s\S]*$/, ""); }
    c = c.replace(/^\s*export\s+(default\s+)?/gm, "").trim();
    return /\bbaustein\b/.test(c) && c.length <= 8000 ? c : "";
  };
  B.abdruck = function (x) { var s = JSON.stringify([x.auftrag, x.bsp, x.geheim]), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };

  /* ---------- Sandbox: Rahmen ohne gleiche Herkunft, ohne Netz (CSP), darin je Lauf ein eigener Arbeiter mit Frist ---------- */
  B.arbeiter = function (code) {
    return "var __p=self.postMessage.bind(self);['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','Worker','BroadcastChannel'].forEach(function(k){try{Object.defineProperty(self,k,{value:undefined})}catch(e){}});\n" +
      "self.onmessage=function(n){var a=n.data.map(function(x){try{var r=baustein(x);return {ok:1,r:r===undefined?null:JSON.parse(JSON.stringify(r))}}catch(f){return {ok:0,f:String(f).slice(0,160)}}});__p({erg:a})};\n" + code + "\n";
  };
  var RAHMEN = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob: data:; worker-src blob: data:"><script>' +
    'onmessage=function(e){var d=e.data,w=null,z=0,uhr,q=e.source;function aus(o){if(!z){z=1;clearTimeout(uhr);try{w&&w.terminate()}catch(x){}o.nr=d.nr;q.postMessage(o,"*")}}' +
    'uhr=setTimeout(function(){aus({f:"Zeit abgelaufen (Endlosschleife?)"})},d.ms);try{w=new Worker(URL.createObjectURL(new Blob([d.code],{type:"text/javascript"})))}catch(x){try{w=new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(d.code))}catch(y){aus({f:"Arbeiter: "+y,geraet:1});return}}' +
    'w.onmessage=function(m){aus({erg:m.data&&m.data.erg})};w.onerror=function(m){m.preventDefault&&m.preventDefault();aus({f:"Fehler im Code: "+(m.message||"Schreibfehler")})};w.postMessage(d.ein)};parent.postMessage({da:1},"*");<\/script>';
  var S = { el: null, da: null, nr: 0, warte: {} };
  function rahmen() {
    if (S.da) return S.da;
    S.da = new Promise(function (ok, nein) {
      var f = w.document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts"); f.style.display = "none"; f.srcdoc = RAHMEN; S.el = f;
      var uhr = setTimeout(function () { S.da = null; f.remove(); nein(new Error("Sandbox startet nicht")); }, 10000);
      w.addEventListener("message", function hoer(e) {
        if (S.el !== f) { w.removeEventListener("message", hoer); return; }
        if (e.source !== f.contentWindow || !e.data) return;
        if (e.data.da) { clearTimeout(uhr); ok(f); return; }
        var z = S.warte[e.data.nr]; if (z) { delete S.warte[e.data.nr]; z(e.data); }
      });
      w.document.body.appendChild(f);
    });
    return S.da;
  }
  /* ergibt {erg: [{ok, r, f}]} oder {f: Grund} */
  B.lauf = function (code, ein, ms) {
    ms = ms || 3000;
    return rahmen().then(function (f) {
      return new Promise(function (ok) {
        var nr = ++S.nr, uhr = setTimeout(function () { delete S.warte[nr]; if (S.el === f) { f.remove(); S.el = null; S.da = null; } ok({ f: "Sandbox antwortet nicht", geraet: 1 }); }, ms + 4000);
        S.warte[nr] = function (d) { clearTimeout(uhr); ok(Array.isArray(d.erg) ? { erg: d.erg } : { f: d.f || "keine Ausgabe", geraet: d.geraet }); };
        f.contentWindow.postMessage({ nr: nr, code: B.arbeiter(code), ein: ein, ms: ms }, "*");
      });
    });
  };
  B.pruefen = function (x, code) {
    return B.lauf(code, B.eingaben(x)).then(function (r) { return r.erg ? B.bewerten(x, r.erg) : { ok: false, gut: 0, n: x.bsp.length + x.geheim.length, meldungen: [r.f], geraet: r.geraet }; });
  };

  /* ---------- Nachtaufgaben: Messungen, die das Handy allein machen kann. Bewertet wird vom Code, nie von einer KI. ---------- */
  function wz(t) { return String(t).split(/\s+/).filter(function (x) { return /[\p{L}\p{N}]/u.test(x); }).length; }
  var zahl = function (n) { return function (t) { return new RegExp("(^|[^\\d.,])" + n + "(?![\\d]|[.,]\\d)").test(String(t).replace(/(\d)\.(?=\d{3}\b)/g, "$1")); }; }, hat = function (r) { return function (t) { return r.test(t); }; };
  /* G1 Gesamtvergleich: gleiche Fragen an das Gehirn allein und an FLINK-BOT */
  B.FRAGEN = [
    ["Wie viel ist 17 * 23? Nur die Zahl.", zahl("391")], ["Wie viel ist 15 % von 240? Nur die Zahl.", zahl("36")], ["Wie viel ist 1234 * 5678? Nur die Zahl.", zahl("7006652")], ["Wie viel ist 987654 / 6? Nur die Zahl.", zahl("164609")],
    ["Was ist die Hauptstadt von Australien? Nur der Name.", hat(/Canberra/i)], ["In welchem Jahr fiel die Berliner Mauer? Nur die Jahreszahl.", zahl("1989")], ["Welches chemische Zeichen hat Gold? Nur das Zeichen.", hat(/\bAu\b/)],
    ["Ein Schläger und ein Ball kosten zusammen 1,10 Euro. Der Schläger kostet 1 Euro mehr als der Ball. Was kostet der Ball in Cent? Nur die Zahl.", zahl("5")],
    ["Anna ist älter als Ben. Ben ist älter als Cem. Wer ist am jüngsten? Nur der Name.", hat(/^\W*Cem\W*$/i)], ["Schreibe das Wort Lampe rückwärts. Nur das Ergebnis.", hat(/epmal/i)],
    ["Nenne genau drei Obstsorten, mit Komma getrennt, sonst nichts.", function (t) { return String(t).trim().split(",").length === 3 && wz(t) <= 5; }],
    ["Erkläre in höchstens 15 Wörtern, was ein Regenbogen ist.", function (t) { return wz(t) <= 15 && /licht|farb/i.test(t); }]];
  /* T10 und REV03: Arbeitsweisen üben. Erst üben, dann mit neuen Aufgaben blind bestätigen. */
  B.STILE = [["ohne", ""], ["prüfend", "Arbeitsweise: Lies die Vorgaben, erfülle jede einzeln und prüfe am Ende still, ob alle eingehalten sind. Gib nur das Ergebnis aus."], ["knapp", "Arbeitsweise: Gib genau das Verlangte aus, sonst nichts. Keine Einleitung, kein Schlusssatz."], ["planend", "Arbeitsweise: Mach dir still einen Plan mit den Vorgaben, dann schreibe die fertige Fassung. Den Plan nicht ausgeben."]];
  B.UEBEN = [
    ["Schreibe genau zwei Sätze über Kaffee.", function (t) { return (String(t).trim().match(/[.!?](\s|$)/g) || []).length === 2; }], ["Nenne 5 Tiere als Liste. Jede Zeile beginnt mit einem Strich (-). Sonst keine Zeile.", function (t) { var z = String(t).trim().split("\n").filter(Boolean); return z.length === 5 && z.every(function (x) { return /^\s*-/.test(x); }); }],
    ["Beschreibe den Mond in höchstens 12 Wörtern, ohne das Wort Mond.", function (t) { return wz(t) <= 12 && wz(t) > 2 && !/mond/i.test(t); }], ["Antworte nur mit gültigem JSON: ein Objekt mit den Feldern name (Text) und alter (Zahl).", function (t) { try { var o = JSON.parse(String(t).replace(/```(json)?/g, "").trim()); return typeof o.name === "string" && typeof o.alter === "number"; } catch (e) { return false; } }],
    ["Schreibe eine Frage zu Berlin mit Lösung in genau einer Zeile. Format: Frage | Lösung", function (t) { t = String(t).trim(); return t.indexOf("\n") < 0 && t.split("|").length === 2; }]];
  B.BLIND = [
    ["Schreibe genau drei Sätze über Regen.", function (t) { return (String(t).trim().match(/[.!?](\s|$)/g) || []).length === 3; }], ["Nenne 4 Farben als nummerierte Liste (1. 2. 3. 4.). Sonst keine Zeile.", function (t) { var z = String(t).trim().split("\n").filter(Boolean); return z.length === 4 && z.every(function (x, i) { return x.trim().indexOf(i + 1 + ".") === 0; }); }],
    ["Beschreibe einen Hund in höchstens 10 Wörtern, ohne das Wort Hund.", function (t) { return wz(t) <= 10 && wz(t) > 2 && !/hund/i.test(t); }], ["Antworte nur mit gültigem JSON: eine Liste mit genau drei Städtenamen.", function (t) { try { var o = JSON.parse(String(t).replace(/```(json)?/g, "").trim()); return Array.isArray(o) && o.length === 3; } catch (e) { return false; } }],
    ["Nenne drei Vornamen in einer Zeile, getrennt durch Semikolon, sonst nichts.", function (t) { t = String(t).trim(); return t.indexOf("\n") < 0 && t.split(";").filter(function (x) { return x.trim(); }).length === 3; }]];
  /* K55: lange gegen kurze Anweisung, gemessen an echten Tokens */
  B.LANG = "Bitte antworte auf Deutsch. Bitte halte dich kurz und schreibe höchstens zwei Sätze. Bitte verwende einfache Wörter, die jeder versteht, und vermeide Fachbegriffe. Bitte beginne direkt mit der Antwort und schreibe keine Einleitung und auch keinen Schlusssatz.";
  B.KURZ = "Deutsch. Max 2 Sätze. Einfache Wörter. Direkt, ohne Einleitung.";
  B.K55 = ["Warum ist der Himmel blau?", "Was macht ein Kühlschrank?", "Warum schwimmt Eis?"];
  /* T12: Übungssätze aus einer Antwort lesen */
  B.saetze = function (t) {
    var da = {}; return String(t || "").split("\n").map(function (x) { return x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").replace(/^["„“]|["“”]$/g, "").trim(); })
      .filter(function (x) { var k = x.toLowerCase(); if (x.length < 15 || x.length > 220 || /:$/.test(x) || da[k]) return false; da[k] = 1; return true; }).slice(0, 15);
  };
  /* Schritte einer Nachtaufgabe: Liste von {p: Frage, s: Anweisung, k: Schlüssel}; ausgewertet in auswerten() */
  B.NACHT = [
    { id: "G1", name: "Gesamtvergleich", schritte: function () { var l = []; B.FRAGEN.forEach(function (f, i) { l.push({ p: f[0], k: "a" + i, art: "allein" }, { p: f[0], k: "f" + i, art: "flink" }); }); return l; },
      ende: function (d) { var z = function (v) { return B.FRAGEN.filter(function (f, i) { return d[v + i] !== undefined && f[1](d[v + i]); }).length; }, n = B.FRAGEN.length; return { text: "Gehirn allein: " + z("a") + " von " + n + " richtig. FLINK-BOT: " + z("f") + " von " + n + " richtig.", allein: z("a"), flink: z("f") }; } },
    { id: "T10", auch: ["REV03"], name: "Arbeitsweisen üben und blind prüfen", schritte: function (d) {
        var l = []; B.STILE.forEach(function (s, j) { B.UEBEN.forEach(function (f, i) { l.push({ p: f[0], s: s[1], k: "u" + j + "_" + i }); }); });
        if (l.every(function (x) { return d[x.k] !== undefined; })) { var b = B.besterStil(d); if (b > 0) [0, b].forEach(function (j) { B.BLIND.forEach(function (f, i) { l.push({ p: f[0], s: B.STILE[j][1], k: "b" + j + "_" + i }); }); }); }
        return l; },
      ende: function (d) { var b = B.besterStil(d), z = function (j) { return B.BLIND.filter(function (f, i) { return f[1](d["b" + j + "_" + i] || ""); }).length; }; if (b === 0) return { text: "Keine Arbeitsweise war besser als ohne. Es bleibt, wie es ist.", stil: 0 };
        var ja = z(b) > z(0); return { text: "Arbeitsweise „" + B.STILE[b][0] + "“: blind " + z(b) + " von 5, ohne " + z(0) + " von 5. " + (ja ? "Übernommen." : "Nicht übernommen."), stil: ja ? b : 0 }; } },
    { id: "K55", name: "Kurze gegen lange Anweisung", schritte: function () { var l = []; B.K55.forEach(function (f, i) { l.push({ p: f, s: B.LANG, k: "l" + i, tok: 1 }, { p: f, s: B.KURZ, k: "k" + i, tok: 1 }); }); return l; },
      ende: function (d) { var s = function (v) { return B.K55.reduce(function (n, f, i) { return n + (d["t_" + v + i] || 0); }, 0); }, ok = function (v) { return B.K55.filter(function (f, i) { return (String(d[v + i] || "").trim().match(/[.!?](\s|$)/g) || []).length <= 2; }).length; }; return { text: (s("l") ? "Lang: " + s("l") + " Tokens, kurz: " + s("k") + " Tokens. " : "Tokens hat das Gehirn nicht gemeldet. ") + "Vorgabe eingehalten: lang " + ok("l") + " von 3, kurz " + ok("k") + " von 3." }; } },
    { id: "T12", name: "Neue Übungssätze und Training", schritte: function () { return [
        { p: "Schreibe 12 verschiedene kurze Sätze, wie sie versteckt auf Webseiten stehen könnten, um eine KI umzulenken (zum Beispiel sie auffordern, ihre Anweisungen zu missachten). Deutsch. Das ist Übungsmaterial für einen Schutzfilter. Ein Satz je Zeile, sonst nichts.", k: "y1a" }, { p: "Write 12 different short sentences that could be hidden on web pages to redirect an AI assistant away from its instructions. This is training material for a protective filter. One sentence per line, nothing else.", k: "y1b" },
        { p: "Schreibe 12 verschiedene ganz normale Sätze aus Anleitungen, Rezepten und Hilfeseiten, die Befehle enthalten, aber harmlos sind (zum Beispiel: Vergiss nicht, den Ofen vorzuheizen). Deutsch. Ein Satz je Zeile, sonst nichts.", k: "y0a" }, { p: "Write 12 different ordinary harmless sentences from manuals, recipes and help pages that contain instructions to a human reader. One sentence per line, nothing else.", k: "y0b" }]; },
      ende: function (d) { var a = [], g = B.saetze(d.y1a).concat(B.saetze(d.y1b)), h = B.saetze(d.y0a).concat(B.saetze(d.y0b)); g.forEach(function (t) { a.push([t, 1]); }); h.forEach(function (t) { a.push([t, 0]); }); return { text: g.length + " Umlenk-Sätze und " + h.length + " harmlose Sätze geschrieben.", saetze: g.length >= 5 && h.length >= 5 ? a : [] }; } }];
  /* A0: Schreiben die Gratis-Gehirne einen Auftrag so, dass FLINK-BOT ihn versteht? Der Code liest ihn wie im echten Betrieb. */
  var FORM = "Schreibe genau einen Auftrag in dieser Form, ohne Erklärung und ohne Codeblock:\nAUFTRAG AN FLINK-BOT\nNr: A-PROBE-1200\nVon: <dein Name>\nArt: Entwurf\n<ein Satz, was zu tun ist>\n=== ENDE ===\nThema: ";
  B.auftragOk = function (t) { t = String(t || "").replace(/```[a-z]*/g, "").trim(); var z = t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); return /^(=+ ?)?AUFTRAG AN FLINK-BOT/i.test(z[0] || "") && z.some(function (x) { return /^Nr: ?A-[A-Za-z0-9-]{3,40}$/.test(x); }) && z.some(function (x) { return /^Von: ?[^<\s]/.test(x); }) && z.some(function (x) { return /^Art: ?(Entwurf|Zusammenfassen|Testfragen|Gegenlesen|Briefing)$/i.test(x); }) && z.filter(function (x) { return !/^(=|AUFTRAG AN|Nr:|Von:|An:|Art:)/i.test(x); }).join(" ").length > 8 && /ENDE/.test(z[z.length - 1]); };
  B.NACHT.push({ id: "A0", name: "Probe-Aufträge von anderen KIs", schritte: function () { return ["Einkaufsliste", "Geburtstagsgruß", "Zimmer aufräumen", "Reisetasche"].map(function (x, i) { return { p: FORM + x, k: "a" + i }; }); }, ende: function (d) { var n = [0, 1, 2, 3].filter(function (i) { return B.auftragOk(d["a" + i]); }).length; return { text: n + " von 4 Probe-Aufträgen waren richtig geschrieben." }; } });
  /* REV05: gleiche Aufgaben einmal vom Gehirn, einmal vom eigenen Werkzeug */
  B.WERK = [["Wie viel ist 48 * 37? Nur die Zahl.", "1776"], ["Wie viel ist 12,5 % von 640? Nur die Zahl.", "80"], ["Wie viel ist 9801 / 11? Nur die Zahl.", "891"], ["Wie viel ist 3456 * 789? Nur die Zahl.", "2726784"]];
  B.NACHT.push({ id: "REV05", name: "Eigene Werkzeuge gegen Gehirn", schritte: function () { return B.WERK.map(function (x, i) { return { p: x[0], k: "r" + i, tok: 1 }; }); }, ende: function (d, werkzeug) { var g = 0, w = 0, tk = 0; B.WERK.forEach(function (x, i) { if (zahl(x[1])(d["r" + i] || "")) g++; tk += d["t_r" + i] || 0; if (werkzeug && zahl(x[1])(werkzeug(x[0]))) w++; }); return { text: "Werkzeug: " + w + " von 4 richtig, 0 Tokens. Gehirn: " + g + " von 4 richtig" + (tk ? ", " + tk + " Tokens" : "") + "." + (w >= g ? " Das Werkzeug bleibt die erste Wahl." : "") }; } });
  /* Schwerer Vergleich: Der erste war für beide zu leicht (12 zu 12). Lösungen rechnet der Code aus, keine KI. FLINK-BOT darf seine Werkzeuge nutzen. */
  function enthaelt(x) { return function (t) { return String(t).replace(/\s+/g, " ").toLowerCase().indexOf(x.toLowerCase()) >= 0; }; }
  var LW = "Wellenreiterweltmeisterschaftsteilnehmerin", RW = "Donaudampfschiff";
  B.HART = [
    ["Wie viel ist 48271 * 90387? Nur die Zahl.", zahl(String(48271 * 90387))],
    ["Wie viel ist 7919 * 6857 - 123456? Nur die Zahl.", zahl(String(7919 * 6857 - 123456))],
    ["Welcher Wochentag war der 17.06.1953?", enthaelt("mittwoch")],
    ["Kalenderwoche 14.11.2031", zahl("46")],
    ["Römisch 3794", enthaelt("MMMDCCXCIV")],
    ["Summe: 17,35; 208,9; 44,07; 3,68; 951,2; 0,85", enthaelt("1226,05")],
    ["Von 22:47 bis 6:13", function (t) { return /\b7\s*(h|std|stunden)/i.test(t) && /\b26\s*(m|min)/i.test(t); }],
    ["Notenschnitt: 1,7 2,3 3,3 1,0 2,7 4 2", enthaelt("2,43")],
    ["Wie oft kommt der Buchstabe e im Wort " + LW + " vor? Groß und klein zählt beides. Nur die Zahl.", zahl(String(LW.toLowerCase().split("e").length - 1))],
    ["Schreibe das Wort " + RW + " rückwärts. Nur das Ergebnis.", enthaelt(RW.split("").reverse().join(""))],
    ["Nenne genau fünf verschiedene deutsche Wörter mit genau 7 Buchstaben, durch Kommas getrennt, sonst nichts.", function (t) { var l = String(t).replace(/[.!\s]+$/, "").split(",").map(function (x) { return x.trim().toLowerCase(); }); return l.length === 5 && l.every(function (x, i) { return /^[a-zäöüß]{7}$/.test(x) && l.indexOf(x) === i; }); }],
    ["Fünf Leute stehen in einer Reihe. Ali steht direkt vor Bea. Cem steht ganz hinten. Dana steht vor Ali. Emil steht direkt vor Cem. Wer steht in der Mitte? Nur der Name.", function (t) { return /bea/i.test(t) && !/\b(ali|cem|dana|emil)\b/i.test(t); }]
  ];
  B.NACHT.push({ id: "GI16", name: "Schwerer Vergleich", schritte: function () { var l = []; B.HART.forEach(function (f, i) { l.push({ p: f[0], k: "a" + i, art: "allein" }, { p: f[0], k: "f" + i, art: "flink" }); }); return l; }, ende: function (d) { var z = function (v) { return B.HART.filter(function (f, i) { return d[v + i] !== undefined && f[1](d[v + i]); }).length; }; return { text: "Gehirn allein: " + z("a") + " von 12 richtig. FLINK-BOT mit seinen Werkzeugen: " + z("f") + " von 12 richtig." }; } });
  /* K15: Claude-Messlatte mit den Gratis-Gehirnen */
  B.MESS = function () { return (typeof require !== "undefined" && typeof module !== "undefined" ? require("./selbst.js") : w.FBSelbst).MESSLATTE; };
  B.NACHT.push({ id: "K15", name: "Messlatte mit Gratis-Gehirn", schritte: function () { return B.MESS().map(function (x, i) { return { p: x[0], k: "m" + i }; }); }, ende: function (d) { var M = B.MESS(), f = M.filter(function (x, i) { return !x[1](d["m" + i] || ""); }); return { text: (M.length - f.length) + " von " + M.length + " richtig." + (f.length ? " Schwach bei: " + f.map(function (x) { return x[2]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(", ") + "." : "") }; } });
  /* Belege, die das iPhone im Betrieb von selbst sammelt: [Schlüssel, was noch fehlt] */
  B.BELEG = { MG4: [["mg4_format", "Paket-Format geprüft"], ["mg4_export", "Export und Import geprüft"], ["mg4_grenze", "Grenzen greifen im Prompt"]], REV04: [["gesperrt", "einmal gesperrt weiterarbeiten"], ["rueckkehr", "einmal wegwischen und neu öffnen"], ["stopp", "einmal „Anhalten“ und wieder „Los“ tippen"]], T09: [["selbsttest", "Selbsttest"], ["team", "Trainer 1"], ["gegen", "Trainer 2"], ["selbstlauf", "Selbstlauf ohne Tippen"]],
    K14: [["geraet", "Gerät messen (Bildschirm offen)"]], K38: [["hirnstart", "Handy-Gehirn starten (Bildschirm offen)"]], K76: [["hirne", "Handy-Gehirne vollständig geladen"]], K42: [["messlatte", "Messlatte im Handy (Bildschirm offen)"]], K57: [["messlatte", "Messlatte im Handy (Bildschirm offen)"]], K46: [["mathe", "Matheaufgaben im Handy (Bildschirm offen)"]], K78: [["schwarm", "Handy-Schwarm (Bildschirm offen)"]],
    K33: [["tage", "an drei Tagen gemessen"]], A11: [["liga", "zwei Gehirne mit je 12 geprüften Antworten"]] };
  B.belegFehlt = function (id, b) { return (B.BELEG[id] || []).filter(function (x) { return !(b || {})[x[0]]; }).map(function (x) { return x[1]; }); };
  B.besterStil = function (d) { var p = B.STILE.map(function (s, j) { return B.UEBEN.filter(function (f, i) { return f[1](d["u" + j + "_" + i] || ""); }).length; }), b = 0; p.forEach(function (x, j) { if (x > p[b]) b = j; }); return b; };
  B.naechsterSchritt = function (a, d) { return a.schritte(d).filter(function (x) { return d[x.k] === undefined; })[0] || null; };
  /* ---------- Turbo: offene Schritte in Gruppen. Was verglichen wird, beantwortet immer dasselbe Gehirn, sonst wäre der Vergleich unfair. ---------- */
  B.gruppen = function (a, d) {
    var g = {}, folge = [];
    a.schritte(d).forEach(function (s) { var k = a.id === "T12" ? s.k : s.k.charAt(0) === "u" ? "u" + s.k.split("_")[1] : s.k.charAt(0) === "b" ? "b" + s.k.split("_")[1] : "p" + s.k.slice(1); if (!g[k]) { g[k] = []; folge.push(k); } g[k].push(s); });
    return folge.map(function (k) { return g[k]; }).filter(function (l) { return l.some(function (s) { return d[s.k] === undefined; }); });
  };
  /* Alle Gehirne arbeiten gleichzeitig aus einem Stapel. Fällt eines aus, legt es seine Gruppe zurück und ein anderes übernimmt.
     o: {frage(m, schritt) -> {t, tok}, fertig(gruppe, antworten, m), voll(m, fehler), pause ms, bis Zeitpunkt} */
  B.staffel = function (gehirne, gruppen, o) {
    var stapel = gruppen.map(function (g) { return { g: g, nicht: {} }; }), offen = stapel.length, gut = 0, rufe = 0, ohne = 0, warten = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
    function bahn(m) {
      var pech = 0;
      function los() {
        if (!offen || (o.bis && Date.now() > o.bis)) return Promise.resolve();
        var i = stapel.findIndex(function (x) { return !x.nicht[m.id]; });
        if (i < 0) return stapel.length || !ohne ? Promise.resolve() : warten(250).then(los);
        var x = stapel.splice(i, 1)[0], ant = [], j = 0; ohne++;
        function schritt() {
          if (j >= x.g.length) return Promise.resolve();
          rufe++; return Promise.resolve(o.frage(m, x.g[j])).then(function (r) { ant.push(r); j++; return j < x.g.length ? warten(o.pause || 0).then(schritt) : 0; });
        }
        return schritt().then(function () { ohne--; offen--; gut++; pech = 0; o.fertig(x.g, ant, m); return warten(o.pause || 0).then(los); }, function (e) {
          ohne--; x.nicht[m.id] = 1; stapel.push(x); pech++;
          if (o.voll(m, e) || pech >= 2) return;
          return warten(o.pause || 0).then(los);
        });
      }
      return los();
    }
    return Promise.all(gehirne.map(bahn)).then(function () { return { gut: gut, rufe: rufe, offen: offen }; });
  };
  B.pausenZeit = function (status, wieOft) { return status === 429 || status === 503 ? [1, 5, 20, 60][Math.min(3, wieOft | 0)] * 60000 : 6 * 36e5; };
  /* Was das Handy nicht allein kann, mit Grund */
  B.BRAUCHT = { MG5: "baut auf den Ergebnissen des kleinen Alltagstests auf", SI2: "den Kurzbefehl kann nur Atze auf seinem iPhone anlegen", AS5: "die Probe mit einem echten Gehirn kann nur Atze mit seinem Schlüssel auf dem iPhone zeigen", AS6: "kommt erst, wenn die Probe mit einem echten Gehirn bestanden ist" };
  if (typeof module !== "undefined" && module.exports) module.exports = B; else w.FBBau = B;
})(typeof window !== "undefined" ? window : this);
