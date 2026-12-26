/* Zuhören: Ton vermessen, ohne ihn zu verschicken oder zu speichern.
   Aus den Abtastwerten (Mikrofon oder Audiodatei) werden nur Zahlen: Tempo, Silben-Anschläge, Pausen.
   Was das NICHT kann: Wörter verstehen. Es hört Rhythmus, nicht Sprache.
   Ehrlich bleiben: Läuft ein Beat mit, ist das Tempo gut zu hören, Silben und Pausen nur ungefähr (h.beat = true).
   Die Schwellen sind an künstlichen Testtönen und an vorgelesener Sprache eingestellt, nicht an echten Rap-Aufnahmen. */
(function (root) {
  "use strict";
  var H = {};
  function quant(a, q) { var b = Array.prototype.slice.call(a).sort(function (x, y) { return x - y; }); return b.length ? b[Math.min(b.length - 1, Math.floor(q * b.length))] : 0; }
  function glatt(a, w) { var n = a.length, aus = new Float32Array(n), s = 0, i; for (i = 0; i < n; i++) { s += a[i]; if (i >= w) { s -= a[i - w]; } aus[i] = s / Math.min(i + 1, w); } return aus; }
  function rund(x, n) { var f = Math.pow(10, n || 0); return Math.round(x * f) / f; }
  function komma(x) { return String(x).replace(".", ","); }
  /* Zwei Hüllkurven, 100 Werte je Sekunde: tief (unter etwa 150 Hz: Bass, Kick) und Stimme (etwa 300 bis 3000 Hz) */
  H.huellen = function (x, rate) {
    var hop = Math.max(1, Math.round(rate / 100)), n = Math.floor(x.length / hop), tief = new Float32Array(n), stimme = new Float32Array(n);
    var a1 = 1 - Math.exp(-2 * Math.PI * 150 / rate), a2 = 1 - Math.exp(-2 * Math.PI * 300 / rate), a3 = 1 - Math.exp(-2 * Math.PI * 3000 / rate), l1 = 0, l2 = 0, p1 = 0, p2 = 0, q1 = 0, q2 = 0, i = 0, f, k, sL, sV, v, s;
    for (f = 0; f < n; f++) { sL = 0; sV = 0;
      for (k = 0; k < hop; k++, i++) { s = x[i]; l1 += a1 * (s - l1); l2 += a1 * (l1 - l2); p1 += a2 * (s - p1); p2 += a2 * (p1 - p2); q1 += a3 * (s - q1); q2 += a3 * (q1 - q2); v = q2 - p2; sL += l2 * l2; sV += v * v; }
      tief[f] = Math.sqrt(sL / hop); stimme[f] = Math.sqrt(sV / hop); }
    return { tief: tief, stimme: stimme, hz: rate / hop };
  };
  /* Anschläge: Wo wird es plötzlich lauter? */
  function anstieg(env) { var g = glatt(env, 3), top = quant(g, 0.98) || 1, n = g.length, aus = new Float32Array(n), i; for (i = 1; i < n; i++) { var d = Math.log(1 + 20 * g[i] / top) - Math.log(1 + 20 * g[i - 1] / top); aus[i] = d > 0 ? d : 0; } return aus; }
  /* Tempo aus den Anschlägen: Welcher Abstand wiederholt sich (auch doppelt, dreifach, vierfach)? { bpm, sicher 0..1 } */
  H.tempo = function (on, hz) {
    var n = on.length, m = 0, i, lag, maxLag = Math.min(n - 1, Math.ceil(4 * hz * 60 / 60) + 2), r = new Float32Array(maxLag + 2); if (n < hz * 4) { return { bpm: 0, sicher: 0 }; }
    for (i = 0; i < n; i++) { m += on[i]; } m /= n;
    for (lag = 0; lag <= maxLag; lag++) { var s = 0; for (i = 0; i + lag < n; i++) { s += (on[i] - m) * (on[i + lag] - m); } r[lag] = s / (n - lag); }
    if (r[0] <= 0) { return { bpm: 0, sicher: 0 }; }
    function bei(l) { var a = Math.floor(l), t = l - a; return a + 1 <= maxLag ? r[a] * (1 - t) + r[a + 1] * t : 0; }
    var best = -1, bpm = 0, roh = 0, b;
    for (b = 60; b <= 180; b += 0.5) { var L = hz * 60 / b, w = Math.exp(-0.5 * Math.pow(Math.log(b / 95) / Math.LN2 / 0.55, 2)), sc = (bei(L) + bei(2 * L) + bei(3 * L) + bei(4 * L)) / 4 / r[0]; if (sc * w > best) { best = sc * w; bpm = b; roh = sc; } }
    return { bpm: bpm, sicher: Math.max(0, Math.min(1, roh)) };
  };
  /* Gipfel der Stimm-Hüllkurve = Silben-Anschläge. Zwischen zwei Gipfeln muss es spürbar leiser werden, und sie liegen mindestens 90 ms auseinander. */
  H.gipfel = function (g, von, bis, schwelle) {
    var aus = [], tal = g[von], letzter = -99, i;
    for (i = von + 1; i < bis - 1; i++) {
      if (g[i] < tal) { tal = g[i]; }
      if (g[i] >= g[i - 1] && g[i] > g[i + 1] && g[i] > schwelle && g[i] - tal > 0.15 * g[i]) {
        if (i - letzter < 9) { if (aus.length && g[i] > g[aus[aus.length - 1]]) { aus[aus.length - 1] = i; letzter = i; } }
        else { aus.push(i); letzter = i; }
        tal = g[i];
      }
    }
    return aus;
  };
  /* Die ganze Vermessung. x = Abtastwerte (mono), rate = Werte je Sekunde. */
  H.analyse = function (x, rate) {
    var hu = H.huellen(x, rate), hz = hu.hz, n = hu.stimme.length, dauer = n / hz, leer = { dauer: rund(dauer, 1), still: true, bpm: 0, sicher: 0, beat: false, silben: 0, proSek: 0, proTakt: 0, pausen: [], pausenAnteil: 0, laengste: 0, phrasen: [] };
    if (dauer < 3) { return leer; }
    var gS = glatt(hu.stimme, 3), boden = quant(gS, 0.1), top = quant(gS, 0.95); if (top < 0.003 || top < boden * 1.5) { return leer; }
    var onS = anstieg(hu.stimme), onT = anstieg(hu.tief), beides = new Float32Array(n), i; for (i = 0; i < n; i++) { beides[i] = onS[i] + onT[i]; }
    var tAlle = H.tempo(beides, hz), tTief = H.tempo(onT, hz), beat = tTief.sicher >= 0.2 && quant(hu.tief, 0.99) > 0.25 * quant(hu.stimme, 0.95), tempo = beat ? tTief : tAlle;
    /* Wo ist Stimme? Kurze Löcher (unter 80 ms) füllen, kurze Fetzen (unter 60 ms) streichen. */
    var thr = boden + 0.12 * (top - boden), an = new Uint8Array(n), lauf, k; for (i = 0; i < n; i++) { an[i] = gS[i] > thr ? 1 : 0; }
    for (i = 0; i < n; i++) { if (!an[i]) { lauf = i; while (i < n && !an[i]) { i++; } if (lauf > 0 && i < n && i - lauf < 8) { for (k = lauf; k < i; k++) { an[k] = 1; } } } }
    for (i = 0; i < n; i++) { if (an[i]) { lauf = i; while (i < n && an[i]) { i++; } if (i - lauf < 6) { for (k = lauf; k < i; k++) { an[k] = 0; } } } }
    /* Phrasen: Stücke Stimme, getrennt durch Pausen ab 0,2 Sekunden */
    var stuecke = [], phrasen = [], pausen = []; for (i = 0; i < n; i++) { if (an[i]) { lauf = i; while (i < n && an[i]) { i++; } stuecke.push([lauf, i]); } }
    stuecke.forEach(function (s) { var l = phrasen[phrasen.length - 1]; if (l && s[0] - l[1] < 0.2 * hz) { l[1] = s[1]; } else { if (l) { pausen.push({ t: rund(l[1] / hz, 2), l: rund((s[0] - l[1]) / hz, 2) }); } phrasen.push([s[0], s[1]]); } });
    if (!phrasen.length) { return leer; }
    var silben = 0, zeit = 0, pz = 0, laengste = 0, liste = phrasen.map(function (p) { var g = H.gipfel(gS, p[0], p[1], thr * 1.3).length || 1; silben += g; zeit += (p[1] - p[0]) / hz; return { t0: rund(p[0] / hz, 2), t1: rund(p[1] / hz, 2), n: g }; });
    pausen.forEach(function (p) { pz += p.l; laengste = Math.max(laengste, p.l); });
    var spanne = (phrasen[phrasen.length - 1][1] - phrasen[0][0]) / hz, bpm = tempo.sicher >= 0.2 ? tempo.bpm : 0, proSek = zeit ? silben / zeit : 0;
    return { dauer: rund(dauer, 1), still: false, bpm: Math.round(bpm), sicher: rund(tempo.sicher, 2), beat: beat, silben: silben, proSek: rund(proSek, 1), proTakt: bpm ? rund(silben / (spanne || zeit) * 240 / bpm, 1) : 0, pausen: pausen.slice(0, 200), pausenAnteil: spanne ? Math.round(100 * pz / spanne) : 0, laengste: rund(laengste, 2), phrasen: liste.slice(0, 200) };
  };
  /* Nur die Zahlen, die zum Stil gehören (werden mit dem Abdruck gemerkt). zeilen = Zeilenzahl des Textes, falls einer da ist. */
  H.passt = function (h, f) { var soll = f ? Math.round(f.n * f.silben) : 0; return !!soll && Math.abs(h.silben - soll) / soll <= 0.25; };
  H.kern = function (h, f) { return { bpm: h.bpm, proTakt: h.proTakt, proSek: h.proSek, pausenAnteil: h.pausenAnteil, pausenJeZeile: h.quelle === "zeit" ? rund(h.pausen.length / h.zeilen, 2) : f && H.passt(h, f) ? rund(h.pausen.length / f.n, 2) : 0, beat: h.beat }; };
  /* In einfachen Sätzen. f = Abdruck des Textes (darf fehlen). [{ t, ids, warn }] */
  H.saetze = function (h, f) {
    var aus = []; if (h.still) { return [{ t: "Ich habe " + komma(h.dauer) + " Sekunden gehört, aber fast nichts war laut genug. Halt das Mikrofon näher an den Lautsprecher.", ids: [], warn: true }]; }
    aus.push({ t: "Gehört: " + Math.round(h.dauer) + " Sekunden. " + (h.bpm ? "Tempo: etwa " + h.bpm + " Schläge pro Minute" + (h.sicher < 0.3 ? " (nicht ganz sicher)." : ".") : "Einen festen Takt habe ich nicht gehört."), ids: h.bpm ? ["bpm"] : [] });
    if (h.beat) { aus.push({ t: "Da läuft ein Beat mit. Das Tempo höre ich dann gut. Silben und Pausen höre ich nur ungefähr, weil Trommeln wie Silben klingen.", ids: [], warn: true }); }
    aus.push({ t: "Etwa " + komma(h.proSek) + " Silben pro Sekunde" + (h.proTakt ? ", das sind etwa " + Math.round(h.proTakt) + " je Takt. " + (h.proTakt >= 14 ? "Das ist sehr dicht, Richtung Doubletime." : h.proTakt >= 9 ? "Das ist normal dicht." : "Das ist ruhig, mit viel Luft.") : "."), ids: ["silbendichte"].concat(h.proTakt >= 14 ? ["doubletime"] : h.proTakt && h.proTakt < 9 ? ["laidback"] : []) });
    aus.push({ t: h.pausen.length ? (h.pausen.length === 1 ? "Eine Pause" : h.pausen.length + " Pausen") + ", die längste " + komma(rund(h.laengste, 1)) + " Sekunden. Zusammen sind " + h.pausenAnteil + " von 100 Teilen der Zeit Pause." : "Keine Pause, die länger als eine Fünftelsekunde ist.", ids: ["pause"] });
    if (f) { var soll = Math.round(f.n * f.silben), ab = H.passt(h, f) ? 0 : 1, je = h.pausen.length / f.n;
      aus.push({ t: "Im Text stehen etwa " + soll + " Silben. Gehört habe ich etwa " + h.silben + " Anschläge. " + (ab <= 0.25 ? "Das passt zusammen." : "Das passt nicht gut zusammen. Vielleicht war es ein anderer Ausschnitt, oder etwas anderes war zu laut."), ids: [], warn: ab > 0.25 });
      if (ab <= 0.25 && h.pausen.length) { aus.push({ t: je >= 0.8 ? "Nach fast jeder Zeile kommt eine Pause." : je >= 0.4 ? "Etwa nach jeder zweiten Zeile kommt eine Pause." : "Pausen sind selten: Mehrere Zeilen laufen ohne Luft durch.", ids: [] }); } }
    return aus;
  };
  /* Zeilen für den Stil-Bauplan, aus den gemerkten Zahlen (H.kern) */
  H.bauplan = function (k) {
    var t = []; if (!k) { return t; } if (k.bpm) { t.push("Tempo des Vorbilds: etwa " + k.bpm + " Schläge pro Minute."); }
    if (k.proTakt && !k.beat) { t.push("Gerappt werden etwa " + Math.round(k.proTakt) + " Silben je Takt" + (k.proTakt >= 14 ? " (sehr dicht)." : k.proTakt < 9 ? " (ruhig, mit Luft)." : ".")); }
    if (!k.beat && k.pausenJeZeile) { t.push(k.pausenJeZeile >= 0.8 ? "Nach fast jeder Zeile ist eine Atempause: Jede Zeile muss für sich stehen können." : k.pausenJeZeile >= 0.4 ? "Etwa nach jeder zweiten Zeile ist eine Atempause: Zwei Zeilen gehören zusammen." : "Kaum Pausen: Die Zeilen laufen ineinander."); }
    return t;
  };
  /* Abkürzung ohne Ton: Zeitstempel aus einer Songtext-Sammlung ("[01:23.45] Zeile"). Sie sagen, wann jede Zeile anfängt.
     Daraus: Silben pro Sekunde, Pausen nach Zeilen, schnelle Zeilen, geschätztes Tempo. zahl = Funktion, die Silben zählt. */
  H.ausZeit = function (lrc, zahl) {
    var roh = [], re = /^\s*\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/, L = [], i;
    String(lrc || "").split("\n").forEach(function (l) { var m = re.exec(l); if (m) { roh.push({ t: +m[1] * 60 + +m[2], text: m[3].trim() }); } });
    for (i = 0; i + 1 < roh.length; i++) { var n = roh[i].text ? zahl(roh[i].text) : 0, d = roh[i + 1].t - roh[i].t; if (n >= 3 && d > 0.4) { L.push({ t0: roh[i].t, d: d, n: n, text: roh[i].text }); } }
    if (L.length < 6) { return null; }
    var tempo = quant(L.map(function (x) { return x.n / x.d; }), 0.75), pausen = [], schnell = [], ohne = [], pz = 0, laengste = 0, silben = 0;
    L.forEach(function (x, k) { var p = x.d - x.n / tempo; silben += x.n; if (p > 8) { /* Zwischenspiel ohne Stimme: keine Atempause */ } else if (p >= 0.7) { pausen.push({ t: rund(x.t0 + x.n / tempo, 1), l: rund(p, 1), nach: k, text: x.text }); pz += p; laengste = Math.max(laengste, p); } else { ohne.push(x.d); } if (x.n >= 8 && x.n / x.d > 1.35 * tempo) { schnell.push(k); } });
    var takt = quant(ohne.length >= 4 ? ohne : L.map(function (x) { return x.d; }), 0.5), bpm = takt ? 240 / takt : 0; while (bpm && bpm < 70) { bpm *= 2; } while (bpm > 160) { bpm /= 2; }
    var dauer = L[L.length - 1].t0 + L[L.length - 1].d - L[0].t0;
    return { quelle: "zeit", zeilen: L.length, dauer: rund(dauer, 1), still: false, bpm: Math.round(bpm), sicher: 0.2, beat: false, silben: silben, proSek: rund(tempo, 1), proTakt: bpm ? rund(tempo * 240 / bpm, 1) : 0, pausen: pausen, pausenAnteil: dauer ? Math.round(100 * pz / dauer) : 0, laengste: rund(laengste, 1), phrasen: [], schnell: schnell };
  };
  /* Mehrere Songs mit Zeitstempeln zu einem Bild mitteln (Tempo: der mittlere Wert) */
  H.zeitMittel = function (hs) {
    hs = (hs || []).filter(Boolean); if (!hs.length) { return null; } if (hs.length === 1) { return hs[0]; }
    var b = hs.map(function (h) { return h.bpm; }).filter(Boolean).sort(function (x, y) { return x - y; }), bpm = b.length ? b[Math.floor((b.length - 1) / 2)] : 0, aus = { quelle: "zeit", songs: hs.length, zeilen: 0, dauer: 0, still: false, bpm: bpm, sicher: 0.2, beat: false, silben: 0, proSek: 0, pausen: [], pausenAnteil: 0, laengste: 0, phrasen: [], schnell: [] };
    hs.forEach(function (h) { aus.zeilen += h.zeilen; aus.dauer += h.dauer; aus.silben += h.silben; aus.proSek += h.proSek / hs.length; aus.pausenAnteil += h.pausenAnteil / hs.length; aus.laengste = Math.max(aus.laengste, h.laengste); aus.pausen = aus.pausen.concat(h.pausen); aus.schnell = aus.schnell.concat(h.schnell); });
    aus.proSek = rund(aus.proSek, 1); aus.pausenAnteil = Math.round(aus.pausenAnteil); aus.dauer = rund(aus.dauer, 1); aus.proTakt = bpm ? rund(aus.proSek * 240 / bpm, 1) : 0; return aus;
  };
  H.zeitSaetze = function (h) {
    var aus = [{ t: h.songs > 1 ? "Abkürzung: Zu " + h.songs + " dieser Songs gibt es Zeitstempel. Daraus rechne ich Tempo und Pausen. Ganz ohne Ton." : "Abkürzung: Zu diesem Song gibt es Zeitstempel. Ich weiß, wann jede Zeile anfängt, und rechne daraus. Ganz ohne Ton.", ids: [] }];
    aus.push({ t: "Gerappt werden etwa " + komma(h.proSek) + " Silben pro Sekunde" + (h.bpm ? ". Wenn jede Zeile ein Takt ist, sind das etwa " + h.bpm + " Schläge pro Minute (geschätzt)." : "."), ids: ["silbendichte"].concat(h.bpm ? ["bpm"] : []) });
    aus.push({ t: h.pausen.length ? "Nach " + h.pausen.length + " von " + h.zeilen + " Zeilen kommt eine Pause. Die längste dauert " + komma(h.laengste) + " Sekunden." : "Keine Zeile hat danach eine deutliche Pause.", ids: ["pause"] });
    if (h.schnell.length) { aus.push({ t: (h.schnell.length === 1 ? "Eine Zeile ist" : h.schnell.length + " Zeilen sind") + " viel schneller gerappt als der Rest.", ids: ["doubletime"] }); }
    aus.push({ t: "Die Pausen sind gerechnet, nicht gehört: Sie stimmen ungefähr.", ids: [], warn: true });
    return aus;
  };
  /* Auf etwa 11 000 Werte je Sekunde verkleinern (Mittel über Nachbarn). Spart Speicher, reicht für Rhythmus. */
  H.klein = function (x, rate) { var teil = Math.max(1, Math.round(rate / 11025)), n = Math.floor(x.length / teil), aus = new Float32Array(n), i, j, s; if (teil === 1) { return { x: x, rate: rate }; } for (i = 0; i < n; i++) { s = 0; for (j = 0; j < teil; j++) { s += x[i * teil + j]; } aus[i] = s / teil; } return { x: aus, rate: rate / teil }; };
  root.Hoeren = H; if (typeof module === "object" && module.exports) { module.exports = H; }
})(typeof window !== "undefined" ? window : globalThis);
