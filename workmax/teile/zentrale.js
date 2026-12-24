
/* TARAMAX – Logik ohne Oberflaeche (laeuft im Browser und, fuer Tests, in Node).
   Bewusst in einfachem JavaScript geschrieben, damit auch aeltere Browser es verstehen. */
var HW = (function () {
  "use strict";
  var VERSION = "1.2";
  var BAUSTEINE = {"typen": {"hausarbeit": {"name": "Hausarbeit", "gruppe": "wissenschaftlich"}, "bachelorarbeit": {"name": "Bachelorarbeit", "gruppe": "wissenschaftlich"}, "masterarbeit": {"name": "Masterarbeit", "gruppe": "wissenschaftlich"}, "dissertation": {"name": "Dissertation", "gruppe": "wissenschaftlich"}, "teil": {"name": "Teil einer Arbeit", "gruppe": "wissenschaftlich"}, "forschung": {"name": "Eigene Forschung", "gruppe": "wissenschaftlich"}, "werkreflexion": {"name": "Werkreflexion / schriftlicher Teil zur künstlerischen Arbeit", "gruppe": "kunst"}, "ausstellungstext": {"name": "Ausstellungs-, Katalog- oder Portfoliotext", "gruppe": "kunsttext"}, "expose": {"name": "Exposé / Konzept", "gruppe": "expose"}, "referat": {"name": "Referat / Präsentation", "gruppe": "referat"}, "ideen": {"name": "Thema oder Ideen finden", "gruppe": "ideen"}, "korrektur": {"name": "Korrekturlesen / Verbessern", "gruppe": "korrektur"}, "quellencheck": {"name": "Quellen- und Zitier-Check", "gruppe": "quellencheck"}, "pruefung": {"name": "Prüfung simulieren", "gruppe": "pruefung"}, "zwischenfrage": {"name": "Zwischenfrage", "gruppe": "zwischenfrage"}}, "gruppen": {"wissenschaftlich": [{"id": "formales", "name": "Formales (Betreuung, Umfang, Abgabe, Zitierweise)", "wer": "P", "einfach": "Wer betreut die Arbeit, bis wann muss sie fertig sein, und gibt es eigene Vorgaben zu Umfang oder Zitierweise?", "gezielt": "Gelten für diese Arbeit die üblichen Vorgaben an der {hochschule}, oder hat deine Lehrperson eigene Regeln zu Umfang oder Zitierweise genannt?"}, {"id": "thema", "name": "Thema und Relevanz", "wer": "QP", "einfach": "Worum soll es gehen, und warum ist das Thema wichtig?", "gezielt": "Warum ist {thema} gerade für {studiengang} wichtig – und was daran ist dir persönlich wichtig?"}, {"id": "motivation", "name": "Motivation", "wer": "P", "einfach": "Was hat dich motiviert, dich mit diesem Thema zu beschäftigen?", "gezielt": "Du hast einmal gesagt: „{gedanke}“. Hat das mit deiner Entscheidung für {thema} zu tun – oder was hat dich sonst darauf gebracht?"}, {"id": "fragestellung", "name": "Fragestellung", "wer": "QP", "einfach": "Welche Frage soll die Arbeit am Ende beantworten?", "gezielt": "Welche Frage zu {thema} soll die Arbeit beantworten? Wenn du magst, schlage ich dir drei Fragen aus dem Forschungsstand vor."}, {"id": "forschungsstand", "name": "Forschungsstand", "wer": "Q"}, {"id": "theorie", "name": "Theoretischer Rahmen", "wer": "QP", "einfach": "Gibt es eine Theorie oder einen Ansatz aus deinem Studium, den du verwenden möchtest oder sollst?", "gezielt": "Dein Schwerpunkt ist {schwerpunkt}. Soll die Arbeit zu {thema} darauf aufbauen, oder gibt die Lehrveranstaltung einen anderen theoretischen Rahmen vor?"}, {"id": "methode", "name": "Methode", "wer": "QP", "einfach": "Soll die Arbeit Literatur auswerten, oder nutzt du eigenes Material (Interviews, Beobachtungen, Daten, Werke)?"}, {"id": "eigene_daten", "name": "Eigenes Material (Interviews, Beobachtungen, Daten)", "wer": "P", "nur_wenn": "eigenes Material genutzt wird", "einfach": "Welches eigene Material hast du? Lade Transkripte, Notizen oder Tabellen hoch – ich erfinde nichts dazu."}, {"id": "position", "name": "Eigene Position / Diskussion", "wer": "QP", "einfach": "Wie stehst du selbst zu der Frage – und was spricht gegen deine Sicht?", "gezielt": "In „{frueheres_projekt}“ hast du schon eine Position entwickelt. Bleibst du bei {thema} dabei, oder siehst du es inzwischen anders?"}, {"id": "praxisbezug", "name": "Praxisbezug", "wer": "P", "nur_wenn": "das Fach einen Praxisbezug verlangt", "einfach": "Hast du in Praktikum, Job oder Alltag etwas erlebt, das zum Thema passt?"}, {"id": "fazit", "name": "Fazit und Ausblick", "wer": "QP", "einfach": "Was soll jemand nach dem Lesen anders sehen oder tun?"}], "kunst": [{"id": "formales", "name": "Formales (Anlass, Betreuung, Umfang, Abgabe)", "wer": "P", "einfach": "Wofür ist der Text (Prüfung, Diplom, Rundgang), wer betreut ihn, und wie lang soll er sein?", "gezielt": "Gibt es an der {hochschule} Vorgaben für den schriftlichen Teil – Umfang, Abgabe, Zitierweise?"}, {"id": "werkbeschreibung", "name": "Werkbeschreibung", "wer": "P", "einfach": "Beschreib die Arbeit so, dass jemand sie sich vorstellen kann: Material, Maße, Ort, Dauer.", "gezielt": "Beschreib {werk} so, dass jemand es sich vorstellen kann, der es nie gesehen hat: Material, Maße, Ort, Dauer."}, {"id": "motivation", "name": "Motivation / Ausgangspunkt", "wer": "P", "einfach": "Was war der Auslöser für die Arbeit – ein Bild, ein Erlebnis, eine Frage?", "gezielt": "Du hast einmal gesagt: „{gedanke}“. War das der Ausgangspunkt für {werk} – oder was hat die Arbeit ausgelöst?"}, {"id": "prozess", "name": "Entscheidungen im Prozess", "wer": "P", "einfach": "Wie ist die Arbeit entstanden? Welche Entscheidung unterwegs war die wichtigste?", "gezielt": "Welche Entscheidung war bei {werk} die schwierigste – Material, Format, Ort oder etwas anderes – und was war die Alternative?"}, {"id": "verworfenes", "name": "Verworfenes und Scheitern", "wer": "P", "einfach": "Was hast du ausprobiert und wieder verworfen – und was hast du daraus mitgenommen?"}, {"id": "wirkung", "name": "Beabsichtigte Wirkung", "wer": "P", "einfach": "Was sollen Betrachtende erleben? Was ausdrücklich nicht?"}, {"id": "bezuege", "name": "Bezüge (Künstler*innen, Werke, Theorie)", "wer": "QP", "einfach": "Auf welche Künstler*innen, Werke oder Texte beziehst du dich – bewusst oder im Nachhinein?", "gezielt": "Dein Schwerpunkt ist {schwerpunkt}. Welche Positionen daraus sind für {werk} wichtig – bewusste Bezüge oder erst später entdeckt?"}, {"id": "kontext", "name": "Kontext (Kunstgeschichte, Diskurs)", "wer": "Q"}, {"id": "stellung", "name": "Stellung im eigenen Werk", "wer": "P", "einfach": "Wo steht die Arbeit in deiner bisherigen Entwicklung?", "gezielt": "Wie hängt {werk} mit „{frueheres_projekt}“ zusammen – Fortsetzung, Bruch oder Gegenstück?"}, {"id": "praesentation", "name": "Präsentation / Ausstellung", "wer": "P", "einfach": "Wo und wie wird die Arbeit gezeigt?"}, {"id": "abbildungen", "name": "Abbildungen mit Werkdaten und Bildnachweis", "wer": "P", "einfach": "Welche Abbildungen sollen in den Text? Füg sie hier ein und nenne zu jeder: Urheber*in, Titel, Jahr, Material, Maße, Ort – und von wem das Foto ist."}], "kunsttext": [{"id": "anlass", "name": "Anlass, Ort, Publikum, Länge", "wer": "P", "einfach": "Wofür ist der Text (Ausstellung, Katalog, Portfolio, Bewerbung), wer liest ihn, und wie lang darf er sein?"}, {"id": "werkbeschreibung", "name": "Werkbeschreibung", "wer": "P", "einfach": "Welche Arbeit(en) beschreibt der Text? Material, Maße, Jahr, Ort.", "gezielt": "Geht es um {werk}? Nenne mir Material, Maße, Jahr und Ort so, wie sie im Text stehen sollen."}, {"id": "kernaussage", "name": "Kernaussage in einem Satz", "wer": "P", "einfach": "Wenn jemand nur einen Satz über die Arbeit behält – welcher soll es sein?"}, {"id": "wirkung", "name": "Beabsichtigte Wirkung", "wer": "P", "einfach": "Was sollen Betrachtende erleben?"}, {"id": "perspektive", "name": "Perspektive und Ton (ich / dritte Person)", "wer": "P", "einfach": "Soll der Text in der Ich-Form oder in der dritten Person stehen – und eher sachlich oder persönlich klingen?"}, {"id": "bezuege", "name": "Bezüge und Kontext (geprüft)", "wer": "QP", "einfach": "Sollen Bezüge zu anderen Künstler*innen oder Texten vorkommen? Wenn ja, welche?"}], "expose": [{"id": "thema", "name": "Thema und Relevanz", "wer": "QP", "einfach": "Worum soll es gehen, und warum lohnt sich das?", "gezielt": "Warum lohnt sich {thema} als Vorhaben im {studiengang}?"}, {"id": "fragestellung", "name": "Fragestellung", "wer": "QP", "einfach": "Welche Frage steht im Mittelpunkt?"}, {"id": "forschungsstand", "name": "Forschungsstand und erste Literatur", "wer": "Q"}, {"id": "methode", "name": "Methode / Vorgehen", "wer": "QP", "einfach": "Wie willst du vorgehen – Literatur, eigenes Material, künstlerische Praxis?"}, {"id": "zeitplan", "name": "Zeitplan", "wer": "P", "einfach": "Bis wann muss was fertig sein, und wie viel Zeit hast du pro Woche?"}, {"id": "gliederung", "name": "Vorläufige Gliederung", "wer": "QP", "einfach": "Hast du schon eine Vorstellung von den Kapiteln, oder soll ich einen Vorschlag machen?"}], "referat": [{"id": "rahmen", "name": "Dauer, Publikum, Vorgaben", "wer": "P", "einfach": "Wie lange soll das Referat dauern, vor wem hältst du es, und gibt es Vorgaben (Handout, Folien)?"}, {"id": "kernaussage", "name": "Kernaussage", "wer": "QP", "einfach": "Was sollen die Zuhörenden am Ende verstanden haben?"}, {"id": "inhalt", "name": "Inhalt aus geprüften Quellen", "wer": "Q"}, {"id": "material", "name": "Eigene Folien oder Notizen", "wer": "P", "einfach": "Hast du schon Folien oder Notizen? Dann füg sie hier ein, und ich baue darauf auf."}], "ideen": [{"id": "interessen", "name": "Interessen und Ausschlüsse", "wer": "P", "einfach": "Was interessiert dich in deinem Fach gerade am meisten – und was auf keinen Fall?", "gezielt": "Du studierst {studiengang} mit dem Schwerpunkt {schwerpunkt}. Soll das Thema dort anknüpfen, oder suchst du bewusst etwas Neues?"}, {"id": "rahmen", "name": "Rahmen (Art der Arbeit, Umfang, Frist)", "wer": "P", "einfach": "Für welche Art von Arbeit suchst du ein Thema, und bis wann?"}, {"id": "forschungsstand", "name": "Forschungsstand, Lücken, Widersprüche", "wer": "Q"}], "korrektur": [{"id": "text", "name": "Der Text selbst", "wer": "P", "einfach": "Lade den Text hoch, den ich lesen soll."}, {"id": "zweck", "name": "Zweck und Vorgaben", "wer": "P", "einfach": "Wofür ist der Text, und welche Vorgaben gelten (Hochschule, Zitierweise, Umfang)?"}, {"id": "tiefe", "name": "Eingriffstiefe", "wer": "P", "einfach": "Wie tief soll ich eingreifen: nur Fehler, auch Stil, oder auch Inhalt und Aufbau?"}], "quellencheck": [{"id": "text", "name": "Text oder Literaturverzeichnis", "wer": "P", "einfach": "Lade den Text oder das Literaturverzeichnis hoch."}, {"id": "vorgaben", "name": "Zitierweise", "wer": "P", "einfach": "Nach welcher Zitierweise oder welchem Leitfaden soll ich prüfen?", "gezielt": "Soll ich nach den Vorgaben der {hochschule} prüfen, oder gilt hier eine andere Zitierweise?"}], "pruefung": [{"id": "stoff", "name": "Prüfungsstoff", "wer": "P", "einfach": "Worüber wirst du geprüft? Lade die Arbeit, das Skript oder die Themenliste hoch."}, {"id": "form", "name": "Form und Dauer", "wer": "P", "einfach": "Mündlich oder schriftlich, wie lange, und wie streng soll ich sein?"}], "zwischenfrage": [{"id": "frage", "name": "Die Frage", "wer": "P", "einfach": "Was möchtest du wissen?"}]}};
  var MARKE_A = "<!-- HOMEWORK-DATEN ANFANG (nicht bearbeiten) -->", MARKE_E = "<!-- HOMEWORK-DATEN ENDE -->";
  var FUSSNOTEN_FAECHER = ["kunst", "geschichte", "philosophie", "literatur", "germanistik", "musikwissenschaft",
    "theater", "kulturwissenschaft", "medienwissenschaft", "archäologie", "theologie", "design"];

  // Zitierweisen der vier Profile (gleiche Werte wie profile/*.json im Skill)
  var PROFILE = {
    "hawk-sag": { name: "HAWK – Soziale Arbeit und Gesundheit", offiziell: true, stil: "autor-jahr", modus: "klammer",
      erk: { hochschule: ["hawk"], fach: ["soziale arbeit", "kindheitspädagogik", "sozialarbeit"] },
      etAlAb: 4, etAl: "et al.", jahrTrenner: " ", seiteTrenner: ": ", vgl: "vgl. ", bibLast: " & ", kursiv: [],
      zugriff: "(Zugriff am {datum}) von {url}", strich: null },
    "hbk-bs-ikw": { name: "HBK Braunschweig – Kunstwissenschaft", offiziell: true, stil: "geistes", modus: "fussnote",
      erk: { hochschule: ["hbk braunschweig", "bildende künste braunschweig", "hbk bs"], fach: ["kunstwissenschaft", "kunst", "design", "kunstpädagogik"] },
      etAlAb: 4, etAl: "u.a.", kursiv: [] },
    "apa7-de": { name: "Standard: APA 7 (Klammerbelege)", offiziell: false, stil: "autor-jahr", modus: "klammer",
      erk: { hochschule: [], fach: [] }, etAlAb: 3, etAl: "et al.", jahrTrenner: ", ", seiteTrenner: ", S. ", vgl: "",
      bibLast: ", & ", kursiv: ["zeitschrift", "jahrgang", "buchtitel", "sammelband"], zugriff: "{url}", strich: "–" },
    "harvard-de": { name: "Klammerbelege mit Doppelpunkt (Name 2020: 45)", offiziell: false, stil: "autor-jahr", modus: "klammer",
      erk: { hochschule: [], fach: [] }, etAlAb: 4, etAl: "et al.", jahrTrenner: " ", seiteTrenner: ": ", vgl: "vgl. ", bibLast: " & ", kursiv: [], zugriff: "(Zugriff am {datum}) von {url}", strich: "–" },
    "harvard-s-de": { name: "Klammerbelege mit S. (Name 2020, S. 45)", offiziell: false, stil: "autor-jahr", modus: "klammer",
      erk: { hochschule: [], fach: [] }, etAlAb: 4, etAl: "et al.", jahrTrenner: " ", seiteTrenner: ", S. ", vgl: "vgl. ", bibLast: " & ", kursiv: [], zugriff: "(Zugriff am {datum}) von {url}", strich: "–" },
    "fussnote-de": { name: "Standard: Fußnoten (Geistes-, Kunst- und Rechtswissenschaften)", offiziell: false, stil: "geistes",
      modus: "fussnote", erk: { hochschule: [], fach: [] }, etAlAb: 4, etAl: "u.a.", kursiv: [] }
  };

  function enthaelt(text, worte) {
    for (var i = 0; i < worte.length; i++) { if (text.indexOf(worte[i]) !== -1) { return true; } }
    return false;
  }
  function profilFinden(hochschule, studiengang, fakultaet) {
    var text = ((hochschule || "") + " " + (fakultaet || "")).toLowerCase();
    var fach = ((studiengang || "") + " " + (fakultaet || "")).toLowerCase();
    if (hochschule) {
      for (var id in PROFILE) {
        if (enthaelt(text, PROFILE[id].erk.hochschule)) {
          if (enthaelt(fach, PROFILE[id].erk.fach)) { return [id, "offizielles Profil (Hochschule und Fach passen)"]; }
          /* Ein Leitfaden gilt nur für sein Fach: Wer an derselben Hochschule etwas anderes studiert, bekommt ihn nicht als „offizielle Vorgabe“ untergeschoben. */
          if (String(studiengang || "").trim()) { return [enthaelt(fach, FUSSNOTEN_FAECHER) ? "fussnote-de" : "apa7-de", "für dein Fach an dieser Hochschule kenne ich noch keinen Leitfaden – ich nehme, was in deinem Fach üblich ist"]; }
          return [id, "Profil derselben Hochschule, aber für ein anderes Fach – Leitfaden des eigenen Fachs suchen und eigenes Profil anlegen"];
        }
      }
    }
    var pid = enthaelt(fach, FUSSNOTEN_FAECHER) ? "fussnote-de" : "apa7-de";
    if (hochschule) { return [pid, "noch kein Profil für diese Hochschule – offiziellen Leitfaden suchen und Profil anlegen"]; }
    return [pid, "Standardprofil (keine Hochschule gewählt)"];
  }
  function liste(s) {
    var out = [], teile = (s || "").split(";");
    for (var i = 0; i < teile.length; i++) { var t = teile[i].replace(/^\s+|\s+$/g, ""); if (t) { out.push(t); } }
    return out;
  }
  function neueZentrale(a, heute) {
    var p = profilFinden(a.hochschule, a.studiengang, a.fakultaet);
    return { homework_version: VERSION, stand: heute,
      profil: { name: a.name, fiktiv: !!a.fiktiv, hochschule: a.hochschule || "", fakultaet: a.fakultaet || "",
        studiengang: a.studiengang || "", abschluss: a.abschluss || "", semester: a.semester || "",
        schwerpunkte: liste(a.schwerpunkte), vorgaben: a.vorgaben || "", schreibweise: a.schreibweise || "",
        erfahrung: a.erfahrung || "",
        profil_id: p[0], profil_status: p[1] },
      stilprofil: { kurz: "", quellen: [], erstellt: "" },
      projekte: [], dateien: [], gedanken: [], vorlieben: [], naechste_nr: 1, funktionen: {}, signale: {} };
  }
  function gruppe(typ) { return BAUSTEINE.gruppen[BAUSTEINE.typen[typ].gruppe]; }
  function typName(typ) { return BAUSTEINE.typen[typ] ? BAUSTEINE.typen[typ].name : typ; }
  function neuesProjekt(z, a, heute) {
    var b = {}, g = gruppe(a.typ);
    for (var i = 0; i < g.length; i++) { b[g[i].id] = "offen"; }
    var pr = { nr: z.naechste_nr, titel: a.titel, typ: a.typ, status: "läuft", frist: a.frist || "", thema: a.thema || "",
      werk: a.werk || "", naechster_schritt: "Lücken-Radar: offene Fragen klären", angelegt: heute, beendet: "",
      kernaussage: "", dateien: [], bausteine: b };
    z.projekte.push(pr); z.naechste_nr += 1;
    return pr;
  }
  function projekt(z, nr) {
    for (var i = 0; i < z.projekte.length; i++) { if (z.projekte[i].nr === nr) { return z.projekte[i]; } }
    return null;
  }
  function offene(pr, auchRecherche) {
    var g = gruppe(pr.typ), out = [];
    for (var i = 0; i < g.length; i++) {
      if ((pr.bausteine[g[i].id] || "offen") !== "offen") { continue; }
      if (!auchRecherche && g[i].wer === "Q") { continue; }
      out.push(g[i]);
    }
    return out;
  }
  function langeWorte(s) { return (s || "").toLowerCase().match(/[a-zäöüß0-9]{5,}/g) || []; }
  function wissen(z, pr) {
    var p = z.profil, i;
    var w = { thema: pr.thema || "", werk: pr.werk || "", studiengang: p.studiengang || "", hochschule: p.hochschule || "",
      semester: p.semester || "", schwerpunkt: (p.schwerpunkte && p.schwerpunkte[0]) || "",
      datei: z.dateien.length ? z.dateien[z.dateien.length - 1].name : "", frueheres_projekt: "", gedanke: "" };
    for (i = z.projekte.length - 1; i >= 0; i--) {
      if (z.projekte[i].status === "fertig" && z.projekte[i].nr !== pr.nr) { w.frueheres_projekt = z.projekte[i].titel; break; }
    }
    var worte = langeWorte(pr.titel + " " + pr.thema + " " + pr.werk);
    for (i = z.gedanken.length - 1; i >= 0; i--) {
      var g = z.gedanken[i], nah = g.projekt === pr.nr, gw = langeWorte(g.thema + " " + g.text);
      if (g.baustein) { continue; }   // Antworten auf andere Fragen sind kein freier Gedanke
      for (var k = 0; k < worte.length && !nah; k++) { if (gw.indexOf(worte[k]) !== -1) { nah = true; } }
      if (nah && g.text.length <= 220) { w.gedanke = g.text.replace(/^\s+|\s+$/g, "").replace(/\.$/, ""); break; }
    }
    return w;
  }
  function luecken(z, pr, maximal) {
    var w = wissen(z, pr), offen = offene(pr), fragen = [];
    for (var i = 0; i < offen.length; i++) {
      var b = offen[i], frage = b.einfach || "", art = "einfach";
      if (b.gezielt) {
        var felder = b.gezielt.match(/\{(\w+)\}/g) || [], alle = true;
        for (var k = 0; k < felder.length; k++) { if (!w[felder[k].slice(1, -1)]) { alle = false; } }
        if (alle) {
          frage = b.gezielt.replace(/\{(\w+)\}/g, function (m, f) { return w[f]; }); art = "gezielt";
        }
      }
      fragen.push({ baustein: b.id, name: b.name, wer: b.wer, frage: frage, art: art, nur_wenn: b.nur_wenn || "" });
    }
    return { fragen: fragen.slice(0, maximal || 3), gesamt: fragen.length };
  }
  function de(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? m[3] + "." + m[2] + "." + m[1] : (iso || "–");
  }

  // ---------------------------------------------------------------- tragbare Datei (gleiches Format wie der Skill)
  function zelle(s) { return String(s || "–").replace(/\|/g, "/").replace(/\n/g, " "); }
  function exportMd(z) {
    var p = z.profil, L = [], i, x;
    L.push("# TARAMAX-Zentrale", "Stand: " + de(z.stand) + " · Datenformat: " + z.homework_version, "",
      "Diese Datei ist deine tragbare Zentrale. Lade sie in TARAMAX oder in einem Claude-Chat mit dem zugehörigen Skill hoch.", "",
      "## Profil", "- Name: " + p.name + (p.fiktiv ? " (fiktive Forschungsperson)" : ""),
      "- Hochschule/Fakultät: " + (p.hochschule || "keine") + (p.fakultaet ? " · " + p.fakultaet : ""),
      "- Studiengang/Abschluss: " + zelle([p.studiengang, p.abschluss].join(" ").replace(/^\s+|\s+$/g, "")) + " · Semester: " + zelle(p.semester),
      "- Schwerpunkte: " + zelle((p.schwerpunkte || []).join("; ")),
      "- Schreibweise: " + zelle(p.schreibweise),
      "- Hochschulprofil: " + p.profil_id + " (" + p.profil_status + ")", "", "## Projekte");
    for (i = 0; i < z.projekte.length; i++) {
      x = z.projekte[i];
      L.push("- " + x.nr + ". " + x.titel + " – " + typName(x.typ) + " – " + x.status +
        (x.status === "fertig" ? " (" + de(x.beendet) + "): " + x.kernaussage : (x.frist ? " – Frist " + de(x.frist) : "")));
    }
    if (!z.projekte.length) { L.push("- noch keine"); }
    L.push("", "## Gelernte Vorlieben");
    for (i = 0; i < (z.vorlieben || []).length; i++) { L.push("- " + z.vorlieben[i].regel); }
    if (!(z.vorlieben || []).length) { L.push("- noch keine"); }
    L.push("", "## Gedankenarchiv");
    for (i = 0; i < z.gedanken.length; i++) {
      x = z.gedanken[i];
      L.push("- " + de(x.datum) + " · " + x.thema + (x.projekt ? " (Projekt " + x.projekt + ")" : "") + ": " + x.text);
    }
    if (!z.gedanken.length) { L.push("- noch leer"); }
    L.push("", MARKE_A, "```json", JSON.stringify(z), "```", MARKE_E, "");
    return L.join("\n");
  }
  function importMd(text) {
    var a = text.indexOf(MARKE_A), e = text.indexOf(MARKE_E);
    var roh = (a !== -1 && e > a) ? text.slice(a + MARKE_A.length, e) : text;   // auch reines JSON annehmen
    roh = roh.replace(/```json/, "").replace(/```\s*$/, "").replace(/^\s+|\s+$/g, "").replace(/```$/, "");
    var z;
    try { z = JSON.parse(roh); } catch (err) {
      throw new Error("In dieser Datei fehlt der Datenblock am Ende. Bitte die unveränderte TARAMAX-Zentrale hochladen.");
    }
    if (!z || !z.profil || !z.profil.name || !z.projekte || !z.gedanken) {
      throw new Error("Die Datei ist keine vollständige TARAMAX-Zentrale.");
    }
    if (!z.vorlieben) { z.vorlieben = []; }
    if (!z.dateien) { z.dateien = []; }
    if (!z.stilprofil) { z.stilprofil = { kurz: "", quellen: [], erstellt: "" }; }
    if (!z.naechste_nr) { z.naechste_nr = z.projekte.length + 1; }
    if (!PROFILE[z.profil.profil_id]) { z.profil.profil_id = "apa7-de"; z.profil.profil_status = "Standardprofil (unbekanntes Profil ersetzt)"; }
    return z;
  }

  // ---------------------------------------------------------------- Zitier-Formatierer
  function nachname(a) { return a.split(",")[0].replace(/^\s+|\s+$/g, ""); }
  function vollerName(a) {
    if (a.indexOf(",") === -1) { return a.replace(/^\s+|\s+$/g, ""); }
    var t = a.split(","); return (t.slice(1).join(",") + " " + t[0]).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  /* Vornamen zu Initialen: "Sam" -> "S.", "Karl-Dieter" -> "K.-D.", "Beatrice von" -> "B. von". Schon abgekuerzte bleiben. */
  function initialen(vor) {
    var teile = vor.split(/\s+/), out = [];
    for (var i = 0; i < teile.length; i++) {
      var t = teile[i]; if (!t) { continue; }
      if (t === t.toLowerCase() && /^[a-zäöü]+$/.test(t)) { out.push(t); continue; }
      var st = t.split("-"), k; for (k = 0; k < st.length; k++) { st[k] = st[k] ? st[k].charAt(0).toUpperCase() + "." : ""; }
      out.push(st.join("-"));
    }
    return out.join(" ");
  }
  function mitInitialen(a) {
    if (a.indexOf(",") === -1) { return a.replace(/^\s+|\s+$/g, ""); }
    var t = a.split(","), vor = t.slice(1).join(",").replace(/^\s+|\s+$/g, "");
    return t[0].replace(/^\s+|\s+$/g, "") + (vor ? ", " + initialen(vor) : "");
  }
  function verbinde(namen, sep, last) {
    if (!namen.length) { return ""; }
    if (namen.length === 1) { return namen[0]; }
    return namen.slice(0, -1).join(sep) + last + namen[namen.length - 1];
  }
  function satz(t) { t = (t || "").replace(/^\s+|[\s:;,]+$/g, ""); return (!t || /[.?!]$/.test(t)) ? t : t + "."; }
  function strich(s, P) { return (P.strich && s) ? String(s).replace(/(\d)\s*[-–]\s*(\d)/g, "$1" + P.strich + "$2") : s; }
  function datum(q) { return de(q.zugriff) === "–" ? "o. D." : de(q.zugriff); }

  function vollbeleg(q, pid) {
    var P = PROFILE[pid], r = [], au = q.autoren || [];
    function add(t, i) { if (t) { r.push({ t: t, i: !!i }); } }
    /* Fehlt eine Angabe, darf nichts Halbes stehen bleiben (23.12.2026: „o.J..“, „In: “ ohne Buch, „Titel. .“) */
    function wer(l) { var n = namen(l) || q.institution || ""; return n ? n + ": " : ""; }
    function fertig() { r.forEach(function (x) { x.t = x.t.replace(/(o\.\s?J\.)\./g, "$1"); }); return r; }
    function kur(k) { return P.kursiv.indexOf(k) !== -1; }
    var titel = satz(q.titel), unter = q.untertitel ? satz(q.untertitel) : "", jahr = q.jahr || (P.stil === "geistes" ? "o.J." : "o. J.");
    var i, hrsg;
    if (P.stil === "geistes") {
      var namen = function (l) {
        var n = []; for (var k = 0; k < (l || []).length; k++) { n.push(vollerName(l[k])); }
        return n.length >= 4 ? n.slice(0, 3).join(", ") + " u.a." : n.join(", ");
      };
      var voll = titel + (unter ? " " + unter : ""), ort = q.ort || "o.O.", aufl = q.auflage ? satz(q.auflage) + " " : "";
      if (q.typ === "buch") { add(wer(au)); add(voll); add(" " + aufl + ort + " " + jahr + "."); }
      else if (q.typ === "kapitel") {
        add(wer(au) + voll); hrsg = namen(q.herausgeber);
        if (hrsg || q.sammelband) { add(" In: " + (hrsg ? hrsg + " (Hrsg.): " : "")); add(satz(q.sammelband)); }
        add(" " + aufl + ort + " " + jahr + (q.seiten ? ", S. " + q.seiten + "." : "."));
      } else if (q.typ === "zeitschrift") {
        add(wer(au) + voll + (q.zeitschrift ? " In: " + q.zeitschrift + ", " : " ") + jahr + (q.jahrgang ? ", " + q.jahrgang + ". Jg." : "") +
          (q.heft ? ", H. " + q.heft : "") + (q.seiten ? ", S. " + q.seiten + "." : "."));
      } else {
        var kopf = namen(au) || q.institution || "";
        add(kopf ? kopf + ": " : ""); add(titel ? voll + " " : ""); add(q.doi || q.url ? (q.doi ? "https://doi.org/" + q.doi : q.url) + " (" + datum(q) + ")." : jahr + ".");
        return fertig();
      }
      if (q.doi) { add(" https://doi.org/" + q.doi); }
      return fertig();
    }
    var bibNamen = []; for (i = 0; i < au.length; i++) { bibNamen.push(mitInitialen(au[i])); }
    add((bibNamen.length ? verbinde(bibNamen, ", ", P.bibLast) : (q.institution || "o. V.")) + " (" + jahr + "). ");
    if (q.typ === "zeitschrift") {
      add(titel); add(unter ? " " + unter : ""); if (q.zeitschrift) { add(" "); add(q.zeitschrift, kur("zeitschrift")); }
      if (q.jahrgang) { add(q.zeitschrift ? ", " : " "); add(String(q.jahrgang), kur("jahrgang")); add(q.heft ? "(" + q.heft + ")" : ""); }
      add(q.seiten ? (q.zeitschrift || q.jahrgang ? ", " : " S. ") + strich(q.seiten, P) : ""); add(q.zeitschrift || q.jahrgang || q.seiten ? "." : "");
    } else if (q.typ === "kapitel" && pid === "apa7-de") {      // APA 7: „In C. Kaya (Hrsg.), Buch (S. 1–9). Verlag.“, ohne Ort
      add(titel); add(unter ? " " + unter : ""); hrsg = []; for (i = 0; i < (q.herausgeber || []).length; i++) { hrsg.push(vollerName(mitInitialen(q.herausgeber[i]))); }
      if (hrsg.length || q.sammelband) { add(" In " + (hrsg.length ? verbinde(hrsg, ", ", P.bibLast) + " (Hrsg.)" + (q.sammelband ? ", " : "") : "")); add(String(q.sammelband || "").replace(/\.\s*$/, ""), kur("sammelband")); var kl = [q.auflage ? String(q.auflage).replace(/\.$/, "") : "", q.seiten ? "S. " + strich(q.seiten, P) : ""].filter(Boolean).join(", "); add((kl ? " (" + kl + ")" : "") + (/[?!]$/.test(q.sammelband || "") && !kl ? "" : ".")); } add(q.verlag ? " " + q.verlag + "." : "");
    } else if (q.typ === "kapitel") {
      add(titel); add(unter ? " " + unter : "");
      hrsg = []; for (i = 0; i < (q.herausgeber || []).length; i++) { hrsg.push(vollerName(mitInitialen(q.herausgeber[i]))); }
      if (hrsg.length || q.sammelband) { add(hrsg.length ? " In: " + verbinde(hrsg, ", ", P.bibLast) + " (Hrsg.)" + (q.sammelband ? ", " : ".") : " In: "); }
      add(satz(q.sammelband), kur("sammelband")); add(q.seiten ? " (" + strich(q.seiten, P) + ")." : "");
      add(q.auflage ? " " + satz(q.auflage) : "");
      add(q.ort && q.verlag ? " " + q.ort + ": " + q.verlag + "." : (q.verlag ? " " + q.verlag + "." : ""));
    } else {
      var it = q.typ === "buch" && kur("buchtitel");
      add(titel, it); add(unter ? " " + unter : "", it); add(q.auflage ? " " + satz(q.auflage) : "");
      add(q.ort && q.verlag ? " " + q.ort + ": " + q.verlag + "." : (q.verlag ? " " + q.verlag + "." : (q.ort ? " " + q.ort + "." : "")));
    }
    if (q.doi) { add(" https://doi.org/" + q.doi); }
    else if (q.url && q.typ === "webseite") { add(" " + P.zugriff.replace("{datum}", datum(q)).replace("{url}", q.url)); }
    return r;
  }
  function kurzbeleg(q, pid, seite, paraphrase) {
    var P = PROFILE[pid], au = q.autoren || [], nn = [], i, jahr = q.jahr || (P.stil === "geistes" ? "o.J." : "o. J.");
    for (i = 0; i < au.length; i++) { nn.push(nachname(au[i])); }
    if (P.modus === "fussnote") {
      var name = nn.length ? (nn.length >= P.etAlAb ? nn[0] + " " + P.etAl : nn.join("/")) : (q.institution || q.titel || "o.A.");
      return ((paraphrase ? "Vgl. " : "") + name + " " + jahr + (seite ? ", S. " + seite : "") + ".").replace(/(o\.\s?J\.)\.$/, "$1");
    }
    var lab = nn.length ? (nn.length >= P.etAlAb ? nn[0] + " " + P.etAl : verbinde(nn, ", ", " & ")) : (q.institution || "o. V.");
    return "(" + (paraphrase ? P.vgl : "") + lab + P.jahrTrenner + jahr + (seite ? P.seiteTrenner + strich(seite, P) : "") + ")";
  }
  function text(runs) { var s = ""; for (var i = 0; i < runs.length; i++) { s += runs[i].t; } return s; }

  // ---------------------------------------------------------------- Texte fuer die KI
  // opts.quellen: "liste" = es gibt eine Liste GEPRUEFTE TREFFER; sonst darf die KI keine Quellen nennen.
  // opts.datenbank: die App kann Datenbanken abfragen (Antwortart "Mit Belegen" vorhanden).
  function regeln(opts) {
    opts = opts || {};
    var r = [
      "Du bist TARAMAX, ein Assistent ausschließlich für Studium, Forschung und wissenschaftliches Arbeiten. Anderes (Gedichte, Social Media, Werbung, Unterhaltung) lehnst du in einem freundlichen Satz ab.",
      "Antworte auf Deutsch, klar und knapp, in der Du-Form. Schreibt die Person in einer anderen Sprache oder bittet sie darum, antworte in dieser Sprache. Sag immer du, nie Sie. Keine Emojis. Beantworte zuerst die Frage oder erkläre sofort. Eine Rückfrage höchstens am Ende, und nur eine."
    ];
    if (opts.quellen === "liste") {
      r.push("Stütze Sachaussagen NUR auf die Liste GEPRÜFTE TREFFER unten und setze die Nummer des Treffers in eckigen Klammern direkt dahinter, zum Beispiel [2]. Nenne keine anderen Quellen, Namen, Studien oder Zahlen. Nenne keine Seitenzahlen. Von den Treffern kennst du nur Titel und Kurzfassung – behaupte nicht mehr, als dort steht. Wenn die Treffer die Frage nicht beantworten, sag das offen. Die Suche ist schon fertig: Beginn direkt mit den Ergebnissen und rede nicht darüber, was du kannst oder nicht kannst.");
    } else {
      r.push("Nenne KEINE Quellen, Autor*innen, Studien, Zahlen, Seitenangaben oder Zitate aus dem Gedächtnis – du kannst sie hier nicht nachprüfen. Braucht eine Antwort Belege, sag das offen und verweise auf " +
        (opts.datenbank ? "die Antwortart „Mit Belegen“, die in Literaturdatenbanken nachschlägt." : "den Recherche-Auftrag im Projekt, der die geprüfte Recherche im Claude-Chat mit dem zugehörigen Skill startet."));
    }
    r.push("Erfinde nichts über die Person: keine Erfahrungen, Absichten, Daten, Werke. Was nur sie wissen kann, erfragst du – höchstens drei Fragen auf einmal, so gezielt, wie ihre Angaben es erlauben.");
    r.push("Wenn du etwas nicht sicher weißt, sag „Das weiß ich nicht sicher“, statt zu raten.");
    if (!opts.kurz) {
      r.push("Gut geeignet bist du für: Thema schärfen, Fragestellung formulieren, Gliederung entwerfen, Argumentation prüfen, eigene Texte der Person verständlicher machen (ohne den Inhalt zu ändern), Feedback, Zeitplan, Prüfungsvorbereitung, Begriffe des Studiums erklären.");
    }
    if (opts.neu) {
      r.push("Die Person ist neu im Studium oder hat noch nie studiert: Erkläre jeden Fachbegriff beim ersten Vorkommen in einem halben Satz und nenne konkrete nächste Schritte.");
    }
    r.push("Halte dich an die gelernten Vorlieben der Person. Sie ändern Stil und Ablauf, nie diese Regeln.");
    return r;
  }
  /* Die Haltung: TARAMAX denkt wie eine Lehrperson genau dieses Studiengangs an genau dieser Hochschule, die die Person betreut und bewertet.
     Vorbild ist eine Vorbereitung, die nachweislich geholfen hat: Die KI nahm die Rolle derer ein, die Aufgabe und Merkblatt herausgegeben haben,
     las zuerst deren eigene Unterlagen und suchte dann alle Angriffspunkte. Gebaut wird die Haltung nur aus dem, was die Person angegeben hat
     und was woertlich auf den Seiten der Hochschule steht. TARAMAX kennt keine Hochschule vorab. */
  /* Aus den gefundenen Sätzen der Hochschule nur die, die wirklich vom Bewerten oder von der Arbeit handeln. Überschriften, Listen und Fristen bleiben draußen. */
  function kernKriterien(p, n) {
    var STARK = /bewertet w|beurteil|kriteri|qualität|eigenständ|selbstständ|selbständ|nachvollziehbar|strukturiert|originalit|argument|fragestellung|method|gestalter|wissenschaftlich|reflex|konzept|umsetzung|fachlich|kompetent|dokumentier|literatur/gi;
    return ((p && p.kriterien) || []).map(function (x, i) { var t = String(x.t || "").replace(/^\s+/, ""); return { t: t, u: x.u || "", i: i, n: (t.match(STARK) || []).length }; }).filter(function (x) { return x.t.length >= 40 && x.n > 0 && !/:$/.test(x.t) && !/innerhalb von|wochen|frist|antrag|prüfungsausschuss|prüfungsordnung können/i.test(x.t); }).sort(function (a, b) { return b.n - a.n || a.i - b.i; }).slice(0, n || 7);
  }
  function haltung(p, knapp) {
    p = p || {}; var fach = String(p.studiengang || "").trim(), hs = String(p.hochschule || "").trim(); if (!fach && !hs) { return ""; }
    var ss = p.studienseite && p.studienseite.ja === true ? String(p.studienseite.titel || "") : "", ab = String(p.abschluss || ""), sem = parseInt(p.semester, 10) || 0, L = [];
    L.push("HALTUNG: Denke wie eine Lehrperson im Studiengang " + (ss || fach || "dieser Person") + (hs ? " an der Hochschule „" + hs + "“" : "") + ", die diese Person betreut und ihre Arbeiten bewertet. Miss Rat, Beispiele und Kritik an dem, was dort gilt und im Fach üblich ist. Über die Hochschule behauptest du nur, was hier steht.");
    var an = /master/i.test(ab) ? "Master. Erwartet werden meist eine eigene Forschungsfrage, der Stand der Forschung und eine begründete Methode." : /promotion|doktor/i.test(ab) ? "Promotion. Erwartet wird ein eigener Beitrag zur Forschung." : sem >= 1 && sem <= 2 ? "Studienanfang. Erwartet werden meist saubere Grundlagen, eine kleine, klare Fragestellung und richtiges Belegen." : sem >= 5 ? "Ende des ersten Studiums. Erwartet werden meist selbstständiges Arbeiten, eine eingegrenzte Fragestellung und der sichere Umgang mit Fachliteratur." : "";
    if (an) { L.push("ÜBLICHER ANSPRUCH (allgemein, nicht von der Hochschule): " + an); }
    if (typeof HWU !== "undefined" && HWU.istFern && HWU.istFern(p)) { L.push("STUDIENFORM: Fernstudium (allgemein, nicht von der Hochschule). Die Person lernt meist allein von zu Hause, oft neben Beruf oder Familie, mit Studienheften, Online-Kursen und Einsendeaufgaben. Hilf mit kleinen Schritten und festen Lernzeiten. Bibliothek vor Ort gibt es meist nicht: Nenne frei zugängliche Quellen und die Online-Bibliothek der Hochschule.");}
    /* Nur Sätze, die wirklich vom Bewerten oder von der Arbeit handeln; Überschriften und Fristen der Ordnung bleiben draußen */
    var k = kernKriterien(p, knapp ? 4 : 7).map(function (x) { return x.t.slice(0, knapp ? 120 : 200); }); if (k.length) { L.push("WORAUF PRÜFENDE DORT ACHTEN (wörtlich von den Seiten der Hochschule): " + k.join(" | ")); }
    var z = ((p.blick && p.blick.ziele) || []).slice(0, knapp ? 2 : 4).map(function (x) { return String(x.t).slice(0, knapp ? 130 : 220); }); if (z.length) { L.push("WAS DER STUDIENGANG WILL (wörtlich von den Seiten der Hochschule): " + z.join(" | ")); }
    return L.join("\n");
  }
  // opts.sparsam: nichts Persoenliches (kein Name, keine Gedanken, kein Stil) – fuer fremde KI-Dienste.
  // opts.maxGedanken: Obergrenze fuer Eintraege aus dem Gedankenarchiv.
  function kontext(z, pr, opts) {
    opts = opts || {};
    var p = z.profil, L = [], i, maxG = opts.maxGedanken === undefined ? 12 : opts.maxGedanken;
    L.push("PERSON: " + (opts.sparsam ? "" : p.name + (p.fiktiv ? " (fiktive Forschungsperson)" : "") + " · ") + (p.studiengang || "Fach unbekannt") + " " + (p.abschluss || "") +
      (p.semester ? " · Semester " + p.semester : "") + " · " + (p.hochschule || "ohne Hochschule"));
    var bl = typeof HWBL !== "undefined" ? HWBL.rahmen(p, opts.knapp ? 700 : 2200) : ""; if (bl) { L.push(bl); }
    if (p.schwerpunkte && p.schwerpunkte.length) { L.push("SCHWERPUNKTE: " + p.schwerpunkte.join("; ")); }
    var ss = p.studienseite; if (ss && ss.ja === true && ss.titel) { L.push("STUDIENGANG LAUT SEITE DER HOCHSCHULE (" + (ss.host || "") + "): " + ss.titel + (ss.auszug ? " – " + String(ss.auszug).slice(0, opts.knapp ? 220 : 420) : "")); }
    L.push("ZITIERWEISE: " + PROFILE[p.profil_id].name + (PROFILE[p.profil_id].offiziell || (p.regeln && p.regeln.length) ? "" : " (im Fach üblich, noch nicht mit der Hochschule abgeglichen)") + (p.schreibweise ? " · SCHREIBWEISE: " + p.schreibweise : ""));
    if (opts.begriffe && opts.begriffe.length) { L.push("GRUNDBEGRIFFE IM FACH (aus dem geladenen Grundwissen): " + opts.begriffe.slice(0, opts.knapp ? 10 : 18).join(", ")); }
    if (p.regeln && p.regeln.length) { L.push(p.regeln.some(function (r) { return r.blatt; }) ? "VORGABEN (von den Blättern der Lehrperson und aus dem Leitfaden; gehen immer vor):" : "VORGABEN AUS DEM LEITFADEN DER HOCHSCHULE (gehen immer vor):"); for (i = 0; i < p.regeln.length && i < (opts.knapp ? 6 : 14); i++) { L.push("- " + p.regeln[i].name + ": " + String(p.regeln[i].zeig).slice(0, opts.knapp ? 90 : 160)); } }
    var ha = haltung(p, opts.knapp); if (ha) { L.push(ha); }
    if (typeof HWP !== "undefined" && HWP.stilText(z)) { L.push(HWP.stilText(z)); }
    if (typeof HWG !== "undefined" && HWG.festText(z)) { L.push(HWG.festText(z)); }
    if (z.vorlieben && z.vorlieben.length) {
      L.push("GELERNTE VORLIEBEN:"); for (i = 0; i < z.vorlieben.length; i++) { L.push("- " + z.vorlieben[i].regel); }
    }
    if (!opts.sparsam && z.stilprofil && z.stilprofil.kurz) { L.push("STIL: " + z.stilprofil.kurz); }
    var fertig = []; for (i = 0; i < z.projekte.length; i++) {
      if (z.projekte[i].status === "fertig") { fertig.push("„" + z.projekte[i].titel + "“: " + z.projekte[i].kernaussage); }
    }
    if (fertig.length && !opts.sparsam) { L.push("FERTIGE PROJEKTE: " + fertig.join(" | ")); }
    if (pr) {
      L.push("AKTUELLES PROJEKT: „" + pr.titel + "“ (" + typName(pr.typ) + ")" + (pr.thema ? " · Thema: " + pr.thema : "") +
        (pr.werk ? " · Werk: " + pr.werk : "") + (pr.frist ? " · Frist: " + de(pr.frist) : ""));
      var off = offene(pr), namen = []; for (i = 0; i < off.length; i++) { namen.push(off[i].name); }
      if (namen.length) { L.push("NOCH OFFEN (nur die Person kann es liefern): " + namen.join("; ")); }
    }
    if (!opts.sparsam && maxG > 0) {
      var g = []; for (i = Math.max(0, z.gedanken.length - maxG); i < z.gedanken.length; i++) {
        if (!pr || !z.gedanken[i].projekt || z.gedanken[i].projekt === pr.nr) { g.push("- " + z.gedanken[i].thema + ": " + z.gedanken[i].text); }
      }
      if (g.length) { L.push("GEDANKENARCHIV (wörtliche Aussagen der Person):"); L = L.concat(g); }
    }
    return L.join("\n");
  }
  // Systemtext fuer eine KI. opts.budget (Zeichen) kuerzt zuerst das Gedankenarchiv, dann die Regeln.
  function systemText(z, pr, opts) {
    opts = opts || {};
    var o = { quellen: opts.quellen, datenbank: opts.datenbank, kurz: opts.kurz, neu: z.profil.erfahrung === "neu" };
    var stufen = [12, 4, 0], t = "";
    for (var i = 0; i < stufen.length; i++) {
      t = "REGELN:\n- " + regeln(o).join("\n- ") + "\n\nWAS DU ÜBER DIE PERSON WEISST (nur das, nichts dazuerfinden):\n" +
        kontext(z, pr, { sparsam: opts.sparsam, maxGedanken: stufen[i] });
      if (!opts.budget || t.length <= opts.budget) { return t; }
      if (i === 0) { o.kurz = true; }
    }
    return t.slice(0, opts.budget);
  }
  function auftrag(z, pr) {
    return "Nutze den Skill für wissenschaftliches Arbeiten (TARAMAX, früher HOMEWORK). Arbeite an diesem Projekt im Forschungsmodus: Quellen live prüfen, nichts erfinden, " +
      "offene Bausteine bei mir erfragen.\n\n" + kontext(z, pr) + "\n\nMeine tragbare Zentrale folgt:\n\n" + exportMd(z);
  }

  return { VERSION: VERSION, BAUSTEINE: BAUSTEINE, PROFILE: PROFILE, profilFinden: profilFinden, neueZentrale: neueZentrale,
    neuesProjekt: neuesProjekt, projekt: projekt, offene: offene, luecken: luecken, wissen: wissen, typName: typName, de: de,
    exportMd: exportMd, importMd: importMd, vollbeleg: vollbeleg, kurzbeleg: kurzbeleg, text: text, liste: liste,
    systemText: systemText, auftrag: auftrag, kontext: kontext, haltung: haltung, kernKriterien: kernKriterien, regeln: regeln, nachname: nachname, mitInitialen: mitInitialen, MARKE_A: MARKE_A };
})();
if (typeof module !== "undefined") { module.exports = HW; }

