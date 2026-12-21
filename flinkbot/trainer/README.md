# Trainer 2.0 · Aktueller Einstieg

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
