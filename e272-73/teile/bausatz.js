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
  root.Bausatz = B; if (typeof module === "object" && module.exports) { module.exports = B; }
})(typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : globalThis);
