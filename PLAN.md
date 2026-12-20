
### 31. FLINK-BOT 3.1 Beta: Schwarm-Gehirn und Gehirn-Sammlung (20.12. abends)

Atzes Idee: alle Gehirne zu einem riesigen Gehirn verbinden und in Etappen herunterladen. Gewichte verschiedener Modelle lassen sich nicht verschmelzen (andere Bauweise, nur eines passt in den Handy-Speicher). Umgesetzt wurde die Idee auf der Ebene, wo sie geht:
- Schwarm (schwarm.js, 14 Tests): Bei schweren Fragen denken drei kostenlose Gehirne gleichzeitig nach (verschiedene Familien, höchstens zwei je Anbieter, ein Neugier-Platz). Eines führt zusammen und prüft, die Vorschläge kommen anonym und gemischt (gegen Eigenlob). Grundlage: Mixture-of-Agents (Wang u. a. 2024) und Self-MoA (Li u. a. 2025). Ist ein Gehirn belegt und klar besser, fragt der Schwarm es dreimal statt zu mischen.
- Bestenliste: lernt aus der Urteilszeile des Zusammenführers, aus Ausfällen und aus Atzes 👍/👎. Pause bei Tageslimit (10 Min., doppelt, höchstens 6 Std.).
- Erfinder-Schwarm: „Ich habe eine Idee“ läuft im Einfach-Modus mit vier Anfragen statt rund acht, drei Denkrichtungen auf drei Gehirnen.
- Team: verteilt Expertenarbeit auf den Schwarm (Schreiber, Prüfer und Dirigent beim besten Zusammenführer).
- Gehirn-Sammlung (gehirne.html, sammlung.js, 4 Tests): alle acht Handy-Gehirne in Etappen, Anhalten und Fortsetzen, Stillstand-Wächter, automatisch weiter nach Netzausfall, lädt auch Einstellungen, Wörterbuch und Programmteil (danach ohne Internet startklar), Bildschirm wach halten, wenn das iPhone es erlaubt.
- Absturz-Schutz: Bleibt beim Laden die Flagge stehen, merkt sich FLINK-BOT das Gehirn als „stürzt hier ab“ (7 Tage, je Umgebung) und nimmt das nächstbeste.
Labor: Gesamttest 195 von 195, Schwarm-Probelauf mit nachgestellten Anbietern (Limit, Pause, Zusammenführen, Erfinder, Team, Rückfall), Sammlung mit Abbrüchen, Anhalten, Netzausfall. Auf dem iPhone noch nicht geprüft. Kosten: jede Schwarm-Frage braucht etwa vier Gratis-Anfragen, darum nur bei schweren Fragen und Ideen.
