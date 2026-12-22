# Aussehen von FLINK-BOT ändern (für Gemini und andere KIs)

**Weg 1, ohne Zugriff auf GitHub (für die Gemini-App):** Atze tippt in FLINK-BOT auf Zahnrad, „Design für Gemini kopieren“, fügt den Text bei dir ein und schreibt seinen Wunsch dazu. Du antwortest mit einem ```css-Kasten. Er tippt auf „Design von Gemini einfügen“. Das gilt nur auf seinem Handy, zuerst 30 Sekunden auf Probe.

**Weg 2, mit Schreibzugriff auf dieses Projekt:** Nur diese zwei Dateien gehören dem Design:
- `flinkbot/design.css`: Farben, Abstände, Formen. Frei änderbar.
- `flinkbot/design.js`, Teil „Flächen (HTML)“: Aufbau, Texte und Reihenfolge von Plus-Blatt und Steuerung. Die Namen in `onclick` und `id` müssen bleiben.

Finger weg von allen anderen Dateien. Danach prüfen: `node flinkbot/tests/design.tests.js`. In `flinkbot/sw.js` die Nummer `flinkbot-v…` um 1 erhöhen, sonst zeigt das Handy ohne Netz das alte Aussehen.

Regeln: nichts aus dem Internet laden, Schutz-Anzeigen (`#schleuse_ampel`, `#d_schutz`) sichtbar lassen, keine Schalter zum Abschalten des Schutzes, Knöpfe mindestens 44 Pixel hoch.

Notausgang bei kaputtem Aussehen: https://atzelarry-design.github.io/flinkbot/?design=aus
