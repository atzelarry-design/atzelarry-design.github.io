# FLINK-BOT im Projekt einsetzen

In einer vertrauenswürdigen lokalen Projektkopie mit Node.js vom Repository-Stamm aus starten.

    node flinkbot/tools/arbeit.js
    node flinkbot/tools/arbeit.js --json

Beide Varianten lesen den aktuellen Plan, prüfen die vorhandenen Regeln und Wissensdateien und führen die Post-Simulation aus. Pro Lauf wird jedes erlaubte Testprogramm höchstens einmal gestartet. Der Bericht trennt fehlende Regeln, fehlende Belege und veraltete Prüfergebnisse. Keine Änderung an plan.json, keine automatische Freigabe. 0 bedeutet grün im geprüften Ausschnitt, 1 bedeutet Prüfbedarf, 2 einen Eingabe- oder Laufzeitfehler. Die Programme des Projekts laufen mit lokalen Benutzerrechten. Nur vertrauenswürdigen Code starten.

## Übergabe

Zuerst STOPP und Auftrag prüfen. Im JSON-Bericht plan.offen und wissen.offen lesen. Bei abweichend den gespeicherten Stand mit der Arbeitskopie vergleichen. Ein offener Punkt ist noch keine Reservierung. Beleg mit Git-Revision, Befehl, Ergebnis, Grenzen und nächstem Schritt im zugelassenen Kanal übergeben. Keine privaten Daten übernehmen. Die Prüfung deckt nur vorhandene Regeln ab. Zum Beispiel belegt P03 im Plan nur Dateien, Tests und einen Filterverweis.

## Rückruf als lokaler Stapel

    echo '[{"id":"D1","art":"Rueckruf","stopp":false,"quelle":"[PERSON_1] bittet um Rückruf."}]' | node flinkbot/tools/arbeit.js --stapel

Ohne antwort entsteht ein Entwurf. Mit dem zusätzlichen Feld antwort wird genau die freigegebene Satzform geprüft. Für absichtlich streng begrenzte Vorlagen, keine freie Bedeutungsprüfung. Nur neutrale IDs und Platzhalter verwenden. Keine Speicherung, kein Versand, kein aktiver STOPP-Abgleich mit einem Server. Einen aktiven Stopp vor Aufruf beachten. Maximal 500 Vorgänge. Abweichungen manuell prüfen.

## Post

Der manuelle Zettel zeigt vor der Übergabe die geschwärzte Fassung. Der Verlauf ist beim Laden abgewählt. „Frag Claude …“ und gleichartige Befehle öffnen dieselbe Vorschau. Direkte Funknachrichten verlangen eine Bestätigung. Namen und freie Geheimnisse können unerkannt bleiben. Andere Exportwege, automatisierte Antworten und Cloud-Chats sind nicht durch diese Vorschau abgedeckt. Bei unklarem Versand zuerst die Nummer im Funk abgleichen.

    node flinkbot/tests/arbeit.tests.js
    python3 flinkbot/tests/post_vorschau.py

Der erste Test simuliert DOM und Transport. Der zweite braucht Playwright mit installiertem Chromium. Für die Geräteabnahme mit neutralem Material Abbruch, geänderten Text, Filterausfall, richtige Zielanzeige und genau eine Rückgabe am iPhone prüfen. Bis dahin bleibt die Geräteabnahme offen. Rückweg vor Übernahme ist der unveränderte Hauptzweig.
