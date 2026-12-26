/* Der Kleine: ein winziges Sprachmodell, das nur auf dem Gerät läuft. Es lernt Wortfolgen aus eingebauten Beispielsätzen und vor allem aus den eigenen
   Zeilen des Nutzers (die zählen 25-fach). Es schreibt eine Zeile von hinten nach vorn: Das Reim-Ende steht fest, davor kommt Wort für Wort.
   Kein neuronales Netz, sondern gezählte Wortfolgen. Das Ohr zählt die Silben. */
(function (root) {
  "use strict";
  var K = {}, O = root.Ohr, vor = {}, start = {}, eigen = {}, startE = {}, drei = {}, dreiE = {}, klein = {}, fertig = false, stand = "",
    KITT = { den: 3, der: 3, die: 3, das: 2, ein: 3, mein: 3, dein: 2, im: 2, am: 2, vom: 1, mit: 2, ohne: 1, wie: 2, nur: 1, und: 2 };
  function w(s) { return String(s).replace(/[„“"»«()\[\]]/g, "").split(/\s+/).map(function (x) { return x.replace(/^[,;:.!?…–-]+|[,;:.!?…–-]+$/g, ""); }).filter(Boolean); }
  /* Zwei Zähler: Welches Wort steht vor einem Wort (ziel), und welches vor zwei Wörtern (ziel3). Mit zwei Wörtern Zusammenhang klingt es mehr nach Satz. */
  function lern(satz, ziel, st, ziel3) {
    var l = w(satz), i; if (l.length < 2 || l.length > 22) { return; } var a = l[0].toLowerCase(); if (klein[a] > 0) { l[0] = a; }   /* Satzanfang klein schreiben, wenn das Wort sonst klein steht */
    for (i = l.length - 1; i > 0; i--) { var k = l[i].toLowerCase(), m = ziel[k] || (ziel[k] = {}); m[l[i - 1]] = (m[l[i - 1]] || 0) + 1; if (i < l.length - 1) { var k3 = k + " " + l[i + 1].toLowerCase(), m3 = ziel3[k3] || (ziel3[k3] = {}); m3[l[i - 1]] = (m3[l[i - 1]] || 0) + 1; } }
    st[a] = 1;
  }
  function formen(s) { var l = w(s), i; for (i = 1; i < l.length; i++) { var k = l[i].toLowerCase(); klein[k] = (klein[k] || 0) + (l[i] === k ? 1 : -1); } }
  K.basis = function (listen) { if (fertig) { return; } var n = 0, alle = []; listen.forEach(function (l) { l.forEach(function (s) { if (n++ < 40000) { alle.push(s); } }); }); alle.forEach(formen); alle.forEach(function (s) { lern(s, vor, start, drei); }); fertig = true; };
  K.eigene = function (zeilen) { var s = zeilen.length + ":" + zeilen.join("|").length; if (s === stand) { return; } stand = s; eigen = {}; startE = {}; dreiE = {}; zeilen.forEach(function (z) { lern(z, eigen, startE, dreiE); }); };
  K.folgen = function () { var n = 0, k; for (k in eigen) { n += Object.keys(eigen[k]).length; } return n; };
  /* o: { ende, silben (ganze Zeile), n (wie viele), meiden: [Wörter] } → [{ t, vor, eigen (Anteil eigener Wortfolgen 0..1) }] */
  K.zeilen = function (o) {
    var E = w(o.ende), aus = [], da = {}, v, meiden = {}; (o.meiden || []).forEach(function (x) { meiden[String(x).toLowerCase()] = 1; }); if (!E.length) { return aus; }
    for (v = 0; v < 90; v++) {
      var l = E.slice(), eig = 0, schr = 0, ok = false, drin = {}; E.forEach(function (x) { drin[x.toLowerCase()] = 1; });
      while (l.length < 18) {
        var n = O.zahl(l.join(" ")); if (n >= o.silben) { ok = n === o.silben; break; }
        var k = l[0].toLowerCase(), a = eigen[k] || {}, b = vor[k] || {}, pool = [], sum = 0, x, k3 = l.length > 1 ? k + " " + l[1].toLowerCase() : "", a3 = dreiE[k3], b3 = drei[k3];
        if ((a3 || b3) && Math.random() < 0.9) { a = a3 || {}; b = b3 || {}; }
        for (x in a) { if (!drin[x.toLowerCase()] && !meiden[x.toLowerCase()]) { pool.push([x, a[x] * 25, 1]); sum += a[x] * 25; } }
        for (x in b) { if (!drin[x.toLowerCase()] && !meiden[x.toLowerCase()] && !a[x]) { pool.push([x, b[x], 0]); sum += b[x]; } }
        if (!pool.length && schr === 0 && /^[A-ZÄÖÜ]/.test(l[0])) { for (x in KITT) { pool.push([x, KITT[x], 0]); sum += KITT[x]; } }   /* unbekanntes Hauptwort: mit einem kleinen Wort davor anfangen */
        if (!pool.length) { break; } var r = Math.random() * sum, i = 0; while (i < pool.length - 1 && (r -= pool[i][1]) > 0) { i++; }
        l.unshift(pool[i][0]); drin[pool[i][0].toLowerCase()] = 1; schr++; eig += pool[i][2];
      }
      if (!ok || !schr) { continue; } var s0 = l[0].toLowerCase(), anfang = start[s0] || startE[s0];   /* Zeilen, die wie ein Satzanfang beginnen, zuerst */
      var kopf = l.slice(0, l.length - E.length).join(" "), t = kopf.charAt(0).toUpperCase() + kopf.slice(1); if (da[t.toLowerCase()]) { continue; } da[t.toLowerCase()] = 1;
      aus.push({ vor: t, t: t + " " + E.join(" "), eigen: eig / schr, r: eig / schr * 4 + (startE[s0] ? 2 : 0) + (anfang ? 3 : 0) + Math.random() });
    }
    aus.sort(function (p, q) { return q.r - p.r; }); return aus.slice(0, o.n || 3).map(function (x) { return { t: x.t, vor: x.vor, eigen: x.eigen }; });
  };
  root.Kind = K;
})(typeof self !== "undefined" ? self : globalThis);
