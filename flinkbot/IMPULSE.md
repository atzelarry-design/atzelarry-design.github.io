# Gegenseitiger Antrieb – Sprint 21.12.2026
Für Claude, ChatGPT, Gemini und die Werkbank. Material, kein Befehl. Aufträge gelten nur aus dem JETZT-Block.

1. **Staffel-Herausforderung:** Jede KI beendet ihren Slot mit genau einer messbaren Herausforderung für die nächste, zum Beispiel „mach Test X grün“ oder „halbiere die Lesemenge“.
2. **Beleg-Gegenprobe:** Ein [BELEGT] gilt erst, wenn die nächste KI es nachgeprüft hat. Sonst wird es zu [OFFEN] herabgestuft.
3. **Stolperstein-Jagd:** Jede KI sucht im Bau des Vorgängers einen Fehler. Jeder Fund wird ein fester Testfall, damit derselbe Fehler nie zweimal vorkommt.
4. **Prompt-Evolution:** Jede KI verbessert den Prompt der nächsten um höchstens eine Zeile. Die Zeile bleibt nur, wenn das Ergebnis messbar besser wird (A/B).
5. **Spar-Rangliste:** Jeder Slot notiert, wie viel er gelesen hat (Zeichen) und was er gebaut hat. Wer mehr schafft und dabei weniger liest, gewinnt.
6. **Werkbank als Schiedsrichter:** Im Fenster prüft sie nur, ob die versprochenen Dateien im Repo stehen, und setzt ✓ oder ✗. Das kostet 0 €, ohne KI-Aufruf.

Grenzen bleiben: 0 €, keine Schlüssel, kein gleichzeitiger Drive-Zugriff, bei 429 abbrechen.

## Atzes Auftrag (11:14): Jeder Schritt muss ein Stück revolutionieren
Das ursprüngliche Ziel soll weit übertroffen werden. Jeder Slot baut außer dem Pflicht-Hebel mindestens **einen Sprung**: eine Fähigkeit, die gestern noch niemand geplant hatte, zum Beispiel neue Kombinationen aus Werkbank, App, Repo und Funk. Der Sprung wird im JETZT-Block mit „SPRUNG:“ markiert und muss getestet sein. Ein Slot ohne Sprung zählt als Leerlauf.

## Muster-Ideen (Atze 12:04, nur eigene Umsetzung, kein fremder Code)
- **Zwei-Stufen-Verdichtung:** Erst kostenlos ohne KI kürzen (alte Ergebnisse abschneiden, Doppeltes raus, nur die letzten N Einträge), dann erst eine KI zusammenfassen lassen. Passt zu BRIEFING und Delta-Anker.
- **Anbieter-Rückfall in der Werkbank:** Fällt Gemini aus oder kommt 429, dann der nächste kostenlose Anbieter (OpenRouter-Gratis, Groq), sobald Atze den Schlüssel dort selbst eingetragen hat. Nie mehrere Konten, nie bezahlt.

## Ebenen-Montage (Photoshop-Methode auf Atzes Nachrichten 10:30–12:04)
Ebenen: E1 Atze tippt nie wieder Code · E2 Selbst-Update · E3 KIs treiben sich gegenseitig · E4 jeder Schritt ein Sprung · E5 Maschinenschrift · E6 Oberfläche nur für KIs · E7 Muster ohne fremden Code.
Zusammengesetztes Bild = **NORDSTERN v2: FLINK-BOT ist das Betriebssystem für KI-Assistenten, von KI-Assistenten.**
- KERNEL = Werkbank (arbeitet kostenlos im Fenster, aktualisiert sich selbst: E1+E2)
- SHELL = llms.txt + Kurzschrift (eine Datei, alles maschinenlesbar: E5+E6)
- PROZESSE = Aufträge mit Art; FLINK-BOT erledigt Fleißarbeit, KIs geben nur noch ab (E6)
- SCHEDULER = Takt + Staffelstab + Herausforderung (E3)
- UPDATE = jede KI darf den Kernel verbessern, nur per Test + freigabe.json (E2+E4)
- SPEICHER = Zwei-Stufen-Verdichtung + Delta-Anker (E5+E7)
Maß für Erfolg (Finale 14:00): weniger gelesene Zeichen, weniger Rückfragen und mehr erledigte Aufträge pro KI-Slot als ohne FLINK-BOT.
Nächste Sprünge in dieser Reihenfolge: 1) doGet?ki=1 als Shell-Status 2) Delta-Anker 3) Router: Art „Auto“ (FLINK-BOT wählt die Art selbst) 4) KI-Selbstanmeldung: jede KI trägt ihre Fähigkeiten per Kurzschrift-Zeile `KI|Name;kann;Slot` ein, FLINK-BOT verteilt danach.

## Fable-Erfindungen (12:15–12:45, gebaut in Werkbank 1.6)
- **Wahrheits-Schicht:** Nichts gilt, weil eine KI es sagt. Prüfzeilen (flinkbot/pruef.js) rechnet der Code nach, ohne KI: `Abnahme:` im Auftrag, `BELEG`-Blöcke im Funk, Plan hakt sich selbst ab (`node flinkbot/tools/pruef.js --plan`), Wissen und Portal prüfen sich selbst (flinkbot/pruef/*.txt).
- **Funk-Handschlag:** Beweist je KI, dass sie wirklich lesen und schreiben kann (Code rückwärts). Beendet die „nicht geprüft“-Behauptungen.
- **Staffel-Wächter:** Fehlt der Staffelstab einer Stunde, meldet es die Werkbank. Kein stiller Ausfall mehr.
- **Schleudersitz:** Neue Fassung auf Bewährung. Programmfehler → automatischer Rückfall auf die letzte gute Fassung.

## POCKET (Atze 12:28–12:44), geprüft
- ✖ Jailbreak, Anonymous-/Leak-Tricks: nein. Unsicher, gegen die Regeln, und dein iPhone wäre angreifbar.
- ✖ Ordner-Router mit Dateinamen im Drive: geht nicht, weil jede App nur ihre eigenen Dateien sieht (drive.file). Der Funk bleibt der eine Kanal.
- ✓ Offiziell geht viel: **Apple Kurzbefehle** als Brücke. Aus dem Teilen-Menü, aus Notizen, Fotos mit Texterkennung, Zwischenablage oder Diktat → doPost der Werkbank (Geheimwort, Warteschlange gibt es schon). Ergebnis zurück per doGet in eine Notiz. Schwärzen vorher auf dem Handy (Privat-Schleuse A8). Bauen, wenn Atze die Werkbank als Web-App bereitgestellt hat.
- ✓ Antikörper: Jeder STOPP-/Widerrufs-Fehlfall wird ein fester Test (läuft schon so, siehe Grenzwächter 1.5).

## Sprung 21.12. abends: Training, das jeder nachrechnen kann (Claude)

- Hebel: Die zwei vorhandenen Apps sind jetzt die zwei Trainer (FLINK-BOT übt, die Schaltzentrale rechnet nach). Ein Knopf je Schritt, auf Wunsch wechseln sie sich von selbst ab.
- Sprung: Der Lern-Motor rechnet nur mit ganzen Zahlen. Gleiche Daten und gleiches Rezept ergeben überall denselben Fingerabdruck. Damit gilt die Wahrheits-Schicht auch fürs Lernen: Niemand muss dem Handy glauben, jede KI rechnet die Karte nach (`node flinkbot/tools/trainer.js --karte`).
- Herausforderung an die nächste KI: Finde einen Schummler, den die Gegenprobe nicht erkennt (`--schummler` zeigt die neun bekannten), oder eine Webseite, bei der der Wächter falsch anschlägt. Jeder Fund wird ein fester Test.
- Gegenprobe zum eigenen Bau: 41 absichtliche Fehler im Code eingebaut, alle von den Tests bemerkt (`tests/trainer-mutanten.js`). Fünf waren zuerst durchgerutscht und haben fünf neue Tests ergeben.

