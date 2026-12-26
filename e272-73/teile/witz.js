/* Witz: Warum ist eine Zeile komisch? Zwei Wege.
   1. Ohne Internet: W.lies sucht in der Zeile nach bekannten Kniffen (Fallhöhe, schiefer Vergleich, Übertreibung, Doppelsinn, Selbstironie, Pointe am Ende).
      Das ist Mustersuche, kein Verstehen. Es sagt ehrlich nur, was es findet.
   2. Mit KI: W.WISSEN geht bei jedem Schreib-Auftrag mit. W.erklaerAuftrag lässt die KI erklären, warum etwas zündet, und schärfere Fassungen vorschlagen.
   Aus dem, was dem Nutzer gefällt, zählt W.profil seinen Humor zusammen. Das geht ab dann bei jedem Auftrag mit. */
(function (root) {
  "use strict";
  var W = {}, M = root.Methode;
  W.KNIFFE = { fall: "Fallhöhe", vergleich: "schiefer Vergleich", gross: "Übertreibung", doppel: "Doppelsinn", selbst: "Selbstironie", alltag: "Alltag, den jeder kennt", derb: "derbe Ansage" };
  W.KURZ = "WITZ: Die Pointe steht am Ende der Zeile. Großes Getue trifft auf kleinen Alltag. Ein genaues, unerwartetes Bild schlägt jedes große Wort.";
  W.WISSEN = "SO FUNKTIONIERT WITZ IM RAP:\n" +
    "- Fallhöhe: großes Getue trifft auf kleinen Alltag. Erst die Boss-Pose, dann der Pfandbon.\n" +
    "- Erwartung brechen: Der Anfang der Zeile baut etwas auf, das letzte Wort kippt es. Die Pointe steht ganz hinten.\n" +
    "- Schiefer Vergleich: „wie“ plus ein Bild, mit dem keiner rechnet, das aber genau passt.\n" +
    "- Übertreibung bis ins Absurde, aber mit einem genauen Detail (Marke, Ort, Uhrzeit, Zahl).\n" +
    "- Doppelsinn: ein Wort, das zwei Sachen heißt, und beide stimmen.\n" +
    "- Selbstironie: sich selbst kleiner machen, als der Gegner es erwartet.\n" +
    "- Wiedererkennen: Dinge, die jeder kennt und keiner ausspricht (Amt, Hausflur, Elternabend, Gruppenchat).\n" +
    "- Frech ja, aber so, dass man lachen darf: gegen den ausgedachten Gegner, gegen Angeber und gegen sich selbst, nie gegen Schwächere.\n" +
    "Ein Witz zündet nur, wenn man ihn sofort versteht. Nichts erklären, keine Füllzeile ohne Bild.";
  var POSE = "boss|bosse|könig|king|kaiser|legende|gott|chef|imperium|thron|villa|palast|rolex|benz|ferrari|lambo|porsche|bentley|maybach|million|millionen|millionär|milliarde|champagner|kaviar|gold|krone|star|held|macht|yacht|jet|privatjet|elite|präsident|baron|pate|mafia|gangster|kartell|ghetto|block|bühne|stadion|platin|diamant|diamanten|limousine|bodyguard|anwalt|konzern|vorstand|rapgott|macher|weltmeister|champion|sieger|imperator|herrscher",
    KLEIN = "pfand|pfandbon|pfandflasche|leergut|aldi|lidl|penny|netto|discounter|kassenzettel|payback|mutti|mudda|mama|oma|opa|bausparvertrag|nudelsalat|kartoffelsalat|tupperdose|tupper|brotdose|butterbrot|mettbrötchen|filterkaffee|thermoskanne|socken|hausschuhe|pantoffeln|jogginghose|bademantel|dackel|rentner|rollator|sparkasse|dispo|mahnung|schufa|kiosk|hausflur|treppenhaus|fahrradkeller|amt|bürgeramt|jobcenter|wartezimmer|dixi|kegelbahn|schrebergarten|kleingarten|gartenzaun|gartenzwerg|bushaltestelle|monatskarte|dosenbier|sperrmüll|kleinanzeigen|biotonne|wäscheständer|mikrowelle|ravioli|toast|toastbrot|wlan|gruppenchat|elternabend|heizdecke|kaffeefahrt|nebenkosten|hausmeister|waschküche|wühltisch|rabattmarke|kassenbon|stützstrümpfe|kreuzworträtsel|schonbezug|dauercamper|vereinsheim|kleingeld|bollerwagen|blockflöte|kurzarbeit|mehrwegbecher|bausparer|fußmatte|gästeklo|tiefkühlpizza|dosenravioli|fertigsuppe|leberwurst|senfglas|eierbecher",
    PECH = "pleite|verpennt|verschlafen|verkackt|versagt|verloren|vergessen|blamiert|peinlich|schwach|heule|heul|flenne|kaputt|arbeitslos|durchgefallen|sitzengeblieben|abgelehnt|verlaufen|ausgesperrt|verschuldet|abgebrannt|allein|single|müde|faul|feige|zittere|stolper|stolpere",
    DOPPEL = "bank|schloss|ton|kiefer|strauß|leiter|birne|hahn|blatt|note|noten|zug|schlange|flügel|absatz|decke|gericht|pony|steuer|ball|kette|bar|schein|scheine|strom|netz|maus|mäuse|fliege|bremse|schimmel|tau|tor|mutter|nagel|bahn|platte|karte|karten|stich|scheibe|kohle|kies|moos|kröten|asche|schotter|knete|stoff|gras|schnee|pulver|teig|eier|nüsse|pfeife|flasche|lappen|gurke|wurst|käse|senf|quark|braten|zucker|linie|linien|rolle|feder|schale|fall|läufer|bauer|dame|kreuz|zelle|wahl|hering|erde|kater|löffel|ohren|auflage|anlage|umzug|absage|schlag|takt|satz|punkt|punkte|strich|zeile|blüte|blüten|ladung|akte|akt|lager|masse|preis|sitzung|strafe|anzeige|verfahren",
    MASSLOS = "tausend|tausende|hundert|million|millionen|milliarde|milliarden|nie|niemals|immer|ewig|jeder|jeden|alle|allen|komplett|unendlich|weltweit|galaxie|universum|weltall|jahrhundert|jahrtausend|größte|größter|größten|krasseste|krassester|härteste|härtester|schlimmste|dümmste|dümmster|lauteste|letzte|ganze stadt|ganze land|ganze welt|ganzen block",
    DERB = "arsch|scheiße|scheiß|kacke|pisse|fotze|wichser|hurensohn|bastard|penner|opfer|lappen|pimmel|schwanz|fick|ficke|fickt|ficken|kotze|kotzt|furz|furzt|drecks|mistkerl|vollidiot|arschloch";
  function re(l) { return new RegExp("(?:^|[^a-zäöüß])(" + l + ")(?![a-zäöüß])", "i"); }
  function teil(l) { return new RegExp("(" + l.split("|").filter(function (x) { return x.length > 4; }).join("|") + ")", "i"); }
  var R = { pose: re(POSE), klein: re(KLEIN), kleinTeil: teil(KLEIN), pech: re(PECH), doppel: re(DOPPEL), masslos: re(MASSLOS), derb: teil(DERB), wie: /(?:^|\s)(wie\s+(?:ein|eine|einen|einem|einer|der|die|das|den|dem|nen|ne|n|mein\w*|dein\w*|sein\w*|bei|in|auf|im|vom|beim|nach|zwei|drei|\d+|[A-ZÄÖÜ])|als ob|als wär\w*|als hätt\w*|so\s+\w+,?\s+dass)/, ich: /(?:^|[^a-zäöüß])(ich|mich|mir|mein\w*)(?![a-zäöüß])/i, zahl: /\d{3,}|\d+\s*(?:uhr|euro|cent|grad|prozent|promille|kilo|meter|jahre)/i };
  function treffer(r, t) { var m = r.exec(t); return m ? m[1] : ""; }
  /* Welche Kniffe stecken in dem Text? { punkte, kniffe: [{ k, wort }], hinten } */
  W.lies = function (text) {
    var t = String(text || "").replace(/\s+/g, " ").trim(), k = [], pose = treffer(R.pose, t), klein = treffer(R.klein, t) || treffer(R.kleinTeil, t), w = t.split(" "), ende = w.slice(-3).join(" "), x;
    if (!t) { return { punkte: 0, kniffe: [], hinten: false }; }
    if (pose && klein) { k.push({ k: "fall", wort: pose + " trifft " + klein }); } else if (klein) { k.push({ k: "alltag", wort: klein }); }
    if ((x = R.wie.exec(t))) { k.push({ k: "vergleich", wort: x[1].replace(/\s+/g, " ") }); }
    if ((x = treffer(R.masslos, t)) || (x = treffer(R.zahl, t))) { k.push({ k: "gross", wort: x }); }
    if ((x = treffer(R.doppel, t))) { k.push({ k: "doppel", wort: x }); }
    if (R.ich.test(t) && ((x = treffer(R.pech, t)) || (klein && !pose && (x = klein)))) { k.push({ k: "selbst", wort: x }); }
    if ((x = treffer(R.derb, t))) { k.push({ k: "derb", wort: x }); }
    var hinten = !!(treffer(R.klein, ende) || treffer(R.kleinTeil, ende) || treffer(R.doppel, ende) || (M && M.bildhaft && M.bildhaft(w.slice(-2).join(" ")) && w.length > 2)), p = 0;
    k.forEach(function (e) { p += e.k === "fall" ? 3 : e.k === "derb" || e.k === "alltag" ? 1 : 2; }); if (hinten && k.length) { p += 1; }
    return { punkte: p, kniffe: k, hinten: hinten };
  };
  /* In einfachen Worten: Was sehe ich darin? */
  W.sag = function (text) {
    var e = W.lies(text), l = e.kniffe.filter(function (x) { return x.k !== "derb"; }); if (!l.length) { return e.kniffe.length ? "Derb, aber einen Witz sehe ich darin noch nicht. Es fehlt ein Bild, das keiner erwartet." : "Einen Witz sehe ich darin noch nicht. Ich erkenne aber nur bekannte Muster."; }
    return "Das sehe ich darin: " + l.map(function (x) { return W.KNIFFE[x.k] + " (" + x.wort + ")"; }).join(", ") + "." + (e.hinten ? " Das Bild steht am Ende, da zündet es am besten." : "");
  };
  /* Sein Humor: Welche Kniffe stecken in dem, was ihm gefällt? { n, top: [{ k, name, zahl }] } */
  W.profil = function (texte) {
    var z = {}, n = 0; (texte || []).forEach(function (t) { var e = W.lies(t); if (!e.kniffe.length) { return; } n++; e.kniffe.forEach(function (x) { z[x.k] = (z[x.k] || 0) + 1; }); });
    var top = Object.keys(z).map(function (k) { return { k: k, name: W.KNIFFE[k], zahl: z[k] }; }).sort(function (a, b) { return b.zahl - a.zahl; });
    return { n: n, von: (texte || []).length, top: top };
  };
  W.satz = function (p) { var t = (p.top || []).filter(function (x) { return x.zahl >= 2; }).slice(0, 3); return p.n >= 4 && t.length ? "SEIN HUMOR (gezählt an dem, was ihm gefällt): vor allem " + t.map(function (x) { return x.name; }).join(", ") + "." : ""; };
  /* Die KI erklärt, warum etwas zündet, und schärft nach */
  W.erklaerAuftrag = function (text, o) {
    o = o || {}; var e = W.lies(text);
    return "Ein deutscher Hobby-Rapper zeigt dir das hier:\n„" + String(text).slice(0, 400) + "“\n\n" + W.WISSEN + "\n\n" + (e.kniffe.length ? "DIE MUSTERSUCHE FAND: " + e.kniffe.map(function (x) { return W.KNIFFE[x.k] + " (" + x.wort + ")"; }).join(", ") + ". Das kann falsch sein, prüf es selbst.\n" : "") + (o.humor ? o.humor + "\n" : "") + "STIL: " + (o.stil || "") + "\n" + (o.regeln || "") +
      "\n\nSag ehrlich und kurz, in einfachen Worten:\nWARUM: ein bis zwei Sätze. Was ist daran witzig, und welcher Kniff ist es? Ist es nicht witzig, sag das und sag, was fehlt.\nBESSER 1: eine schärfere Fassung. Das Reimende bleibt gleich.\nBESSER 2: eine ganz andere Fassung mit demselben Reimende.\nGenau diese drei Zeilen, sonst nichts.";
  };
  W.liesErklaer = function (antwort) {
    var aus = { warum: "", besser: [] }; String(antwort || "").replace(/[*_`#]/g, "").split("\n").forEach(function (l) { var m; if ((m = /^\s*WARUM\s*:\s*(.+)$/i.exec(l))) { aus.warum = m[1].trim(); } else if ((m = /^\s*BESSER\s*\d?\s*:\s*(.+)$/i.exec(l))) { var t = m[1].replace(/^[„"»]|[“"«]$/g, "").trim(); if (t) { aus.besser.push(t); } } });
    if (!aus.warum) { aus.warum = String(antwort || "").replace(/[*_`#]/g, "").split("\n").filter(function (l) { return l.trim(); })[0] || ""; } aus.warum = aus.warum.slice(0, 400); aus.besser = aus.besser.slice(0, 2); return aus;
  };
  /* Für den Freestyle-Song: erst eine komische Grundidee */
  W.themaAuftrag = function (o) {
    o = o || {};
    return "Ein deutscher Hobby-Rapper will einen Song und überlässt dir das Thema. Denk dir eine komische Grundidee aus, die einen ganzen Song trägt.\n\n" + W.WISSEN + "\n\n" + (o.humor ? o.humor + "\n" : "") + "STIL: " + (o.stil || "") + "\n" + (o.regeln || "") + (o.schon && o.schon.length ? "\nDIESE THEMEN HATTE ER SCHON, nimm etwas anderes: " + o.schon.join(" · ") : "") +
      "\n\nDie Idee lebt von Fallhöhe: einer nimmt etwas Kleines aus dem Alltag todernst. Antworte nur mit dem Thema in höchstens 10 Wörtern, ohne Anführungszeichen. Eine Zeile.";
  };
  W.liesThema = function (antwort) { var l = String(antwort || "").replace(/[*_`#„“"»«]/g, "").split("\n").map(function (x) { return x.replace(/^\s*(?:thema|idee)\s*:\s*/i, "").trim(); }).filter(function (x) { return x.length > 3; })[0] || ""; return l.split(" ").slice(0, 14).join(" ").replace(/[.!]+$/, "").slice(0, 120); };
  /* ---------- Erfinden: Zwei Welten kreuzen. In der Forschung heißt das „kombinatorische Kreativität“: Neues entsteht, wenn zwei bekannte Dinge zusammenkommen, die sonst nie zusammen stehen.
     Jede Runde kreuzt ein anderes Paar von Welten. Was schon dran war, kommt erst wieder, wenn alle durch sind. So wird es nicht zwanzigmal dieselbe Idee. */
  W.WELTEN = ["Kiosk und Späti", "Amt und Behörde", "Kleingarten", "Baumarkt", "Zahnarzt", "Kreisliga-Fußball", "Kreuzfahrt", "Elternabend", "Campingplatz", "Fitnessstudio", "Schlagerparty", "Ritterburg", "Tierpark", "Supermarktkasse", "Autobahnraststätte", "Raumfahrt", "Schützenfest", "Wochenmarkt", "Freibad", "Großraumbüro", "Kegelverein", "Fahrschule", "Altersheim", "Imbissbude", "Flohmarkt", "Hausmeisterdienst", "Kirmes", "Wartezimmer", "Bundesjugendspiele", "Kaffeefahrt", "Western", "Piratenschiff", "Märchenwald", "Oper", "Bauernhof", "Bahnhof", "Möbelhaus", "Waschsalon", "Schrottplatz", "Dorfdisco"];
  W.POSEN = ["Gangster-Boss", "Rap-König", "Millionär", "Geheimagent", "Mafia-Pate", "Weltmeister", "Kriegsherr", "Superstar", "Kartell-Chef", "Feldherr"];
  /* Das nächste Paar: eine große Pose, eine kleine Welt. schon = Liste der Welten, die dran waren (wird hier fortgeschrieben). */
  W.paar = function (schon, zufall) {
    var r = zufall || Math.random, frei = W.WELTEN.filter(function (w) { return schon.indexOf(w) < 0; }); if (!frei.length) { schon.length = 0; frei = W.WELTEN.slice(); }
    var welt = frei[Math.floor(r() * frei.length)], pose = W.POSEN[Math.floor(r() * W.POSEN.length)]; schon.push(welt); return { welt: welt, pose: pose };
  };
  W.erfinderZusatz = function (paar) {
    return "\n\nERFINDER-RUNDE. Kreuze zwei Welten, die sonst nie zusammen stehen: " + paar.pose + " trifft " + paar.welt + ". Nimm Dinge, Orte und Wörter aus der zweiten Welt und sag sie mit dem Ernst der ersten.\n" +
      "Erlaubt und erwünscht: Neuschöpfungen. Zusammengesetzte Wörter, die es so noch nicht gibt, die aber jeder sofort versteht (wie Pfandbon-Baron oder Dixi-Dynastie). Auch Kofferwörter aus zwei Wörtern.\n" +
      "Der Klang muss trotzdem Silbe für Silbe stimmen. Kein Wort nur wegen des Klangs: Jeder Vorschlag muss ein Bild machen.";
  };
  root.Witz = W; if (typeof module === "object" && module.exports) { module.exports = W; }
})(typeof window !== "undefined" ? window : globalThis);
