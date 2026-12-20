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
