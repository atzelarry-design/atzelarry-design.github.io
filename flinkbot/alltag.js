/* Alltagstest und Nutzen-Messung (7.2, Vorschlag des Entwicklungsmanagers): Bringt FLINK-BOT wirklich etwas? Dieselben Aufgaben löst einmal ein einzelnes Gehirn und einmal der ganze FLINK-BOT.
   Jede Lösung prüft der Code. Dazu zählt jeder echte Auftrag mit, wie viele Anfragen und wie viel Zeit er gebraucht hat. */
(function (w) {
  "use strict";
  var A = {};
  function quer(n) { return String(n).split("").reduce(function (s, x) { return s + +x; }, 0); }
  var SOLL = []; for (var i = 7; i <= 200; i += 7) if (quer(i) % 2 === 0) SOLL.push(i);
  A.SOLL = SOLL;
  function zahlen(t) { return (String(t || "").match(/\d+/g) || []).map(Number); }
  function folge(t, l) { var z = zahlen(t), n = 0; z.forEach(function (x) { if (x === l[n]) n++; else if (n < l.length) n = x === l[0] ? 1 : 0; }); return n >= l.length; }
  A.AUFGABEN = [
    { k: "rabatt", art: "Rechnen", text: "20 % Rabatt auf 84 Euro", ok: function (t) { return /67[,.]20?\b/.test(t); } },
    { k: "tank", art: "Rechnen", text: "Ein Tank fasst 240 Liter und ist zu drei Achteln gefüllt. In jeder Minute laufen 15 Liter hinein und 5 Liter heraus. Nach wie vielen Minuten ist er voll?", ok: function (t) { return /\b15\b[^\d]{0,25}(min|\*|$)|ergebnis[^\d]{0,12}15\b|^\D*15\D*$/im.test(t); } },
    { k: "quelle", art: "Recherche", text: "Warum wurde der Eiffelturm 1909 nicht abgebaut?", ok: function (t) { return /funk|radio|telegra|antenn|wireless/i.test(t) && /https?:\/\//.test(t); } },
    { k: "brief", art: "Entwurf", text: "Schreibe eine freundliche Absage an einen Handwerker in höchstens 45 Wörtern. Nenne den 14. Januar und als Grund den Umzug. Nur den fertigen Text.", ok: function (t) { t = String(t || "").replace(/\n*Prüfung:[\s\S]*$/, ""); return (t.match(/[\p{L}\p{N}]+/gu) || []).length <= 45 && /14\.\s?Januar/.test(t) && /umz/i.test(t); } },
    { k: "programm", art: "Programm", text: "Python: Gib als Liste alle Zahlen von 1 bis 200 aus, die durch 7 teilbar sind und deren Quersumme gerade ist.", ok: function (t) { return folge(t, SOLL); } },
    { k: "auswahl", art: "Zusammenfassen", text: "Nenne nur die Kunden, die mehr als 500 Euro schulden, höchster Betrag zuerst, je Zeile Name und Betrag. Material: Berger schuldet 480 Euro. Yilmaz schuldete 900 Euro und hat davon 450 bezahlt. Kowalski schuldet 1.250 Euro. Nguyen schuldet 510 Euro. Roth schuldet 95 Euro, seine Schwester Meier 730 Euro.", ok: function (t) { t = String(t || ""); var k = t.indexOf("Kowalski"), m = t.indexOf("Meier"), n = t.indexOf("Nguyen"); return k >= 0 && m > k && n > m && !/Berger|Yilmaz|Roth\b/.test(t); } }
  ];
  /* l: [{ok, anfr, ms}] */
  A.summe = function (l) { return { gut: l.filter(function (x) { return x.ok; }).length, n: l.length, anfr: l.reduce(function (s, x) { return s + x.anfr; }, 0), s: Math.round(l.reduce(function (s, x) { return s + x.ms; }, 0) / 1000) }; };
  A.satz = function (e, f) { var a = A.summe(e), b = A.summe(f); return "ein Gehirn " + a.gut + "/" + a.n + " mit " + a.anfr + " Anfragen in " + a.s + " s, FLINK-BOT " + b.gut + "/" + b.n + " mit " + b.anfr + " Anfragen in " + b.s + " s"; };
  A.buchen = function (b, art, ohneKi, anfr, ms, gut) { b = Object.assign({ n: 0, frei: 0, anfr: 0, ms: 0, gut: 0, art: {} }, b); b.art = Object.assign({}, b.art); b.n++; if (ohneKi) b.frei++; b.anfr += anfr; b.ms += ms; if (gut) b.gut++; b.art[art] = (b.art[art] || 0) + 1; return b; };
  A.text = function (b) { return b && b.n ? "NUTZEN " + b.n + " Aufträge, " + b.gut + " gelöst, " + b.frei + " ganz ohne KI, im Schnitt " + Math.round(b.anfr / b.n * 10) / 10 + " Anfragen und " + Math.round(b.ms / b.n / 1000) + " s" : ""; };
  if (typeof module !== "undefined" && module.exports) { module.exports = A; return; } w.FBAlltag = A;
})(typeof window !== "undefined" ? window : this);

var RUFE = 0;
/* Werkzeuge zuerst: gilt für jeden Eingang. Ohne Gehirn, ohne Netz, ohne Limit */
function werkAuftrag(a){ if(!/^(rechnen|erledigen|frage|antwort)$/i.test(String(a.art || "").trim()) || String(a.roh || a.text).length > 600) return Promise.resolve(false); return werkzeug(String(a.roh || a.text).trim()).then(function(t){ if(!t) return false; a.stand = "erledigt"; a.ergebnis = postGlatt(t).slice(0, 12000); a.wer = "Code, ohne KI"; a.anfr = 0; a.fertig = Date.now(); if(gToken()) a.ablegen = true; delete a.fehler; return true; }, function(){ return false; }); }
function nutzBuch(a, ohneKi, anfr, ms){ schreib("fb_nutzen", FBAlltag.buchen(lies("fb_nutzen", {}), String(a.art || "").trim().toLowerCase(), ohneKi, anfr, ms, a.stand === "erledigt")); }
function aufEins(a){
  var r0 = RUFE, z = Date.now(); return werkAuftrag(a).then(function(ja){ if(ja) return nutzBuch(a, true, 0, Date.now() - z); return aufGehirn(a).then(function(){ a.anfr = RUFE - r0; if(a.stand !== "offen") nutzBuch(a, a.anfr === 0, a.anfr, Date.now() - z); }); });
}
/* Alle wartenden Aufträge, die der Code allein kann */
function werkAlle(){ var l = lies("fb_auftraege", []).filter(function(a){ return a.stand === "offen" && !a.plan && !a.wz && /^(rechnen|erledigen|frage|antwort)$/i.test(String(a.art || "").trim()); }); if(!l.length) return null; return l.reduce(function(p, a){ return p.then(function(){ var z = Date.now(); return werkAuftrag(a).then(function(ja){ a.wz = 1; if(ja) nutzBuch(a, true, 0, Date.now() - z); var alle = lies("fb_auftraege", []); alle.forEach(function(x, i){ if(x.nr === a.nr) alle[i] = a; }); schreib("fb_auftraege", alle); }); }); }, Promise.resolve()).then(function(){ aufZeige(); PB.letzt = 0; }); }
function alltagLauf(){
  var e = [], f = [], tag = lies("fb_nutzen", {});
  return FBAlltag.AUFGABEN.reduce(function(p, x){ return p.then(function(){ var z = Date.now(), r0 = RUFE; return koepfe({msgs: []}, [{sys: FBNetz.KNAPP, p: "Art: " + x.art + "\n\n" + x.text, temp: 0.2}]).then(function(l){ return l[0].t; }, function(q){ if(FBFolge.nurVoll(q && q.message)) throw q; return ""; }).then(function(t){ e.push({ok: x.ok(t), anfr: RUFE - r0, ms: Date.now() - z}); var a = {nr: "ALLTAG-" + x.k, von: "Test", art: x.art, text: x.text, stand: "offen"}; z = Date.now(); r0 = RUFE; return aufEins(a).then(function(){ f.push({ok: x.ok(a.ergebnis || ""), anfr: RUFE - r0, ms: Date.now() - z}); }); }); }); }, Promise.resolve()).then(function(){ schreib("fb_nutzen", tag); var fehl = FBAlltag.AUFGABEN.filter(function(x, i){ return !f[i].ok; }).map(function(x){ return x.k; }); var satz = FBAlltag.satz(e, f) + (fehl.length ? ". FLINK-BOT scheiterte an: " + fehl.join(", ") : ""); etSoll(FBAlltag.summe(f).gut >= FBAlltag.summe(e).gut, "FLINK-BOT schlechter als ein Gehirn: " + satz); return satz; });
}
