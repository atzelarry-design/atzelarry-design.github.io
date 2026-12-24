/* TARAMAX – das Offline-Gehirn, Logik: Texte in Stellen teilen, nach Bedeutung suchen, ehrlich schweigen, wenn nichts passt. Und: Was koennte man als Naechstes anbieten?
   Es erfindet nie etwas: Es zeigt immer die gespeicherte Stelle mit ihrer Herkunft.
   Schwelle gemessen am 23.12.2026 (echtes Paket „Soziale Arbeit“, 470 Stellen): neun passende Fragen 0,820 bis 0,899, sieben fremde (Wetter, Nudeln, Pythagoras …) 0,760 bis 0,795. */
var HWE = (function () {
  "use strict";
  var E = { SCHWELLE: 0.812, MAX: 700, DIM: 384 };
  E.teile = function (text, worte) { var l = [], z = "", n = 0; (String(text).replace(/\[Seite \d+\]/g, " ").replace(/\s+/g, " ").match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || []).forEach(function (s) { var w = s.trim().split(" ").length; if (n && n + w > (worte || 70)) { l.push(z.trim()); z = ""; n = 0; } z += s; n += w; }); if (z.trim()) { l.push(z.trim()); } return l.filter(function (x) { return x.split(" ").length > 7; }).map(function (x) { return x.slice(0, 900); }); };
  /* Paket -> Stellen. Zuerst von jedem Artikel der Anfang, dann der Rest, damit bei der Obergrenze nichts ganz fehlt */
  E.stellenPaket = function (P, HWF) { var vorn = [], rest = []; P.artikel.forEach(function (a) { E.teile(a.kurz).forEach(function (x) { vorn.push({ q: a.t, x: x }); }); HWF.abschnitte(a.text).slice(1).forEach(function (b) { if (/^(Literatur|Weblinks|Sonstiges|Zeitschriften|Film)/.test(b.t)) { return; } E.teile(b.x).forEach(function (x) { rest.push({ q: a.t, x: x }); }); }); }); P.studien.forEach(function (s) { E.teile(s.kurzfassung, 120).slice(0, 2).forEach(function (x) { vorn.push({ q: s.titel, x: x, s: 1 }); }); }); return vorn.concat(rest).slice(0, E.MAX); };
  E.stellenEigen = function (docs) { var l = []; docs.forEach(function (d) { if (d.art === "leitfaden" || d.art === "ordnung") { return; } var seite = 0; String(d.text).split(/(\[Seite \d+\])/).forEach(function (s) { var m = /^\[Seite (\d+)\]$/.exec(s); if (m) { seite = +m[1]; return; } E.teile(s).forEach(function (x) { l.push({ q: d.name, x: x, d: d.id, p: seite }); }); }); }); return l.slice(0, E.MAX); };
  E.stellenKern = function (eintraege) { var l = []; eintraege.forEach(function (e) { E.teile([e.kurz].concat(e.text).join(" ")).forEach(function (x) { l.push({ q: e.titel, x: x, k: 1 }); }); }); return l; };
  /* Zahlen klein speichern: ein Byte je Wert */
  E.klein = function (v) { var o = new Int8Array(v.length), i; for (i = 0; i < v.length; i++) { o[i] = Math.max(-127, Math.min(127, Math.round(v[i] * 400))); } return o; };
  E.naehe = function (alle, k, f) { var s = 0, n = 0, o = k * E.DIM, i, a; for (i = 0; i < E.DIM; i++) { a = alle[o + i]; s += a * f[i]; n += a * a; } return n ? s / Math.sqrt(n) : 0; };
  /* f: Fragevektor (Laenge 1). saetze: [{stellen, vek}] -> beste Stellen, hoechstens eine je Quelle */
  E.finde = function (saetze, f, max) { var l = []; saetze.forEach(function (S) { S.stellen.forEach(function (s, k) { if ((k + 1) * E.DIM <= S.vek.length) { l.push({ s: s, w: E.naehe(S.vek, k, f), S: S }); } }); }); l.sort(function (a, b) { return b.w - a.w; }); var da = {}; return l.filter(function (x) { if (x.w < E.SCHWELLE || da[x.s.q]) { return false; } da[x.s.q] = 1; return true; }).slice(0, max || 2); };
  E.antwort = function (l) { if (!l.length) { return null; } return { text: "Das habe ich dazu in deinem gespeicherten Wissen gefunden:\n\n" + l.map(function (x) { var t = x.s.x; return "„" + (t.length > 420 ? t.slice(0, 420).replace(/\s\S*$/, "") + " …" : t) + "“\n(" + x.s.q + (x.s.p ? ", Seite " + x.s.p : "") + ")"; }).join("\n\n") + "\n\nDas sind die passendsten Stellen, wörtlich. Ob sie deine Frage ganz beantworten, entscheidest du.", quelle: l[0].s }; };

  /* ---------- „Soll ich …?“ Hoechstens ein Vorschlag, nur wenn er wirklich passt, und nach zwei Nein ist Ruhe ---------- */
  E.vorschlag = function (o) {
    var t = String(o.frage || ""), a = String(o.antwort || ""), nein = o.nein || {}, lang = t.length > 900; function darf(id) { return (nein[id] || 0) < 2; }
    if (lang && /\b(mein|meine|meinen) (text|kapitel|arbeit|hausarbeit|einleitung|entwurf)\b|\bhabe ich geschrieben\b/i.test(t) && darf("plagiat")) { return { id: "plagiat", frage: "Soll ich deinen Text auf Plagiat prüfen?" }; }
    if (lang && /\b(klausur|prüfung|lernen|skript|vorlesung)\b/i.test(t) && darf("karten")) { return { id: "karten", frage: "Soll ich daraus Karteikarten machen?" }; }
    if (lang && o.kiDa && !/\b(fass|zusammenfass|kürz)/i.test(t) && darf("kurz")) { return { id: "kurz", frage: "Soll ich dir das kurz zusammenfassen?" }; }
    if (lang) { return null; }
    if (o.absicht && darf("a-" + o.absicht.id)) { return { id: "a-" + o.absicht.id, frage: o.absicht.frage, ziel: o.absicht.ziel }; }
    if (o.belege) { return null; }
    if (o.fach && !o.paket && !o.offline && /^(was (ist|sind|bedeutet|heißt)|erklär|wer war|wer ist)\b/i.test(t) && o.unsicher && darf("paket")) { return { id: "paket", frage: "Soll ich das Grundwissen zu „" + o.fach + "“ herunterladen? Dann kann ich so etwas auch ohne Internet beantworten." }; }
    if (!o.offline && t.length > 24 && /\b(studien?|forschung|forschungsstand|empirisch|belegt|bewiesen|ursachen?|auswirkung(en)?|einfluss|folgen|wirkt|wirksam|zusammenhang|warum (haben|sind|gibt|werden))\b/i.test(t) && darf("suche")) { return { id: "suche", frage: "Soll ich dazu gründlich nach echten Studien suchen?" }; }
    if (a.length > 1100 && !o.fehler && darf("dokument")) { return { id: "dokument", frage: "Soll ich daraus ein Dokument machen?" }; }
    return null;
  };
  return E;
})();
if (typeof module !== "undefined") { module.exports = HWE; }
