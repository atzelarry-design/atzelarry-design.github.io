/* Bausatz: seine Methode als Rechenweg. Das Reimwort wird in Stücke geteilt (Nu-del | sa-lat). Für jedes Stück sucht das Ohr echte Wörter,
   die genauso klingen: gleiche Silbenzahl, gleiche Vokale, gleiche Betonung. Aus den Stücken entstehen Baupläne („Kugel“ + „am“ + „Start“).
   Den Klang liefert also die Rechnung. Für den Sinn sorgt danach die KI oder der Mensch. Am Ende prüft das Ohr jede fertige Wortgruppe noch einmal. */
(function (root) {
  "use strict";
  var B = {}, O = root.Ohr, MERK = {}, MERKZAHL = 0, WORT = null;
  /* Häufige Vornamen aus Beispielsätzen: taugen nicht als Baustein */
  var NAMEN = /^(tom|toms|maria|marias|mary|john|johannes|peter|hans|paul|anna|jim|bob|bill|ken|jack|sam|ben|max|jan|tim|bobby|betty|jane|kate|mike|nick|dan|ted|fred|george|james|frank|mark|jones|smith|alex|ali|lisa|laura|emma|judy|nancy|alice|linda|susan|sarah|sara|david|daniel|thomas|michael|martin|karl|carl|fritz|otto|klaus|claus|jackson|brown|green|miller|taylor|white|black|king|young|yoko|taro|hanako|naoko|kenji|ziri|yanni|skura|sami|layla|fadil|dania|boston|london|paris|berlin|tokio|tokyo|york|china|japan|amerika|england|kyoto|osaka|chicago|australien|frankreich|deutschland|italien|spanien|mr|mrs|ms|dr|the|you|and|that|what|this|with|have|your|are|for|not|was|but|his|her|she|him|they|them|there|where|when|who|why|how|all|can|out|one|get|got|yes|okay|ok|oh|ah|hey|yeah|nee|hm|na)$/;
  function klein(w) { return w.toLowerCase().replace(/[^a-zäöüß]/g, ""); }
  /* Aus Beispielsätzen lernen, welche Wörter es im echten Gebrauch gibt. So fliegen fremde Namen und Tippfehler aus den Kästen. listen: Liste von Satzlisten. */
  B.lerne = function (listen) {
    WORT = {}; var n = 0;
    listen.forEach(function (liste) { (liste || []).forEach(function (satz) {
      var w = String(satz).split(/[\s,;:.!?…"„“»«()]+/), i, k; for (i = 0; i < w.length; i++) { k = klein(w[i]); if (k) { WORT[k] = (WORT[k] || 0) + 1; n++; } }
    }); }); return n;
  };
  B.gelernt = function () { return !!WORT; };
  /* Ein Wort gilt als bekannt, wenn es in den Beispielsätzen steht oder im großen Wörterbuch weit vorn (bekannt(f) hängt diese zweite Quelle ein). */
  var AUCH = null; B.bekannt = function (f) { AUCH = f; };
  B.kennt = function (w) { var k = klein(w); return !WORT || ((WORT[k] >= 2 || (AUCH && AUCH(k))) && !NAMEN.test(k)); };
  function silben(w) { var s = MERK[w]; if (s) { return s; } s = O.silben(w); if (MERKZAHL < 40000) { MERK[w] = s; MERKZAHL++; } return s; }
  function grob(w) { var m = w.match(/[aeiouäöüy]+/gi); return m ? m.length : 0; }
  /* In welchen Fächern des Wortschatzes kann ein Stück liegen? Ein schwaches „e“ am Ende zählt je nach Wort als eigener Vokal oder als Murmellaut. */
  B.faecher = function (Ts) {
    var l = Ts[Ts.length - 1], aus = [O.fach(Ts)];
    if (Ts.length > 1 && l.k !== "H" && (l.q === "e" || l.q === "ə" || l.q === "ɐ")) { var a = O.fach([Ts[Ts.length - 2]]) + "ə", b = O.fach([{ q: "e", k: "U" }]); [a, b].forEach(function (f) { if (aus.indexOf(f) < 0) { aus.push(f); } }); }
    return aus;
  };
  /* Wörter für ein Stück. hol(fach) liefert die Wörter eines Fachs, häufige zuerst. */
  B.stueck = function (Ts, hol, o) {
    o = o || {}; var n = Ts.length, aus = [], da = {}, tief = o.tief || 7000, max = o.max || 36, kitt = !!o.kitt;
    B.faecher(Ts).forEach(function (f) {
      var liste = hol(f, n) || [], bis = Math.min(liste.length, tief), i, w, g, C, m, st;
      for (i = 0; i < bis; i++) {
        w = liste[i]; if (w.length < 2 || w.indexOf(" ") >= 0 || w.indexOf("-") >= 0) { continue; } g = grob(w); if (g !== n) { continue; }
        C = silben(w); if (C.length !== n || !B.kennt(w)) { continue; }
        var schief = false, x; for (x = 0; x < n; x++) { if (n > 1 && Ts[x].k !== "H" && Ts[x].k !== "N" && (Ts[x].q === "e" || Ts[x].q === "ə" || Ts[x].q === "ɐ") && C[x].k === "H") { schief = true; } if ((Ts[x].k === "H" || Ts[x].k === "N") && C[x].k === "S") { schief = true; } } if (schief) { continue; }
        m = O.messen(Ts, C, n); if (!m) { continue; } st = O.stufe(m.note); if (!st || st > (kitt ? 3 : 2)) { continue; }
        var k = w.toLowerCase(); if (da[k]) { continue; } da[k] = 1; aus.push({ t: w, note: m.note, platz: i, rang: kitt ? -i : m.note - Math.log(i + 2) * 5 });
      }
    });
    aus.sort(function (a, b) { return b.rang - a.rang; }); return aus.slice(0, max);
  };
  function teilungen(n) { var aus = [], a, b; for (a = 1; a < n; a++) { if (a <= 4 && n - a <= 4) { aus.push([a, n - a]); } for (b = 1; a + b < n; b++) { if (a <= 4 && b <= 3 && n - a - b <= 4) { aus.push([a, b, n - a - b]); } } } return aus; }
  /* Alle Baupläne für ein Reimziel. T: Silben des Ziels, n: wie viele von hinten reimen sollen. Ergebnis: [{teile:[2,2], kaesten:[[{t,note}], …], guete}] */
  B.plaene = function (T, n, hol, o) {
    o = o || {}; n = Math.min(n, T.length, 6); if (n < 2) { return []; }
    var Ts = T.slice(-n), merk = {}, aus = [];
    function kasten(i, j, letzter) { var k = i + "-" + j + (letzter ? "!" : ""); if (!merk[k]) { merk[k] = B.stueck(Ts.slice(i, j), hol, { max: o.max || 36, tief: j - i === 1 ? 600 : o.tief, kitt: j - i === 1 && !letzter }); } return merk[k]; }
    teilungen(n).forEach(function (t) {
      var p = 0, kaesten = [], ok = true, guete = 0; t.forEach(function (len, x) { var k = kasten(p, p + len, x === t.length - 1); if (k.length < 3) { ok = false; } kaesten.push(k); guete += Math.min(k.length, 20) + (len > 1 ? 6 : 0); p += len; });
      if (ok) { aus.push({ teile: t, kaesten: kaesten, guete: guete / t.length - (t.length === 3 ? 3 : 0) }); }
    });
    aus.sort(function (a, b) { return b.guete - a.guete; }); return aus.slice(0, o.plaene || 4);
  };
  /* Gehört eine Wortgruppe zu einem Bauplan? (für die Statistik und für Tests) */
  B.passt = function (plan, text) { var w = String(text).toLowerCase().replace(/[^a-zäöüß ]/g, "").split(" ").filter(Boolean); return w.length === plan.kaesten.length && w.every(function (x, i) { return plan.kaesten[i].some(function (k) { return k.t.toLowerCase() === x; }); }); };
  /* Wortpaare ohne KI (30.12., Anstoß aus Geminis „ReimBaum“, neu gebaut): Es werden nur Muster gebaut, die im Deutschen einen Sinn ergeben können.
     Tunwort + Richtung („warten drauf“), Steigerung + Tunwort („lauter rufen“), Hauptwort + Zustand („Gabel parat“), Hauptwort + Tunwort („Kuchen klauen“). Den Klang prüft das Ohr. */
  function menge(t) { return t.split(" "); }
  var TUN = menge("warten starten raten braten baden laden schaden waten sagen fragen tragen schlagen jagen klagen wagen nagen graben haben fahren sparen zahlen malen mahlen strahlen prahlen lachen machen wachen krachen packen hacken knacken kacken backen tanzen platzen kratzen schwatzen fallen knallen ballern lallen hassen fassen passen lassen prassen naschen waschen quatschen klatschen latschen tratschen parken harken schnarchen arbeiten schalten halten falten spalten leben geben kleben schweben beben heben reden treten beten kneten gehen stehen sehen drehen flehen nehmen lesen essen fressen messen stressen pressen retten wetten betteln klettern denken lenken schenken senken kellnern rennen pennen flennen kennen brennen trennen nennen lernen feiern steuern meinen weinen scheinen greifen pfeifen schleifen bleiben schreiben treiben reiben leihen schreien zeigen steigen schweigen streiten reiten leiten gleiten heizen reizen liegen fliegen kriegen siegen biegen wiegen lieben schieben sieben riechen kriechen spielen zielen schielen fischen mischen wischen zischen sitzen schwitzen blitzen kippen tippen nippen finden binden trinken stinken winken sinken hinken singen springen klingen bringen wohnen lohnen drohen klopfen stopfen tropfen hoffen kochen rollen wollen holen toben loben proben boxen kotzen motzen glotzen protzen trotzen rocken zocken hocken locken kommen brummen summen suchen fluchen buchen rufen putzen nutzen schubsen pumpen humpeln lutschen rutschen gucken spucken schlucken drucken jucken zucken knutschen saufen laufen kaufen raufen taufen schnaufen klauen kauen bauen hauen schauen trauen rauchen brauchen tauchen fauchen hauchen rauschen lauschen tauschen träumen räumen säubern läuten heulen beulen leuchten hören stören schwören föhnen stöhnen gröhlen üben lügen grüßen büßen fühlen kühlen spülen wühlen schütteln rütteln müffeln schnüffeln prügeln bügeln vögeln zögern pöbeln trödeln"),
    HOLTUN = menge("suchen klauen kaufen putzen holen waschen packen werfen tauschen"),
    HIN = menge("drauf raus rein weg rum runter rüber vorbei davon daheim zurück zusammen herum umher allein zuhaus umsonst"),
    MEHR = menge("lauter leiser höher tiefer länger kürzer schneller besser schlechter weiter später früher härter weicher stärker schwächer öfter lieber schöner dümmer klüger heller dunkler wärmer kälter größer kleiner dicker dünner billiger krasser geiler derber fieser frecher blöder gerner näher sauberer trockener munter locker heimlich täglich nächtlich ständig ewig wieder niemals immer gerne nackig fröhlich traurig hungrig durstig besoffen betrunken"),
    IST = menge("parat kaputt egal weg fort leer voll nass heiß kalt warm alt rot blau grau braun schwarz teuer billig dreckig staubig klebrig offen verloren gestohlen geklaut verpackt geknackt verbrannt verkauft versteckt verdreckt bedeckt entdeckt vermisst zerstört verschenkt verbeult verstaubt");
  function karte(l) { var o = {}; l.forEach(function (w) { o[w] = 1; }); return o; }
  /* Nur greifbare Dinge: sonst entstehen Sätze wie „Team backen“ */
  var DING = menge("Gabel Nadel Kabel Schnabel Nabel Tafel Hafen Laden Wagen Magen Kragen Faden Schaden Garten Karten Braten Spaten Kasten Kassen Tassen Taschen Flaschen Waffeln Kuchen Suppe Nudeln Kugel Schuhe Hose Dose Soße Rose Brote Pfanne Kanne Wanne Lampe Klappe Kappe Mappe Pappe Jacke Hacke Zange Schlange Stange Wange Tasse Kasse Tasche Flasche Asche Wäsche Fresse Messer Teller Keller Zettel Kessel Sessel Fenster Decke Hecke Ecke Betten Kette Zähne Hähne Käse Nase Hase Vase Blase Straße Bude Stube Grube Bruder Mutter Butter Futter Kutter Puppe Brille Rille Grille Fische Tische Kiste Liste Kippe Rippe Lippe Klinke Schinken Birne Hirn Bier Tier Klavier Papier Brief Knie Beine Steine Scheine Schweine Leine Eimer Reifen Seife Pfeife Leiter Kleider Haut Bauch Schlauch Haus Maus Auto Augen Zaun Baum Schaum Döner Löffel Schüssel Schlüssel Küche Bücher Tücher Türen Öfen Möhren Socken Glocken Locken Knochen Koffer Pommes Trommel Bombe Tonne Sonne Boden Ofen Motor Rolle Wolle Pilze Milch Tüte Hüte Kohle Sohle Bohnen Möbel Vögel Bügel Flügel Zügel Zwiebel Stiefel Spiegel Ziegel Kiefer Fliegen Ziegen Hand Wand Band Pfand Bank Schrank Kamm Schwamm Glas Gras Rad Bad Blatt Dach Fach Sack Lack Arsch Sarg Topf Kopf Knopf Zopf Loch Schloss Rock Stock Block Brot Klo Schuh Hut Blut Stuhl Fuß Huhn Bett Brett Fett Geld Feld Zelt Herd Pferd Schwert Bild Schild Tisch Fisch Hirsch Kissen Handy Schorle Kartoffel Zigarre Gitarre Matratze Tomaten Granaten Raketen Bananen Kameras Kommode Melone Kanone Zitrone Paprika Salami Spaghetti Pantoffel Kapuze Garage Karosse Staubsauger Bierkasten Kühlschrank Rucksack Fahrrad Kopfkissen Klobürste Regenschirm Wasserhahn"),
    GANG = karte("warten drauf|hauen drauf|treten drauf|kacken drauf|spucken drauf|hauen rein|schieben rein|kotzen raus|schmeißen raus|laufen weg|rennen weg|werfen weg|gucken weg|saufen weg|hängen rum|liegen rum|gammeln rum|springen rüber|fallen runter|schlucken runter".split("|")),
    BLEIB = karte(menge("haben sagen fragen reden lieben hassen meinen geben kennen nennen wollen lügen hören")), K_TUN = karte(TUN), K_MEHR = karte(MEHR), K_DING = karte(DING);
  B.paare = function (T, n, hol, urteil, ziel) {
    n = Math.min(n, T.length, 6); if (n < 2) { return []; } var Ts = T.slice(-n), aus = [], da = {}, k1;
    function hinten(l, S) { return l.filter(function (w) { var C, m, st; if (grob(w) < 1) { return false; } C = silben(w); if (C.length !== S.length) { return false; } m = O.messen(S, C, S.length); st = m ? O.stufe(m.note) : 0; return !!st && st <= 2; }); }
    function bau(vorn, hint, gut) { var je = {}; vorn.forEach(function (v) { var z = 0; hint.forEach(function (h) { var t = v.t + " " + h, k = t.toLowerCase(), u; if (z >= 2 || (je[h] || 0) >= 3 || da[k] || v.t.toLowerCase() === h) { return; } u = urteil(ziel, t, n); if (!u || !u.stufe || u.stufe > 2) { return; } da[k] = 1; z++; je[h] = (je[h] || 0) + 1; aus.push({ t: t, stufe: u.stufe, note: u.note, n: u.n, rang: u.note + gut - Math.log((v.platz || 0) + 2) * 2 }); }); }); }
    for (k1 = 1; k1 < n; k1++) {
      if (k1 > 4 || n - k1 > 4) { continue; } var S2 = Ts.slice(k1), hin = hinten(HIN, S2), tun = hinten(TUN, S2), holt = hinten(HOLTUN, S2), ist = hinten(IST, S2); if (!hin.length && !tun.length && !holt.length && !ist.length) { continue; }
      var V = B.stueck(Ts.slice(0, k1), hol, { max: 500, tief: 7000 }), klein1 = V.filter(function (x) { return /^[a-zäöü]/.test(x.t); }), gross = V.filter(function (x) { return /^[A-ZÄÖÜ]/.test(x.t) && K_DING[x.t]; });
      bau(klein1.filter(function (x) { return K_TUN[x.t] && !BLEIB[x.t]; }), hin, 6); bau(klein1.filter(function (x) { return K_MEHR[x.t]; }), tun, 5); bau(gross, ist, 0); bau(gross, holt, 0);
    }
    /* Jedes Anfangswort nur einmal, jedes Endwort höchstens zweimal, höchstens acht Paare: Die Paare ergänzen die Liste, sie verstopfen sie nicht. */
    var ding = 0, vorne = {}, hinterher = {}; aus.forEach(function (x) { if (GANG[x.t]) { x.rang += 20; } }); aus.sort(function (a, b) { return b.rang - a.rang; });
    return aus.filter(function (x) { var w = x.t.split(" "), a = w[0], b = w[1]; if (vorne[a] || (hinterher[b] || 0) >= 2 || (!/^[a-zäöü]/.test(a) && ding >= 3)) { return false; } if (!/^[a-zäöü]/.test(a)) { ding++; } vorne[a] = 1; hinterher[b] = (hinterher[b] || 0) + 1; return true; }).slice(0, 8);
  };
  root.Bausatz = B; if (typeof module === "object" && module.exports) { module.exports = B; }
})(typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : globalThis);
