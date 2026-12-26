
/* TARAMAX – Steuerzentrale. Die interne Instanz, die alles regelt. Sie ist kein Sprachmodell, sondern rechnet nach festen, offenen Regeln:
   1. Sie erkennt die Aufgabe hinter einer Frage (rechnen, nachschlagen, Quellen, schreiben, abwaegen …).
   2. Sie entscheidet den Weg: TARAMAX allein (Kern), eine KI (Sprachzentrum), erst Datenbank und dann KI, Rat mehrerer KIs oder das Team.
   3. Sie waehlt je Aufgabe die KI, die sich bei genau dieser Art Aufgabe bewaehrt hat (gelernt aus Antworten, Ausfaellen, Belegpruefung und deinen Bewertungen).
   4. Sie prueft, ob eine Antwort aus dem eingebauten Wissen wirklich zur Frage passt, und sagt es offen, wenn nicht.
   5. Sie merkt sich, was du willst (z. B. oefter ausfuehrlich, bei Sachfragen immer mit Belegen) und passt die Entscheidungen an.
   Alles bleibt auf diesem Geraet (Speicher-Schluessel homework.steuer.v1) und laesst sich ansehen und zuruecksetzen. Keine Netzabfragen. */
var HWS = (function () {
  "use strict";
  var KEY = "homework.steuer.v1";
  var D = { HWN: typeof HWN !== "undefined" ? HWN : null };
  var U = { speicher: null, jetzt: function () { return Date.now(); } };
  function leer() { return { version: 1, ki: {}, kern: {}, wahl: {}, mehr: {}, protokoll: [], seit: 0, rollen: {}, geschmack: { gut: [], schlecht: [] } }; }
  var S = leer();

  var AUFGABEN = {
    rechnen: "Rechnen und Planen", pruefen: "Prüfen", quelle: "Quelle prüfen", zitieren: "Zitieren", fuehren: "Durchs Projekt führen", gespraech: "Kurzes Gespräch",
    wissen: "Begriffe und Regeln", sachfrage: "Sachfragen zum Fach", recherche: "Literatur suchen", schreiben: "Texte schreiben und umformulieren",
    abwaegen: "Abwägen und vergleichen", frei: "Freie Fragen", brainstorm: "Brainstorming", ideen: "Ideen finden"
  };
  var WEGE = { kern: "TARAMAX selbst", schnell: "eine KI", belege: "Datenbank, dann KI mit Belegprüfung", rat: "Rat mehrerer KIs", team: "Team (Entwurf, Kritik, Schlussfassung)", schmiede: "Ideen-Schmiede (getrennt denken, kreuzen, Turnier)" };

  // ------------------------------------------------------------------ Speicher
  function speicher() {
    if (U.speicher) { return U.speicher; }
    return { lies: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
      schreib: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} } };
  }
  function laden() {
    try { var r = JSON.parse(speicher().lies() || "null"); if (r && r.version === 1) { S = leer(); for (var k in r) { S[k] = r[k]; } } } catch (e) { S = leer(); }
    if (!S.seit) { S.seit = U.jetzt(); }
    return S;
  }
  function sichern() { speicher().schreib(JSON.stringify(S)); }
  function zuruecksetzen() { S = leer(); S.seit = U.jetzt(); sichern(); }

  function norm(s) { return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[éè]/g, "e").replace(/[^a-z0-9]+/g, " ").replace(/^\s+|\s+$/g, ""); }

  // ------------------------------------------------------------------ 1 Aufgabe erkennen
  var ART_ZU = { zeitplan: "rechnen", gliederung: "rechnen", frist: "rechnen", textpruefung: "pruefen", fragestellung_pruefen: "pruefen", quelle: "quelle", zitiermuster: "zitieren",
    projekt: "fuehren", fragestellung: "fuehren", brainstorm: "brainstorm", selbst: "gespraech", gruss: "gespraech", zweck: "gespraech", recherche: "recherche" };
  var SCHREIBEN = /^(bitte )?(schreib|schreibe|formulier|formuliere|verfass|verfasse|entwirf|entwerfe|erstell|erstelle|umformulier|paraphrasier|kurz|kurze|fass|fasse|uberarbeite|verbesser|verbessere)\w*\b/;
  var SCHREIB_DING = /\b(text|einleitung|fazit|kapitel|absatz|abschnitt|zusammenfassung|abstract|essay|expose|entwurf|satz|satze|gliederungspunkt|schluss|hauptteil|uberleitung|mail|email)\b/;
  var SACH = /\b(studien|studie|forschung|forschungsstand|forschungslage|belegt|nachgewiesen|evidenz|wirkt|wirken|wirkung|wirksam|ursache|ursachen|folgen|statistik|statistiken|zahlen|daten|empirisch|untersuchung|untersuchungen|befund|befunde|theorie|theorien|ansatz|ansatze|modell|konzept|definition von|was sagt|laut)\b/;
  var ABWAEGEN = /\b(vor und nachteile|vorteile und nachteile|pro und contra|pro und kontra|besser|schlechter|vergleich|vergleiche|vergleichen|unterschied zwischen|welche methode|welcher ansatz|lohnt sich|sinnvoll|abwagen|einschatzung)\b/;
  var IDEEN = /\b(ideen?|einfall|einfalle|inspiration|brainstorm\w*|thema (finden|suchen)|themenidee\w*|ein thema|welches thema|fragestellung (finden|entwickeln)|forschungsfrage (finden|entwickeln)|blickwinkel|perspektive\w*|originell\w*|kreativ\w*|genial\w*|uberrasch\w*|ungewohnlich\w*|querdenk\w*|neuer ansatz|anderer ansatz|woruber (konnte|soll|kann) ich|was (konnte|kann|soll) ich (untersuchen|erforschen|machen)|wie konnte ich das (angehen|anders))\b/;
  function aufgabe(text, kern) {
    var n = norm(text), art = kern ? kern.art : "";
    if (IDEEN.test(n) && (!ART_ZU[art] || art === "fragestellung" || art === "brainstorm") && !/^(was ist|was sind|was bedeutet|was heisst)\b/.test(n)) { return "ideen"; }
    if (ART_ZU[art]) { return ART_ZU[art]; }
    if ((SCHREIBEN.test(n) && (SCHREIB_DING.test(n) || n.split(" ").length > 6)) || /\b(schreib\w*|formulier\w*|verfass\w*)\b.{0,30}\b(fur mich|mir)\b/.test(n) || /\bfur mich (schreiben|formulieren|machen|verfassen)\b/.test(n) ||
      (/\b(schreib\w*|formulier\w*|verfass\w*)\b/.test(n) && /\b(referat|hausarbeit|arbeit|text|aufsatz|essay|einleitung|fazit|kapitel|bachelorarbeit|masterarbeit|vortrag)\b/.test(n) && /\b(kannst|konntest|kann|bitte|mach)\b/.test(n))) { return "schreiben"; }
    if (art === "wissen" && kern.passtFrage !== false) { return "wissen"; }
    if (ABWAEGEN.test(n)) { return "abwaegen"; }
    if (SACH.test(n)) { return "sachfrage"; }
    return "frei";
  }

  // ------------------------------------------------------------------ 2 Passt die Antwort des Kerns? (sonst offen sagen)
  /* ctx: wie fuer HWN.antworte. Gibt die Antwort des Kerns zurueck – unveraendert, wenn sie passt; sonst ehrlich markiert. */
  function kernPruefen(text, kern, ctx) {
    if (ctx && !ctx.kiDa && kern && !ART_ZU[kern.art] && aufgabe(text, kern) === "schreiben") {
      return { art: "schreiben", sicher: true, vorrang: false, eintraege: [], aktion: null, zustand: null,
        text: (ctx.ausfall ? "Ganze Texte schreibe ich nicht allein. Deine Arbeit soll ja sowieso von dir sein." : "Ganze Texte schreibe ich nicht allein – dafür braucht es eine KI. Und deine Arbeit soll ja von dir sein.") + "\n\nIch helfe dir aber Schritt für Schritt: Thema, Frage, Bücher und Texte finden, Plan bis zur Abgabe, und am Ende prüfe ich deinen Text." + (ctx.ausfall ? "" : " Wenn ich auch beim Formulieren helfen soll, schreib „KI einschalten“."),
        knoepfe: ctx.artefakt || ctx.ausfall ? [{ titel: "Wie geht es weiter?", tun: "frage", wert: "Wie geht es weiter?" }] : [{ titel: "KI einschalten", tun: "frei" }, { titel: "Wie geht es weiter?", tun: "frage", wert: "Wie geht es weiter?" }] };
    }
    if (!kern || kern.art !== "wissen" || !D.HWN || !D.HWN.passt) { return kern; }
    var p = D.HWN.passt(text, kern.text);
    kern.passtFrage = p.passt; kern.fehlt = p.fehlt;
    if (p.passt) { return kern; }
    var u = D.HWN.unbekannt(text, ctx);
    kern.sicher = false;
    var worte = (p.fehltWort || []).filter(function (w) { return w.length > 3 && !/^(sachen|sache|dinge|ding|zeug|html|datei|app|hier|kram)$/i.test(w); });
    kern.text = worte.length && worte.length <= 2 ? u.text.replace(/^Das weiß ich nicht sicher/, "Zu „" + worte.join("“ und „") + "“ weiß ich nichts Sicheres") : u.text; kern.knoepfe = (u.knoepfe || []).slice(); kern.eintraege = [];      // nichts Themenfremdes zeigen: lieber offen sagen, dass es nicht sicher ist
    if (ctx && !ctx.kiDa && ctx.geraetKI) { kern.knoepfe.push({ titel: "KI auf diesem Gerät einrichten", tun: "ki" }); }
    return kern;
  }

  // ------------------------------------------------------------------ Geschmack: welche Denkrollen und Ideen gefallen dieser Person?
  var ROLLEN_ALLE = ["querdenker", "fremd", "umkehrer", "kind", "praktiker"];
  function rollenWahl() {
    var r = S.rollen || (S.rollen = {}), werte = ROLLEN_ALLE.map(function (id) { var c = r[id] || { gut: 0, schlecht: 0 }; return { id: id, q: (c.gut + 1) / (c.gut + c.schlecht + 2) }; });
    werte.sort(function (a, b) { return b.q - a.q; });
    var wahl = [werte[0].id, werte[1].id], rest = werte.slice(2);
    wahl.push(rest[Math.floor(Math.random() * rest.length)].id);          // eine Rolle zum Ausprobieren: so bleibt es ueberraschend
    return wahl;
  }
  function geschmack() { var g = S.geschmack || { gut: [], schlecht: [] }; return { gut: g.gut.slice(-3), schlecht: g.schlecht.slice(-3) }; }
  function geschmackLernen(sieger, gut, idee) {
    if (!S.rollen) { S.rollen = {}; } if (!S.geschmack) { S.geschmack = { gut: [], schlecht: [] }; }
    (sieger || []).forEach(function (id) { var c = S.rollen[id] || (S.rollen[id] = { gut: 0, schlecht: 0 }); if (gut) { c.gut++; } else { c.schlecht++; } });
    var kurz = String(idee || "").replace(/^💡\s*/, "").split("\n")[0].slice(0, 140);
    if (kurz) { var l = gut ? S.geschmack.gut : S.geschmack.schlecht; l.push(kurz); while (l.length > 5) { l.shift(); } }
    sichern();
  }

  // ------------------------------------------------------------------ 3 Lernen: wie gut ist welche KI bei welcher Aufgabe?
  function zelle(aufg, id) { var a = S.ki[aufg] || (S.ki[aufg] = {}); return a[id] || (a[id] = { gut: 0, schlecht: 0, ms: 0, n: 0 }); }
  function summe(id) {
    var z = { gut: 0, schlecht: 0, n: 0 };
    for (var a in S.ki) { var c = S.ki[a][id]; if (c) { z.gut += c.gut; z.schlecht += c.schlecht; z.n += c.n; } }
    return z;
  }
  /* Erfolgsquote mit vorsichtigem Anfangswert (Beta-Verteilung mit 1 zu 1): wenige Beobachtungen bewegen wenig. Bei unter drei
     Beobachtungen fuer diese Aufgabe zaehlt die Erfahrung der KI mit allen Aufgaben. */
  function quote(aufg, id) {
    var c = (S.ki[aufg] || {})[id], s = summe(id);
    var g = c && c.gut + c.schlecht >= 3 ? c : s;
    return { wert: (g.gut + 1) / (g.gut + g.schlecht + 2), gut: g.gut, schlecht: g.schlecht, eigene: !!(c && c.gut + c.schlecht >= 3) };
  }
  function punkte(aufg, v) {
    var q = quote(aufg, v.id), c = (S.ki[aufg] || {})[v.id], p = (v.staerke || 2.5) + 2 * (q.wert - 0.5);
    if (c && c.n >= 2 && c.ms / c.n > 45000) { p -= 0.3; }          // auffallend langsam bei dieser Aufgabe
    return p;
  }
  /* Ordnet die verfuegbaren KIs fuer eine Aufgabe. Eine von Hand bevorzugte KI bleibt vorn. */
  function ordner(aufg, pin) {
    return function (liste) {
      var l = liste.slice(), pos = {};
      l.forEach(function (v, i) { pos[v.id] = i; });
      l.sort(function (a, b) {
        if (pin && (a.id === pin) !== (b.id === pin)) { return a.id === pin ? -1 : 1; }
        var d = punkte(aufg, b) - punkte(aufg, a);
        return Math.abs(d) > 0.05 ? d : pos[a.id] - pos[b.id];
      });
      return l;
    };
  }
  /* Ergebnis einer KI merken. ok: hat geantwortet (schwaches Signal, halb gezaehlt); Ausfall zaehlt voll. */
  function lerne(aufg, id, ok, ms) {
    if (!aufg || !id || id === "kern") { return; }
    var c = zelle(aufg, id);
    if (ok) { c.gut += 0.5; c.n++; c.ms += ms || 0; } else { c.schlecht += 1; }
    sichern();
  }
  /* Belegpruefung durch TARAMAX: falsche Verweise oder fremde Quellen zaehlen gegen die KI, saubere Belege fuer sie. */
  function lerneBelege(aufg, id, pruefung) {
    if (!aufg || !id || !pruefung) { return; }
    var c = zelle(aufg, id);
    if (pruefung.ungueltig.length || pruefung.fremdeQuellen.length) { c.schlecht += 1; } else if (pruefung.zitiert.length) { c.gut += 0.5; }
    sichern();
  }
  /* Deine Bewertung: zaehlt doppelt. Beim Kern merkt sich die Steuerzentrale, ob seine Antworten fuer diese Aufgabe reichen. */
  function bewerte(aufg, id, gut) {
    if (!aufg) { return; }
    if (!id || id === "kern") { var k = S.kern[aufg] || (S.kern[aufg] = { gut: 0, schlecht: 0 }); if (gut) { k.gut++; } else { k.schlecht++; } }
    else { var c = zelle(aufg, id); if (gut) { c.gut += 2; } else { c.schlecht += 2; } }
    sichern();
  }
  /* „Ausfuehrlicher“ gedrueckt: Die Antwort des Kerns hat nicht gereicht. */
  function mehrGewuenscht(aufg) { if (aufg) { S.mehr[aufg] = (S.mehr[aufg] || 0) + 1; sichern(); } }
  /* Von Hand eine Antwortart gewaehlt: ab zweimal fuer dieselbe Aufgabe wird das zur Vorliebe. */
  function merkeWahl(aufg, weg) {
    if (!aufg || !WEGE[weg] || weg === "kern") { return; }
    var w = S.wahl[aufg] || (S.wahl[aufg] = {}); w[weg] = (w[weg] || 0) + 1; sichern();
  }
  function vorliebe(aufg) {
    var w = S.wahl[aufg], best = "", n = 1;
    for (var k in (w || {})) { if (w[k] > n) { best = k; n = w[k]; } }
    return best;
  }
  /* Reicht der Kern bei dieser Aufgabe? Nein, wenn du mindestens zweimal „ausfuehrlicher“ wolltest oder seine Antworten oefter schlecht als gut bewertet hast. */
  function kernReicht(aufg) {
    var k = S.kern[aufg] || { gut: 0, schlecht: 0 }, m = S.mehr[aufg] || 0;
    return m + k.schlecht - k.gut < 2;
  }

  // ------------------------------------------------------------------ 4 Entscheiden
  /* lage: { modus: "auto"|"schnell"|"belege"|"rat"|"team", kiAnzahl, datenbank, brain, pin, staerkeBeste }
     Ergebnis: { aufgabe, weg, grund, auto, ordnen } */
  function plane(text, kern, lage) {
    lage = lage || {};
    var aufg = lage.brain ? "brainstorm" : aufgabe(text, kern), ki = lage.kiAnzahl || 0, db = !!lage.datenbank, weg = "kern", grund = "", vl;
    var plan = { aufgabe: aufg, aufgabeName: AUFGABEN[aufg] || aufg, auto: lage.modus === "auto" || !lage.modus };
    if (!plan.auto) {
      if (!lage.still) { merkeWahl(aufg, lage.modus); }
      plan.weg = lage.modus; plan.grund = "Von dir gewählt: " + WEGE[lage.modus] + ".";
    } else if (!ki && db && (aufg === "recherche" || aufg === "sachfrage")) {
      weg = "belege"; grund = "Ohne KI: TARAMAX sucht selbst in der Literaturdatenbank und zeigt dir echte, geprüfte Treffer.";
    } else if (!ki) {
      weg = "kern";
      grund = aufg === "recherche" && db ? "Literatursuche: TARAMAX fragt die Datenbank selbst." : "Keine KI verbunden – TARAMAX antwortet selbst.";
    } else if (lage.brain) {
      weg = "schnell"; grund = "Brainstorming: Die KI stellt Rückfragen, deine Antworten landen wörtlich im Gedankenarchiv.";
    } else if (aufg === "rechnen" || aufg === "pruefen" || aufg === "quelle" || aufg === "zitieren" || aufg === "fuehren" || aufg === "gespraech") {
      weg = "kern";
      grund = { rechnen: "Rechnen kann TARAMAX selbst genauer als jede KI.", pruefen: "Feste Prüfregeln: TARAMAX prüft selbst, gleiche Eingabe, gleiches Ergebnis.",
        quelle: "Quellen prüft TARAMAX selbst in den Datenbanken – keine KI rät mit.", zitieren: "Das Muster rechnet die Zitierhilfe aus deinem Profil.",
        fuehren: "Durch dein Projekt führt TARAMAX selbst, Schritt für Schritt.", gespraech: "Dafür braucht es keine KI." }[aufg];
    } else if (aufg === "ideen" && lage.knapp) {
      /* Kostenlose Zugaenge lassen nur wenige Fragen pro Minute und Tag zu: von selbst nur EINE Frage an die KI, mehr nur auf Wunsch („gründlich“) */
      weg = "schnell"; grund = "Ideen-Aufgabe: eine KI antwortet, weil dein kostenloser Zugang nur wenige Fragen zulässt. Schreib „gründlich“ dazu, dann arbeiten mehrere zusammen.";
    } else if (aufg === "ideen") {
      weg = "schmiede"; grund = "Ideen-Aufgabe: Mehrere KI-Köpfe denken getrennt in ungewöhnlichen Rollen, eine strenge Jury kreuzt die besten Ideen, lässt sie im Turnier antreten und schärft den Sieger.";
    } else if (aufg === "wissen" && kernReicht(aufg)) {
      weg = "kern"; grund = "Steht sicher im eingebauten Wissen – ohne Internet beantwortet. Mehr Tiefe: „Ausführlicher“.";
    } else if ((vl = vorliebe(aufg)) && (vl !== "rat" || ki >= 2) && (vl !== "belege" || db)) {
      weg = vl; grund = "Du hast bei „" + AUFGABEN[aufg] + "“ öfter „" + WEGE[vl] + "“ gewählt – das macht die Steuerzentrale jetzt von selbst.";
    } else if (aufg === "wissen") {
      weg = "schnell"; grund = "Du wolltest hier öfter mehr als das eingebaute Wissen – deshalb formuliert jetzt eine KI, gestützt auf das geprüfte Grundwissen.";
    } else if (aufg === "recherche" || aufg === "sachfrage") {
      if (db) { weg = "belege"; grund = (aufg === "recherche" ? "Literatursuche" : "Sachfrage") + ": erst geprüfte Treffer aus der Datenbank, dann schreibt die KI nur daraus – TARAMAX prüft jeden Verweis."; }
      else { weg = "schnell"; grund = "Sachfrage – in dieser Ansicht ist die Datenbank gesperrt, deshalb antwortet die KI ohne Belege. Prüfe Aussagen selbst."; }
    } else if (aufg === "schreiben") {
      weg = ki >= 2 && !lage.knapp ? "team" : "schnell";
      grund = weg === "team" ? "Schreibauftrag: Eine KI entwirft, eine zweite kritisiert, dann die Schlussfassung." : lage.knapp ? "Schreibauftrag: eine KI schreibt, weil dein kostenloser Zugang nur wenige Fragen zulässt. Schreib „gründlich“ dazu, dann liest eine zweite gegen." : "Schreibauftrag: eine KI schreibt. Mit einer zweiten KI würde die Steuerzentrale gegenlesen lassen.";
    } else if (aufg === "abwaegen") {
      weg = ki >= 2 && !lage.knapp ? "rat" : "schnell";
      grund = weg === "rat" ? "Abwägungsfrage: Mehrere KIs antworten unabhängig, Widersprüche werden als unsicher markiert." : lage.knapp ? "Abwägungsfrage: eine KI antwortet, weil dein kostenloser Zugang nur wenige Fragen zulässt. Mit „frag mehrere KIs“ bilden mehrere einen Rat." : "Abwägungsfrage: eine KI antwortet. Mit zwei KIs würde die Steuerzentrale einen Rat bilden.";
    } else if (kern && kern.passtFrage === false) {
      weg = "schnell"; grund = "Im eingebauten Wissen nur teilweise gefunden – die KI antwortet, gestützt auf das passende Grundwissen.";
    } else {
      weg = "schnell"; grund = "Freie Frage: Dafür braucht es eine KI.";
    }
    if (plan.auto) { plan.weg = weg; plan.grund = grund; }
    plan.ordnen = ordner(aufg, lage.pin);
    if (!lage.still) {
      S.protokoll.unshift({ zeit: U.jetzt(), aufgabe: aufg, weg: plan.weg, auto: plan.auto });
      S.protokoll = S.protokoll.slice(0, 30);
      sichern();
    }
    return plan;
  }
  /* Satz zur gewaehlten KI, fuer die Anzeige unter der Antwort. */
  function kiGrund(aufg, v) {
    if (!v) { return ""; }
    var q = quote(aufg, v.id), n = Math.round(q.gut + q.schlecht);
    if (n < 2) { return v.name + " – noch wenig Erfahrung, gewählt nach geschätzter Stärke."; }
    return v.name + " – bewährt " + (q.eigene ? "bei dieser Art Aufgabe" : "insgesamt") + ": " + Math.round(q.wert * 100) + " % (aus " + n + (n === 1 ? " Beobachtung)." : " Beobachtungen).");
  }

  // ------------------------------------------------------------------ 5 Bericht: was die Steuerzentrale gelernt hat
  function bericht(verbindungen) {
    var namen = {}, zeilen = [], a, id;
    (verbindungen || []).forEach(function (v) { namen[v.id] = v.name; });
    for (a in AUFGABEN) {
      var best = null, bestQ = -1, n = 0;
      for (id in (S.ki[a] || {})) {
        var c = S.ki[a][id], q = (c.gut + 1) / (c.gut + c.schlecht + 2); n += c.gut + c.schlecht;
        if (c.gut + c.schlecht >= 1 && q > bestQ) { bestQ = q; best = id; }
      }
      var k = S.kern[a], vl = vorliebe(a), m = S.mehr[a] || 0;
      if (!best && !k && !vl && !m) { continue; }
      zeilen.push({ aufgabe: a, name: AUFGABEN[a], beste: best ? (namen[best] || best) : "", quote: best ? Math.round(bestQ * 100) : null, beobachtungen: Math.round(n),
        vorliebe: vl ? WEGE[vl] : "", kernReicht: kernReicht(a), mehr: m, kern: k || null });
    }
    var zaehl = {}; S.protokoll.forEach(function (p) { zaehl[p.weg] = (zaehl[p.weg] || 0) + 1; });
    return { zeilen: zeilen, protokoll: S.protokoll.slice(0, 8), wege: zaehl, seit: S.seit, AUFGABEN: AUFGABEN, WEGE: WEGE };
  }


  // ------------------------------------------------------------------ 6 Steuern per Chat: was die Person an der App aendern will (rein rechnend, Ausfuehrung macht die Oberflaeche)
  var ZIELE = [
    ["quellen", "seite", /\b(quellen|quelle|zitierhilfe|quellenprufer|literaturliste)\b/], ["zeitplan", "baustein", /\b(zeitplan|zeitplanung|zeitplaner|etappen)\b/],
    ["gliederung", "baustein", /\b(gliederung|gliederungshelfer|kapitelplan)\b/], ["pruefer", "baustein", /\b(zwischenprufer|prufer|textprufung|korrektur|text prufen)\b/],
    ["wissen", "baustein", /\b(grundwissen|wissen|lexikon|begriffe)\b/], ["gedanken", "baustein", /\b(gedanken|gedankenarchiv|notizen|ideen)\b/],
    ["brainstorm", "baustein", /\b(brainstorm\w*)\b/], ["rat", "baustein", /\b(grosser rat|grossen rat|rat der kis|rat)\b/], ["mitnehmen", "baustein", /\b(mitnehmen|daten sichern|sicherung|backup|export\w*)\b/], ["uni", "baustein", /\b(blatter vom prof|blatt vom prof|meine uni)\b/],
    ["ki", "baustein", /\b(ki verbindungen?|ki einstellungen|verbindungen)\b/], ["projekte", "baustein", /\b(projekte|projektliste)\b/], ["projekt", "seite", /\b(mein projekt|projekt)\b/],
    ["ich", "seite", /\b(profil|einstellungen|mein name)\b/], ["start", "seite", /\b(start|startseite|anfang|home)\b/], ["bereiche", "seite", /\b(bereiche|ubersicht|alle bereiche|alles)\b/]
  ];
  function ziel(n) { for (var i = 0; i < ZIELE.length; i++) { if (ZIELE[i][2].test(n)) { return { id: ZIELE[i][0], art: ZIELE[i][1] }; } } return null; }
  var JA = /^(ja|jaa|jo|jep|jup|yes|klar|ok|okay|gerne|gern|mach|mach das|mach es|machs|bitte|sicher|passt|genau|unbedingt|auf jeden fall|einverstanden|na klar|logo|warum nicht)\b/;
  var NEIN = /^(nein|ne|nee|no|noe|lieber nicht|nicht|spater|abbrechen|stopp|stop|lass|lass es|lass mal|vergiss es|auf keinen fall)\b/;
  function jaNein(text) { var n = norm(text); if (n.split(" ").length > 6) { return ""; } return JA.test(n) ? "ja" : (NEIN.test(n) ? "nein" : ""); }
  var TYP = [["forschung", /\b(eigene forschung|fachartikel|zeitschriftenartikel|aufsatz|paper|sachbuch|fachbuch)\b/], ["bachelorarbeit", /\bbachelor\w*/], ["masterarbeit", /\bmaster\w*/], ["dissertation", /\b(doktorarbeit|dissertation|promotion)\b/], ["expose", /\bexpos\w*/],
    ["werkreflexion", /\bwerkreflexion\w*/], ["referat", /\breferat\w*/], ["hausarbeit", /\b(hausarbeit|seminararbeit|essay)\w*/]];
  function typVon(n) { for (var i = 0; i < TYP.length; i++) { if (TYP[i][1].test(n)) { return TYP[i][0]; } } return ""; }
  /* Liest einen Steuerbefehl. lage: { heute, projekt (laufendes), datumAus (Funktion) }. Ergebnis null = kein Befehl, normal antworten. */
  function befehl(text, lage) {
    lage = lage || {};
    var roh = String(text || "").replace(/^\s+|\s+$/g, ""), n = norm(roh), z, m;
    if (!n || n.split(" ").length > 30) { return null; }
    if (n.split(" ").length <= 16 && /\b(was kann (das|die app|work ?max|man hier|ich hier|das ding|das programm)|wie geht das( hier)?|wie funktioniert (das|die app|work ?max)( hier)?)\b/.test(n) && !/\b(zitier\w*|quelle\w*|gliederung|fussnote\w*)\b/.test(n)) { return { tun: "hilfe" }; }
    if (n.split(" ").length <= 7 && /^(hilfe|was kann ich hier( machen| tun)?|wie funktioniert (das|die app|work max)|was kann ich (alles )?(sagen|fragen|machen)|wie bediene ich (das|dich))\b/.test(n)) { return { tun: "hilfe" }; }
    if (/^(weiss nicht|weis nicht|weiss ich nicht|keine ahnung|kp|egal|hm+|hmm+|ahh?|naja|mal sehen|keine idee|keine ahnung was|ich weiss nicht)$/.test(n)) { return { tun: "unklar" }; }
    // Datenschutz, Impressum, Daten loeschen, Alter
    if (n.split(" ").length <= 14 && (/\b(datenschutz\w*|impressum|dsgvo|privatsphare)\b/.test(n) || /\b(wo|wohin)\b.{0,30}\b(meine )?daten\b/.test(n) || /\b(wer|was)\b.{0,20}\b(sieht|liest|bekommt|speichert)\b.{0,20}\b(meine|meinen|mein)\b/.test(n))) { return { tun: "datenschutz", impressum: /\bimpressum\b/.test(n) }; }
    if (n.split(" ").length <= 10 && /\b(losch\w*|entfern\w*|vernicht\w*)\b/.test(n) && /\b(alle|alles|meine daten|mein konto|meine sachen|komplett)\b/.test(n) && !/\b(projekt|gedanke\w*|quelle\w*|vorschlag)\b/.test(n)) { return { tun: "allesloeschen" }; }
    if (n.split(" ").length <= 14 && /\bich bin (\d{1,2}|zwolf|dreizehn|vierzehn|funfzehn|elf|zehn)( jahre( alt)?)?\b/.test(n) && /\b(darf|kann|erlaubt|alt genug|benutzen|nutzen)\b/.test(n)) { return { tun: "alter" }; }
    if ((m = /^losung( zu ubung (\d+))?$/.exec(n))) { return { tun: "loesung", nr: m[2] ? +m[2] : 0 }; }
    // Gefuehle: Angst, Stress, Ueberforderung
    if (n.split(" ").length <= 18 && /\b(angst|panik|uberfordert|uberforderung|verzweifelt|schaff (das|es) nicht|keinen plan|keine motivation|blockade|blockiert|heulen|weinen)\b/.test(n)) { return { tun: "mut" }; }
    // Uebung zum Zitieren
    if (n.split(" ").length <= 10 && /\b(ubung|uben|quiz|aufgabe zum uben|test mich|teste mich|abfragen)\b/.test(n)) { return { tun: "uebung" }; }
    // Schrift groesser / kleiner
    if (n.split(" ").length <= 9 && /\b(schrift|text|buchstaben|alles)\b/.test(n) && /\b(klein|zu klein|so klein|grosser|gross|groesser|lesen kann ich nicht|schlecht lesen)\b/.test(n) && !/\b(kleiner)\b/.test(n)) { return { tun: "schrift", mehr: true }; }
    if (n.split(" ").length <= 9 && /\b(schrift|buchstaben)\b/.test(n) && /\b(kleiner|zu gross|normal)\b/.test(n)) { return { tun: "schrift", mehr: false }; }
    if (/^(ki|kis|die ki) (nochmal|noch mal|erneut|wieder) (versuchen|probieren)$/.test(n)) { return { tun: "kineu" }; }
    // Warum antwortet die KI nicht?
    if (n.split(" ").length <= 12 && /\b(ki|kis|kunstliche intelligenz|internet ki)\b/.test(n) && (/\b(geht nicht|funktioniert nicht|antwortet nicht|kaputt|nicht da|weg|warum nicht|keine antwort|ausgefallen|offline)\b/.test(n) || /^(warum|wieso|weshalb)\b.*\b(geht|antwortet|funktioniert|klappt)\b.*\bnicht\b/.test(n))) { return { tun: "kistatus" }; }
    if (/^(schwarm )?test ?bericht( speichern| herunterladen| exportieren)?$|^(schwarm|ai rmy|airmy) (bericht|export|testbericht)$/.test(n)) { return { tun: "testbericht" }; }
    // Kuerzer / ausfuehrlicher antworten (wird als Vorliebe an jede KI gegeben)
    if (n.split(" ").length <= 6 && /^(bitte )?(kurzer|kurz|knapper|weniger text|zu viel text|zu lang|zu lange|viel zu lang|kurzer bitte|kurzere antworten|antworte kurzer|fass dich kurz|nicht so lang|nicht so viel text)( bitte)?$/.test(n)) { return { tun: "kurz", an: true }; }
    if (n.split(" ").length <= 6 && /^(bitte )?(ausfuhrlicher|langer|mehr details|genauer|antworte ausfuhrlicher|wieder normal|normal lang)( antworten)?( bitte)?$/.test(n)) { return { tun: "kurz", an: false }; }
    // Zur Startseite
    if (n.split(" ").length <= 6 && /^(zuruck|geh zuruck|bring mich)?\s*(zur|zu der|auf die|zum)?\s*(startseite|start|home|anfang|hauptseite|ubersicht)( bitte)?$/.test(n) || /^(chat )?(schliessen|schliess|zumachen|zu machen)$/.test(n)) { return { tun: "startseite" }; }
    // Ueberblick: was habe ich schon gemacht?
    if (n.split(" ").length <= 10 && /^(was (hab|habe) ich (bis jetzt|bisher|schon|so) (alles )?(gemacht|geschafft|erledigt|gesammelt)|wo stehe ich|wie weit bin ich|mein stand|zeig mir meinen stand|uberblick|gib mir einen uberblick)\b/.test(n)) { return { tun: "ueberblick" }; }
    // Verbesserungsvorschlag fuer TARAMAX selbst
    m = /^\s*(?:mein\s+)?(?:verbesserungs)?(?:vorschlag|feedback|kritik|wunsch an work ?max|fehler(?:meldung)?)\s*[:–-]\s*([\s\S]{3,})$/i.exec(roh);
    if (m) { return { tun: "vorschlag", text: m[1].replace(/^\s+|\s+$/g, "") }; }
    m = /^\s*(?:mein\s+)?(?:verbesserungs)?(?:vorschlag|feedback|kritik)\s+(?!(?:für|fur|fuer|zu|zur|zum|von|über|uber)\b)([\s\S]{6,})$/i.exec(roh);
    if (m && n.split(" ").length >= 3) { return { tun: "vorschlag", text: m[1].replace(/^\s+|\s+$/g, "") }; }
    if (n.split(" ").length <= 10 && (/\b(verbesserungsvorschlag\w*|feedback (geben|schicken|senden)|vorschlag (machen|fur die app|fur work max)|fehler melden|bug melden|problem melden)\b/.test(n) || /^(feedback|vorschlag|verbesserungsvorschlag)$/.test(n))) { return { tun: "vorschlag", text: "" }; }
    // Eigenes Konto verbinden: Google (Gemini) oder OpenRouter
    if (/\bgemini\b/.test(n) && /\b(schlussel|key|direkt)\b/.test(n)) { return { tun: "gemini" }; }
    if (/\b(google|gmail|gemini)\b/.test(n) && /\b(verbind\w*|verknupf\w*|koppel\w*|anmeld\w*|einloggen|einrichten|nutzen|konto|account|schlussel|key)\b/.test(n) && n.split(" ").length <= 14) { return { tun: "google" }; }
    if (/\b(konto|google|openrouter|schlussel)\b/.test(n) && /\b(trennen|trenne|loschen|losche|entfernen|entferne|abmelden|weg)\b/.test(n) && n.split(" ").length <= 10) { return { tun: "trennen" }; }
    if (/\bopenrouter\b/.test(n) && n.split(" ").length <= 14) { return { tun: "openrouter" }; }
    if (/\b(welche|andere|mehr|alle|verschiedene) kis?\b/.test(n) && /\b(verbind\w*|nutzen|auswahl\w*|aussuchen|wahlen|zugriff|haben)\b/.test(n) && n.split(" ").length <= 14) { return { tun: "kiwahl" }; }
    if (/\b(pro tag|am tag|taglich|jeden tag|pro woche|wie viel zeit|wie lange (hab|habe) ich|schaff ich das|reicht die zeit)\b/.test(n) && n.split(" ").length <= 14) { return { tun: "zeitplan" }; }
    if (/\b(installier\w*|home ?bildschirm|homescreen|startbildschirm|als app|app symbol|aufs handy|offline)\b/.test(n) && n.split(" ").length <= 14) { return { tun: "installieren" }; }
    // Speichern und Sicherung: Wo bleiben meine Sachen?
    if (/\b(sicherung|backup)\b/.test(n) && /\b(laden|einfugen|einspielen|wiederherstell\w*|zuruckhol\w*|offnen|offne|kopier\w*|machen|mach|erstell\w*|export\w*)\b/.test(n)) { return { tun: "oeffne", id: "mitnehmen" }; }
    if ((/\b(speicher\w*|gespeichert|sichern|sicherung\w*|absicher\w*|backup|datenverlust)\b/.test(n) && !/\b(gedanke\w*|gedanken|notiz\w*|zitat\w*|quelle\w*|idee\w*)\b/.test(n)) ||
      /\bwo (sind|bleiben|landen) meine (daten|sachen|projekte|notizen|texte)\b/.test(n) || /\b(ist|sind|geht|gehen) (alles|das|meine \w+|mein \w+) (weg|verloren)\b/.test(n)) { return { tun: "speichern", online: /\b(online|cloud|google|drive)\b/.test(n) || /\banderen? (gerat|handy|computer|laptop|pc)\b/.test(n) }; }
    // Neues Projekt – auch in Alltagssprache: „Ich muss was ueber Dinos schreiben“
    var alltag = /^(?:(?:hilfe|hallo|hi|hey|also|okay|ok|ja|na|du|bitte|achso|oh mann|man|mann)\s+){0,3}(ich|wir) (muss|musst|mussen|soll|sollen|will|mochte|mochten|habe|hab|hab ne|habe eine|hab eine|schreibe|schreib|halte|mache|darf) .{0,60}\b(schreiben|machen|vorbereiten|halten|erstellen|ausarbeiten|hausarbeit|referat|bachelorarbeit|masterarbeit|doktorarbeit|expose|facharbeit|projektarbeit|seminararbeit|vortrag|aufsatz)\b/.test(n) && !/\?\s*$/.test(roh);
    if (alltag) {
      var ma = /(?:^|\s)(?:über|ueber|zu|zum thema|zum|zur|uber)\s+(.{2,80}?)(?:\s+(?:schreiben|machen|vorbereiten|halten|erstellen|ausarbeiten|für|fuer|bis|abgabe)\b|[,.!;]|$)/i.exec(roh);
      var mw = !ma && /\b(?:rausfinden|herausfinden|erforschen|untersuchen|wissen|verstehen)\s*,?\s+((?:wie|warum|wieso|weshalb|ob|was|welche\w*|wann|wo)\s+.{3,90}?)\s*[.?!]?$/i.exec(roh);
      if (mw) { ma = [mw[0], mw[1].charAt(0).toUpperCase() + mw[1].slice(1)]; }
      return { tun: "projekt", typ: typVon(n) || (/\b(vortrag|referat)\b/.test(n) ? "referat" : "") || (/\b(schule|klasse|lehrer|lehrerin)\b/.test(n) ? "hausarbeit" : ""), titel: ma ? ma[1].replace(/^\s+|\s+$/g, "").replace(/^(die|den|das|der)\s+/i, function (x) { return x; }) : "", frist: lage.datumAus ? lage.datumAus(roh, lage.heute) : "" };
    }
    // Neues Projekt
    if (/\b(neues|neue|neuen|weiteres|weitere)\b.{0,30}\b(projekt|hausarbeit|bachelorarbeit|masterarbeit|arbeit|referat|expose|werkreflexion|doktorarbeit)\b/.test(n) || /\b(projekt|arbeit) (anlegen|erstellen|starten|beginnen)\b/.test(n) || /^leg\w* .*\bprojekt\b.* an$/.test(n)) {
      var titel = "", mt = /(?:[:–-]|(?:^|\s)(?:über|ueber|uber|zu|zum thema|zum|zur|namens|mit dem titel|titel|thema)(?=\s))\s*[„"»]?([^„"»“”«]{3,120}?)[“”"«]?\s*(?:[,.;]|\b(?:abgabe|frist|bis|deadline)\b|$)/i.exec(roh.replace(/^[^:]*?\b(projekt|hausarbeit|bachelorarbeit|masterarbeit|arbeit|referat|exposé|expose|werkreflexion|doktorarbeit)\b/i, ""));
      if (mt) { titel = mt[1].replace(/^\s+|\s+$/g, ""); if (/^leg/.test(n)) { titel = titel.replace(/\s+an$/, ""); } }
      if (/^(schreiben|machen|erstellen|anfangen|beginnen|starten|anlegen|tun)$/i.test(titel)) { titel = ""; }
      return { tun: "projekt", typ: typVon(n), titel: titel, frist: lage.datumAus ? lage.datumAus(roh, lage.heute) : "" };
    }
    // Abgabe des laufenden Projekts eintragen
    if (lage.projekt && /\b(meine|die|unsere|der)?\s*(abgabe|frist|deadline|abgabetermin)\b.{0,20}\b(ist|am|bis|wird|verschoben|liegt|endet)\b/.test(n) && lage.datumAus) {
      var d = lage.datumAus(roh, lage.heute); if (d) { return { tun: "frist", frist: d }; }
    }
    // Zitierweise
    if (/\b(zitierweise|zitierstil|zitiere|zitieren|belege|belegen|stil)\b/.test(n) && /\b(nutze|nimm|nehme|stell|stelle|umstellen|andern|ander|wechsel|wechsle|will|mochte|soll|brauche|auf|mit|in)\b/.test(n)) {
      var pid = /\bapa\b|\bklammer/.test(n) ? "apa7-de" : (/\bhawk\b/.test(n) ? "hawk-sag" : (/\bhbk\b/.test(n) ? "hbk-bs-ikw" : (/\bfussnote/.test(n) ? "fussnote-de" : "")));
      if (pid) { return { tun: "zitierweise", id: pid }; }
    }
    if (/\b(apa|harvard|fussnoten?)\b/.test(n) && /\b(nutze|nutzen|nehme|nehmen|will|mochte|soll|brauche|bitte|umstellen|mit|auf)\b/.test(n) && n.split(" ").length <= 10) {
      return { tun: "zitierweise", id: /\bfussnote/.test(n) ? "fussnote-de" : "apa7-de" };
    }
    // Name
    if ((m = /^(?:nenn mich|ich heisse|mein name ist|sag)\s+([a-zäöüß][\wäöüß -]{1,40}?)(?: zu mir)?[.!]?$/i.exec(roh))) { return { tun: "name", name: m[1].replace(/\s+zu mir$/i, "") }; }
    // KI einschalten / ausschalten
    if (/\b(ki|kis|internet ki|freie ki|kunstliche intelligenz|sprachmodell)\b/.test(n) && /\b(einschalten|anschalten|aktivieren|verbinden|dazuholen|nutzen|an|ein)\b/.test(n) && !/\b(aus|ausschalten|nicht)\b/.test(n) && n.split(" ").length <= 8) { return { tun: "ki_an" }; }
    if (/\b(freie ki|internet ki|ki)\b/.test(n) && /\b(ausschalten|abschalten|deaktivieren|aus)\b/.test(n) && n.split(" ").length <= 8) { return { tun: "ki_aus" }; }
    // Baustein entfernen / ausblenden
    var weg = /\b(entfern\w*|losch\w*|ausblend\w*|blend\w* .*\baus|weg|raus|deaktivier\w*|schalt\w* .*\baus|brauch\w* .*\bnicht( mehr)?|will .*\bnicht( mehr)?|verstecke?)\b/.test(n);
    var dazu = /\b(bau\w* .*\bein|einbau\w*|fug\w* .*\bhinzu|hinzufug\w*|aktivier\w*|schalt\w* .*\b(an|ein)|hol\w* .*\b(dazu|her)|richte .*\bein|einrichten)\b/.test(n);
    var oeffnen = /^(offne|offnen|offen|zeig|zeige|zeigt|geh|gehe|wechsel|wechsle|bring|bringe|navigier\w*|zu|zum|zur|nach)\b/.test(n) || /\b(offnen|offne|anzeigen|aufrufen|aufmachen)\b/.test(n);
    z = ziel(n);
    if (z && weg && z.art === "baustein") { return { tun: "baustein", id: z.id, an: false }; }
    if (z && oeffnen) { return { tun: "oeffne", id: z.id }; }
    if (z && dazu && z.art === "baustein" && n.split(" ").length <= 12) { return { tun: "baustein", id: z.id, an: true }; }
    if (/\b(aufraumen|weniger (knopfe|sachen|fenster|kram))\b/.test(n) || (n.split(" ").length <= 8 && /\b(einfacher|ubersichtlicher|zu viel|zu viele|zu voll|vereinfach\w*)\b/.test(n) && !/\b(text|antwort\w*|lesen|schreib\w*|erklar\w*|versteh\w*|kind|kinder)\b/.test(n))) { return { tun: "aufraeumen" }; }
    return null;
  }
  /* Woertliche Zusaetze, mit denen die Person die Antwortart fuer EINE Frage bestimmt („mit Belegen“, „frag mehrere KIs“). */
  function zusatz(text) {
    var n = norm(text);
    if (/\b(mit (belegen|quellen|literatur)|belegt bitte|mit nachweis\w*)\b/.test(n)) { return "belege"; }
    if (/\b(frag (mehrere|alle|verschiedene) kis|mehrere kis|rat der kis|zweite meinung)\b/.test(n)) { return "rat"; }
    if (/\b(grundlich|grundliche|ganz genau|mit gegenlesen|mit kritik)\b/.test(n)) { return "team"; }
    return "";
  }

  return { U: U, laden: laden, sichern: sichern, zuruecksetzen: zuruecksetzen, nutze: function (d) { for (var k in d) { D[k] = d[k]; } },
    aufgabe: aufgabe, kernPruefen: kernPruefen, plane: plane, ordner: ordner, lerne: lerne, lerneBelege: lerneBelege, bewerte: bewerte, mehrGewuenscht: mehrGewuenscht,
    kernReicht: kernReicht, vorliebe: vorliebe, rollenWahl: rollenWahl, geschmack: geschmack, geschmackLernen: geschmackLernen, quote: quote, kiGrund: kiGrund, bericht: bericht, befehl: befehl, zusatz: zusatz, jaNein: jaNein, typVon: typVon, AUFGABEN: AUFGABEN, WEGE: WEGE, daten: function () { return S; } };
})();
if (typeof module !== "undefined") { module.exports = HWS; }
