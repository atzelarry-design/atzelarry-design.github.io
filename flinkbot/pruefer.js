/* Gegenprüfer (7.2): harte Prüfungen ohne KI. Anlass: Der Entwicklungsmanager hat am 22.12.2026 gezeigt, dass falsche Jahre, vertauschte Einheiten und umgedrehte Aussagen durchrutschten.
   Regel: Code meldet nur, was sicher ist. Alles Unsichere entscheidet weiter ein fremdes Gehirn. */
(function (w) {
  "use strict";
  var P = {};
  /* ---------- Zahlen ---------- */
  function wert(z) { return parseFloat(z.replace(/[.,](?=\d{3}(?:\D|$))/g, "").replace(",", ".")); }
  /* {z: Wert, jahr: sieht aus wie eine Jahreszahl, s: Nachkommastellen} */
  P.zahlen = function (t) { return (String(t || "").replace(/\[[\d\s,;]+\]/g, " ").replace(/^\s*\d+[.)]\s/gm, " ").match(/\d+(?:[.,]\d+)*/g) || []).map(function (x) { var z = wert(x); return { z: z, jahr: /^(1[0-9]|20)\d\d$/.test(x), s: (String(z).split(".")[1] || "").length }; }).filter(function (x) { return isFinite(x.z); }); };
  /* Jahre müssen genau stimmen. Sonst darf gerundet werden, aber nur echt gerundet: ganze Zahlen höchstens 2 Prozent weit, Kommazahlen 6 Prozent (0,38 → 0,4) */
  P.zahlGedeckt = function (a, liste) { return liste.some(function (x) { if (x === a.z) return true; if (a.jahr) return false; var ab = Math.abs(x - a.z), nah = Math.abs(x); if (a.s) return ab <= nah * 0.06 && Number(x.toFixed(a.s)) === a.z; if (ab > nah * 0.02) return false; if (x !== Math.floor(x) && Math.round(x) === a.z) return true; var k = (String(a.z).match(/0+$/) || [""])[0].length; return k > 0 && Math.round(x / Math.pow(10, k)) * Math.pow(10, k) === a.z; }); };
  /* ---------- Einheiten ---------- */
  var E = {}; [["lang", { km: 1000, kilometer: 1000, kilometern: 1000, m: 1, meter: 1, metern: 1, cm: 0.01, zentimeter: 0.01, mm: 0.001, millimeter: 0.001 }], ["masse", { t: 1e6, tonne: 1e6, tonnen: 1e6, kg: 1000, kilo: 1000, kilogramm: 1000, g: 1, gramm: 1, mg: 0.001, milligramm: 0.001 }], ["zeit", { h: 3600, std: 3600, stunde: 3600, stunden: 3600, min: 60, minute: 60, minuten: 60, s: 1, sek: 1, sekunde: 1, sekunden: 1, tag: 86400, tage: 86400, tagen: 86400, woche: 604800, wochen: 604800 }], ["raum", { l: 1, liter: 1, litern: 1, ml: 0.001, milliliter: 0.001, cl: 0.01, hl: 100, "m³": 1000 }], ["geld", { euro: 1, "€": 1, eur: 1, cent: 0.01, ct: 0.01 }], ["flaeche", { "m²": 1, qm: 1, "km²": 1e6, ha: 1e4, hektar: 1e4, "cm²": 1e-4 }], ["tempo", { "km/h": 1, "m/s": 3.6 }], ["anteil", { "%": 1, prozent: 1 }]].forEach(function (g) { Object.keys(g[1]).forEach(function (k) { E[k] = { d: g[0], f: g[1][k] }; }); });
  /* „5 km“ → {d: "lang", v: 5000}; ohne bekannte Einheit null */
  P.groesse = function (t, zahl) { var m = String(t || "").match(/\d[\d.,\u00a0 ]*\s*(km\/h|m\/s|km²|cm²|m²|m³|€|%|[a-zäöü]+)/i), e = m && E[m[1].toLowerCase()]; return e && zahl !== null && zahl !== undefined ? { d: e.d, v: zahl * e.f } : null; };
  /* true gleich, false verschieden, null: eine Seite hat keine Einheit, dann zählt die Zahl */
  P.gleicheGroesse = function (a, b) { if (!a || !b) return null; return a.d === b.d && Math.abs(a.v - b.v) <= Math.max(1e-9, Math.abs(a.v) * 1e-4); };
  /* ---------- Umgedrehte Aussagen ---------- */
  var AUF = /\b(stieg(en)?|steig(t|en|ende[rn]?|erte[n]?)|gestiegen(e[rn]?)?|angestiegen|anstieg|zunahmen?|zugenommen|zunahme|wuchs(en)?|gewachsen|wächst|wachsen|erhöhte?n?|erhöht(en)?|increas(e[sd]?|ing)|rose|risen|grew|grown|gained|climbed)\b/i, AB = /\b(sank(en)?|sink(t|en)|gesunken(e[rn]?)?|fiel(en)?|gefallen|abnahmen?|abgenommen|abnahme|rückgang|zurückgegangen|schrumpfte?n?|geschrumpft|senkte?n?|gesenkt|verringer(n|te[n]?|t)|reduzier(t|te[n]?|en)|decreas(e[sd]?|ing)|fell|fallen|declined?|declining|dropped|shrank|shrunk|reduc(ed|es|ing)|lowered)\b/i,
    ZU = /\b(nahm(en)?|nimmt|nehmen)\b[^.;]{0,60}\bzu\b/i, WEG = /\b(nahm(en)?|nimmt|nehmen)\b[^.;]{0,60}\bab\b|\bging(en)?\b[^.;]{0,60}\bzurück\b/i, NEIN = /\b(nicht|kein(e[nrms]?)?|nie(mals)?|ohne|weder|no|not|never|without|neither|none|cannot|[a-z]+n['’]t)\b/i;
  P.richtung = function (t) { t = String(t || ""); var a = AUF.test(t) || ZU.test(t), b = AB.test(t) || WEG.test(t); return a === b ? 0 : a ? 1 : -1; };
  var LEER = /^(der|die|das|den|dem|des|ein|eine[nrms]?|und|oder|aber|auch|noch|nur|sich|mit|von|vom|für|auf|aus|bei|beim|nach|über|unter|durch|gegen|laut|bericht|jahr(e[ns]?)?|wurde[n]?|worden|haben|hatte[n]?|sind|waren|wird|werden|nicht|kein(e[nrms]?)?|the|and|for|with|from|that|this|was|were|has|have|had|been|not|its|their|there)$/i;
  P.worte = function (t) { var o = {}; (String(t || "").toLowerCase().match(/[a-zäöüß]{3,}/g) || []).forEach(function (x) { if (!LEER.test(x) && !NEIN.test(x)) o[x.slice(0, 6)] = 1; }); return Object.keys(o); };
  /* Ab diesem Anteil gemeinsamer Wörter (an der längeren Seite) gelten zwei Sätze als fast gleich. An 5.010 fremden Satzpaaren (XNLI) gemessen: 0,6 schlägt auf 4 echte Widersprüche einmal falsch an, 0,8 nur 2-mal bei 3.340 wahren. Das Netz ist grob, es fängt nur klare Fälle. Alles andere entscheidet das fremde Gehirn */
  P.GLEICH = 0.8;
  /* Grund, warum Aussage und Fundstelle sich sicher widersprechen, sonst "" */
  P.widerspruch = function (aussage, stelle) {
    var a = P.worte(aussage), b = P.worte(stelle), g = a.filter(function (x) { return b.indexOf(x) >= 0; }).length, za = P.zahlen(aussage).map(function (x) { return x.z; }), zb = P.zahlen(stelle).map(function (x) { return x.z; }), zg = za.some(function (z) { return zb.indexOf(z) >= 0; });
    var ra = P.richtung(aussage), rb = P.richtung(stelle); if (ra && rb && ra !== rb && NEIN.test(aussage) === NEIN.test(stelle) && (zg || g >= 1)) return "die Quelle sagt das Gegenteil: " + (rb < 0 ? "Rückgang" : "Anstieg");
    /* Fast gleicher Satz, aber nur eine Seite verneint */
    var lang = Math.max(a.length, b.length); if (Math.min(a.length, b.length) >= 2 && g / lang >= P.GLEICH && NEIN.test(aussage) !== NEIN.test(stelle)) return "eine Verneinung ist verloren gegangen oder dazugekommen"; return "";
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = P; return; } w.FBPruefer = P;
})(typeof window !== "undefined" ? window : this);
