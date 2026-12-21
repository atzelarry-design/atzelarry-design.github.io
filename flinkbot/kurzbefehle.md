# FLINK-BOT Kurzbefehle für Atzes iPhone (POCKET P04, Stand 21.12.2026 14:15)

Drei Kurzbefehle in der Apple-App „Kurzbefehle“: **Aufnehmen**, **Übergeben**, **Zurückholen**. Nur offizielle Apple-Aktionen, kein Jailbreak, kein fremder Code, 0 €.

## Vorher, nur einmal (nur Atze)
1. Werkbank im Apps-Script-Editor öffnen (Desktop-Ansicht).
2. „Bereitstellen“ → „Neue Bereitstellung“ → Typ „Web-App“ → Ausführen als „Ich“. Wer zugreifen darf, entscheidest du.
3. Die Web-App-Adresse kopieren. Sie kommt **nur** in die Kurzbefehle auf dem iPhone. Nie in Chat, Repo oder Funk.
4. Das Geheimwort steht in der Skript-Eigenschaft `GEHEIM`. Auch das kommt nur in die Kurzbefehle.
5. In der App „Notizen“ zwei Notizen anlegen: „FLINK-BOT Eingang“ und „FLINK-BOT Ausgang“.

Ohne diesen Schritt geht nur Kurzbefehl 1 (Aufnehmen). Er braucht kein Netz.

## 1. Aufnehmen (bleibt auf dem iPhone)
Zweck: Text oder Bild aus dem Teilen-Menü sammeln und sofort schwärzen. Nichts geht ins Netz.
1. Neuer Kurzbefehl, Name „FLINK Aufnehmen“. Details: „Im Teilen-Menü anzeigen“ an, Eingabe: Text und Bilder.
2. Aktion „Wenn“: Kurzbefehl-Eingabe ist ein Bild → „Text aus Bild extrahieren“. Sonst → „Text“ mit der Kurzbefehl-Eingabe.
3. Fünfmal die Aktion „Text ersetzen“, jedes Mal „Reguläre Ausdrücke“ an. Genau in dieser Reihenfolge (gleiche Muster wie `flinkbot/schleuse.js`, ein Test hält beide gleich):
   - SCHLUESSEL: `AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|gsk_[A-Za-z0-9]{16,}|ya29\.[A-Za-z0-9_\-]{20,}` → `[SCHLUESSEL]`
   - MAIL: `[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}` → `[MAIL]`
   - IBAN: `\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,4})?\b` → `[IBAN]`
   - KARTE: `\b(?:\d[ \-]?){13,19}\b` → `[KARTE]`
   - TEL: `(?:\+|\b00)\d{1,3}[\s\-\/]?\(?\d{2,5}\)?[\s\-\/]?\d{3,}(?:[\s\-]?\d{2,})*|\b0\d{2,5}[\s\-\/]?\d{4,}(?:[\s\-]?\d{2,})*` → `[TEL]`
4. Für jedes deiner Sperrwörter (Namen, Adressen) eine weitere „Text ersetzen“-Aktion → `[PRIVAT]`. Die Sperrwörter stehen nur in diesem Kurzbefehl.
5. „Text“ mit Datum + geschwärztem Text → „An Notiz anhängen“, Notiz „FLINK-BOT Eingang“.
6. „Mitteilung zeigen“: „Aufgenommen und geschwärzt“.

## 2. Übergeben (an die Werkbank, doPost)
Zweck: den geschwärzten Text als Auftrag an FLINK-BOT geben.
1. Neuer Kurzbefehl „FLINK Übergeben“. Eingabe: Text (Teilen-Menü) oder sonst „Zwischenablage abrufen“.
2. Dieselben fünf „Text ersetzen“-Aktionen wie oben (doppelt hält besser: nie ungeschwärzt senden).
3. „Aus Menü auswählen“: Entwurf, Zusammenfassen, Testfragen, Gegenlesen, Briefing → Variable `Art`.
4. „Inhalte von URL abrufen“: URL = deine Web-App-Adresse. Methode **POST**. Anfragetext **JSON** mit den Feldern:
   - `geheim` = dein Geheimwort
   - `auftrag` = der geschwärzte Text
   - `von` = `Atze (iPhone)`
   - `art` = Variable `Art`
5. „Wörterbuchwert abrufen“ `ok`. „Wenn“ ok ist wahr: „Wörterbuchwert abrufen“ `nr` → „An Notiz anhängen“ (Notiz „FLINK-BOT Eingang“: `Übergeben <nr>` + Datum), dann „Mitteilung zeigen“ mit `warten`. Sonst: „Mitteilung zeigen“ mit `fehler`.

Die Werkbank antwortet `{ok, nr, warten}` oder `{ok: false, fehler}`. Im Sprint landet der Auftrag in der Warteschlange (höchstens 20) und wird im Fenster :25 bis :35 erledigt.

## 3. Zurückholen (Ergebnis abholen, doGet)
Zweck: das Ergebnis zu deiner letzten Nummer in die Notiz „FLINK-BOT Ausgang“ holen.
1. Neuer Kurzbefehl „FLINK Zurückholen“ (auch als Widget oder per Siri).
2. „Nach Eingabe fragen“: Nummer (Vorgabe: die letzte `A-I…` aus der Notiz „FLINK-BOT Eingang“).
3. „Inhalte von URL abrufen“: URL = Web-App-Adresse + `?geheim=<Geheimwort>&nr=<Nummer>`. Methode **GET**.
4. „Wörterbuchwert abrufen“ `fertig`. „Wenn“ fertig ist wahr: `ergebnis` → „An Notiz anhängen“ (Notiz „FLINK-BOT Ausgang“, mit Nummer und Datum). Sonst: „Mitteilung zeigen“ mit `hinweis`.
5. Ohne Nummer liefert die Werkbank `{ok, zuletzt}`.

Im Sprint liest doGet nie den Funk. Abfragen vom iPhone kosten kein Drive-Kontingent.

## Stand ohne Geheimwort
„Inhalte von URL abrufen“ GET Web-App-Adresse + `?ki=1` → „Ergebnis anzeigen“. Zeigt nur Fassung, Fenster, Zeiten, Nummern. Nie Inhalt.

## Grenzen (ehrlich)
- Im Kurzbefehl bleiben Platzhalter wie `[MAIL]` stehen. Zurücksetzen mit Nummern gibt es nur in der FLINK-BOT-App (Schleuse 1.1).
- Namen erkennt kein Muster sicher. Nur deine Sperrwörter schützen sie.
- Im echten Lauf zu prüfen: ob „Inhalte von URL abrufen“ der Weiterleitung von Apps Script folgt (302 auf googleusercontent) und ob die Texterkennung deutsche Umlaute sauber liefert.
- Gesendetes lässt sich nicht zurückholen. Notizen können in der iCloud-Sicherung landen.
- Die Ordner 00 bis 08 gibt es nur auf dem iPhone (App „Dateien“ oder Notizen-Ordner). Ein Drive-Ordner-Router geht nicht (drive.file).
