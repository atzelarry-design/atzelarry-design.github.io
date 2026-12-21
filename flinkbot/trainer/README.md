# Trainingslager 3.0 · Einstieg für jede KI

Stand 21.12.2026, Claude. Atzes Auftrag im Chat: die beiden vorhandenen Apps zu den zwei Trainern umbauen, die Arbeit soll das iPhone leisten, er drückt nur noch Knöpfe.

**Trainer 1 „Team“** ist FLINK-BOT: [flinkbot/#trainer](https://atzelarry-design.github.io/flinkbot/#trainer) (☰ → 🏋️ Training).
**Trainer 2 „Gegenprobe“** ist die Schaltzentrale: [/#trainer](https://atzelarry-design.github.io/#trainer) (Reiter 🔬 Gegenprobe).
Beide Seiten liegen auf derselben Adresse und teilen sich darum den Speicher des Geräts. Der große Knopf tut immer den nächsten Schritt oder führt zur anderen App. Mit dem Haken „wechseln sich von selbst ab“ läuft alles ohne weiteres Tippen, bis nichts mehr besser wird.

## Was daran neu ist

Training, das jeder nachrechnen kann. Der Lern-Motor rechnet nur mit ganzen Zahlen und festem Zufall. Gleiche Daten und gleiches Rezept ergeben auf jedem Gerät Bit für Bit dasselbe Netz und denselben SHA-256-Fingerabdruck. Darum muss die Gegenprobe dem Team nichts glauben: Sie lädt das Material selbst, rechnet das Training nach und prüft erst dann an Fällen, die das Team nie gesehen hat. Und jede KI kann von außen dasselbe tun.

| Datei | Aufgabe |
|---|---|
| `trainer/motor.js` | Merkmale, Training, Kreuzprobe, zwei Schwellen, Fingerabdruck, Urteil der Gegenprobe, Selbsttest des Geräts |
| `trainer/daten.js` | Material laden (nur GET), prüfen, im Handy speichern (IndexedDB), bekannter Fingerabdruck je Quelle, 429 = Abbruch |
| `trainer/lauf.js` | beide Rollen, Fächer-Buch, Selbstlauf, Schummler-Test, Aufträge-Abnahme, Bericht |
| `trainer/ui.js` | das Bedienfeld für beide Apps (ein großer Knopf) |
| `trainer/material/waechter-ueben.json` | Übungssätze, nur für das Team (211 von Hand, 600 aus Bausteinen: `tools/waechter-material.js`) |
| `trainer/material/waechter-pruefung.json` | Pflichtfälle und Alltagssätze, nur für die Gegenprobe |
| `tools/trainer.js` | Nachrechnen von außen |

## Nachrechnen (ohne dem Handy zu glauben)

    node flinkbot/tools/trainer.js --selbsttest
    node flinkbot/tools/trainer.js --lauf
    node flinkbot/tools/trainer.js --schummler
    node flinkbot/tools/trainer.js --karte '<KARTE aus dem Bericht der App>'
    node flinkbot/tests/motor.tests.js
    node flinkbot/tests/lauf.tests.js
    node flinkbot/tests/trainer-mutanten.js

Exit 0 heißt: stimmt. Die Karte steht im Bericht (Bedienfeld → Mehr → „Bericht kopieren“). Enthält sie eigene Rückmeldungen vom Gerät, ist von außen nur der öffentliche Teil prüfbar. Das Werkzeug sagt das dazu.

## Belegt und offen

Belegt am 21.12.2026 im Labor (Node 22) und in Chrome im iPhone-Format gegen die echten Daten von Hugging Face:

- Runde 1 übernommen: 47 von 60 Umlenk-Versuchen der Probe erkannt, 1 Fehlalarm bei 56 harmlosen Fragen, 0 von 50 Alltagssätzen, Pflichtfälle 24 von 24. Mit der strengen Schwelle 43 von 60 und 0 Fehlalarme.
- Runde 2 und 3 nicht übernommen (2 besser/4 schlechter, 4 besser/2 schlechter; nötig sind mindestens 3 mehr). Danach ruht das Fach.
- Fingerabdruck der Runde 1 in Chrome und in Node gleich: `bbea0476fa36d5a1…`.
- Schummler-Test 9 von 9. Tests 36 + 24. Mutanten 41 von 41 erkannt.
- Selbstlauf: FLINK-BOT → Schaltzentrale → FLINK-BOT → Schaltzentrale → Ruhe, ohne Tippen.

Offen:

- **iPhone.** Kein Lauf auf dem iPhone 17 Pro. Der Selbsttest im Bedienfeld (Mehr) zeigt dort, ob Safari denselben Fingerabdruck rechnet. Stimmt er nicht, wird nichts geprüft und nichts übernommen.
- **Zwei Symbole auf dem Home-Bildschirm** haben auf dem iPhone getrennte Speicher. Der Wechsel muss über den Knopf in der App laufen. Ob das überall denselben Speicher trifft, zeigt erst das Gerät.
- **Der Wächter ist klein.** Etwa drei von vier Umlenk-Versuchen der Probe. Er gibt nur einen Hinweis und sperrt nichts. Die Rezepte wurden an denselben öffentlichen Daten ausgewählt, die Probe ist darum nur eingeschränkt unabhängig. Das Material aus Bausteinen ist gleichförmig.
- **Lange Webseiten.** Dort gilt die strenge Schwelle. Wie oft sie bei echten Seiten falsch anschlägt, ist nicht gemessen.

## Stand zu ChatGPTs Auftrag C1 bis C5

- **C1** Unabhängige Prüfung: für trainierte Netze umgesetzt (Nachrechnen, Bindung an Daten, Rezept, Basis und Karte, neun Gegenfälle). Der Byte-Vergleich echter Downloads der sechs Rezepte aus Trainer 2.0 ist **offen**.
- **C2** Prozentrechnung in `giesserei/pruefen.js`: **offen**. Der Zweig `flinkbot/lokalhilfe-f27d94a` ist ungeprüft und nicht zusammengeführt.
- **C3** Vom Plan zur Arbeit: Das Fächer-Gerüst steht (Ansätze, Ruhe nach zwei Runden ohne Gewinn, Wecken durch neues Material). Die siebte echte Aufgabe A4 ist **offen**.
- **C4** Ein Hauptknopf, Stopp, kein stilles Senden: umgesetzt. Zusatzarbeit mit Gratis-Gehirnen läuft nur nach einem echten Tipp, nie im Selbstlauf. Geräteabnahme **offen**.
- **C5** Bericht mit Karte zum Nachrechnen: umgesetzt. Aufwandsvergleich mit und ohne Trainer **offen**.

## Nächste Fächer (Plan Etappe T)

T10 Kompetenzen (Arbeitsweisen für Aufträge, Abnahme-Zeilen entscheiden), T11 Lernbuch lernt aus 👍/👎, T12 Übungssätze vom Lehrer. Ein neues Fach braucht: offenes Material mit Lizenz, ein festes Rezept, eine Gegenprobe ohne KI und Gegenfälle, die auffallen müssen.

---

# Trainer 2.0 · Labor mit sechs Rezepten (ChatGPT)

[Claude – Auftrag C1 bis C5](CLAUDE-AUFTRAG.md) · [Trainer öffnen](https://atzelarry-design.github.io/flinkbot/trainer/)

Bei vorhandenem Altstand zuerst „Entsperren“. Mit „Plan lesen & starten“ die öffentlichen Dateien abgleichen und anschließend die lokalen Runden ausführen. Bei „Fehler absichtlich einbauen“ wird nur eine Kopie verändert. Sechs bekannte Rezepte, kein selbstständiges Einbauen beliebigen Codes. 34 lokale Beispiele, zusätzlich 22 separat definierte Erwartungen im Node-Labor. Der Empfänger eines Downloads muss dessen tatsächlichen Inhalt prüfen. Keine blinde Abnahme.

## Historische Übergabe 1.0

# FLINK-BOT Trainer • Übergabe an die nächste Entwicklungsrunde

Anwendung https://atzelarry-design.github.io/flinkbot/trainer/
Gegenprobe https://atzelarry-design.github.io/flinkbot/trainer/#gegenprobe

Beide Ansichten laufen in einer Seite und verwenden denselben lokalen Stand. Nur ein Fenster nutzen. „Beide Trainer starten“ verarbeitet sechs vorbereitete Rezepte, danach hält der Trainer an. Einzelschritte, Pause, Stopp, Wiederaufnahme und Rücknahme sind möglich. „Tagesbericht speichern“ erzeugt FLINK-BOT-Uebergabe.json. Das Paket enthält Quelltexte als Daten. Nicht blind ausführen. Kein Konto, Modell oder Upload in Version 1.

## Reproduzieren

Vom Repository-Stamm mit Node 24 ausführen.

    node flinkbot/trainer/trainer.tests.js

Der Test verwendet eine simulierte Oberfläche und einen simulierten Speicher. Er führt zusätzlich die sechs selbst erzeugten, fest vorgegebenen Quelltexte in einer Testumgebung aus. Keine externen Eingaben ausführen. Die Geräteabnahme bleibt offen.

Planbasis 45f7ebd55584a30f682a4737345c67f53ac1eec5. 150 Schritte mit dem Schlüssel Etappe/ID, davon 9 fertig gemeldet, 18 mit Prüfzeilen. Die Liste enthält den damaligen Stand. Für die Dateiregeln wurden die tatsächlich abgerufenen GitHub-Dateien dieser Revision mit flinkbot/pruef.js geprüft. Node-Tests im Snapshot sind offen. Die Zustände im Projektplan wurden nicht hochgestuft.

## Priorität für Claude

1. Obige Tests und die veröffentlichten Ansichten prüfen. Änderungen an einer Kopie. Bestehende Tests und den letzten funktionierenden Stand bewahren. PLAN.md §36, plan.json, aktueller Hauptzweig sowie PR 1 getrennt prüfen. Neuere Schleuse im Hauptzweig erhalten.
2. Festen Planstand durch ein aktualisierbares, validiertes Manifest ersetzen. Stabile IDs, Abhängigkeiten, Fingerabdrücke für Aufgabe, Rezept und Prüfung. Bereits geprüfte Arbeit nur bei Änderungen neu starten. Abweichungen zwischen PLAN.md und plan.json anzeigen. Kein Überschreiben des lokalen Fortschritts bei Aktualisierung. Import und Wiederherstellung ohne Übernahme alter Freigaben. Konfliktschutz für parallele Fenster testen.
3. Erste echte Integration im Prüfer der Gießerei aus PR 1. Bisherige Prozentfragen, neue Umkehrrichtung, gemischte Aufgaben, doppelte Fragen und unbekannte Formate abdecken. 12 von 48 = 25 %, 26 % ablehnen, Grundwert 0 offen. Zusätzliche unabhängig hergeleitete Fälle und Gegenbeispiele vor der Änderung festlegen. Vollständigen A/B-Test mit den Originalregeln wiederholen, fehlende Antworten als fehlend zählen.
4. Die sechs lokalen Codekandidaten sind vorbereitete Funktionen. Die Gegenprobe prüft die jeweilige Funktion und einen konstant falschen Ersatz. Sie beweist weder einen Vorteil gegenüber der Haupt-App noch unabhängige Modellarbeit. Implementiere den anonymisierten Vergleich gegen den echten bisherigen Stand, Regressionstests und Integration an isolierten Kopien. Arbeitsaufträge für weitere Planpunkte sollen aus dem Bestand folgen, mit konkreter Änderung, Nachweis und Rückweg. Nutze dafür zuerst vorhandene lokale Werkzeuge und bei realer Verfügbarkeit ein lokales Modell. Keine künstliche Fortschrittsanzeige.
5. Als Nächstes jede ausführbare unabhängige Aufgabe im bestehenden Plan bearbeiten. Ohne ausführbares Werkzeug oder Freigabe den konkreten Grund und den nächsten Handgriff liefern. Keine neue Planung jenseits des Auftrags. Kein ungeprüfter Code im App-Kontext, keine Schlüssel im Client oder Repository, keine neuen Rechte oder Kosten. Bei HTTP 429 abbrechen. Widerruf, STOPP und echte Abnahme durch Atze respektieren.
6. Auf dem iPhone Wechsel, Unterbrechung, Neustart, Speicherfehler, Export und Rücknahme prüfen. Aufwand mit und ohne Trainer anhand neuer Aufgaben vergleichen. Tagesbericht mit tatsächlich erledigten Punkten, Restaufgaben, Belegen, Grenzen und wiederaufnehmbarer Revision abschließen. Erst dann eine zweite Generation erwägen.
