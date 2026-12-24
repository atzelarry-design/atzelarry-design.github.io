
/* TARAMAX – eingebauter Kern. Er antwortet IMMER: ohne Internet, ohne fremde KI, ohne Konto.
   Kein Sprachmodell, sondern Wissen und feste Regeln: Er erkennt das Anliegen, schlaegt im eingebauten Grundwissen und Glossar nach,
   rechnet mit den eigenen Werkzeugen (Zeitplan, Gliederung, Textpruefung), prueft Fragestellungen, fuehrt Frage fuer Frage durchs Projekt
   und sagt offen, was er nicht weiss. Gleiche Frage, gleiche Antwort – nichts wird erfunden.
   Der Kern ist rein rechnend (keine Netzabfragen). Was Netz braucht, gibt er als "aktion" an die Oberflaeche zurueck. */
var HWN = (function () {
  "use strict";
  var D = { HW: typeof HW !== "undefined" ? HW : null, HWW: typeof HWW !== "undefined" ? HWW : null, HWT: typeof HWT !== "undefined" ? HWT : null };
  function nutze(d) { for (var k in d) { D[k] = d[k]; } cache = null; }
  var NAME = "TARAMAX";

  // ------------------------------------------------------------------ Hilfen
  function norm(s) { return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/é/g, "e").replace(/[^a-z0-9]+/g, " ").replace(/^\s+|\s+$/g, ""); }
  function trim(s) { return String(s === undefined || s === null ? "" : s).replace(/^\s+|\s+$/g, ""); }
  function z2(n) { return (n < 10 ? "0" : "") + n; }
  function wtag(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function wiso(ms) { var d = new Date(ms); return d.getUTCFullYear() + "-" + z2(d.getUTCMonth() + 1) + "-" + z2(d.getUTCDate()); }
  function gueltig(j, m, t) { var d = new Date(Date.UTC(j, m - 1, t)); return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t; }
  function de(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? m[3] + "." + m[2] + "." + m[1] : iso; }
  function kurzDatum(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? m[3] + "." + m[2] + "." : iso; }
  function woerter(s) { var t = trim(s); return t ? t.split(/\s+/).length : 0; }
  function hatWort(n, liste) { for (var i = 0; i < liste.length; i++) { if ((" " + n + " ").indexOf(" " + liste[i] + " ") !== -1) { return true; } } return false; }
  function hatAnfang(n, liste) { for (var i = 0; i < liste.length; i++) { if ((" " + n).indexOf(" " + liste[i]) !== -1) { return true; } } return false; }

  var MONATE = ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
  var ZAHLWORT = { ein: 1, eine: 1, einer: 1, einem: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwolf: 12 };
  /* Liest ein Datum aus freiem Text: 15.02. · 15.2.27 · 15. Februar 2027 · 2027-02-15 · in 3 Wochen. Ohne Jahr: der naechste solche Tag. */
  function datumAus(text, heute) {
    var t = String(text || ""), n = norm(t), h = wtag(heute), m, j = 0, mo = 0, ta = 0;
    if ((m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(t))) { return gueltig(+m[1], +m[2], +m[3]) ? m[0] : ""; }
    if ((m = /(?:^|[^\d.])(\d{1,2})\.\s?(\d{1,2})\.(?:\s?(\d{4}|\d{2})(?!\d))?/.exec(t))) { ta = +m[1]; mo = +m[2]; j = m[3] ? (+m[3] < 100 ? 2000 + (+m[3]) : +m[3]) : 0; }
    else if ((m = new RegExp("\\b(\\d{1,2}) (" + MONATE.join("|") + ")(?: (\\d{4}))?\\b").exec(n))) { ta = +m[1]; mo = MONATE.indexOf(m[2]) + 1; j = m[3] ? +m[3] : 0; }
    if (ta) {
      if (!j) { j = new Date(h).getUTCFullYear(); if (!gueltig(j, mo, ta) || Date.UTC(j, mo - 1, ta) < h) { j++; } }
      return gueltig(j, mo, ta) ? j + "-" + z2(mo) + "-" + z2(ta) : "";
    }
    if ((m = /\bin (\d{1,3}|[a-z]+) (tag|tagen|woche|wochen|monat|monaten)\b/.exec(n))) {
      var zahl = /^\d+$/.test(m[1]) ? +m[1] : ZAHLWORT[m[1]];
      if (zahl) { return wiso(h + zahl * (m[2].charAt(0) === "t" ? 1 : m[2].charAt(0) === "w" ? 7 : 30) * 86400000); }
    }
    var TAGE = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"];
    if ((m = /\b(?:(nachste\w*|kommende\w*|diese\w*|am|bis|zum|ab)\s+)?(sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag)\b/.exec(n)) && (m[1] || /\b(abgabe|frist|deadline|bis|halten|vortrag|referat|fertig|termin)\b/.test(n))) {
      var d = (TAGE.indexOf(m[2]) - new Date(h).getUTCDay() + 7) % 7; if (d === 0) { d = 7; }
      return wiso(h + d * 86400000);
    }
    if (/\bubermorgen\b/.test(n)) { return wiso(h + 2 * 86400000); }
    if (/(^|\s)(bis |abgabe |ab )?morgen\b/.test(n) && !/\bguten morgen\b/.test(n) && /\b(bis|abgabe|frist|morgen fruh|fertig|halten|abgeben)\b/.test(n)) { return wiso(h + 86400000); }
    return "";
  }
  function seitenAus(text) {
    var mw = /(\d{1,3}(?:[.\s]\d{3})|\d{3,6})\s*(?:wörter|worter|woerter|words|wörtern|wortern)\b/i.exec(text);
    if (mw) { var wz = +mw[1].replace(/[.\s]/g, ""); if (wz >= 300) { return String(Math.max(1, Math.round(wz / 330))); } }
    var m = /(\d{1,3}(?:[.,]\d)?)\s*(?:seiten|seite)\b/i.exec(text) || /(\d{1,3})[- ]?seitig/i.exec(text);
    return m ? m[1].replace(",", ".") : "";
  }
  var TYPNAME = { hausarbeit: "eine Hausarbeit", bachelorarbeit: "eine Bachelorarbeit", masterarbeit: "eine Masterarbeit", dissertation: "eine Dissertation", werkreflexion: "eine Werkreflexion", expose: "ein Exposé" };
  function typAus(n) {
    if (/\bbachelor/.test(n)) { return "bachelorarbeit"; }
    if (/\bmaster/.test(n)) { return "masterarbeit"; }
    if (/\b(doktor|dissertation|promotion)/.test(n)) { return "dissertation"; }
    if (/\bexpos/.test(n)) { return "expose"; }
    if (/\b(werkreflexion|kunst)/.test(n)) { return "werkreflexion"; }
    if (/\b(hausarbeit|seminararbeit|essay)/.test(n)) { return "hausarbeit"; }
    return "";
  }

  // ------------------------------------------------------------------ Glossar (Aliasse mit | getrennt; Anzeige; Erklaerung; Eintrag im Grundwissen)
  var GLOSSAR = [
    ["quelle|quellen|quellenangabe", "Quelle", "alles, woher du dein Wissen hast – ein Buch, ein Artikel, eine Internetseite, ein Interview. In einer Arbeit schreibst du immer dazu, aus welcher Quelle etwas stammt. So kann jeder nachprüfen, ob es stimmt.", "zitieren"],
    ["zitat|zitate", "Zitat", "ein Satz oder Satzteil, den du wörtlich von jemand anderem übernimmst. Er steht in Anführungszeichen, und dahinter steht, woher er stammt.", "zitieren"],
    ["zitieren|zitiert", "Zitieren", "angeben, woher ein Satz, ein Gedanke oder eine Zahl stammt – entweder wörtlich in Anführungszeichen oder in eigenen Worten, aber immer mit der Quelle dazu.", "zitieren"],
    ["forschung|forschen|wissenschaft", "Forschung", "genau und ehrlich herausfinden, wie etwas ist – durch Lesen, Beobachten, Fragen oder Messen – und alles so aufschreiben, dass andere es nachprüfen können.", "wissenschaftlich"],
    ["thema", "Thema", "worüber deine Arbeit geht, zum Beispiel „Dinosaurier“. Damit eine gute Arbeit daraus wird, machst du aus dem Thema eine genaue Frage.", "fragestellung"],
    ["literatur", "Literatur", "alle Bücher und Texte, die du für deine Arbeit liest und benutzt.", "literatur"],
    ["abstract", "Abstract", "die kurze Zusammenfassung einer wissenschaftlichen Arbeit, meist etwa 150 bis 250 Wörter. Es nennt Frage, Vorgehen und wichtigstes Ergebnis, steht vor dem Text und enthält nichts, was nicht auch in der Arbeit steht.", "form"],
    ["paraphrase|paraphrasieren|sinngemäßes zitat|indirektes zitat", "Paraphrase", "die sinngemäße Wiedergabe einer fremden Textstelle in eigenen Worten und eigenem Satzbau. Sie braucht immer einen Beleg, oft eingeleitet mit „vgl.“.", "zitieren"],
    ["direktes zitat|wörtliches zitat", "Direktes Zitat", "die wörtliche Übernahme einer Textstelle – in Anführungszeichen, unverändert und mit Seitenzahl im Beleg.", "zitieren"],
    ["primärliteratur|primärquelle|primärquellen", "Primärliteratur", "das Material, das du selbst untersuchst – zum Beispiel ein Roman, ein Gesetz, ein Kunstwerk, ein Interview. In den Naturwissenschaften sind damit die Originalstudien gemeint.", "quellenqualitaet"],
    ["sekundärliteratur", "Sekundärliteratur", "Fachliteratur, die über dein Material oder dein Thema schreibt – Aufsätze, Fachbücher, Handbuchbeiträge. In den Naturwissenschaften sind es Überblicksartikel und Lehrbücher.", "quellenqualitaet"],
    ["peer review|peerreview|begutachtung", "Peer Review", "die Begutachtung eines Aufsatzes durch andere Forschende desselben Fachs, bevor er in einer Fachzeitschrift erscheint.", "quellenqualitaet"],
    ["doi", "DOI", "die dauerhafte Kennnummer eines Aufsatzes oder Kapitels (Digital Object Identifier). Als Link doi.org/… führt sie immer zur Quelle. Schick mir eine DOI, dann prüfe ich mit Internet, ob es die Quelle gibt.", "literatur"],
    ["isbn", "ISBN", "die Kennnummer eines Buches, zehn oder dreizehn Stellen lang.", "literatur"],
    ["fußnote|fußnoten", "Fußnote", "eine Anmerkung am unteren Seitenrand, auf die eine hochgestellte Zahl im Text verweist. In vielen Fächern steht dort der Beleg.", "zitieren"],
    ["ebd|ebenda", "ebd.", "die Abkürzung für „ebenda“. Gemeint ist dieselbe Quelle wie im Beleg unmittelbar davor; ändert sich nur die Seite, steht sie dahinter. Ob „ebd.“ erlaubt ist, regelt der Leitfaden deines Fachs.", "zitieren"],
    ["vgl|vergleiche", "vgl.", "die Abkürzung für „vergleiche“. Sie leitet den Beleg eines sinngemäßen Zitats ein.", "zitieren"],
    ["et al|u a", "et al.", "lateinisch für „und andere“. Damit kürzt man im Kurzbeleg eine Quelle mit vielen Autor*innen ab; ab wie vielen, regelt der Zitierstil.", "zitieren"],
    ["ff|folgende seiten", "f. und ff.", "„folgende Seite“ und „folgende Seiten“. 45f. meint die Seiten 45 und 46. Viele Leitfäden verlangen statt „ff.“ den genauen Seitenbereich.", "zitieren"],
    ["a a o|aao|am angegebenen ort", "a. a. O.", "„am angegebenen Ort“, ein Verweis auf eine früher genannte Quelle. Die Abkürzung gilt als veraltet; viele Leitfäden wollen sie nicht mehr.", "zitieren"],
    ["o j|ohne jahr|o s|o o", "o. J.", "„ohne Jahr“. Das steht im Beleg, wenn die Quelle kein Erscheinungsjahr nennt. Entsprechend gibt es „o. S.“ (ohne Seitenzahl) und „o. O.“ (ohne Ort).", "zitieren"],
    ["hrsg|hg|herausgeber|herausgeberin", "Hrsg.", "Herausgeber*in – wer einen Sammelband zusammengestellt hat.", "zitieren"],
    ["sammelband|sammelwerk", "Sammelband", "ein Buch mit Beiträgen verschiedener Autor*innen, zusammengestellt von Herausgeber*innen. Zitiert wird der einzelne Beitrag, mit Angabe des Bandes.", "zitieren"],
    ["monografie|monographie", "Monografie", "ein Buch, das ein Thema zusammenhängend behandelt und von einer Person oder einem festen Team geschrieben wurde.", "quellenqualitaet"],
    ["literaturverzeichnis|quellenverzeichnis|bibliografie|bibliographie", "Literaturverzeichnis", "die Liste aller Quellen, die du im Text belegt hast – nicht mehr und nicht weniger –, alphabetisch nach Nachnamen am Ende der Arbeit.", "zitieren"],
    ["kurzbeleg", "Kurzbeleg", "die knappe Quellenangabe im Text oder in der Fußnote, zum Beispiel (Eco 2007: 45). Die vollständige Angabe steht im Literaturverzeichnis.", "zitieren"],
    ["sekundärzitat|zit n|zitiert nach", "Sekundärzitat", "ein Zitat, das du nicht aus dem Original, sondern aus einem anderen Werk übernimmst („zit. n.“). Üblich ist das nur, wenn das Original nicht zu beschaffen ist.", "zitieren"],
    ["these", "These", "eine Behauptung, die du in der Arbeit begründest und prüfst.", "fragestellung"],
    ["hypothese", "Hypothese", "eine überprüfbare Vermutung über einen Zusammenhang, die an Daten getestet wird.", "fragestellung"],
    ["forschungsstand|stand der forschung", "Forschungsstand", "der Überblick darüber, was die Forschung zu deiner Frage bisher herausgefunden hat und wo sie sich uneinig ist.", "gliederung"],
    ["methode|methodik", "Methode", "das begründete Vorgehen, mit dem du deine Frage beantwortest – zum Beispiel Literaturanalyse, Interview, Befragung, Experiment oder Bildanalyse.", "wissenschaftlich"],
    ["empirisch|empirie", "Empirisch", "auf Daten gestützt, die erhoben oder ausgewertet wurden – durch Beobachtung, Befragung oder Messung.", "wissenschaftlich"],
    ["qualitativ|quantitativ", "Qualitativ und quantitativ", "Qualitativ heißt, wenige Fälle in der Tiefe zu untersuchen – etwa Interviews, Texte oder Bilder. Quantitativ heißt, viele Fälle in Zahlen zu erfassen – etwa mit Fragebögen und Statistik.", "wissenschaftlich"],
    ["fazit|schlussteil", "Fazit", "der Schlussteil. Er beantwortet die Fragestellung, bündelt die Ergebnisse, nennt Grenzen und gibt einen Ausblick – ohne neue Belege.", "gliederung"],
    ["anhang", "Anhang", "Material hinter dem Literaturverzeichnis, das zum Nachvollziehen nötig, im Text aber zu lang wäre – etwa Fragebögen, Transkripte oder große Tabellen.", "form"],
    ["abbildungsverzeichnis", "Abbildungsverzeichnis", "die Liste aller Abbildungen mit Nummer, Titel und Seite; üblich ab einigen Abbildungen.", "form"],
    ["titelblatt|deckblatt", "Titelblatt", "die erste Seite der Arbeit mit Hochschule, Veranstaltung, Lehrperson, Titel, deinem Namen, Matrikelnummer und Abgabedatum.", "form"],
    ["eigenständigkeitserklärung|selbstständigkeitserklärung|selbständigkeitserklärung|eidesstattliche erklärung", "Eigenständigkeitserklärung", "die unterschriebene Erklärung, dass du die Arbeit selbst verfasst und alle Hilfen angegeben hast. Den Wortlaut gibt die Hochschule vor.", "form"],
    ["regelstudienzeit", "Regelstudienzeit", "die Zahl der Semester, in der ein Studiengang planmäßig abgeschlossen werden kann – im Bachelor meist sechs.", "begriffe"],
    ["immatrikulation|einschreibung|immatrikulieren|exmatrikulation", "Immatrikulation", "die Einschreibung an einer Hochschule. Das Gegenstück, die Exmatrikulation, beendet sie.", "begriffe"],
    ["handout|thesenpapier", "Handout", "ein bis zwei Seiten zum Referat für die Zuhörenden – mit Thema, Gliederung, Kernaussagen und Literatur.", "formen"],
    ["exzerpt|exzerpieren", "Exzerpt", "ein schriftlicher Auszug aus einem gelesenen Text – die wichtigsten Aussagen mit Seitenzahl, getrennt von deinen eigenen Gedanken.", "lesen"],
    ["zitierstil|zitierweise", "Zitierstil", "das Regelwerk dafür, wie Belege und Literaturverzeichnis aussehen – zum Beispiel APA, Harvard, Chicago oder deutsche Fußnoten. Welcher gilt, steht im Leitfaden deines Fachs.", "zitieren"],
    ["apa", "APA", "der Zitierstil der American Psychological Association mit Belegen in Klammern aus Name und Jahr. Er ist in Psychologie und Sozialwissenschaften verbreitet.", "zitieren"],
    ["harvard|harvard zitierweise", "Harvard-Zitierweise", "ein Sammelbegriff für Belege in Klammern mit Name und Jahr. Eine einzige verbindliche Fassung gibt es nicht; maßgeblich ist der Leitfaden.", "zitieren"],
    ["chicago", "Chicago", "ein Zitierstil mit zwei Varianten – Fußnoten mit Literaturverzeichnis oder Name und Jahr in Klammern.", "zitieren"],
    ["sws|semesterwochenstunde|semesterwochenstunden", "SWS", "Semesterwochenstunde – eine Unterrichtsstunde von 45 Minuten pro Woche während der Vorlesungszeit.", "begriffe"],
    ["klausur", "Klausur", "eine schriftliche Prüfung unter Aufsicht in begrenzter Zeit.", "formen"],
    ["bachelor", "Bachelor", "der erste Hochschulabschluss, meist nach sechs Semestern.", "start"],
    ["master", "Master", "der zweite Hochschulabschluss. Er baut auf dem Bachelor auf und dauert meist zwei bis vier Semester.", "start"],
    ["semester", "Semester", "ein Studienhalbjahr. Das Wintersemester läuft etwa von Oktober bis März, das Sommersemester von April bis September.", "begriffe"],
    ["modul|module", "Modul", "ein Themenblock mit einer oder mehreren Veranstaltungen und meist einer Prüfung am Ende.", "begriffe"],
    ["ects|leistungspunkte|leistungspunkt|credits|credit points|creditpoints|cp|lp", "ECTS (Leistungspunkte)", "das Maß für den Arbeitsaufwand im Studium. Ein Punkt steht für etwa 25 bis 30 Stunden; ein Bachelor hat meist 180 Punkte.", "begriffe"],
    ["vorlesung", "Vorlesung", "eine Veranstaltung, in der eine Lehrperson vorträgt.", "begriffe"],
    ["seminar", "Seminar", "eine kleinere Gruppe, in der gelesen, diskutiert und präsentiert wird. Hier entstehen die meisten Hausarbeiten.", "begriffe"],
    ["tutorium", "Tutorium", "eine Übungsgruppe, oft von Studierenden geleitet.", "begriffe"],
    ["sprechstunde", "Sprechstunde", "ein fester Termin, zu dem du mit Fragen zu Lehrenden gehen kannst.", "begriffe"],
    ["prüfungsordnung", "Prüfungsordnung", "das Regelwerk deines Studiengangs – etwa zu Fristen, Wiederholungen und dem Umfang von Abschlussarbeiten.", "begriffe"],
    ["leitfaden", "Leitfaden", "die Formvorgaben deines Fachs für schriftliche Arbeiten – Zitierweise, Schrift, Ränder.", "begriffe"],
    ["matrikelnummer", "Matrikelnummer", "deine Nummer als Student*in an der Hochschule.", "begriffe"],
    ["exposé|expose", "Exposé", "der kurze Plan einer größeren Arbeit, zwei bis fünf Seiten lang. Es nennt Thema, Frage, Vorgehen, Zeitplan und erste Literatur.", "formen"],
    ["kolloquium", "Kolloquium", "ein Gespräch oder Vortrag zur Abschlussarbeit.", "begriffe"],
    ["kommilitone|kommilitonin|kommilitonen|kommiliton", "Kommiliton*innen", "die anderen Studierenden.", "begriffe"],
    ["hausarbeit|seminararbeit", "Hausarbeit", "eine schriftliche Arbeit zu einer eigenen Fragestellung, meist 10 bis 20 Seiten, mit Einleitung, Hauptteil, Schluss und Literaturverzeichnis.", "formen"],
    ["referat", "Referat", "ein Vortrag im Seminar, oft mit Folien und Handout.", "formen"],
    ["essay", "Essay", "ein kürzerer, argumentierender Text, in dem deine eigene Position stärker zählt. Belegt wird trotzdem.", "formen"],
    ["bachelorarbeit", "Bachelorarbeit", "die erste große eigenständige Arbeit, oft 30 bis 40 Seiten in etwa zwei bis drei Monaten.", "formen"],
    ["masterarbeit", "Masterarbeit", "die Abschlussarbeit im Master – umfangreicher als die Bachelorarbeit und mit höherem Anspruch an Eigenständigkeit.", "formen"],
    ["dissertation|doktorarbeit|promotion", "Dissertation", "die Doktorarbeit – ein eigener Beitrag zur Forschung, an dem man mehrere Jahre arbeitet.", "formen"],
    ["werkreflexion", "Werkreflexion", "der schriftliche Teil zu einer künstlerischen Arbeit im Kunst- und Gestaltungsstudium.", "kunst"],
    ["plagiat", "Plagiat", "wenn fremde Texte, Gedanken, Daten oder Bilder als eigene erscheinen, weil der Beleg fehlt – auch beim Umformulieren oder Übersetzen.", "plagiat"],
    ["fragestellung|forschungsfrage|leitfrage", "Fragestellung", "die eine Frage, die deine Arbeit auf ihren Seiten wirklich beantwortet. Ein Thema ist nur ein Gebiet; erst die Frage gibt der Arbeit eine Richtung.", "fragestellung"],
    ["zitierfähig|zitierwürdig", "Zitierfähig und zitierwürdig", "Zitierfähig ist, was veröffentlicht und für andere auffindbar ist. Zitierwürdig ist, was fachlich geprüft wurde.", "quellenqualitaet"],
    ["schneeballsystem|schneeballprinzip", "Schneeballsystem", "ein Weg, Literatur zu finden. Du nimmst einen guten aktuellen Text und gehst sein Literaturverzeichnis durch; was dort mehrfach auftaucht, ist wichtig.", "literatur"],
    ["blocksatz", "Blocksatz", "eine Textausrichtung, bei der alle Zeilen links und rechts bündig enden.", "form"],
    ["ki|künstliche intelligenz|sprachmodell|sprachmodelle", "KI (künstliche Intelligenz)", "Programme, die Aufgaben lösen, für die sonst menschliches Denken nötig ist. Heute sind meist Sprachmodelle gemeint: Sie erzeugen Text, indem sie Wort für Wort das Wahrscheinlichste berechnen – und können sich dabei irren oder Dinge erfinden.", "ki"]
  ];
  var cache = null;
  function bereit() {
    if (cache) { return cache; }
    var c = { alias: {}, liste: [], eintraege: [], df: {} }, i, k;
    for (i = 0; i < GLOSSAR.length; i++) {
      var a = GLOSSAR[i][0].split("|"), g = { t: GLOSSAR[i][1], d: GLOSSAR[i][2], e: GLOSSAR[i][3] };
      for (k = 0; k < a.length; k++) { c.alias[norm(a[k])] = g; c.liste.push(norm(a[k])); }
    }
    var E = D.HWW ? D.HWW.EINTRAEGE : [];
    for (i = 0; i < E.length; i++) {
      var s = [], ab;
      for (ab = 0; ab < E[i].text.length; ab++) { var teile = saetze(E[i].text[ab]); for (k = 0; k < teile.length; k++) { s.push({ t: teile[k], n: " " + norm(teile[k]) + " ", abs: ab }); } }
      c.eintraege.push({ e: E[i], saetze: s, alles: " " + norm(E[i].titel + " " + E[i].kurz + " " + E[i].text.join(" ")) + " " });
    }
    cache = c; return c;
  }
  /* Zerlegt einen Absatz in Saetze: Satzende ist ein Schlusszeichen, auf das Leerraum und ein Grossbuchstabe folgen (so bleiben „1.1“, „doi.org“ und „vgl.“ ganz). */
  function saetze(absatz) {
    var out = [], re = /[.!?]+[“”"»)]*\s+(?=[A-ZÄÖÜ„»(])/g, start = 0, m;
    while ((m = re.exec(absatz))) {
      var ende = m.index + m[0].length, stueck = absatz.slice(start, ende);
      if ((stueck.match(/\(/g) || []).length > (stueck.match(/\)/g) || []).length || (stueck.match(/„/g) || []).length > (stueck.match(/“/g) || []).length) { continue; }
      out.push(stueck.replace(/\s+$/, "")); start = ende;
    }
    if (start < absatz.length) { out.push(absatz.slice(start).replace(/\s+$/, "")); }
    return out;
  }
  function glossar(begriff) {
    var c = bereit(), q = norm(begriff), i, w;
    if (!q) { return null; }
    if (c.alias[q]) { return c.alias[q]; }
    function nah(x) {       // Beugungen: „Fußnoten“ -> „Fußnote“, „Exposés“ -> „Exposé“
      if (x.length < 4) { return null; }
      for (var k = 0; k < c.liste.length; k++) { var a = c.liste[k]; if (a.length >= 4 && a.indexOf(" ") === -1 && (x.indexOf(a) === 0 && x.length - a.length <= 2 || a.indexOf(x) === 0 && a.length - x.length <= 2)) { return c.alias[a]; } }
      return null;
    }
    if (nah(q)) { return nah(q); }
    w = q.split(" ");
    for (i = w.length - 1; i >= 0; i--) { if (w.length > 1 && (c.alias[w[i]] && w[i].length > 2 || nah(w[i]))) { return c.alias[w[i]] && w[i].length > 2 ? c.alias[w[i]] : nah(w[i]); } }
    return null;
  }
  var FUELL = " der die das den dem des ein eine einen einem einer eines und oder aber auch nicht kein keine ich du er sie es wir ihr man mir mich dir dich mein meine meinen meiner meinem dein deine " +
    "ist sind war bin bist hat habe haben hast wird werden kann kannst konnen soll sollte muss musst darf durfen wie was wer wo wann warum wieso weshalb welche welcher welches welchen wozu womit woran wofur " +
    "zu zum zur in im an am auf aus bei mit nach von vom fur uber unter vor bis durch ohne um so denn dann noch schon nur mal bitte gern gerne eigentlich genau dabei dazu davon daran dafur gibt geht mehr sehr viel viele " +
    "etwas alles besten beste gut gute guten richtig uberhaupt mache machen macht tun tue brauche brauchen braucht hilf helfen erklar erklare erklaren sag sage sagen heisst bedeutet meint bedeuten kurz bitte mir " +
    "eigentlich denn wirklich genau immer oft manchmal hier dort da mal jetzt heute fange anfangen beginne beginnen starte starten gehort gehoren kommt kommen steht stehen muss mussen aufs ins ";
  function inhaltsworte(n) {
    var w = n.split(" "), out = [];
    for (var i = 0; i < w.length; i++) { if (w[i].length > 1 && FUELL.indexOf(" " + w[i] + " ") === -1 && out.indexOf(w[i]) === -1) { out.push(w[i]); } }
    return out;
  }
  function varianten(w) { var v = [w], k = w.replace(/(en|er|es|e|n|s)$/, ""); if (k !== w && k.length >= 4) { v.push(k); } return v; }
  function kommtVor(feld, w) {     // feld beginnt und endet mit Leerzeichen
    var v = varianten(w);
    for (var i = 0; i < v.length; i++) { if (feld.indexOf(v[i].length < 4 ? " " + v[i] + " " : " " + v[i]) !== -1) { return true; } }
    return false;
  }
  function gewicht(w) {
    var c = bereit();
    if (c.df[w] === undefined) { var n = 0; for (var i = 0; i < c.eintraege.length; i++) { if (kommtVor(c.eintraege[i].alles, w)) { n++; } } c.df[w] = n; }
    return c.df[w] <= 2 ? 3 : (c.df[w] <= 5 ? 2 : 1);
  }
  function eintrag(id) { var c = bereit(); for (var i = 0; i < c.eintraege.length; i++) { if (c.eintraege[i].e.id === id) { return c.eintraege[i]; } } return null; }

  // ------------------------------------------------------------------ Antwortbausteine
  function antwort(art, text, mehr) {
    var a = { art: art, text: text, sicher: true, eintraege: [], knoepfe: [], aktion: null, zustand: null, vorrang: false };
    for (var k in (mehr || {})) { a[k] = mehr[k]; }
    return a;
  }
  function grenzeText() { return "Für freie Antworten verbinde eine KI (Bereiche → KI-Verbindungen) oder nutze den Großen Rat."; }

  function zeitplanAntwort(frist, ctx, woher) {
    var zp = D.HWT.zeitplan(frist, ctx.heute);
    if (zp.fehler) { return antwort("zeitplan", zp.fehler, { vorrang: true }); }
    var L = [(woher || "") + "Bis zur Abgabe am " + de(frist) + (zp.tage === 1 ? " ist es noch ein Tag." : " sind es " + zp.tage + " Tage.") + " So teile ich sie auf:", ""];
    zp.etappen.forEach(function (e, i) {
      L.push((i + 1) + ". " + e.name + ": " + (e.von === e.bis ? kurzDatum(e.von) : kurzDatum(e.von) + " bis " + kurzDatum(e.bis)) + " (" + e.tage + (e.tage === 1 ? " Tag" : " Tage") + ")");
    });
    L.push("", "Abgabe: " + de(frist));
    if (zp.hinweis) { L.push("", zp.hinweis); }
    L.push("", "Das ist gerechnet, nicht geschätzt: ein fester Schlüssel, rückwärts vom Abgabetag. Die letzte Etappe ist Puffer.");
    return antwort("zeitplan", L.join("\n"), { vorrang: true, knoepfe: [{ titel: "Im Werkzeug öffnen", tun: "werkzeug", wert: "zeitplan" }], eintraege: ["zeitplan"] });
  }
  function gliederungAntwort(typ, seiten) {
    var gl = D.HWT.gliederung(typ, seiten);
    if (gl.fehler) { return antwort("gliederung", gl.fehler, { vorrang: true }); }
    var L = ["Vorschlag für " + (TYPNAME[typ] || "eine Arbeit") + " mit " + String(seiten).replace(".", ",") + " Seiten (etwa " + gl.woerter + " Wörter):", ""];
    gl.kapitel.forEach(function (k) { L.push(k.nr + " " + k.titel + " – etwa " + k.woerter + " Wörter", "   " + k.inhalt); });
    L.push("", gl.hinweis);
    return antwort("gliederung", L.join("\n"), { vorrang: true, knoepfe: [{ titel: "Im Werkzeug öffnen", tun: "werkzeug", wert: "gliederung" }], eintraege: ["gliederung"] });
  }
  function textAntwort(text) {
    var r = D.HWT.textCheck(text);
    if (r.fehler) { return antwort("textpruefung", r.fehler); }
    var L = ["Ich habe deinen Text nach festen Regeln geprüft: " + r.woerter + " Wörter, " + r.saetze + " Sätze (im Schnitt " + r.satzlaenge + " Wörter), etwa " + String(r.seiten).replace(".", ",") + " Seiten.", ""];
    if (!r.hinweise.length) { L.push("Nach meinen Regeln ist mir nichts aufgefallen."); }
    r.hinweise.forEach(function (h) {
      L.push(h.art + ": " + h.text);
      (h.stellen || []).forEach(function (s) { L.push("   – " + s); });
    });
    L.push("", r.grenze);
    return antwort("textpruefung", L.join("\n"), { knoepfe: [{ titel: "Im Zwischenprüfer öffnen", tun: "pruefer" }] });
  }

  var JA_NEIN = ["ist", "sind", "war", "waren", "hat", "haben", "hatte", "kann", "konnen", "konnte", "soll", "sollte", "sollten", "muss", "mussen", "darf", "durfen", "gibt", "wird", "werden", "wurde",
    "fuhrt", "fuhren", "wirkt", "wirken", "hilft", "helfen", "macht", "machen", "beeinflusst", "beeinflussen", "verbessert", "verbessern", "fordert", "fordern", "schadet", "schaden", "lohnt", "braucht", "brauchen", "besteht", "bestehen", "stimmt"];
  var OFFEN = ["inwiefern", "inwieweit", "wie", "welche", "welcher", "welches", "welchen", "welchem", "unter welchen", "wodurch", "worin", "woran", "was", "mit welchen", "auf welche", "in welchem", "in welcher", "aus welchen", "warum", "weshalb", "wieso"];
  /* Prueft eine Fragestellung nach festen Regeln (Form, Offenheit, Eingrenzung). Den Inhalt kann der Kern nicht beurteilen. */
  function frageAntwort(frage) {
    var f = trim(frage).replace(/^["„»]+|["“«]+$/g, ""), n = norm(f), erstes = n.split(" ")[0] || "", gut = [], pruefen = [], anz = woerter(f), i;
    if (anz < 4) { return antwort("fragestellung_pruefen", /\?\s*$/.test(f) ? "Eine Frage ist das schon – aber noch zu knapp, um damit zu forschen. Sag genauer: bei wem, wo, worauf? Zum Beispiel: „" + f.replace(/\?\s*$/, "") + " auf das Schreiben von Studienanfängern?“" : "Das ist noch keine Fragestellung. Schreib sie als ganzen Fragesatz, zum Beispiel: „Inwiefern …?“", { zustand: { erwartet: "frage" } }); }
    if (!/\?\s*$/.test(f)) { pruefen.push("Formuliere sie als Frage mit Fragezeichen. Eine Aussage ist eine These, keine Fragestellung."); }
    var offen = false; for (i = 0; i < OFFEN.length; i++) { if ((n + " ").indexOf(OFFEN[i] + " ") === 0) { offen = true; } }
    if (JA_NEIN.indexOf(erstes) !== -1) { pruefen.push("Sie lässt sich mit Ja oder Nein abhaken. Öffne sie, zum Beispiel mit „Inwiefern …“, „Wie …“ oder „Unter welchen Bedingungen …“."); }
    else if (offen) { gut.push("Sie ist offen formuliert und lässt sich nicht mit Ja oder Nein abhaken."); }
    if (/^(warum|weshalb|wieso)\b/.test(n)) { pruefen.push("„Warum“ fragt nach Ursachen. Die sind schwer zu belegen. Oft trägt „Welche Gründe nennt die Forschung für …?“ besser."); }
    if ((f.match(/\?/g) || []).length > 1 || / und (wie|welche|warum|inwiefern|was) /.test(" " + n + " ")) { pruefen.push("Das sind zwei Fragen in einer. Entscheide dich für eine; die andere kann eine Unterfrage sein."); }
    var enge = /\b(in|im|bei|fur|seit|zwischen|unter|an|am|wahrend|nach)\b/.test(n) || /\b(1[5-9]|20)\d{2}\b/.test(n) || /am beispiel/.test(n);
    if (anz < 8 && !enge) { pruefen.push("Sie ist sehr weit gefasst. Grenze ein: nach Gruppe, Ort, Zeitraum oder Blickwinkel."); }
    else if (enge) { gut.push("Sie ist eingegrenzt (Gruppe, Ort, Zeit oder Blickwinkel)."); }
    if (anz > 32) { pruefen.push("Sie ist sehr lang. Eine gute Fragestellung passt in einen Satz, den du auswendig sagen kannst."); }
    if (hatWort(n, ["sollte", "sollten", "soll", "sollen", "besser", "schlechter", "richtig", "falsch", "sinnvoll"])) { pruefen.push("Sie fragt nach einer Bewertung. Beantwortbar wird sie, wenn du nach belegten Wirkungen fragst oder die Maßstäbe der Bewertung nennst."); }
    if (hatWort(n, ["immer", "nie", "alle", "jeder", "niemand", "beste", "besten"])) { pruefen.push("Wörter wie „immer“, „alle“ oder „beste“ machen die Antwort angreifbar. Formuliere genauer."); }
    var L = ["Deine Frage: „" + f + "“", ""];
    if (gut.length) { L.push("Das passt:"); gut.forEach(function (x) { L.push("• " + x); }); }
    if (pruefen.length) { if (gut.length) { L.push(""); } L.push("Das würde ich ändern:"); pruefen.forEach(function (x) { L.push("• " + x); }); }
    if (!pruefen.length) { L.push("", "Nach meinen Regeln ist die Form in Ordnung."); }
    L.push("", "Was ich nicht beurteilen kann: ob es genug Literatur dazu gibt und ob die Frage zu deinem Fach passt. Das zeigt eine erste Suche im Bereich „Quellen“ und das Gespräch mit deiner Lehrperson.",
      "", "Schick mir gern eine neue Fassung, ich prüfe sie wieder.");
    return antwort("fragestellung_pruefen", L.join("\n"), { zustand: { erwartet: "frage" }, eintraege: ["fragestellung"], knoepfe: [{ titel: "Grundwissen: Vom Thema zur Fragestellung", tun: "wissen", wert: "fragestellung" }] });
  }
  function frageHilfe(ctx) {
    var thema = ctx.projekt && !ctx.beispiel ? trim(ctx.projekt.thema) : "", L = [];
    L.push("Eine Fragestellung entsteht, wenn du dein Thema eingrenzt" + (thema ? " – bei dir: „" + thema + "“" : "") + ". Geh diese vier Punkte durch:", "",
      "1. Gruppe: Um wen geht es genau?", "2. Ort und Zeit: Wo und in welchem Zeitraum?", "3. Blickwinkel: Wirkung, Ursachen, Vergleich, Umgang damit oder Darstellung?", "4. Material: Womit beantwortest du es – Literatur, eigene Daten, ein Werk?", "",
      "Fragemuster, die sich bewährt haben:", "• Inwiefern …?", "• Wie wirkt sich … auf … aus?", "• Unter welchen Bedingungen …?", "• Worin unterscheiden sich … und … im Hinblick auf …?", "",
      "Schreib mir deine Frage als ganzen Satz. Ich prüfe sie nach festen Regeln: offen, eingegrenzt, eine Frage statt zwei.",
      "Die Frage selbst formuliere ich nicht für dich – dafür müsste ich Inhalte erfinden.");
    return antwort("fragestellung", L.join("\n"), { zustand: { erwartet: "frage" }, eintraege: ["fragestellung"], knoepfe: [{ titel: "Grundwissen: Vom Thema zur Fragestellung", tun: "wissen", wert: "fragestellung" }] });
  }

  /* Naechste offene Frage im Projekt (Luecken-Radar). ausgelassen = Bausteine, die in diesem Gespraech uebersprungen wurden. */
  /* Die Projektfragen in Alltagssprache (gespeichert wird weiter unter denselben Bausteinen). */
  var EINFACH = { thema: "Worum soll es gehen? Und warum findest du das wichtig?", fragestellung: "Welche eine Frage willst du am Ende beantworten? Zum Beispiel: „Warum sind die Dinosaurier ausgestorben?“",
    motivation: "Warum interessiert dich das Thema?", formales: "Wer hat dir die Aufgabe gegeben, und gibt es Regeln dazu – zum Beispiel, wie lang es sein soll oder bis wann es fertig sein muss?",
    theorie: "Gibt es eine Erklärung oder Idee aus dem Unterricht, die du benutzen willst oder sollst? Wenn nicht, schreib „überspringen“.",
    methode: "Willst du vor allem lesen – oder auch selbst etwas herausfinden, zum Beispiel Leute befragen, beobachten oder messen?",
    eigene_daten: "Was hast du selbst herausgefunden? Erzähl es mir – ich erfinde nichts dazu. (Nur, wenn du selbst gefragt, beobachtet oder gemessen hast.)",
    position: "Was denkst du selbst darüber – und was könnte jemand dagegen sagen?", praxisbezug: "Hast du selbst schon etwas erlebt, das dazu passt? (Nur, wenn das gefragt ist.)",
    fazit: "Was sollen andere nach dem Lesen wissen oder anders machen?" };
  var REIHE = ["thema", "fragestellung", "motivation", "formales", "methode"];
  function reihe(id) { var i = REIHE.indexOf(id); return i === -1 ? 50 : i; }
  function projektSchritt(ctx, vorspann, ausgelassen) {
    var pr = ctx.projekt, v = vorspann ? vorspann + "\n\n" : "";
    if (ctx.beispiel || !pr) {
      return antwort("projekt", v + "So fängst du an: Sag mir, worüber du schreiben willst – zum Beispiel „Neues Projekt über Dinosaurier“. Dann führe ich dich Frage für Frage durch deine Arbeit und merke mir deine Antworten.\n\n" +
        "Die Etappen jeder Arbeit: Thema eingrenzen und Frage formulieren · Literatur beschaffen · lesen und Notizen machen · Gliederung abstimmen · Rohfassung schreiben · überarbeiten · Belege prüfen · abgeben.",
        { knoepfe: [{ titel: "Projekt anlegen", tun: "neu" }, { titel: "Grundwissen: Zeitplan", tun: "wissen", wert: "zeitplan" }], eintraege: ["zeitplan"] });
    }
    var l = D.HW.luecken(ctx.z, pr, 12), aus = ausgelassen || [], f = null, i;
    l.fragen.sort(function (a, b) { return reihe(a.baustein) - reihe(b.baustein); });          // erst Thema und Frage, Formales spaeter
    for (i = 0; i < l.fragen.length; i++) { if (aus.indexOf(l.fragen[i].baustein) === -1) { f = l.fragen[i]; break; } }
    if (!f) {
      return antwort("projekt", v + (l.gesamt ? "Die übrigen Fragen zu „" + pr.titel + "“ hast du übersprungen. Du findest sie im Projekt unter „Lücken-Radar“."
        : "Für „" + pr.titel + "“ ist nichts mehr offen, was nur du beantworten kannst. Als Nächstes: Literatur prüfen (Bereich „Quellen“)" + (pr.frist ? " und den Zeitplan ansehen." : " und eine Frist eintragen, dann rechne ich dir einen Zeitplan.")),
        { knoepfe: [{ titel: "Zum Projekt", tun: "projekt" }] });
    }
    return antwort("projekt", v + "Frage zu „" + pr.titel + "“:\n\n" + (EINFACH[f.baustein] || f.frage) + (f.nur_wenn && !EINFACH[f.baustein] ? "\n(Nur beantworten, wenn " + f.nur_wenn + ".)" : "") +
      "\n\nAntworte einfach in ein, zwei Sätzen – ich merke es mir. Weißt du es nicht? Dann schreib „überspringen“.",
      { zustand: { erwartet: "baustein", baustein: f.baustein, name: f.name, ausgelassen: aus }, knoepfe: [{ titel: "Zum Projekt", tun: "projekt" }] });
  }

  function selbstAntwort(ctx) {
    return antwort("selbst", "Ich bin " + NAME + " – hier antwortet mein eingebauter Kern. Er ist kein Sprachmodell: Er antwortet aus fest eingebautem Wissen und rechnet nach festen Regeln. Das geht ohne Internet, und gleiche Fragen bekommen gleiche Antworten.\n\n" +
      "Das kann ich allein:\n• Begriffe und Regeln des Studiums erklären („Was ist ein Exposé?“)\n• einen Zeitplan rechnen („Abgabe am 15.02.“)\n• eine Gliederung mit Wortzahlen vorschlagen („Gliederung Hausarbeit 15 Seiten“)\n" +
      "• deinen Text nach festen Regeln prüfen (Text einfügen)\n• deine Fragestellung prüfen\n• dich Frage für Frage durch dein Projekt führen („Wie fange ich an?“)\n• zeigen, wie du ein Buch, einen Aufsatz oder eine Internetquelle in deiner Zitierweise angibst\n" +
      (ctx.datenbank ? "• mit Internet: Quellen per DOI oder ISBN prüfen und Literatur in der Datenbank suchen\n" : "") +
      "\nMeine Steuerzentrale entscheidet bei jeder Frage, ob ich selbst antworte oder eine KI, Quellen oder mehrere KIs dazuhole – und lernt aus deinen Daumen hoch und runter.\n" +
      "\nDas kann ich nicht allein: frei formulieren, ganze Texte schreiben, über Inhalte deines Fachs urteilen. " + grenzeText(),
      { knoepfe: [{ titel: "KI-Verbindungen", tun: "ki" }, { titel: "Großer Rat", tun: "rat", wert: "" }] });
  }

  /* Umgangssprachliche Fragen auf die Woerter des Grundwissens lenken (waehlt den Eintrag, zaehlt nicht im Satz). */
  var LENKEN = [[/\b(bau|baue|baut|bauen)\b.*\bauf\b|\baufgebaut\b|\bstrukturier/, "aufbau"], [/\bquellenangabe|\bquellen angeben\b|\bbelegen\b|\bbelege ich\b/, "zitieren"],
    [/\bwie lang\b|\bwie viele seiten\b|\bwie viel seiten\b|\bseitenzahl\b/, "umfang"], [/\bthemenfindung\b|\bthemenwahl\b|\bthema finden\b|\bfinde ich ein thema\b/, "fragestellung"],
    [/\bschriftgrosse\b|\bschriftart\b|\bzeilenabstand\b|\bseitenrand\b|\bformatier/, "layout"], [/\binhaltsverzeichnis\b|\bverzeichnisse?\b|\bdeckblatt\b/, "titelblatt"],
    [/\babschreiben\b|\bkopiert\b|\babgeschrieben\b/, "plagiat"], [/\bchatgpt\b|\bki tools?\b|\bkunstliche intelligenz\b/, "ki"], [/\bkorrekturlesen\b|\bgegenlesen\b/, "uberarbeiten"],
    [/\bzeit einteilen\b|\bzeitmanagement\b|\brechtzeitig fertig\b/, "zeitplan"], [/\bmitschreiben\b|\bzusammenfassen\b|\bexzerp/, "notizen"],
    [/\bserios\b|\bvertrauenswurdig\b|\bglaubwurdig\b|\bgute quellen?\b|\bwelche quellen\b|\bquellen\b.*\b(erlaubt|verwenden|nehmen|benutzen|nutzen)\b/, "zitierwurdig"]];
  /* Andere Woerter fuer dasselbe (zaehlen im Satz mit). */
  var GLEICH = { gendern: "geschlechtergerecht", gender: "geschlechtergerecht", deckblatt: "titelblatt", quellenverzeichnis: "literaturverzeichnis", abgabetermin: "frist", deadline: "frist",
    kunstwerk: "werk", bild: "abbildungen", bilder: "abbildungen", foto: "abbildungen", fotos: "abbildungen", dozent: "lehrperson", dozentin: "lehrperson", professor: "lehrperson", professorin: "lehrperson", prof: "lehrperson", betreuer: "lehrperson", betreuerin: "lehrperson", schriftgrosse: "schrift", rand: "rander" };
  var ALLGEMEIN = ["hausarbeit", "bachelorarbeit", "masterarbeit", "abschlussarbeit", "seminararbeit", "arbeit", "studium", "uni", "hochschule", "text"];
  var RAT_ANFANG = /^(Deshalb|So kommst|Prüfe|Plane|Lies|Schreib|Nimm|Fang|Trag|Bitte|Sei|Nutze|Überarbeite|Beschreibe|Lass)\b/;
  function istZeile(s) { return /^[^\s:]{2,30}(?: [^\s:]{1,20}){0,2}:/.test(s) && !/^(Es|Das|Dies|So|Deshalb) /.test(s); }      // „Hausarbeit: …“ – eine Zeile, die genau einen Begriff erklaert
  function gleichAnfang(a, b) { return a === b || (b.length >= 4 && a.indexOf(b) === 0 && a.length - b.length <= 2) || (a.length >= 4 && b.indexOf(a) === 0 && b.length - a.length <= 2); }
  /* Haeufige Fragen, auf die es eine allgemeine, sichere Antwort gibt (keine Zahlen, die je nach Fach verschieden sind). */
  var OFT = [
    [/\b(wie viele?|wieviele?|anzahl|mindestzahl)\b.*\b(quellen|literatur|bucher|titel)\b/, "Eine feste Zahl gibt es nicht. Entscheidend ist, dass jede fremde Aussage belegt ist und du die wichtige Literatur zu deiner Frage kennst. Manche Lehrende nennen eine Mindestzahl – sieh in den Leitfaden oder frag nach.", "quellenqualitaet"],
    [/\b(wie viele?|wieviele?|wie oft)\b.*\b(zitate|zitieren|zitat|belege)\b/, "So oft wie nötig: Jede Aussage, die nicht von dir stammt, braucht einen Beleg. Wörtliche Zitate setzt du sparsam ein – meist ist die Wiedergabe in eigenen Worten mit Beleg besser.", "zitieren"],
    [/\b(bewertet|bewertung|benotet|benotung|note|noten|kriterien)\b/, "Bewertet werden meist Fragestellung, Aufbau, Umgang mit der Literatur, eigene Argumentation, Sprache und Form. Die genauen Kriterien nennt deine Lehrperson; viele Fächer haben dafür ein Bewertungsraster.", "abgabe"]
  ];
  /* Antwort aus Glossar und Grundwissen: die passendsten Saetze, nicht der ganze Eintrag. */
  function wissenAntwort(roh, n, ctx, zustand) {
    var worte = inhaltsworte(n), lenk = [], i, k, w;
    for (i = 0; i < OFT.length; i++) {
      if (OFT[i][0].test(n)) { return antwort("wissen", OFT[i][1], { eintraege: [OFT[i][2]], zustand: { eintrag: OFT[i][2], gezeigt: [] }, knoepfe: [{ titel: "Mehr dazu: " + eintrag(OFT[i][2]).e.titel, tun: "wissen", wert: OFT[i][2] }] }); }
    }
    for (i = worte.length - 1; i >= 0; i--) { if (GLEICH[worte[i]] && worte.indexOf(GLEICH[worte[i]]) === -1) { worte.push(GLEICH[worte[i]]); } }
    for (i = 0; i < LENKEN.length; i++) { if (LENKEN[i][0].test(n) && worte.indexOf(LENKEN[i][1]) === -1) { lenk.push(LENKEN[i][1]); } }
    var mDef = /^(?:was (?:ist|sind|bedeutet|heisst|meint|bedeuten)|was versteht man unter|erklar(?:e)?(?: mir)?(?: bitte)?|definiere|definition(?: von)?|bedeutung(?: von)?|was heisst)\s+(?:(?:ein|eine|einen|einem|der|die|das|den|dem|des|mit)\s+)?(.+)$/.exec(n);
    var mU = /\bunterschied (?:zwischen|von) (?:(?:einem|einer|einen|ein|eine|dem|der|den)\s+)?(.+?) und (?:(?:einem|einer|einen|ein|eine|dem|der|den)\s+)?(.+)$/.exec(n);
    var teile = mU ? [mU[1], mU[2]] : (mDef ? mDef[1].split(/\s+(?:und|oder|sowie)\s+(?:was\s+(?:ist\s+|sind\s+)?)?(?:(?:ein|eine|einen|der|die|das)\s+)?/) : []), gefunden = [];
    for (i = 0; i < teile.length && teile.length > 1; i++) { var gi = glossar(teile[i]); if (gi && gefunden.indexOf(gi) === -1) { gefunden.push(gi); } }
    if (gefunden.length > 1) {
      return antwort("wissen", gefunden.slice(0, 3).map(function (x) { return x.t + ": " + x.d; }).join("\n\n"), { eintraege: [gefunden[0].e], zustand: { eintrag: gefunden[0].e, gezeigt: [] },
        knoepfe: eintrag(gefunden[0].e) ? [{ titel: "Mehr dazu: " + eintrag(gefunden[0].e).e.titel, tun: "wissen", wert: gefunden[0].e }] : [] });
    }
    var g = mDef ? glossar(mDef[1]) : (worte.length && worte.length <= 2 && woerter(roh) <= 4 ? glossar(bereit().alias[n] ? n : inhaltsworte(n).join(" ")) : null);
    if (g) {
      var haupt = eintrag(g.e);
      return antwort("wissen", g.t + ": " + g.d, { eintraege: haupt ? [g.e] : [], zustand: haupt ? { eintrag: g.e, gezeigt: [] } : null,
        knoepfe: haupt ? [{ titel: "Mehr dazu: " + haupt.e.titel, tun: "wissen", wert: g.e }] : [] });
    }
    var kand = D.HWW.passend(worte.concat(lenk).join(" "), 3);
    if (!kand.length) { return null; }
    D.HWW.suche(worte.join(" ")).slice(0, 4).forEach(function (e) { if (kand.length < 5 && kand.indexOf(e) === -1) { kand.push(e); } });      // auch Eintraege, die das Wort nur im Text haben
    var eigenes = worte.filter(function (x) { return ALLGEMEIN.indexOf(x) === -1; }), besonders = eigenes.length + lenk.length > 0;
    function gew(x) { return besonders && ALLGEMEIN.indexOf(x) !== -1 ? 0.4 : gewicht(x); }
    function nurThema(ee) { var tn = " " + norm(ee.e.titel) + " "; return eigenes.length > 0 && eigenes.filter(function (x) { return !kommtVor(tn, x); }).length === 0; }
    function gelenkt(ee) { var kn = " " + norm(ee.e.titel + " " + ee.e.kurz) + " "; return lenk.filter(function (x) { return kommtVor(kn, x); }).length > 0; }
    var liste = [], beste = null;
    for (i = 0; i < kand.length; i++) {
      var ee = eintrag(kand[i].id), kopf = " " + norm(ee.e.titel + " " + ee.e.kurz) + " ", bonus = (i === 0 ? 0.25 : 0) + (nurThema(ee) ? 3 : 0) + (gelenkt(ee) ? 3 : 0), alle = worte.concat(lenk);
      for (w = 0; w < alle.length; w++) { if (kommtVor(kopf, alle[w])) { bonus += gew(alle[w]) * 0.6; } }
      for (k = 0; k < ee.saetze.length; k++) {
        var d = 0, sn = ee.saetze[k].n, erstes = sn.replace(/^\s+/, "").split(" ")[0] || "", erst = false;
        for (w = 0; w < worte.length; w++) {
          if (!kommtVor(sn, worte[w])) { continue; }
          var vorn = gleichAnfang(erstes, worte[w]);
          if (vorn) { erst = true; }
          d += gew(worte[w]) + (vorn ? 2 : (kommtVor(sn.slice(0, 34) + " ", worte[w]) ? 0.5 : 0));
        }
        var d2 = 0, tn2 = " " + norm(ee.e.titel) + " ";
        for (w = 0; w < worte.length; w++) { if (!kommtVor(tn2, worte[w]) && kommtVor(sn, worte[w])) { d2 += gew(worte[w]); } }
        var s = { e: ee, nr: k, d: d, d2: d2, p: d + bonus, erst: erst };
        liste.push(s); if (s.p >= 1 && (!beste || s.p > beste.p)) { beste = s; }
      }
    }
    var he = beste ? beste.e : eintrag(kand[0].id), eigene = liste.filter(function (x) { return x.e === he; }), top = 0, wahl = [];
    var top2 = 0; eigene.forEach(function (x) { if (x.d > top) { top = x.d; } if (x.d2 > top2) { top2 = x.d2; } });
    var anleitung = /^wie (vermeide|verhindere|mache|schaffe|finde|komme|gehe|fange|schreibe|lese|plane|uberarbeite|kann ich|soll ich|sollte ich)\b/.test(n);
    var zeilen = eigene.filter(function (x) { return x.erst; }).sort(function (x, y) { return y.d - x.d || x.nr - y.nr; }).slice(0, 2), thema = nurThema(he) || gelenkt(he);
    function dazu(nr) { if (wahl.indexOf(nr) === -1) { wahl.push(nr); } }
    if (zeilen.length) {                                                 // es gibt eine Zeile, die genau diesen Begriff erklaert
      zeilen.forEach(function (x) {
        dazu(x.nr);
        var nach = he.saetze[x.nr + 1];
        if (nach && nach.abs === he.saetze[x.nr].abs && !istZeile(nach.t) && nach.t.length < 90 && wahl.length < 3) { dazu(x.nr + 1); }
      });
    } else if (thema && mDef) {                                          // „Was ist …?“ zum Thema des Eintrags: die Erklaerung steht am Anfang
      dazu(0); if (he.saetze[1] && he.saetze[1].abs === 0) { dazu(1); }
    } else if (thema ? top2 >= 0.9 : top >= 0.4) {                       // Saetze, in denen die Woerter der Frage wirklich vorkommen
      eigene.filter(function (x) { return thema ? x.d2 >= Math.max(0.4, top2 / 2) : x.d >= Math.max(0.4, top / 2); }).sort(function (x, y) { return y.d - x.d || x.nr - y.nr; }).slice(0, anleitung ? 2 : 3).forEach(function (x) { dazu(x.nr); });
      if (wahl.length === 1 && he.saetze[wahl[0]].t.length < 70 && he.saetze[wahl[0] + 1] && he.saetze[wahl[0] + 1].abs === he.saetze[wahl[0]].abs) { dazu(wahl[0] + 1); }
    } else {                                                             // die Frage nennt nur das Thema: der Anfang jedes Absatzes gibt den Ueberblick
      for (k = 0; k < he.saetze.length && wahl.length < (anleitung ? 2 : 4); k++) {
        if (k === 0 || he.saetze[k].abs !== he.saetze[k - 1].abs) {
          dazu(k);
          if (he.saetze[k].t.length < 80 && he.saetze[k + 1] && he.saetze[k + 1].abs === he.saetze[k].abs && wahl.length < 4 && !anleitung) { dazu(k + 1); }
        }
      }
    }
    if (anleitung) { for (k = 0; k < he.saetze.length; k++) { if (wahl.indexOf(k) === -1 && RAT_ANFANG.test(he.saetze[k].t)) { dazu(k); break; } } }
    wahl.sort(function (x, y) { return x - y; });
    var text = wahl.map(function (nr) { return he.saetze[nr].t; }).join(" ");
    // Fragt jemand nach einer Zahl, muss die Antwort eine enthalten – sonst lieber offen sagen, dass es nicht drinsteht
    if (/\b(wie viele?|wieviele?|wie oft|anzahl)\b/.test(n) && !/\d|\b(zwei|drei|vier|funf|sechs|zehn|zwanzig|halbes|drittel|zehntel)\b/.test(norm(text))) { return null; }
    return antwort("wissen", text, { sicher: !!beste && beste.p >= 1.5, eintraege: [he.e.id], zustand: { eintrag: he.e.id, gezeigt: wahl },
      knoepfe: [{ titel: "Ganzer Eintrag: " + he.e.titel, tun: "wissen", wert: he.e.id }] });
  }
  function mehrAntwort(zustand) {
    var he = eintrag(zustand.eintrag), gezeigt = zustand.gezeigt || [], neu = [], i;
    if (!he) { return null; }
    for (i = 0; i < he.saetze.length && neu.length < 3; i++) { if (gezeigt.indexOf(i) === -1) { neu.push(i); } }
    if (!neu.length) { return antwort("wissen", "Das war alles, was ich dazu eingebaut habe. " + grenzeText(), { eintraege: [he.e.id], knoepfe: [{ titel: "Ganzer Eintrag: " + he.e.titel, tun: "wissen", wert: he.e.id }] }); }
    return antwort("wissen", neu.map(function (nr) { return he.saetze[nr].t; }).join(" "), { eintraege: [he.e.id], zustand: { eintrag: he.e.id, gezeigt: gezeigt.concat(neu) },
      knoepfe: [{ titel: "Ganzer Eintrag: " + he.e.titel, tun: "wissen", wert: he.e.id }] });
  }
  function unbekannt(roh, n, ctx) {
    var worte = inhaltsworte(n), nah = worte.length ? D.HWW.suche(worte.join(" ")).slice(0, 2) : [], kn = [];
    var L = ["Das weiß ich nicht sicher – und raten will ich nicht."];
    if (ctx.ausfall) { if (ctx.ausfall !== "frisch") { L.push("", "Die Internet-KI ist gerade nicht erreichbar. Später versuche ich es wieder mit ihr."); } }
    else if (!ctx.kiDa && ctx.artefakt) { L.push("", "Wenn du bei Claude angemeldet bist, kann ich dir hier mit Claude frei antworten."); }
    else if (!ctx.kiDa) { L.push("", "Mit einer KI kann ich dir dazu frei antworten. Schreib einfach „KI einschalten“ – oder verbinde dein Google-Konto."); kn.push({ titel: "KI einschalten", tun: "frei" }); }
    if (ctx.datenbank) { L.push("", "Ich kann auch echte Bücher und Fachtexte dazu suchen."); kn.push({ titel: "Bücher und Texte suchen", tun: "belege", wert: roh }); }
    if (ctx.kiDa) { kn.push({ titel: "Andere KIs fragen", tun: "rat", wert: roh }); }
    if (nah.length) { L.push("", "Vielleicht hilft dir das hier: „" + nah[0].titel + "“."); kn.push({ titel: nah[0].titel, tun: "wissen", wert: nah[0].id }); }
    return antwort("unbekannt", L.join("\n"), { sicher: false, knoepfe: kn });
  }

  // ------------------------------------------------------------------ Brainstorming ohne KI: feste Fragen, die Antworten wandern ins Gedankenarchiv
  var BRAIN = [
    "Was interessiert dich an dem Thema am meisten?",
    "Was weißt du schon darüber – aus dem Studium, aus eigener Erfahrung oder vom Hörensagen?",
    "Wen betrifft das Thema? Und wer sieht es vielleicht ganz anders als du?",
    "Gibt es einen Ort, eine Gruppe oder einen Zeitraum, der dich besonders interessiert?",
    "Was würdest du gern herausfinden, was du noch nicht weißt?",
    "Welchen Einwand gegen deine bisherige Sicht müsstest du ernst nehmen?"
  ];
  function brainstormStart(ctx) {
    var pr = ctx.projekt, wozu = pr && !ctx.beispiel ? " zu „" + pr.titel + "“" : "";
    return antwort("brainstorm", "Lass uns Ideen" + wozu + " sammeln. Ich frage, du antwortest in Stichworten. Nichts ist falsch, und ich bewerte nichts. Mit „fertig“ hörst du jederzeit auf.\n\n" + BRAIN[0],
      { zustand: { erwartet: "brainstorm", nr: 0, ideen: [] } });
  }
  function brainstormSchritt(roh, n, ctx, zu) {
    var ideen = (zu.ideen || []).slice(), ende = /^(fertig|stopp|stop|genug|ende|beenden|das wars|das war s)\b/.test(n), nr = zu.nr + 1;
    if (/\?\s*$/.test(roh) && /^(was ist|was sind|was bedeutet|was heisst|erklar)/.test(n)) {            // eine Zwischenfrage: beantworten und beim Brainstorming bleiben
      var zw = wissenAntwort(roh, n, ctx, null) || unbekannt(roh, n, ctx);
      zw.text += "\n\nZurück zum Brainstorming: " + BRAIN[zu.nr]; zw.zustand = zu; zw.knoepfe = [];
      return zw;
    }
    if (!ende) { ideen.push(roh); }
    if (!ende && nr < BRAIN.length) {
      return antwort("brainstorm", "Notiert.\n\n" + BRAIN[nr], { aktion: { typ: "gedanke", thema: "Brainstorming", text: roh }, zustand: { erwartet: "brainstorm", nr: nr, ideen: ideen } });
    }
    var L = ideen.length ? ["Das hast du gesammelt:"].concat(ideen.map(function (x) { return "• " + x; })) : ["Du hast noch nichts gesammelt. Wenn du so weit bist, fangen wir neu an."];
    if (ideen.length) { L.push("", "Alles liegt jetzt in deinem Gedankenarchiv. Nächster Schritt: Mach daraus eine Frage. Schreib mir einen Versuch als ganzen Fragesatz, ich prüfe ihn nach festen Regeln."); }
    return antwort("brainstorm", L.join("\n"), { aktion: ende ? null : { typ: "gedanke", thema: "Brainstorming", text: roh }, zustand: ideen.length ? { erwartet: "frage" } : null, fertig: true });
  }

  // ------------------------------------------------------------------ Einstieg
  /* ctx: { z, projekt, beispiel, heute, datenbank, artefakt, kiDa, zustand }  ->  Antwort (immer, nie null ausser bei leerer Eingabe) */
  // ------------------------------------------------------------------ Zitier-Muster: gerechnet mit der Zitierhilfe, mit Platzhaltern statt erfundener Angaben
  var ZITIER_ARTEN = [["kapitel", /\b(kapitel|beitrag|sammelband\w*|herausgeber\w*)\b/, "einen Beitrag in einem Sammelband"],
    ["zeitschrift", /\b(aufsatz|aufsatze|artikel|zeitschrift\w*|fachartikel|journal|paper|studie)\b/, "einen Zeitschriftenaufsatz"],
    ["webseite", /\b(internet\w*|webseite\w*|website\w*|homepage|online\w*|url|link)\b/, "eine Internetquelle"],
    ["buch", /\b(buch|buches|bucher|monografie|monographie|fachbuch)\b/, "ein Buch"]];
  function zitierArt(n) { for (var i = 0; i < ZITIER_ARTEN.length; i++) { if (ZITIER_ARTEN[i][1].test(n)) { return ZITIER_ARTEN[i][0]; } } return ""; }
  function zitierMuster(typ, ctx) {
    var pid = ctx.z && ctx.z.profil && D.HW.PROFILE[ctx.z.profil.profil_id] ? ctx.z.profil.profil_id : "apa7-de", P = D.HW.PROFILE[pid], name = "", i;
    for (i = 0; i < ZITIER_ARTEN.length; i++) { if (ZITIER_ARTEN[i][0] === typ) { name = ZITIER_ARTEN[i][2]; } }
    var q = { typ: typ, autoren: ["Nachname, Vorname"], jahr: "Jahr", titel: "Titel", untertitel: "Untertitel", ort: "Ort", verlag: "Verlag", herausgeber: ["Nachname, Vorname"],
      sammelband: "Titel des Sammelbands", zeitschrift: "Name der Zeitschrift", jahrgang: "Jahrgang", heft: "Heft", seiten: "Erste–letzte Seite", url: "https://…", zugriff: ctx.heute };
    var voll = D.HW.text(D.HW.vollbeleg(q, pid)), kurz = D.HW.kurzbeleg(q, pid, "Seite", false), sinn = D.HW.kurzbeleg(q, pid, "Seite", true);
    var L = ["So gibst du " + name + " in deiner Zitierweise an (" + P.name + "). Das ist ein Muster mit Platzhaltern – setz deine echten Angaben ein:", "",
      "Im Literaturverzeichnis:", voll, "", (P.modus === "fussnote" ? "In der Fußnote (wörtliches Zitat):" : "Im Text (wörtliches Zitat):"), kurz, "", "Bei einer Wiedergabe in eigenen Worten:", sinn, "",
      P.offiziell ? "Das ist die offizielle Vorgabe, die in deinem Profil hinterlegt ist." : "Das ist ein verbreiteter Standard. Was in deinem Fach gilt, steht im Leitfaden. Du kannst die Zitierweise im Profil ändern.",
      "Die Zitierhilfe im Bereich „Quellen“ setzt deine Angaben automatisch richtig zusammen."];
    return antwort("zitiermuster", L.join("\n"), { vorrang: true, eintraege: ["zitieren"], knoepfe: [{ titel: "Zur Zitierhilfe", tun: "quellen" }, { titel: "Grundwissen: Zitieren", tun: "wissen", wert: "zitieren" }] });
  }
  /* Passt eine Antwort aus dem eingebauten Wissen zur Frage? Jedes wichtige Wort der Frage (vor allem Hauptwoerter) muss in der Antwort vorkommen.
     Fehlt eines, sagt der Kern das offen, statt eine falsch zugeordnete Antwort als sicher auszugeben. Rein rechnend, gleiche Frage = gleiches Ergebnis. */
  var KEIN_KERNWORT = " erklar erklare schreib schreibe schreiben formuliere formulieren zitiere zitieren zitiert belege belegen finde finden mache machen gehe gehen lese lesen plane planen nutze nutzen verwende verwenden " +
    "benutze benutzen bekomme bekommen erstelle erstellen beginne beginnen fange anfangen uberarbeite uberarbeiten vermeide vermeiden prufe prufen suche suchen gebe geben setze setzen frage fragen wichtig richtig wirklich unterschied beispiel beispiele lang lange langer grosse gross kurz kurze ";
  var NAH = { chatgpt: "ki", gpt: "ki", claude: "ki", gemini: "ki", copilot: "ki", gendere: "geschlechtergerecht", gendert: "geschlechtergerecht", seminararbeit: "hausarbeit", quelle: "quellen", buch: "bucher" };
  function passt(roh, text) {
    var w = String(roh || "").replace(/[„“"»«]/g, " ").split(/\s+/), gross = [], alle = [], i, feld = " " + norm(text) + " ", orig = {};
    for (i = 0; i < w.length; i++) {
      var x = norm(w[i]); if (!x || x.indexOf(" ") !== -1) { x = x.split(" ")[0]; }
      if (!x || x.length < 4 || FUELL.indexOf(" " + x + " ") !== -1 || KEIN_KERNWORT.indexOf(" " + x + " ") !== -1 || ALLGEMEIN.indexOf(x) !== -1) { continue; }
      if (alle.indexOf(x) === -1) { alle.push(x); orig[x] = w[i].replace(/^[^A-Za-zÄÖÜäöüß0-9]+|[^A-Za-zÄÖÜäöüß0-9]+$/g, ""); }
      if (/^[A-ZÄÖÜ]/.test(w[i]) && gross.indexOf(x) === -1) { gross.push(x); }
    }
    var pruefe = gross.length ? gross : alle.filter(function (x) { return !/(en|st|t)$/.test(x) || x.length > 9 || (/t$/.test(x) && x.length >= 5 && !/(macht|kommt|gibt|geht|steht|heisst|hilft|bringt|zeigt|meint|passt|nutzt|weisst|kannst|willst|musst|sollst)$/.test(x)); }), fehlt = [];
    for (i = 0; i < pruefe.length; i++) {
      var y = pruefe[i], g = GLEICH[y] || NAH[y];
      if (!kommtVor(feld, y) && !(g && kommtVor(feld, g)) && !(y.length > 5 && kommtVor(feld, y.slice(0, y.length - 1)))) { fehlt.push(y); }
    }
    return { passt: fehlt.length === 0, fehlt: fehlt, fehltWort: fehlt.map(function (x) { return orig[x] || x; }), geprueft: pruefe };
  }
  function antworte(text, ctx) {
    var roh = trim(text), n = norm(roh), zu = ctx.zustand || null, anz = woerter(roh), frage = /\?\s*$/.test(roh);
    if (!roh) { return null; }
    var doi = /10\.\d{4,9}\/[^\s"<>]+/.exec(roh), isbn = /(?:97[89][\s-]?)?(?:\d[\s-]?){9}[\dXx]\b/.exec(roh);
    var datum = datumAus(roh, ctx.heute), seiten = seitenAus(roh), typ = typAus(n);

    // 1 Der Kern hat zuletzt etwas gefragt: die Antwort darauf
    if (zu && zu.erwartet === "brainstorm") { return brainstormSchritt(roh, n, ctx, zu); }
    if (zu && zu.erwartet === "frist" && datum) { return zeitplanAntwort(datum, ctx); }
    if (zu && zu.erwartet === "seiten" && (seiten || /^\d{1,3}([.,]\d)?$/.test(roh))) { return gliederungAntwort(typ || zu.typ || "hausarbeit", seiten || roh.replace(",", ".")); }
    if (zu && zu.erwartet === "baustein") {
      if (/^(uberspringen|uberspring|weiter|spater|nachste|skip)\b/.test(n)) { return projektSchritt(ctx, "Übersprungen.", (zu.ausgelassen || []).concat([zu.baustein])); }
      if (/^(trifft nicht zu|entfallt|nicht relevant|passt nicht)\b/.test(n)) {
        return antwort("projekt", "In Ordnung, „" + zu.name + "“ trifft nicht zu.", { aktion: { typ: "baustein", baustein: zu.baustein, name: zu.name, status: "entfaellt" }, zustand: { weiter: "projekt", ausgelassen: zu.ausgelassen || [] } });
      }
      if (/^(weiss nicht|weis nicht|weiss ich nicht|keine ahnung|kp|keine idee|ich weiss (es )?nicht|ich weiss es noch nicht|egal|hm+|noch nicht|k a)$/.test(n)) {
        return projektSchritt(ctx, "Kein Problem – das klären wir später.", (zu.ausgelassen || []).concat([zu.baustein]));
      }
      if (/^(fertig|stopp|stop|genug|ende|pause|keine lust|nicht jetzt|spater weiter|aufhoren|hor auf)$/.test(n)) {
        return antwort("projekt", "Okay, Pause. Deine Antworten sind gespeichert. Weitermachen: schreib „Wie geht es weiter?“.", { zustand: null, knoepfe: [{ titel: "Wie geht es weiter?", tun: "frage", wert: "Wie geht es weiter?" }] });
      }
      if (/^(danke|danke schon|danke dir|vielen dank|super|cool|toll|klasse|prima|ok danke|okay danke)$/.test(n)) {
        return antwort("projekt", "Gern! Beantworte die Frage, wenn du magst – oder schreib „Pause“.", { zustand: zu });
      }
      if (/^(was meinst du|wie meinst du|versteh\w* (ich )?nicht|ich versteh\w* (das|die frage|dich)? ?nicht|hä|hae|hä\?|hmm\?|was soll ich (da )?(schreiben|antworten)|wie meinst du das)\b/.test(n)) {
        return antwort("projekt", "Ganz einfach: Schreib, was dir dazu einfällt – in deinen eigenen Worten. Es muss nicht perfekt sein, wir können es später ändern.\n\nWeißt du es nicht? Dann schreib „überspringen“.", { zustand: zu });
      }
      var bitte = (zu.baustein !== "fragestellung" && (/\?\s*$/.test(roh) || /^(wie|was|warum|wieso|weshalb|wer|wo|wann|welche\w*|gibt es)\b/.test(n))) || /^(gliederung|zeitplan|zitier\w*|erklar\w*|erklaer\w*|sag mir|zeig mir|zeige mir|hilf\w*|kannst du|konntest du|was ist|was sind|was bedeutet|was heisst|wie geht|wie mache|wie kann|wie finde|wie schreibe|wie zitiere|finde|such\w*|gib mir|schreib mir)\b/.test(n) ||
        /^(nenn\w*|erstell\w*|formulier\w*|entwirf|entwerf\w*|zeig\w*|pruf\w*|uberpruf\w*|liste\w*|vergleich\w*|bewerte\w*|empfiehl|ubersetz\w*|mach mir|mach mal|schreib\w*|gib)\b/.test(n) || /^[a-z]+en sie\b/.test(n) ||
        /\b(die schrift|der knopf|die knopfe|die app|das programm|work ?max|die seite|der bildschirm|mein enkel|meine enkelin|was kann das)\b/.test(n) ||
        (zu.baustein === "fragestellung" && /^(welche (methode|quelle\w*|literatur|seiten)|soll ich|kann ich|darf ich|muss ich|wie viel|wie lange|was soll ich|wie mache ich|wie finde ich|passt|ist das|reicht)\b/.test(n));
      if (bitte) { zu = null; }          // eine Bitte, keine Antwort auf die Projektfrage: normal beantworten
      else if (frage && zu.baustein === "fragestellung" && anz >= 4) {          // die Antwort auf „Welche Frage …?“ ist selbst eine Frage
        return antwort("projekt", "Gemerkt – das ist deine Forschungsfrage.", { aktion: { typ: "baustein", baustein: zu.baustein, name: zu.name, status: "erledigt", text: roh }, zustand: { weiter: "projekt", ausgelassen: zu.ausgelassen || [] } });
      }
      else if (!frage && anz < 2) {
        return antwort("projekt", "Erzähl mir ein bisschen mehr – ein, zwei Sätze reichen. Weißt du es nicht? Dann schreib „überspringen“.", { zustand: zu });
      }
      else if (!frage && anz >= 2) {
        return antwort("projekt", "Gemerkt.", { aktion: { typ: "baustein", baustein: zu.baustein, name: zu.name, status: "erledigt", text: roh }, zustand: { weiter: "projekt", ausgelassen: zu.ausgelassen || [] } });
      }
    }
    if (zu && zu.erwartet === "frage" && frage && anz >= 4 && !/^(was ist|was sind|was bedeutet|wer bist|was kannst)\b/.test(n)) { return frageAntwort(roh); }

    // 2 Kennung einer Quelle (DOI, ISBN): pruefen statt raten
    if ((doi || isbn) && woerter(roh.replace(doi ? doi[0] : isbn[0], " ").replace(/https?:\/\/\S*/g, " ")) <= 8) {
      if (ctx.datenbank) { return antwort("quelle", "Ich schlage die Kennung in der Literaturdatenbank nach.", { vorrang: true, aktion: { typ: "quelle", eingabe: roh } }); }
      return antwort("quelle", ctx.artefakt ? "Hier darf ich leider nicht im Internet nachsehen. In der Datei-Version prüfe ich Kennungen selbst: ob es die Quelle gibt und wie sie richtig zitiert wird."
        : "Um die Kennung zu prüfen, brauche ich Internet.", { knoepfe: [{ titel: "Zum Bereich Quellen", tun: "quellen" }] });
    }
    // 2a „Wie geht Forschen?“ – der Einstieg ins Grundwissen
    if (anz <= 14 && (/\b(wie (geht|funktioniert) (forschen|forschung|wissenschaftlich arbeiten)|was (ist|heisst|bedeutet) (forschen|forschung|wissenschaftlich arbeiten)|erklar\w* mir (wie )?(forschen|forschung)|wie forscht man|wie forsche ich)\b/.test(n))) { var ew = eintrag("wissenschaftlich"); if (ew) { return antwort("wissen", ew.e.text.slice(0, 3).join(" "), { eintraege: ["wissenschaftlich"], zustand: { eintrag: "wissenschaftlich", gezeigt: [0, 1, 2] }, knoepfe: [{ titel: "Ganzer Eintrag: " + ew.e.titel, tun: "wissen", wert: "wissenschaftlich" }] }); } }
    // 2b Ideen oder ein Thema finden (ohne KI): gefuehrtes Brainstorming statt einer Lexikon-Antwort
    if (anz <= 14 && /\b(thema|themen|ideen?|einfall|einfalle|fragestellung)\b/.test(n) && /\b(finden|finde|suchen|suche|sammeln|brauche|brauch|hilf|helfen|keine)\b/.test(n) && !/^(was ist|was sind|was bedeutet|was heisst|wie finde ich (eine )?quelle)/.test(n)) { return brainstormStart(ctx); }
    // 3 Eingefuegter Text: nach festen Regeln pruefen
    var befehlText = /^(kannst du |konnen sie |bitte )?(pruf\w*|check\w*|korrigier\w*|uberpruf\w*|lies|les|guck\w*|schau\w*)\b[^:]{0,40}\b(text|absatz|abschnitt|einleitung|fazit|kapitel)\b/.test(n) ||
      (anz <= 12 && /\b(text|absatz|abschnitt|einleitung|fazit|kapitel)\b.{0,25}\b(prufen|checken|korrigieren|uberprufen|durchsehen|durchlesen|anschauen)\b/.test(n));
    if ((anz >= 60 && !frage) || (befehlText && anz >= 14)) { return textAntwort(befehlText ? roh.replace(/^[^:\n]{0,60}[:\n]/, "") : roh); }
    if (befehlText) { return antwort("textpruefung", "Füge den Text hier ein (mindestens ein Absatz), dann prüfe ich ihn nach festen Regeln: Satzlänge, Belege, Zitate, Füllwörter, Umgangssprache.", { knoepfe: [{ titel: "Zum Zwischenprüfer", tun: "pruefer" }] }); }

    // 4 Zeitplan
    var zeitWort = hatAnfang(n, ["zeitplan", "abgabe", "abgeben", "frist", "deadline", "abgabetermin", "einreichen"]) || /\b(bis zum|bis|zeit bis|wie viel zeit|wochen zeit|tage zeit|monate zeit|zeit)\b/.test(n);
    if (datum && zeitWort && !hatAnfang(n, ["gliederung"])) { return zeitplanAntwort(datum, ctx); }
    if (hatAnfang(n, ["zeitplan"]) || /\bwie (plane|teile) ich\b.*\bzeit\b/.test(n)) {
      if (ctx.projekt && !ctx.beispiel && ctx.projekt.frist) { return zeitplanAntwort(ctx.projekt.frist, ctx, "Für dein Projekt „" + ctx.projekt.titel + "“: "); }
      return antwort("zeitplan", "Bis wann musst du abgeben? Schreib mir das Datum, zum Beispiel „15.02.“ oder „in 6 Wochen“. Dann rechne ich dir die Etappen aus.", { zustand: { erwartet: "frist" }, eintraege: ["zeitplan"] });
    }
    if (/\b(wann|bis wann|wie lange noch|wie viel zeit)\b/.test(n) && hatAnfang(n, ["abgabe", "abgeben", "frist", "deadline", "abgabetermin", "fallig", "zeit"]) && ctx.projekt && !ctx.beispiel) {
      if (ctx.projekt.frist) {
        var rest = Math.round((wtag(ctx.projekt.frist) - wtag(ctx.heute)) / 86400000);
        return antwort("frist", "Für „" + ctx.projekt.titel + "“ ist die Abgabe am " + de(ctx.projekt.frist) + " eingetragen" + (rest > 1 ? " – das sind noch " + rest + " Tage." : rest === 1 ? " – das ist morgen." : rest === 0 ? " – das ist heute." : " – die Frist ist vorbei.") +
          (rest > 0 ? " Schreib „Zeitplan“, dann teile ich dir die Zeit in Etappen ein." : " Sprich sofort mit deiner Lehrperson."), { zustand: null, knoepfe: [{ titel: "Zeitplan", tun: "frage", wert: "Zeitplan" }] });
      }
      return antwort("frist", "Für „" + ctx.projekt.titel + "“ ist noch keine Frist eingetragen. Wann die Abgabe ist, steht in der Ankündigung der Prüfung oder sagt dir deine Lehrperson. Nenn mir das Datum, dann rechne ich einen Zeitplan.",
        { zustand: { erwartet: "frist" }, knoepfe: [{ titel: "Zum Projekt", tun: "projekt" }] });
    }
    // 5 Gliederung
    if (hatAnfang(n, ["gliederung", "gliedere", "gliedern"]) || (seiten && hatAnfang(n, ["aufbau", "struktur", "kapitel"]))) {
      var t = typ || (ctx.projekt && !ctx.beispiel ? ctx.projekt.typ : "") || "hausarbeit";
      if (seiten) { return gliederungAntwort(t, seiten); }
      if (/\b(vorschlag|vorschlagen|erstell|erstelle|mach|bau|baue|entwirf|brauche|gib)\b/.test(n) || anz <= 4) {
        return antwort("gliederung", "Wie viele Seiten soll " + (TYPNAME[t] ? "die " + TYPNAME[t].replace(/^eine? /, "") : "die Arbeit") + " haben? Schreib mir die Zahl, dann rechne ich eine Gliederung mit Wortzahlen aus.", { zustand: { erwartet: "seiten", typ: t }, eintraege: ["gliederung"] });
      }
    }
    // 6 Fragestellung pruefen oder entwickeln
    var mFrage = /(?:fragestellung|forschungsfrage|leitfrage)[^:?]{0,40}:\s*(.+\?)\s*$/i.exec(roh) || /^(?:ist|w[äa]re) (?:das|dies) eine gute (?:fragestellung|forschungsfrage)[^:?]*[:?]\s*(.+\?)\s*$/i.exec(roh);
    if (mFrage) { return frageAntwort(mFrage[1]); }
    if (hatAnfang(n, ["fragestellung", "forschungsfrage", "leitfrage"]) && /\b(finde|finden|formulier|formuliere|formulieren|entwickel|entwickle|entwickeln|hilf|vorschlag|brauche|komme|prufe|pruf|uberleg)\b/.test(n)) { return frageHilfe(ctx); }
    // 7 Literatur suchen
    if (hatAnfang(n, ["literatur", "quellen", "studien", "aufsatz", "aufsatze", "artikel", "bucher", "buch", "fachliteratur", "texte", "fachtexte", "infos", "informationen", "material", "forschung"]) && /\b(finde|finden|such|suche|suchen|gibt es|empfiehl|empfehl\w*|nenn|nenne|nennen|nennt|gib|geben|zeig|zeige|zeigen|recherchier\w*|brauche)\b/.test(n) && / (zu|zum|zur|uber|fur) /.test(" " + n + " ")) {
      if (ctx.datenbank) { return antwort("recherche", "Ich suche in der Literaturdatenbank. Ich nenne nur, was dort wirklich eingetragen ist.", { aktion: { typ: "recherche" } }); }
      return antwort("recherche", "Quellen nenne ich nie aus dem Gedächtnis – nur, was ich in einer Datenbank finde. " + (ctx.artefakt ? "Hier darf ich leider nicht im Internet suchen." : "Dafür brauche ich Internet."),
        { eintraege: ["literatur"], knoepfe: [{ titel: "Grundwissen: Literatur finden", tun: "wissen", wert: "literatur" }] });
    }
    // 8 Projekt: anfangen, naechster Schritt
    if ((/\b(wie fange ich|womit fange ich|wo fange ich|wie beginne ich|womit beginne ich|wie starte ich|nachster schritt|als nachstes|wie geht es weiter|wie gehts weiter|was jetzt|was nun|wie anfangen)\b/.test(n) && !/\b(schreiben|lesen|zitier\w*|recherch\w*|suchen)\b/.test(n)) ||
        (/\b(hilf|helfen|hilfst)\b/.test(n) && /\b(projekt|hausarbeit|bachelorarbeit|masterarbeit|arbeit|werkreflexion|expose)\b/.test(n) && anz <= 12 && !hatAnfang(n, ["fragestellung", "gliederung", "zeitplan"]))) {
      return projektSchritt(ctx, "", []);
    }
    // 9 Wer bist du, was kannst du
    if (/\b(wer bist du|was bist du|was kann?st du|was kanst du|was kann ich dich fragen|was kann ich hier|bist du (eine )?ki|wie funktionierst du|wie arbeitest du|was machst du)\b/.test(n) || /^(hilfe|help|anleitung)$/.test(n)) { return selbstAntwort(ctx); }
    // 10 Gruss und Dank
    if (anz <= 4 && /^(hallo|hi|hey|moin|servus|guten (morgen|tag|abend)|gruss dich|na)\b/.test(n)) {
      var vor = ctx.z && ctx.z.profil && !ctx.beispiel ? trim(ctx.z.profil.name).split(" ").slice(0, /^(prof\.?|dr\.?|herr|frau)$/i.test(trim(ctx.z.profil.name).split(" ")[0]) ? (/^(dr\.?)$/i.test(trim(ctx.z.profil.name).split(" ")[1] || "") ? 3 : 2) : 1).join(" ") : "";
      return antwort("gruss", "Hallo" + (vor ? " " + vor : "") + "! Schön, dass du da bist. Erzähl mir einfach, woran du arbeitest oder was du wissen willst.", { knoepfe: [{ titel: "Was kannst du?", tun: "frage", wert: "Was kannst du?" }] });
    }
    if (anz <= 5 && /^(danke|dankeschon|vielen dank|super danke|ok danke|merci|thx)\b/.test(n)) { return antwort("gruss", "Gern."); }
    // 10b Wie zitiere ich ein Buch / einen Aufsatz …? Das Muster wird in der Zitierweise des Profils gerechnet, nicht aus dem Gedachtnis erzahlt
    var mZ = (/\b(zitier\w*|beleg\w*|angeb\w*|angabe|literaturangabe|quellenangabe|literaturverzeichnis)\b/.test(n) || /\b(gebe|geben|gibt)\b.*\ban\b/.test(n)) && /\b(wie|muster|beispiel|aussehen|aussieht|format)\b/.test(n) ? zitierArt(n) : "";
    if (mZ && D.HW) { return zitierMuster(mZ, ctx); }
    // 11 Ausserhalb des Zwecks
    if (!/\b(\w*arbeit|\w*paper|essay|referat|seminar\w*|thesis|thema|studie\w*|analys\w*|forsch\w*|politi\w*|wirkung|einfluss|vortrag|uni|studium)\b/.test(n) && hatAnfang(n, ["gedicht", "songtext", "liedtext", "rap", "instagram", "tiktok", "werbetext", "witz", "rezept", "liebesbrief", "caption", "horoskop"])) {
      return antwort("zweck", "Dafür bin ich nicht gedacht: Ich helfe bei Studium, Forschung und wissenschaftlichem Arbeiten.");
    }
    // 12 Nachfrage zum selben Eintrag
    if (zu && zu.eintrag && anz <= 5 && /^(mehr|weiter|genauer|und weiter|erzahl mehr|mehr dazu|und dann|noch mehr|weiter bitte)\b/.test(n)) { return mehrAntwort(zu) || unbekannt(roh, n, ctx); }
    // 13 Wissen
    return wissenAntwort(roh, n, ctx, zu) || unbekannt(roh, n, ctx);
  }

  return { antworte: antworte, passt: passt, EINFACH: EINFACH, reihe: reihe, unbekannt: function (roh, ctx) { return unbekannt(trim(roh), norm(roh), ctx); }, zitierMuster: zitierMuster, projektSchritt: projektSchritt, brainstormStart: brainstormStart, BRAIN: BRAIN, nutze: nutze, datumAus: datumAus, seitenAus: seitenAus, saetze: saetze, glossar: glossar, frageAntwort: frageAntwort, GLOSSAR: GLOSSAR, NAME: NAME,
    kurz: "eingebautes Wissen und feste Regeln, ohne Internet" };
})();
if (typeof module !== "undefined") { module.exports = HWN; }

