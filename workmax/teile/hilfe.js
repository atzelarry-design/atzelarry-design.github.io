/* TARAMAX – Hilfe: alle Funktionen in einfachen Worten, und zu jeder Seite eine kurze Erklärung. Nur Daten, kein Netz.
   tun: ablauf (Karte im Chat), sag (Satz im Chat), geh (Seite öffnen), blatt / stoff (Datei wählen) */
var HWHILFE = (function () {
  "use strict";
  var TOOLS = [
    ["Schreiben", [
      ["Text schreiben", "Hausarbeit, Referat und mehr. Ich führe dich Schritt für Schritt vom Thema bis zu deinem eigenen fertigen Text.", "sag", "Ich möchte einen Text schreiben"],
      ["Ganze Arbeit schreiben", "Du nennst Thema oder Frage. Ich forsche dazu und schreibe das Ergebnis als ganze Arbeit: Hausarbeit, Bachelor-, Master- oder Doktorarbeit. Mit echten Quellen, Kapitel für Kapitel. Wie gründlich, stellst du ein. Das kann Stunden dauern, es wird laufend gespeichert.", "ablauf", "arbeit"],
      ["Gliederung bauen", "Aus deinem Thema wird ein roter Faden mit Kapiteln und Seitenzahlen.", "ablauf", "gliederung"],
      ["Umformulieren", "Du gibst mir einen Absatz, ich schreibe ihn verständlicher. Der Inhalt bleibt gleich.", "sag", "Formuliere meinen Text um"],
      ["Kürzen", "Dein Text wird kürzer, das Wichtige bleibt.", "sag", "Kürze meinen Text"],
      ["Übersetzen", "Von einer Sprache ins Deutsche oder vom Deutschen ins Englische.", "sag", "Übersetze meinen Text"]]],
    ["Prüfen und verbessern", [
      ["Korrigieren", "Ich verbessere Rechtschreibung, Grammatik und Kommas und zeige dir, was falsch war.", "sag", "Korrigiere meinen Text"],
      ["Tipps geben", "Ich nenne dir, was du an deinem Text besser machen kannst. Umschreiben tust du selbst.", "sag", "Gib mir Tipps zu meinem Text"],
      ["Text prüfen", "Prüft Form, Belege und Vorgaben deiner Hochschule nach festen Regeln. Geht auch ohne Internet.", "geh", "pruefer"],
      ["Plagiat prüfen", "Vergleicht deinen Text mit den Quellen, die du hier gespeichert hast, und sucht fehlende Belege. Das ganze Internet durchsucht es nicht.", "ablauf", "plagiat"],
      ["Vorab-Gutachten", "Ich lese deine Arbeit wie deine Lehrperson: Schwachstellen, mögliche Fragen und was du zuerst ändern solltest.", "ablauf", "gutachten"],
      ["Sauber schreiben", "Hilft dir, fremde Gedanken richtig zu kennzeichnen, damit nichts als Plagiat gilt.", "geh", "sauber"]]],
    ["Quellen", [
      ["Deep Research", "Ich suche aus mehreren Blickwinkeln nach Büchern und Studien, lese frei zugängliche ganz und schreibe dir einen Bericht mit echten Quellen. Wie gründlich, stellst du ein. Auf Wunsch wird daraus eine ganze Arbeit.", "ablauf", "recherche"],
      ["Quellen suchen und zitieren", "Einzelne Bücher und Studien finden, auch nur kostenlose, und den Beleg fertig zum Kopieren.", "geh", "quellen"],
      ["Bei der Hochschule nachsehen", "Fristen, Zulassung, Module: Ich suche die Antwort auf den Seiten deiner Hochschule.", "ablauf", "hochschule"]]],
    ["Lernen", [
      ["Stoff hochladen", "Foto, PDF oder Text rein. Ich mache Karten daraus und frage dich ab.", "stoff", ""],
      ["Lernkarten machen", "Aus einem eingefügten Text werden Fragen und Antworten.", "ablauf", "karten"],
      ["Mich abfragen", "Ich stelle dir Fragen und sage dir, was stimmt.", "sag", "Frag mich ab"],
      ["Zusammenfassen", "Ein langer Text, kurz und einfach erklärt.", "ablauf", "kurz"],
      ["Grundwissen", "Wichtige Begriffe aus deinem Fach zum Nachschlagen.", "geh", "wissen"]]],
    ["Planen und behalten", [
      ["Plan bis zur Abgabe", "Du nennst das Datum, ich teile die Tage in Etappen auf.", "ablauf", "plan"],
      ["Blatt vom Prof hochladen", "Aufgabenblatt oder Merkblatt als Foto oder Datei. Was darauf steht, gilt dann überall zuerst.", "blatt", ""],
      ["Gedächtnis", "Alles, was ich mir über dich und dein Studium gemerkt habe. Du kannst es ändern und löschen.", "geh", "kennen"],
      ["Schreibtisch", "Hier liegen deine Texte und Berichte. Du kannst sie als Word-Datei mitnehmen.", "geh", "schreibtisch"],
      ["Gedanken", "Deine eigenen Einfälle und Notizen an einem Ort.", "geh", "gedanken"],
      ["Kompass", "Was ich für dich gefunden und mir als hilfreich gemerkt habe.", "geh", "kompass"],
      ["Mehrere KIs vergleichen", "Deine Frage geht an mehrere KIs. Du siehst, wo sie sich einig sind.", "geh", "rat"],
      ["Eigene Knöpfe", "Aufträge, die du oft brauchst, als Knopf speichern.", "geh", "knoepfe"],
      ["Eigenes Werkzeug bauen", "Du beschreibst, was du brauchst, und ich baue dir ein kleines Programm dafür.", "ablauf", "werkzeug"],
      ["Update und Rückmeldung", "Neue Version holen. Und sagen, was stört oder fehlt, auch mit Bildschirmfoto.", "geh", "update"],
      ["Daten sichern", "Speichert alles in einer Datei, zum Beispiel für ein neues Handy.", "geh", "mitnehmen"]]]
  ];
  var SEITEN = {
    anmeldung: ["Anmeldung", "Hier sagst du mir kurz, wer du bist und was du studierst. Nur der Name ist Pflicht.", "Ein Konto oder Passwort brauchst du nicht. Alles bleibt auf diesem Gerät.", "Weißt du etwas nicht, lass es leer. Du kannst es später ändern."],
    start: ["Startseite", "Schreib unten in das Feld, was du brauchst, ganz normal, wie in einer Nachricht. Zum Beispiel: „Hilf mir bei einem Referat über Haie.“", "„Deep Research“ sucht gründlich nach Büchern und Studien. „Sonstige Tools“ zeigt alles, was ich sonst noch kann.", "Das Plus neben dem Feld ist für Fotos und Dateien. Oben links ist das Menü mit deinen Projekten."],
    chat: ["Chat", "Schreib einfach drauflos. Ich frage nach, wenn mir etwas fehlt.", "Das Plus unten ist für Fotos, Dateien und besondere Aufgaben. Der Stift oben beginnt ein neues Gespräch.", "Antworten können falsch sein. Prüf Wichtiges immer nach."],
    update: ["Update und Rückmeldung", "Oben holst du dir die neueste Version. Deine Sachen bleiben dabei erhalten.", "Unten schreibst du, was dich stört oder fehlt. Du kannst ein Bildschirmfoto oder ein Bildschirmvideo dazugeben und mit dem Finger einkreisen, was du meinst.", "Manches ändere ich sofort selbst. Den Rest schickst du mit einem Tipp an den Menschen, der TARAMAX baut."],
    tools: ["Sonstige Tools", "Hier steht alles, was TARAMAX kann, mit einer kurzen Erklärung.", "Tipp auf eine Zeile, dann geht es los."],
    lernen: ["Lernen", "Gib mir Stoff als Foto, PDF oder Text. Ich mache daraus Lernkarten und frage dich ab.", "Was du nicht wusstest, kommt öfter dran."],
    quellen: ["Quellen", "Hier findest du Bücher und Studien und prüfst, ob es sie wirklich gibt.", "Mit „Nur kostenlose“ siehst du nur, was du ohne Bezahlen lesen kannst."],
    schreibtisch: ["Schreibtisch", "Hier liegen deine Texte und Berichte. Tipp auf einen, um weiterzuschreiben oder ihn als Word-Datei mitzunehmen."],
    pruefer: ["Text prüfen", "Füg deinen Text ein und tipp auf „Prüfen“. Ich schaue nach Form, Belegen und den Vorgaben deiner Hochschule.", "Das „Vorab-Gutachten“ liest deine Arbeit so, wie deine Lehrperson es tun würde."],
    sauber: ["Sauber schreiben", "Hier lernst du, fremde Gedanken richtig zu kennzeichnen. So wird aus Versehen kein Plagiat daraus."],
    wissen: ["Grundwissen", "Zum Nachschlagen: Begriffe und Regeln fürs Studium und aus deinem Fach. Vieles geht auch ohne Internet."],
    kennen: ["Gedächtnis", "Hier siehst du, was ich mir über dich gemerkt habe. Stimmt etwas nicht, ändere oder lösche es.", "Neues merke ich mir, wenn du schreibst: „Merk dir, dass …“"],
    uni: ["Blätter vom Prof", "Hier lädst du hoch, was du vom Prof bekommen hast: Aufgabe, Merkblatt oder Leitfaden.", "Was darauf steht, gilt ab dann überall zuerst. Schau kurz, ob ich alles richtig gelesen habe."],
    ich: ["Profil", "Hier änderst du Name, Fach, Hochschule und Farbe.", "Ganz unten kannst du alles löschen und neu anfangen."],
    mitnehmen: ["Daten sichern", "Alles liegt nur auf diesem Gerät. „Sicherung speichern“ macht eine Datei daraus. Auf einem anderen Gerät tippst du auf „Sicherung laden“."],
    ki: ["KI", "Hier musst du nichts tun. Ich nutze von selbst kostenlose KIs.", "Freiwillig kannst du dich mit Google anmelden. Dann werden die Antworten oft besser."],
    werkstatt: ["Meine Projekte", "Hier entsteht deine Arbeit, Schritt für Schritt. Tipp oben auf einen Schritt oder folge dem Knopf „Weiter“.", "Gespeichert wird von selbst."],
    werkzeuge: ["Planen", "Trag ein, wann du abgeben musst. Ich verteile die Arbeit auf die Tage bis dahin."],
    werkzeug: ["Eigene Werkzeuge", "Kleine Programme, die ich für dich gebaut habe. Beschreib mir im Chat, was du brauchst."],
    knoepfe: ["Eigene Knöpfe", "Speichere Aufträge, die du oft brauchst, als Knopf."],
    gedanken: ["Gedanken", "Deine eigenen Einfälle und Notizen. Sie bleiben genau so, wie du sie geschrieben hast."],
    rat: ["Mehrere KIs vergleichen", "Ich stelle deine Frage mehreren KIs und zeige dir, wo sie sich einig sind. Das dauert etwas länger."],
    kompass: ["Kompass", "Hier steht, was ich für dich gefunden und mir als hilfreich gemerkt habe."]
  };
  /* Ein Symbol für jede Sache, überall dasselbe: im Menü, in der Liste, auf der Karte. Die Namen stehen bei ZEICHEN in oberflaeche.js. */
  var BILD = { "Text schreiben": "stift", "Ganze Arbeit schreiben": "buch", "Gliederung bauen": "liste", "Umformulieren": "wechsel", "Kürzen": "schere", "Übersetzen": "welt",
    "Korrigieren": "haken", "Tipps geben": "funke", "Text prüfen": "pruef", "Plagiat prüfen": "lupe", "Vorab-Gutachten": "hut", "Sauber schreiben": "schild",
    "Deep Research": "tiefe", "Quellen suchen und zitieren": "zitieren", "Bei der Hochschule nachsehen": "bau",
    "Stoff hochladen": "hochladen", "Lernkarten machen": "karten", "Mich abfragen": "fragen", "Zusammenfassen": "kurz", "Grundwissen": "wissen",
    "Plan bis zur Abgabe": "kalender", "Blatt vom Prof hochladen": "blatt", "Gedächtnis": "merk", "Schreibtisch": "ablage", "Gedanken": "gedanken", "Kompass": "kompass", "Mehrere KIs vergleichen": "rat", "Eigene Knöpfe": "knopf", "Eigenes Werkzeug bauen": "kasten", "Update und Rückmeldung": "neu", "Daten sichern": "mitnehmen" };
  var ALLG = ["Diese Seite", "Tipp an, was du brauchst. Kaputt machen kannst du nichts.", "Der Pfeil oben bringt dich zurück."];
  return { TOOLS: TOOLS, SEITEN: SEITEN, BILD: BILD, bild: function (name) { return BILD[name] || "funke"; }, zu: function (s) { return Object.prototype.hasOwnProperty.call(SEITEN, s) ? SEITEN[s] : ALLG; } };
})();
if (typeof module !== "undefined") { module.exports = HWHILFE; }
