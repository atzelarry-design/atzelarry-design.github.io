/* Lenken: einfache Sätze im Chat steuern TARAMAX, auch ganz ohne KI.
   lies(text, lage) sagt nur, WAS gemeint ist. Getan wird es in der Oberfläche. Im Zweifel: null, dann antwortet der normale Chat. */
var HWLENK = (function () {
  "use strict";
  function trim(s) { return String(s === undefined || s === null ? "" : s).replace(/^\s+|\s+$/g, ""); }
  function norm(t) { return " " + trim(t).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/é/g, "e").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ") + " "; }
  var ARBEIT = "(arbeit|arbeiten|projekt|projekte|referat|referate|hausarbeit|hausarbeiten|text|texte|aufsatz|sachen)";
  /* Aufgaben, für die TARAMAX erst einen Text braucht */
  var TEXT = [
    /* „kürze den Text“ und „mach den Absatz kürzer“ ja, „schreib mir einen kurzen Text“ nein (23.12.2026 am echten Satz gemerkt) */
    ["kuerzen", /^ (bitte |kannst du |konntest du )?(mir )?(kurze?|kurzt) (mir |bitte |mal )*(den|diesen|meinen|das|dies|folgend|einen)\w* .*(text|absatz|abschnitt)| (text|absatz|abschnitt) (bitte |mal |etwas |deutlich |viel )*(kurzer|kurzen)( machen)? +$| (text|absatz|abschnitt) .* zu lang /, "Kürze diesen Text deutlich. Der Inhalt bleibt gleich, nichts wird dazuerfunden."],
    ["uebersetzen", / ubersetz\w* /, "Übersetze diesen Text ins Deutsche. Ist er schon deutsch, dann ins Englische. Nichts weglassen, nichts dazuerfinden."],
    ["testfragen", / (testfragen|quizfragen|prufungsfragen|ubungsfragen) /, "Mach aus diesem Text 5 Testfragen mit Lösung. Nimm nur, was im Text steht."],
    ["umformulieren", / formulier\w* .* um | umformulier\w* | in eigenen worten | umschreib\w* | schreib\w* (mir |bitte |mal )*(den|diesen|meinen|das|dies|folgend)\w* .* um /, "Formuliere diesen Text in anderen Worten. Der Inhalt bleibt genau gleich."],
    ["punkte", / (fass\w*|zusammenfass\w*) .*(text|abschnitt|absatz)/, "Fasse diesen Text in 5 kurzen Punkten zusammen. Nimm nur, was im Text steht."]];
  var BITTE = { kuerzen: "Gern. Füg den Text hier ein, dann kürze ich ihn.", uebersetzen: "Gern. Füg den Text hier ein, dann übersetze ich ihn.", testfragen: "Gern. Füg den Text hier ein, aus dem ich Fragen machen soll.", umformulieren: "Gern. Füg den Absatz hier ein.", punkte: "Gern. Füg den Text hier ein, dann fasse ich ihn zusammen." };
  function auftrag(was, text) { for (var i = 0; i < TEXT.length; i++) { if (TEXT[i][0] === was) { return TEXT[i][2] + "\n\n" + text; } } return text; }

  function lies(text, lage) {
    var roh = trim(text), n = norm(roh), m, i; lage = lage || {};
    if (!roh || roh.length > 260 || roh.split("\n").length > 3) { return null; }          // lange Nachrichten sind Inhalt, kein Befehl
    if ((m = roh.match(/versteh\w*\s+(?:(?:das|dieses)\s+(?:wort|fremdwort)|den\s+begriff)?\s*[„"'‚]?([A-Za-zÄÖÜäöüßé][A-Za-zÄÖÜäöüßé\-]{2,})[“"'‘]?\s+nicht/i)) && !/^(das|es|dich|sie|ihn|gar|einfach|wirklich|auch|noch|so)$/i.test(m[1])) { return { tun: "frage", text: "Was ist " + m[1] + "? Erklär es mir ganz einfach.", wort: m[1] }; }
    if (/ erklar\w* .*(einfacher|leichter|fur ein kind|fur kinder|fur dumme|wie fur)| (einfacher|leichter) erklar\w* | versteh\w* (ich|das) nicht /.test(n) && n.split(" ").length <= 14) { return { tun: "einfacher" }; }
    if (/^ (neues gesprach|neu anfangen|chat leeren|gesprach leeren|von vorn|von vorne) $/.test(n)) { return { tun: "neu" }; }
    if ((m = roh.match(/^(?:ich hei(?:ß|ss)e|mein name ist|nenn(?:e)? mich)\s+([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß\-]{1,24})[.!]?$/i))) { return { tun: "name", name: m[1].charAt(0).toUpperCase() + m[1].slice(1) }; }
    if (/^ ich (mochte|will) (einen text|etwas|was) schreiben $/.test(n)) { return { tun: "schreiben" }; }
    if (/^ ich (mochte|will) (etwas|was) lernen $/.test(n)) { return { tun: "abfragen" }; }
    if (/^(ich\s+)?studier(e|t)?\s+(?!nicht|gar|überhaupt|ja nicht)\S.{1,90}$/i.test(roh) && !/\?/.test(roh)) { return { tun: "studium" }; }
    if (/ (noch|ja|doch|erst) (in|auf) der schule | bin (ein |eine )?schuler(in)? | studiere (gar |uberhaupt |ja )?nicht | gehe? (noch )?zur schule /.test(n)) { return { tun: "schule" }; }
    if (/ (mach\w*|mache|machen) .*weiter .*(aufgehort|war|stehen)| weitermachen | wo (ich|wir) .*aufgehort | da weiter wo /.test(n)) { return { tun: "weiter" }; }
    if (new RegExp(" (word|docx|herunterladen|runterladen|download\\w*|exportier\\w*|als datei) ").test(n) && new RegExp(" " + ARBEIT + " ").test(n) && !/ wie | warum | kann man /.test(n)) { return { tun: "word" }; }
    if ((m = n.match(/ (\d{1,4}) (seiten|seite|worter|worte) .*?(\d{1,3}) (tagen|tage|tag|wochen|woche) /))) { var tg = +m[3] * (/woche/.test(m[4]) ? 7 : 1), wo = +m[1] * (/seite/.test(m[2]) ? 300 : 1); if (tg > 0 && wo > 0) { return { tun: "umfang", woerter: wo, tage: tg, seiten: /seite/.test(m[2]) ? +m[1] : 0 }; } }
    if (/ wie ?viele worter | wortzahl | wie lang ist mein\w* (text|arbeit|referat) | wie viel habe ich (schon )?geschrieben /.test(n)) { return { tun: "woerter" }; }
    if (/ (seitenzahl\w*|seitenangabe\w*) /.test(n) && / (fehl\w*|vergessen|ohne|noch) /.test(n)) { return { tun: "seiten" }; }
    if (/ (losch\w*|losche|entfern\w*|wirf|schmeiss\w*) /.test(n) && new RegExp(" " + ARBEIT + " ").test(n)) { return { tun: "loeschen" }; }
    if (/ (handy|telefon|gerat|laptop|computer|tablet|pc) .*(gewechselt|wechsel\w*|neu\w*|kaputt|verloren|geklaut)| (neues|anderes) (handy|telefon|gerat|laptop) | (rette\w*|retten) | (daten|sachen|alles) (zuruck|wieder) ?(holen|haben|bekommen)| (sicher\w*|backup) .*(daten|sachen|arbeit)| (daten|sachen) .*sicher\w* /.test(n)) { return { tun: "sichern" }; }
    if (/ (ki|antwort\w*|du|das) .*(so )?(langsam|lahm)| warum dauert | dauert (das )?(so )?lang/.test(n)) { return { tun: "langsam" }; }
    if (/ (regel\w*|vorgab\w*|leitfaden|richtlinie\w*) .*(hochschule|uni|universitat|institut|fach|lehrstuhl|schule) /.test(n)) { return { tun: "regeln" }; }
    if (/ (neue|eigene|eine) .*karteikarte .*(selbst|schreib\w*|anleg\w*|erstell\w*|mach\w*)| karteikarte (selbst |selber )?(schreib\w*|anleg\w*|erstell\w*) /.test(n)) { return { tun: "karte" }; }
    if (/ frag\w* mich ab | abfragen | (mach|starte) (ein )?quiz /.test(n) || (/ lern\w* /.test(n) && / (prufung|klausur|test|klassenarbeit|examen) /.test(n) && n.split(" ").length <= 16)) { return { tun: "abfragen" }; }
    if ((m = roh.match(/(?:forschungsfrage|leitfrage|fragestellung)\s+(?:zu|zum|zur|über|ueber|für|fuer)\s+(?:dem thema\s+|das thema\s+)?(.{3,120}?)[.?!]*$/i))) { return { tun: "arbeitFrage", thema: trim(m[1]) }; }
    if ((m = roh.match(/(?:gutes |passendes |spannendes |ein )?thema\s+(?:für|fuer|in|zu|zum|im fach)\s+(?:das fach\s+|mein\w* \S+ (?:in|über)\s+)?([A-Za-zÄÖÜäöüß][^.?!]{2,60})[.?!]*$/i)) && / (find\w*|such\w*|brauch\w*|hast du|gib\w*|schlag\w*|welches) /.test(n)) { return { tun: "thema", fach: trim(m[1]) }; }
    if (new RegExp(" (wo (ist|sind|finde ich|liegt|liegen)|zeig\\w*( mir)?|welche) .*" + ARBEIT + " ").test(n) && !/ (beispiel|quelle|quellen|bucher|studien) /.test(n)) { return { tun: "arbeiten" }; }
    for (i = 0; i < TEXT.length; i++) { if (TEXT[i][1].test(n)) { return { tun: "text", was: TEXT[i][0], bitte: BITTE[TEXT[i][0]] }; } }
    return null;
  }
  /* Fragen, die nur die eigene Hochschule beantwortet (Zulassung, Fristen, Ordnungen). Dazu steht in Fach-Datenbanken nichts.
     Am echten Fall gemerkt (24.12.2026): „Studienvoraussetzungen“ ging in die Literatursuche und brachte Unsinn. */
  var ORGA = /voraussetzung|zulassung|zugangs|bewerb|einschreib|immatrikul| nc |numerus|mappe|eignungspruf|aufnahmepruf|prufungsordnung|studienordnung|modulhandbuch|modulplan|pflichtmodul|wahlmodul|semesterbeitrag|studiengebuhr|ruckmeld|regelstudienzeit| ects |credit|leistungspunkt|stundenplan|vorlesungsverzeichnis|pflichtpraktik|anmeldefrist|bewerbungsfrist|abgabefrist|studienberatung|prufungsamt|bafog|studienverlauf|welche (kurse|module|facher|seminare)/;
  var EIGEN = / (mein|meine|meinem|meinen|meiner|meines|ich|mich|mir|wir|unser\w*) | studi| hochschul| uni | universitat| semester | bachelor| master| fh | hawk /;
  function orga(text) { var n = norm(text); return n.length < 400 && ORGA.test(n) && EIGEN.test(n); }
  return { lies: lies, norm: norm, auftrag: auftrag, orga: orga };
})();
if (typeof module !== "undefined") { module.exports = HWLENK; }
