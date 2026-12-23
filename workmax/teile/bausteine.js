
/* WORK-MAX – Bausteine und Vorschlaege. Die Oberflaeche beginnt leer und waechst nur durch Ja-Antworten.
   Reine Logik (kein Netz, keine Oberflaeche): welche Bausteine es gibt, wann das Programm welchen vorschlaegt, was eingebaut ist.
   Gemerkt wird alles in der Zentrale: z.funktionen (Entscheidungen) und z.signale (was die Person erkennbar braucht). */
var HWV = (function () {
  "use strict";
  var D = { HW: typeof HW !== "undefined" ? HW : null };
  function nutze(d) { for (var k in d) { D[k] = d[k]; } }

  /* Jeder Baustein ist eine vorhandene Faehigkeit des Programms. Sichtbar wird er erst, wenn die Person Ja sagt. */
  var BAUSTEINE = [
    { id: "lernraum", kurz: "Aus Skripten werden Karteikarten, dazu Probeprüfung und Fragen mit Fundstelle", name: "Lernen", bild: "karten", ziel: "lernen",
      frage: "Musst du für eine Prüfung lernen? Lade dein Skript hoch, dann mache ich Karteikarten daraus und frage dich ab." },
    { id: "schreibtisch", kurz: "Schreiben und als Word-Datei oder Folien mitnehmen", name: "Schreibtisch", bild: "stift", ziel: "schreibtisch",
      frage: "Soll ich einen Schreibtisch einbauen? Dort schreibst du deine Arbeit und bekommst sie als Word-Datei mit Titelblatt oder als Folien." },
    { id: "projekte", kurz: "Arbeiten anlegen und Frage für Frage durchgehen", name: "Projekte", bild: "projekte", ziel: "projekte",
      frage: "Arbeitest du an einer Hausarbeit, Abschlussarbeit oder einem anderen Text? Dann lege ich ein Projekt an und führe dich Frage für Frage hindurch." },
    { id: "brainstorm", kurz: "Ideen sammeln, bevor du dich festlegst", name: "Brainstorming", bild: "funke", ziel: "brainstorm",
      frage: "Möchtest du, dass ich in deinem Projekt „{projekt}“ einen Brainstorming-Chat einrichte? Dort sammeln wir deine Ideen, bevor du dich festlegst.",
      ohne: "Möchtest du einen Brainstorming-Chat? Dort sammeln wir deine Ideen, bevor du dich festlegst." },
    { id: "zeitplan", kurz: "Die Zeit bis zur Abgabe in Etappen", name: "Zeitplan", bild: "zeit", ziel: "werkzeuge", reiter: "zeitplan",
      frage: "Dein Projekt „{projekt}“ hat eine Frist. Soll ich einen Zeitplan-Rechner einbauen, der dir die Zeit bis zur Abgabe in Etappen teilt?",
      ohne: "Soll ich einen Zeitplan-Rechner einbauen? Er teilt dir die Zeit bis zu einer Abgabe in Etappen." },
    { id: "quellen", kurz: "Quellen prüfen und richtig angeben", name: "Quellen", bild: "quellen", ziel: "quellen",
      frage: "Soll ich einen Quellen-Prüfer in deinen WORK-MAX einbauen? Er prüft, ob es eine Quelle wirklich gibt, und setzt sie in deine Zitierweise." },
    { id: "gliederung", kurz: "Kapitel mit Wortzahlen vorschlagen", name: "Gliederung", bild: "liste", ziel: "werkzeuge", reiter: "gliederung",
      frage: "Soll ich einen Gliederungs-Helfer einbauen? Er schlägt dir Kapitel mit Wortzahlen vor." },
    { id: "pruefer", kurz: "Texte jederzeit unabhängig prüfen", name: "Zwischenprüfer", bild: "schild", ziel: "pruefer",
      frage: "Soll ich einen Zwischenprüfer fest in deinen WORK-MAX einbauen? Er prüft deine Texte jederzeit unabhängig – nach festen Regeln und nach den Vorgaben in deinem Profil." },
    { id: "wissen", kurz: "Begriffe und Regeln des Studiums", name: "Grundwissen", bild: "wissen", ziel: "wissen",
      frage: "Soll ich ein Grundwissen einbauen? Dort stehen die Begriffe und Regeln des Studiums, kurz erklärt – auch ohne Internet." },
    { id: "gedanken", kurz: "Was du mir über deine Arbeit gesagt hast", name: "Gedanken", bild: "gedanken", ziel: "gedanken",
      frage: "Soll ich ein Gedankenarchiv einbauen? Dort findest du alles wieder, was du mir über dich und deine Arbeit gesagt hast." },
    { id: "ki", kurz: "Eine KI für freie Antworten verbinden", name: "KI-Verbindungen", bild: "ki", ziel: "ki",
      frage: "Soll ich WORK-MAX mit einer KI verbinden? Dann bekommst du auch freie Antworten und ganze Textentwürfe. Bis dahin antworte ich aus eingebautem Wissen." },
    { id: "rat", kurz: "Mehrere KIs befragen und vergleichen", name: "Großer Rat", bild: "rat", ziel: "rat",
      frage: "Soll ich den Großen Rat einbauen? Damit befragst du ChatGPT, Claude und andere über ihre kostenlosen Apps, und ich vergleiche die Antworten." },
    { id: "mitnehmen", kurz: "Sichern und auf ein anderes Gerät mitnehmen", name: "Mitnehmen", bild: "mitnehmen", ziel: "mitnehmen",
      frage: "Soll ich eine Sicherung einbauen? Damit nimmst du deinen WORK-MAX auf ein anderes Gerät mit." }
  ];
  /* Welche Seite gehoert zu welchem Baustein (wer eine Seite oeffnet, hat sich damit fuer den Baustein entschieden). */
  var SEITE_ZU = { lernen: "lernraum", schreibtisch: "schreibtisch", projekte: "projekte", neu: "projekte", projekt: "projekte", quellen: "quellen", wissen: "wissen", gedanken: "gedanken", ki: "ki", rat: "rat", mitnehmen: "mitnehmen", pruefer: "pruefer" };
  /* Was eine Frage ueber die Absicht verraet (Art der Antwort des eingebauten Kerns) -> Baustein. */
  var SIGNAL_ZU = { quelle: "quellen", recherche: "quellen", zeitplan: "zeitplan", frist: "zeitplan", gliederung: "gliederung", textpruefung: "pruefer" };

  /* Was die Person schreibt, verraet manchmal direkt, was sie braucht – auch wenn der eingebaute Kern die Frage anders einordnet. */
  var ABSICHT = [
    ["lernraum", /\b(karteikart\w*|lernkart\w*|abfragen|frag mich ab|auswendig|klausur\w*|prufung lernen|fur (die|eine|meine) prufung|skript\w* (lernen|hochladen|zusammenfassen)|pdf\w* (lernen|hochladen|lesen))\b/],
    ["schreibtisch", /\b(word datei|worddatei|docx|powerpoint|pptx|folien (machen|erstellen|bauen)|prasentation (machen|erstellen|bauen)|titelblatt)\b/],
    ["brainstorm", /\b(brainstorm\w*|ideen (sammeln|finden|sortieren|entwickeln|ordnen)|ideensammlung|mindmap|mind map|themenfindung)\b/],
    ["pruefer", /\b(korrekturlesen|korrektur lesen|gegenlesen|feedback (zu|fur|auf) mein\w* (text|kapitel|absatz|einleitung|entwurf)|(text|kapitel|absatz|einleitung|entwurf) (prufen|uberprufen|korrigieren|checken|gegenlesen))\b/],
    ["mitnehmen", /\b(sicherung|sicherungskopie|backup|anderes gerat|anderem gerat|neues handy|neuen handy|daten mitnehmen)\b/],
    ["gedanken", /\b(notiz|notizen|notiere|notieren|merk dir|gedankenarchiv)\b/],
    ["rat", /\b(chatgpt|chat gpt|gemini|grok|copilot|mehrere kis|kis vergleichen|zweite meinung)\b/],
    ["ki", /\b(ki verbinden|ki einschalten|ki dazuholen|ki nutzen|sprachmodell)\b/]
  ];
  function norm(s) {
    return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ");
  }
  function absicht(text) { var n = norm(text); for (var i = 0; i < ABSICHT.length; i++) { if (ABSICHT[i][1].test(n)) { return ABSICHT[i][0]; } } return ""; }

  function finde(id) { for (var i = 0; i < BAUSTEINE.length; i++) { if (BAUSTEINE[i].id === id) { return BAUSTEINE[i]; } } return null; }
  /* Sorgt dafuer, dass eine Zentrale die Felder hat. Eine Zentrale aus einer frueheren Fassung (ohne Feld) behaelt alles, was sie hatte. */
  function bereit(z) {
    if (!z) { return z; }
    if (!z.funktionen) { z.funktionen = {}; for (var i = 0; i < BAUSTEINE.length; i++) { z.funktionen[BAUSTEINE[i].id] = "an"; } }
    if (!z.signale) { z.signale = {}; }
    return z;
  }
  function ist(z, id) { return (z && z.funktionen && z.funktionen[id]) || ""; }
  function entscheide(z, id, ja) { bereit(z).funktionen[id] = ja ? "an" : "nein"; return z; }
  function alleAn(z) { bereit(z); for (var i = 0; i < BAUSTEINE.length; i++) { z.funktionen[BAUSTEINE[i].id] = "an"; } return z; }
  function an(z) { return BAUSTEINE.filter(function (b) { return ist(z, b.id) === "an"; }); }
  function merke(z, art, text) {
    if (!z) { return; }
    bereit(z);
    if (art) { z.signale[art] = (z.signale[art] || 0) + 1; }
    var a = absicht(text); if (a) { z.signale["absicht:" + a] = (z.signale["absicht:" + a] || 0) + 1; }
  }
  function laufend(z) { for (var i = 0; i < z.projekte.length; i++) { if (z.projekte[i].status !== "fertig") { return z.projekte[i]; } } return null; }
  function frageText(b, pr, mitFrist) {
    if (b.ohne && (!pr || (b.id === "zeitplan" && !mitFrist))) { return b.ohne; }
    return b.frage.replace("{projekt}", pr ? pr.titel : "");
  }
  function erledigt(pr) { var n = 0; for (var k in pr.bausteine) { if (pr.bausteine[k] === "erledigt") { n++; } } return n; }
  function offiziell(z) { var P = D.HW && D.HW.PROFILE[z.profil.profil_id]; return !!(P && P.offiziell); }

  /* Der Stapel: was das Programm die Person als Naechstes fragt. Zuerst, was sie gerade erkennbar braucht, dann was zum Stand passt,
     dann eine Grundfrage, dann die Fragen zum laufenden Projekt. lage: { kiDa, projekt (laufendes Projekt oder null) } */
  function karten(z, lage) {
    bereit(z); lage = lage || {};
    var f = z.funktionen, s = z.signale, pr = lage.projekt || laufend(z), out = [], da = {};
    function vor(id) { var b = finde(id); if (!f[id] && !da[id]) { da[id] = true; out.push({ art: "baustein", id: id, name: b.name, frage: frageText(b, pr, pr && pr.frist) }); } }
    // 0 Kann hier nichts gespeichert werden, ist die Sicherung das Erste
    if (lage.ohneSpeicher) { vor("mitnehmen"); }
    // 1 Signale aus den eigenen Fragen der Person
    if (s.projekt && !z.projekte.length) { vor("projekte"); }
    for (var art in SIGNAL_ZU) { if (s[art]) { vor(SIGNAL_ZU[art]); } }
    for (var i = 0; i < ABSICHT.length; i++) { if (s["absicht:" + ABSICHT[i][0]]) { vor(ABSICHT[i][0]); } }
    if ((s.fragestellung || s.fragestellung_pruefen) && pr) { vor("brainstorm"); }
    if (s.unbekannt && !lage.kiDa) { vor("ki"); }
    if (s.unbekannt && f.ki) { vor("rat"); }
    if ((s.wissen || 0) >= 2) { vor("wissen"); }
    // 2 Was zum Stand passt – erst nach und nach
    if (z.profil.erfahrung === "neu") { vor("wissen"); }
    if (pr) {
      var n = erledigt(pr);
      if (["fragestellung", "thema", "motivation", "kernaussage", "wirkung"].filter(function (b) { return pr.bausteine[b] === "offen"; }).length) { vor("brainstorm"); }
      if (pr.frist) { vor("zeitplan"); }
      if (n >= 1) { vor("quellen"); }
      if (n >= 2) { vor("gliederung"); }
      if (n >= 3) { vor("pruefer"); }
      if (n >= 3) { vor("mitnehmen"); }
    }
    if (z.gedanken.length >= 2) { vor("gedanken"); }
    if (z.gedanken.length >= 4) { vor("mitnehmen"); }
    // 3 Grundfrage zur Zitierweise – erst wenn Quellen eine Rolle spielen und kein offizielles Profil der Hochschule greift
    if (f.quellen === "an" && !f["frage:zitierweise"] && !offiziell(z)) {
      out.push({ art: "grund", id: "zitierweise", frage: "Schreibt man in deinem Fach unten auf die Seite, woher etwas stammt (Fußnoten)?", hinweis: "Weißt du es nicht? Dann tipp auf Nein. Das lässt sich jederzeit ändern." });
    }
    // 3b Eine Angabe, die das Programm zum Planen braucht: die Frist des laufenden Projekts
    if (pr && f.projekte === "an" && !pr.frist && !f["frage:frist:" + pr.nr]) {
      out.push({ art: "angabe", id: "frist", projekt: pr.nr, titel: pr.titel, eingabe: "date", frage: "Bis wann musst du „" + pr.titel + "“ abgeben?", hinweis: "Mit dem Datum kann ich dir die Zeit bis zur Abgabe einteilen." });
    }
    // 4 Fragen zum laufenden Projekt (nur die Person kann sie beantworten)
    if (pr && f.projekte === "an" && D.HW) {
      D.HW.luecken(z, pr, 3).fragen.forEach(function (q) { out.push({ art: "luecke", id: q.baustein, projekt: pr.nr, titel: pr.titel, name: q.name, frage: q.frage, hinweis: q.nur_wenn ? "Nur beantworten, wenn " + q.nur_wenn + "." : "" }); });
    }
    return out;
  }
  /* Direkt nach einer Frage der Person: Hat sie damit gezeigt, dass ihr ein Baustein fehlt? */
  function nachSignal(z, art, lage, text) {
    bereit(z); lage = lage || {};
    var f = z.funktionen, pr = lage.projekt || laufend(z), id = SIGNAL_ZU[art] || "";
    if (art === "fragestellung" || art === "fragestellung_pruefen") { id = pr ? "brainstorm" : ""; }
    if (art === "unbekannt") { id = !lage.kiDa && !f.ki ? "ki" : (!f.rat ? "rat" : ""); }
    if (art === "projekt") { id = z.projekte.length ? "" : "projekte"; }
    if (art === "wissen") { id = (z.signale.wissen || 0) >= 2 ? "wissen" : ""; }
    if (!id || f[id]) { id = absicht(text); }
    if (!id || f[id]) { return null; }
    var b = finde(id);
    return { art: "baustein", id: id, name: b.name, frage: frageText(b, pr, pr && pr.frist) };
  }
  /* Antwort auf eine Angabe-Karte. Leerer Wert heisst: gibt es nicht – dann fragt das Programm nicht wieder. */
  function angabe(z, karte, wert) {
    bereit(z);
    if (karte.id === "frist") {
      var pr = D.HW ? D.HW.projekt(z, karte.projekt) : null;
      if (wert && pr) { pr.frist = wert; } else { z.funktionen["frage:frist:" + karte.projekt] = "nein"; }
    }
    return z;
  }
  /* Antwort auf die Grundfrage zur Zitierweise. */
  function zitierweise(z, fussnoten) {
    bereit(z).funktionen["frage:zitierweise"] = fussnoten ? "ja" : "nein";
    z.profil.profil_id = fussnoten ? "fussnote-de" : "apa7-de";
    z.profil.profil_status = "von dir gewählt (" + (fussnoten ? "Fußnoten" : "Belege in Klammern") + ") – der Leitfaden deines Fachs geht vor";
    return z;
  }
  return { BAUSTEINE: BAUSTEINE, SEITE_ZU: SEITE_ZU, finde: finde, bereit: bereit, ist: ist, entscheide: entscheide, alleAn: alleAn, an: an, merke: merke, karten: karten, nachSignal: nachSignal,
    zitierweise: zitierweise, angabe: angabe, absicht: absicht, nutze: nutze };
})();
if (typeof module !== "undefined") { module.exports = HWV; }

