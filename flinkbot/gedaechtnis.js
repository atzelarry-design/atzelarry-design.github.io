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
var AP_BAU = "Erstelle einen Kurzbefehl mit dem Namen „" + AP_NAME + "“. Er bekommt Text als Eingabe, sonst nimmt er die Zwischenablage. Teile den Text beim eigenen Trennzeichen #####. Wiederhole mit jedem Teil: Modell verwenden, Modell Cloud, Aufgabe ist das Wiederholungsobjekt, Ausgabe Text. Kombiniere danach die Wiederholungsergebnisse mit dem eigenen Trennzeichen #####. Kopiere das Ergebnis in die Zwischenablage. Öffne zum Schluss die URL webapp://atzelarry-design.github.io/flinkbot/";
function apDa(){ return lies("fb_apfel", {}).ok === true; }
function apOffen(){ return FBGed.paket(FBSchicht.aufteilen(lies("fb_auftraege", [])).viele, 12); }
function apZeige(){ var l = apOffen(), w = lies("fb_ap", null), da = !!(w && Date.now() - w.z < 864e5); $("p_apfel").style.display = apDa() && l.length && !da ? "block" : "none"; $("p_apfel").textContent = "🍏 " + l.length + (l.length === 1 ? " Auftrag" : " Aufträge") + " mit Apple lösen"; $("p_apholen").style.display = da ? "block" : "none"; $("p_aptest").textContent = apDa() ? "🍏 Apple-Gehirn: bereit" : "🍏 Apple-Gehirn testen"; }
function apKopie(t){ if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t); return Promise.reject(new Error("Zwischenablage gesperrt")); }
function apLos(l){
  var karte = {}, t = l.map(function(a){ var p = a.nr.charAt(0) === "T" ? a.text : "Löse diese Aufgabe auf Deutsch. Nur das fertige Ergebnis, ohne Vorrede. Unsicheres als ungeprüft kennzeichnen.\nArt: " + (a.art || "Aufgabe") + "\n" + a.text, z = FBSchleuse.schwaerzen(p.replace(/#{4,}/g, "###"), lies("fb_sperr", ""), karte); return typeof z === "string" ? z : z.text; }).join("\n#####\n");
  return apKopie(t).then(function(){ schreib("fb_ap", {nr: l.map(function(a){ return a.nr; }), karte: karte, z: Date.now()}); apZeige(); kiOeffnen("shortcuts://run-shortcut?name=" + encodeURIComponent(AP_NAME) + "&input=clipboard"); }, function(e){ apSagt("Das Kopieren hat nicht geklappt: " + e.message); });
}
function apSagt(t){ $("p_apinfo").textContent = t; $("p_apinfo").style.display = t ? "block" : "none"; }
function apAnnehmen(t){
  var w = lies("fb_ap", null); if(!w) return "Es wartet kein Paket."; var l = FBGed.antworten(FBSchleuse.zurueck(String(t || "").slice(0, 200000), w.karte || {}), w.nr.length); if(!l) return "Die Zahl der Antworten passt nicht. Bitte den Kurzbefehl noch einmal laufen lassen.";
  if(/^Löse diese Aufgabe auf Deutsch/.test(l[0]) || l[0] === AP_TEST[0].text) return "In der Zwischenablage sind noch die Aufgaben, nicht die Antworten.";
  schreib("fb_ap", null);
  if(w.nr[0] === "T1"){ var gut = /paris/i.test(l[0]) && /51/.test(l[1]); schreib("fb_apfel", {ok: gut, z: Date.now(), t: l.join(" | ").slice(0, 120)}); apZeige(); return gut ? "✅ Das Apple-Gehirn ist bereit." : "Apple antwortete: " + l.join(" | ").slice(0, 120); }
  var auf = lies("fb_auftraege", []), n = 0; w.nr.forEach(function(nr, i){ var a = auf.filter(function(y){ return y.nr === nr; })[0]; if(!a || a.stand === "erledigt") return; a.stand = "erledigt"; a.ergebnis = postGlatt(l[i]).slice(0, 12000); a.wer = "Apple über Kurzbefehl, nicht geprüft"; a.fertig = Date.now(); delete a.fehler; n++; }); schreib("fb_auftraege", auf); apZeige(); aufZeige(); return "✅ " + n + (n === 1 ? " Auftrag" : " Aufträge") + " gelöst.";
}
function apHolen(){ if(!(navigator.clipboard && navigator.clipboard.readText)) return apSagt("Hier darf ich die Zwischenablage nicht lesen."); navigator.clipboard.readText().then(function(t){ apSagt(apAnnehmen(t)); }, function(){ apSagt("Bitte beim Nachfragen auf „Einsetzen“ tippen."); }); }
/* iPhone-Briefkasten (7.3, Atzes Idee, ohne Sprachsteuerung): Claude legt Aufträge als Erinnerungen ab. Der Kurzbefehl „FLINK Post“ startet von selbst, Apples Modell löst sie,
   die Antwort steht danach in den Notizen derselben Erinnerung, sie wird abgehakt. Kein Schlüssel, kein Konto, kein Kopieren, keine Schleife. Die Web-App liefert nur die Anleitung. */
var SIRI_BAU = "Erstelle einen Kurzbefehl mit dem Namen „FLINK Post“. Er soll als Automation von selbst starten, ohne Nachfrage und auch bei gesperrtem iPhone: wenn die App Claude geschlossen wird, wenn das Ladegerät verbunden wird und wenn eine Mitteilung der App Erinnerungen eingeht, deren Titel „FLINK Auftrag“ enthält. Suche alle Erinnerungen, deren Titel mit „FLINK Auftrag“ beginnt und die nicht erledigt sind. Wiederhole mit jeder gefundenen Erinnerung: Modell verwenden, Modell Cloud, Aufgabe sind die Notizen der Erinnerung, Ausgabe Text. Ändere dann die Notizen dieser Erinnerung auf: die bisherigen Notizen, eine neue Zeile „##### ANTWORT“ und darunter die Antwort des Modells. Markiere die Erinnerung als erledigt. Zeige keine Mitteilung.";
function siriText(k){ apKopie(SIRI_BAU).then(function(){ k.textContent = "✅ Kopiert"; apSagt("In der App Kurzbefehle auf + tippen und die Beschreibung einsetzen. Danach läuft er von selbst, sobald du Claude verlässt oder das Handy lädst."); setTimeout(function(){ k.textContent = "📮 iPhone-Briefkasten: Anleitung kopieren"; }, 3000); }, function(){ apSagt(SIRI_BAU); }); }
function apBauText(k){ apKopie(AP_BAU).then(function(){ k.textContent = "✅ Kopiert"; setTimeout(function(){ k.textContent = "📋 Bauanleitung kopieren"; }, 3000); }, function(){ apSagt(AP_BAU); }); }
