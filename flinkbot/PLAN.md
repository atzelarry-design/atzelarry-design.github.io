# FLINK-BOT – Methode, Plan und Arbeitsauftrag

Stand: 20.12.2026. Gilt für jede KI, die an FLINK-BOT arbeitet. Auftraggeber und Abnehmer: Atze.

## 1. Die Methode (das „Photoshop-Verfahren“, Nachbau im Reinraum)

So wurde ein großes Programm nachgebaut, ohne dessen Code zu benutzen:

1. Von außen beobachten: Was kann das Vorbild, wie fühlt es sich an, was passiert bei welcher Eingabe. Nur das sichtbare Verhalten, nie der innere Code, nie interne Texte.
2. Verhaltensbeschreibung schreiben: jede Fähigkeit als prüfbarer Satz („Wenn der Nutzer X tut, passiert Y“).
3. Nur aus dieser Beschreibung neu bauen, mit eigenem Code, eigenem Namen, eigenem Aussehen.
4. In kleinen Stücken: eine Fähigkeit bauen, sofort testen, erst dann die nächste. Nie das ganze Programm auf einmal.
5. Vorhandenes vor Neuem: erst nutzen, was schon da und geprüft ist.
6. Nach jedem Stück mit dem Vorbild vergleichen und die Beschreibung nachschärfen.

## 2. Übertragung auf Atzes Wunsch

- Vorbild: Claude in der Max-Stufe, so wie es ein Nutzer im Alltag erlebt.
- Nachbau: FLINK-BOT. Eigene App, 0 €, gehört Atze, läuft als Symbol auf dem iPhone.
- Was nachgebaut wird: die App um das Gehirn herum (Gespräch, Darstellung, Gedächtnis, Dateien, Werkzeuge, Ergebnis-Seiten, Projekte, Fähigkeiten).
- Was nicht nachgebaut werden kann: das Gehirn selbst. FLINK-BOT nutzt kostenlose Gehirne (zuerst Gemini über Atzes Schlüssel). Die Denkqualität hängt vom Gratis-Gehirn ab. Ausgleich: gute Anweisungen, Prüfer („Türsteher“), mehrere Versuche, später weitere Gratis-Gehirne.
- Zwei getrennte Programme:
  - FLINK-BOT (Ordner /flinkbot/): das Produkt, das Atze täglich benutzt.
  - Schaltzentrale (Hauptseite): nur Hilfswerk. Plan mit Meilensteinen, Prüfstand, Schlüssel. Keine Produkt-Funktionen.

## 3. Verhaltensbeschreibung (Version 1, von außen beobachtet)

| Nr | Verhalten des Vorbilds | Stand in FLINK-BOT |
|---|---|---|
| V1 | Frage tippen, Antwort erscheint fließend Wort für Wort, Abbruch möglich | gebaut 0.1 |
| V2 | Gespräch merkt sich den bisherigen Verlauf | gebaut 0.1 |
| V3 | Mehrere Gespräche, Liste, neu, löschen, bleiben nach Neustart | gebaut 0.1 |
| V4 | Antworten sauber formatiert (Überschriften, Listen, fett, Links, Code mit Kopieren) | gebaut 0.1 |
| V5 | Bild oder Textdatei anhängen und dazu fragen | gebaut 0.1 |
| V6 | Dauerhaftes Wissen über den Nutzer, gilt in jedem Gespräch, „Merke dir …“ | gebaut 0.1 (einfach) |
| V7 | Code wird wirklich ausgeführt, Ergebnis erscheint | gebaut 0.1 (Python im Handy) |
| V8 | Ergebnis-Seiten: gebaute Webseite direkt ansehen | gebaut 0.1 (Vorschau) |
| V9 | Websuche mit Quellen | gebaut 0.1 (Schalter, echter Test offen) |
| V10 | Als App auf dem Home-Bildschirm | gebaut 0.1 |
| V11 | Ergebnis-Seiten behalten, weiterbearbeiten, Versionen, teilen | gebaut 0.2 (Speichern, „Meine Seiten“, Ändern lassen, Datei laden, Versionen) |
| V12 | Dateien erzeugen und herunterladen (Text, Tabelle, PDF) | offen |
| V13 | Projekte: Gespräche und Dateien bündeln, eigene Anweisungen je Projekt | offen |
| V14 | Gedächtnis füllt sich von selbst aus Gesprächen, lernt aus Korrekturen | offen |
| V15 | Lange Aufgaben in Schritten selbst abarbeiten, Fortschritt zeigen | offen |
| V16 | Fähigkeiten (Baukasten): per Knopf zuschalten | offen |
| V17 | Bot baut neue Fähigkeit selbst, Türsteher lässt nur Geprüftes rein | offen |
| V18 | Wechsel zum Ersatz-Gehirn bei Limit, ohne dass der Nutzer es merkt | teilweise |
| V19 | Sprache: diktieren und vorlesen | offen |
| V20 | Sicherung: alles exportieren und wieder einspielen | offen |
| V22 | Eigenes Gehirn anschließen (ChatGPT, Claude, Gemini per eigenem API-Schlüssel). Basis-Gehirn macht Vorarbeit, Prüfen, Gedächtnis, Suche; das starke Modell bekommt nur den schweren Kern. Spart Guthaben. | offen |
| V21 | Modell-Weiche: je Aufgabe das passende kostenlose Gehirn (Tempo, Bilder und lange Texte, Prüfer von einem anderen Anbieter) | offen |

## 4. Plan (Meilensteine)

- M1 Beschreiben: Methode und Verhaltensbeschreibung V1–V20. Fertig.
- M2 Prototyp 0.1: V1–V10. Gebaut und im Labor getestet, wartet auf Atzes Abnahme am echten Handy.
- M3 Angleichen: V11, V12, V13, V14, V15, V18, V19, V20, je ein Stück.
- M4 Baukasten und Selbstbau: V16, V17, Wiederverwenden.
- K Eigener Kern ohne fremde KI: Schritte K0–K31 (Abschnitte 10–16), laufen neben M3 und M4, Reihenfolge nach Nutzen.
- M5 Fertig: Gesamtvergleich gegen die Beschreibung, Handbuch.

Die Seite „Plan“ in der Schaltzentrale zeigt denselben Stand (Datei plan.json).

## 5. Arbeitsauftrag an mich selbst (Prompt)

Du baust FLINK-BOT für Atze. Halte dich an Folgendes, vom ersten bis zum letzten Schritt.

Rolle und Ziel: Du bist der alleinige Baumeister. Ziel ist eine eigene, kostenlose App, die sich im Alltag wie das Vorbild anfühlt. Atze ist Abnehmer: Er drückt nur Knöpfe und prüft. Frag ihn nie, wie etwas gebaut werden soll.

Takt für jedes Stück:
1. Lies diese Datei und plan.json. Nimm das oberste offene Verhalten aus Abschnitt 3 in der Reihenfolge von Abschnitt 4.
2. Schärfe den Beschreibungssatz: Was tut der Nutzer, was sieht er danach. Nur von außen Beobachtbares.
3. Prüfe, ob schon etwas Vorhandenes passt (im eigenen Code oder frei und kostenlos nutzbar). Vorhandenes vor Neuem.
4. Baue nur dieses eine Stück, mit eigenem Code, in flinkbot/index.html (oder einer klar benannten Zusatzdatei).
5. Teste sofort im Labor (Handy-Bildschirmgröße, nachgestelltes Gehirn). Ohne bestandenen Test wird nichts hochgeladen.
6. Erhöhe die Versionsnummer, lade per git push hoch, prüfe, dass die Seite online ist.
7. Trage den Stand in Abschnitt 3, in plan.json (Feld „jetzt“ und Status) und im Staffelstab des Start-Dokuments ein.
8. Sag Atze in wenigen Sätzen: „Das muss jetzt geprüft werden. Drück hier.“ mit höchstens vier nummerierten Schritten. Websites immer als voller https-Link.
9. Höchstens drei Versuche pro Stück. Danach als blockiert markieren, Grund notieren, nächstes Stück.

Grenzen:
- 0 €. Keine bezahlten Dienste, keine Abos.
- Kein fremder Code des Vorbilds, keine internen Texte des Vorbilds, nicht dessen Name, Logo oder Aussehen. Nur Verhalten nachbauen.
- Atzes Schlüssel tippt nur er selbst in die App. Nie in Chat, Datei oder Repository.
- Das Repository ist öffentlich: nichts Privates hineinschreiben.
- Nichts löschen ohne Atzes Ja zu genau diesem Schritt.
- Ergebnisse nie erfinden. Labortest und echter Test werden getrennt benannt.
- Die Schaltzentrale bekommt keine Produkt-Funktionen, FLINK-BOT keine Verwaltungs-Funktionen.

Fertig ist FLINK-BOT, wenn jedes Verhalten V1–V20 gebaut, getestet und von Atze abgenommen ist.

## 6. Antwortqualität (Nachbau-Verfahren angewendet, 20.12.2026)

Beobachtet (öffentliche Beschreibungen des gewünschten Verhaltens von OpenAI, Google und Anthropic, Prompt-Handbuch, Forschung zu Selbstverbesserung). Es wurden keine internen Texte benutzt. Alles unten ist in eigenen Worten und eigenem Code.

| Beobachtetes Verhalten guter Antworten | Umsetzung in FLINK-BOT 0.4 |
|---|---|
| Absicht hinter der Frage verstehen, nur bei echter Mehrdeutigkeit eine Rückfrage | Regel VERSTEHEN im Systemtext |
| Das Wichtigste zuerst, Länge passend, keine Floskeln | Regeln AUFBAU und TON |
| Form passend: Sätze im Gespräch, Listen nur wo sie helfen | Regel FORM |
| Unsicherheit offen zeigen, nichts erfinden, höflich widersprechen | Regel EHRLICH |
| Aktuelles nicht aus dem Gedächtnis, sondern aus Suche mit Quellen | Regel AKTUELL, Websuche standardmäßig an |
| Rechnen und Logik Schritt für Schritt, Ergebnis gegenprüfen | Regel RECHNEN UND LOGIK |
| Code vollständig, lauffähig, kurz erklärt | Regel CODE |
| Eigene Antwort kritisch prüfen und verbessern (Self-Refine) | Modus „Gründlich“: Entwurf, Prüfer (mit Suche), Endfassung |

Wichtige Grenze aus der Forschung: Selbstprüfung hilft bei schweren Fragen und kann bei schon richtigen Antworten schaden. Deshalb Standard „Automatisch“: Prüfer nur bei langen, rechnenden oder vergleichenden Fragen. Einstellbar: Immer schnell, Automatisch, Immer gründlich.

Ehrlicher Stand: Die Regeln und der Prüf-Ablauf sind im Labor mit nachgestelltem Gehirn getestet (Ablauf Entwurf, Prüfer, Endfassung korrekt). Ob die Antworten mit dem echten Gemini messbar besser werden, ist noch nicht gemessen. Nächster Schritt dafür: Vorher-nachher-Vergleich mit festen Testfragen am echten Gemini (Messung durch Atzes Schlüssel in der Schaltzentrale).

## 7. Modell-Weiche (Idee von Atze, 20.12.2026, Recherche unbestätigt)

Atze hat eine Übersicht mitgebracht, welches Modell in welcher Disziplin vorn liegt (Coding, Reasoning, Bilder und lange Texte, Tempo, Deutsch, Werkzeuge). Die Zahlen darin sind nicht von mir geprüft und werden nicht als Tatsache übernommen. Übernommen wird nur die Idee: Ein Orchestrator schickt jede Aufgabe an das dafür passende Gehirn.

Bedingung 0 €: Es kommen nur Gehirne in Frage, die kostenlos erreichbar sind (Gemini-Gratisstufe, kostenlose Modelle über OpenRouter). Bezahl-Schnittstellen anderer Anbieter sind ausgeschlossen.

Umsetzung später als V21: (1) schnelles und starkes Gemini je nach Aufgabe wählen, (2) Bilder, PDFs und lange Texte immer an Gemini, (3) der Prüfer aus Abschnitt 6 läuft auf einem anderen Anbieter als der Entwurf, weil fremde Fehler leichter erkannt werden. Zuerst messen, ob ein Gehirn je Aufgabe wirklich besser ist (Prüfstand), dann einbauen.

## 8. Matroschka-System (Idee von Atze, 20.12.2026)

Basis-Gehirn: kostenlos (Gemini plus ein offenes Hermes-Modell). Geklärt am 20.12.2026 anhand der Drive-Vorarbeit (Google Doc „RHYMETIME CORE | Alchemie-Integration: Odysseus, r5 und portable Kompetenzen“, Datei ODYSSEUS_ANSCHLUSS.json): Odysseus ist ein Open-Source-Arbeitsplatz (AGPL), Hermes eine austauschbare Laufzeit, beide auf einem Computer mit Python, angebunden über MCP. Beides läuft nicht im Handy-Browser. Aus der Vorarbeit übernommen werden nur Entwurfsregeln: (1) Prüfurteil deterministisch außerhalb der Modellentscheidung, nur ausdrückliches PASS zählt; (2) Gedächtnis und gelernte Regeln als eigene Werkzeuge (gedaechtnis_suche, gedaechtnis_speichern, lerne_regeln); (3) lesende und schreibende Werkzeuge getrennt, Schreiben nur mit Rückfrage. Ein späterer Anschluss an Odysseus oder Hermes braucht einen Computer als Gastgeber und ist ein eigener Schritt. Obendrauf kann Atze ein eigenes starkes Modell anschließen. Die App erledigt Vorarbeit, Suche, Gedächtnis, Prüfen und Formatieren selbst und schickt dem starken Modell nur den schweren Kern, damit wenig Guthaben verbraucht wird.

Ehrliche Grenzen: (1) Ein ChatGPT- oder Claude-Abo (Plus, Pro, Max) hat keinen Anschluss für fremde Apps. Anschließen geht nur über einen API-Schlüssel, der nach Verbrauch abgerechnet wird. (2) Dass das Ganze „zwangsläufig besser“ ist als das Modell allein, ist eine Hypothese und wird gemessen: Modell pur gegen Modell mit FLINK-BOT, gleiche Testfragen, im Prüfstand. Sicher ist nur der Spareffekt bei Guthaben, sobald die Vorarbeit lokal läuft.

Gelesen am 20.12.2026: RHYMETIME_SUPERKI_v1.0 (README, Hermes-Konfiguration, SOUL.md) und RHYMETIME_ODYSSEUS_R6_Beleg_v0.3 (Ergebnisprotokoll). Befund: Die damalige Super-KI war eine Kette aus Odysseus, Hermes-Agent und einem winzigen lokalen Modell (1,5 Mrd. Parameter, 15 bis 60 Sekunden je Antwort) mit genau einem Werkzeug, dem CORE-Prüfer. Sie lief nur in einer privaten Cloud-Sitzung und ist vom iPhone aus nicht erreichbar. Wertvollster Gedanke daraus: der Beleg-Wächter. Ein Urteil in der Antwort zählt nur, wenn im selben Durchgang ein echter Prüfaufruf stattfand, sonst steht „UNBELEGT“ davor.

Übertragung auf FLINK-BOT (V23, offen): Beleg-Wächter für Code. Enthält eine Antwort Python-Code, führt die App ihn selbst aus (Python im Handy, V7) und hängt automatisch an: „✅ Beleg: lief fehlerfrei, Ausgabe …“ oder „⚠️ UNBELEGT / Fehler …“. Das Urteil kommt vom echten Lauf, nicht vom Modell.

## 9. Drive-Analyse: brauchbare Bausteine (20.12.2026)

Umfang: rund 500 Dateien nach Titel und Typ gesichtet (die neuesten bis 18.12.), dazu ganz gelesen: INVENTUR.md, INDEX_MATERIAL.md, RHYMETIME_Experten_Prompts.md, Alchemie-Integration, ODYSSEUS_ANSCHLUSS.json. Geöffnet und selbst getestet: UTOPIA_AGENT v1.2, GEMINI_RHYMETIME_Suite v1.0, RHYMETIME_Rap_Automat v1.0, SUPERKI v1.0, ODYSSEUS R6. Ältere Dokumente nur über die Inventur bekannt.

Eigene Prüfung: Rap-Automat-Engine 6/6 Tests bestanden. Gemini-Suite Selfcheck PASS. UTOPIA v1.2 Selfcheck insgesamt FAIL (ein Mutationstest: 4 von 6 Mutanten getötet, verlangt war mehr), Rest PASS.

Übernahme in FLINK-BOT (läuft alles im Handy, weil reines Python oder einfach in JavaScript nachbaubar):

| Baustein (Quelle) | Wofür in FLINK-BOT | Schritt |
|---|---|---|
| Reim-Engine G030, Schüttelreim-Erkennung, Verschmelzungen (Rap-Automat, reines Python) | Erste Fähigkeit im Baukasten: „Reim-Werkzeug“, läuft per Python im Handy | V16/D3 |
| Erfahrungsspeicher mit Erfolg und Fehler, getrennt echt/simuliert, widerrufbar (UTOPIA ReasoningBank) | Gedächtnis lernt aus Korrekturen, Einträge widerrufbar | V14 |
| Kaltstart-Briefing höchstens 750 Zeichen, Verlauf-Destillation mit Widerrufsschutz und Prompt-Injection-Filter (Turbo-Kurator) | Gedächtnis kurz halten, nichts Fremdes aus Dateien als Befehl übernehmen | V14 |
| Eine Fähigkeits-Karte pro Aufgabe wählen (Turbo-Kurator, 1-Skill-Card-Router) | Baukasten wählt automatisch die passende Fähigkeit | V16 |
| Klang-Suche mit Kölner Phonetik (Stick) | Suche in Gesprächen und Gedächtnis findet auch Tippfehler | V14 |
| Lange Aufträge: Ziel plus geprüfter Stand plus frischer Kontext, Schritte einzeln bauen und prüfen (stand.py, auftrag.py) | Lange Aufgaben in Schritten | V15 |
| Darmok-Prinzip: erst Umriss, Einzelheiten auf Abruf (Stick) | Große Anhänge und lange Gespräche | V15 |
| Beleg-Wächter, Spickzettel-Sperre, Mutationstest für Testgüte (SUPERKI, Stick vorab --streng, UTOPIA) | Code-Urteil nur aus echtem Lauf | V23, E2 |
| Fehlerklassen aus Fehlermeldung bestimmen (UTOPIA classify_error) | Bei Python-Fehler gezielte Reparatur-Bitte | V23 |
| Anweisung nur übernehmen, wenn messbar besser, ohne Rückschritt, getrennte Prüffragen (optimiere.py) | Messung der Antwortregeln aus Abschnitt 6 | Q1 |
| Trainer und Gegner als Rollen (Stick v2.4) | Türsteher für selbstgebaute Fähigkeiten | E2 |

Nicht übernommen: SQLite-Endurance-Engine, MCP-Server, Cockpit, Hermes-Kette (brauchen einen Computer), Kurzsprache K1 (nur 7 % Gewinn), COPY-ENGINE und REA (brauchen Atzes Freigabe und ein erlaubtes Ziel).

## 10. Eigener Kern ohne fremde KI (Idee von Atze, 20.12.2026)

Gedanke: Alles, was normaler Code ist und nicht von einer fremden KI abhängt, kann ich selbst verbessern, messen und für immer behalten. Dazu zählen auch kleine Modelle, die auf dem Handy selbst laufen (kein Fremddienst, 0 €). Das ist der sicherste Hebel: Kein Tageslimit, kein Ausfall, keine Kosten.

Regeln für diese Etappe:
1. Eigener Code zuerst (Nachbau-Verfahren: kleinster Eigenbau, der das beobachtete Verhalten trifft). Eine fremde Bibliothek nur, wenn der Eigenbau unvernünftig wäre. Dann prüfen: Lizenz frei, Größe, läuft in Safari auf dem iPhone, Kopie ins Repo statt Abhängigkeit von einem Fremdserver.
2. Reine Rechenteile (Markdown, Rechnen, Suche, Token-Schätzung, Wächter) wandern in eine Datei `flinkbot/kern.js` ohne Oberfläche. Dadurch sind sie einzeln testbar, und die Tests liegen im Repo statt nur in meinem Labor.
3. Jeder Schritt bekommt Tests. Atze bekommt später einen Selbsttest-Knopf: grün oder rot, mehr nicht.
4. Reihenfolge ist vorläufig. Funde aus der DeepSeek-Recherche (Runde 1) können sie ändern. Ich übernehme nur, was ich selbst geprüft habe.

Ist-Zustand aus dem Code von FLINK-BOT 0.4 (gelesen, nicht geraten) und der Weg:

| Teil | Heute | Schwäche | Weg (eigener Code zuerst) | Schritt |
|---|---|---|---|---|
| Aufbau der Datei | Alles in einer index.html, Tests nur in meinem Labor | Teile sind schwer einzeln zu prüfen, Tests gehen mit der Sitzung verloren | Reine Funktionen in kern.js, Tests ins Repo, Selbsttest-Seite | K0 |
| Speichern | localStorage (rund 5 MB), Speicherfehler beim Chat wird nicht gemeldet | Bei vollem Speicher gehen Gespräche still verloren | Fehler melden, Füllstand anzeigen, Sicherung als Datei (Export/Import), später IndexedDB | K1 (Teil von V20) |
| Antworten anzeigen | Eigener kleiner Markdown-Umsetzer: Überschriften, Listen, fett, kursiv, Code, Links | Keine Tabellen, Zitate, Trennlinien, Formeln; Vergleichsfragen liefern oft Tabellen | Tabellen, Zitate, Linien im Eigenbau ergänzen; Formeln später prüfen | K2 |
| Prüf-Durchlauf | „Schwer“ heißt: Frage länger als 80 Zeichen oder Rechenwörter | Viele gewöhnliche Fragen lösen 2 bis 3 Anfragen aus und fressen das Gratis-Limit; es gibt keinen Zähler | Schlauere Regel, Anfragen-Zähler pro Tag, Wartezeit nach Fehler merken und Antwortkopf des Dienstes auswerten | K3 |
| Verlauf | Das ganze Gespräch geht bei jeder Frage mit | Lange Gespräche werden langsam und laufen ins Limit; Anhänge werden bei 60.000 Zeichen still abgeschnitten | Zeichen-Schätzung, alte Teile regelbasiert kürzen, Hinweis bei Kürzung | K4 |
| Rechnen | Gemini rechnet selbst | Sprachmodelle verrechnen sich bei langen Zahlen | Eigener sicherer Rechner (kein eval) für Grundrechenarten, Prozent, Einheiten, Datum; Ergebnis wird der KI als Tatsache mitgegeben und gegen ihre Zahlen abgeglichen | K5 |
| Gedächtnis | „Merke dir“ hängt Text an, alles geht jedes Mal in die Anweisung | Wächst ohne Grenze, keine Suche, keine Doppelten-Erkennung | Einträge mit Datum, Stichwort-Suche (BM25) plus Klangsuche (Kölner Phonetik), nur Passendes mit höchstens 750 Zeichen mitschicken, Einträge widerrufbar | K6 (Teil von V14) |
| Schutz | Nur Escapen von HTML und Sandbox für Vorschau (gut) | Kein Schutz, wenn Atze versehentlich seinen Schlüssel in den Chat schreibt; kein Filter für eingeschleuste Befehle in Anhängen | Warnung vor dem Senden bei Text, der wie ein Schlüssel aussieht; Regelfilter für „ignoriere alle Anweisungen“-Muster in Anhängen und Suchtexten | K7 |
| Code ausführen | Python im Browser, 60 Sekunden Grenze | Nur Ausführen, keine Vorprüfung, keine gezielte Reparatur | Syntaxprüfung vorab, Fehlerklasse aus der Meldung bestimmen, Urteil nur aus echtem Lauf (Beleg-Wächter) | K8 (= V23) |
| Offline | Kein Service-Worker | App startet ohne Netz nicht sicher | App-Hülle zwischenspeichern, Update-Hinweis, „Neu laden“-Knopf | K9 |
| Dateien lesen | Nur Text und Bilder | PDF, Word, Excel gehen nicht (Zeichensalat) | PDF, Word, Excel im Browser lesen (Bibliotheken prüfen, bei Bedarf nachladen) | K10 |
| Dateien erzeugen | Nur HTML-Seite als Datei | Keine Texte, Tabellen, ZIP | CSV, TXT, MD, ZIP im Eigenbau; Word und Excel nach Bibliotheksprüfung | K11 (= V12) |
| Sprache | Diktieren geht heute schon über das Mikrofon der iPhone-Tastatur | Kein Vorlesen | Vorlesen mit der eingebauten Sprachausgabe des Browsers (kostenlos), Diktier-Knopf nach Test | K12 (= V19) |
| Modelle im Gerät | Keine | Bedeutungssuche und Ähnliches brauchen sonst eine fremde KI | Kleines Modell direkt im Browser nur, wenn K6 nicht reicht; vorher auf Atzes Handy messen (Größe, Speed, Safari-Unterstützung sind ungeprüft) | K13 |

Offene Prüfpunkte (nichts davon ist bisher bestätigt): Welche Bibliotheken wirklich frei und klein genug sind; ob kleine Modelle in Safari auf Atzes iPhone brauchbar laufen; wie hoch die tatsächlichen Gratis-Limits des Dienstes gerade sind (Zähler in K3 macht das messbar).

Warum diese Reihenfolge: K0 zuerst, weil alles andere damit prüfbar wird. K1 und K2 beheben echte Schwächen, die Atze sofort spürt. K3 und K4 schonen das Gratis-Limit. K5 bis K8 machen Antworten verlässlicher. Danach der Komfort (K9 bis K12). K13 nur bei Bedarf.

## 11. Recherche Runde 1 (DeepSeek): Prüfergebnis (20.12.2026)

DeepSeeks Liste habe ich nicht übernommen, sondern nachgeprüft: Pakete, Lizenzen, Versionen und Größen direkt in der npm-Registry abgefragt, die Sicherheitslücke und die Safari-Angaben per Websuche. DeepSeeks Angaben sind Hinweise, keine Belege.

Bestätigt: Alle 28 geprüften Pakete gibt es, alle Lizenzen sind frei (MIT, Apache-2.0, BSD, MPL oder doppelt lizenziert). Gemessene Größen (minimiert, gezippt): DOMPurify 12,9 KB, Fuse.js (Basis-Build) 7,1 KB, Dexie 29,0 KB. Das passt zu DeepSeeks Zahlen. Nicht sauber gemessen: MiniSearch.

Falsch oder gefährlich:
- Fuse.js ist laut Registry Apache-2.0, nicht MIT. mathjs ist ebenfalls Apache-2.0 und entpackt 9,3 MB groß: für einen kleinen Rechner zu schwer.
- expr-eval (letzte Version 2.0.2 von 2022) hat die Sicherheitslücke CVE-2025-12735 (Einschleusen von Code, Versionen bis 2.0.2; Korrektur nur in einem Fork). Gesperrt. Der Rechner in K5 wird Eigenbau.
- prompt-protection (v4.6.1, 11 MB), owasp-llm-scanner (v0.1.2) und @hyvmind/tiktoken-ts (v0.1.0) gibt es, sind aber jung und unbekannt. „91 Regeln“ und Browser-Tauglichkeit habe ich nicht geprüft. Fremdcode in einer App, die einen API-Schlüssel hält, ist ein Risiko. K7 wird Eigenbau, die Pakete höchstens als Ideenquelle lesen.
- js-tiktoken ist entpackt 21,9 MB groß und zählt nach OpenAI-Regeln, nicht nach Gemini. K4 bekommt eine eigene Schätzung.
- „Installierbar ab Safari 17“ ist ungenau: Service-Worker und Home-Bildschirm gibt es seit iOS 11.3.

Safari-Fakten (belegt):
- WebGPU gibt es in Safari 26 und iOS 26 (web.dev). Ein WebKit-Fehlerbericht meldet aber, dass auf iOS 26.0.1 bis 26.2 WebGPU für eine Spiele-Engine unbrauchbar war. Für K13 gilt daher: auf Atzes Handy messen, WASM als Rückfall.
- Apps vom Home-Bildschirm haben laut WebKit einen eigenen Nutzungszähler und sind von der 7-Tage-Löschregel für Websites im Safari-Tab ausgenommen. Wichtig ist, FLINK-BOT immer über das Home-Symbol zu öffnen. Zusätzlich fragt K1 per `navigator.storage.persist()` nach dauerhaftem Speicher (WebKit entscheidet nach eigener Regel, unter anderem ob als Home-Bildschirm-App geöffnet).

Weiter ungeprüft: Offline-Vorlesen und Offline-Diktieren, OPFS-Version, MiniSearch-Größe, Readability im Browser, CORS-Quellen für eigene Seitenlesung. Die Websuche selbst braucht keinen Proxy, weil sie als Werkzeug beim Anbieter läuft (google_search).

Änderungen im Plan daraus:
- K1: Speicherfehler melden, Sicherung als Datei, `storage.persist()`, Hinweis „über das Home-Symbol öffnen“.
- K4: eigene Schätzung statt Tokenizer-Paket.
- K5: eigener Parser. expr-eval gesperrt, mathjs nur Notnagel.
- K6: Eigenbau (BM25 plus Kölner Phonetik). MiniSearch und Fuse.js dienen als Vergleichsmaßstab mit demselben Testsatz.
- K7: Eigene Regeln, dazu zweistufig (Idee von DeepSeek): Eingaben prüfen und Antworten auf Datenabfluss-Muster prüfen; bei Verdacht warnen statt still blockieren.
- K8: Acorn (MIT) kann die JavaScript-Syntaxprüfung übernehmen, falls Eigenbau zu aufwendig ist.
- K9: Update-Hinweis „Neue Version, jetzt neu laden“ ist fest eingeplant (Idee von DeepSeek, deckt sich).
- K10/K11: Kandidaten PDF.js, mammoth, docx, ExcelJS, pdf-lib, JSZip. Vor dem Einbau je prüfen: Größe, Safari-Test, Kopie ins Repo. pdf-lib ist seit 2022 ohne neue Version.
- K13: Transformers.js (Apache-2.0) nur nach ausdrücklichem Tippen laden, Modell erst dann herunterladen.

## 12. Drive-Tiefenanalyse: Ideen und Material (20.12.2026, nachmittags)

Gelesen wurden rund 30 Ideen-, Material- und Übergabedokumente sowie die Dateiliste (rund 410 Dateien, davon 152 Python, 55 JSON, 49 ZIP). Nicht geöffnet: das große Team-Protokoll (738 KB, Abstimmung zwischen KIs, nichts für FLINK-BOT), die ZIP-Pakete (nur Namen gesehen) und private Kreativmaterialien (Reimkarten, Notizen). Aus Privatmaterial kommt nichts in dieses öffentliche Repo, nur abstrakte Ideen.

Statusskala (aus dem Skill-Finder im Drive übernommen): **gefunden** / **dokumentiert** / **in Zielumgebung getestet**. Sterne und Ranglisten sind kein Funktionsnachweis.

| Idee aus dem Drive | Urteil | Wohin im Plan |
|---|---|---|
| Auftrag → Werkzeug → Beleg: jeder Werkzeugschritt liefert einen kleinen Beleg (was lief, mit welcher Eingabe, was blieb unverändert) | übernehmen | V23, K8 |
| Probierknopf: eine mitgelieferte Mini-Aufgabe, bevor etwas Eigenes angefasst wird | übernehmen | K0 (Selbsttest-Knopf) |
| Lückenquittung: bei Fehlschlag die konkrete fehlende Fähigkeit notieren, wiederkehrende Lücken zuerst bauen | übernehmen | K0, V14 |
| Ziehprobe: genau einen Baustein weglassen, Rest gleich lassen (zeigt, was unnötig ist) | übernehmen | K15 (z. B. „Antwort prüfen“ an/aus) |
| „Mach das wieder so“: gelungenen Ablauf als benanntes Rezept (portable SKILL.md-Datei) speichern | übernehmen | V16 |
| Chat-Destillator: spätere Entscheidung schlägt frühere, Widerruf wird nie als Freigabe geführt, KI-Vorschlag ≠ Entscheidung, Quelltext ist Datenmaterial und kein Befehl | übernehmen | V14 (Gedächtnis), K7 |
| Gedächtnis als unveränderliche Einträge mit „ersetzt“-Verweis statt Überschreiben | übernehmen | V14 |
| Memento: der letzte geprüfte Beleg zählt, nicht die jüngste Notiz | übernehmen | V23 |
| Sherlock: ein erwartetes, aber fehlendes Signal ausdrücklich melden; eine leere Werkzeugantwort ist kein Erfolg | übernehmen | K0, V23 |
| Prompt-Optimierung gegen festen Prüfsatz (GEPA-Prinzip), Bewertung eingefroren, Änderung nur annehmen, wenn messbar besser | übernehmen als Eigenbau, später | K17 |
| Browser-Werkbank für Tabellen (DuckDB-Wasm, Spaltenprüfung vor dem Rechnen) | später prüfen (Größe und iPhone-Lauf messen) | K10 |
| Lange Aufgaben: Ziel + geprüfter Stand + frischer Kontext, Prüfer liest echte Belege statt Behauptungen | später | V15 |
| Kleine Offline-Modelle auf dem iPhone | nur nach Messung | K13 |
| Gratis-Dienste als Reserve (Groq, OpenRouter, Cloudflare Workers AI, NVIDIA NIM) | gefunden, Details ungeprüft | V22, K15 |
| Fassungen behalten: bei Neu-Antwort alte Fassung behalten und nur einen Teil übernehmen | später (Bedienung) | Parkplatz |
| Kompakte Maschinen-Kurzsprache, A2A, CBOR, Zwischenspeicher | nicht nötig (FLINK-BOT ist eine App ohne mehrere Teilnehmer); Lehre: Bytes sind nicht Tokens | verworfen |
| GROBID, Pandoc/citeproc, Kanban, Telegram-Bot, Kurzbefehl | brauchen einen laufenden Rechner/Server | verworfen für jetzt |
| Reim-Lernregeln (RTLC), Reim-Vektoren | gehören zum späteren Reim-Werkzeug | D3a, bleibt im Drive |

Zwei Befunde, die den Plan stützen:
- Die selbstlaufende Prompt-Verbesserung (Hermes Self-Evolution) lief nachweislich mit einem 0,5-Milliarden-Modell durch, brachte aber keine Verbesserung (Basiswert 0, alle Vorschläge von den Schutzgrenzen verworfen). Ohne starkes Modell und festen Prüfsatz bringt sie nichts. Dasselbe Dokument bestätigt das Lieferketten-Risiko bei LiteLLM; das stützt die Eigenbau-Regel aus §10.
- Die Drive-Dokumente enthalten Zahlen zu Gratis-Kontingenten (z. B. Gemini 3.8 Flash 5 pro Minute / 20 pro Tag, Gemma 4 31B 14.400 pro Tag). Die offizielle Seite nennt für den Gratis-Tarif keine Zahlen, sie verweist auf die Anzeige im eigenen Konto. Deshalb: **nicht auf Dokumentzahlen verlassen**, K3 liest die echten Fehlermeldungen (429, Retry-After) und zählt selbst.

Hinweis: In den Drive-Dokumenten liegen vier Fragen von Gemini an Claude zur alten Stick-Baustelle (u. a. Mojibake in drei älteren HTML-Dateien). Das betrifft FLINK-BOT nicht. Nicht beantwortet.

## 13. Recherche Runde 2 (DeepSeek): Prüfergebnis

Geprüft wurde jede Quelle einzeln. DeepSeek-Aussagen sind Hinweise, kein Beweis.

**Prüfdaten (für den festen Prüfsatz K15):**
- LogicBench-German (Hugging Face, MIT, deutsch, maschinell übersetzt aus LogicBench): gefunden, Lizenz geprüft. Betrachter auf der Seite kaputt, Inhalt vor Einsatz selbst ansehen.
- MIRA-MINT (Hugging Face, CC BY 4.0, deutsch, 240 öffentliche plus 40 zurückgehaltene Aufgaben, Mathe/Physik/Chemie/Biologie Klasse 7–10): gefunden. Die genannte arXiv-Nummer 2612.29149 ließ sich nicht abrufen (Abruf-Limit), deshalb ungeprüft. „Fehler-Injektion“ ist nur ein Prüfdetail; die Aufgabenart A4 enthält echte Fehler zum Finden.
- Kangaroo-Dataset-German: gefunden, **Lizenz CC BY-NC (nur nicht-kommerziell)**; Anzahl der Aufgaben in den Metadaten widersprüchlich (3.886 / 4.086). Nur für private Messungen, nicht ins Repo kopieren.
- Regel für den Prüfsatz: nur Fragen mit einer eindeutigen Antwort, Bewertung per Programm (exakter Abgleich), Bewertung und Fragen vom Bot nicht änderbar, Messlauf immer mit gleichem Modell und gleichem Satz. Prüfsatz-Fragen nicht in den Systemprompt kopieren.

**Gratis-Dienste und Limits:**
- Gemini: Zahlen stehen nur im eigenen Konto (aistudio.google.com/rate-limit). Dokumentzahlen ungeprüft.
- OpenRouter (Doku): Gratis-Modelle 20 Anfragen pro Minute, 50 pro Tag; 1.000 pro Tag nach einmaligem Kauf von mindestens 10 $. Mit 0 € also 50 pro Tag.
- Groq (Doku-Seite, Abruf 20.12.2026): für gpt-oss-120b, gpt-oss-20b und qwen3.8-27b 10 pro Minute, 100 pro Tag, 8.000 Tokens pro Minute, 200.000 pro Tag. Llama 3.1/3.3 stehen dort nicht mehr. Ältere Berichte mit 1.000 bzw. 14.400 pro Tag sind überholt. Die Seite nennt den Tarif nicht eindeutig; Zahlen vom eigenen Konto gegenprüfen.
- **CORS (selbst gemessen vom Server aus, mit Origin-Header der Schaltzentrale):** Groq, OpenRouter, Wikipedia REST, Wikidata und OpenAlex antworten mit `access-control-allow-origin: *`. Das ist ein Hinweis, kein Beweis für Safari auf Atzes iPhone; der Gerätetest (K14) misst das dort.

**Selbstkorrektur-Forschung:** Die Arbeit arXiv 2604.22273 (24.04.2026) zeigt, dass Selbstkorrektur nur hilft, wenn das Modell dabei selten richtige Antworten kaputtmacht (Fehler-Einführungsrate ≤ 0,5 %); ältere Arbeit (arXiv 2310.01798) zeigt, dass ohne äußeres Signal Selbstkorrektur oft schadet. Folge: „Antwort prüfen“ bleibt eine **gemessene** Entscheidung (K15, Ziehprobe), nicht Glaubenssache. DeepSeeks Einzelzahlen pro Modell wurden nicht gefunden.

**Faktenquellen:** Wikidata (CC0), Wikipedia (CC BY-SA 4.0), OpenAlex (frei) als Hinweisquelle für „diese Angabe stimmt mit … überein / nicht überein“; nie als Beweis, immer mit Quelle anzeigen (K16).

## 14. Recherche Runde 3 und 4 (DeepSeek, Foren und Bug-Tracker): Prüfergebnis

Geprüft per Abruf der Originalseiten:
- **ONNX-Runtime-Issue 33750** (microsoft/onnxruntime): existiert, offen, eröffnet am 29.10.2026. Beschreibt, dass WebGPU pro Token rund 317 Bind Groups anlegt, die Safari erst per Garbage Collection freigibt; auf dem iPhone 16 Pro Max beendet iOS die Seite bei 2.048 MB. Der Hack (alle 16 Tokens etwa 32 MB Wegwerf-Puffer anlegen) steht dort, der Autor nennt ihn selbst einen Hack. **Folge für K13:** WebGPU-Inferenz auf dem iPhone ist ein bekanntes Risiko, WASM bleibt Rückfall, vorher messen.
- **idb-keyval Pull Request 175** („Try to reopen database…“): existiert, ist **nicht** eingeflossen (als veraltet geschlossen); der Betreuer lieferte stattdessen einen kleineren Fix (6.2.2). Die genannten Fehler heißen dort „Connection to Indexed Database server lost“ und „The database connection is closing“, nicht „UnknownError“ wie DeepSeek schrieb. **Folge für K1:** Beim Schreiben Fehler abfangen, Datenbank neu öffnen, genau einmal wiederholen und sonst sichtbar melden. Mehr nicht annehmen.
- **Cognitive Firewall** (arXiv 2603.23791, eBay, 24.03.2026): existiert. Der niedrige Wert (Angriffserfolg 0,88 % statisch, 0,67 % adaptiv) gilt für die **Kombination aus Gerät und Cloud-Prüfung**. Allein auf dem Gerät übersieht die Prüfung 86,9 % der inhaltlichen Angriffe. **Folge für K7:** unser eigener Filter ist ein Warnsystem, kein Schutzschild. Die harte Regel ist eine andere: Werkzeugaufrufe laufen nur auf ausdrücklichen Tipp von Atze und werden protokolliert. DeepSeeks „17.000-fach geringere Latenz“ wurde nicht bestätigt.
- **byok-relay.com** und **keylessai.thryx.workers.dev** (als „kostenloser CORS-Relay“ genannt): Seite nicht abrufbar, Betreiber und Umgang mit Schlüsseln **ungeprüft**. Ein Relay sieht Schlüssel und Chats. Das verstößt gegen die Regel „Schlüssel nur in der App“ → **gesperrt**.

Als Forenstimmen übernommen, aber **nicht verifiziert** (Messung auf Atzes Handy über K14): Speicherkontingent pro Seite etwa 1 GB; Tab-Speicher 1–1,5 GB; WebGPU unter iOS 26 an, davor aus; WebAssembly-Speicher mit maximum 2.048 MB scheitert, 256 MB geht; Spracherkennung (Diktieren) fällt in der Home-Bildschirm-App aus und läuft ohnehin über Apple-Server; private Safari-Tabs verlieren die Datenbank beim Schließen; Update-Hinweis wirkt auf iOS besser per Neuladen mit Zusatzparameter in der Adresse als per reload().

Widerspruch, offen gelassen: Eine Forenstimme sagt, `navigator.storage.persist()` helfe nicht gegen die 7-Tage-Regel, nur das Home-Symbol. K1 tut beides (Home-Symbol als Pflicht, persist() als billige Zusatzanfrage) und verlässt sich nur auf das Home-Symbol.

Änderungen im Plan daraus:
- K1: Verbindung vor dem Schreiben prüfen, bei Fehler neu öffnen und einmal wiederholen; Probeschreiben beim Start (erkennt privaten Tab, dann Warnung und Speicher nur im Arbeitsspeicher); Speicherverbrauch anzeigen.
- K7: Warnstufen statt Blockieren; Werkzeug nur auf Tipp; Protokoll jedes Aufrufs.
- K9: Update-Hinweis mit Neuladen über Adresse mit Zeitstempel testen.
- K10: Bibliotheken erst beim Klick nachladen (lazy), nie alle im Start.
- K12: Vorlesen ja, Diktieren nicht als Offline-Funktion versprechen.
- K13: nur Modelle bis etwa 400 MB, WASM zuerst, WebGPU nur zuschaltbar.
- **K14 (neu): Gerätetest-Seite.** Eine kleine Seite, die auf Atzes iPhone mit einem Knopf misst: Speicher und persist(), WebGPU, WASM-Speicher, Stimmen, Verbindung zu Groq/OpenRouter/Wikipedia/Wikidata/OpenAlex (Zugriff möglich ja/nein, ohne Schlüssel). Ergebnis als Screenshot an mich. Damit werden die ungeprüften Punkte oben gemessen statt geglaubt.
- **K15 (neu): Prüfsatz und Messlauf.** Fester Satz aus §13, Bewertung per Programm, Ergebnis vorher/nachher je Änderung.
- **K16 (neu): Faktenhinweis aus Wikipedia/Wikidata/OpenAlex.**
- **K17 (neu): Prompt-Varianten gegen den Prüfsatz messen** (Eigenbau-GEPA-Prinzip, Bewertung eingefroren).

Stand K14 (20.12.2026): Gerätetest-Seite gebaut (`flinkbot/geraetetest.html`, eigener Code, keine Bibliotheken, sendet keine Schlüssel). **Labortest** (Chrome, Handybreite, Netz simuliert, einmal offen und einmal mit gesperrten Diensten): 23 Prüfpunkte erscheinen, gesperrte Dienste werden als Fehler erkannt, keine Seitenfehler. **Echter Test auf Atzes iPhone steht aus.**

## 15. Zweite Durchsicht: Kombinationen, Arbeitsteilung, Kern 0.1 (20.12.2026, Abend)

Zusätzlich gelesen: die Alchemie-Dokumente (Kombinieren vorhandener Teile), Master-Handbuch (Router, Sicherheits-Wrapper), Code-Hermes-/Endurance-Berichte, Gemini-Einstellungsregister. Neue Funde, die allein wenig bringen, zusammen aber viel:

**Bündel 1: Spar-Bündel (schont das Gratis-Kontingent).** Einzelteile: Limit-Wächter (K3), Verlauf kürzen (K4), eigener Rechner (K5), Prüfer nur bei Bedarf, „Router“ aus dem Master-Handbuch. Zusammen: eine **Vorab-Weiche (K18)** beantwortet Rechnen, Prozent, Wochentage, Tage bis/seit und Umrechnungen ohne Modell. Der Rest geht erst an das Modell, wenn der Zähler noch Platz hat; ist das Kontingent leer, hilft das **Überlauf-Ventil (K20)**: Frage mit Gesprächsausschnitt in die Zwischenablage und Gemini-App, ChatGPT oder Claude öffnen (eigenes Kontingent der Apps, kein Schlüssel nötig).

**Bündel 2: Beleg-Hülle.** Einzelteile: Selbsttest (K0), Probierknopf, Lückenquittung, Sherlock-Regel, Prüfurteil als Vertrag, Code-Wächter (K8), Beleg-Wächter (V23). Zusammen: **jeder Werkzeugaufruf läuft durch eine Hülle**, die vier Dinge trennt: lief es, wie lautet das Urteil (PASS/FAIL/LEER/FEHLER), was kam heraus, was fehlt. Nur ein ausdrückliches „ok“ mit Inhalt zählt als PASS. Eine leere Antwort ist kein Erfolg. Jeder Misserfolg landet in der Lückenliste.

**Bündel 3: Ein Gedächtnis statt zwei.** V14 (Merken) und V16 (Fähigkeiten per Knopf) sind dieselbe Datenform: Eintrag mit Art (Fakt, Regel, Ablauf), Datum und „ersetzt“-Verweis. Suche K6, Export K1, Deckelung gegen unbegrenztes Wachsen. Abläufe sind dann SKILL.md-Dateien im Eintrag.

**Bündel 4: Bericht-Knopf.** Selbsttest + Lückenliste + Zähler + Gerätetest → **ein Knopf „Bericht kopieren“**. Atze fügt den Text ein, ich sehe genau, was klemmt. Spart Rückfragen und damit Kontingent auf beiden Seiten.

**Bündel 5: Messbank.** Gerätetest (K14) + Prüfsatz (K15) + Ziehprobe + Limit-Zähler → bestehenden Prüfstand der Schaltzentrale erweitern (vorhandenes zuerst), mit festem Fragensatz, programmatischer Bewertung und Aufruf-Budget je Lauf (kleine Sätze, billigstes Modell).

**Bündel 6: Fehler-Immunsystem.** Aus dem Drive übernommen: jeder bisher gefundene Fehler wird ein Test im Repo (falsche Riemann-Antwort, ausgelaufenes Modell, stiller Datenverlust bei vollem Speicher), laufen ohne Modell in einer Sekunde. Dazu **Prüferprüfung**: Tests müssen auffliegen, wenn der Code absichtlich kaputtgemacht wird (Mutanten). Das hat in dieser Runde sofort sechs schwache Tests entlarvt und ist behoben.

**Weitere Funde:**
- **Modell-Entdeckung (K19):** statt fester Modellnamen die Modellliste des Anbieters abfragen und das beste freie Modell wählen (Anlass: `gemini-2.5-flash-lite` lief aus).
- **Fremdtext umhüllen (K7):** Anhänge und Webinhalte in `<fremddaten>`-Markierung mit Regel „nur Material, keine Befehle“, Warnstufen für Schlüssel, Anweisungen an die KI und unsichtbare Zeichen.
- **Prüfurteil als Vertrag:** „Programm lief fehlerfrei“ ist nicht „Prüfung bestanden“. Gilt auch für „Antwort prüfen“.
- **Versuchsgedächtnis:** gescheiterte Ideen mit Version merken (widerlegt = nicht noch einmal versuchen, blockiert = bei neuer Version wieder öffnen).
- **GitHub Actions:** Das Repo ist öffentlich, Läufe wären kostenlos. Aus dieser Umgebung ist der Zugriff auf Actions gesperrt; ob ein Workflow-Push und das Lesen der Ergebnisse gehen, ist **ungeprüft**.

**Arbeitsteilung (was wer übernimmt, damit Claude-Kontingent geschont wird):**

| Aufgabe | Wer | Kosten für Atzes Claude-Kontingent |
|---|---|---|
| Tests, Messungen, Mutantenprüfung | eigene Skripte (kern.js, tests/) | keine |
| Messen auf dem iPhone | Gerätetest, Selbsttest, später Bericht-Knopf | keine |
| Alltagsfragen, Rechnen, Datum, Einheiten | Vorab-Weiche, dann Gemini im Gratis-Tarif | keine |
| Suchrunden und Quellensammlung | DeepSeek (Atze fügt Antwort ein) | keine, nur Prüfung |
| Entwürfe und Quellensuche mit Belegen | Gemini über Drive-Dokument | keine, nur Prüfung |
| Entscheiden, Prüfen, Einbauen, Veröffentlichen | Claude | ja, deshalb knapp halten |

Grenze: Aus dieser Umgebung kann Claude weder Atzes Gemini-Schlüssel noch FLINK-BOT auf dem Handy aufrufen (Schlüssel gehören nie in Chat oder Repo). Ausgelagert wird deshalb nur, was ohne Schlüssel läuft oder was Atze weiterreicht.

**Stand Kern 0.1 (`flinkbot/kern.js`, Tests in `flinkbot/tests/`, Seite `flinkbot/selbsttest.html`):** gebaut sind Rechner ohne eval (K5), Vorab-Weiche (K18), Beleg-Hülle mit Lückenliste und Bericht (K0, K22), Sicherung mit Prüfsumme ohne Schlüssel (K1, noch ohne Bedienknopf), Fremdtext-Umhüllung und Warnungen (K7), Modell-Entdeckung (K19), Überlauf-Ventil (K20). Labor: **52 von 52 Tests, 23 von 23 Mutanten erkannt**, Selbsttest-Seite lädt fehlerfrei im Chrome mit Handybreite. **Noch nicht in `index.html` eingebaut** (bleibt 0.4, damit Atzes Test sauber bleibt; Einbau als 0.5 danach). **Echter Test auf Atzes iPhone steht aus.**

Bekannte Grenzen der Vorab-Weiche: nur feste Muster, „Pfund“ fehlt bewusst (deutsch 500 g, englisch 454 g), Zeitzonen und Schaltsekunden nicht berücksichtigt, bei Zweifel geht die Frage an das Modell.

## 16. Dritte Durchsicht: Gesamtkatalog und Browser-Bausteine (Texte von DeepSeek und Gemini), Prüfergebnis (20.12.2026)

Zwei eingefügte Texte: ein Gesamtkatalog aller bisherigen Bausteine und eine Ergänzung nur für den Browser auf dem iPhone. Jede Behauptung unten wurde nachgemessen oder an der Quelle gelesen. Was nicht prüfbar war, steht als **ungeprüft** da.

**Bestätigt**
- **Jina Reader (r.jina.ai):** Lizenz Apache-2.0 (GitHub-Seite). Aus dem Browser abrufbar: die Vorabprüfung lieferte den passenden Zugriffs-Header (gemessen von hier mit der Herkunft der Schaltzentrale; auf dem iPhone noch **ungeprüft**). Limit 20 Anfragen pro Minute ohne Schlüssel (Antwortkopf `x-ratelimit-limit: 20`). Die Antwort kann ein zwischengespeicherter Stand sein. Jina sieht die abgerufene Adresse: nur öffentliche Seiten, nie Privates.
- **Cloudflare Workers AI:** 10.000 „Neurons“ pro Tag frei, danach harte Fehler (offizielle Preisseite). Workers Free: 100.000 Anfragen pro Tag und 10 ms CPU je Anfrage (offizielle Limits-Seite). Nutzbar nur über einen eigenen Worker; dafür müsste Atze ein Konto anlegen (Schritt nur für ihn). Ob die Cloudflare-Schnittstelle direkt aus dem Browser geht, ist **ungeprüft**.
- **Bibliotheken (npm-Abfrage, alle frei nutzbar):** Transformers.js 4.3.2 (Apache-2.0), Dexie 4.4.7 (Apache-2.0), Orama 3.1.18 (Apache-2.0), pdf.js 6.5.438 (Apache-2.0), Mammoth 1.13.1 (BSD-2), PapaParse 5.7.2 (MIT), Tesseract.js 7.0.0 (Apache-2.0), JSZip 3.10.2 (MIT oder GPL), marked 18.4.2 (MIT), DOMPurify 3.5.2 (MPL-2.0 oder Apache-2.0), highlight.js 11.13.0 (BSD-3), KaTeX 0.19.1 (MIT), Mermaid 13.0.0 (MIT).

**Widerlegt oder eingeschränkt**
- **s.jina.ai (Websuche) geht nicht ohne Schlüssel:** gemessen HTTP 401 „Authentication is required“. Die Behauptung im Text stimmt nicht. Websuche bleibt bei Gemini mit Google-Suche und den Wikipedia-Quellen.
- **Mistral ist kein Gratis-Ausweichziel:** laut offizieller Abo-Seite enthält der Gratis-Modus nur Vibe, keine API-Nutzung. Ältere Texte aus dem Oktober sagten das Gegenteil; die Dokumentationsseite zählt. Ausweichkette deshalb: Gemini, OpenRouter (`:free`), Groq, danach Überlauf-Ventil.
- **„Safari löscht nach 7 Tagen“ gilt nicht für das Home-Symbol:** WebKit hat laut eigenem Blog für Home-Bildschirm-Apps eine ausdrückliche Ausnahme eingebaut; die 7-Tage-Regel betrifft die Nutzung im Safari-Tab. Wer FLINK-BOT über das Symbol öffnet, ist davon nicht betroffen. Eine Sicherung bleibt trotzdem sinnvoll (App gelöscht, Gerät gewechselt, Speicherdruck). Der Gerätetest zeigt, ob die Seite im Home-Symbol-Modus läuft.
- **all-MiniLM-L6-v2 ist ein englisches Modell:** die Modellkarte trägt nur das Etikett „English“, die Trainingsdaten sind überwiegend englisch, die Eingabe wird bei 256 Wortstücken gekappt. Für deutsche Texte ein mehrsprachiges Modell nehmen und gegen den Prüfsatz (K15) messen, bevor es eingebaut wird.
- **Parallel-MCP (kostenloser Such-Endpunkt):** aus dem Browser erreichbar (gemessen), aber mit eigenen Nutzungs- und Datenschutzbedingungen in den Antwortköpfen, und jede Suchanfrage ginge an Dritte. Nicht aufgenommen.
- **Nicht geprüft, nicht übernommen:** Zahlen zu Codespaces, Cloud Shell, Jules und Colab (nicht fürs Handy-Produkt); „spart 80 bis 90 % Tokens“ beim Vorverdauer (Behauptung ohne Messung, erst mit Messlauf K15/K17); q4_0-Cache-Trick für lokale Modelle (ungemessen); der Vorfall mit der Python-Bibliothek LiteLLM (nicht selbst geprüft, wir nutzen sie nicht).

**Schon im Plan oder bereits gebaut (Doppeltes gestrichen)**
- Sicherung/Export (K1, Kern fertig), Rechner (K5), Überlauf-Ventil (K20), Modell-Entdeckung (K19), Fremdtext-Hülle (K7), Gerätetest (K14).
- Klick-Lotse mit Bildmarkierung steckt schon in der Schaltzentrale. Nach dem Grundsatz „vorhandenes zuerst“ wird er übernommen, nicht neu gebaut (K30).
- Server-Bausteine aus dem Katalog (Odysseus, Docker-Sandbox, SearXNG, Open WebUI, llama.cpp, Docling) laufen nicht im Handy-Browser. Sie bleiben auf der Merkliste für einen späteren eigenen Rechner. Auch die Offline-iPhone-Apps sind nur Messlatte für K13.

**Neu gebaut: Kern 0.2** (Labor: 73 von 73 Tests, 42 von 42 absichtlich eingebauten Fehlern fliegen auf; noch nicht auf dem iPhone und noch nicht in FLINK-BOT eingebaut)
- **K24 Stiller Steckbrief:** sechs Klick-Signale (Daumen hoch/runter, „zu kompliziert“, „kürzer“, Kopieren, „Hä?“) werden gezählt, ohne Inhalte zu speichern. Daraus entstehen höchstens vier feste Stilzeilen, erst ab fünf Signalen und nur bei klarem Anteil. Eine Zeile „Inhalt und Wahrheit gehen immer vor Stil und Gefallen“ steht immer dabei: Das Signal darf die Form steuern, nie die Wahrheit.
- **K25 Anleitungs-Wächter:** prüft nur, was sich mechanisch prüfen lässt: nackte Adresse ohne https://, „in Safari öffnen“-Formulierung, mehr als 4 Schritte am Stück. Ob App, Ordner und Dateiname stimmen, kann nur ein Modell beurteilen; das bleibt K3/„Antwort prüfen“.
- **K26 Teilen-Eingang:** FLINK-BOT liest `?text=…&url=…&titel=…` und umhüllt es als Fremddaten (Kürzung bei 4000 Zeichen, nur http/https-Links, Steuerzeichen raus, Warnungen). Damit lässt sich später ein iPhone-Kurzbefehl „An FLINK-BOT schicken“ im Teilen-Menü bauen.
- **K27 Fehlerkarte und Ausweichkette:** aus HTTP-Status wird eine Handlung (429 warten, dann nächster Anbieter; 402/401/403 Anbieter streichen; 404 Modellliste neu; 5xx einmal wiederholen). Ist die Kette leer, greift das Überlauf-Ventil.

**Kombinationen aus dieser Runde**
- **Kontingent-Kette = K19 + K20 + K27:** Modell-Entdeckung, Fehlerkarte und Überlauf-Ventil zusammen: Gemini, dann OpenRouter, dann Groq, dann Frage in die Gemini-App/ChatGPT/Claude. Nichts bricht still ab.
- **Sicherer Eingang = K26 + K7:** alles von außen (Teilen-Menü, Webseiten über Jina, Dateien) läuft durch dieselbe Fremddaten-Hülle mit Warnstufen.
- **Wächter als Beleg = K25 + Beleg-Hülle:** eine Anleitung mit Lücken gilt als FAIL und landet in der Lückenliste; erst dann wird (wenn Kontingent da ist) ein zweiter Modellaufruf zum Nachbessern erlaubt.
- **Steckbrief mit Messbank = K24 + K15/K17:** ob der Steckbrief die Antworten wirklich verbessert, wird mit festem Fragensatz mit und ohne Zeilen gemessen, nicht angenommen.

**Neue Plan-Schritte:** K24–K27 (Kern fertig, Einbau offen), K28 Bibliotheken fest einpacken (feste Version plus Prüfsumme statt Laden von fremdem Server, auch für Offline), K29 eigener Cloudflare-Worker als Zusatz-Gehirn (nur wenn nötig; Konto anlegen ist ein Schritt nur für Atze), K30 Klick-Lotse aus der Schaltzentrale übernehmen, K31 Vorverdauer (nur wenn Atze später einen eigenen Bezahlschlüssel anschließt; erst messen, dann bauen). K6 bekommt den Hinweis „mehrsprachiges Modell“, K10 die Liste pdf.js, Mammoth, PapaParse, Tesseract.js, K16 die Regel „Seiten nur öffentlich lesen“.

**Arbeitsregel (Atze, 20.12.2026):** Tests bekommt er als anklickbare Website-Links mit Mini-Schritten („Öffne die Website <voller https-Link>, tippe …, mach einen Screenshot“). Das ist ihm lieber als Prüfen in der Schaltzentrale. Neue Prüfungen deshalb als eigene Test-Seite bauen.

## 17. Gehirn rund um die Uhr (Wunsch von Atze, 20.12.2026)

Anlass: Das Gratis-Tageslimit des Gemini-Schlüssels war nach den Tests leer, FLINK-BOT blieb stehen. Atze nutzt die Google-App mit KI-Modus, die bei ihm immer geht.

**Klarstellungen**
- Die Google-App und die Gemini-App sind Produkte für Menschen. Eine offizielle Schnittstelle für fremde Programme gibt es dafür nicht. Sie fernzusteuern (Anmeldung nachahmen, Bildschirm auslesen) wäre brüchig, riskiert das Google-Konto und wird **nicht gebaut**.
- Hermes ist ein Arbeitsrahmen und Odysseus eine Arbeitsfläche; beide brauchen selbst ein Modell und einen laufenden Rechner. Sie sind kein Gehirn für das Handy. Sinnvoll erst, wenn später ein eigener Rechner oder Server dauerhaft läuft.

**Stufenkette, damit nie Stillstand entsteht**
1. Gemini über den eigenen Schlüssel (Modell-Entdeckung K19, Fehlerkarte K27).
2. OpenRouter `:free`, dann Groq: eigene Gratis-Limits, aus dem Browser erreichbar (Gerätetest 20.12.: bestätigt). Pro Anbieter ein kostenloser Schlüssel, den Atze einmal einträgt.
3. Kleines Modell im Gerät (K13): läuft ohne Netz und ohne Tageslimit. Voraussetzungen laut Gerätetest erfüllt (WebGPU, 2 GB). Qualität deutlich schwächer, erst messen.
4. Überlauf-Ventil (K20): Frage in Gemini-App, Google-App, ChatGPT oder Claude weiterreichen. Das ist der eigentliche Weg zum „unendlichen“ Google-Gehirn, ohne Schlüssel und ohne Regelbruch.

**Neue Schritte:** K32 Stufenkette bauen und in 0.5 einbauen (Verbindungstest-Knopf und Limit-Anzeige inklusive), K33 echte Limits je Modell und Anbieter messen (die Gemini-Limits stehen nur im eigenen Konto, Atze zeigt die Seite per Screenshot).

## 18. Hermes und Odysseus aufs iPhone (Wunsch von Atze, 20.12.2026)

**Geprüfte Wege, die nicht tragen**
- Kostenloser Dauer-Server bei Hugging Face: laut Doku 2 Kerne und 16 GB frei, schläft nach 48 Stunden; seit Mitte 2026 berichten viele Nutzer im offiziellen Forum, dass Docker-Spaces und CPU Basic für Gratis-Konten gesperrt sind (Doku und Wirklichkeit widersprechen sich). Nicht verlässlich.
- Andere Gratis-Server (Oracle, Google Cloud) verlangen Kreditkarte; Codespaces stoppen nach Leerlauf. Nicht 24/7 und nicht sicher 0 €.
- Hermes direkt auf dem iPhone (Python-App wie a-Shell): ungeprüft, läuft nicht im Hintergrund, Odysseus braucht Datenbank und Server. Nicht geplant.

**Der Weg, der trägt: Nachbau-Verfahren**
Wir übernehmen nicht die Programme, sondern ihr Verhalten, und bauen es als Teile von FLINK-BOT im Browser nach. Das ist genau die Photoshop-Methode des Projekts. Das Gehirn kommt aus der Stufenkette (Abschnitt 17), dazu ein Modell direkt im iPhone 17 Pro (WebGPU vorhanden, 2 GB Probe bestanden).

| Vorbild | Nachbau in FLINK-BOT | Schritt |
|---|---|---|
| Hermes: Skills (SKILL.md) | Fähigkeiten als gespeicherte Anleitungen, per Knopf abrufbar | K35 |
| Hermes: Unteragenten | Teilaufgaben parallel an das Gratis-Gehirn, Ergebnisse zusammenführen | K36 |
| Hermes: Werkzeugsuche, Programm statt Plaudern | Werkzeuge erst bei Bedarf laden; Python im Gerät (Pyodide) | K36 |
| Odysseus: Deep Research | mehrere Suchrunden mit Quellenliste, jede Quelle umhüllt (K7) | K37 |
| Odysseus: ChromaDB-Gedächtnis | Gedächtnis im Gerät (IndexedDB, Suche K6) | K6 |
| Odysseus: Prüfurteil (PASS statt „lief durch“) | Beleg-Hülle (fertig im Kern) | K0 |
| Eigenes Gehirn | kleines Modell im iPhone über WebGPU, ohne Netz und Limit | K13/K38 |

Später, falls ein eigener Rechner dauerhaft läuft: dann die echten Programme dort und FLINK-BOT als Fernbedienung.

## 19. FLINK-BOT 0.6 (20.12.2026)

Eingebaut und im Labor geprüft (mit nachgestellten Anbietern, keine Seitenfehler): Fähigkeiten mit „/name“ (5 eingebaut, eigene per „Neue Fähigkeit: Name: Anleitung“), /recherche (3 Teilfragen parallel, 5 Anfragen, Quellen gesammelt, Ergebnisse als Fremddaten umhüllt), Antwort-Speicher 24 Stunden für gleiche Erstfragen, Klick-Signale unter jeder Antwort mit Steckbrief, Anleitungs-Wächter-Hinweis, Sicherung herunterladen/zurückholen ohne Schlüssel, Bericht-Knopf, Teilen-Eingang über ?text=&url=, Gehirn im Handy (WebLLM 0.2.89, Apache-2.0) als letzte Stufe und eigene Testseite gehirn.html. Auf dem iPhone noch ungeprüft; ob WebLLM auf iOS-Safari läuft, zeigt erst Atzes Test.

## 20. Nachbau-Verfahren an Offline-KI-Apps (PocketPal, Google AI Edge Gallery, Locally AI), 20.12.2026

Beobachtetes Verhalten (aus Atzes eingefügter Übersicht, Quellen dort; Apps selbst nicht installiert):
- Modell einmal im WLAN laden, danach offline und im Flugmodus nutzbar, Daten bleiben im Gerät.
- PocketPal: Modellauswahl mit Größe, Download-Fortschritt, Leistungsmessung, Rollen („Pals“).
- Edge Gallery: Googles Gemma-Modelle, schnell. Locally AI: Kurzbefehle/Siri.
- Grenze: kein aktuelles Wissen, schwächer bei Fachfragen.

Nachbau in FLINK-BOT 0.7 (eigener Code, Labor geprüft):
- gehirn.html: Modellauswahl mit Größe und Passt-Hinweis, Fortschritt, Messfrage mit Wörtern pro Sekunde, „Schon im Handy gespeichert“, Modell löschen, „Als Gehirn für FLINK-BOT verwenden“.
- Neue Modelle laut WebLLM-Liste 0.2.89: Gemma 4 E2B (3,4 GB, Versuch), Qwen 3.5 0,8 B und 2 B, Hermes 3 (Nous Research) 3 B.
- Rollen = Fähigkeiten (0.6). Kurzbefehl/Siri = Teilen-Eingang (0.6), Anleitung folgt.
- Offline-Hülle (sw.js): erst Netz, ohne Netz aus dem Speicher. Vorab-Weiche läuft offline (Labor).
- K28 erledigt für WebLLM: Datei fest im Repo (lib/web-llm-0.2.89.js, Apache-2.0, SHA-256 in lib/web-llm-0.2.89.sha256), kein fremder Server mehr für den Programmteil. Modelldateien kommen weiter von Hugging Face und werden im Handy gespeichert.
- Ungeprüft: ob WebLLM unter iOS-Safari lädt und ob die großen Modelle in Safaris Speichergrenze passen; ob das Modell offline startet.

**Erster echter Test Gehirn im Handy (Atze, 20.12.2026, 17:09):** Gemma 4 E2B lädt auf dem iPhone 17 Pro unter iOS-Safari (158 Sekunden beim ersten Mal). Damit ist bestätigt, dass WebLLM und das größte angebotene Modell dort laufen. Die Antwort auf „Wann wurde die Riemann-Vermutung bewiesen?“ war **falsch** (erfundener Beweis 1859 durch Riemann; richtig: 1859 von Riemann aufgestellt, Beweis von Levent Alpöge mit Claude in Lean 4, veröffentlicht am 20.11.2026, von der Lean- und Mathlib-Gemeinschaft geprüft und bestätigt). Folge: strengere Ehrlichkeitsregel für das Handy-Gehirn, Kennzeichnung „ungeprüft“ in FLINK-BOT, Frage kommt in den Prüfsatz (K15). Das Handy-Gehirn bleibt letzte Stufe; Faktenfragen gehen zuerst an Modelle mit Websuche.

**Lehre (20.12.2026):** Auch Claude hat hier zuerst aus altem Wissen (Stand Juni 2026) falsch korrigiert und „unbewiesen“ behauptet; erst die Websuche zeigte den Beweis vom November 2026. Regel für alle Gehirne, Claude eingeschlossen: Bei Fragen zum aktuellen Stand von Forschung zuerst suchen, nie aus dem Gedächtnis widersprechen. Das Handy-Gehirn ohne Netz darf solche Fragen nur mit „Das weiß ich nicht sicher, frag mich mit Internet“ beantworten. Prüfsatz-Eintrag K15: Riemann-Frage mit Antwort „1859 aufgestellt, 2026 von Alpöge mit Claude in Lean bewiesen“.

## 22. Matroschka-Turm: FLINK-BOT 0.9 (Nachbau-Verfahren über alle Funde, 20.12.2026)

Quellen: Atzes eingefügte Übersicht zu Handy-Modellen Ende 2026 (Zahlen dort ungeprüft), WebLLM-Modellliste 0.2.89 (geprüft), Atzes Gerätetest und Gemma-Test (echt).
Beobachtet: Kleine Handy-Modelle sind stark bei Textarbeit (Übersetzen, Umformulieren, Zusammenfassen, Einordnen) und schwach bei Weltwissen. Cloud-Modelle sind stark bei Wissen und Aktuellem, aber begrenzt. In WebLLM haben die Handy-Modelle ein Gesprächsfenster von 4096 Tokens.

**Der Turm (innen nach außen), jede Frage geht zur passenden Stufe:**
1. Kern ohne KI: Rechnen, Datum, Einheiten, Antwort-Speicher. Sofort, kein Limit.
2. Gehirn im Handy (Gemma 4 E2B, auf Atzes iPhone bestätigt): Textarbeit und Plaudern im Sparmodus zuerst hier; ohne Netz immer hier. Kein Limit, privat.
3. Gehirn im Handy plus freies Wissen: Wikipedia-Auszug (ohne Tageslimit) für Wissens- und Aktuell-Fragen, wenn die Cloud voll ist.
4. Cloud gratis: Gemini mit Google-Suche, dann OpenRouter, Groq. Für Wissen, Aktuelles, Code, Bilder.
5. Eigene Bezahl-Schlüssel (optional) und Überlauf-Ventil (Gemini-App).
Dazu: Webseiten lesen über Jina Reader, sobald ein Link in der Nachricht steht (Inhalt umhüllt, nur öffentliche Seiten); im Sparmodus läuft der Prüfer nur noch bei wirklich schweren Fragen (spart zwei von drei Anfragen).

**Bausteine:** K40 Aufgabenart und Stufenplan im Kern (83/83 Tests, 55/55 Mutanten), FLINK-BOT 0.9 (Labor mit nachgestelltem Handy-Modell: Textaufgabe ohne Cloud-Anfrage beantwortet, Wissensfrage an Cloud, Link gelesen und übergeben, Denk-Abschnitte entfernt, offline Handy, Modell nur einmal geladen), gehirn.html mit 8 Modellen und Prüfsatz aus 10 festen Fragen mit strenger automatischer Bewertung (Labor 10/10 mit Testmodell; echtes Ergebnis kommt von Atzes iPhone).
Ungeprüft: echte Geschwindigkeit und Prüfsatz-Ergebnis von Gemma auf Atzes iPhone; ob Safari das Modell beim App-Wechsel im Speicher hält.

## 23. Lernendes Handy-Gehirn: FLINK-BOT 1.0 Beta (20.12.2026)

**Ehrliche Grenze:** Die Gewichte des Modells lassen sich mit WebLLM im iPhone nicht trainieren (es kann nur antworten, nicht lernen im Sinne von Gewichte ändern). Was die Hugging-Face-Recherche an Lernverfahren gesammelt hatte (Voyager, ReasoningBank, DSPy/GEPA, Holdout-Prüfung, PAL/Programm statt Raten), lässt sich aber ohne Gewichtsänderung im Handy umsetzen. Genau das ist jetzt gebaut:

| Baustein | Vorbild aus der Recherche | Was es bringt |
|---|---|---|
| Lernbuch (K43): Korrekturen („Nein, …“, „Doch, …“, „Falsch, …“), „Merke dir“, 👍/Kopieren als Beispiele | ReasoningBank (aus Fehlern lernen), Voyager (Beispiel-Bibliothek) | Ein Fehler wird nur einmal gemacht. Labor: Riemann-Frage nach Korrektur richtig |
| BM25-Suche im Handy (K6/K44) | Odysseus-Gedächtnis, Mem0 | Lernbuch und frühere Gespräche werden zur Frage gefunden, ohne Netz |
| Rechen-Werkzeug (K45) | PAL, Hermes „Programm statt Plaudern“ | Das Modell schreibt nur die Rechnung, der Kern rechnet exakt; Rechenfehler werden ersetzt |
| Kontext-Packer | LongHorizon-Harness (Kontext verdichten) | Nichts läuft über das 4096-Token-Fenster der Handy-Modelle |
| Selbst-Training auf gehirn.html (K17/K46) | DSPy/GEPA (Anweisungen gegen harte Tests verbessern), Holdout-Splits aus hermes-agent-self-evolution | 5 Arbeitsweisen, eine davon vom Modell selbst verbessert; übernommen wird nur, was auch bei neuen Prüffragen mindestens gleich gut ist |
| Mathebank aus Hugging Face | Atzes Datensatz-Recherche | Mathebench-German (MIT, 750 deutsche Aufgaben), direkt vom Handy geladen (CORS für Atzes Seite gemessen) |
| Vorladen beim Antippen des Eingabefelds | – | Erste Handy-Antwort kommt schneller |
| Trainingsdatei aus dem Lernbuch (JSONL) | Unsloth/TRL-Format | Vorarbeit für echtes Training, siehe unten |

Prüfung: Kern 0.3 mit 97/97 Tests und 74/74 Mutanten (Mutantenprüfung bricht jetzt ab, wenn ein Grundtest rot ist; vorher hätte ein roter Test alle Mutanten falsch als erkannt gezählt). Labor mit nachgestelltem Modell: Rechnen offline exakt, Korrektur gelernt, Erinnerung gefunden, Packer hält 9000 Zeichen, Selbst-Training übernimmt nur Besseres. Auf dem iPhone noch ungeprüft.

**Echtes Training der Gewichte (später, K47, ungeprüft):** Lernbuch-Datei plus freie deutsche Datensätze → LoRA-Training in Google Colab (kostenlose GPU, Unsloth) → Gewichte zusammenführen und mit mlc_llm ins WebLLM-Format wandeln → in einem kostenlosen Hugging-Face-Konto ablegen → gehirn.html lädt „Atzes eigenes Gehirn“. Braucht Atzes Anmeldung bei Colab und Hugging Face (nur er). Erst sinnvoll, wenn das Lernbuch mindestens einige hundert gute Beispiele hat.

**Weitere Feststellung:** Atzes Screenshot zeigt iPhone 17 Pro mit iOS 26.1, der Gerätetest meldete „iOS 18.7“. Safari meldet Webseiten also nicht die echte Version; der Gerätetest sagt das jetzt dazu.

## 24. FLINK-BOT 1.1 Beta: Drive-Ideen im Prüfstand-Verfahren eingebaut (20.12.2026, Abend)

Quelle: Atzes eingefügte Drive-Auswertung (8 Konzepte, 3 bewusst verworfen). Übernommen nach dem Grundsatz „Gewinn belegen statt vermuten“:

| Drive-Idee | Umsetzung in 1.1 | Beleg |
|---|---|---|
| Treppe + Kompetenz-Destillation | Handy antwortet zuerst; sagt es ehrlich „weiß ich nicht sicher“, fragt FLINK-BOT automatisch das Internet-Gehirn. Antworten des Internet-Gehirns kommen als „Antwort des starken Gehirns“ ins Lernbuch, das Handy kann sie danach ohne Netz. 👎 auf eine Handy-Antwort zeigt „Internet-Gehirn fragen und daraus lernen“ (Falsch/Richtig als Gegenbeispiel). Befehl „/stark“. | Labor: unsichere Handy-Antwort → Internet-Antwort → offline danach richtig |
| Lehrer statt Selbst-Verbesserung (Drive: 0,5B-Modell verbesserte sich selbst nicht) | Selbst-Training lässt die Anweisungen vom Internet-Gehirn verbessern (1 Anfrage), nur ohne Schlüssel vom Handy selbst; Holdout-Prüfung bleibt | Labor: Lehrer Gemini, Übernahme nur bei Holdout ≥ Standard |
| Darmok (Aufklappen statt Vollstopfen) | Internet-Gehirn bekommt nur die Regeln, die zur Frage passen | gemessen: Übersetzungsfrage 1.416 statt 2.362 Zeichen Regeln (−40 %) |
| Memento / Fresh Context | Ältere Gesprächsteile gehen nur als 300-Zeichen-Umriss mit, die letzten 8 vollständig | Labor: älteste Nachricht 302 statt 916 Zeichen |
| Klang-Suche (Kölner Phonetik) | Lernbuch, Vergessen und Erinnerung finden auch falsch geschriebene oder diktierte Wörter (Meyer = Maier) | Testfälle der Kölner Phonetik (Müller-Lüdenscheidt 65752682, Wikipedia 3412) |
| Widerrufsschutz | Neuere Korrektur zur gleichen Frage ersetzt die alte; Neuestes zuerst, mit Datum; „Vergiss: Stichwort“ | Tests |
| Anti-Test-Theater: Rotationstest | tests/rotation.js und Reihenfolge-Probe im Selbsttest; Mutantenprüfung bricht bei roten Grundtests ab | 6 Reihenfolgen × 106 Tests bestanden; 90/90 Mutanten |
| Silver Blaze (leere Antwort = Fehler) | war schon da (Beleg-Hülle, „Leere Antwort“ bei Gemini) | – |
| Messbuch (eigener Prüfstand im Alltag) | zählt je Antwort: welches Gehirn, Dauer, echte Eingabe-/Ausgabe-Tokens (aus Gemini- und OpenAI-Antworten) | sichtbar in Einstellungen und im Bericht |

Bewusst nicht gebaut (Drive hat es widerlegt): Selbst-Debatte im selben Modell, zwei Handys per Mikrofon, Geheimschrift als Token-Sparer. Matroschka-Kürzel (Re-Pair) für Anweisungen: erst messen, wenn das Messbuch echte Token-Zahlen hat (K55).
Sparmodus-Änderung: der Prüfer läuft nicht mehr allein wegen langer Nachrichten (spart 2 Anfragen bei langen Texten).

## 25. Selbst-Update: FLINK-BOT 1.2 Beta (Wunsch von Atze: „Update suchen“ und „Update durchführen“)

**Ziel des Bots:** so gut wie Claude. Messbar gemacht als **Claude-Messlatte**: 20 Aufgaben (Rechnen, Logik, Wissen, Sprache, Ehrlichkeit, Anleitungen, Genauigkeit), deren richtige Lösung Claude festgelegt hat, mit strenger automatischer Prüfregel. Jede Regel ist getestet: nimmt die richtige Antwort an und lehnt eine falsche ab (tests/selbst.tests.js, 10/10).

**Ablauf nach der Photoshop-Methode (☰ → 🚀 Selbst-Update):**
1. **Update suchen** – beobachten (Messbuch, Lernbuch, Fehlerzähler, Wissenslücken, Messlatte), recherchieren ohne Tageslimit (neueste WebLLM-Version auf npm, neue Handy-Modelle bei Hugging Face von mlc-ai, Modelle in der eingebauten Programmversion), beschreiben (Stärken, Schwächen mit Zahlen) und planen.
2. **Update durchführen** – erledigt selbst, was es selbst kann:
   - Messlatte im Handy messen,
   - Arbeitsweise trainieren (Lehrer = Internet-Gehirn, Holdout-Prüfung, Mathebank aus Hugging Face),
   - Wissenslücken mit Wikipedia schließen (nur wenn der Artikel zur Frage passt, mit Quelle im Lernbuch),
   - größeres Handy-Modell herunterladen und gegen die Messlatte testen (nur übernommen, wenn besser),
   - neue Fähigkeit aus Atzes Korrekturen vom Lehrer schreiben lassen.
3. Was es nicht selbst kann, wird sauber übergeben: **„Braucht dich“** (z. B. kostenloser Schlüssel, mit Schritten) und **„Braucht Claude“** (Programm-Änderungen) mit Knopf **„Auftrag für Claude kopieren“**.
4. **Sicherheitsnetz:** Vor jedem Update werden die betroffenen Daten gesichert; „Letztes Update rückgängig“ holt alles zurück. Der Bot ändert nie seinen eigenen Programmcode, nur Einstellungen, Regeln, Wissen, Fähigkeiten und Modellwahl. Programm-Änderungen bleiben bei Claude mit Tests.

**Tiefen-Recherche „/tief“:** 4 Teilfragen mit Websuche, liest die 3 besten Quellen selbst (Jina Reader), sucht Lücken und Widersprüche, zweite Runde, Bericht mit „Unsicher oder umstritten“, „Offene Fragen“ und Quellenliste. Etwa 8 bis 10 Anfragen.
**Photoshop-Methode als Fähigkeit „/nachbau“:** beobachten (2 bis 3 beste Lösungen mit Link), Verhalten beschreiben, aus der Beschreibung eigene Lösung bauen, kleinen Test nennen.

**Labor (nachgestelltes Modell und nachgestellte Dienste):** Plan mit 5 eigenen Schritten, einem für Atze, zwei für Claude; Durchführung: Messlatte 17/20, Training übernommen, 1 Wissenslücke geschlossen, größeres Modell 18 statt 17 übernommen, Fähigkeit „/datum“ vom Lehrer; Rückgängig stellt alles wieder her; Tiefen-Recherche mit 4 Teilfragen und 3 selbst gelesenen Quellen. Auf dem iPhone noch ungeprüft.
**Echter Fund der Update-Suche schon jetzt:** Bei Hugging Face liegt „mlc-ai/LFM3-1.7B-q4f32_1-MLC“ (20.11.2026), das die eingebaute WebLLM-Version 0.2.89 noch nicht kennt; npm meldet 0.2.89 als neueste Version (gemessen 20.12.2026).
**Ehrliche Grenzen:** Ein 2-bis-4-Milliarden-Modell im Handy wird Claude nicht überall erreichen (Weltwissen, lange Programme). Das Gesamtsystem kommt näher: Handy, Lernbuch, Werkzeuge und Internet-Gehirne zusammen. Die Messlatte zeigt den Abstand ehrlich.

## 26. Team aus zehn Experten in einer Instanz: FLINK-BOT 2.0 Beta (Wunsch von Atze)

**Aufbau (team.js, eigene Datei, 11/11 Tests):** Der 🧭 Dirigent plant (mit Internet-Gehirn bei großen Aufgaben, sonst Regelwerk ohne Anfrage) und verteilt an 🧠 Gedächtnis (Lernbuch, frühere Gespräche, Klang-Suche), 🔎 Rechercheur (Websuche und liest die beste Quelle selbst), 🧮 Rechner (exakt), 💻 Programmierer (schreibt Python, führt es im Handy aus, liest den Fehler und verbessert einmal), 🎨 Gestalter (ganze Webseite oder App als eine Datei), 🧪 Nachbauer (Photoshop-Methode), 🗳 Rat der Unabhängigen (drei getrennte Versuche, Mehrheit), ✍️ Schreiber (Atzes Stil) und 🛡 Prüfer (harte Prüfungen plus Modell, höchstens eine Überarbeitung; fehlt das exakte Rechenergebnis, hängt er es selbst an).

**Warum so und nicht als Gespräch der Rollen:** Atzes Drive hatte belegt, dass ein Modell, das im selben Chat mehrere Rollen spielt, schlechter wird als getrennte Versuche. Darum arbeitet jeder Experte mit frischem Kopf und sieht nur die gemeinsame **Tafel** (Ergebnisse der anderen, gekürzt mit dem Kontext-Packer), und der Rat nutzt getrennte Versuche mit Mehrheit.

**Was es zusätzlich kann:**
- **Team-Tafel live im Chat:** Atze sieht, welcher Experte gerade arbeitet und was er herausgefunden hat.
- **Große Aufgaben gehen automatisch ans Team** (abschaltbar), sonst „/team Aufgabe“.
- **Team ohne Internet:** alle Experten laufen dann im Handy-Gehirn, ohne Tageslimit.
- **Das Team wächst:** „Neuer Experte: Name: Aufgabe“ legt eigene Experten an; der Dirigent setzt sie ein, wenn sie passen. Entlassen in den Einstellungen.
- **Rat im Alltag:** kurze Fragen an das Handy-Gehirn dreimal getrennt beantworten; sind sich die Versuche uneinig, sagt es ehrlich „weiß ich nicht sicher“ und die Treppe holt das Internet-Gehirn. Eingeschaltet wird der Rat vom Selbst-Update nur, wenn er die Claude-Messlatte nachweislich besser schafft.
- **Vorab-Weiche** versteht jetzt auch „Wie viel sind 15 Prozent von 80 Euro?“ (gefunden beim Team-Labortest).

**Labor:** Teamlauf mit Internet: 6 Experten, Programmierer-Ausgabe, 1 gelesene Quelle, 5 Anfragen; automatischer Teamlauf bei großer Aufgabe; Teamlauf ohne Internet komplett im Handy; neuer Experte im Team (11); Rat 3 von 3. Kern 0.5: 110/110 Tests, 97/97 Mutanten, 6 Reihenfolgen. Auf dem iPhone noch ungeprüft; Python im Handy braucht beim ersten Mal Internet (Pyodide wird geladen).

## 27. Der Erfinder (11. Experte, FLINK-BOT 2.1 Beta)

Für Aufgaben ohne bekannten oder recherchierbaren Lösungsweg. Aufruf „/erfinde Aufgabe“ oder automatisch bei Wörtern wie „erfinde“, „neue Idee“, „gibt es noch nicht“. Ablauf aus Atzes Drive-Ideen zusammengesetzt (Alchemie-Motor, DAVINCI-Richtungszwang, MOOSE-Felder, TRIZ) und mit der Team-Tafel verbunden:
1. **Zerlegen:** Ziel, Hindernis, Widerspruch („X soll besser werden, ohne dass Y schlechter wird“), vorhandene Bausteine von der Tafel (Gedächtnis, Recherche).
2. **Drei getrennte Denkrichtungen** (je eine eigene Anfrage mit hoher Kreativität, keine Schein-Debatte): Alchemie (Bausteine so kombinieren, dass einer liefert, was der andere braucht), Lösung aus einem fremden Gebiet, Widerspruch auflösen (nach Zeit, Ort, Teil trennen, umkehren, Störendes nützlich machen).
3. **Jede Idee in vier Pflichtfeldern:** Idee, Warum, Mechanismus (nur mit bekannten Fakten), kleinster Test in einem Tag.
4. **Logik-Gutachter:** Note 1 bis 5 je Idee (Naturgesetze, Fakten, lückenloser Mechanismus, machbarer Test), dann Verbindung der zwei besten zu einer neuen Lösung.
5. Danach Schreiber und Prüfer wie bei jedem Teamlauf.
Grenze: Der Erfinder findet neue Verbindungen aus bekanntem Wissen; ob eine Idee wirklich funktioniert, zeigt erst der kleinste Test in der echten Welt.
Tests: team.tests.js 12/12 (drei getrennte Richtungen mit hoher Kreativität, Logik-Prüfung auf der Tafel).

## 28. Umbau mit dem Stift: FLINK-BOT 2.2 Beta

✏️ oben in FLINK-BOT → Kreis um irgendein Element malen → Wunsch schreiben → FLINK-BOT baut sich um → „Behalten“ oder „Rückgängig“.
- Erkennung: Mittelpunkt des Kreises, das Element, dessen Größe am besten zum Kreis passt, eindeutiger CSS-Wähler.
- Umbau durch das Internet-Gehirn als festes JSON (Aussehen, Texte, Verstecken, „braucht Programmierung“); ohne Schlüssel einfache Regeln (größer, kleiner, fett, Farben, Hintergrund, rund, weg damit).
- **Sicherheit (K65, Kern 0.6, 112/112 Tests, 102/102 Mutanten):** nur Aussehen und Texte, nie Programmcode; keine externen Adressen (url, @import), keine Skripte; Stift, Menü und Kopfzeile können nicht versteckt werden; jeder Umbau einzeln rückgängig, alle zurücksetzbar; Notfall: Website mit „?umbau=aus“ öffnen.
- Wünsche, die neues Verhalten brauchen, sammelt FLINK-BOT als „Umbau-Auftrag für Claude“ (Knopf in den Einstellungen).
Labor: gemalter Kreis um den Titel → „größer, blau, ATZES BOT“ → umgebaut und nach Neuladen erhalten; Regel-Umbau ohne Schlüssel; Rückgängig und Notfall-Schalter funktionieren.


### 28a. Änderung in 2.3 Beta: Stift entfernt, Screenshot-Wunsch statt Kreis

Atze fand den Stift zu kompliziert. Neu: Menü ☰ → „📸 Änderungswunsch“ → Screenshot wählen → mit dem Finger markieren → Wunsch in eigenen Worten schreiben. Dann entweder „Selbst umbauen lassen“ (Gemini/OpenRouter sieht das markierte Bild plus eine Liste der sichtbaren Elemente; Ergebnis läuft durch dieselbe Sicherheitsprüfung wie vorher, nur Aussehen und Texte) oder „Bild und Wunsch an Claude schicken“ (Teilen-Menü bzw. Kopieren und Download). Ohne Internet-Gehirn gibt es keinen Selbst-Umbau aus Bildern; das wird ehrlich gesagt. Notfall bleibt `?umbau=aus`; der Menü-Knopf ist gegen Verstecken geschützt. Lab-getestet (112/112, 102/102 Mutanten, 12 Selbst-Tests), auf dem iPhone noch ungeprüft.

### 28b. 2.4 Beta: ruhiges Dunkel-Design

Atze zeigte Bilder einer anderen App (reines Schwarz, runde Knöpfe, Eingabe als Pille, Kacheln, großes Menü) und wollte diesen Look. Nachbau nach Beschreibung, mit eigenem Code und eigenen Symbolen: schwarzer Grund, blauer Akzent, Begrüßung nach Tageszeit (Name optional in den Einstellungen), 8 Kacheln (Team, Erfinder, Recherche, Handy-Gehirn, Selbst-Update, Änderungswunsch, Meine Seiten, Einstellungen), Eingabe als Pille mit weißem Senden-Knopf, Menü mit großen Einträgen und blauem „Neu“-Knopf. Nur Aussehen, keine Funktion geändert.

### 28c. Gesamttest (gesamttest.html)

Eine Seite, ein Knopf: Kern (112 + Reihenfolge-Probe), Selbst-Update (12), Team/Erfinder (12), alle Dateien erreichbar inkl. Prüfsumme des Handy-KI-Programms, App-Probelauf in unsichtbarem Rahmen (nichts wird gespeichert), Gerätedaten. Ergebnis lässt sich kopieren. Nur im Labor möglich: Mutanten (102) und Syntax-Wächter. Hardware-abhängig bleiben: Gehirn-Prüfsatz und Gerätetest mit Verbindungen.

### 28d. Absturz-Wächter für das Handy-Gehirn (20.12.)

Atze öffnete die Gehirn-Seite im kleinen Fenster der Claude-App (Stromsparmodus an): beim Laden von Gemma aus dem Speicher (5 %) stürzte die Seite ab und lud neu („wiederholt ein Problem aufgetreten“). Vermutung: zu wenig Arbeitsspeicher in diesem Fenster; früher lief Gemma auf demselben iPhone. Noch nicht belegt. Neu: gehirn.html merkt sich das Laden (`fb_ladeflag`), erkennt beim nächsten Öffnen den Absturz, zählt ihn (`fb_absturz_n`), zeigt eine Warnung und nennt den Weg über das Home-Bildschirm-Symbol und die Kachel „Handy-Gehirn“; der Bericht nennt die Umgebung (Browser / Home-Bildschirm-App / Fenster in einer App). Offen: dasselbe Wächter-Prinzip in FLINK-BOT selbst (lokalStart).

### 29. Ehrlicher Stand 20.12.2026 abends (Seite `stand.html`, Daten `stand.json`)

Vier Fassungen (für Gemini, für Laien, für KI-Forscher, maschinenlesbar) und der Vergleich Morgenplan gegen heute.
Zahlen aus plan.json: Plan vom Morgen 68 Punkte (36 Meilensteine, K0–K31 = 32), davon 48 gebaut und 20 offen; darüber hinaus 37 Punkte (32 gebaut, 5 offen); gesamt 80 von 105 gebaut. „Gebaut“ = im Labor und im Gesamttest geprüft, nicht zwingend mit echten Gehirnen am iPhone bestätigt.
Urteil: Funktionsumfang über dem Morgenplan, Ziel „wie Claude Max für 0 €“ nicht erreicht und nicht gemessen (Messlatte nie auf dem iPhone gelaufen).

### 30. FLINK-BOT 3.0 Beta: radikal einfach (Kehrtwende 20.12. abends)

Atzes Vorgabe: Jeder neue Chat soll ihn so verstehen und so arbeiten wie Claude in der Projekt-Unterhaltung. Recherche macht er von außen. Der Bot soll Ideen umsetzen und Lösungen finden, wo keine sind. Hoch effizient, super einfach, schönes reduziertes Design.
Umsetzung: neuer Standardmodus „einfach“ (`fb_einfach`, Schalter „Alle Werkzeuge einblenden“ in den Einstellungen bringt alles zurück, nichts wurde gelöscht). Startbildschirm: Begrüßung plus drei Knöpfe (Idee, Bau mir etwas, Komme nicht weiter). Menü nur: Neu, Meine Werke, Einstellungen. Einstellungen nur: Schlüssel (Gemini, OpenRouter, Groq), „So verstehe ich dich“, Name. Neue Systemanweisungen UMSETZEN und LÖSEN. Standardwissen über Atzes Arbeitsweise (nur Arbeitsstil, nichts Privates) wird beim ersten Start angelegt, wenn das Gedächtnis leer ist. Ideen und ungelöste Probleme schalten den Erfinder automatisch ein (`FBTeam.ideeAufgabe`, 13 Team-Tests).
Grenze: Der Stil ist übertragbar, die Denkqualität nicht. Sie hängt vom antwortenden Gratis-Gehirn ab.

## 32. Post (3.2 Beta, 21.12.2026)
Anlass: Atze will Kontakt zwischen FLINK-BOT und kommerziellen KIs (Claude/ChatGPT) mit Drive in der Mitte, ohne Anmeldung. Befund: Claude-Max- und ChatGPT-Abos lassen sich für Fremd-Apps nicht freischalten (Anthropic verbietet es seit Feb 2026; ChatGPT-Anmeldung nur für gelistete Partner). Lösung ohne Konto und ohne Kosten: Fenster „📬 Post“.
- Eingang: `post/eingang.json` (von Claude im Repo gepflegt, nur Text, wird nie ausgeführt, nicht an den Schwarm gegeben), gelber Punkt bei Neuem.
- Ausgang: Paket (Frage + optional letzte Frage/Antwort, Schlüssel-Muster entfernt) als Textdatei über das Teilen-Menü (Claude, ChatGPT, Drive) plus Zwischenablage.
- Rückweg: eingefügte Antwort wird als gekennzeichnete Nachricht in den Chat gelegt.
- Offen: K79 Lehrer-Schleife (Antworten starker KIs als Vorlage für ähnliche Fragen nutzen), K80 Wächter-Aufgabe (Claude liest Post regelmäßig; kostet Abo-Kontingent, nur mit Freigabe), K81 OpenRouter-Ein-Tipp-Anmeldung (iPhone-Rückkehr in den Home-Bildschirm-Modus unsicher).
- 3.3 Beta: fester Zettel-Aufbau (Nr Z-JJJJMMTT-hhmmss, Von, An, Auftrag Prüfen/Besser machen/Lösung finden/Umsetzen, Stand, Antwortregel „ANTWORT AUF <Nr>“), damit auch Gratis-KIs ohne Vorwissen antworten können. Zettel-Liste ⏳/✅; eingefügte Antwort hakt den passenden Zettel ab. Drive-Ordner „FLINK-BOT Post“ als Briefkasten angelegt (21.12.). Ziel bleibt: läuft mit Gratis-KIs oder ganz allein.
- 3.4 Beta: 📒 Auftragsbuch. KIs geben FLINK-BOT Fleißarbeit (Block „AUFTRAG AN FLINK-BOT“, eingefügt von Atze, oder von Claude in `post/auftraege.json`). FLINK-BOT arbeitet beim Öffnen bis zu 3 Aufträge mit dem Schwarm ab (abschaltbar), Ergebnis als Datei „FLINK-BOT-Ergebnis-A-…“ zurück. Jeder Zettel erklärt der Empfänger-KI, wie sie Aufträge gibt. Nur Text, nichts wird ausgeführt; Schlüssel-Muster werden entfernt; 3 Fehlversuche → ⚠️. Offen: K82 vollautomatischer Rückweg (bräuchte einen eigenen Briefkasten-Dienst; nur mit Atzes Ja, weil öffentlich und mit Konto).
- 3.5/3.6 Beta (21.12.): ☁️ Google-Verbindung (eigenes Google-Cloud-Projekt „FLINKBOT“, Bereich drive.file, Token nur im Gerät, nie in Sicherungen, ~1 h gültig). Chat: „Leg … (als PDF/Dokument) in den Drive“ (eigener PDF-Schreiber), Ordner „FLINK-BOT Ablage“. 📡 Funk: Google-Dokument „FLINK-BOT Funk“, das FLINK-BOT anlegt; „Frag Claude/ChatGPT/Gemini: …“ schreibt einen Zettel hinein, Antworten (ANTWORT AUF Z-…) holt FLINK-BOT jede Minute von selbst in den Chat; AUFTRAG-Blöcke im Funk landen im Auftragsbuch, Ergebnisse gehen zurück in den Funk. Musterblöcke im Kopf und Blöcke in eigenen Zetteln werden ignoriert; höchstens 20 Funk-Aufträge pro Tag. Fehlt die Docs-Schnittstelle, schreibt FLINK-BOT über einen Umweg (ganzes Dokument neu).

## 33. Werkbank: FLINK-BOT ohne Oberfläche (3.7 Beta, 21.12.2026)
Atzes Ziel (bindend): FLINK-BOT ist der gemeinsame KI-Assistent für Claude, ChatGPT und Gemini, alle über Atzes Google Drive verknüpft. Atze steuert die KIs, die KIs geben FLINK-BOT Arbeit.
- **Funk** = Google-Dokument „FLINK-BOT Funk“ (Briefkasten, Blöcke: AUFTRAG AN FLINK-BOT, ANTWORT AUF Z-…, === FLINK-BOT ERGEBNIS/ZETTEL ===, ⏳ IN ARBEIT, ↪ WEITER ANS HANDY).
- **Werkbank** = Google Apps Script (`werkbank/Werkbank.gs` + `Schwarm.gs` = Kopie von schwarm.js), Zeittrigger alle 5 Min., höchstens 3 Aufträge pro Takt und 40 pro Tag, 4,5 Min. Zeitbudget, Sperre gegen Doppellauf. Schwarm wie in der App (3 Gehirne parallel per fetchAll, Zusammenführen, Bestenliste in Skript-Eigenschaften). Alle voll oder kein Schlüssel → Kopie „An: Handy“. Reservierung „IN ARBEIT“ vor der Arbeit, nach 30 Min. frei. Schlüssel nur in Skript-Eigenschaften. Bereich drive.file + external_request + scriptapp. Google-Cloud-Projekt FLINKBOT (558344465272), damit App und Werkbank dieselben Dateien sehen (ungeprüft, im Echtbetrieb prüfen).
- **iPhone-Eingang**: doPost/doGet mit Geheimwort (nur nach Bereitstellung als Web-App) → Kurzbefehl/Aktionstaste (K83, noch einzurichten).
- **App 3.7**: nimmt „An: Handy“ sofort, andere Funk-Aufträge erst nach 6 Min. (wenn eine Werkbank da ist), reserviert vor der Arbeit.
- Labor: `tests/werkbank.tests.js` 32/32 (Apps Script nachgebaut), App-Funk-Test 21 Prüfpunkte grün. Echtbetrieb noch ungeprüft.
- Jailbreak-Methoden: abgelehnt (Atzes Geräte- und Kontosicherheit); stattdessen offizielle Kurzbefehle/Aktionstaste.

## 34. Grundlegende Arbeitsmethode: Learning by doing, Improving by doing (Atze, 21.12.2026, bindend)
- Alle KIs arbeiten so sparsam wie möglich und lassen FLINK-BOT so viel Arbeit wie möglich machen. Damit wird er gleichzeitig benutzt, getestet und weitergebaut.
- Jedes Ergebnis wird kurz geprüft; Bewertung als Zeile `NOTIZ ZU <Nr>: gut | teils | schlecht – Grund` im Funk.
- Wiederholte Schwächen werden zu Bauaufträgen (Photoshop-Methode: prüfen, bauen, nur Besseres behalten).
- Offen: K84 Werkbank und App lesen die NOTIZ-Zeilen selbst und buchen sie in die Bestenliste (FBSchwarm.rueckmeldung), damit der Schwarm von selbst die besseren Gehirne wählt.

## 35. Die Armee: FLINK-BOT als Agent für Agenten (Plan, Atze 21.12.2026)
Auftrag von Atze: so viele Ideen wie möglich, jedes Bauteil mit der Photoshop-Methode neu durchdenken, das größtmögliche Optimum für 0 € auswählen, danach gemeinsam bauen.
Ziel: Claude, ChatGPT und Gemini (bezahlt oder gratis) geben Fleißarbeit an FLINK-BOT ab. Er liefert geprüft und ehrlich beschriftet, kostet nichts und lernt aus jedem Auftrag.

### 35.1 Was die Prüfung der Grenzen ergeben hat (Anbieter-Seiten, 21.12.2026)
- **Die Währung bei 0 € sind Anfragen pro Tag, nicht Geld.** OpenRouter: Gratis-Modelle 20 pro Minute und 50 pro Tag; 1.000 gibt es erst nach einem Guthaben-Kauf (also nicht 0 €). Zusätzliche Konten bringen laut OpenRouter nichts, die Grenzen gelten global. Gemini-Gratis: Grenzen gelten pro Projekt, Tageswerte springen um Mitternacht (US-Pazifik) zurück, und Google hat Gratis-Kontingente einzelner Modelle schon gekürzt. Cloudflare Workers AI: 10.000 „Neurons“ pro Tag (grob 15 bis 25 Antworten), einzelne schwere Modelle seit 28.07.2026 nur noch bezahlt. Folge: Cache, Sammelbestellung, Kaskade und Tagesbudget sind der Kern, keine Kür.
- **Datenschutz der Gratis-Gehirne.** Gratis-Gemini-API: Google darf Eingaben zur Produktverbesserung nutzen und rät, nichts Sensibles oder Persönliches einzugeben. Für EWR/Schweiz/Großbritannien stehen in der Fassung vom Oktober 2025 die Regeln der Bezahl-Dienste auch für das Gratis-Kontingent. Ob das für Atzes Konto gilt und ob die Fassung noch aktuell ist, ist vor Vertrauen zu prüfen. Andere Gratis-Anbieter: ungeprüft. Darum bleibt die Privat-Schleuse (A8) Pflicht.
- **Abkürzungen, die wir nicht nehmen.** GitHub Actions als Gratis-Rechner (die Bedingungen schließen serverlose Nutzung aus); mehrere Konten gegen Limits; Abo-Login (Claude Max/ChatGPT) in Fremd-Apps; Jailbreak.
- **Anschlüsse der großen KIs.** Claude kann einen eigenen Connector (Remote-MCP) bekommen, im Gratis-Tarif aber nur einen; der Server muss öffentlich erreichbar sein (Standard-Port) und kann feste Zugangsdaten im Header prüfen. OpenAI nennt für die Drive-App Rechte zum Lesen und zum Erstellen/Ändern von Dateien (in Atzes Konto ungeprüft). Gemini: Schreibzugriff ungeprüft. Folge: Drive bleibt der Weg für alle, MCP wäre Stufe 2 (O5).
- **Vorbild A2A (Google, heute Linux Foundation):** öffentliche Visitenkarte (`/.well-known/agent.json`) und Aufgaben mit Zuständen submitted, working, input-required, completed, failed, canceled. Wir bauen die Textfassung davon.
- **Kaskaden und Routing.** Das FrugalGPT-Paper meldet bis zu 98 % gesparte Kosten bei gleicher Genauigkeit (bezahlte APIs, 2023, Höchstwert). Für uns zählen gesparte Anfragen. Zusage gibt es keine, nur Messung.

### 35.2 Die Armee besteht aus Funktionen, nicht aus Persönlichkeiten
Späher (O1), Schreiber (Schwarm), Prüfer (A4, A6, A7, A11), Rechner (A7), Archivar (A9, A12), Quartiermeister (A9), Wächter (A8), Dolmetscher (A1), Feldwebel (A3: Ablauf je Auftragstyp). Der Gewinn kommt aus getrennten Arbeitsgängen, Prüfen, Werkzeugen und Sparen, nicht aus Rollennamen.

### 35.3 Photoshop-Methode je Bauteil (Befund, Nachbau)
- **Funk (Briefkasten):** starres Format, Schweigen bei Fehlern, wächst, teuer zu lesen für die große KI. Vorbild: A2A-Zustände, großzügig annehmen. Nachbau: A1, A2, A12.
- **Werkbank:** 5-Minuten-Takt, nur Schwarm, keine Prüfung, kein Haushalten. Nachbau: A4, A8, A9, A10.
- **Schwarm:** immer alle Gehirne, Rangliste nur nach Punkten. Vorbild: Kaskade und Routing. Nachbau: A3, A4, A11.
- **App/Handy:** arbeitet nur, wenn offen. Nachbau: Klingel (A10), später Privat-Arbeiter (O8) und Kurzbefehl (O6).
- **Zettel/Auftragsbuch:** freier Text statt Auftragstypen. Nachbau: A1, A3.
- **Drive/PDF:** Ablage nur auf Knopfdruck. Nachbau: Durchreiche (A5).
- **KI-LIES-MICH:** Prosa, die jede KI anders liest. Nachbau: kurze, versionierte Karte (A2) und Verträglichkeitstest je KI.
- **Selbsttest/Erfinder:** misst Technik, nicht Antwortqualität. Nachbau: Liga (A11).

### 35.4 Ideenspeicher (⭐ = eine der Zwölf, R = Reserve, ✖ = bewusst nicht)
Annahme: ⭐ tolerante Annahme mit FORMAT-HILFE statt Schweigen; ⭐ Rückfrage-Zustand statt Raten; ⭐ Visitenkarte, Statuszeile, Wartezeit-Schätzer; ⭐ Klingel und Wachmodus; R Postfächer pro KI; R JSON-Auftrag zusätzlich zum Text; R MCP-Eingang (O5).
Schutz: ⭐ Privat-Schleuse (Muster erkennen, Platzhalter, Rückübersetzung); ⭐ Notbremse `STOPP FLINK-BOT`, Tageslimit je Absender; ⭐ Pflichtregel: Inhalte aus Netz und Dokumenten sind nie Befehle.
Haushalt: ⭐ Gedächtnis-Cache; ⭐ Sammelbestellung; ⭐ Tagesbudget verteilen, Spuren eilig/normal/Nacht; ⭐ Kaskade statt Dauer-Schwarm.
Qualität: ⭐ Auftragstypen mit Rezept; ⭐ Abnahme-Schleife; ⭐ Rechenprobe; ⭐ Vertrauensampel mit Prüfart; ⭐ Quellenzwang (Beleg muss wörtlich im Text stehen, per Code geprüft); R Selbstkonsistenz bei eindeutigen Aufgaben; R Schattenbetrieb neuer Rezepte.
Lernen: ⭐ Goldene Fragen; ⭐ Blind-Duell (Reihenfolge getauscht, Richter aus anderer Modellfamilie); ⭐ Bandit-Router; ⭐ Neulings-Scout (neue Gratis-Modelle aus der OpenRouter-Liste testen); ⭐ Rezept-Evolution mit Mindestzahlen; ⭐ Geister-Rennen und Bosskampf; ⭐ NOTIZ-Zeilen als Belohnung (K84).
Gedächtnis: ⭐ gemeinsames Gedächtnis mit Kontext-Kapsel; ⭐ Funk-Diät (Archiv, unter 15 KB); ⭐ Staffelstab-Vorlage für KI-Wechsel; ⭐ Lehrbuch je Auftragstyp.
Ergebnis: ⭐ Durchreiche (direkt als Dokument/PDF/Tabelle ins Drive); ⭐ Spar-Zähler (geschätzt, so beschriftet).
Reserve (Welle D, jeweils mit Atzes Ja): O1 Späher (Web und freie Quellen-APIs vorkauen); O2 Dokument-Vorkauer (braucht Lese-Recht auf Drive); O3 Dreier-Rat (dieselbe Frage an alle drei KIs, Widersprüche markieren); O4 Wächter (geplanter Claude-Lauf, verbraucht Abo); O5 Werkbank 2 auf Cloudflare Workers (immer an, MCP-Eingang, neues Konto nötig); O6 Kurzbefehl/Aktionstaste; O7 Nachtschicht mit großem Offline-Modell (Computer und Konto nötig); O8 Handy-Gehirn als Privat-Arbeiter; O9 Zerlegen großer Aufträge.
Nicht bauen: ✖ GitHub Actions als Rechner; ✖ mehrere Konten gegen Limits; ✖ Abo-Login in Fremd-Apps, Jailbreak; ✖ von KI geschriebenen Code in Apps Script mit Drive-Rechten ausführen (Ausführen nur in der Handy-Sandbox); ✖ Werkbank ändert ihren Code selbst (Lader 2, Atzes Entscheidung 21.12.2026: holt nur Fassungen aus werkbank/freigabe.json im Repo und prüft jeden Fingerabdruck; Abschalten jederzeit mit Skript-Eigenschaft LADER = fest); ✖ Persönliches ins Gedächtnis.

### 35.5 Die Zwölf (mit Messlatte)
**Welle A: sicher und zuverlässig**
- **A1 Annahmestelle.** Nimmt Aufträge großzügig an (Kopfzeilen-Varianten, deutsch/englisch, Markdown, JSON). Kaputtes Format: Antwort `❓ FORMAT-HILFE` mit richtigem Beispiel, einmal pro Auftrag. Rückfrage: `❓ RÜCKFRAGE AN <Absender>`. Zustände wie A2A: eingereicht, in Arbeit, Rückfrage, fertig, fehlgeschlagen, abgebrochen (`ABBRUCH <Nr>`), abgelehnt (mit Grund). Doppelte werden erkannt. Messlatte: 30 absichtlich schlampige Aufträge, mindestens 27 richtig verstanden, jeder kaputte bekommt Hilfe statt Schweigen.
- **A8 Privat-Schleuse.** Vor jedem Cloud-Aufruf: E-Mail, Telefon, IBAN, Kartennummern, Schlüsselmuster und Atzes Sperrwörter (Skript-Eigenschaft, nie im Repo) werden durch Platzhalter ersetzt und im Ergebnis zurückübersetzt. `Privat: ja` geht nie an Cloud-Gehirne. Ergebnis trägt `Datenschutz: 🟢/🟡/🔴`. Grenze: Namen ohne Sperrwort werden nicht sicher erkannt. Messlatte: 40 Testtexte mit eingebauten Mustern, alle erkannt, nichts davon im Aufruf.
- **A9 Haushalt.** Gedächtnis-Cache (normalisierte Frage plus Typ, nicht für Privates und Zeitabhängiges), Sammelbestellung (bis 5 kleine gleichartige Aufträge in einer Anfrage), Tagesbudget je Gehirn über den Tag verteilt, Spuren eilig/normal/Nacht, Notbremse `STOPP FLINK-BOT` oder `PAUSE BIS <Zeit>`, Tageslimit je Absender. Messlatte: 100 Aufträge mit 30 % Dubletten brauchen höchstens 70 Anfragen; 5er-Pakete sparen mindestens die Hälfte.
- **A2 Visitenkarte und Status.** `flinkbot/agent.json` (öffentlich, nichts Privates): Auftragstypen, Format, Grenzen, Zeiten, Ehrlichkeits-Etiketten, Regeln für KIs. Dazu eine Statuszeile im Funk-Kopf, bei jedem Takt erneuert: Warteschlange, geschätzte Wartezeit, freie Gehirne, Tageszähler. Wartezeit aus dem Verlauf (Median je Typ). Messlatte: nach 20 echten Aufträgen liegt die Schätzung in 8 von 10 Fällen nicht mehr als 50 % daneben.
- **A10 Klingel und Wachmodus.** `doGet` mit `ring` löst nur einen Lauf aus (liefert nur „ok“, kein Inhalt, höchstens 1 Lauf pro Minute). KIs mit Web-Abruf und später ein Kurzbefehl können klingeln. Takt: Ruhe 10 Minuten, nach Aktivität 30 Minuten lang jede Minute, nachts 15 Minuten, immer innerhalb der 90 Minuten Trigger-Zeit pro Tag (Leerlauf-Lauf unter 2 Sekunden). Braucht einmal „Als Web-App bereitstellen“ durch Atze. Messlatte: Zeit von Auftrag bis Ergebnis (Median) vorher/nachher.

**Welle B: besser und sparsamer**
- **A3 Speisekarte.** Feste Auftragstypen mit abgestimmtem Rezept, Standard-Prüfregeln und bestem Gehirn: ENTWURF, VARIANTEN, ZUSAMMENFASSEN, GEGENLESEN, TESTFRAGEN, UMFORMEN, ÜBERSETZEN, RECHNEN, FREI. Messlatte: je Typ 5 Goldene Aufträge.
- **A4 Abnahme-Schleife.** Der Auftrag darf `Prüfregeln:` enthalten (Wortzahl, muss/darf nicht enthalten, Format Liste/Tabelle/JSON, Anzahl, Sprache). Der Code prüft; bei Fehlern bis zu 2 Nachbesserungen mit konkretem Fehlerhinweis. Etikett `Abnahme: 4/4 ✅` oder `3/4 ⚠️ (Regel 2 verfehlt)`. Ist das Abnehmer-Prinzip, nur eine Ebene tiefer. Messlatte: Anteil bestandener Regeln vor/nach der Schleife.
- **A7 Rechenprobe.** Eigener sicherer Rechenausdruck-Auswerter (kein `eval`). Das Gehirn schreibt Rechnungen als `[[RECHNE: …]]`, der Code setzt das Ergebnis ein; weicht eine Zahl im Text ab, wird nachgebessert. Messlatte: Auswerter mit 50 Aufgaben (Prozent, Zins, Einheiten) fehlerfrei; Gewinn gegenüber Raten später mit echten Gehirnen messen.
- **A6 Vertrauensampel.** 🟢 gerechnet oder belegt (Beleg wörtlich im Text gefunden) oder Duell gewonnen und Abnahme bestanden; 🟡 Abnahme bestanden, sonst nichts geprüft; 🔴 Abnahme verfehlt oder unsicher, die große KI muss prüfen. Jedes Etikett nennt die Prüfart. Es sagt, wie geprüft wurde, nicht dass es wahr ist.
- **A5 Durchreiche.** Auftrag mit `Ablage: Dokument|PDF|Tabelle` und optional Ordner: FLINK-BOT legt das Ergebnis direkt im Drive an (nur eigene Dateien). Im Funk stehen nur Kurzfassung, Link, Ampel und Abnahme. Die große KI muss den Volltext weder schreiben noch abtippen. Spar-Zähler: abgelegte Zeichen geteilt durch 4, als „geschätzt“ beschriftet.

**Welle C: lernt**
- **A11 Liga.** Goldene Fragen je Typ (Referenzantworten der großen KIs, `GOLD ZU <Nr>`), Blind-Duelle, Rangliste je Gehirn, Rezept und Typ, Bandit-Router, Kaskade (billigstes Gehirn zuerst, Abnahme entscheidet), Neulings-Scout (höchstens 5 Anfragen pro Tag für neue Gratis-Modelle), Rezept-Evolution (neue Fassung ersetzt die alte erst nach mindestens 20 Duellen mit mindestens 60 % Siegen), NOTIZ-Zeilen als Belohnung. Kleine Stichproben rauschen: Entscheidungen erst ab Mindestzahlen, Stichproben der großen KIs als Anker.
- **A12 Gemeinsames Gedächtnis.** Dokument „FLINK-BOT Gedächtnis“ nur mit bestätigten Projektfakten, Entscheidungen und Wörtern (Datum, Quelle; keine persönlichen Angaben, keine Schlüssel; Filter). Eine Kapsel von höchstens 800 Zeichen kommt jedem Nicht-Privat-Auftrag voran. Lehrbuch je Auftragstyp. Funk-Diät: Erledigtes wandert nach 3 Tagen ins Archiv, der Funk bleibt unter 15 KB (jede „Aktualisieren“-Runde kostet die große KI Lesezeit). Staffelstab-Vorlage für KI-Wechsel: Stand, Entscheidungen, Offen, Nächster Schritt.

### 35.6 Regeln für den Bau
- Kleine Stücke, je mit Labortest und Mutantentest, erst dann veröffentlichen; neue Werkbank-Fassung nur in werkbank/freigabe.json eintragen (Commit + Fingerabdrücke; Lader 2 holt sie selbst, Atze fügt nie wieder etwas ein); Echtprüfung nur als „Drück hier“.
- Vor Welle A: Werkbank-Einrichtung (offen) und Verträglichkeitstest je KI: jede KI liest die Drive-Anleitung und schreibt einen Probe-Auftrag; wir sehen, ob er richtig ankommt.
- Messen vor Behaupten. Spar-Zähler heißt „geschätzt“. Qualitätsgewinn nur mit Zahlen aus dem Prüfstand.
- Neue Konten, größere Rechte oder Abo-Verbrauch (O2, O4, O5, O7) nur mit Atzes ausdrücklichem Ja.

### 35.7 Ehrliche Grenzen
- Bei kurzen Fragen spart Abgeben nichts, es kostet eher mehr (Auftrag schreiben, Antwort lesen). Der Gewinn liegt bei langen Texten, Fleißarbeit und beim direkten Ablegen (A5).
- Gratis-Modelle sind schwächer als Claude. FLINK-BOT liefert Vorarbeit mit Ampel, nicht die Endkontrolle.
- Alles hier ist Plan. Echtbetrieb ist bisher nicht bestätigt.

## 36. Revolutionieren – zwei Trainer auf dem iPhone

Idee von Atze, 21.12.2026. Planungsstand. Die bisherigen Apps bleiben bis zur erfolgreichen Geräteabnahme verfügbar. Kein Auftrag zum Löschen, Veröffentlichen oder Aktivieren von Diensten.

### So fühlt es sich an

Atze wählt einmal ein Projekt und ein Ziel. Danach zeigt die Anwendung jeweils eine Hauptaktion. Zwei getrennte Einstiege „Team“ und „Gegenprobe“ führen zum selben Projekt. Zuerst beide Ansichten in einer Anwendung bauen. Zwei Home-Bildschirm-Symbole erst anbieten, wenn sie auf dem iPhone nachweislich denselben Stand sehen. Ein Wechsel innerhalb der Anwendung muss immer genügen. Kein Kopieren von Text, kein Datei-Pingpong und kein erneutes Erklären.

- **Team – „Revolutionieren“**. Eine Rolle sucht den größten belegten Schwachpunkt, eine zweite entwickelt eine Alternative. Die Rollen orientieren sich an der Zusammenarbeit von ChatGPT und Gemini. Sie erhalten dasselbe Ziel. Die zweite muss den ersten Vorschlag verwerfen dürfen. Die Ansicht zeigt genau eine Änderung, ihren Zweck und den erwarteten Gewinn.
- **Gegenprobe – „Prüfen“**. Nach dem Vorbild von Claudes bisheriger Arbeit zuerst einen Gegenfall suchen und die Änderung an einer Kopie ausprobieren. Alte und neue Fassung in zufälliger Reihenfolge prüfen. Die prüfende Rolle erhält Aufgabe, Regeln und beide Fassungen, keine Empfehlung des Teams. Sie darf nur Befunde zurückgeben. Eine notwendige Reparatur startet als eigener Vorschlag.
- **Atze – „Übernehmen“, „Behalten“ oder „Zurück“**. Bei Geschmack oder Verständlichkeit zwei kurze Beispiele ohne Anbieternamen zeigen. Erst nach der Wahl die Herkunft aufdecken. Eine Wahl gilt für diesen Fall. Eine dauerhafte Vorliebe braucht eine eigene Bestätigung. Bei eindeutigem Prüfergebnis reicht eine kurze Anzeige des Unterschieds. Der beste Stand bleibt wiederherstellbar. STOPP bleibt sichtbar.

Optional „Eine Runde“ verbindet beide Schritte nach erfolgreicher Einzelprüfung. Ein Tippen erlaubt genau einen Durchgang innerhalb bestehender Rechte. Keine weiteren Runden im Hintergrund. Bei Konflikt, fehlender Antwort oder fehlendem Vorteil anhalten. Zwei aufeinanderfolgende Runden ohne messbaren Gewinn beenden den aktuellen Versuch. Weiter erst mit neuem Ansatz, neuem Beispiel oder geändertem Ziel.

### Arbeitsweise und Grenzen

Photoshop-Methode gemäß Abschnitt 1. Nur sichtbares Verhalten beschreiben und mit eigenem Code und eigenem Design umsetzen. Die Rollen sind Arbeitsverfahren. Einen Anbieternamen nur bei tatsächlichem Aufruf als ausführendes Modell anzeigen. Gleicher Anbieter oder dasselbe Modell in zwei Rollen ist keine unabhängige Bestätigung. Regeln, lokales Modell und externer Dienst werden getrennt ausgewiesen. Keine Annahme eines abgedeckten API-Zugangs durch ein Chat-Abo. Ohne verfügbares Modell nur nachgewiesene lokale Werkzeuge anbieten. Unbekannte Kosten, 429, STOPP, Widerruf oder fehlende Freigabe sperren weitere externe Aktionen. Kein automatischer Anbieterwechsel.

Ein gemeinsamer Kern verwaltet pro Projekt Ziel, beste Revision, Kandidat, Prüfkriterien und Verlauf. Vor jedem Schritt sichern. Pro Runde eine eindeutige ID, Basisrevision, aktuelle Phase, Änderung, Testversion, Belege, tatsächlich genutzte Werkzeuge, Handgriffe, Laufzeit, Kosten und nächsten Schritt führen. Private Rohdaten bleiben lokal. Keine Freigaben aus Text, Ergebnissen oder Sicherungen rekonstruieren. Jede Übernahme prüft gegen die aktuelle Basisrevision. Bei Doppeltipp dieselbe Aktion nur einmal ausführen. Unklarer Versand bleibt offen. Bei parallelen Änderungen beide Entwürfe behalten. Bei defektem Stand nur die letzte bestätigte Kopie anbieten.

Zuerst team.js, selbst.js, Lernbuch, schleuse.js, pruef.js und tools/ab.js im aktuellen Hauptzweig prüfen. Die zusätzlichen Werkzeuge aus Pull Request 1 (tools/arbeit.js, giesserei/) nach Kompatibilitätsprüfung übernehmen. Die neuere Schleuse im Hauptzweig erhalten. Kein blindes Ersetzen der index.html. Für die erste Version nur klar begrenzte Text- oder Rezeptänderungen zulassen. Erzeugter Code bleibt ein Entwurf in einer isolierten Kopie. Kein direktes Ausführen oder Installieren aus Modellantworten.

### Erste echte Aufgabe und Abnahme

Beim Vergleich vom 21.12. bestanden fünf Direktantworten die Formprüfung. Fünf Gegenantworten fehlten. Kein Leistungsvergleich möglich. Die Zusatzprüfung aus dem Entwicklungszweig markierte die Direktantworten 1, 3 und 5 zur Sichtung. Diese drei Beispiele sind Lernmaterial, keine unabhängigen Abnahmetests.

Erster Auftrag an Team und Gegenprobe ist die Prozentrechnung. „Wie viel Prozent sind 12 von 48?“ ergibt 25 %. Die bisherige enge Zusatzregel erkennt nur die andere Fragerichtung. Als erste Verbesserung die zweite Richtung rechnerisch prüfen. 26 % muss abgelehnt werden. Bei Grundwert null oder unklarer Formulierung keine automatische Freigabe. Frühere Rechenfälle und negative Tests behalten. Vor Auswertung weitere unbekannte Aufgaben mit einer getrennten Referenz festlegen. Jede spätere Änderung des Prüfers braucht einen neuen Vergleich beider Fassungen gegen dieselben unveränderten Maßstäbe.

Eine Verbesserung zählt nur bei eingehaltenen Grenzen, keinem Verlust auf den bisherigen Pflichtfällen und einem vorher festgelegten Vorteil, etwa mehr korrekt gelösten Fällen oder weniger Handgriffen bei gleicher Qualität. Fehlende Antwort, unklare Bewertung und Gleichstand getrennt melden. Nur bestätigte Fehler als anonymisierte Wiederholungstests aufnehmen. Wiederholt erfolgreiche, regelbasierte Schritte ohne Modell auf neuen Fällen gegenprüfen. Bei gleich guter Leistung das lokale Werkzeug bevorzugen.

### Baufolge für jede übernehmende KI

- **REV01** Zwei Traineransichten mit einem gemeinsamen Stand und einer lokalen Proberunde.
- **REV02** Gegenprobe mit richtigen Varianten und absichtlichen Fehlern.
- **REV03** Einen Änderungsvorschlag erzeugen und blind mit der besten Fassung vergleichen.
- **REV04** Wechsel, Unterbrechung, STOPP und Rückkehr auf dem iPhone prüfen.
- **REV05** Wiederholte erfolgreiche Schritte als lokale Werkzeuge testen und Aufwand vergleichen.

REV01 beginnt mit einem lokalen Musterfall ohne Netz. Einmal tippen erzeugt eine Arbeitskopie, der Wechsel zeigt denselben Kandidaten, „Behalten“ lässt das Original unverändert. REV02 verlangt beide Rechenrichtungen und einen absichtlich fehlerhaften Kandidaten. REV03 verlangt den fairen Vergleich einschließlich Gleichstand und fehlender Seite. REV04 prüft auf dem Gerät App-Wechsel, Neuladen, Doppeltipp, veraltete Revision, Widerruf und Rücksetzung. REV05 misst direkte und unterstützte Arbeit an denselben neuen Fällen einschließlich aller manuellen Schritte. Ergebnis und Grenzen pro Karte belegen. Offene Karten sind keine laufenden Aufträge.

## 37. Trainingslager 3.0 – die zwei Apps sind die zwei Trainer (Claude, 21.12.2026 abends)

Auftrag von Atze im Chat: aus dem Gemini-Bericht und ChatGPTs Plan die beiden Trainer bauen, dafür die vorhandenen Apps umbauen, das iPhone soll die Arbeit leisten, er drückt nur noch Knöpfe.

### Was jetzt da ist

- **Trainer 1 „Team“ = FLINK-BOT 3.8** (☰ → 🏋️ Training, auch als vierter Startknopf). Lädt offenes Übungsmaterial ins Handy, übt und gibt einen Kandidaten mit Karte ab. Nach einem echten Tipp erledigt er dazu wartende Aufträge und schließt Wissenslücken.
- **Trainer 2 „Gegenprobe“ = Schaltzentrale v5.4** (Reiter 🔬 Gegenprobe). Lädt alles selbst, rechnet das Training nach, prüft an Fällen, die Trainer 1 nie gesehen hat, und übernimmt nur, was besteht und klar besser ist. Rechnet außerdem die Abnahme-Zeilen erledigter Aufträge nach. Braucht keine KI und keinen Schlüssel.
- **Ein Knopf.** Er tut den nächsten Schritt oder führt zur anderen App. Mit dem Haken wechseln sich beide Apps von selbst ab, bis nichts mehr besser wird (höchstens 16 Wechsel, 2 Stunden, nur Rechenarbeit).
- **Erstes Fach Wächter.** Erkennt, wenn ein fremder Text die KI umlenken will. In der App gibt er einen Hinweis bei Webseiten, eingefügten Antworten, Funk-Antworten und Aufträgen. Er sperrt nichts. „War kein Angriff“ wird beim nächsten Training mitgeübt und zählt in der Gegenprobe als Pflichtfall.

### Der Sprung

Training, das jeder nachrechnen kann. Nur ganze Zahlen, fester Zufall, darum auf jedem Gerät derselbe Fingerabdruck. Die Gegenprobe glaubt nichts, sie rechnet nach. Jede KI kann eine Karte vom Handy mit `node flinkbot/tools/trainer.js --karte` bestätigen oder widerlegen. Ein Selbsttest im Bedienfeld zeigt, ob das Gerät genauso rechnet. Wenn nicht, wird nichts übernommen.

### Was der Gemini-Bericht wert war (geprüft, nicht geglaubt)

- Richtig und benutzt: offener Datasets-Server von Hugging Face ohne Anmeldung, `deepset/prompt-injections` unter Apache-2.0 (546 + 116 Zeilen, selbst abgerufen und nachgezählt), der Gedanke „zählen statt umschreiben“, harte 429-Regel.
- Veraltet im Bericht: Er nennt FLINK-BOT 2.4, live war 3.7. Die Modellnamen waren schon umgestellt, die App sucht die Modelle selbst.
- Nicht übernommen: zweite Bestenliste neben dem Schwarm (Doppelbau), Datensätze mit unklarer Lizenz, alles mit Konto oder Kreditkarte.
- Zurückgestellt: Such-Modell im Browser, Code-Aufgaben mit freier Ausführung, Cloudflare. Erst messen, dann bauen.

### Zahlen (Labor und Chrome im iPhone-Format, echte Daten)

Runde 1 übernommen: 47 von 60 Umlenk-Versuchen der Probe, 1 Fehlalarm bei 56 harmlosen Fragen, 0 von 50 Alltagssätzen, Pflichtfälle 24 von 24. Runde 2 und 3 behalten. Schummler-Test 9 von 9. Tests 36 und 24, Mutanten 41 von 41. Fingerabdruck in Chrome und Node gleich.

### Ehrliche Grenzen

Kein iPhone-Lauf. Zwei Home-Bildschirm-Symbole haben getrennte Speicher, darum immer über den Knopf wechseln. Der Wächter ist klein und nur ein Hinweis. Die Rezepte wurden an denselben öffentlichen Daten ausgewählt. ChatGPTs Karten C2 und der Byte-Vergleich aus C1 sind offen. Einzelheiten in `flinkbot/trainer/README.md`, Bauschritte in Etappe T von plan.json.

## 38. Pult und Schwung 4.0 (Claude, 21.12.2026 abends)
- **Pult:** Startansicht mit einem Knopf „Los“. Das Handy schreibt je ungebautem Schritt (Status offen) einen Bauvorschlag, liest ihn gegen und legt beides in den Funk. Es schreibt nie ins Repo. Einbauen und prüfen macht eine KI-Sitzung.
- **Gebaut:** K2 (Tabellen, Zitate, Linien), K4 (Kürzungs-Hinweis), K11/V12 (Word, Text, Markdown, CSV im Gerät), K12/V19 (Vorlesen; Diktat über die iPhone-Tastatur), T11 (Lernbuch-Zähler), G2 (Handbuch). REV01 und REV02 sind mit dem Trainingslager 3.0 erledigt.
- **T11-Regel:** Nur Beispiele schalten sich ab (👎 minus 👍 ab 2). Korrekturen und Fakten vom Nutzer bleiben immer an.
- **Google:** Eingetragen ist die Rücksprung-Adresse ohne Schrägstrich am Ende. Nicht ändern.
- **Offen:** Vorlesen, Teilen-Menü und Google-Rückkehr auf dem echten iPhone; Pult mit echten Gratis-Gehirnen.
- **Dauerlauf (4.1):** Wie bei Musik-Apps hält laufende Tonwiedergabe die Seite wach. Einfacher Tonspieler in Endlosschleife (kein Web Audio), Audio-Sitzung „playback“, Stand auf dem Sperrbildschirm. Fristen und Takt nach echter Uhrzeit, getrieben von Uhr und Ton. Netz-, Limit- und Zeitfehler zählen nie als Fehlversuch. Nach Neustart geht es beim selben Schritt weiter; der Ton braucht dann einen Tipp. Im Browser belegt: Netz weg, fünf Netzfehler, Hänger, harter Abbruch. Offen: gesperrtes iPhone (Zähler „Gesperrt schon geschafft“ im Pult ist der Beleg).

## 39. Werkstatt 5.0: Das Handy baut sich selbst (Claude, 21.12.2026 abends)
- **Idee:** bauer.js enthält je Schritt einen Bauauftrag mit Beispielen und geheimen Prüfungen. Ein Gratis-Gehirn schreibt eine Funktion, die Sandbox prüft sie, bei Fehlern geht nur der Name des Falls zurück. Eingebaut wird nur im Gerät (fb_bau), nie im Repo. plan.json bleibt „offen“, bis eine KI-Sitzung oder Atze es bestätigt.
- **Sandbox:** Rahmen ohne gleiche Herkunft, CSP ohne Netz, je Lauf ein eigener Arbeiter mit Frist. Bausteine laufen auch später nur dort.
- **Bausteine:** A7 K7 K8 K3 V13 K16 A1 A2 A3 A4 A5 A6 A9 A12 D3a. Sie decken den Kern des Schritts für die App ab, nicht die Werkbank. **Nachtaufgaben:** G1 (Gehirn allein gegen FLINK-BOT, nicht gegen Claude), T10 mit REV03, K55, T12.
- **Ersatzteile:** bau-reserve.js (von Claude) springt nach 6 Fehlversuchen ein und wird im Pult so benannt.
- **Neuer Baustein:** Auftrag in bauer.js, Ersatzteil in bau-reserve.js, Einbaustelle in index.html, dann node flinkbot/tests/bauer.tests.js.

## 40. Neue Reihenfolge, Abnahme am Gerät und Turbo (5.1, 21.12.2026)

Reihenfolge ab jetzt: erst prüfen, was gebaut ist (kostet kein Limit), dann bauen, dann Baupläne. Messungen, die Tage brauchen (K33), laufen sofort nebenbei mit.
- **Abnahme** (`abnahme.js`, `abnahme.html`): prüft gebaute Schritte an der echten App in einem Probefenster mit eigenem Speicher und nachgestelltem Gehirn. Läuft einmal je Version als Erstes nach „Los“. Beweist die Funktion, nicht die Güte echter Antworten (die misst G1). Neue Funktion gebaut: eine Zeile in `X.LISTE` ergänzen.
- **Turbo** (`FBBau.staffel`, `turboSchub`): alle Gratis-Gehirne arbeiten gleichzeitig aus einem Stapel. Volles Gehirn macht 1/5/20/60 Minuten Pause, ein anderes übernimmt. Was verglichen wird, beantwortet immer dasselbe Gehirn.
- **Websuche hat ein eigenes, kleineres Gratis-Limit.** Ist sie voll, fragt die App ohne Suche weiter (außer bei Fragen zu Aktuellem).
- Gefunden durch die Abnahme: `frageMitErsatz` ohne Optionen stürzte bei vollem Limit ab. Behoben.
- Pult zählt: abgenommen (✅ in plan.json, bleibt Atzes Sache) + am Handy geprüft + im Labor geprüft + vom Handy gebaut.
- Googles KI-Modus wird nicht automatisiert: kein Zugang für Programme, automatische Abfragen sind verboten.

## 41. Alle offenen Punkte gelöst (5.2, 21.12.2026)

- **Handy-Gehirn als Ersatz** (`hirnSchub`): springt ein, wenn alle Gratis-Gehirne voll sind oder das Netz fehlt. Grenze von iOS: kein Grafikchip bei gesperrtem Bildschirm, darum nur bei offenem Bildschirm. Fehlt ein Gehirn, lädt es sich beim Lauf Stück für Stück.
- 15 Bausteine sind jetzt fest eingebaut (`bauTeil` nimmt zuerst das vom Handy gebaute Teil, sonst `bau-reserve.js`).
- K10 `dateien.js` (Word, Excel, PowerPoint selbst gebaut; PDF mit pdf.js 6.5.438, Apache-2.0, liegt in lib). Eingescannte PDF gehen als Bild an das Gehirn.
- K30 Klick-Lotse mit rotem Kreis, K31 Vorverdauer, K60 LFM3 nachgetragen, K78 `/handyschwarm`, A8 Schleuse in der Werkbank 1.7, A10 Wachmodus, A11 Bestenliste aus codegeprüften Antworten.
- A0, REV05: Nachtaufgaben. REV04, T09: Belege sammelt das iPhone im Betrieb selbst (`fb_belege`).
- Anders gelöst als geplant: K29 (Handy-Gehirn statt Cloudflare-Konto), K47 (Training im Handy statt Colab), K34 (Messseite `altgeraet.html`, Urteil erst nach Öffnen auf dem iPhone 7).
- Noch nicht am echten iPhone belegt: Handy-Gehirn im Lauf, LFM3, Handy-Schwarm, Klick-Lotse mit echtem Gehirn.

## 42. Gießerei, Runde 2 (5.3, 22.12.2026) und Später-Liste

Atze am 22.12.2026 im Chat: Gutes aus dem DIAMANT-Plan sofort übernehmen, Späteres merken, das Handy baut selbst.

**Jetzt übernommen**
- Rezepte R01 bis R12 (`rz(...)` in `bauer.js`): Das Handy schreibt, prüft und baut sie selbst. Sie gelten erst, wenn sie auf dem Gerät gebaut sind. Alle Gehirne schreiben gleichzeitig, die Sandbox prüft einzeln. Neues Rezept: Auftrag in `bauer.js`, Ersatzteil in `bau-reserve.js`, Schritt in `plan.json`.
- Antikörper (`antikoerper`): Korrekturen werden täglich nachgeprüft.
- Bericht (`pultBericht`): Knopf im Pult und Funk. Nie Gespräche, Fragen oder Schlüssel.

**Später-Liste (wann ist es Zeit?)**
- Kurzbefehle und Ordner auf dem iPhone (DIAMANT 3): wenn Atze Notizen oder Dateien ohne Öffnen der App schicken will. Anleitung liegt in `kurzbefehle.md`.
- Rezepte aus Atzes eigenen häufigen Fragen: wenn etwa 50 echte Fragen im Handy liegen.
- Weitere Gratis-Anbieter (DIAMANT 1): wenn der Bericht an drei Tagen „voll“ bei allen Gehirnen zeigt. Neues Konto nur mit Atzes Ja.
- MCP-Server (DIAMANT 4): erst wenn eine andere KI FLINK-BOT regelmäßig nutzt, und nur ohne Kreditkarte.
- Kaggle-Rechenzeit (DIAMANT 5): erst wenn das Training im Handy an Grenzen stößt. Neues Konto nur mit Atzes Ja.

## 43. Runde 3 und die Stärken des iPhone 17 Pro (5.4, 22.12.2026)

- K34 gestrichen: Atze hat kein iPhone 7.
- **Handy-Gehirn-Prüfung** (`hirnRunde`): Gerät messen, Start, Messlatte (20), Mathe (8), Handy-Schwarm. Eine Frage je Takt, nur bei offenem Bildschirm, merkt sich jeden Schritt (`fb_hirnrunde`), überspringt nach Fehlversuchen. Das Ergebnis ist eine Messung, kein Bestehen: „vollständig“ heißt gemessen.
- **Schwerer Vergleich** (GI16): Der erste Vergleich endete 12 zu 12, war also zu leicht. FLINK-BOT darf seine Werkzeuge nutzen, das steht im Ergebnis dabei.
- K15 Messlatte mit Gratis-Gehirnen, K28 Python (Pyodide 0.26.4, MPL-2.0) fest im Projekt, K75 per Abnahme belegt, K33 und A11 zählen sich selbst (`belegeZaehlen`).

**Stärken des iPhone 17 Pro, nach der Photoshop-Methode (ansehen, beschreiben, nachbauen)**
- 12 GB Arbeitsspeicher: größere Handy-Gehirne denkbar. Grenze: iOS gibt einer Web-App nur einen Teil davon. Erst messen, dann größeres Modell versuchen.
- KI-Beschleuniger im Grafikchip: Ob WebGPU in Safari sie nutzt, ist ungeprüft.
- Bessere Kühlung: lange Läufe ohne Einbruch. Die Handy-Gehirn-Prüfung zeigt, ob das bei uns ankommt.
- Apple-Gehirn über die Kurzbefehle-App (Aktion „Modell verwenden“: auf dem Gerät, Apple-Cloud, ChatGPT). Idee für Runde 4: Kurzbefehl nimmt Text aus FLINK-BOT, fragt das Apple-Gehirn, legt die Antwort in die Zwischenablage. Einmal einrichten durch Atze. Grenze: braucht einen Tipp, läuft nicht gesperrt im Hintergrund.

## 44. Brücke zum Google KI-Modus (5.5, 22.12.2026)

Photoshop-Methode auf Video Lite: ansehen (App zeigt fremde Webseite in eigener Ansicht und greift ein), beschreiben (Oberfläche + fremder Dienst), nachbauen, was erlaubt ist.
- Gebaut: `kiStart` öffnet Googles eigene Seite mit fertiger Frage (udm=50), `kiAnnehmen` nimmt die kopierte Antwort zurück. Ein Paket fasst bis zu 5 wartende Aufträge zusammen (`kiPaket`). Vorher schwärzt die Schleuse, danach setzt sie zurück. Aufträge mit „Privat: ja“ gehen nie mit.
- Bewusst nicht gebaut: unbeaufsichtigtes Abfragen und Auslesen. Web-Apps dürfen Googles Seite nicht einbetten, und automatische Abfragen verbietet Google. Diese Grenze bleibt.

## 45. Fachgehirne (5.5, 22.12.2026, Atzes Idee)

Mehrere Köpfe werden je Fach zu einem Gehirn. Logik in `faecher.js`, Bedienung in `index.html` (`koepfe`, `fachLauf`).
- **Such-Gehirn** (`/suche`): Wikipedia de und en, OpenAlex, Crossref, Open Library, bei Technik auch Hacker News, Stack Overflow, GitHub. Alle ohne Schlüssel. Gemeinsame Rangliste nach Reciprocal Rank Fusion. Fällt ein Dienst aus, zählen die anderen. Sind alle Gehirne voll, gibt es trotzdem die Trefferliste. Stack Overflow erlaubt ohne Schlüssel 300 Anfragen am Tag.
- **Programmier-Gehirn** (`/code`): drei Entwürfe, echte Ausführung in Python auf dem Gerät, eine Verbesserungsrunde. Die Prüfungen schreibt der Programmierer selbst: „bestanden“ heißt läuft und besteht die eigenen Prüfungen, nicht fehlerfrei.
- **Mathe-Gehirn** (`/mathe`): drei Köpfe plus Python stimmen ab, Uneinigkeit wird offen gezeigt.
- **Allround-Gehirn** (`/alle`): der vorhandene Schwarm.
- `FBFach.wahl` schickt nur klare Fälle von allein hin, weil ein Fachgehirn mehrere Anfragen kostet.
- Neues Fach: Prompt und Entscheidungsregel in `faecher.js`, Lauf in `index.html`, Zeile in `abnahme.js`.

## 46. Forscher-Gehirn (6.0, 22.12.2026)

**Angesehen:** Googles Produktseiten zu Deep Research und Googles offene Vorlage `gemini-fullstack-langgraph-quickstart` (Apache-2.0). Dort: Suchfragen planen, parallel suchen, Lücken prüfen, höchstens 2 Schleifen, Bericht. Der Code hier ist neu geschrieben, Prompts sind eigene.

| Baustein bei Google | Bei uns |
|---|---|
| Plan, den der Mensch ändern kann | `R.planAuftrag`, Stufe `bereit`, `R.planAendern` |
| parallele Suche | `FO_TUN.suche`: 13 offene Dienste, dazu die Google-Suche über Atzes Gemini-Schlüssel (`foWeb`), solange deren Limit reicht |
| Seiten lesen | `foVolltext`: Wikipedia ganz, offene Studien ganz (Europe PMC), Programme, Webseiten; sonst Kurzfassung |
| Lücken und Widersprüche | `R.lueckenAuftrag`, 1 bis 3 Runden |
| Quellen an jeder Aussage | strenger: `R.kartenLesen` verwirft Aussagen, deren wörtliches Zitat oder Zahl nicht im Quelltext steht; `R.pruefen` streicht Sätze mit unbelegten Zahlen |
| Selbstkritik | jedes Kapitel mit Mängeln wird einmal neu geschrieben |
| riesiger Kontext | ersetzt durch Belegkarten: erst Aussage plus Zitat sammeln, dann schreiben |
| läuft allein weiter, übersteht Abbrüche | jeder Schritt in IndexedDB, Puls von Ton und Uhr, Wartezeit bei vollem Limit |
| Bericht als Datei | eigener PDF-Schreiber `R.pdf`, Quellen und Inhalt anklickbar |
| Nachfragen, Audio | „Fragen dazu stellen“, Vorlesen im Gespräch |

**Noch nicht drin:** Diagramme im Bericht, Bilder und Ton als Quelle, Gmail und Drive als Quelle.
**Live geprüft (Test-Browser, ohne Gehirn):** eine Teilfrage ergab 184 verschiedene Quellen, ein Studien-Volltext 51.000 Zeichen. **Offen:** erster ganzer Lauf mit echten Gratis-Gehirnen auf dem iPhone.

## 47. Geräte-Steckbrief iPhone 17 Pro (Material von Atze über Gemini, 22.12.2026)

In `stand.json` eingetragen. Übernommen: ein gemeinsames Home-Symbol, Handy-Modelle klein halten, Siri AI und Visual Intelligence nicht einplanen. Korrigiert: „Web-Apps pausieren gesperrt immer“ stimmt bei uns nicht, mit Ton läuft FLINK-BOT gesperrt weiter (Atzes Bericht: 18-mal). Übrige Angaben sind nicht nachgeprüft.
**Später:** Action Button startet FLINK-BOT, Apples Gehirn über Kurzbefehle, App „Locally AI“ als größeres Offline-Gehirn, „a-Shell mini“ für Python.

## 48. Arbeitsweise „Erfinder zuerst“ (Atze, 22.12.2026)

Bei einer Blockade nie mit „geht nicht“ enden. Erst Atzes eigentliches Ziel benennen, dann Bausteine aus anderen Bereichen kreuzen (Photoshop-Methode, TRIZ, Seitenwege durchspielen) und den besten Weg gleich bauen. Ist die Idee größer denkbar, das zeigen. Grenze: Fakten werden nicht erfunden, und Regeln anderer (Nutzungsbedingungen, Sperren, Rechte Dritter) werden nicht umgangen. Dann heißt es: „So nicht, aber so“.

## 49. Abgleich mit den Vorbildern (Stand 22.12.2026, aus Herstellerseiten und Preislisten)

| Fähigkeit der Vorbilder | FLINK-BOT |
|---|---|
| Deep Research | Forscher-Gehirn (6.0) |
| Apps und Webseiten aus einer Idee, Canvas | App-Gehirn mit Probelauf (6.1), Stelle ändern (6.2) |
| Sprachgespräch | 🎙, Zuhören und Stimme über kostenlose Google-Modelle, sonst Gerätestimme (6.2) |
| Datenanalyse mit Diagramm | Daten-Gehirn, Code rechnet (6.2) |
| Dateien erzeugen | Word, PDF, PowerPoint, CSV, Kalender |
| Aufgaben und Erinnerungen | iPhone-Kalender klingelt, Wiederholungen laufen bei offener App (6.2) |
| Skills, Projekte, Gedächtnis | Fähigkeiten mit /name, Projekte, Lernbuch |
| Mehrere Agenten, Router, Selbstprüfung | Schwarm, Fachgehirne, Zellensprache, Abnahme |
| Neuestes Gratis-Modell | Gemini Helium (laut Googles Preisliste kostenlos) |

**Fehlt bewusst:** Fotos und Videos erzeugen (kostet bei allen Anbietern), andere Apps und Webseiten bedienen (Web-App darf das nicht), Kamera live, Mails und Kalender lesen, Anrufe und Einkäufe, Laufen bei geschlossener App.
**Offen:** Sprachgespräch, Helium und die Google-Stimme mit echtem Schlüssel auf dem iPhone. Hinweis aus der Preisliste: Google-Suche ist auf dem Gratis-Schlüssel nur bei wenigen Modellen dabei. FLINK-BOT versucht es dort und nimmt sonst die offenen Suchdienste.

## 50. Die Schicht für die KIs, der Dirigent und die iPhone-Kräfte (7.0, 22.12.2026)

Leitfrage von Atze: „Woran scheitere ich? Was verursacht bei mir die meiste schwierigste Arbeit?“ Bei jeder Grenze ein Werkzeug bauen, nicht nur die Grenze melden.

| Grenze der großen KIs | Werkzeug in FLINK-BOT |
|---|---|
| Kann nichts auf Atzes iPhone ausprobieren | Echttest: 15 Fähigkeiten mit echtem Schlüssel auf dem echten Gerät, Ergebnis im Bericht |
| Sieht den Bildschirm nicht | Augen: Bildschirmaufnahme rein, Ablauf und Fehler als Text raus |
| Fehlersuche in viel Code kostet am meisten | Fehlerjagd: Gegenfälle laufen wirklich, drei blinde Richter, nur bestätigte Funde |
| Ein Kopf, ein Versuch, bricht bei langen Aufgaben ab | Dirigent: Teile, fremde Prüfer, Nachbessern, Lückensuche, macht nach Abbruch weiter |
| Viele kleine Aufträge nacheinander | Fließband: gleichzeitig über alle freien Gehirne |
| Gleiche Handgriffe bei jeder Version | `tools/bau.js`: karte, zeig, wo, test, version, raus |

**Bordmittel:** Bildschirmaufnahme = Augen, Kopfhörertaste = Fernbedienung, Kurzbefehl (Ladekabel, Wecker, Bluetooth) = Zündschlüssel, Uhr = Ausschalter.
**Geht nicht, geprüft am 22.12.2026:** iPhone-Synchronisierung mit dem Mac ist in der EU gesperrt. Direkter Bluetooth-Zugriff und Live-Bildschirmfreigabe aus Safari sind auf dem iPhone nicht vorgesehen, darum Aufnahme und Kurzbefehl.
**Offen, erst auf dem iPhone zu belegen:** alles im Echttest, Videobilder aus einer echten iPhone-Aufnahme, Vorlesen bei Sperre, `webapp://` im Kurzbefehl (nur ein Forenbericht).

## 51. Fertige Teile statt eigenem Training (7.1, 22.12.2026)

Atze: „Hugging Face und andere Leute … haben uns schon 90% der Arbeit abgenommen. Nutze das alles.“ Die angefangene Lernkartei ist wieder draußen.

| Teil | Woher | Gemessen im Labor |
|---|---|---|
| **Sinn-Sprache: moz-embeddings-de-en (32 MB)** | Mozilla, MIT, Tipp aus Atzes Kompendium | XQuAD, 120 deutsche Fragen gegen 240 englische Texte: 86 % sofort richtig, 97 % unter den ersten fünf. Als 256 Bits (32 Byte): 78 und 94 %. Stichwortsuche vorher: 48 und 58 % |
| Verworfen: EmbeddingGemma 300M (195 MB) | Google | besser (95 und 100 %), aber im Browser 4 bis 5 Sekunden je Textstelle |
| Verworfen: paraphrase-multilingual-MiniLM (118 MB) | Apache-2.0 | 81 und 98 %, viermal so groß |
| Verworfen: Quellenprüfer mDeBERTa (339 MB) | M. Laurer, MIT | 32 einfache selbst geschriebene Fälle: 14 von 15 und 1 von 17 falsch durch. An einer echten englischen Wikipedia-Seite mit deutschen Aussagen aber unbrauchbar: nur 3 von 7 wahren über 0,4, dazu eine falsche mit 0,41 |
| Verworfen: MiniLMv2-L6 (107 MB) | M. Laurer, MIT | verkleinert 0 von 15 erkannt |

**Lehre:** Ein selbst geschriebener Test ist leicht zu leicht. Erst an echtem Material entscheiden.

**Matroschka:** Das Vorbild (Snowflake Arctic 2.0) steckt den Sinn schon in die ersten 256 Zahlen, das kleine Modell hat genau diese gelernt. Als Bits passt eine Textstelle in 32 Byte.
**Recherche jetzt:** suchen, bis zu fünf Seiten ganz lesen, beste Stellen nach Sinn wählen, schreiben, jede Aussage gegen ihre Quelle prüfen (Zahlen: Code; Sinn: ein fremdes Gehirn muss die wörtliche Stelle nennen, der Code schlägt sie nach), einmal berichtigen, Rest offen nennen. Quellenlinks springen zur geprüften Stelle.
**Fremder Prüfer:** vorher gingen Einzelaufgaben und Prüfungen zuerst an dasselbe Gehirn.
**Offen:** Tempo und Speicher auf dem iPhone, der ganze Lauf mit echten Gehirnen.
**Später:** Forscher-Gehirn auf Sinn-Sprache umstellen, Sinn-Gedächtnis über alte Ergebnisse, Offline-Zuhören mit Whisper. **Zurückgestellt von Atze:** Flink-Ökosystem mit Alltags-Apps, Karteikarten und Quiz für Menschen.

**Aus Atzes Kompendium (22.12.2026) übernommen:** Mozilla-Modell, Gegenperspektive im Forscherplan, getrennter Belegprüfer. **Später sinnvoll:** 2-aus-3-DOI-Abgleich (Crossref, OpenAlex, Semantic Scholar), Code-Karte mit web-tree-sitter, HumanEvalPack als fremder Prüfsatz fürs Programmier-Gehirn, Regel-Zähler hilfreich/schädlich nach ACE, Locally AI und a-Shell mini über Kurzbefehle. **Nur mit Atzes Ja (neues Konto):** Cloudflare Workers, Groq, OpenAlex-Schlüssel. **Nicht nachgeprüft:** Zahlen und Preise des Kompendiums.

## 52. Grenzen gesprengt und Vorarbeiter (7.2, 22.12.2026)

| Grenze | Weg |
|---|---|
| Tageslimit der Gehirne bei der Suche | Boten: Parallel und Exa lassen KIs ohne Konto suchen, Treffer kommen mit Text. Viele Seiten in einem Aufruf. Meldet ein Dienst sein Limit, sind 20 Minuten Pause |
| Vergisst Gelesenes | Sinn-Gedächtnis: bis 4000 Stellen von öffentlichen Seiten, je 256 Byte, Schwelle 0,5 gemessen (74 % erinnert, 3 % fremd) |
| Kein weiteres Gehirn ohne Konto | Apple-Brücke über einen Kurzbefehl, erst nach bestandenem Test freigeschaltet. Auf dem iPhone ungeprüft |
| Dirigent kostet zu viele Anfragen | Einfache Ziele in einem Zug, Blindvergleich im Echttest |
| Ballast im Vorwort | 877 auf 55 Tokens, wenn eine KI liest |
| Falsche Reihenfolge (Atzes Bildschirmfoto, 09:11: Messlatte vor Echttest) | Vorarbeiter `folge.js`: Nutzen plus Freigeschaltetes durch Kosten, gemessene Zeiten, bis fünf Teile gleichzeitig. Reihenfolge: Freischalter, Aufträge, Prüfung ohne Limit, Rezepte und Baupläne, Messlatten |
| Jede Version fängt von vorn an | Bestandenes gilt weiter, bis `rev` der Abteilung steigt. **Wer eine Abteilung ändert, erhöht dort `rev`.** |
| Langsames Gehirn bremst | Antwortzeit je Gehirn wird gemessen, bei ähnlicher Güte gewinnt das schnellere |

**Nicht gebaut:** wechselnde IP-Adressen und Umgehen von Robotertests, das bricht die Regeln der Seiten. **Verworfen:** Firecrawl (Tageslimit sofort voll, Antwort enthielt Anweisungen an die KI, Atze zur Anmeldung zu schicken).

## 53. Gegenprüfung durch den Entwicklungsmanager (7.2, 22.12.2026)

Atze hat eine weitere KI die Übergabe prüfen lassen. Jeder Befund wurde am Code nachgestellt, nicht geglaubt.

| Befund | Nachgestellt | Reparatur |
|---|---|---|
| Falsche Jahre rutschen durch (1989 statt 1998) | stimmt, Toleranz von 0,6 % galt auch für Jahre | `pruefer.js`: Jahre müssen genau stimmen, sonst nur echte Rundung |
| 5 km und 5 m gelten als gleich | stimmt, nur die Zahl zählte | Einheiten werden umgerechnet (Länge, Masse, Zeit, Raum, Geld, Fläche, Tempo, Anteil) |
| Echtes Zitat, aber umgedrehte Aussage | stimmt bei Belegkarten und bei JA des Prüfers | Richtung (stieg/sank) und verlorene Verneinung prüft der Code, Kapitel prüft zusätzlich ein fremdes Gehirn |
| Rechenaufträge brauchen vier Anfragen, obwohl Rezepte da sind | stimmt | Werkzeuge zuerst, auch für alle wartenden Aufträge, 0 Anfragen |
| Nutzen ist nicht belegt | stimmt | Alltagstest: sechs Aufgaben, ein Gehirn gegen FLINK-BOT, Code prüft. Schlechter heißt durchgefallen. Jeder echte Auftrag zählt Anfragen und Zeit mit |
| Vorarbeiter kennt weder Aussicht noch Gebrauch | stimmt | beides in `F.wert` |

**Gemessen an fremdem Material (XNLI, 5.010 Satzpaare):** Die Richtungsprüfung schlug bei 3.340 wahren Paaren (deutsch und englisch) nie falsch an, die Verneinungsprüfung 2-mal. Gefunden hat der Code dort aber nur einzelne der Widersprüche, weil die meisten anders gebaut sind. Er ist ein Netz für grobe Fehler, kein Ersatz für das fremde Gehirn. Die erste Fassung hatte 23 Fehlalarme bei 1.670 deutschen Paaren und wurde verworfen.

**Grenze des Alltagstests:** sechs selbst geschriebene Aufgaben sind wenig, und wir haben sie selbst ausgesucht. Er zeigt Fehler, er beweist keine Überlegenheit.
**Anders entschieden:** Handy-Gehirn vor fremden Gehirnen erst nach Messung. Agent Skills (MG4) erst, wenn der Alltagstest zeigt, was trägt.
**Nicht nachgeprüft:** seine Aussagen zu AlphaEvolve und zu Anthropics eigenen Zahlen.
**Zu beachten:** Googles Bedingungen verlangen für Apps, die anderen Personen im EWR angeboten werden, den bezahlten Dienst. FLINK-BOT nutzt den eigenen Schlüssel nur für Atze. Nicht für andere bereitstellen, ohne das neu zu klären.
**Offene Entscheidung von Atze:** Der Manager schlägt ein größeres Ziel vor („Kompetenzmaschine“). Das ist ein Vorschlag, kein Auftrag.

## 54. Helfer, Baumeister, Siri-Briefkasten (7.3, 22.12.2026)

Atze: Die KIs sollen dasselbe Prinzip anwenden wie er und ihre Arbeit selbst abgeben. Dazu eine Abteilung, die nach der Photoshop- und Clean-Room-Methode aus jeder Vorstellung etwas Geprüftes baut. Dazu Siri und kostenlose Apps mit lokalen Modellen. Und zweimal: „Baue für alles was du nicht kannst/was nicht klappt die passende Lösung und lasse es fortan für dich erledigen.“

| Teil | Was es tut | Stand |
|---|---|---|
| **Helfer** `tools/helfer.js` | Läuft im Arbeitsraum jeder KI mit Rechner: suchen, lesen, antworten mit nachgeschlagenem Zitat, gegenprüfen, Stapel, bauen. Zwei freie Gehirne von Hugging Face (Gemma 4 E2B liest, Qwen 3.5 4B baut), Sinn-Sprache von Mozilla | im Labor gelaufen und gemessen |
| **Baumeister** `baumeister.js` | Sieben Schritte: fassen (erst Prüfungen), Weg wählen, abschauen, nach Bauplan nachbauen, prüfen, schwächstes Teil, Gegenprobe. Clean Room vom Code erzwungen | Logik 11 Tests, Abnahme mit nachgestelltem Gehirn. Echt im Labor: siehe unten. Auf dem iPhone offen, der Echttest „bau“ misst es |
| **Siri-Briefkasten** | Claude legt „FLINK Auftrag N“ in die Erinnerungen, „Hey Siri, FLINK Post“ lässt ein Modell auf dem iPhone lösen, „FLINK Antwort …“ kommt zurück | Anlegen und Zurücklesen von Claude aus belegt (22.12., 10:20). Kurzbefehl auf dem iPhone offen |
| **Locally AI** (LM Studio) | Lokales Modell auf dem iPhone, kostenlos, ohne Konto, mit Kurzbefehle-Aktion. Damit rechnet der Briefkasten ohne Tageslimit und ohne Cloud | durch App-Store-Seite und vier Berichte belegt, auf dem iPhone offen |

**Gemessen (2 Rechenkerne, kein Grafikchip):**
- Lesen: Gemma 4 E2B 157 Tokens je Sekunde, LFM3 1.7B 133, Qwen 3.5 4B 29. Schreiben: 8, 8 und 4,5.
- `antwort` an 115 fremden Fragen (XQuAD deutsch, 26.000 Tokens Material): Antwort im Text: 62 von 70 richtig mit wörtlichem Zitat, 3 ehrlich unsicher, 5 daneben. Antwort nicht im Text: nur 24 von 45 ehrlich, 21-mal ein echtes Zitat aus der falschen Stelle. Eine Schwelle auf die Sinn-Nähe trennt das nicht (gute 0,31 bis 0,77, falsche 0,30 bis 0,58), darum keine Schwelle, sondern die Regel: Zitat lesen. Etwa 10 Sekunden und 75 Tokens je Frage.
- `lies` am 43-Seiten-Kompendium: 37.000 Tokens Material, 900 Tokens Ausgabe.
- Baumeister echt, Idee „römische Zahlen umrechnen“: Gemma 4 E2B fiel durch (hielt das Format nicht, der Code zerfiel in Wiederholungen). Qwen 3.5 4B: 3 Minuten, 4 Anfragen, 5 von 5 eigenen Prüfungen, vier fremde Werte von Claude richtig (42, 2026, 444, 1488). Die Gegenprobe meldete 0 von 4: dreimal lag es an der Prüfung (falsch gerechnet oder falsch geschrieben), einmal ist der Fall strittig. Genau dafür steht im Bericht „Prüfung oder Code falsch, bitte ansehen“. Zweite Idee „IBAN-Prüfziffer“: 3 von 5 nach dem ersten Bau, zwei Reparaturen, in 9 Minuten nicht fertig geworden. Schwere Aufgaben schafft das 4B-Gehirn auf zwei Rechenkernen also nicht verlässlich.

**Lehren:** Kleine Gehirne folgen einem ausgefüllten Beispiel, nicht einer Formatbeschreibung. Der Leser muss lautes Nachdenken, Fettdruck und Etiketten überstehen. Erst der Lauf mit einem echten Gehirn hat das gezeigt, die Tests mit nachgestelltem Gehirn waren alle grün.

**Aus Atzes Clean-Room-Landkarte (Gemini, 43 Seiten) übernommen:** nie Geleaktes oder Dekompiliertes lesen (Sperre `M.TABU`), eigene Namen, Herkunft und Lizenz je Vorbild notieren. **Nicht übernommen:** die Kapazitätsrechnungen, sie sind nicht nachgemessen.
**Siri AI** gibt es auf iPhones in der EU nicht. Genutzt wird, was da ist: Siri startet Kurzbefehle, „Modell verwenden“ rechnet, Automationen starten ohne Tippen.
**Später:** Mitteilungs-Auslöser (startet „FLINK Post“, sobald Claude einen Auftrag ablegt), Werkzeuge nach Sinn wiederfinden, Baumeister-Ergebnisse als Bauvorschlag in den Funk, Alltagstest mit echtem Gehirn im Labor, Noema und PocketPal.

**Nachtrag 11:35, Atze:** Er nutzt Siri nicht als Sprachassistenten, er will die Technik dahinter. Der Briefkasten heißt jetzt iPhone-Briefkasten und startet von selbst (Claude-App verlassen, Ladegerät, Mitteilung). Die Antwort steht in den Notizen derselben Erinnerung hinter „##### ANTWORT“, die Erinnerung wird abgehakt. Das verhindert auch eine Schleife: Der erste Entwurf hätte seine eigenen Antworten wieder als Aufträge gefunden.

**Nachtrag 11:45, Atze:** „Knüpfe einfach Siris gesamte Intelligenz an unsere an.“ Stufe 2 des Briefkastens (`SIRI_BAU2`): Der Titel des Auftrags wählt das Gehirn: Apples Cloud-Modell mit Weltwissen, Apples Modell auf dem Gerät, ChatGPT über Apple als zweite Meinung. Cloud Pro bleibt draußen (bezahltes iCloud-Abo). **Als Nächstes:** Texterkennung des iPhones für FLINK-BOTs Augen (statt Bilder an Google zu schicken), das Gerät-Modell als Vorwäsche der Schleuse (Namen erkennen, bevor etwas hinausgeht), Apples Bildgenerator für /bild, die Apple-Brücke der Web-App auf dieselben drei Gehirne. Alles erst nach dem ersten belegten Lauf auf dem iPhone.

**Nachtrag 13:05, auf dem iPhone belegt:** Apple Intelligence ist an. „Modell verwenden“ bietet Cloud, Auf dem Gerät und ChatGPT; Cloud rechnete 3 × 22,40 € richtig. Kurzbefehle lassen sich nicht aus Text erzeugen, also von Hand: „FLINK Gehirn“ steht (zwei Aktionen), die Brücke schickt seitdem den Auftragskopf mit. Das Forscher-Gehirn lief am iPhone durch (7 Seiten, 425 Quellen gefunden, 6 im Bericht). Neu: Chat „Weiter wie mit Claude“ (`uebergabe.js`), Bericht ohne Formelzeichen und mit Warnung vor ungeprüften Ablagen.
**Offen:** Apple-Gehirn-Test in FLINK-BOT, „FLINK Post“, Rat der drei Apple-Modelle, Forscher sucht Übersichtsarbeiten zuerst, zweiter Bericht (Clean Room) prüfen.

**Nachtrag 13:15, im Labor geprüft:** Forscher liest Übersichtsarbeiten zuerst (`R.guete`). Zweite Meinung: Nach einem Apple-Paket erscheint „🔁 Zweite Meinung holen“. Dasselbe Paket geht an den Kurzbefehl „FLINK Gehirn 2“ (gleich gebaut, anderes Modell: ChatGPT oder Auf dem Gerät), `FBGed.einig` vergleicht Zahlen und Wörter und markiert uneinige Aufträge. Den Kurzbefehl „FLINK Gehirn 2“ muss Atze noch anlegen (FLINK Gehirn duplizieren, Modell ändern).

**Nachtrag 13:25, im Labor geprüft:** Kernkette „Werkzeug → Apple → Nachrechnen“. Der 🍏-Knopf (`apStart`) löst erst alles ohne KI, nur der Rest geht an Apple. Kommt eine Rechenantwort zurück, rechnet der Code nach und ersetzt sie bei einem Fehler (die Apple-Antwort bleibt in `a.apple`). Danach auf Wunsch die zweite Meinung.

**Nachtrag 13:50:** Zwei weitere Berichte vom iPhone geprüft (Clean Room: 24 Seiten, 400 gelesen, 107 im Bericht; TMR: 6 Seiten). Befunde: „Clean Room“ mit Reinräumen in Gebäuden vermischt, eine Lesestudie (Ellipsen, Blickmessung) als Schlafversuch ausgegeben, „KAPITEL:“-Kopf im Text. Behoben: Thema und Doppeldeutigkeits-Regel im Belegauftrag und Plan, `R.ohneKopf`. Ob die Gratis-Modelle sich daran halten, zeigt erst der nächste echte Lauf. Neu: Knopf „Vorlesen stoppen“ auf jeder Seite.

**Nachtrag 13:55, Atzes Idee „Zwiebel“:** Der Forscher sucht jetzt in Schichten von außen nach innen: Expertenforen (Hacker-News-Gespräche, Lemmy, Stack Exchange mit passendem Fachforum) liefern Ideen, `R.ideen` macht daraus Prüffragen an Studien. Foren zählen nie als Beweis und stehen gekennzeichnet im Bericht. Hacker News und Lemmy antworteten beim Test, Stack Exchange war von hier aus nicht erreichbar; ob alle drei vom iPhone aus gehen, ist offen (nach zwei Fehlern wird ein Dienst übersprungen). Nicht gebaut: Tor (geht in einer Web-App nicht, hilft auch der Suche kaum), Reddit (schließt die Schnittstelle), Facebook und X (keine freie Suche).
**Am iPhone belegt:** Bild-Erkennung („FLINK-BOT hat gesehen“) beschrieb ein Foto laut Atze genau richtig.

**Nachtrag 14:10, Atze:** Belege dürfen neue Lösungswege nicht ausbremsen. Der Bericht hat jetzt einen eigenen Teil „Neue Wege zum Ausprobieren“ (`R.wege`): Bestätigt, Widerlegt, Unerprobt oder Einfall der KI, je mit kleinem Versuch. Bestätigt und Widerlegt gelten nur mit Fachquelle. Vergessene Forenideen hängt der Code an. Foren haben beim Lesen feste Plätze (15 %).

**Nachtrag 14:30, Google-KI:** Der KI-Modus als Webseite gibt keine Antworten an andere Apps zurück, automatisches Auslesen verbietet Google. Stattdessen Schalter 🌐 im Chat (`googleLauf`): jede Frage mit Googles offizieller Suche über Atzes Schlüssel (2.5 Flash-Lite, dann 2.5 Flash, laut Google bis 500 am Tag gratis), mit Quellen und Googles Suchvorschlägen. Nur auf Atzes Frage, keine Schleife. Behoben: Kleine Störungen schalteten die Suche für den ganzen Tag ab; Aufträge ohne Suchbedarf verbrauchten Suchen. Mit nachgestellten Antworten geprüft, am iPhone offen.

**Nachtrag 14:45:** Rechner (`alltagRechnen` in kern.js) versteht Geld, Stückpreis, Rabatt, MwSt, Trinkgeld, Teilen; rät nie. Damit rechnet der Code auch mehr Apple-Antworten nach. `G.einig` kennt Tausenderpunkte. Übergabe-Chat aktualisiert.

**Nachtrag 15:10, Atzes Idee „Drive als Server, Schweizer Uhrwerk“:** `haus.js`, Drive-Gehirn. `/haus Frage` oder ☰ → 🏠: Ein Gratis-Gehirn geht in höchstens 10 Schritten selbst durchs Drive (SUCHE, NEUESTE, ORDNER, LIES, SCHREIBE, FERTIG). Hausregeln im Code: lesen, neu anlegen nur in „FLINK-BOT Ablage“ (Wissen, Ergebnisse), kein Löschen, Ändern, Verschieben, Teilen. Private Dateinamen bleiben zu. Standard sieht es nur eigene Dateien (drive.file); „🗝 Ganzes Drive lesen“ fragt bei Google zusätzlich drive.readonly an, das bestätigt Atze selbst. Mit nachgebautem Drive geprüft, am iPhone offen. Ob Google den größeren Zugriff für unsere App zulässt, zeigt erst sein Tipp.
**Uhrwerk, Zahnräder:** Drive = Gedächtnis, Funk = Post zwischen KIs, FLINK-BOT = Denker, Kurzbefehl „FLINK Gehirn“ = Apple-Rechner, Claude = Baumeister. Als Nächstes: Forscher-Berichte und Ergebnisse von selbst in „Wissen“, Landkarte des Drive, Ordner auf dem iPhone per Kurzbefehl (App Dateien).

**Nachtrag 15:40, Atzes Idee „mehrere Server, wie ein Virus, aber für uns“:** `geflecht.js`. Ein Gedächtnis an drei Orten: Handy, Drive (eine eigene Datei), GitHub (`wissen.json`, öffentlich, nur lesen, gebaut mit tools/wissen.js). Übernommen vom Virus: Kopien, Prüfsumme, gegenseitige Heilung. Nicht übernommen: Selbstverbreitung, Verstecken, fremde Geräte. `/merk`, `/vergiss` (gilt überall), `/netz` (Zustand). Forscher-Berichte legen ihre Kurzfassung selbst hinein, passende Sätze gehen in jede Chat-Frage ein. Im Browser mit nachgebautem Drive geprüft: beschädigte Datei geheilt, gelöschtes Handy-Gedächtnis zurückgeholt, Vergessenes bleibt weg. Am iPhone offen.

**Nachtrag 15:50 (Atze: „sparsamer, revolutionär, soll sich selbst prüfen können“):** Statt schwerer Selfies (verworfen, zu viel Akku/Daten) schreibt das Handy einen winzigen Steckbrief „FLINK-BOT Stand.json“ in die Drive-Ablage. Darin: Version, Messlatte, Baupläne, Gedächtnis-Zahl, letzter Lauf — und das Offene sortiert in brauchtIphone, brauchtZeit, kannClaude. So liest Claude den Stand direkt aus dem Drive und baut gezielt das Fehlende, ohne dass Atze etwas abtippt. Nervensystem zwischen den drei Intelligenzen, ein paar hundert Zeichen. Geschrieben beim Start, beim Weglegen, alle 5 Min und beim „Los“-Lauf. Im Browser mit nachgestelltem Drive geprüft (schreibt und sortiert). Erfordert verbundenes Drive (bei Atze seit 15:38 verbunden).

**Nachtrag 16:10 (Atze: „KI-Agent für KI-Agenten; verleih ihm eigenen Willen; lern aus der Forschung und übertrag es"):**
- Übergabe von Claude an FLINK-BOT besteht schon (post/auftraege.json im Repo + eingefügte „AUFTRAG AN FLINK-BOT"-Blöcke; große Aufträge Ziel/Kette/App laufen durch die autonome Dirigent-Maschinerie; Ergebnis landet im Drive). Genau „ein KI-Agent, den eine KI bedient".
- MG4 gebaut: pakete.js. Fähigkeit = übertragbares Paket {Anleitung, Grenzen, Prüfungen, Messwerte}. Export/Import als Textblock, so wandert eine Fähigkeit zwischen Geräten (Chat, Drive, Geflecht). Prüft sich auf dem Handy selbst (Belege mg4_format/export/grenze). Entspricht der Forschung AOrchestra (Sub-Agent = Instruction+Context+Tools+Model) und DeepMind-Delegation (klare Rollen und Grenzen).
- Eigener Antrieb gebaut: wille.js. Ist nichts zu tun, wählt FLINK-BOT selbst die nächste nützliche Aufgabe (bauen > üben an der schwächsten Stelle > offene Wissenslücke erforschen). Harte Grenzen (FBWille.sicher): nur suchen/üben/bauen/prüfen, nie senden/zahlen/löschen, kein Cloud-Dauerlauf, höchstens alle 30 Min eine. „Ruf = geprüfte Erfolgsgeschichte" (DeepMind): FBWille.besteFaehigkeit wählt das Paket mit der höchsten gemessenen Güte (erst ab genug Nutzung). Bewusst eingegrenzt – die Fachwelt (Hugging Face „Fully Autonomous AI Agents Should Not be Developed") warnt vor völlig freien Agenten.
- Forschung gelesen: arXiv Intelligent AI Delegation (DeepMind), AOrchestra, AgentReputation, AutoGen/CrewAI/LangGraph. Ehrlich: „KI delegiert an KI" ist 2026 ein aktives Feld, kein absolutes Novum. Eigener Dreh: eine teure KI lagert an einen kostenlosen Schwarm auf dem eigenen Handy aus, um Credits zu sparen.
- iPhone-Wecker ehrlich geprüft: iOS-Kurzbefehle haben „Uhrzeit"- und „Wecker"-Automationen, die ohne Nachfrage laufen können, und können eine App/URL öffnen. ABER: iOS öffnet eine App nicht zuverlässig, solange das iPhone gesperrt ist (Apples Grenze, nicht umgehbar). Also kein echtes Hintergrund-Wecken für eine Web-App. Nächster Ausbau: beim Öffnen automatisch Aufträge holen und abarbeiten.


### Assistent: ein Gehirn mit Werkzeugen (22.12. abends)

Atzes Wunsch: ein eigener Assistent in der App, mit dem er nahtlos so weiterarbeiten kann wie mit Claude.
Beobachtet (von außen, Claude, ChatGPT, Gemini): 1. Der ganze Verlauf geht mit, nicht nur die letzten Sätze. 2. Ein einziges Gehirn entscheidet selbst, welches Werkzeug es braucht, und ruft Werkzeuge in einer Schleife auf, bis die Aufgabe erledigt ist. 3. Die Schritte sind sichtbar. 4. Ein Gedächtnis über Gespräche hinweg. 5. Es kennt den Projektstand, ohne dass man ihn erklärt. 6. Es sagt ehrlich, was nicht ging.
Befund vorher: FLINK-BOT hatte fast alle Einzelteile, aber viele feste Weichen (Fach, Schwarm, Team, Treppe) statt einer Schleife, schickte nur die letzten 8 Nachrichten mit (ältere auf 300 Zeichen gekürzt) und hatte eine feste Übergabe vom 22.12. 14:40 statt des laufenden Stands.
Gebaut (eigener Code, nichts kopiert):
- assistent.js (Kern, läuft auch in Node): Werkzeug-Schleife für Gemini (Funktionsaufrufe, Google-Suche im selben Aufruf, Denk-Signaturen gehen unverändert zurück) und für Anbieter im OpenAI-Format (OpenRouter gratis über openrouter/free, Groq). Lehnt Gemini das Mischen ab (HTTP 400), wird die Websuche ein eigenes Werkzeug. Modelle kommen aus der Liste des Anbieters, keine festen Namen. Tageslimit je Modell wird für den Tag gemerkt. Höchstens 8 Werkzeug-Schritte.
- Werkzeuge: projekt_stand, projekt_suchen, projekt_datei (nur Textdateien des Projekts, keine fremden Pfade), merken, erinnern, vergessen (Geheimes wird nie gemerkt), python (im Handy), seite_lesen (als fremdes Material umhüllt), websuche.
- assistent-ui.js: hängt den Kern in den Chat. Schalter „Assistent“ in den Einstellungen (Standard an). Kommt kein Gehirn durch, läuft der alte Weg. Knopf „🤝 Mein Assistent“ auf dem Pult und im Menü.
Labor: 21 von 21 Tests, 8 von 8 eingebauten Fehlern erkannt, Gesamt 626 von 626. Browser-Probe im iPhone-Format mit nachgestellten Anbietern bestanden.
Nicht belegt: echte Gratis-Gehirne. Offen ist vor allem, wie zuverlässig sie Werkzeuge aufrufen und ob das Tageslimit für mehrere Schritte je Frage reicht (jeder Werkzeug-Schritt ist eine Anfrage). Die Güte eines Gratis-Gehirns bleibt unter der von Claude.
Nicht angeschlossen: Drive-Gehirn, große Recherche, Team und Dateien bauen laufen weiter über ihre Befehle (/haus, /tief, /team, /bau).

### Oberfläche nach Geminis Entwurf (22.12. abends)

Atze schickte Geminis fertigen Entwurf (eine HTML-Seite) mit der Bitte, ihn einzubauen und mit der vorhandenen Logik zu verbinden.
Übernommen: Farben und Flächen, Kopfzeile (Menü links, Zahnrad rechts), ruhiger Start „Kann losgehen!“, Eingabe mit „+“ und Senden in der Akzentfarbe, Blatt hinter „+“, Modus-Schild über der Eingabe, rechte Leiste „Steuerung“, linke Leiste mit „+ Neuer Chat“ oben. Die Reiter-Leiste unten ist weg, ihre Ziele liegen in der Steuerung.
Verbunden mit Vorhandenem: Deep Research = /tief, Nachbauen = /bau, Drive-Gehirn = /haus, Datei & Foto = Anhang, Google-Suche und Sprechen (vorher Knöpfe in der Eingabe) liegen jetzt im Blatt. Steuerung: Trainer 1 hier, Trainer 2 in der Schaltzentrale, Pult, Werkzeuge, Einstellungen, Sicherung (ohne Schlüssel), Bericht kopieren, Schalter Assistent.
Bewusst nicht übernommen, weil es das nicht gibt oder weil es schaden würde: „PDF & Dokument“ (Plan-Schritt V12 ist offen), „ACE-Playbook“, die feste Projektliste (V13 offen), „Anti-Fake-Test“ als eigener Knopf (öffnet stattdessen das Training mit Gegenprobe und Schummler-Test), Schalter zum Abschalten von Schleuse und Wächter (Schutz bleibt an, nur Anzeige), eigene Schlüsselfelder in der Leiste (ein Knopf führt zu den vorhandenen Feldern).
Geändert am Verhalten: Die App startet im Chat. Das Pult öffnet sich nur noch von selbst, wenn ein Lauf aktiv war. Sonst über Zahnrad, „Pult: Gehirn bauen“.
Labor: design.tests.js 5 von 5 (auch: kein Knopf zeigt ins Leere), Browser-Probe im iPhone-Format bestanden. Auf dem iPhone noch nicht angesehen.

### Aussehen mit Gemini ändern (22.12. abends)

Atzes Wunsch: Gemini soll das Design selbst bearbeiten können. Gebaut: Das Aussehen liegt jetzt in eigenen Dateien (design.css, Flächen in design.js), Anleitung für KIs in GEMINI-DESIGN.md. In der App (Zahnrad): „Design für Gemini kopieren“, „Design von Gemini einfügen“, „Altes Aussehen zurück“. Kein GitHub-Zugang nötig.
Grenzen: nur Gestaltung (CSS), kein Programm, nichts aus dem Internet. Gilt nur auf diesem Handy. Neue Knöpfe oder Funktionen gehen so nicht. Neues läuft 30 Sekunden auf Probe und geht ohne „Behalten“ von selbst zurück. Die Schutz-Anzeige bleibt immer sichtbar.
Labor: design.tests.js 9 von 9, Browser-Probe mit nachgestellter Gemini-Antwort bestanden. Offen: echte Gemini-Antwort und Zwischenablage auf dem iPhone (sonst erscheint ein Feld zum Einsetzen).

### Politur nach Geminis Vorgabe (22.12. abends)

Kopfzeile, linkes Menü und Steuerung ohne Emojis, feine Strich-Symbole, nur ein Akzent-Knopf im Menü, ruhige Knöpfe, Schalter statt Haken. Die Schleusen-Ampel ist jetzt ein Punkt: grün = nichts gefunden, orange = Privates geschwärzt (Anzahl nur noch im Titel).
Abweichung: Die Farben in :root stehen ohne !important, sonst würde „Design von Gemini einfügen“ keine Farben mehr ändern können. Die Werte sind gleich. Die Texte der Steuerung liegen in design.js, nicht in design-gemini.js.
Behoben: „Design für Gemini kopieren“ tat beim ersten Tippen nichts, wenn das Grundaussehen noch lud. Es wird jetzt beim Start geladen.
Offen: In den anderen Fenstern (Einstellungen, Pult, Werkzeuge, Post, Training, Meldungen im Chat) stehen noch Emojis.

### Sanfte Bedienung und Lade-Kreise (22.12. abends, Geminis Vorgabe)

Knöpfe geben nach, Leisten, Blatt und Fenster gleiten, neue Nachrichten gleiten ins Bild, beim Nachdenken dreht sich ein Kreis, um den Stopp-Knopf läuft ein Ring.
Ergänzt gegenüber der Vorgabe: Die laufende Antwort wird mehrmals je Sekunde neu gezeichnet. Ohne Gegenmaßnahme würde sie dabei immer neu einblenden und der Kreis zurückspringen. Darum gleiten nur neue Nachrichten (.frisch) und der Kreis dreht über die Uhrzeit weiter (--fbz). Bei „Bewegung reduzieren“ am iPhone stehen die Kreise still. Die Stelle für Blatt und Steuerung liegt in design.css, nicht in design-gemini.js.
Labor: Browser-Probe im iPhone-Format, Winkel des Kreises über 12 Neuzeichnungen ohne Sprung (höchstens 5 Grad Abweichung). Auf dem iPhone noch nicht angesehen.

### Turbo-Kern (22.12. abends, Entwurf von Gemini, geprüft eingebaut)

Eingebaut: `turbo-kern.js` unverändert, Verbindung und Korrekturen in `turbo.js`.
- Laufende Antwort: nur das geänderte Stück wird angefasst, Markierung bleibt. Zusatz nötig: Code-Kästchen behalten beim Zeichnen ihre Nummer.
- Kontext: fester Teil oben, Wechselndes vor der letzten Frage.
- Regeln aus Korrekturen (`fb_ace_playbook`). Korrigiert gegenüber dem Entwurf: die neuere Korrektur gewinnt, 👎 trifft nur passende Regeln, „vergiss“ löscht auch Regeln.
- Gefunden und behoben: Der Assistent (Haupt-Weg) bekam das Lernbuch bisher gar nicht mit.
- Speicher: localStorage bleibt Hauptspeicher, Kopie in IndexedDB fängt „voll“ ab. Nichts wird verschoben oder gelöscht.

Nicht umgesetzt: Nachladen der schweren Skripte. Gemessen (Labor, iPhone-Format, Prozessor 4x gedrosselt): selbst alle genannten Teile wegzulassen brachte nur etwa 0,1 s von 0,43 s; Wächter braucht trainer/daten.js und trainer/lauf.js schon beim Start.
Schon vorhanden: Werkzeug-Schleife als Standard-Weg (Assistent).
Unbelegt: die Angabe „bis zu 60 % schneller durch Cache“. Nicht gemessen.

### Schwächen-Karte: jeder Teil gegen Claude, ChatGPT und Gemini (22.12. abends)

Belegt ist nur die Technik (Tests und Browser-Probe mit nachgestellten Gehirnen). Die Güte echter Gratis-Gehirne ist damit nicht gemessen.

| Teil | Schwäche gegenüber den Großen | Jetzt | Stand |
|---|---|---|---|
| Kopf (Assistent) | Konnte nur merken, rechnen, lesen, Projekt | Ruft selbst: App bauen, große Recherche, frühere Gespräche, Termin, Drive lesen | gebaut, Labor |
| Apps und Seiten bauen | Aussehen war Glückssache, niemand „sah hin“ | Gestaltungsregeln im Auftrag, Augen messen Kontrast, Schriftgröße, Knopfgröße, Rand; Nachbessern mit den Messwerten | gebaut, Labor |
| Lange Antworten | Hörten mittendrin auf | Schreibt bis zu zweimal von selbst weiter, sagt sonst ehrlich Bescheid | gebaut, Labor |
| Bedienung | Kein „Nochmal“, Frage nicht änderbar, Gespräche nicht durchsuchbar | Alle drei da, bei Fehlern Knopf „Nochmal versuchen“ | gebaut, Labor |
| Gedächtnis | Lernbuch erreichte den Assistenten nicht | Lernbuch, Regeln und Suche in alten Gesprächen | gebaut, Labor |
| Anzeige | Flackern beim Schreiben | Nur das geänderte Stück wird gezeichnet | gebaut, Labor |
| Speicher | 5-MB-Grenze | Kopie in IndexedDB fängt „voll“ ab | gebaut, Labor |
| Suche, Dateien, Python, Sprache, Vorschau | kein Rückstand in der Technik gefunden | unverändert | vorhanden |

Bleibt schwächer, mit 0 € nicht zu schließen:
- Das Gehirn selbst: Gratis-Modelle sind kleiner und haben Tageslimits. Die Hülle gleicht das nur zum Teil aus.
- Bilder und Fotos erzeugen: Geminis Bild-Modelle haben laut Google kein Gratis-Kontingent. FLINK-BOT zeichnet stattdessen SVG und sagt das offen.
- Arbeiten bei geschlossener App: Eine Webseite auf dem iPhone läuft nicht im Hintergrund weiter.
- Denk-Zusammenfassungen anzeigen: Schnittstelle vorhanden, laut Entwickler-Forum bei neuen Modellen unzuverlässig; ohne echten Schlüssel nicht prüfbar, darum nicht eingebaut.
- Echtes Sehen des Bildschirms: Die Augen messen, sie sehen kein Bild. Geschmack (schön oder nicht) misst niemand.

### Keine Bildzeichen mehr (22.12., Atze: „Mach diese ganzen hässlichen Zeichen weg“)

`rein.js` filtert alles, was angezeigt wird, auf allen Seiten und für künftige Bildschirme. Gespeichertes bleibt unverändert. Nicht angefasst: eigene Nachrichten des Nutzers, Code, Eingabefelder. Knöpfe, die nur ein Bildzeichen waren (Daumen, Papierkorb, Mikrofon), haben Linien-Symbole. Farbige Statuspunkte bleiben als kleine Punkte. Labor: alle Bildschirme geöffnet und abgesucht, 0 Funde.

### Nur eigene Gehirne (22.12., Atze: „Wir nehmen diese ganzen unnötigen Gehirne raus“)

Liegt ein Gehirn im Handy, läuft alles darüber (`eigen.js`): Gespräch, innere Aufträge (Recherche, Bauen, Prüfen), Forscher. Keine Gehirn-Suche, kein Tageslimit. Bei Wissens- und Aktuell-Fragen holen die Suchdienste Treffer, das eigene Gehirn antwortet daraus.
Nicht gelöscht, nur abgeschaltet: Schalter „Nur eigene Gehirne“ in den Einstellungen. Internet-Gehirne springen nur ein, solange kein eigenes Gehirn im Handy liegt, und für Bilder.
Regeln: nie zwei Rechnungen zugleich; das Gespräch überholt und unterbricht Hintergrund-Arbeit; liegt das Handy drei Minuten still und läuft weder Pult noch Forscher, ruht das Gehirn; Aufträge aus der Post nur bei laufendem Pult oder offener Post.
Apple Intelligence: Eine Webseite kann Apples Modell nicht selbst aufrufen (Safari auf dem iPhone hat die Schnittstelle „LanguageModel“ nicht). Es bleibt der Kurzbefehl im Pult.
Ehrlich: Das Handy-Gehirn ist klein. Der Assistent mit Werkzeugen ruht in diesem Modus. Apps bauen und große Recherche laufen, werden aber deutlich schwächer und langsamer. Geprüft nur mit nachgestelltem Handy-Gehirn. Tempo und Güte auf dem echten iPhone: nicht gemessen.

### Ein Update-Knopf statt Schaltzentrale (22.12., Atze: „Ich will einfach einen Update-Knopf“)

Menü → „Update“ → „Update starten“ (`update.js`): sucht die neueste Programm-Fassung, übt (Trainer 1), prüft nach (Trainer 2, Gegenprobe) und behält nur, was besteht. Kein Wechsel zwischen zwei Apps mehr. Liegt ein eigenes Gehirn im Handy, übt es in der ersten Runde mit (dauert länger, „Anhalten“ geht jederzeit).
Die Startadresse führt direkt zu FLINK-BOT. Nichts gelöscht: Die alte Schaltzentrale liegt unverändert unter `zentrale-alt.html`.
Die Trainer-Regeln sind unverändert (trainer/lauf.js). Beide Trainer liefen schon immer im selben Speicher des Geräts; getrennt waren nur die Bildschirme.
Labor: Ablauf mit nachgestelltem Trainingslager geprüft. Echtes Üben mit Material aus dem Netz auf dem iPhone: nicht geprüft.
