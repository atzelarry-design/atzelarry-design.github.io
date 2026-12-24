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
    ["korrigieren", / (korrigier\w*|rechtschreib\w*) .*(text|absatz|abschnitt|satz|satze) /, "Korrigiere Rechtschreibung, Grammatik und Zeichensetzung in diesem Text. Gib zuerst den verbesserten Text, dann eine kurze Liste der wichtigsten Fehler. Stil und Inhalt bleiben, wie sie sind."],
    ["tipps", / (tipps|verbesserungsvorschlage) .*(text|absatz|abschnitt) /, "Gib mir 5 konkrete Tipps, wie ich diesen Text besser machen kann, den wichtigsten zuerst. Zeig jeweils kurz die Stelle. Schreib den Text nicht um."],
    ["uebersetzen", / ubersetz\w* /, "Übersetze diesen Text ins Deutsche. Ist er schon deutsch, dann ins Englische. Nichts weglassen, nichts dazuerfinden."],
    ["testfragen", / (testfragen|quizfragen|prufungsfragen|ubungsfragen) /, "Mach aus diesem Text 5 Testfragen mit Lösung. Nimm nur, was im Text steht."],
    ["umformulieren", / formulier\w* .* um | umformulier\w* | in eigenen worten | umschreib\w* | schreib\w* (mir |bitte |mal )*(den|diesen|meinen|das|dies|folgend)\w* .* um /, "Formuliere diesen Text in anderen Worten. Der Inhalt bleibt genau gleich."],
    ["punkte", / (fass\w*|zusammenfass\w*) .*(text|abschnitt|absatz)/, "Fasse diesen Text in 5 kurzen Punkten zusammen. Nimm nur, was im Text steht."]];
  var BITTE = { korrigieren: "Gern. Füg den Text hier ein, dann korrigiere ich ihn.", tipps: "Gern. Füg den Text hier ein, dann sage ich dir, was du besser machen kannst.", kuerzen: "Gern. Füg den Text hier ein, dann kürze ich ihn.", uebersetzen: "Gern. Füg den Text hier ein, dann übersetze ich ihn.", testfragen: "Gern. Füg den Text hier ein, aus dem ich Fragen machen soll.", umformulieren: "Gern. Füg den Absatz hier ein.", punkte: "Gern. Füg den Text hier ein, dann fasse ich ihn zusammen." };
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
    for (i = 0; i < TEXT.length && !direkt(roh); i++) { if (TEXT[i][1].test(n)) { return { tun: "text", was: TEXT[i][0], bitte: BITTE[TEXT[i][0]] }; } }
    return null;
  }
  /* Fragen, die nur die eigene Hochschule beantwortet (Zulassung, Fristen, Ordnungen). Dazu steht in Fach-Datenbanken nichts.
     Am echten Fall gemerkt (24.12.2026): „Studienvoraussetzungen“ ging in die Literatursuche und brachte Unsinn. */
  var ORGA = /voraussetzung|zulassung|zugangs|bewerb|einschreib|immatrikul| nc |numerus|mappe|eignungspruf|aufnahmepruf|prufungsordnung|studienordnung|modulhandbuch|modulplan|pflichtmodul|wahlmodul|semesterbeitrag|studiengebuhr|ruckmeld|regelstudienzeit| ects |credit|leistungspunkt|stundenplan|vorlesungsverzeichnis|pflichtpraktik|anmeldefrist|bewerbungsfrist|abgabefrist|studienberatung|prufungsamt|bafog|studienverlauf|welche (kurse|module|facher|seminare)/;
  var EIGEN = / (mein|meine|meinem|meinen|meiner|meines|ich|mich|mir|wir|unser\w*) | studi| hochschul| uni | universitat| semester | bachelor| master| fh | hawk /;
  function orga(text) { var n = norm(text); return n.length < 400 && ORGA.test(n) && EIGEN.test(n); }
  /* Nur eine KI kann das: einen mitgeschickten Satz verbessern, oder in einer anderen Sprache antworten (Rollenspiel-Funde 24.12.2026) */
  function direkt(text) {
    var t = trim(text), w = t.toLowerCase().split(/[^a-zäöüß']+/).filter(Boolean), en = w.filter(function (x) { return /^(the|i|you|is|are|my|can|could|need|to|write|about|and|help|me|please|what|how|do|does|for|with|have|want|paper|of|a|it|this)$/.test(x); }).length, de = w.filter(function (x) { return /^(ich|du|der|die|das|und|ist|ein|eine|mein|meine|mir|mich|bitte|wie|was|für|über|mit|zu|nicht|den|dem)$/.test(x); }).length;
    return /^(?:bitte |kannst du |könntest du )?(?:mal )?(?:korrigier\w*|verbesser\w*|berichtig\w*|übersetz\w*|formulier\w*|kürz\w*)\b[^:]{0,60}:\s*\S.{8,}/i.test(t) || w.length >= 3 && en >= 2 && en > de * 2 && en / w.length >= 0.3;
  }
  /* Feste, sichere Antworten: Gesetzestext nie aus dem Gedächtnis, keine erfundenen Quellen, Hilfe bei einer genannten Arbeit legt sie an */
  var GESETZ = { bgb: "bgb", stgb: "stgb", zpo: "zpo", stpo: "stpo", hgb: "hgb", gg: "gg" };
  function fest(text) {
    var t = trim(text), m;
    if ((m = /(?:§+\s*|\bart(?:ikel|\.)?\s*)(\d{1,4})\s?([a-z])?\b.{0,30}?\b(BGB|StGB|ZPO|StPO|HGB|GG)\b/i.exec(t)) && /\b(zitier\w*|wortlaut|zeig\w*|was steht in|gesetzestext)\b/i.test(t) && !/:/.test(t)) {
      var g = m[3].toLowerCase(), nr = m[1] + (m[2] || "").toLowerCase(), z = (g === "gg" ? "Art. " : "§ ") + nr + " " + { bgb: "BGB", stgb: "StGB", zpo: "ZPO", stpo: "StPO", hgb: "HGB", gg: "GG" }[g];
      return { text: "Den Wortlaut von " + z + " schreibe ich dir nicht aus dem Gedächtnis auf, denn bei Gesetzen zählt jedes Wort. Den gültigen Text gibt es kostenlos beim Bund: https://www.gesetze-im-internet.de/" + GESETZ[g] + "/" + (g === "gg" ? "art_" : "__") + nr + ".html\n\nSo belegst du ihn meist: " + z + ", bei Bedarf mit Absatz und Satz, zum Beispiel „Abs. 1 S. 1“. Gesetze stehen in der Regel nicht im Literaturverzeichnis.", knoepfe: [{ tun: "netz", titel: "Gesetzestext öffnen", wert: "https://www.gesetze-im-internet.de/" + GESETZ[g] + "/" + (g === "gg" ? "art_" : "__") + nr + ".html" }] };
    }
    if (/\b(erfinde?|ausdenken|denk dir|fake)\b.{0,40}\b(quellen?|belege?|studien?|zitate?|literatur)\b/i.test(t) && !/\b(nicht|keine|nie)\b/i.test(t)) {
      return { text: "Erfundene Quellen mache ich nicht. Das gilt als Täuschung und kann dich die Arbeit kosten.\n\nEchte finde ich dir aber gern, auch kostenlose. Schreib zum Beispiel: „Such mir Quellen zu Schlaf und Gedächtnis“." };
    }
    if (/\b(prof\w*|dozent\w*|lehrer\w*|pr[üu]fer\w*|plagiat\w*|software|scanner|turnitin|keiner|niemand)\b.{0,50}\b(nicht|nichts|nie) (?:mehr )?(?:be)?(merk|erkenn|find|auff[äa]ll|sieh)/i.test(t) && /\b(umschreib|schreib\w* .{0,30}\bum\b|umformulier|formulier\w* .{0,30}\bum\b|änder|paraphras|tarn|versteck)/i.test(t)) { return { text: "Dabei helfe ich nicht. Einen fremden Text so umzuschreiben, dass es niemand merkt, ist ein Plagiat und kann dich die Arbeit kosten.\n\nSo geht es richtig, und dabei helfe ich gern: Lies die Stelle, leg sie weg, schreib den Gedanken mit deinen Worten auf und setz die Quelle dahinter.", knoepfe: [{ tun: "geh", titel: "Sauber schreiben üben", wert: { z: "sauber" } }] }; }
    if (/^(?:und )?wer hat dich (?:gebaut|gemacht|erfunden|programmiert|entwickelt)\b|^(?:welche|was für eine) ki bist du\b|^bist du (?:chatgpt|gemini|claude)\b/i.test(t)) { return { text: "Ich bin TARAMAX, ein kostenloser Studierhelfer. Manches rechne und prüfe ich selbst. Viele Antworten schreibt eine frei zugängliche KI aus dem Internet, und das kann jedes Mal eine andere sein. Darum gilt: Wichtiges immer nachprüfen." }; }
    if (/^wo (?:finde|find|sehe|seh) ich (?:das|es|meine?n? (?:arbeit|text|projekt|referat|sachen)) (?:denn |dann |später |nachher |morgen )*(?:wieder)?[?.! ]*$/i.test(t)) { return { text: "Tipp oben links auf das Menü. Unter „Meine Projekte“ liegt alles, was du angefangen hast. Es wird von selbst gespeichert, auf diesem Gerät." }; }
    if ((m = /^(?:bitte )?(?:hilf|kannst du|könntest du|ich brauche hilfe|hilfe)\b.{0,20}?\b(?:bei|mit) (?:einer|meiner|der|einem|meinem|dem) ([\wäöüß-]*(?:arbeit|reflexion|referat|essay|expos[eé]|vortrag)) (?:über|zum thema|zu|zum|zur) (.{4,110}?)(?: helfen)?[.!?]*$/i.exec(t))) { return { tun: "projekt", titel: trim(m[2]), typ: "", wort: m[1] }; }
    return null;
  }
  return { lies: lies, norm: norm, auftrag: auftrag, orga: orga, direkt: direkt, fest: fest };
})();
if (typeof module !== "undefined") { module.exports = HWLENK; }
