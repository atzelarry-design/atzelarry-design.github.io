/* Sinn-Gedächtnis und Apple-Brücke (7.2). Zwei Grenzen weniger: FLINK-BOT vergisst nicht mehr, was er gelesen hat, und es gibt ein weiteres Gehirn ohne neues Konto. */
(function (w) {
  "use strict";
  var G = {};
  /* 256 Zahlen als 256 Byte: im Test genauso treffsicher wie die langen Zahlen */
  G.pack = function (v) { return Int8Array.from(v, function (x) { return Math.max(-127, Math.min(127, Math.round(x * 400))); }); };
  G.naehe = function (v, p) { var s = 0; for (var i = 0; i < p.length; i++) s += v[i] * p[i]; return s / 400; };
  /* Gemessen an 120 Fragen: ab 0,5 werden 74 % der passenden Stellen erinnert, 3 % aus fremden Themen rutschen durch */
  G.AB = 0.5;
  G.dazu = function (alt, neu, max, jetzt) { var da = {}, l = []; neu.concat(alt).forEach(function (x) { var k = x.u + "|" + x.t.slice(0, 80); if (da[k]) return; da[k] = 1; l.push(x); }); l = l.filter(function (x) { return jetzt - x.z < 180 * 864e5; }); return l.length <= max ? l : l.sort(function (a, b) { return (b.z + (b.n || 0) * 7 * 864e5) - (a.z + (a.n || 0) * 7 * 864e5); }).slice(0, max); };
  G.finden = function (v, l, max, je) { var z = {}; return l.map(function (x) { return { x: x, w: G.naehe(v, x.v) }; }).filter(function (y) { return y.w >= G.AB; }).sort(function (a, b) { return b.w - a.w; }).filter(function (y) { z[y.x.u] = (z[y.x.u] || 0) + 1; return z[y.x.u] <= (je || 2); }).slice(0, max || 4); };
  G.TRENN = "#####";
  G.paket = function (l, max) { var n = 0; return l.filter(function (a) { n += a.text.length; return a.text.length < 3500 && n < 24000; }).slice(0, max || 12); };
  G.antworten = function (t, n) { var l = String(t || "").split(/\n?\s*#{4,}\s*\n?/).map(function (x) { return x.trim(); }); while (l.length > n && !l[l.length - 1]) l.pop(); while (l.length > n && !l[0]) l.shift(); return l.length === n && l.every(Boolean) ? l : null; };
  /* Zweite Meinung: sind sich zwei Gehirne einig? Erst die Zahlen vergleichen, sonst die Wörter. null heißt: nicht vergleichbar */
  G.einig = function (a, b) { var z = function (t) { return (String(t || "").match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?(?!\d)|\d+(?:[.,]\d+)?/g) || []).map(function (x) { return String(parseFloat(/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(x) ? x.replace(/\./g, "").replace(",", ".") : x.replace(",", "."))); }); }, wo = function (t) { return (String(t || "").toLowerCase().match(/[a-zäöüß]{4,}/g) || []); }, za = z(a), zb = z(b);
    if (za.length && zb.length) { var kl = za.length <= zb.length ? za : zb, gr = kl === za ? zb : za; return kl.every(function (x) { return gr.indexOf(x) >= 0; }); }
    var wa = wo(a), wb = wo(b); if (wa.length < 2 || wb.length < 2) return wa.length && wb.length ? wa.join(" ") === wb.join(" ") : null; var k = wa.length <= wb.length ? wa : wb, g = k === wa ? wb : wa; return k.filter(function (x) { return g.indexOf(x) >= 0; }).length / k.length >= 0.5; };
  if (typeof module !== "undefined" && module.exports) { module.exports = G; return; } w.FBGed = G;
})(typeof window !== "undefined" ? window : this);

/* ---------- Gedächtnis: nur Stellen von öffentlichen Webseiten, nie Gespräche oder Dateien ---------- */
var GED = {l: null};
function gedLaden(){ return GED.l ? Promise.resolve(GED.l) : foSpeicher("lies", "sinn").then(function(l){ return (GED.l = Array.isArray(l) ? l : []); }, function(){ return (GED.l = []); }); }
function gedMerken(neu){ neu = neu.filter(function(x){ return /^https?:/.test(x.u || "") && x.v && x.t.length > 60; }); if(!neu.length) return Promise.resolve(); return gedLaden().then(function(l){ GED.l = FBGed.dazu(l, neu.map(function(x){ return {t: x.t.slice(0, 700), u: x.u, ti: String(x.ti || "").slice(0, 160), z: Date.now(), n: 0, v: FBGed.pack(x.v)}; }), 4000, Date.now()); schreib("fb_ged_n", GED.l.length); return foSpeicher("schreib", "sinn", GED.l); }).catch(function(){}); }
/* ergibt Treffer im Format der Suchdienste */
function gedHolen(frage){ if(!teilDa("sinn")) return Promise.resolve([]); return gedLaden().then(function(l){ if(!l.length) return []; return siRuf("sinn", {frage: 1, texte: [frage.slice(0, 400)]}, 30000).then(function(f){ var g = FBGed.finden(f[0], l, 5, 2), u = {}, aus = []; g.forEach(function(y){ y.x.n = (y.x.n || 0) + 1; if(u[y.x.u]){ u[y.x.u].x += "\n" + y.x.t; return; } aus.push(u[y.x.u] = {t: y.x.ti || y.x.u, u: y.x.u, x: y.x.t, von: ["Gedächtnis, gelesen am " + new Date(y.x.z).toLocaleDateString("de-DE")], ged: true}); }); return aus; }); }).catch(function(){ return []; }); }

/* ---------- Apple-Brücke: ein Kurzbefehl löst viele Aufgaben auf einmal mit Apples Modell ---------- */
var AP_NAME = "FLINK Gehirn", AP_TEST = [{nr: "T1", text: "Wie heißt die Hauptstadt von Frankreich? Antworte nur mit einem Wort."}, {nr: "T2", text: "Was ist 17 mal 3? Antworte nur mit der Zahl."}];
var AP_KOPF = "Unten stehen Aufgaben, getrennt durch Zeilen mit #####. Beantworte jede einzeln in derselben Reihenfolge. Trenne die Antworten nur durch eine Zeile #####. Keine Überschriften, keine Nummern, wiederhole die Aufgaben nicht.";
var AP_BAU = "Kurzbefehl „" + AP_NAME + "“ von Hand: 1. Kurzbefehle öffnen, auf + tippen. 2. Aktion „Modell verwenden“, Modell Cloud. 3. In das Feld „Anfrage“ tippen und über der Tastatur die Variable „Zwischenablage“ wählen. 4. Aktion „In die Zwischenablage kopieren“ anhängen. 5. Oben den Namen auf „" + AP_NAME + "“ ändern.";
function apDa(){ return lies("fb_apfel", {}).ok === true; }
function apOffen(){ return FBGed.paket(FBSchicht.aufteilen(lies("fb_auftraege", [])).viele, 12); }
function apZeige(){ var l = apOffen(), w = lies("fb_ap", null), da = !!(w && Date.now() - w.z < 864e5); $("p_apfel").style.display = apDa() && l.length && !da ? "block" : "none"; $("p_apfel").textContent = "🍏 " + l.length + (l.length === 1 ? " Auftrag" : " Aufträge") + " mit Apple lösen"; $("p_apholen").style.display = da ? "block" : "none"; var z2 = lies("fb_ap2", null); if($("p_apzwei")) $("p_apzwei").style.display = z2 && !da && Date.now() - z2.z < 864e5 ? "block" : "none"; $("p_aptest").textContent = apDa() ? "🍏 Apple-Gehirn: bereit" : "🍏 Apple-Gehirn testen"; }
function apKopie(t){ if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t); return Promise.reject(new Error("Zwischenablage gesperrt")); }
function apLos(l){
  var karte = {}, t = l.map(function(a){ var p = a.nr.charAt(0) === "T" ? a.text : "Löse diese Aufgabe auf Deutsch. Nur das fertige Ergebnis, ohne Vorrede. Unsicheres als ungeprüft kennzeichnen.\nArt: " + (a.art || "Aufgabe") + "\n" + a.text, z = FBSchleuse.schwaerzen(p.replace(/#{4,}/g, "###"), lies("fb_sperr", ""), karte); return typeof z === "string" ? z : z.text; }).join("\n#####\n");
  if(l.length > 1) t = AP_KOPF + "\n\n" + t;
  return apKopie(t).then(function(){ schreib("fb_ap", {nr: l.map(function(a){ return a.nr; }), karte: karte, z: Date.now(), paket: t}); apZeige(); kiOeffnen("shortcuts://run-shortcut?name=" + encodeURIComponent(AP_NAME) + "&input=clipboard"); }, function(e){ apSagt("Das Kopieren hat nicht geklappt: " + e.message); });
}
/* Zweite Meinung (Rat): dasselbe Paket geht an einen zweiten Kurzbefehl mit anderem Modell, FLINK-BOT vergleicht die Antworten */
var AP_NAME2 = AP_NAME + " 2";
function apZweit(){ var w = lies("fb_ap2", null); if(!w) return apSagt("Es gibt gerade kein Paket für eine zweite Meinung."); return apKopie(w.paket).then(function(){ schreib("fb_ap", {nr: w.nr, karte: w.karte, z: Date.now(), zweit: true}); apZeige(); kiOeffnen("shortcuts://run-shortcut?name=" + encodeURIComponent(AP_NAME2) + "&input=clipboard"); }, function(e){ apSagt("Das Kopieren hat nicht geklappt: " + e.message); }); }
/* Ein Knopf, drei Stufen: erst Werkzeuge ohne KI, der Rest geht an Apple, der Code rechnet nach */
function apStart(){ var p = typeof werkAlle === "function" ? werkAlle() : null; return Promise.resolve(p).then(function(){ var l = apOffen(); if(!l.length){ apZeige(); apSagt("✅ Alles schon ohne KI gelöst."); return; } return apLos(l); }); }
function apSagt(t){ $("p_apinfo").textContent = t; $("p_apinfo").style.display = t ? "block" : "none"; }
function apAnnehmen(t){
  var w = lies("fb_ap", null); if(!w) return "Es wartet kein Paket."; if(String(t || "").indexOf(AP_KOPF.slice(0, 40)) >= 0) return "In der Zwischenablage sind noch die Aufgaben, nicht die Antworten.";
  var l = FBGed.antworten(FBSchleuse.zurueck(String(t || "").slice(0, 200000), w.karte || {}), w.nr.length); if(!l) return "Die Zahl der Antworten passt nicht. Bitte den Kurzbefehl noch einmal laufen lassen.";
  if(/^Löse diese Aufgabe auf Deutsch/.test(l[0]) || l[0] === AP_TEST[0].text) return "In der Zwischenablage sind noch die Aufgaben, nicht die Antworten.";
  schreib("fb_ap", null);
  if(w.zweit){ var au2 = lies("fb_auftraege", []), un = 0; w.nr.forEach(function(nr, i){ var a = au2.filter(function(y){ return y.nr === nr; })[0]; if(!a) return; var e = FBGed.einig(a.ergebnis, l[i]); a.zweit = postGlatt(l[i]).slice(0, 4000); a.einig = e; a.wer = e ? "zwei Gehirne über Apple, einig" : "zwei Gehirne über Apple, uneinig: bitte prüfen"; if(e === false) un++; }); schreib("fb_auftraege", au2); schreib("fb_ap2", null); apZeige(); aufZeige(); return un ? "⚠️ Bei " + un + (un === 1 ? " Auftrag" : " Aufträgen") + " sind sich die Gehirne uneinig." : "✅ Beide Gehirne sind sich einig."; }
  if(w.nr[0] !== "T1" && w.paket) schreib("fb_ap2", {nr: w.nr, karte: w.karte, paket: w.paket, z: Date.now()});
  if(w.nr[0] === "T1"){ var gut = /paris/i.test(l[0]) && /51/.test(l[1]); schreib("fb_apfel", {ok: gut, z: Date.now(), t: l.join(" | ").slice(0, 120)}); apZeige(); return gut ? "✅ Das Apple-Gehirn ist bereit." : "Apple antwortete: " + l.join(" | ").slice(0, 120); }
  var auf = lies("fb_auftraege", []), n = 0, fix = 0; w.nr.forEach(function(nr, i){ var a = auf.filter(function(y){ return y.nr === nr; })[0]; if(!a || a.stand === "erledigt") return; a.stand = "erledigt"; a.ergebnis = postGlatt(l[i]).slice(0, 12000); a.wer = "Apple über Kurzbefehl, nicht geprüft"; var k = FBKern.weiche(String(a.roh || a.text).slice(0, 300), new Date()); if(k && k.antwort){ if(FBGed.einig(k.antwort, l[i]) === false){ a.apple = a.ergebnis; a.ergebnis = k.antwort; a.wer = "Code, hat Apple korrigiert"; fix++; } else a.wer = "Apple über Kurzbefehl, vom Code nachgerechnet"; } a.fertig = Date.now(); delete a.fehler; n++; }); schreib("fb_auftraege", auf); apZeige(); aufZeige(); return "✅ " + n + (n === 1 ? " Auftrag" : " Aufträge") + " gelöst." + (fix ? " " + fix + " Rechenfehler von Apple hat der Code korrigiert." : "");
}
function apHolen(){ if(!(navigator.clipboard && navigator.clipboard.readText)) return apSagt("Hier darf ich die Zwischenablage nicht lesen."); navigator.clipboard.readText().then(function(t){ apSagt(apAnnehmen(t)); }, function(){ apSagt("Bitte beim Nachfragen auf „Einsetzen“ tippen."); }); }
/* iPhone-Briefkasten (7.3, Atzes Idee, ohne Sprachsteuerung): Claude legt Aufträge als Erinnerungen ab. Der Kurzbefehl „FLINK Post“ startet von selbst, Apples Modell löst sie,
   die Antwort steht danach in den Notizen derselben Erinnerung, sie wird abgehakt. Kein Schlüssel, kein Konto, kein Kopieren, keine Schleife. Die Web-App liefert nur die Anleitung. */
var SIRI_BAU = "FLINK Post von Hand: 1. Kurzbefehle, auf +. 2. „Erinnerungen suchen“: Titel beginnt mit „FLINK Auftrag“, ist nicht erledigt, Limit 1. 3. „Modell verwenden“, Modell Cloud, Anfrage: die Notizen der gefundenen Erinnerung. 4. „Erinnerungen bearbeiten“: Notizen = alte Notizen, Zeile „##### ANTWORT“, Antwort des Modells. 5. „Erinnerungen bearbeiten“: erledigt. 6. Name „FLINK Post“. 7. Reiter Automation: beim Schließen der App Claude sofort ausführen.";
/* Stufe 2: alle Gehirne, die Apple im iPhone mitliefert. Der Titel des Auftrags wählt: „lokal“ rechnet auf dem Gerät (ohne Netz, ohne Tageslimit), „gpt“ fragt ChatGPT über Apple (zweite Meinung), sonst Apples Cloud-Modell mit Weltwissen. Cloud Pro bleibt draußen, es kostet */
var SIRI_BAU2 = "Alle Apple-Gehirne (erst wenn FLINK Post läuft): vor „Modell verwenden“ eine „Wenn“-Aktion einbauen. Titel enthält „lokal“: Modell „Auf dem Gerät“. Titel enthält „gpt“: Modell ChatGPT. Sonst Cloud mit Weltwissen. Cloud Pro nicht wählen, es kostet.";
function siriText(k, stufe){ var alt = k.textContent, t = stufe === 2 ? SIRI_BAU2 : SIRI_BAU; apKopie(t).then(function(){ k.textContent = "✅ Kopiert"; apSagt(stufe === 2 ? "Die Schritte liegen in der Zwischenablage. Erst machen, wenn FLINK Post läuft." : "Die Schritte liegen in der Zwischenablage. Gebaut wird von Hand in der App Kurzbefehle."); setTimeout(function(){ k.textContent = alt; }, 3000); }, function(){ apSagt(t); }); }
function apBauText(k){ apKopie(AP_BAU).then(function(){ k.textContent = "✅ Kopiert"; setTimeout(function(){ k.textContent = "📋 Bauanleitung kopieren"; }, 3000); }, function(){ apSagt(AP_BAU); }); }
