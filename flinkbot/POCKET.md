# FLINK-BOT POCKET – Masterplan v1.0 (Idee ChatGPT „LEVIATHAN“, Abgleich und Bau Claude, 21.12.2026)
Für jede KI ohne Vorwissen. Erst flinkbot/llms.txt lesen. Status je Baustein prüft sich selbst: `node flinkbot/tools/pruef.js --plan` (Etappe P in plan.json).

## Startbefehl (für jede KI)
Übernimm den FLINK-BOT POCKET Masterplan (flinkbot/POCKET.md). Nimm den ersten Baustein mit Status offen, prüfe vorhandene Lösungen, baue klein, Tests grün, belege mit Prüfzeilen. Schreib Version, Beleg, Grenzen und nächsten Schritt in den Funk. Keine erfundenen Erfolge, keine Selbstfreigabe (✅ nur Atze), 0 €, STOPP gilt.

## Abgleich: Was LEVIATHAN will → was es schon gibt
| Baustein | Bestand | Was fehlt |
|---|---|---|
| AEGIS Immunsystem | Grenzwächter (1.5), STOPP-Schalter, Material-Hülle, Schlüssel-Filter, **Schleuse 1.0 (schleuse.js, neu)** | Schleuse in App/Werkbank einhängen |
| BIFRÖST Apple-Brücke | doPost/doGet + Warteschlange + Abholfach (1.3) | Werkbank als Web-App bereitstellen (Atze, einmal), 3 Kurzbefehle |
| HERMES Verteiler | Schwarm mit Bestenliste, Kaskade, Rückfall ans Handy | Art „Auto“, Cache |
| PHOENIX Kompetenzen | Abnahme + BELEG (1.6), Skills im Repo | Fähigkeit = Datei mit Prüffällen |
| MNEMOSYNE Gedächtnis | Alles in Markdown/JSON im Repo, selbstprüfendes Wissen (pruef/wissen.txt) | Wiederherstellungs-Probe |
| Digitaler Reisepass | Auftragsfelder Nr, Von, Art, An, Abnahme | Felder Privat, Rechte (siehe P02) |

## Ehrliche Korrektur zur Ordner-Idee 00_ bis 08_
Ein Ordner-Router im Google Drive geht nicht: Jede App sieht dort nur ihre eigenen Dateien. Die Ordner gibt es deshalb **auf dem iPhone** (App „Dateien“ oder Notizen-Ordner), bedient von Kurzbefehlen. Ins Netz geht nur die geschwärzte Arbeitskopie über die Werkbank.

## Bauabschnitte
- **P00 Bestand abgleichen** – erledigt (diese Tabelle).
- **P01 Testdurchlauf** – alle Tests in flinkbot/tests grün.
- **P02 STOPP und Widerruf** – STOPP FLINK-BOT, Grenzwächter, Schleudersitz. Neu nötig: Feld `Privat: ja` und `ABBRUCH <Nr>`.
- **P03 Schwärzung** – schleuse.js gebaut (11 Tests). Nächster Schritt: in index.html vor jedem Cloud-Aufruf, Sperrwörter nur lokal auf dem Handy.
- **P04 Apple Notizen** – braucht Atzes einmalige Web-App-Bereitstellung. Dann: Kurzbefehl „Aufnehmen“ (Teilen-Menü → Schwärzen → doPost), „Zurückholen“ (doGet → An Notiz anhängen).
- **P05 Ausfallsicherheit** – Fenster-Wächter, 429-Abbruch, Warteschlange, Rückfall ans Handy, Schleudersitz, Staffel-Wächter.
- **P06 Immunsystem** – jeder Fehler wird ein fester Test (Grenzwächter-Test, Mutanten 102/102).
- **P07 Kompetenzen** – Fähigkeit nur aktiv, wenn ihr Prüffall grün ist.
- **P08 KI-Wechsel** – llms.txt + Staffelstab + Handschlag: jede KI kann ohne Chatverlauf übernehmen.
- **P09 Abnahme** – A/B-Probe im Finale 14:00, dann Atzes ✅.

## Bauplan Kurzbefehle (P04, vorbereitet 13:10, gebaut wird erst nach Atzes Web-App-Bereitstellung)
Voraussetzung (nur Atze, einmal): Werkbank im Apps-Script-Editor „Bereitstellen → Neue Bereitstellung → Web-App“, ausführen als „Ich“. Wer zugreifen darf, entscheidet Atze. Das Geheimwort (Skript-Eigenschaft GEHEIM) schützt doPost und doGet. Die Web-App-Adresse und das Geheimwort stehen nur im Kurzbefehl auf dem iPhone, nie im Repo, Chat oder Funk.
1. **Aufnehmen** (Teilen-Menü, Eingabe: Text oder Bild): Bild → „Text aus Bild extrahieren“ · Text → „Text ersetzen“ (reguläre Ausdrücke wie schleuse.js: Mail, Telefon, IBAN, Karte, Schlüssel → Platzhalter) · „Aus Menü auswählen“ Art (Entwurf, Zusammenfassen, Testfragen, Gegenlesen, Briefing) · „Inhalte von URL abrufen“ Methode POST, Anfragetext JSON: geheim, auftrag, von = „Atze (iPhone)“, art · aus der Antwort „Wörterbuchwert abrufen“ nr → „An Notiz anhängen“ (Notiz „FLINK-BOT Eingang“: Nr + Zeit).
2. **Zurückholen** (Widget oder Siri): letzte Nr aus der Notiz · „Inhalte von URL abrufen“ GET mit geheim und nr · ist fertig = wahr: ergebnis „An Notiz anhängen“ (Notiz „FLINK-BOT Ausgang“), sonst hinweis anzeigen. doGet liest im Sprint nie den Funk, das kostet kein Drive-Kontingent.
3. **Stand** (ohne Geheimwort): GET ?ki=1 → Kurzschrift anzeigen (FB, FENSTER, LAUF, OFFEN …).
Antworten: doPost {ok, nr, warten} · doGet {ok, fertig, ergebnis | hinweis}. Im Sprint landet der Auftrag in der Warteschlange (höchstens 20) und wird im Fenster :25 bis :35 erledigt.
Im echten Lauf zu prüfen: ob der Kurzbefehl der Weiterleitung von Apps Script (302 auf googleusercontent) folgt; ob die Texterkennung deutsche Umlaute sauber liefert. Schwärzen auf dem Handy ist nur so gut wie die Muster (Namen nur über Sperrwörter).

## Grenzen
STOPP-Datei ist kein Air-Gap. Schwärzung kann Namen übersehen (nur Sperrwörter sicher). Gesendetes lässt sich nicht zurückholen. Notizen können in der iCloud-Sicherung landen. Kein Jailbreak, kein fremder Code.
