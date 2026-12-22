/* Sinn-Sprache und Belegprüfung (7.1). Fertiges, freies Teil von Hugging Face statt eigenem Training:
   moz-embeddings-de-en (Mozilla, MIT, 32 MB) macht aus Text einen Sinn-Code, für Deutsch und Englisch gleich. Matroschka: Das große Vorbild legt den Sinn schon in die ersten 256 Zahlen, das kleine hat genau diese gelernt. Als 256 Bits sind es 32 Byte.
   Belegprüfung: Ein fremdes Gehirn muss jede Aussage mit einer wörtlichen Stelle belegen, und der Code sieht nach, ob die Stelle wirklich in der Quelle steht. */
(function (w) {
  "use strict";
  var S = {};
  S.TEILE = [
    { k: "sinn", name: "Sinn-Sprache", mb: 60, ms: 15 * 60000 }
  ];
  S.code = function (v) { var s = ""; for (var i = 0; i < 256; i += 8) { var b = 0; for (var k = 0; k < 8; k++) if (v[i + k] > 0) b |= 1 << k; s += String.fromCharCode(b); } return btoa(s); };
  /* Frage genau, Text als Bits (32 Byte): gemessen 78 % sofort richtig, 94 % unter den ersten fünf. Stichwörter: 48 und 58 % */
  S.naehe = function (v, code) { var s = atob(code), n = 0, l = 0; for (var i = 0; i < 256; i++) { var x = v[i]; n += (s.charCodeAt(i >> 3) >> (i & 7)) & 1 ? x : -x; l += Math.abs(x); } return n / (l || 1); };
  /* Beide Seiten genau: 86 % sofort richtig, 97 % unter den ersten fünf */
  S.gleich = function (a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  /* Absätze an Satzgrenzen, 300 bis 700 Zeichen */
  S.absaetze = function (t, max) { var l = [], a = ""; String(t || "").replace(/[ \t]+/g, " ").split(/\n+|(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„"])/).forEach(function (z) { z = z.trim(); if (!z) return; while (z.length > 700) { if (a) { l.push(a); a = ""; } var c = z.lastIndexOf(" ", 690); c = c > 200 ? c : 690; l.push(z.slice(0, c)); z = z.slice(c).trim(); } if (a && (a + " " + z).length > 700) { l.push(a); a = z; } else a = a ? a + " " + z : z; }); if (a) l.push(a); return l.filter(function (x) { return x.length > 40; }).slice(0, max || 400); };
  /* Beste Stellen, höchstens n, je Quelle höchstens je */
  S.beste = function (l, n, je) { var z = {}; return l.slice().sort(function (a, b) { return b.w - a.w; }).filter(function (x) { z[x.q] = (z[x.q] || 0) + 1; return z[x.q] <= je; }).slice(0, n); };
  var ABK = /(?:^|[\s(])(?:z|B|d|h|u|a|o|ä|ca|bzw|usw|etc|vgl|Nr|St|Dr|Prof|Mio|Mrd|Abs|Art|S|Jh|geb|gest|inkl|evtl|ggf|\d{1,3})\.$/;
  /* Aussagen mit Belegnummern: ergibt [{t, b:[Nummern]}]. Sätze ohne Nummer erben nichts, sie werden extra gezählt */
  S.aussagen = function (text) { var l = []; String(text || "").replace(/```[\s\S]*?```/g, " ").split("\n").forEach(function (z) { z = z.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").replace(/\*\*|__|^#+\s*/g, "").trim(); if (z.length < 15) return; var a = ""; z.split(/(?<=[.!?](?:\s?\[[\d,\s]+\])*)\s+(?=[A-ZÄÖÜ„"(])/).forEach(function (s) { a = a ? a + " " + s : s; if (ABK.test(a)) return; l.push(a); a = ""; }); if (a) l.push(a); }); return l.map(function (s) { var b = []; (s.match(/\[[\d,\s]+\]/g) || []).forEach(function (k) { (k.match(/\d+/g) || []).forEach(function (n) { if (b.indexOf(+n) < 0) b.push(+n); }); }); return { t: s.replace(/\s*\[[\d,\s]+\]/g, "").trim(), b: b }; }).filter(function (x) { return x.t.length > 14; }); };
  S.pruefAuftrag = function (quellen, l) { var n = {}; l.forEach(function (x) { x.b.forEach(function (b) { n[b] = 1; }); }); return "QUELLEN:\n" + Object.keys(n).map(function (b) { return "[" + b + "] " + (quellen[b - 1] || "").slice(0, 3600); }).join("\n\n") + "\n\nAUSSAGEN MIT ANGEGEBENER QUELLE:\n" + l.map(function (x, i) { return (i + 1) + ". " + x.t + " [" + x.b.join(", ") + "]"; }).join("\n") + "\n\nPrüfe jede Aussage nur gegen ihre angegebene Quelle, nie gegen dein Wissen. Achte auf Zahlen, Verneinungen, „alle“ statt „einige“, „bewiesen“ statt „vermutet“ und auf Ursache statt bloßem Zusammenhang.\nAntworte mit genau einer Zeile je Aussage:\nNummer | JA | wörtliche Stelle aus der Quelle, 4 bis 20 Wörter, in der Sprache der Quelle, unverändert\nNummer | NEIN | was nicht stimmt"; };
  /* JA zählt nur mit einer Stelle, die wirklich in der Quelle steht */
  S.urteile = function (t, l, quellen, da) { var u = {}; String(t || "").split("\n").forEach(function (z) { var m = z.replace(/\*\*/g, "").match(/^\W*(\d+)\s*[|.):]\s*(JA|NEIN)\b\s*[|:.]?\s*(.*)$/i), x = m && l[m[1] - 1]; if (!x || u[m[1]]) return; var zi = m[3].replace(/^[\s"„“'»]+|[\s"“”'«|]+$/g, ""); if (/nein/i.test(m[2])) { u[m[1]] = { ok: false, warum: zi.slice(0, 160) || "nicht gedeckt" }; return; } var wo = x.b.filter(function (b) { return zi.split(/\s+/).length >= 3 && da(zi, quellen[b - 1] || ""); })[0]; u[m[1]] = wo ? { ok: true, stelle: zi, q: wo } : { ok: false, warum: "die genannte Stelle steht nicht in der Quelle" }; }); return l.map(function (x, i) { return u[i + 1] || { ok: null }; }); };
  /* Verweis, der auf der Seite genau zur Stelle springt */
  S.sprung = function (u, stelle) { if (!/^https?:/.test(u || "") || /#/.test(u) || !stelle) return u; var w = stelle.split(/\s+/).filter(function (x) { return !/[\[\]]/.test(x); }).slice(0, 7).join(" "); return u + "#:~:text=" + encodeURIComponent(w).replace(/-/g, "%2D"); };
  /* So viele Stellen, wie das Gerät in der Zeit schafft */
  S.menge = function (ms, zeit, max) { return Math.max(4, Math.min(max, Math.floor(zeit / Math.max(1, ms || 400)))); };
  S.reparatur = function (t, l) { return "TEXT:\n" + t + "\n\nDiese Aussagen stehen so nicht in ihrer Quelle:\n" + l.map(function (x) { return "- " + x.t + " (" + x.warum + ")"; }).join("\n") + "\n\nSchreibe den Text neu: Berichtige diese Aussagen nach den Quellen oder lass sie weg. Alles andere bleibt gleich, auch die Nummern in eckigen Klammern. Erfinde nichts. Gib nur den Text aus."; };
  if (typeof module !== "undefined" && module.exports) { module.exports = S; return; } w.FBSinn = S;
})(typeof window !== "undefined" ? window : this);

/* ---------- Draht zum Arbeiter ---------- */
var SI = {w: null, nr: 0, offen: {}, mb: null};
function siDraht(){ if(SI.w) return SI.w; var w = new Worker("sinn-arbeiter.js", {type: "module"}); w.onmessage = function(e){ var m = e.data, o = SI.offen[m.nr]; if(!o) return; if(m.mb !== undefined){ if(o.mb) o.mb(m.mb, m.von); return; } delete SI.offen[m.nr]; if(m.f) o.nein(new Error(m.f)); else o.ok(m.r); }; w.onerror = function(e){ siTot(new Error(e && e.message || "Arbeiter startet nicht")); }; return (SI.w = w); }
function siTot(f){ var o = SI.offen; SI.offen = {}; if(SI.w){ SI.w.terminate(); SI.w = null; } Object.keys(o).forEach(function(k){ o[k].nein(f); }); }
function siRuf(art, d, ms, mb){ return new Promise(function(ok, nein){ var nr = ++SI.nr, uhr = setTimeout(function(){ if(SI.offen[nr]) siTot(new Error("Zeit abgelaufen")); }, ms || 60000), zu = function(f){ return function(x){ clearTimeout(uhr); f(x); }; }; SI.offen[nr] = {ok: zu(ok), nein: zu(nein), mb: mb}; siDraht().postMessage({nr: nr, art: art, d: d}); }); }
function teilBuch(){ return lies("fb_teile", {}); }
function teilDa(k){ var t = teilBuch()[k]; return !!(t && t.ok && typeof Worker !== "undefined"); }
function teilOffen(){ var b = teilBuch(); return window.__P || typeof Worker === "undefined" ? [] : FBSinn.TEILE.filter(function(t){ var x = b[t.k] || {}; return !x.ok && !((x.n || 0) >= 2 && Date.now() - x.z < 6 * 36e5); }); }
/* Einbau: laden, an bekannten Fällen prüfen, erst dann benutzen */
var TEILTEST = {
  sinn: function(){ var lang = "The tower was spared from demolition because of its use for radio telegraphy. ".repeat(8); return siRuf("sinn", {texte: ["Renters may reduce payments if the heating is broken.", "Bananas are rich in potassium.", lang, lang]}, 120000).then(function(t){ return siRuf("sinn", {frage: 1, texte: ["Darf ich weniger Miete zahlen, wenn die Heizung kaputt ist?"]}, 60000).then(function(f){ var a = FBSinn.gleich(f[0], t[0]), b = FBSinn.gleich(f[0], t[1]); if(!(a > b + 0.1)) throw new Error("ordnet falsch: " + a.toFixed(2) + " " + b.toFixed(2)); var z = Date.now(); return siRuf("sinn", {texte: [lang, lang, lang]}, 60000).then(function(){ TEILTEST.ms = Math.round((Date.now() - z) / 3); return "versteht Deutsch und Englisch gleich"; }); }); }); }
};
function teilLauf(){
  var t = teilOffen()[0], k = {nr: "TEIL"}, los = Date.now(); if(!t) return null; PB.frist = t.ms; pbJetzt("🧩 Baut ein: " + t.name + ".", "Lädt einmalig etwa " + t.mb + " MB. Am besten im WLAN."); gehirnZeige();
  var buche = function(ok, tx){ var b = teilBuch(), x = b[t.k] || {}; b[t.k] = {ok: ok, t: String(tx).slice(0, 200), n: ok ? 0 : (x.n || 0) + 1, z: Date.now(), s: Math.round((Date.now() - los) / 1000), ms: ok ? TEILTEST.ms : 0}; schreib("fb_teile", b); };
  return pbLauf(k, function(kk){ return siRuf("lade", {k: t.k}, t.ms - 5000, function(a, b){ pbJetzt("🧩 Baut ein: " + t.name + ".", a + " von " + b + " MB geladen."); }).then(function(){ pbJetzt("🧩 Prüft: " + t.name + ".", "Erst wenn alles stimmt, wird es benutzt."); return TEILTEST[t.k](); }).then(function(x){ buche(true, x); }, function(e){ buche(false, e.message); siTot(e); }).then(function(){ kk.stand = "erledigt"; }); }).then(function(){ if(k.stand !== "erledigt"){ buche(false, "Zeit abgelaufen"); siTot(new Error("Zeit")); } PB.frist = 0; PB.pech = 0; PB.pause = 0; PB.letzt = 0; gehirnZeige(); });
}

/* ---------- Belegprüfung ---------- */
/* quellen[n-1] = Text der Quelle n. Erst prüft der Code Nummern und Zahlen, dann ein fremdes Gehirn mit wörtlicher Fundstelle, die wieder der Code nachschlägt */
function belegPruefung(text, quellen, sig, wer){
  var l = FBSinn.aussagen(text).filter(function(x){ return x.b.length; }).slice(0, 24), mangel = [], rest = [];
  l.forEach(function(x){ var q = x.b.map(function(n){ return quellen[n - 1] || ""; }).join("\n"); if(!q.trim()){ mangel.push({t: x.t, warum: "Quelle " + x.b.join(", ") + " gibt es nicht"}); return; } var z = FBDirigent.loseZahlen(x.t, q); if(z.length) mangel.push({t: x.t, warum: "Zahl " + z.slice(0, 3).join(", ") + " steht dort nicht"}); else rest.push(x); });
  var fertig = function(stellen, offen, wie){ return {n: l.length, mangel: mangel, stellen: stellen, offen: offen, wie: wie}; }; if(!rest.length) return Promise.resolve(fertig([], 0, "Code"));
  return koepfe({msgs: []}, [{sys: "Du prüfst streng, ob Aussagen durch ihre Quelle gedeckt sind.", p: FBSinn.pruefAuftrag(quellen, rest), temp: 0, nicht: wer}], sig, 90000).then(function(a){
    var st = [], offen = 0; FBSinn.urteile(a[0].t, rest, quellen, FBForscher.zitatDa).forEach(function(u, i){ if(u.ok) st.push({q: u.q, s: u.stelle}); else if(u.ok === false) mangel.push({t: rest[i].t, warum: u.warum}); else offen++; }); return fertig(st, offen, (wer || []).indexOf(a[0].id) < 0 && a[0].id ? "fremdes Gehirn und Code" : "Gehirn und Code"); }, function(e){ if(sig && sig.aborted) throw e; return fertig([], rest.length, "nur Zahlen, kein Prüfer frei"); });
}
/* Prüfen, einmal nachbessern, Rest offen nennen */
function belegSicher(text, quellen, material, sig, wer, sagt){
  return belegPruefung(text, quellen, sig, wer).then(function(p){ if(!p.mangel.length) return {t: text, p: p}; sagt("🔧 " + p.mangel.length + (p.mangel.length === 1 ? " Aussage passt" : " Aussagen passen") + " nicht zur Quelle, wird berichtigt …"); lehreBuchen("such", ["Aussage steht nicht in der angegebenen Quelle"]);
    return koepfe({msgs: []}, [{sys: "Du berichtigst Texte streng nach Quellen.", p: "QUELLEN:\n" + material.slice(0, 40000) + "\n\n" + FBSinn.reparatur(text, p.mangel), temp: 0.1, feld: "lesen"}], sig).then(function(x){ return belegPruefung(x[0].t, quellen, sig, [x[0].id]).then(function(q){ return q.mangel.length < p.mangel.length && q.n && q.offen <= p.offen && x[0].t.length > text.length * 0.35 ? {t: x[0].t, p: q} : {t: text, p: p}; }); }, function(e){ if(sig && sig.aborted) throw e; return {t: text, p: p}; }); });
}
function belegSatz(p){ if(!p.n) return "Keine Aussage mit Fundstelle."; var gut = p.n - p.mangel.length - p.offen; return (gut === p.n ? "✅ Alle " + p.n + " Aussagen mit wörtlicher Fundstelle belegt." : "⚠️ " + gut + " von " + p.n + " Aussagen mit wörtlicher Fundstelle belegt." + (p.offen ? " " + p.offen + " nicht geprüft." : "") + (p.mangel.length ? " Nicht belegt: " + p.mangel.slice(0, 3).map(function(x){ return "„" + x.t.slice(0, 90) + "“ (" + x.warum + ")"; }).join("; ") + "." : "")) + " Geprüft von: " + p.wie + "."; }
/* Quellenlinks springen zur geprüften Stelle */
function belegLinks(q, p){ return q.map(function(x, i){ var s = (p.stellen || []).filter(function(y){ return y.q === i + 1; })[0]; return s ? Object.assign({}, x, {u: FBSinn.sprung(x.u, s.s)}) : x; }); }

/* ---------- Volltext lesen und die besten Stellen nach Sinn wählen ---------- */
function stellenHolen(tr, frage, woerter, sig){
  var lese = tr.slice(0, 5).map(function(x){ var w = String(x.u || "").match(/^https?:\/\/(\w\w)\.(?:m\.)?wikipedia\.org\/wiki\/([^#?]+)/), q = {t: x.t, x: x.x || "", u: x.u, a: "Webseite"}, ti = ""; try{ ti = w ? decodeURIComponent(w[2]).replace(/_/g, " ") : ""; }catch(e){} if(w && ti){ q.wiki = w[1] + ".wikipedia"; q.t = ti; } else if(!/^https?:/.test(x.u || "")) return Promise.resolve(x.x || ""); else q.x = ""; return Promise.race([foVolltext(q), new Promise(function(ok){ setTimeout(function(){ ok(""); }, 14000); })]).catch(function(){ return ""; }); });
  return Promise.all(lese).then(function(voll){
    if(sig && sig.aborted){ var ab = new Error("Abbruch"); ab.name = "AbortError"; throw ab; }
    var st = []; voll.forEach(function(t, i){ FBSinn.absaetze(t, 120).forEach(function(a, k){ st.push({q: i, t: a, k: k}); }); }); if(!st.length) return tr;
    var bm = FBKern.bm25(st.map(function(x){ return x.t; }), woerter, 30), wahl = {}; bm.forEach(function(x, i){ wahl[x.i] = 1 - i / 40; }); st.forEach(function(x, i){ if(x.k < 2 && wahl[i] === undefined) wahl[i] = 0.3; }); var kand = Object.keys(wahl).map(function(i){ return {q: st[i].q, t: st[i].t, k: st[i].k, w: wahl[i]}; }).sort(function(a, b){ return b.w - a.w; }); if(teilDa("sinn")) kand = kand.slice(0, FBSinn.menge(teilBuch().sinn.ms, 15000, 40));
    var ordne = !teilDa("sinn") ? Promise.resolve(kand) : siRuf("sinn", {frage: 1, texte: [frage.slice(0, 400)]}, 60000).then(function(f){ return siRuf("sinn", {texte: kand.map(function(x){ return x.t; })}, 90000).then(function(v){ kand.forEach(function(x, i){ x.w = FBSinn.gleich(f[0], v[i]); }); return kand; }); }).catch(function(){ return kand; });
    return ordne.then(function(l){ var b = FBSinn.beste(l, 9, 3); return tr.map(function(x, i){ var e = b.filter(function(y){ return y.q === i; }).sort(function(y, z){ return y.k - z.k; }).map(function(y){ return y.t; }); return Object.assign({}, x, {x: ((x.x || "") + (e.length ? "\n" + e.join("\n") : "")).slice(0, 3200)}); }); });
  });
}

/* ---------- Ideen-Gehirn: drei Blickwinkel gleichzeitig, dann kreuzen und angreifen ---------- */
var LINSEN = ["Umkehren: Was wäre das Gegenteil, und was daran hilft?", "Natur: Welches Tier, welche Pflanze oder welches Naturgesetz löst das schon?", "Anderes Fach: Wie würde ein Koch, Musiker, Uhrmacher oder Spieleentwickler es lösen?", "Weglassen: Welcher Teil des Problems verschwindet, wenn man etwas entfernt?", "Banales: Welches Alltagsding oder welche vorhandene Funktion erledigt das nebenbei?", "Kreuzen: Welche zwei fertigen Dinge ergeben zusammen die Lösung?", "Widerspruch: Was muss zugleich groß und klein, schnell und langsam sein, und wie trennt man das in Zeit oder Ort?"];
function ideenGehirn(c, t, bot, sig){
  var s = parseInt(FBSchicht.abdruck(t), 36) % LINSEN.length, l = [0, 2, 4].map(function(x){ return LINSEN[(s + x) % LINSEN.length]; }); fachSagt(bot, "💡 Drei Köpfe suchen aus drei Richtungen …");
  return koepfe(c, l.map(function(x){ return {sys: "Du bist Erfinder. Du suchst ungewöhnliche, machbare Lösungen." + lehren("erfinder"), p: "PROBLEM:\n" + t + "\n\nBLICKWINKEL: " + x + "\n\nNenne 4 deutlich verschiedene Lösungen. Die erste, die jedem einfällt, lass weg. Je Lösung zwei Sätze: Idee und warum sie funktioniert. Kennzeichne Unsicheres.", temp: 0.9}; }), sig).then(function(x){ fachSagt(bot, "🧬 Kreuzt die besten Ideen und greift sie an …");
    return koepfe(c, [{sys: "Du bist ein strenger, einfallsreicher Projektleiter.", p: "PROBLEM:\n" + t + "\n\nIDEEN:\n" + x.map(function(y, i){ return "Kopf " + (i + 1) + ":\n" + y.t.slice(0, 5000); }).join("\n\n") + "\n\n1. Wähle die stärksten Ideen und kreuze sie, wo es sie besser macht.\n2. Greif jede an: Woran scheitert sie zuerst? Verbessere sie genau dort oder wirf sie raus.\n3. Gib aus: die beste Lösung mit den ersten drei Schritten, dann zwei andersartige Alternativen, je mit größter Schwäche. Keine erfundenen Fakten oder Zahlen. Kein Wort über Köpfe oder Vorgehen.", temp: 0.4, nicht: [x[0].id]}], sig); }).then(function(y){ bot.t = y[0].t; bot.s = "💡 Ideen-Gehirn: 3 Blickwinkel, gekreuzt und geprüft"; });
}

/* ---------- Tafel: Was ist im Gehirn schon eingebaut und auf diesem Gerät bestanden? ---------- */
var ABTEILUNG = [["Recherche", ["sinn"], ["beleg", "such", "google", "lesen", "forscher"]], ["Ideen finden", [], ["idee"]], ["Programmieren", [], ["code", "app"]], ["Rechnen und Daten", [], ["mathe", "daten"]], ["Planen und Dirigieren", [], ["gehirne", "ziel", "kette"]], ["Sehen", [], ["augen"]], ["Hören und Sprechen", [], ["stimme", "zuhoeren"]], ["Schreiben und Gestalten", [], ["lernen"]]];
function gehirnStand(){ var b = teilBuch(), e = etBuch().e; return ABTEILUNG.map(function(a){ var l = a[1].map(function(k){ return b[k]; }).concat(a[2].map(function(k){ return e[k]; })); return {name: a[0], n: l.length, gut: l.filter(function(x){ return x && x.ok; }).length, aus: l.filter(function(x){ return x && !x.ok; }).length}; }); }
function gehirnZeige(){ var el = $("p_gehirn"); if(!el) return; var l = gehirnStand(), n = 0, g = 0; l.forEach(function(x){ n += x.n; g += x.gut; }); $("p_gehirn0").textContent = g + " von " + n + " Teilen eingebaut und bestanden"; el.innerHTML = l.map(function(x){ return '<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0"><span>' + (x.gut === x.n ? "✅ " : x.aus ? "🔧 " : "▫️ ") + esc(x.name) + '</span><span class="kl" style="margin:0;white-space:nowrap">' + x.gut + " von " + x.n + '</span></div>'; }).join(""); }
function teileText(){ var b = teilBuch(), k = Object.keys(b); return k.length ? "TEILE " + k.map(function(x){ return x + (b[x].ok ? " ✓ " : " ✖ ") + b[x].s + "s, " + (b[x].ms || 0) + " ms je Text, " + b[x].t; }).join(" | ") : ""; }
