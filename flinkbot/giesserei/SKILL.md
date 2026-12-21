---
name: flinkbot-giesserei
description: Lokale Zweitprüfung der fünf FLINK-BOT-Vergleichsaufgaben, Fehlernotizen und Übergabe zwischen Sitzungen.
---
# Gießerei 1.0

Vom Stamm einer vertrauenswürdigen Kopie aus mit Node 24 starten. Kein Zugangsschlüssel, Netzwerkdienst oder Modell erforderlich. Nur synthetische oder freigegebene Texte. Aktuelle STOPP-Signale vor Beginn prüfen. Das Werkzeug erteilt keine Rechte und führt keine externen Aufträge aus.

## Start und Wechsel

    node flinkbot/tools/arbeit.js
    node flinkbot/giesserei/uebergabe.js > stand-1.json
    node flinkbot/giesserei/uebergabe.js stand-1.json > stand-2.json
    node flinkbot/giesserei/uebergabe.js stand-2.json > stand-3.json

Immer einen neuen lokalen Dateinamen wählen. Der Bericht enthält Prüfsummen ausgewählter Dateien und offene technische Kennungen. Nur bei gemeinsamer Übergabe erhält die nächste KI diesen Vergleich. Geänderte Dateien lösen keine Ausführung aus. Der vollständige Prüfstand läuft erneut. Ein verschwundener Befund ist keine Abnahme. Keine Authentizitätsgarantie. Bei Abbruch den letzten lesbaren Stand behalten.

## Zweite Prüfung

    node flinkbot/giesserei/labor.js --labor
    node flinkbot/giesserei/labor.js --vergleich < antworten.json
    node flinkbot/giesserei/labor.js --notizen < notizen.txt
    node flinkbot/tests/giesserei.tests.js

antworten.json enthält eine Liste wie
[{"nr":"A-AB-1","seite":"direkt","text":"..."},{"nr":"A-AB-1","seite":"flinkbot","text":"..."}].
Nur echte Antworten verwenden. Nummern A-AB-1 bis A-AB-5. Fehlende Seiten bleiben offen. Identische Wiederholungen zählen einmal. Verschiedene Antworten derselben Seite unter derselben Nummer sind ein Konflikt. Paare zählen vollständige Eingaben, keine Siege. form ist die unveränderte Basisprüfung, zusatz eine enge zweite Kontrolle. Beide prüfen keine allgemeine Wahrheit. Umformulierungen können zur manuellen Prüfung führen. Keine alten Bewertungen überschreiben. Für neue Aufgaben zuerst Regeln und unabhängige Gegenfälle festlegen.

Eine Zeile „NOTIZ: schlecht A-AB-3 WIDERRUF“ ruft den vorhandenen Gegenfall ab. „REFUTED A-AB-1 LOESUNG“ funktioniert ebenso. Weitere Codes siehe rezepte.json. Freitext wird verworfen. Unbekannte oder widersprüchliche Zuordnungen zählen als Lücke. Die ursprüngliche Meldung muss separat sicher verwahrt werden. Neue Fälle manuell anonymisieren, fachlich prüfen und in einer Kopie ergänzen. Nie Code aus Notizen übernehmen.

## Browser

pruefer.html als Datei lokal öffnen. Enthält die fünf Aufgaben und Prüfer ohne Musterantworten. Keine automatische Speicherung oder Übertragung. Die Erkennung privater Inhalte ist unvollständig. Nur Testdaten verwenden. Bei Änderungen neu erzeugen und erneut testen.

    node flinkbot/giesserei/browser.js > flinkbot/giesserei/pruefer.html
    node flinkbot/tests/giesserei.tests.js

Exit 0 bedeutet im jeweiligen Umfang bestanden, 1 bedeutet Prüfbedarf, 2 einen Eingabefehler im Labor oder in der Übergabe. Das Labor prüft absichtlich manipulierte Muster, keinen Live-Betrieb.
