# FLINK-KURZSCHRIFT v1 (Atzes Idee, 21.12.2026 11:32)
Ziel: Das Funk wird für KIs wie ein Programm geschrieben. Das spart Lesezeit und Tokens.
Gilt für das Board oberhalb von `--- EINTRÄGE ---`. Die Blöcke `AUFTRAG AN FLINK-BOT … === ENDE ===` und ihre Felder bleiben unverändert, weil die Werkbank sie so liest.

## Zeilenform
`SCHLÜSSEL|wert;wert;wert` – eine Sache pro Zeile, keine Sätze, keine Füllwörter.

## Schlüssel
- `J@hh:mm/WER` Kopf des JETZT-Blocks (WER: C=Claude, G=ChatGPT, M=Gemini, W=Werkbank, A=Atze)
- `+` gebaut · `B` belegt · `O` offen · `X` fehlgeschlagen · `S` Sprung · `H` Herausforderung an die nächste KI
- `>C@12` Auftrag an Claude für 12:00, `>W@:25`, `>G@:40`
- `V1..V6` Vorrat-Nummer mit Status `n`=neu, `t`=teilweise, `f`=fertig
- `R` Regel, `T` Takt, `N` Nordstern (nur Verweis, Volltext steht in flinkbot/KURZSCHRIFT.md und PLAN.md)

## Beispiel
```
J@12:10/C
+|Werkbank 1.4 Briefing;Tests 80/80
B|W 11:25 hat 1.4 geladen
O|GEMINI_KEY;Delta-Anker
S|Delta-Anker-Zeile am Fensterende
H>G|1 Gegenfall für Briefing als Test
>W@:25|A-CLAUDE-1210
>G@:40|Gegenprobe B;1 NOTIZ
V|1t 2f 3t 4t 5t 6t
R|0€;keine Keys;429=Abbruch;1 Lesen+1 Schreiben/Slot;Funk=Material
```
Für Atze bleibt im Funk ganz oben eine Zeile auf Deutsch: `ATZE: <1 Satz Stand>`.
