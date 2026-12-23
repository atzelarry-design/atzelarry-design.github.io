/* TARAMAX – lernt die Person kennen. Alles bleibt auf dem Geraet und ist einsehbar und loeschbar.
   Vorbild von aussen: Empfehlungen, die aus dem Verhalten lernen. Anders als dort ist das Ziel nicht Bildschirmzeit, sondern dass die Arbeit fertig wird:
   Vorgeschlagen wird nur, was einen Schritt weiterbringt, nie Endlosfutter. */
var HWP = (function () {
  "use strict";
  var P = {}, TAG = 86400000;
  P.da = function (z) { if (!z.kennen) { z.kennen = { n: {}, stil: {}, zeit: {}, wahl: {} }; } return z.kennen; };
  /* Zaehler, der langsam vergisst: Was du heute tust, zaehlt mehr als vor zwei Wochen */
  function wert(x, jetzt) { return x ? x.w * Math.pow(0.5, (jetzt - x.t) / (14 * TAG)) : 0; }
  P.merke = function (z, was, jetzt) { var k = P.da(z); k.n[was] = { w: wert(k.n[was], jetzt) + 1, t: jetzt }; var s = String(new Date(jetzt).getHours()); k.zeit[s] = { w: wert(k.zeit[s], jetzt) + 1, t: jetzt }; return z; };
  P.oft = function (z, was, jetzt) { return wert(P.da(z).n[was], jetzt); };
  P.ordne = function (z, l, id, jetzt) { return l.map(function (x, i) { return { x: x, i: i, w: P.oft(z, id(x), jetzt) }; }).sort(function (a, b) { return b.w - a.w || a.i - b.i; }).map(function (y) { return y.x; }); };
  /* Rueckmeldung zu Antworten: jede zaehlt, die Gegenrichtung hebt sie auf */
  var ACHSE = { kuerzer: ["laenge", -1], laenger: ["laenge", 1], einfacher: ["sprache", -1], genauer: ["sprache", 1], beispiel: ["beispiele", 1], ohnebeispiel: ["beispiele", -1] };
  P.KNOEPFE = [["passt", "Passt so"], ["kuerzer", "Kürzer"], ["laenger", "Ausführlicher"], ["einfacher", "Einfacher"], ["genauer", "Fachlicher"], ["beispiel", "Mehr Beispiele"]];
  P.stil = function (z, wie) { var s = P.da(z).stil, a = ACHSE[wie]; if (a) { s[a[0]] = Math.max(-3, Math.min(3, (s[a[0]] || 0) + a[1])); } return z; };
  P.stilText = function (z, ohneLage) {
    var s = (z.kennen || {}).stil || {}, l = []; if (s.laenge <= -1) { l.push(s.laenge <= -2 ? "sehr kurz, nur das Nötigste" : "eher kurz"); } if (s.laenge >= 1) { l.push("ausführlich"); } if (s.sprache <= -1) { l.push(s.sprache <= -2 ? "ganz einfache Worte, jedes Fachwort erklären" : "einfache Worte"); } if (s.sprache >= 1) { l.push("fachlich genau"); } if (s.beispiele >= 1) { l.push("mit Beispielen aus dem Alltag"); } var lage = typeof HWG !== "undefined" && !ohneLage ? HWG.lageText(z) : ""; return ((l.length ? "So mag die Person Antworten (gelernt): " + l.join(", ") + "." : "") + (lage ? " " + lage : "")).trim();
  };
  /* Was bringt jetzt am meisten? Regeln geben den Wert, das Verhalten verschiebt ihn: Was nie angetippt wird, rutscht nach unten. */
  P.gezeigt = function (z, id) { var w = P.da(z).wahl; w[id] = w[id] || { g: 0, k: 0 }; w[id].g++; };
  P.geklickt = function (z, id) { var w = P.da(z).wahl; w[id] = w[id] || { g: 0, k: 0 }; w[id].k++; };
  P.naechstes = function (z, l) {
    var a = []; function d(id, w, text, ziel, warum) { var y = P.da(z).wahl[id] || { g: 0, k: 0 }; a.push({ id: id, text: text, ziel: ziel, warum: warum, w: w * (y.k + 2) / (Math.min(y.g, 30) * 0.25 + 2) }); }
    if (l.dran) { d("karten", l.pruefung && l.pruefung < 8 ? 12 : 7, l.dran === 1 ? "1 Karte wiederholen" : l.dran + " Karten wiederholen", "lernen", l.pruefung ? "Noch " + l.pruefung + (l.pruefung === 1 ? " Tag" : " Tage") + " bis zur Prüfung" : "Heute dran"); }
    if (l.arbeit) { d("arbeit", l.frist !== null && l.frist < 21 ? 11 : 6.5, l.arbeit.schritt, "werkstatt", "„" + l.arbeit.titel + "“" + (l.frist !== null && l.frist >= 0 ? ", noch " + l.frist + (l.frist === 1 ? " Tag" : " Tage") : "")); }
    if (l.studium && !l.leitfaden) { d("leitfaden", 6, "Vorgaben deiner Uni holen", "uni", "Dann stimmen Zitierweise und Layout"); }
    if (l.studium && !l.arbeit && !l.dran) { d("neu-arbeit", 3, "Aus einer Idee eine Arbeit machen", "werkstatt", "Schritt für Schritt"); }
    if (!l.karten) { d("skript", l.lernen ? 5 : 2.5, "Ein Skript hochladen", "lernen", "Daraus werden Karteikarten"); }
    return a.sort(function (x, y) { return y.w - x.w; }).slice(0, 2);
  };
  P.schwach = function (karten) { var w = {}; karten.forEach(function (k) { if (k.falsch > 1 && k.fach < 3) { w[k.f] = k.falsch; } }); return Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 5); };
  P.bericht = function (z, karten, jetzt, NAMEN) {
    var k = P.da(z), l = [], n = Object.keys(k.n).filter(function (x) { return NAMEN[x]; }).sort(function (a, b) { return wert(k.n[b], jetzt) - wert(k.n[a], jetzt); }).slice(0, 3).map(function (x) { return NAMEN[x]; }); if (n.length) { l.push("Du nutzt am meisten: " + n.join(", ") + "."); }
    var h = Object.keys(k.zeit).sort(function (a, b) { return wert(k.zeit[b], jetzt) - wert(k.zeit[a], jetzt); })[0]; if (h !== undefined && Object.keys(k.n).reduce(function (a, x) { return a + wert(k.n[x], jetzt); }, 0) > 12) { l.push("Meistens bist du gegen " + h + " Uhr hier."); }
    var s = P.stilText(z, true); if (s) { l.push(s.replace("So mag die Person Antworten (gelernt)", "So magst du Antworten")); } var sw = P.schwach(karten); if (sw.length) { l.push("Diese Karten sitzen noch nicht: " + sw.map(function (x) { return "„" + x + "“"; }).join(" ")); } return l;
  };
  P.vergiss = function (z) { delete z.kennen; return z; };
  return P;
})();
if (typeof module !== "undefined") { module.exports = HWP; }
