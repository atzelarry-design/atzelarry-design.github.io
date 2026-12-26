/* Stil nachbauen, nach der Clean-Room-Methode: Wer analysiert, sieht den Text. Wer schreibt, sieht nur den Bauplan.
   1. Zerlegen (S.abdruck): Der Text wird bis ins Kleine vermessen. Heraus kommt ein Abdruck aus Zahlen: Silben, Reimlänge, Reimarten, Schema, Binnenreime, Ton, Witz-Kniffe.
   2. Urteilen (S.urteil): Das Sieb, das an seinen Urteilen gelernt hat, trennt die Reime des Textes in stark und schwach. Auch ein Vorbild schreibt nicht nur Gutes.
   3. Bauplan (S.bauplan): Aus dem Abdruck wird eine Anleitung in Worten. Die Stärken bleiben, die gemessenen Schwächen werden ausdrücklich verboten („besser als das Vorbild“).
      Im Bauplan steht keine einzige Zeile und kein Reim aus dem Text. Nur er geht an die KI.
   4. Prüfen (S.treffer, S.geklaut): Das Ergebnis wird am Abdruck gemessen. Und keine Zeile darf vier Wörter am Stück mit dem Vorbild gemeinsam haben.
   Gespeichert wird nur der Abdruck (Zahlen), nie der Text. */
(function (root) {
  "use strict";
  var S = {}, M = root.Methode, O = root.Ohr, A = root.Analyse, W = root.Wissen, WZ = root.Witz;
  function rund(x, n) { var f = Math.pow(10, n || 0); return Math.round(x * f) / f; }
  function anteil(a, b) { return b ? Math.round(100 * a / b) : 0; }
  var UMGANG = /(?:^|[^a-zäöüß])(hab|nen|ne|nem|ner|ham|is|nix|ma|mal|halt|eh|digga|dicka|alter|ey|yo|jo|mudda|vadda|kannste|machste|haste|willste|biste|geht's|gibt's|ich's|so'n|auf'm|in'n)(?![a-zäöüß])/i;
  S.abdruck = function (text) {
    var r = A.lies(M.saeubere(text)), Z = r.zeilen, n = Z.length, b = W.blick(Z), z = {}, i; b.forEach(function (x) { z[x.id] = x.zahl; });
    if (n < 4) { return null; }
    var sil = 0, streu = 0, reime = 0, lang = 0, ich = 0, du = 0, frage = 0, umg = 0, derb = 0, bild = 0, wl = 0, wn = 0, wie = 0, kette = 1, maxKette = 1;
    Z.forEach(function (x) { sil += x.silben; }); sil /= n; Z.forEach(function (x, k) {
      streu += Math.abs(x.silben - sil); if (x.mit >= 0 && x.n) { reime++; lang += x.n; }
      if (/(?:^|[^a-zäöüß])(ich|mein\w*|mir|mich)(?![a-zäöüß])/i.test(x.t)) { ich++; } if (/(?:^|[^a-zäöüß])(du|dein\w*|dir|dich)(?![a-zäöüß])/i.test(x.t)) { du++; } if (/[?!]\s*$/.test(x.t)) { frage++; }
      if (UMGANG.test(x.t)) { umg++; } var wz = WZ.lies(x.t); if (wz.kniffe.some(function (q) { return q.k === "derb"; })) { derb++; } if (wz.kniffe.some(function (q) { return q.k === "vergleich"; })) { wie++; } if (M.bildhaft(x.t.split(" ").slice(1).join(" "))) { bild++; }
      x.t.split(/\s+/).forEach(function (w) { w = w.replace(/[^A-Za-zÄÖÜäöüß]/g, ""); if (w) { wl += w.length; wn++; } });
      if (k && x.buchst && x.buchst !== "–" && x.buchst === Z[k - 1].buchst && x.s === Z[k - 1].s) { kette++; maxKette = Math.max(maxKette, kette); } else { kette = 1; }
    });
    var schemata = ["paarreim", "kreuzreim", "umarmend", "haufenreim", "halbkreuz"].map(function (id) { return { id: id, n: z[id] || 0 }; }).sort(function (x, y) { return y.n - x.n; }), hu = WZ.profil(Z.map(function (x) { return x.t; }));
    return { n: n, silben: rund(sil, 1), streu: rund(streu / n, 1), reimquote: anteil(reime + Z.filter(function (x) { return x.hat && x.mit < 0; }).length, n), reimlang: reime ? rund(lang / reime, 1) : 0,
      multi: anteil(z.multi || 0, reime), einsilbig: anteil(z.einsilbig || 0, reime), rein: anteil(z.reiner || 0, reime), spalt: anteil(z.spaltreim || 0, reime), identisch: z.identisch || 0, waisen: z.waise || 0,
      binnen: rund((z.binnenreim || 0) / n, 2), schema: schemata[0].n ? schemata[0].id : "", kette: maxKette, ich: anteil(ich, n), du: anteil(du, n), ausruf: anteil(frage, n), umgang: anteil(umg, n), derb: anteil(derb, n), bild: anteil(bild, n), vergleich: anteil(wie, n),
      wortlang: wn ? rund(wl / wn, 1) : 0, humor: hu.top.filter(function (x) { return x.k !== "derb"; }).slice(0, 3).map(function (x) { return x.k; }) };
  };
  /* In einfachen Sätzen: So ist der Text gebaut. Mit Fachwort-Kennungen zum Antippen. */
  S.saetze = function (f) {
    var aus = [], name = function (id) { return (W.eintrag({}, id) || {}).name || id; };
    aus.push({ t: f.n + " Zeilen, im Schnitt " + String(f.silben).replace(".", ",") + " Silben. " + (f.streu <= 1.2 ? "Alle Zeilen sind etwa gleich lang." : "Die Zeilen sind verschieden lang."), ids: ["silbendichte"] });
    aus.push({ t: f.reimquote + " von 100 Zeilen reimen. Ein Reim ist im Schnitt " + String(f.reimlang).replace(".", ",") + " Silben lang. " + f.multi + " von 100 Reimen gehen über drei oder mehr Silben.", ids: f.multi >= 30 ? ["multi"] : f.einsilbig >= 40 ? ["einsilbig"] : ["doppelreim"] });
    aus.push({ t: (f.rein >= 60 ? "Meist saubere Reime." : "Meist reimen nur die Vokale.") + (f.spalt >= 25 ? " Oft reimt ein langes Wort auf mehrere kurze." : ""), ids: [f.rein >= 60 ? "reiner" : "assonanz"].concat(f.spalt >= 25 ? ["spaltreim"] : []) });
    if (f.schema || f.kette >= 3) { aus.push({ t: (f.schema ? "Häufigstes Schema: " + name(f.schema) + "." : "") + (f.kette >= 3 ? " Längste Reimkette: " + f.kette + " Zeilen." : ""), ids: (f.schema ? [f.schema] : []).concat(f.kette >= 3 ? ["reimkette"] : []) }); }
    if (f.binnen >= 0.15) { aus.push({ t: "Reime mitten in der Zeile: etwa " + String(rund(f.binnen * 4, 1)).replace(".", ",") + " auf vier Zeilen.", ids: ["binnenreim"] }); }
    aus.push({ t: "Ton: " + (f.derb >= 20 ? "derb" : f.derb >= 5 ? "frech" : "sauber") + ", " + (f.umgang >= 25 ? "viel Umgangssprache" : "wenig Umgangssprache") + ". " + (f.ich >= 40 ? "Viel „ich“." : "") + (f.du >= 30 ? " Spricht oft jemanden an." : "") + (f.bild >= 40 ? " Viele Dinge zum Anfassen." : ""), ids: f.du >= 30 ? ["battlerap"] : f.ich >= 40 ? ["representer"] : [] });
    if (f.humor.length || f.vergleich >= 10) { aus.push({ t: "Witz: " + (f.humor.length ? "vor allem " + f.humor.map(function (k) { return WZ.KNIFFE[k]; }).join(", ") : "") + (f.vergleich >= 10 ? (f.humor.length ? ". " : "") + "Oft Vergleiche mit „wie“" : "") + ".", ids: (f.humor.indexOf("fall") >= 0 ? ["fallhoehe"] : []).concat(f.vergleich >= 10 ? ["vergleich"] : []) }); }
    return aus;
  };
  /* Stark und schwach nach seinem Geschmack: Das Sieb urteilt über jede Reim-Karte des Textes. { gut, schwach, offen, gruendeGut, gruendeSchwach, schwachEnden } */
  S.urteil = function (text, sieb) {
    var k = M.karten(M.saeubere(text), { max: 80 }).karten || [], gut = 0, schwach = 0, offen = 0, gg = {}, gs = {}, enden = [];
    k.forEach(function (x) { var u = sieb.urteil(x); if (u.gut > 0) { gut++; u.gruende.forEach(function (g) { gg[g] = (gg[g] || 0) + 1; }); } else if (u.gut < 0) { schwach++; u.gruende.forEach(function (g) { gs[g] = (gs[g] || 0) + 1; }); if (x.enden && enden.length < 6) { enden.push(M.kern(x)); } } else { offen++; } });
    function top(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 3); }
    return { karten: k.length, gut: gut, schwach: schwach, offen: offen, gruendeGut: top(gg), gruendeSchwach: top(gs), schwachEnden: enden };
  };
  /* Der Bauplan: Anleitung in Worten, nur aus Zahlen. Stärken übernehmen, Schwächen verbieten. u = Ergebnis von S.urteil (darf fehlen). */
  S.bauplan = function (f, u) {
    var t = [], name = function (id) { return (W.eintrag({}, id) || {}).name || id; };
    t.push("Jede Zeile hat etwa " + Math.round(f.silben) + " Silben" + (f.streu <= 1.2 ? " (höchstens eine mehr oder weniger)." : ". Die Länge darf etwas schwanken."));
    t.push("Reime im Schnitt über " + Math.max(2, Math.round(f.reimlang)) + " Silben" + (f.multi >= 30 ? ", gern über drei und mehr" : "") + ". " + (f.rein >= 60 ? "Die Reime sind sauber, auch die Mitlaute stimmen." : "Es reicht, wenn die Vokale stimmen.") + (f.spalt >= 25 ? " Oft reimt ein langes Wort auf mehrere kurze." : ""));
    if (f.schema) { t.push("Reimschema: meist " + name(f.schema) + "."); } if (f.kette >= 4) { t.push("Lange Reimketten: bis zu " + f.kette + " Zeilen auf denselben Klang."); }
    if (f.binnen >= 0.15) { t.push("Dazu Reime mitten in der Zeile, etwa " + Math.max(1, Math.round(f.binnen * 4)) + " auf vier Zeilen."); }
    t.push("Ton: " + (f.derb >= 20 ? "derb, Schimpfwörter sind normal" : f.derb >= 5 ? "frech, ab und zu ein Schimpfwort" : "ohne Schimpfwörter") + "; " + (f.umgang >= 25 ? "viel Umgangssprache (hab, nen, ne)" : "eher ausgeschrieben") + "." + (f.ich >= 40 ? " Viel aus der Ich-Sicht." : "") + (f.du >= 30 ? " Oft wird ein Gegner direkt angesprochen." : "") + (f.bild >= 40 ? " In fast jeder zweiten Zeile ein Ding zum Anfassen (Ort, Marke, Gegenstand)." : ""));
    if (f.humor.length) { t.push("Witz: vor allem " + f.humor.map(function (k) { return WZ.KNIFFE[k]; }).join(", ") + "." + (f.vergleich >= 10 ? " Dazu Vergleiche mit „wie“." : "")); }
    var besser = []; if (f.einsilbig >= 20) { besser.push("keine Reime über nur eine Silbe"); } if (f.identisch) { besser.push("nie dasselbe Wort zweimal als Reim"); } if (f.waisen >= 2) { besser.push("keine Zeile ohne Reim"); } if (f.streu > 2) { besser.push("gleichmäßigere Zeilenlängen"); }
    ((u && u.gruendeSchwach) || []).forEach(function (g) { var s = /billig/.test(g) ? "keine billigen Reime auf bloße Endungen" : /kein Bild/.test(g) ? "jeder Reim macht ein Bild" : /eine Silbe/.test(g) ? "keine Reime über nur eine Silbe" : /[äa]hnlich/.test(g) ? "Reime, die wirklich gleich klingen" : ""; if (s && besser.indexOf(s) < 0) { besser.push(s); } });
    return "STIL-BAUPLAN (nur Zahlen und Regeln, aus einem vermessenen Vorbild; kein Wort daraus ist bekannt und keins darf nachgeahmt werden):\n- " + t.join("\n- ") + (besser.length ? "\nBESSER ALS DAS VORBILD: " + besser.join("; ") + "." : "");
  };
  /* Wie gut trifft ein neuer Text den Abdruck? 0 bis 100, mit den größten Abweichungen in Worten. */
  S.treffer = function (neu, f) {
    var g = S.abdruck(neu); if (!g) { return { quote: 0, anders: ["Der neue Text ist zu kurz zum Vermessen."] }; }
    var p = [], anders = []; function nah(a, b, spiel, wort) { var w = Math.max(0, 1 - Math.abs(a - b) / spiel); p.push(w); if (w < 0.5) { anders.push(wort + ": Vorbild " + String(b).replace(".", ",") + ", neu " + String(a).replace(".", ",")); } }
    nah(g.silben, f.silben, 3, "Silben je Zeile"); nah(g.reimlang, f.reimlang, 2.5, "Reimlänge"); nah(g.reimquote, f.reimquote, 50, "Zeilen mit Reim (von 100)"); nah(g.multi, f.multi, 60, "lange Reime (von 100)"); nah(g.derb, f.derb, 40, "derbe Zeilen (von 100)"); nah(g.ich, f.ich, 60, "Ich-Zeilen (von 100)"); nah(g.bild, f.bild, 60, "Zeilen mit Ding (von 100)");
    var s = 0; p.forEach(function (x) { s += x; }); return { quote: Math.round(100 * s / p.length), anders: anders.slice(0, 3), neu: g };
  };
  /* Abschreib-Sperre: Hat die neue Zeile vier Wörter am Stück mit dem Vorbild gemeinsam? Oder dasselbe Zeilenende (ab drei Silben)? */
  S.vierer = function (text) { var da = {}; M.saeubere(text).split("\n").forEach(function (l) { var w = M.norm(l).split(" ").filter(Boolean), i; for (i = 0; i + 4 <= w.length; i++) { da[w.slice(i, i + 4).join(" ")] = 1; } if (w.length >= 2) { var e = w.slice(-2).join(" "); if (O.zahl(e) >= 3) { da["$" + e] = 1; } } }); return da; };
  S.geklaut = function (zeile, vierer) { var w = M.norm(zeile).split(" ").filter(Boolean), i; for (i = 0; i + 4 <= w.length; i++) { if (vierer[w.slice(i, i + 4).join(" ")]) { return true; } } return w.length >= 2 && !!vierer["$" + w.slice(-2).join(" ")]; };
  /* Mehrere Abdrücke (mehrere Songs eines Künstlers) zu einem Künstler-Stil mitteln. Nur Zahlen. */
  S.mittel = function (fs) {
    fs = (fs || []).filter(Boolean); if (!fs.length) { return null; } var aus = { n: 0, songs: fs.length }, zahl = ["silben", "streu", "reimquote", "reimlang", "multi", "einsilbig", "rein", "spalt", "binnen", "ich", "du", "ausruf", "umgang", "derb", "bild", "vergleich", "wortlang"], sch = {}, hu = {};
    zahl.forEach(function (k) { var su = 0; fs.forEach(function (f) { su += f[k] || 0; }); aus[k] = rund(su / fs.length, k === "binnen" ? 2 : 1); });
    aus.identisch = 0; aus.waisen = 0; aus.kette = 0; fs.forEach(function (f) { aus.n += f.n; aus.identisch += f.identisch || 0; aus.waisen += f.waisen || 0; aus.kette = Math.max(aus.kette, f.kette || 0); if (f.schema) { sch[f.schema] = (sch[f.schema] || 0) + 1; } (f.humor || []).forEach(function (h, i) { hu[h] = (hu[h] || 0) + 3 - i; }); });
    aus.waisen = Math.round(aus.waisen / fs.length); aus.identisch = Math.round(aus.identisch / fs.length);
    aus.schema = Object.keys(sch).sort(function (a, b) { return sch[b] - sch[a]; })[0] || ""; aus.humor = Object.keys(hu).sort(function (a, b) { return hu[b] - hu[a]; }).slice(0, 3); return aus;
  };
  S.urteilSumme = function (us) {
    var aus = { karten: 0, gut: 0, schwach: 0, offen: 0, gruendeGut: [], gruendeSchwach: [], schwachEnden: [] }, gg = {}, gs = {};
    (us || []).forEach(function (u) { aus.karten += u.karten; aus.gut += u.gut; aus.schwach += u.schwach; aus.offen += u.offen; u.gruendeGut.forEach(function (g, i) { gg[g] = (gg[g] || 0) + 3 - i; }); u.gruendeSchwach.forEach(function (g, i) { gs[g] = (gs[g] || 0) + 3 - i; }); aus.schwachEnden = aus.schwachEnden.concat(u.schwachEnden.slice(0, 2)); });
    function top(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 3); } aus.gruendeGut = top(gg); aus.gruendeSchwach = top(gs); aus.schwachEnden = aus.schwachEnden.slice(0, 6); return aus;
  };
  root.Stil = S; if (typeof module === "object" && module.exports) { module.exports = S; }
})(typeof window !== "undefined" ? window : globalThis);
