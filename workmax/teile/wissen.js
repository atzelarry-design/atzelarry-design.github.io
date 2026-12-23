
/* WORK-MAX – Grundwissen Studium. Fest eingebaut, funktioniert ohne Internet und ohne KI.
   Allgemeine Regeln des wissenschaftlichen Arbeitens im deutschsprachigen Raum; Einzelheiten legt jede Hochschule selbst fest. */
var HWW = (function () {
  "use strict";
  var EINTRAEGE = [
    { id: "start", titel: "Noch nie studiert? Das Wichtigste in zwei Minuten", kurz: "Wie Studium und Prüfungen grob funktionieren.",
      text: ["Ein Studium besteht aus Modulen. Ein Modul ist ein Themenblock mit einer oder mehreren Veranstaltungen und meist einer Prüfung am Ende. Für jedes bestandene Modul gibt es Leistungspunkte (ECTS). Ein Bachelor hat meist 180 davon, verteilt auf sechs Semester; ein Semester ist ein halbes Jahr.",
        "Geprüft wird nicht nur mit Klausuren. Sehr oft schreibst du eine Hausarbeit, hältst ein Referat oder gibst am Ende eine Abschlussarbeit ab. Bei all dem zählt dieselbe Grundregel: Du stellst eine Frage, beantwortest sie mit Hilfe von Fachliteratur und zeigst bei jeder Aussage, woher du sie hast.",
        "Was genau verlangt wird, steht an drei Stellen: in der Prüfungsordnung deines Studiengangs, im Leitfaden deines Fachbereichs („Hinweise zum wissenschaftlichen Arbeiten“) und in dem, was deine Lehrperson sagt. Wenn sich etwas widerspricht, gilt die Lehrperson für ihre Veranstaltung. Nachfragen ist normal und erwünscht."] },
    { id: "begriffe", titel: "Begriffe, die alle benutzen und niemand erklärt", kurz: "Semester, Modul, ECTS, Seminar, Leitfaden, Kolloquium und mehr.",
      text: ["Semester: ein Studienhalbjahr (Wintersemester etwa Oktober bis März, Sommersemester April bis September). Modul: Themenblock mit Prüfung. ECTS oder Leistungspunkte: Maß für den Arbeitsaufwand; ein Punkt steht für etwa 25 bis 30 Stunden.",
        "Vorlesung: Eine Lehrperson trägt vor. Seminar: kleinere Gruppe, in der gelesen, diskutiert und präsentiert wird; hier entstehen die meisten Hausarbeiten. Tutorium: Übungsgruppe, oft von Studierenden geleitet. Sprechstunde: fester Termin, zu dem du mit Fragen zu Lehrenden gehen kannst.",
        "Prüfungsordnung: das Regelwerk des Studiengangs (Fristen, Wiederholungen, Umfang von Abschlussarbeiten). Leitfaden: die Formvorgaben deines Fachs (Zitierweise, Schrift, Ränder). Matrikelnummer: deine Nummer als Student*in. Exposé: kurzer Plan einer größeren Arbeit. Kolloquium: Gespräch oder Vortrag zur Abschlussarbeit. Kommiliton*innen: die anderen Studierenden."] },
    { id: "formen", titel: "Hausarbeit, Referat, Essay, Abschlussarbeit: was ist was?", kurz: "Die üblichen Arbeitsformen und ihr Umfang.",
      text: ["Hausarbeit: schriftliche Arbeit zu einer eigenen Fragestellung, meist 10 bis 20 Seiten, mit Einleitung, Hauptteil, Schluss und Literaturverzeichnis. Referat: Vortrag im Seminar, oft mit Folien und Handout. Essay: kürzerer, argumentierender Text, in dem deine eigene Position stärker zählt; belegt wird trotzdem.",
        "Exposé: zwei bis fünf Seiten Plan für eine größere Arbeit – Thema, Frage, Vorgehen, Zeitplan, erste Literatur. Bachelorarbeit: erste große eigenständige Arbeit, oft 30 bis 40 Seiten in etwa zwei bis drei Monaten. Masterarbeit: umfangreicher und mit höherem Anspruch an Eigenständigkeit. Dissertation: Doktorarbeit, ein eigener Beitrag zur Forschung über mehrere Jahre.",
        "In Kunst und Gestaltung kommen eigene Formen dazu: die Werkreflexion (schriftlicher Teil zu einer künstlerischen Arbeit), Konzept- und Ausstellungstexte. Die genannten Seitenzahlen sind übliche Größenordnungen; verbindlich ist, was dein Fach vorgibt."] },
    { id: "wissenschaftlich", titel: "Was heißt „wissenschaftlich arbeiten“?", kurz: "Nachvollziehbar, belegt, ehrlich über Grenzen.",
      text: ["Wissenschaftlich arbeiten heißt nicht, kompliziert zu schreiben. Es heißt: Jemand anderes kann jeden deiner Schritte nachvollziehen und überprüfen. Dafür stellst du eine klare Frage, sagst, wie du vorgehst, stützt dich auf geprüfte Fachliteratur und trennst sauber zwischen dem, was andere herausgefunden haben, und dem, was du selbst daraus schließt.",
        "Drei Dinge machen den Unterschied zu einem Meinungstext: Belege (woher weiß ich das?), Begriffe (was genau meine ich mit diesem Wort?) und Grenzen (was kann meine Arbeit nicht zeigen?). Wer offen sagt, was unsicher ist, arbeitet wissenschaftlicher als jemand, der alles behauptet."] },
    { id: "fragestellung", titel: "Vom Thema zur Fragestellung", kurz: "Warum eine gute Frage die halbe Arbeit ist.",
      text: ["Ein Thema ist ein Gebiet („Wohnungslosigkeit“). Eine Fragestellung ist eine Frage, die du auf deinen Seiten wirklich beantworten kannst („Wie gut ist belegt, dass Housing First die Wohnstabilität erhöht?“). Arbeiten ohne klare Frage werden zu Nacherzählungen und bekommen selten gute Noten.",
        "So kommst du hin: erst grob einlesen, dann eingrenzen – nach Ort, Zeit, Gruppe, Blickwinkel oder Methode. Gute Fragen beginnen oft mit „inwiefern“, „wie“ oder „unter welchen Bedingungen“ und lassen sich nicht mit Ja oder Nein abhaken. Prüfe am Ende: Kann ich die Frage mit der vorhandenen Literatur im vorgegebenen Umfang beantworten? Wenn nicht, enger fassen.",
        "Die Fragestellung steht in der Einleitung, und der Schluss beantwortet genau sie. Alles, was nicht zur Antwort beiträgt, gehört nicht in die Arbeit."] },
    { id: "literatur", titel: "Literatur finden", kurz: "Bibliothek, Datenbanken, Schneeballsystem – und was eine DOI ist.",
      text: ["Fang im Katalog deiner Hochschulbibliothek an; dort sind auch E-Books und Fachzeitschriften freigeschaltet, die sonst Geld kosten. Dazu kommen Fachdatenbanken (die Bibliothek listet die für dein Fach) und frei zugängliche Suchmaschinen für Forschung.",
        "Das Schneeballsystem ist der schnellste Weg: Nimm einen aktuellen, guten Text zu deinem Thema und sieh in sein Literaturverzeichnis. Was dort mehrfach auftaucht, ist wichtig. Ein Überblicksartikel oder ein Handbuchbeitrag ist ein idealer Start.",
        "DOI und ISBN sind Kennnummern: Die DOI gehört zu einem Aufsatz oder Kapitel und führt als Link (doi.org/…) dauerhaft dorthin. Die ISBN gehört zu einem Buch. Mit beiden lässt sich prüfen, ob es eine Quelle wirklich gibt – das macht in WORK-MAX der Bereich „Quellen“."] },
    { id: "quellenqualitaet", titel: "Welche Quellen darf ich verwenden?", kurz: "Zitierfähig, zitierwürdig – und wozu Wikipedia taugt.",
      text: ["Zitierfähig ist, was veröffentlicht und für andere auffindbar ist. Zitierwürdig ist, was fachlich geprüft wurde: Fachbücher aus Wissenschaftsverlagen, Aufsätze in Fachzeitschriften (oft von anderen Forschenden begutachtet, das heißt „Peer Review“), Beiträge in Handbüchern, Berichte von Behörden und Forschungsinstituten, Gesetzestexte.",
        "Nur zum Einstieg, nicht als Beleg: Wikipedia, Lernplattformen, die meisten Webseiten, Ratgeber, Hausarbeiten anderer Studierender. Nutze sie, um ein Thema zu verstehen und Stichwörter zu finden – zitiere dann die Fachliteratur, auf die sie verweisen.",
        "Prüffragen für jede Quelle: Wer hat das geschrieben, und mit welcher Fachkenntnis? Wo ist es erschienen? Wie alt ist es? Werden Belege genannt? Zeitungsartikel, Interviews, Bilder oder Social-Media-Beiträge können trotzdem in die Arbeit – dann als Material, das du untersuchst, nicht als Beleg für Fakten."] },
    { id: "lesen", titel: "Lesen und Notizen machen", kurz: "Exzerpieren: so, dass du später richtig zitieren kannst.",
      text: ["Lies mit deiner Fragestellung im Kopf: erst Zusammenfassung, Einleitung und Schluss, dann nur die Teile genau, die du brauchst. Niemand liest für eine Hausarbeit zwanzig Bücher von vorn bis hinten.",
        "Schreib dir beim Lesen sofort drei Dinge auf: die vollständigen Angaben zur Quelle, die Seitenzahl jeder Stelle und ob deine Notiz wörtlich abgeschrieben oder in eigenen Worten ist. Diese drei Angewohnheiten verhindern fast alle späteren Probleme mit fehlenden Belegen und versehentlichem Abschreiben.",
        "Eigene Gedanken, die dir beim Lesen kommen, getrennt notieren – in WORK-MAX gehört das ins Gedankenarchiv."] },
    { id: "gliederung", titel: "Aufbau: Einleitung, Hauptteil, Schluss", kurz: "Was in welchen Teil gehört und wie lang er sein soll.",
      text: ["Einleitung (etwa ein Zehntel des Textes): Worum geht es, warum ist es wichtig, wie lautet die Fragestellung, wie gehst du vor, wie ist die Arbeit aufgebaut? Die Einleitung verspricht, was der Rest hält – viele schreiben sie zuletzt.",
        "Hauptteil: Begriffe klären, Forschungsstand darstellen, dann die eigene Untersuchung oder Argumentation. Jedes Kapitel hat eine Aufgabe für die Antwort auf die Frage. Die Gliederung ist nummeriert (1, 1.1, 1.2, 2 …); ein Unterpunkt allein kommt nicht vor: Wer 2.1 schreibt, braucht auch 2.2.",
        "Schluss (ebenfalls etwa ein Zehntel): Die Frage beantworten, die wichtigsten Ergebnisse bündeln, Grenzen benennen, einen Ausblick geben. Keine neuen Belege und keine neuen Themen. Danach folgen Literaturverzeichnis und, falls nötig, Abbildungsverzeichnis und Anhang."] },
    { id: "zitieren", titel: "Zitieren: die Grundregeln", kurz: "Direkt, sinngemäß, Kurzbeleg, Literaturverzeichnis.",
      text: ["Alles, was nicht von dir stammt, bekommt einen Beleg – wörtliche Übernahmen genauso wie Gedanken, Zahlen und Bilder. Direktes Zitat: Wort für Wort, in Anführungszeichen, mit Seitenzahl. Sinngemäßes Zitat (Paraphrase): in deinen eigenen Worten und deinem eigenen Satzbau, ebenfalls mit Beleg, oft mit „vgl.“ eingeleitet.",
        "Es gibt zwei große Arten zu belegen. Im Text in Klammern: (Eco 2007: 45) – üblich in Sozialwissenschaften, Psychologie, Wirtschaft. Oder in Fußnoten: eine hochgestellte Zahl im Text, die Angabe unten auf der Seite – üblich in Geschichte, Kunst- und Literaturwissenschaft, Recht. Welche gilt, steht im Leitfaden deines Fachs. Wichtig ist, dass du in der ganzen Arbeit bei einer Art bleibst.",
        "Am Ende steht das Literaturverzeichnis mit allen Quellen, die du im Text belegt hast – nicht mehr und nicht weniger –, alphabetisch nach Nachnamen. Die genaue Form (Punkte, Kommas, Reihenfolge) setzt in WORK-MAX die Zitierhilfe im Bereich „Quellen“."] },
    { id: "plagiat", titel: "Plagiat – und wie du es sicher vermeidest", kurz: "Was als Täuschung gilt und welche Gewohnheiten schützen.",
      text: ["Ein Plagiat liegt vor, wenn fremde Texte, Gedanken, Daten oder Bilder als eigene erscheinen, weil der Beleg fehlt. Das gilt auch, wenn du umformulierst, übersetzt oder nur einzelne Wörter tauschst. Hochschulen werten das als Täuschungsversuch; die Folgen reichen von „nicht bestanden“ bis zum Ausschluss vom Studium.",
        "Die meisten Fälle entstehen nicht aus Absicht, sondern aus unsauberen Notizen. Deshalb: beim Lesen immer Quelle und Seite notieren; wörtliche Abschriften sofort kennzeichnen; beim Schreiben erst den Gedanken verstehen, das Buch zuklappen und dann in eigenen Worten formulieren; am Ende jede Aussage fragen: Woher weiß ich das?",
        "Ebenso unzulässig: Quellen angeben, die du nicht gelesen hast, und Quellen oder Daten erfinden. WORK-MAX nennt deshalb keine Quelle aus dem Gedächtnis, sondern nur, was es in einer Datenbank gefunden hat."] },
    { id: "ki", titel: "KI im Studium", kurz: "Was erlaubt ist, entscheidet die Hochschule – so findest du es heraus.",
      text: ["Ob und wie du KI-Werkzeuge für Prüfungsleistungen nutzen darfst, ist nicht einheitlich geregelt. Manche Hochschulen erlauben es grundsätzlich, andere nur für bestimmte Schritte, viele verlangen, dass du die Nutzung angibst. Maßgeblich sind die Regeln deiner Hochschule und die Ansage der Lehrperson für die jeweilige Prüfung.",
        "Nachsehen kannst du im Leitfaden deines Fachs, auf den Seiten der Hochschule zum Thema KI und in der Erklärung, die du mit der Arbeit unterschreibst. Im Zweifel: vor dem Schreiben fragen.",
        "Unabhängig von den Regeln gilt für jede KI, auch für diese: Sie kann sich irren und Dinge erfinden. Verlass dich bei Fakten nur auf das, was du an der Quelle selbst nachgelesen hast."] },
    { id: "schreiben", titel: "Wissenschaftlich schreiben, ohne steif zu klingen", kurz: "Klar, genau, sachlich.",
      text: ["Guter wissenschaftlicher Stil ist klar: ein Gedanke pro Satz, das Wichtige im Hauptsatz, Fachbegriffe einmal erklären und dann beibehalten. Lange Schachtelsätze und Fremdwörter machen einen Text nicht wissenschaftlicher, nur schwerer.",
        "Sei genau statt stark: „häufig“, „in dieser Studie“, „vermutlich“ sind ehrlicher als „immer“ und „beweist“. Wertende Wörter und Umgangssprache weglassen. Jeder Absatz hat eine Aussage, und Übergänge sagen, wie es weitergeht („Daraus folgt“, „Dagegen spricht“).",
        "Ob du „ich“ schreiben darfst, ist je nach Fach verschieden; viele erlauben es in Einleitung und Schluss. Auch die Form geschlechtergerechter Sprache ist oft freigestellt – wichtig ist, sie durchzuhalten. Fremde Zitate werden dabei nie verändert."] },
    { id: "form", titel: "Formales: Titelblatt, Verzeichnisse, Layout", kurz: "Was fast überall verlangt wird.",
      text: ["Fast immer verlangt: ein Titelblatt (Hochschule, Veranstaltung, Lehrperson, Titel der Arbeit, dein Name, Matrikelnummer, Abgabedatum), ein Inhaltsverzeichnis mit Seitenzahlen, der Text mit Seitenzahlen, das Literaturverzeichnis und eine unterschriebene Erklärung, dass du die Arbeit selbst verfasst und alle Hilfen angegeben hast. Den Wortlaut dieser Erklärung gibt die Hochschule vor.",
        "Übliches Layout: gut lesbare Schrift in 11 oder 12 Punkt, Zeilenabstand 1,5, Ränder für Korrekturen, Blocksatz. Die genauen Maße stehen im Leitfaden. Der Umfang zählt meist ohne Titelblatt und Verzeichnisse.",
        "Bilder und Tabellen bekommen eine Nummer, eine Unterschrift und einen Nachweis, woher sie stammen; ab einigen Abbildungen kommt ein Abbildungsverzeichnis dazu."] },
    { id: "zeitplan", titel: "Zeitplan: rückwärts vom Abgabetag", kurz: "Wie du eine Arbeit in Etappen teilst.",
      text: ["Plane vom Abgabetermin rückwärts und halte die letzte Woche frei für Korrektur, Formatierung und Unvorhergesehenes. Eine brauchbare Faustregel für die übrige Zeit: ein Drittel Einlesen und Fragestellung, ein Drittel Schreiben, ein Drittel Überarbeiten.",
        "Etappen einer Hausarbeit: Thema eingrenzen und Frage formulieren · Literatur beschaffen · lesen und Notizen machen · Gliederung mit der Lehrperson abstimmen · Rohfassung schreiben (nicht perfekt, nur vollständig) · überarbeiten · Belege und Verzeichnis prüfen · Korrektur lesen lassen · abgeben.",
        "Trag die Frist in WORK-MAX beim Projekt ein. Wenn du merkst, dass es eng wird: früh mit der Lehrperson sprechen; eine Verlängerung muss vor Ablauf der Frist beantragt werden."] },
    { id: "kunst", titel: "Schreiben im Kunst- und Gestaltungsstudium", kurz: "Werkreflexion, Bildnachweise und die Rolle der eigenen Stimme.",
      text: ["Texte über die eigene Arbeit bestehen aus zwei Stoffen. Das eine weißt nur du: was die Arbeit ist, wie sie entstand, welche Entscheidungen du getroffen und was du verworfen hast, was sie auslösen soll. Das andere lässt sich nachlesen: der Zusammenhang in Kunstgeschichte und Theorie, die Positionen, auf die du dich beziehst. Der erste Teil darf und soll in deiner Stimme stehen; der zweite wird belegt wie in jeder anderen Arbeit.",
        "Beschreibe ein Werk so, dass jemand es sich vorstellen kann, der es nie gesehen hat: Material, Maße, Ort, Dauer. Abbildungen bekommen die Werkdaten als Unterschrift (Urheber*in, Titel, Jahr, Material, Maße, Standort) und einen Bildnachweis; bei eigenen Arbeiten nennst du, von wem das Foto ist.",
        "In kunst- und geisteswissenschaftlichen Fächern wird meist mit Fußnoten belegt. WORK-MAX stellt dir dazu im Projekt gezielte Fragen und erfindet nichts über deine Arbeit."] },
    { id: "abgabe", titel: "Überarbeiten und abgeben", kurz: "Die Prüfliste für den letzten Durchgang.",
      text: ["Überarbeite in getrennten Durchgängen: erst Inhalt (Beantwortet der Schluss die Frage? Trägt jedes Kapitel dazu bei?), dann Sprache, dann Form. Lies den Text einmal laut oder lass ihn dir vorlesen – so fallen holprige Sätze auf. Bitte eine zweite Person um einen Blick.",
        "Prüfliste: Steht hinter jeder fremden Aussage ein Beleg? Steht jede belegte Quelle im Verzeichnis, und jede Quelle im Verzeichnis im Text? Stimmen Namen, Jahr und Seitenzahlen? Stimmen Inhaltsverzeichnis und Überschriften überein? Sind Titelblatt und Erklärung vollständig? Ist der Umfang eingehalten?",
        "Abgabeform und Frist stehen in der Ankündigung der Prüfung: gedruckt, als PDF oder über ein Portal. Eine Datei immer als PDF sichern, damit sich das Layout nicht verschiebt, und eine Kopie behalten."] }
  ];
  /* Zusaetzliche Suchwoerter je Eintrag (so findet die Suche einen Eintrag auch unter anderen Namen). */
  var STICHWORTE = {
    start: "anfang anfangen einstieg neu erstsemester studium studieren überblick",
    begriffe: "begriff bedeutung semester modul ects leistungspunkte credits vorlesung seminar tutorium sprechstunde prüfungsordnung leitfaden matrikelnummer exposé kolloquium kommilitonen",
    formen: "hausarbeit referat essay exposé bachelorarbeit masterarbeit doktorarbeit dissertation abschlussarbeit umfang seiten länge lang werkreflexion",
    wissenschaftlich: "wissenschaft wissenschaftlich nachvollziehbar objektiv",
    fragestellung: "thema eingrenzen forschungsfrage frage leitfrage these",
    literatur: "literatur suchen recherche recherchieren bibliothek katalog datenbank doi isbn schneeball finden",
    quellenqualitaet: "quelle quellen seriös zitierfähig zitierwürdig wikipedia internet webseite peer review vertrauenswürdig",
    lesen: "lesen exzerpt exzerpieren notizen zusammenfassen",
    gliederung: "gliederung aufbau struktur einleitung hauptteil schluss fazit kapitel inhaltsverzeichnis",
    zitieren: "zitieren zitat zitate beleg belege fußnote fußnoten klammer paraphrase vgl kurzbeleg literaturverzeichnis quellenangabe harvard apa",
    plagiat: "plagiat abschreiben täuschung kopieren eigenständigkeit",
    ki: "ki chatgpt claude künstliche intelligenz erlaubt verboten hilfsmittel kennzeichnen",
    schreiben: "schreiben stil sprache formulieren ich-form gendern satz",
    form: "formales format formatierung layout titelblatt deckblatt schrift schriftgröße zeilenabstand rand ränder erklärung abbildungsverzeichnis",
    zeitplan: "zeit zeitplan planung frist deadline verlängerung etappen",
    kunst: "kunst gestaltung design werk werkreflexion bild abbildung bildnachweis ausstellung portfolio",
    abgabe: "abgabe abgeben überarbeiten korrektur korrekturlesen prüfliste pdf"
  };
  function norm(s) { return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").replace(/^\s+|\s+$/g, ""); }
  function hat(feld, wort) {       // kurze Woerter muessen genau passen ("ki"), laengere duerfen ein Wortanfang sein ("zitiere" -> "zitieren")
    return (" " + feld + " ").indexOf(wort.length < 4 ? " " + wort + " " : " " + wort) !== -1;
  }
  function punkte(e, w) {
    var titel = norm(e.titel), stich = norm(e.kurz + " " + (STICHWORTE[e.id] || "")), rumpf = norm(e.text.join(" ")), kopf = 0, rest = 0;
    for (var k = 0; k < w.length; k++) { if (hat(titel, w[k])) { kopf += 4; } else if (hat(stich, w[k])) { kopf += 3; } else if (hat(rumpf, w[k])) { rest += 1; } }
    return { kopf: kopf, alle: kopf + rest };
  }
  /* Sucht Eintraege; beste Treffer zuerst. Ohne Suchtext: alle in der festen Reihenfolge. */
  function suche(text) {
    var w = norm(text).split(" ").filter(function (x) { return x.length > 1; });
    if (!w.length) { return EINTRAEGE.slice(); }
    var out = [];
    for (var i = 0; i < EINTRAEGE.length; i++) { var p = punkte(EINTRAEGE[i], w); if (p.alle) { out.push({ e: EINTRAEGE[i], p: p.alle }); } }
    out.sort(function (a, b) { return b.p - a.p; });
    return out.map(function (x) { return x.e; });
  }
  /* Nur deutlich passende Eintraege: ein Suchwort muss in Titel, Kurztext oder Stichwoertern stehen. */
  function passend(text, n) {
    var w = norm(text).split(" ").filter(function (x) { return x.length > 1; }), out = [];
    for (var i = 0; i < EINTRAEGE.length; i++) { var p = punkte(EINTRAEGE[i], w); if (p.kopf) { out.push({ e: EINTRAEGE[i], p: p.alle }); } }
    out.sort(function (a, b) { return b.p - a.p; });
    return out.slice(0, n || 2).map(function (x) { return x.e; });
  }
  function finde(id) { for (var i = 0; i < EINTRAEGE.length; i++) { if (EINTRAEGE[i].id === id) { return EINTRAEGE[i]; } } return null; }
  return { EINTRAEGE: EINTRAEGE, suche: suche, passend: passend, finde: finde };
})();
if (typeof module !== "undefined") { module.exports = HWW; }

