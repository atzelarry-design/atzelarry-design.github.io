/* Dirigent (7.0): bekommt nur ein Ziel. Zerlegt es, verteilt die Teile an Fachgehirne (gleichzeitig, wo es geht), lässt fremde Köpfe prüfen,
   bessert nach, sucht Lücken und liefert ein Ergebnis. Jeder fertige Teil ist gespeichert: Nach Abbruch, Sperre oder vollem Limit geht es dort weiter. */
(function (w) {
  "use strict";
  var D = {};
  D.ORGANE = { such: "aktuelle Fakten mit Quellen suchen", frag: "schwierige Frage von mehreren Gehirnen beantworten lassen", mathe: "rechnen, wird mit Code geprüft", code: "Programm schreiben und laufen lassen", app: "kleine App bauen und ausprobieren", schreib: "Text aus dem Material schreiben" };
  D.planAuftrag = function (ziel) { return "ZIEL:\n" + ziel + "\n\nZerlege das Ziel in 2 bis 6 Teile. Nimm so wenige wie möglich. Teile, die nichts voneinander brauchen, laufen gleichzeitig.\nSpezialisten: " + Object.keys(D.ORGANE).map(function (k) { return k + " (" + D.ORGANE[k] + ")"; }).join(", ") + ".\nDas Zusammenfügen am Ende passiert von selbst, dafür keinen Teil planen. Jeder Auftrag muss ohne das Ziel verständlich sein.\nAntworte nur mit Zeilen in genau dieser Form:\nTEIL 1 | such | nach: - | Auftrag | gut wenn: messbare Bedingung\nTEIL 2 | mathe | nach: 1 | Auftrag | gut wenn: messbare Bedingung"; };
  /* Nur gültige Zeilen zählen. Ein Teil darf nur auf frühere warten, darum kann nichts im Kreis hängen. */
  D.planLesen = function (t, ab, max) { var da = {}, l = []; for (var i = 1; i <= (ab || 0); i++) da[i] = 1; String(t || "").split("\n").forEach(function (z) { var m = z.replace(/[*`]/g, "").match(/^\W*TEIL\s*(\d+)\s*\|\s*([a-zäöü]+)\s*\|\s*nach\s*:?\s*([^|]*)\|\s*([^|]+?)\s*(?:\|\s*(?:gut wenn\s*:?\s*)?(.*))?$/i); if (!m) return; var id = +m[1], k = m[2].toLowerCase(); if (da[id] || !Object.prototype.hasOwnProperty.call(D.ORGANE, k) || m[4].length < 8 || l.length >= (max || 6)) return; var n = (m[3].match(/\d+/g) || []).map(Number).filter(function (x, i, a) { return da[x] && a.indexOf(x) === i; }); da[id] = 1; l.push({ id: id, k: k, nach: n, a: m[4].slice(0, 900), gut: (m[5] || "").trim().slice(0, 240) }); }); return l; };
  D.bereit = function (teile, erg) { return teile.filter(function (x) { return !erg[x.id] && x.nach.every(function (n) { return erg[n]; }); }); };
  D.material = function (x, erg) { var p = Math.floor(18000 / Math.max(1, x.nach.length)); return x.nach.map(function (n) { return erg[n] && erg[n].t ? "ERGEBNIS TEIL " + n + ":\n" + erg[n].t.slice(0, p) : ""; }).filter(Boolean).join("\n\n"); };
  /* Belegnummern aller Teile zu einer Liste verschmelzen */
  D.nummern = function (t, eigene, vorher) { return String(t).replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g, function (g, z) { var n = z.split(",").map(Number); return n.every(function (x) { return x >= 1 && x <= eigene; }) ? "[" + n.map(function (x) { return x + vorher; }).join(", ") + "]" : g; }); };
  D.pruefAuftrag = function (x, t) { return "AUFTRAG:\n" + x.a + (x.gut ? "\nGUT WENN: " + x.gut : "") + "\n\nERGEBNIS EINER ANDEREN KI:\n" + t.slice(0, 14000) + "\n\nErfüllt das Ergebnis den Auftrag? Prüfe Vollständigkeit, Logik und Widersprüche. Geschmack zählt nicht. Kannst du etwas nur nicht nachprüfen, ist das kein Mangel. Antworte mit genau einer Zeile: OK oder MANGEL: was genau fehlt oder falsch ist."; };
  D.urteil = function (t) { var m = String(t || "").match(/MANGEL\W*\s*([^\n]{6,400})/i); return m ? m[1].trim() : ""; };
  D.lueckenAuftrag = function (ziel, teile, erg) { var n = Math.max.apply(null, teile.map(function (x) { return x.id; })); return "ZIEL:\n" + ziel + "\n\nBISHER:\n" + teile.map(function (x) { var e = erg[x.id] || {}; return "Teil " + x.id + " (" + x.k + "): " + x.a.slice(0, 200) + "\n→ " + (e.t ? e.t.slice(0, 1500) : "GESCHEITERT: " + e.m) + (e.m && e.t ? "\nOffener Mangel: " + e.m : ""); }).join("\n\n") + "\n\nFehlt noch etwas Wichtiges, ohne das das Ziel nicht erreicht ist? Wenn nein, antworte nur: OK\nWenn ja, höchstens 2 weitere Teile ab Nummer " + (n + 1) + ", je eine Zeile:\nTEIL " + (n + 1) + " | " + Object.keys(D.ORGANE).join("/") + " | nach: Nummern oder - | Auftrag | gut wenn: Bedingung"; };
  D.schlussAuftrag = function (ziel, teile, erg) { var p = Math.floor(48000 / teile.length); return "ZIEL:\n" + ziel + "\n\nMATERIAL:\n" + teile.map(function (x) { var e = erg[x.id]; return "TEIL " + x.id + ": " + x.a.slice(0, 200) + "\n" + (e.t ? e.t.slice(0, p) : "[kein Ergebnis: " + e.m + "]"); }).join("\n\n") + "\n\nSchreibe daraus das fertige Ergebnis für das Ziel. Nur Aussagen aus dem Material. Belegnummern wie [3] unverändert übernehmen. Widersprechen sich Teile, sag es offen. Programme und Apps nicht abschreiben, sie werden angehängt. Kein Wort über Teile, Material oder Vorgehen. Das Wichtigste zuerst."; };
  D.bloecke = function (t) { return String(t || "").match(/```(?:html|python|js|javascript)\n[\s\S]*?```/gi) || []; };
  if (typeof module !== "undefined" && module.exports) { module.exports = D; return; } w.FBDirigent = D;
})(typeof window !== "undefined" ? window : this);

function zielLauf(c, ziel, bot, sig){
  var D = FBDirigent, key = FBSchicht.abdruck(ziel.trim()), Z = lies("fb_ziel", {});
  if(Z.key !== key || Date.now() - Z.z > 3 * 864e5) Z = {key: key, z: Date.now(), teile: [], erg: {}, q: [], runde: 0};
  var merk = function(){ Z.z = Date.now(); schreib("fb_ziel", Z); }, sagt = function(s){ var da = Object.keys(Z.erg).length; fachSagt(bot, "🎼 Dirigent: " + s + (Z.teile.length ? " (" + da + " von " + Z.teile.length + " Teilen fertig)" : "")); if(PB.an) pbJetzt("🎼 " + s, da + " von " + Z.teile.length + " Teilen fertig."); };
  var eins = function(sys, p, temp){ return koepfe({msgs: []}, [{sys: sys, p: p, temp: temp}], sig, 90000).then(function(x){ return x[0].t; }); };
  var fluechtig = function(e){ return (e && e.name === "AbortError") || FBMehr.voruebergehend(String(e && e.message || e), navigator.onLine) || /kein Gehirn frei/.test(e && e.message || ""); };
  function arbeite(x, mangel){
    var m = D.material(x, Z.erg), auf = x.a + (x.gut ? "\nGut wenn: " + x.gut : "") + (mangel ? "\n\nEin Prüfer hat am ersten Versuch bemängelt: " + mangel + "\nMach es diesmal richtig." : "") + (m ? "\n\nMATERIAL:\n" + m : ""), b = {t: "", q: [], stumm: true};
    if(x.k === "schreib") return eins("Du schreibst klar und einfach. Nur Aussagen aus Auftrag und Material." + lehren("schreib"), auf, 0.4).then(function(t){ return {t: t, q: []}; });
    var frage = x.k === "such" ? x.a + (mangel ? " " + mangel.slice(0, 120) : "") : auf;
    return fachLauf({such: "suche", frag: "alle"}[x.k] || x.k, {msgs: [{r: "user", t: frage}, b]}, frage, b, sig).then(function(){ if(!b.t) throw new Error("keine Antwort"); return {t: b.t, q: b.q || []}; });
  }
  function teil(x){
    var erst = null, mangel = "", pruefe = function(r){ return eins("Du prüfst streng, fair und knapp.", D.pruefAuftrag(x, r.t), 0.1).then(D.urteil, function(e){ if(fluechtig(e)) throw e; return ""; }); };
    return arbeite(x).then(function(r){ erst = r; return pruefe(r); }).then(function(m){ if(!m) return erst; mangel = m; lehreBuchen(x.k, [m]); return arbeite(x, m).then(function(r){ return pruefe(r).then(function(m2){ mangel = m2; return r; }); }, function(e){ if(e && e.name === "AbortError") throw e; return erst; }); }).then(function(r){
      Z.erg[x.id] = {t: D.nummern(r.t, r.q.length, Z.q.length).slice(0, 40000), m: mangel}; r.q.forEach(function(q){ Z.q.push({t: q.t, u: q.u}); }); merk(); sagt("Teil " + x.id + " ist fertig."); }, function(e){ if(fluechtig(e)) throw e; Z.erg[x.id] = {t: "", m: String(e && e.message || e).slice(0, 160)}; merk(); });
  }
  function weiter(){
    var l = D.bereit(Z.teile, Z.erg).slice(0, 3);
    if(l.length){ sagt("Arbeitet an " + l.map(function(x){ return x.k; }).join(", ") + "."); return Promise.allSettled(l.map(teil)).then(function(r){ var f = r.filter(function(x){ return x.status === "rejected"; })[0]; if(f) throw f.reason; return weiter(); }); }
    if(Z.runde) return Promise.resolve(); Z.runde = 1; sagt("Sucht nach Lücken."); var n = Math.max.apply(null, Z.teile.map(function(x){ return x.id; }));
    return eins("Du bist der strenge Projektleiter.", D.lueckenAuftrag(ziel, Z.teile, Z.erg), 0.2).then(function(t){ var neu = D.planLesen(t, n, 2); Z.teile = Z.teile.concat(neu); merk(); return neu.length ? weiter() : 0; }, function(e){ if(e && e.name === "AbortError") throw e; });
  }
  sagt(Z.teile.length ? "Macht an der alten Stelle weiter." : "Zerlegt das Ziel.");
  var plan = Z.teile.length ? Promise.resolve() : koepfe({msgs: []}, [0.2, 0.5].map(function(x){ return {sys: "Du planst knapp und genau.", p: D.planAuftrag(ziel), temp: x}; }), sig, 90000).then(function(x){ var p = x.map(function(y){ return D.planLesen(y.t); }).filter(function(y){ return y.length; }); Z.teile = p.filter(function(y){ return y.length > 1; })[0] || p[0] || [{id: 1, k: "frag", nach: [], a: ziel.slice(0, 4000), gut: ""}]; merk(); });
  return plan.then(weiter).then(function(){
    var gut = Z.teile.filter(function(x){ return Z.erg[x.id].t; }); if(!gut.length) throw new Error("kein Teil hat ein Ergebnis: " + (Z.erg[Z.teile[0].id] || {}).m);
    sagt("Fügt alles zusammen."); return eins("Du lieferst fertige Ergebnisse auf Deutsch, klar und ohne Vorrede." + lehren("schreib"), D.schlussAuftrag(ziel, Z.teile, Z.erg), 0.3);
  }).then(function(t){
    var an = [].concat.apply([], Z.teile.filter(function(x){ return x.k === "app" || x.k === "code"; }).map(function(x){ return D.bloecke(Z.erg[x.id].t); })).filter(function(b){ return t.indexOf(b.slice(0, 200)) < 0; }), off = Z.teile.filter(function(x){ return Z.erg[x.id].m; });
    bot.t = t + (an.length ? "\n\n" + an.join("\n\n") : ""); bot.q = Z.q; bot.s = "🎼 Dirigent: " + Z.teile.map(function(x){ return x.k; }).join(", ");
    bot.h = (Z.teile.length - off.length) + " von " + Z.teile.length + " Teilen von einem anderen Gehirn geprüft und bestanden." + (off.length ? " Noch offen: " + off.map(function(x){ return x.a.slice(0, 60) + " (" + Z.erg[x.id].m.slice(0, 140) + ")"; }).join("; ") : ""); schreib("fb_ziel", {});
  });
}
