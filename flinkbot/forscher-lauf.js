/* Forscher-Gehirn, Teil 2: Lauf, Speicher und Bedienung. Nutzt die Helfer aus index.html (Schwarm, Ton, Schleuse) erst beim Aufruf.
   Ein Schritt nach dem anderen, nach jedem Schritt gespeichert (IndexedDB). Ton und Uhr geben den Puls, darum läuft es auch gesperrt weiter. */
var FO = {s: null, an: false, laeuft: false, seit: 0, pause: 0, pech: 0, ab: null, uhr: null, warum: "", groesse: "gross", liste: [], DB: "fb_forscher", FRIST: 6 * 60000, ABSTAND: 1500};
function foDb(){ return new Promise(function(ok, nein){ var r = indexedDB.open(FO.DB, 1); r.onupgradeneeded = function(){ r.result.createObjectStore("s"); }; r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ nein(r.error); }; }); }
function foSpeicher(art, k, w){ return foDb().then(function(db){ return new Promise(function(ok, nein){ var t = db.transaction("s", art === "lies" ? "readonly" : "readwrite"), s = t.objectStore("s"), r = art === "lies" ? s.get(k) : art === "weg" ? s.delete(k) : s.put(w, k); t.oncomplete = function(){ db.close(); ok(r.result); }; t.onerror = t.onabort = function(){ db.close(); nein(t.error); }; }); }); }
function foSichern(){ return FO.s ? foSpeicher("schreib", "akt", FO.s).catch(function(e){ FO.warum = "Speichern ging nicht: " + (e && e.name || e); }) : Promise.resolve(); }
function foLog(t){ if(!FO.s) return; FO.s.log.push({z: Date.now(), t: t}); FO.s.log = FO.s.log.slice(-120); foZeige(); }

/* ---------- Gehirne ---------- */
/* Mehrere Aufträge gleichzeitig, jedes freie Gehirn einen. ergibt je Auftrag Text oder null. wichtig: das beste Gehirn zum Zusammenführen zuerst. */
function foFragen(auftraege, wichtig){
  var sig = FO.ab.signal, sys = "Du bist ein genauer Rechercheur. Du erfindest nichts, trennst Belegtes von Vermutetem und hältst dich exakt an die verlangte Form." + lehren("forsch");
  return turboFrei().then(function(l){
    if(wichtig && l.length > 1){ var b = FBSchwarm.verschmelzer(l, lies("fb_schwarm", null), {}); if(b) l = [b].concat(l.filter(function(m){ return m.id !== b.id; })); }
    if(!l.length){
      if(schwarmDa()){ var p = turboPause(), bis = Object.keys(p).map(function(i){ return p[i].bis; }).filter(function(x){ return x > Date.now(); }).sort()[0]; var f = new Error("Alle Gratis-Gehirne sind gerade voll"); f.bis = bis; throw f; }
      return einfach({msgs: []}, auftraege[0], sys, sig, 0.2).then(function(b){ FO.s.zahl.anfragen++; return [b.t]; });
    }
    var frei = l.slice(), aus = auftraege.map(function(){ return null; }), offen = auftraege.map(function(p, i){ return {p: p, i: i}; });
    var arbeit = function(m){ var a = offen.shift(); if(!a) return Promise.resolve(); FO.s.zahl.anfragen++;
      return schwarmFrage(m, sys, a.p, 0.2, sig, 100000).then(function(t){ limitBuch(m); turboGut(m); aus[a.i] = t; return arbeit(m); }, function(e){ if(sig.aborted) throw e; offen.push(a); if(!turboVoll(m, e)) FO.fehler = String(e && e.message || e).slice(0, 80); }); };
    return Promise.all(frei.map(arbeit)).then(function(){ if(aus.every(function(x){ return x === null; })) throw new Error(FO.fehler || "Kein Gehirn hat geantwortet"); return aus; });
  });
}
function foBreite(){ return turboFrei().then(function(l){ return Math.max(1, Math.min(4, l.length)); }); }

/* ---------- Netz ---------- */
function foHol(u, art, ms){ var c = new AbortController(), z = setTimeout(function(){ c.abort(); }, ms || 15000), ab = function(){ c.abort(); }; if(FO.ab) FO.ab.signal.addEventListener("abort", ab);
  return fetch(u, {signal: c.signal}).then(function(r){ if(!r.ok) throw new Error("Antwort " + r.status); return art === "text" ? r.text() : r.json(); }).finally(function(){ clearTimeout(z); }); }
function foSicher(t){ return window.FBSchleuse ? FBSchleuse.schwaerzen(t, lies("fb_sperr", ""), {}).text.replace(/\[[A-Z]+_\d+\]/g, " ").replace(/\s+/g, " ").trim() : t; }
/* Volltext, wo er frei ist: Wikipedia ganz, offene Studien ganz, Programme mit Beschreibung. Sonst die Kurzfassung. */
function foVolltext(q){
  var p = null;
  if(q.wiki) p = foHol("https://" + q.wiki + ".org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&redirects=1&titles=" + encodeURIComponent(q.t)).then(function(j){ var s = (j.query || {}).pages || {}, k = Object.keys(s)[0]; return (s[k] || {}).extract || ""; });
  else if(q.pmc) p = foHol("https://www.ebi.ac.uk/europepmc/webservices/rest/" + q.pmc + "/fullTextXML", "text", 20000).then(function(x){ return (x.match(/<body[\s\S]*<\/body>/) || [x])[0].replace(/<(xref|table-wrap|fig|disp-formula)\b[\s\S]*?<\/\1>/g, " ").replace(/<\/(p|title|sec)>/g, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " "); });
  else if(q.git) p = foHol("https://raw.githubusercontent.com/" + q.git + "/HEAD/README.md", "text");
  else if(q.a === "Webseite" && q.x.length < 300) p = foHol("https://r.jina.ai/" + q.u, "text", 20000).then(function(t){ var u = t.match(/^URL Source:\s*(https?:\S+)/m), ti = t.match(/^Title:\s*(.+)/m); if(u) q.u = u[1]; if(ti && /vertexaisearch|^[\w.-]+\.[a-z]{2,}$/i.test(q.t)) q.t = ti[1].slice(0, 200); return t.replace(/^[\s\S]*?Markdown Content:/, "").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[\[[^\]]*\]\]\([^)]*\)/g, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1"); });
  if(!p) return Promise.resolve(q.x);
  return p.then(function(t){ t = FBForscher.putz(t.slice(0, 160000).replace(/\n/g, " \u0001 ")).replace(/ ?\u0001 ?/g, "\n"); return t.length > q.x.length ? q.x + "\n" + t : q.x; }, function(){ return q.x; });
}

/* Offenes Internet: Das Gemini-Gehirn darf mit deinem Schlüssel in Google suchen. Wir nehmen nur die Adressen und lesen die Seiten selbst. Ist das Suchlimit voll, geht es ohne weiter. */
function foWeb(s, ti){
  if(!schluessel() || (s.webAus || 0) >= 2) return Promise.resolve(); var x = s.teile[ti]; s.zahl.anfragen++;
  /* Zuerst die freien Suchmaschinen: kostet keine Anfrage an ein Gehirn */
  return netzSuche(foSicher(x.f), [foSicher(x.en || ""), foSicher(x.de || "")], FO.ab.signal).then(function(l){ var n = 0; l.forEach(function(d){ if(d.treffer.length){ n += d.treffer.length; s.zahl.suchen++; FBForscher.sammeln(s, ti, d.name, d.treffer.map(function(t){ return {t: t.t, u: t.u, x: t.voll, j: t.j, a: "Webseite"}; })); } }); return n ? undefined : foWebAlt(s, ti, x); });
}
/* Ein fremdes Gehirn muss jede Aussage des Kapitels mit einer wörtlichen Stelle belegen. Was durchfällt, wird gestrichen */
function foGegen(s, x){
  if(x.p.text.length < 120) return Promise.resolve(); var q = []; FBForscher.karten(s, x.i).forEach(function(k){ q[k.q] = (q[k.q] || (s.quellen[k.q].t + "\n" + String(s.quellen[k.q].x || "").slice(0, 1200))) + "\n" + k.z; });
  return belegPruefung(x.p.text, q, FO.ab && FO.ab.signal, []).then(function(p){ s.zahl.belegt = (s.zahl.belegt || 0) + p.stellen.length; if(!p.mangel.length) return; if(p.mangel.length > p.n * 0.5){ foLog("⚠️ Gegenprüfung zu streng, Kapitel bleibt: " + s.teile[x.i].f.slice(0, 60)); return; } x.p.text = FBSinn.ohne(x.p.text, p.mangel); x.p.gestrichen += p.mangel.length; foLog("🔍 " + p.mangel.length + (p.mangel.length === 1 ? " Aussage" : " Aussagen") + " ohne wörtlichen Beleg gestrichen"); }, function(e){ if(FO.ab && FO.ab.signal.aborted) throw e; });
}
function foWebAlt(s, ti, x){
  return Promise.race([einfach({msgs: []}, foSicher(x.f) + "\n\nNutze die Websuche und antworte in 3 Sätzen.", "Du bist ein Rechercheur.", FO.ab.signal, 0.2), new Promise(function(ok){ setTimeout(function(){ ok({q: []}); }, 40000); })]).then(function(b){ if(!(b.q || []).length){ s.webAus = (s.webAus || 0) + 1; return; } s.webAus = 0; s.zahl.suchen++; FBForscher.sammeln(s, ti, "Google-Suche", b.q.map(function(q){ return {t: q.t || q.u, u: q.u, x: "", a: "Webseite"}; })); }, function(){ s.webAus = (s.webAus || 0) + 1; });
}

/* ---------- Schritte ---------- */
var FO_BM = function(d, q, n){ return FBKern.bm25(d, q, n); };
var FO_TUN = {
  plan: function(s){ foLog("🧭 Zerlegt das Thema in Teilfragen"); return foFragen([FBForscher.planAuftrag(s)], true).then(function(a){ var t = FBForscher.zeilen(a[0], FBForscher.GROESSEN[s.g].teile); if(t.length < 3) throw new Error("Der Plan war unbrauchbar"); s.teile = t; s.stufe = "bereit"; foEnde(""); foLog("📋 Plan mit " + t.length + " Teilfragen ist fertig"); }); },
  suche: function(s){
    var ti = s.teile.findIndex(function(x){ return !x.gesucht; }); if(ti < 0){ s.stufe = "lesen"; return Promise.resolve(); }
    var x = s.teile[ti], de = foSicher(x.de), en = foSicher(x.en), l = FBForscher.dienste(s.frage + " " + x.f, FBFach.technik(s.frage + " " + x.f)), vor = s.quellen.length, gut = 0, fuell = FBFach.suchwoerter(foSicher(x.f));
    var rufe = l.map(function(d){ return [d, d.sprache === "de" ? de : en]; }); if(fuell && fuell !== de) rufe.push([l[0], fuell]);
    s.aus = s.aus || {}; rufe = rufe.filter(function(r){ return (s.aus[r[0].id] || 0) < 2; }).map(function(r){ return r; });
    return Promise.all(rufe.map(function(r){ return foHol(r[0].url(r[1]), "json", 10000).then(function(j){ gut++; s.aus[r[0].id] = 0; s.zahl.suchen++; if(r[0].id === "stackx") j.wo = FBForscher.forumHost(r[0].url(r[1])); FBForscher.sammeln(s, ti, r[0].name, r[0].lesen(j)); }, function(){ s.aus[r[0].id] = (s.aus[r[0].id] || 0) + 1; }); }).concat(foWeb(s, ti))).then(function(){
      if(!gut) throw new Error("Kein Suchdienst erreichbar"); x.gesucht = 1; foLog("🔎 „" + x.f.slice(0, 70) + "“: " + (s.quellen.length - vor) + " neue Quellen aus " + gut + " Suchen"); if(!s.teile.some(function(y){ return !y.gesucht; })) s.stufe = "lesen";
    });
  },
  lesen: function(s){
    s.stapel = s.stapel || [];
    if(!s.stapel.length){
      s.teile.forEach(function(x, ti){ if(x.gelesen || s.stapel.length >= 8) return; var w = FBForscher.auswahl(s, ti, FBForscher.GROESSEN[s.g].lesen, FO_BM); w.forEach(function(i){ s.quellen[i].s = 1; }); for(var k = 0; k < w.length; k += 5) s.stapel.push({ti: ti, q: w.slice(k, k + 5), v: 0}); x.gelesen = 1; });
      if(!s.stapel.length){ s.stufe = s.runde < FBForscher.GROESSEN[s.g].runden ? "luecken" : "schreiben"; if(!s.karten.length) throw Object.assign(new Error("Dazu gibt es in den freien Quellen keine prüfbaren Belege. Formuliere das Thema anders."), {ende: 1}); return Promise.resolve(); }
    }
    return foBreite().then(function(n){
      var st = s.stapel.slice(0, n);
      return Promise.all(st.map(function(b){ return Promise.all(b.q.map(function(i){ return foVolltext(s.quellen[i]).then(function(t){ var x = s.teile[b.ti]; return {i: i, nr: i + 1, t: s.quellen[i].t, j: s.quellen[i].j, text: FBForscher.stellen(t, x.f + " " + x.de + " " + x.en, 2800, FO_BM)}; }); })); })).then(function(mat){
        /* Quellen ohne lesbaren Text zählen nicht als gelesen und kosten keine Anfrage */
        mat = mat.map(function(l){ return l.filter(function(x){ return x.text.length > 120; }); }); s.stapel = s.stapel.filter(function(b){ var k = st.indexOf(b); return k < 0 || mat[k].length; });
        st = st.filter(function(b, k){ return mat[k].length; }); mat = mat.filter(function(l){ return l.length; }); if(!mat.length) return;
        return foFragen(mat.map(function(l, k){ return FBForscher.kartenAuftrag(s.teile[st[k].ti].f, l, s.frage); })).then(function(a){
          var weg = []; a.forEach(function(t, k){ if(t === null) return; var r = FBForscher.kartenLesen(t, mat[k], st[k].ti); if(!r.gelesen && st[k].v++ < 1) return; weg.push(st[k]); s.karten = s.karten.concat(r.karten); s.zahl.gelesen += mat[k].length; s.zahl.verworfen += r.verworfen; foLog("📖 " + mat[k].length + " Quellen gelesen, " + r.karten.length + " Belege geprüft" + (r.verworfen ? ", " + r.verworfen + " verworfen" : "")); });
          s.stapel = s.stapel.filter(function(b){ return weg.indexOf(b) < 0; });
        });
      });
    });
  },
  luecken: function(s){ foLog("🧩 Sucht Lücken und Widersprüche, Runde " + (s.runde + 1)); return foFragen([FBForscher.lueckenAuftrag(s)], true).then(function(a){ var r = FBForscher.lueckenLesen(s, a[0]); s.runde++; s.wider = s.wider.concat(r.wider).slice(0, 8); if(r.neu.length){ s.teile = s.teile.concat(r.neu); s.stufe = "suche"; r.neu.forEach(function(x){ foLog("➕ Neue Frage: " + x.f.slice(0, 90)); }); } else { s.stufe = "schreiben"; foLog("✅ Genug Belege, jetzt wird geschrieben"); } }); },
  schreiben: function(s){
    s.kv = s.kv || {}; var off = s.teile.map(function(x, i){ return i; }).filter(function(i){ return !s.kapitel[i] && !(s.kv[i] >= 3) && FBForscher.karten(s, i).length >= 2; }); if(!off.length){ if(!Object.keys(s.kapitel).length) throw Object.assign(new Error("Es ließ sich kein Kapitel belegen. Formuliere das Thema anders."), {ende: 1}); s.stufe = "schluss"; return Promise.resolve(); }
    return foBreite().then(function(n){ off = off.slice(0, n); return foFragen(off.map(function(i){ return FBForscher.kapitelAuftrag(s, i); })); }).then(function(a){
      var nach = []; a.forEach(function(t, k){ if(!t) return; var i = off[k]; t = FBForscher.ohneKopf(t, s.teile[i].f); var p = FBForscher.pruefen(t, FBForscher.karten(s, i)); s.kv[i] = (s.kv[i] || 0) + 1; nach.push({i: i, t: t, p: p}); });
      var schlecht = nach.filter(function(x){ return x.p.probleme.length; }), fest = function(x){ if(x.p.text.length < 120) return; s.kapitel[x.i] = x.p.text; s.zahl.gestrichen += x.p.gestrichen; foLog("✍️ Kapitel fertig: " + s.teile[x.i].f.slice(0, 80)); };
      return (schlecht.length ? foFragen(schlecht.map(function(x){ return FBForscher.kapitelAuftrag(s, x.i, x.p.probleme, x.t); })).then(function(b){ b.forEach(function(t, k){ if(!t) return; var x = schlecht[k], p = FBForscher.pruefen(t, FBForscher.karten(s, x.i)); if(p.text.length > 200 && p.probleme.length <= x.p.probleme.length) x.p = p; }); foLog("🔁 " + schlecht.length + " Kapitel nach Selbstprüfung überarbeitet"); }, function(e){ if(FO.ab.signal.aborted) throw e; }) : Promise.resolve()).then(function(){ return Promise.all(nach.map(function(x){ return foGegen(s, x); })); }).then(function(){ nach.forEach(fest); });
    });
  },
  schluss: function(s){ foLog("📝 Schreibt Kurzfassung und Kernaussagen"); return foFragen([FBForscher.schlussAuftrag(s)], true).then(function(a){ s.schluss = FBForscher.schlussLesen(a[0]); if(!s.schluss.kurz && !(s.sv = (s.sv || 0) + 1, s.sv >= 3)) throw new Error("Die Kurzfassung war unbrauchbar"); s.stufe = "pdf"; }); },
  pdf: function(s){ var r = FBForscher.bericht(s), id = "b" + s.start, n = FBForscher.pdf(r).seiten; return foSpeicher("schreib", id, r).then(function(){ var l = lies("fb_forsch_liste", []).filter(function(x){ return x.id !== id; }); l.unshift({id: id, t: r.titel, z: Date.now(), s: n, q: r.zahl, dauer: Math.round((Date.now() - s.start) / 60000), rufe: s.zahl.anfragen}); schreib("fb_forsch_liste", l.slice(0, 30)); s.stufe = "fertig"; if(typeof gfMerk === "function" && s.schluss && s.schluss.kurz) gfMerk("Bericht „" + r.titel + "“: " + s.schluss.kurz.replace(/\s*\[[\d,;\s]+\]/g, ""), "Forscher"); foLog("✅ Bericht fertig: " + n + " Seiten, " + r.zahl.genutzt + " Quellen im Text"); foEnde("✅ Dein Bericht ist fertig."); }); }
};
function foSchritt(){
  var s = FO.s; if(!FO.an || FO.laeuft || !s || !FO_TUN[s.stufe]) return Promise.resolve();
  if(!navigator.onLine){ FO.warum = "Kein Internet. Geht von selbst weiter."; foZeige(); FO.pause = Date.now() + 15000; return Promise.resolve(); }
  FO.laeuft = true; FO.seit = Date.now(); FO.ab = new AbortController(); FO.warum = "";
  var ab = FO.ab, frist = new Promise(function(_, nein){ ab.signal.addEventListener("abort", function(){ nein(new Error("Zeit abgelaufen")); }); });
  return Promise.race([Promise.resolve().then(function(){ return FO_TUN[s.stufe](s); }), frist]).then(function(){ FO.pech = 0; FO.pause = 0; }, function(e){
    if(FO.s !== s || !FO.an) return; if(e && e.ende){ s.log.push({z: Date.now(), t: "⚠️ " + e.message}); foEnde("⚠️ " + e.message); return; }
    FO.pech++; var w = e && e.bis ? Math.max(15000, Math.min(e.bis - Date.now() + 2000, 15 * 60000)) : Math.min(15, [0.3, 1, 2, 5, 10][Math.min(FO.pech - 1, 4)]) * 60000; FO.pause = Date.now() + w; FO.warum = String(e && e.message || e).slice(0, 120) + ". Nächster Versuch in " + (w < 90000 ? Math.round(w / 1000) + " Sekunden." : Math.round(w / 60000) + " Minuten.");
  }).then(function(){ FO.laeuft = false; FO.letzt = Date.now(); foZeige(); return FO.s === s ? foSichern() : null; });
}
function foPuls(){ if(!FO.an) return; var j = Date.now(); if(FO.laeuft){ if(j - FO.seit > FO.FRIST && FO.ab) FO.ab.abort(); return; } if(j < FO.pause || j - (FO.letzt || 0) < FO.ABSTAND) return; foSchritt(); }
function foAn(){ if(!FO.s) return; FO.an = true; FO.pause = 0; FO.pech = 0; schreib("fb_forsch_an", 1); clearInterval(FO.uhr); FO.uhr = setInterval(foPuls, 1000); tonAn(); if(navigator.wakeLock) navigator.wakeLock.request("screen").then(function(l){ FO.wach = l; }, function(){}); foPuls(); foZeige(); }
function foEnde(grund){ FO.an = false; FO.warum = grund || ""; schreib("fb_forsch_an", 0); clearInterval(FO.uhr); if(!PB.an) tonAus(); if(FO.wach){ try{ FO.wach.release(); }catch(e){} FO.wach = null; } foZeige(); }
function foHalt(){ if(FO.ab) FO.ab.abort(); foEnde("Angehalten. Der Stand ist gespeichert."); foSichern(); }

/* ---------- Bedienung ---------- */
function foNeu(frage, groesse){ frage = String(frage || "").trim(); if(frage.length < 8){ FO.warum = "Schreib dein Thema bitte etwas genauer."; foZeige(); return; } if(FO.an) return; FO.s = FBForscher.neu(frage, groesse || FO.groesse); FO.eigen = FO.eigen || []; FO.warum = ""; foAn(); }
function foStart(){ var s = FO.s; if(!s || s.stufe !== "bereit") return; var f = $("fo_plan"); if(f) FBForscher.planAendern(s, f.value, FBFach.suchwoerter); s.start = Date.now();
  (FO.eigen || []).forEach(function(d){ for(var k = 0; k < d.text.length && k < 120000; k += 2400) s.quellen.push({t: d.name + (d.text.length > 2400 ? ", Teil " + (k / 2400 + 1) : ""), u: "", x: d.text.slice(k, k + 2500), j: "", z: 0, a: "Deine Datei", wiki: "", pmc: "", git: "", eigen: 1, von: ["Deine Datei"], teile: [], s: 0, r: 0, au: [], zs: ""}); }); FO.eigen = [];
  s.stufe = "suche"; foAn(); }
function foWeg(){ if(FO.an) return; FO.s = null; FO.warum = ""; FO.eigen = []; foSpeicher("weg", "akt").catch(function(){}); foZeige(); }
function foDatei(el){ Array.prototype.forEach.call(el.files || [], function(f){ (FBDateien.art(f.name) ? f.arrayBuffer().then(function(b){ return FBDateien.lesen(f.name, b); }) : f.text().then(function(t){ return {text: t}; })).then(function(x){ if(!x.text) throw new Error("kein lesbarer Text"); FO.eigen = (FO.eigen || []).concat([{name: f.name, text: x.text.replace(/\s+/g, " ")}]); foZeige(); }, function(e){ FO.warum = f.name + ": " + (e && e.message || e); foZeige(); }); }); el.value = ""; }
function foPdf(id){ return foSpeicher("lies", id).then(function(r){ var d = FBForscher.pdf(r).inhalt, name = "Recherche " + r.titel.replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 60).trim() + ".pdf", f = null; try{ f = new File([d], name, {type: "application/pdf"}); }catch(e){}
  var laden = function(){ var a = document.createElement("a"), u = URL.createObjectURL(new Blob([d], {type: "application/pdf"})); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000); };
  if(f && navigator.canShare && navigator.canShare({files: [f]})) return navigator.share({files: [f]}).catch(function(e){ if(!e || e.name !== "AbortError") laden(); }); laden(); }); }
/* Nachfragen und Vorlesen: der Bericht hängt am neuen Gespräch */
function foFragenDazu(id){ return foSpeicher("lies", id).then(function(r){ var i = r.bloecke.findIndex(function(b){ return b.t === "So ist der Bericht entstanden"; }), kurz = FBForscher.markdown(Object.assign({}, r, {bloecke: r.bloecke.slice(0, i)})); AKT = "g" + Date.now(); CHATS[AKT] = {titel: "Zum Bericht: " + r.titel.slice(0, 30), zeit: Date.now(), msgs: [{r: "user", t: "Das ist mein Recherchebericht."}, {r: "bot", t: "Ich habe den Bericht „" + r.titel + "“ bereit.\n\n" + r.bloecke.slice(0, 2).map(function(b){ return b.art === "p" ? b.t.replace(/\s*\[[\d, ]+\]/g, "") : ""; }).join("").trim() + "\n\nFrag mich etwas dazu.", q: []}]}; ANH = {name: "Bericht.md", text: kurz.slice(0, 60000)}; sichern(); anhZeige(); forscher(false); pult(false); zeige(); $("feld").focus(); }); }
/* Literaturliste für wissenschaftliche Arbeiten: APA zum Einfügen und BibTeX für Zotero, Citavi und LaTeX */
function foLit(id){ return foSpeicher("lies", id).then(function(r){ if(!r.lit){ alert("Dieser Bericht ist noch ohne Literaturangaben entstanden."); return; }
  var t = "LITERATUR (APA 7, aus den Angaben der Datenbanken; bitte vor dem Abgeben prüfen)\n\n" + r.lit.map(FBForscher.apa).sort(function(a, b){ return a.localeCompare(b, "de"); }).join("\n\n"), n = "Literatur " + r.titel.replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 50).trim(), l = [];
  try{ l = [new File([t], n + ".txt", {type: "text/plain"}), new File([FBForscher.bibtex(r.lit)], n + ".bib", {type: "text/plain"})]; }catch(e){}
  if(l.length && navigator.canShare && navigator.canShare({files: l})) return navigator.share({files: l}).catch(function(){}); l.forEach(function(f){ var a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }); }); }
function foLoeschen(id){ if(!confirm("Diesen Bericht löschen?")) return; foSpeicher("weg", id).catch(function(){}); schreib("fb_forsch_liste", lies("fb_forsch_liste", []).filter(function(x){ return x.id !== id; })); foZeige(); }
function forscher(auf, frage){ $("ov_forsch").classList.toggle("offen", !!auf); if(!auf) return Promise.resolve(); if(frage) FO.vor = frage; return (FO.s ? Promise.resolve() : foSpeicher("lies", "akt").then(function(s){ if(s && s.v === 1 && !FO.s && s.stufe !== "fertig") FO.s = s; }).catch(function(){})).then(function(){ FO.html = ""; foZeige(); }); }
function foGroesse(g){ FO.vor = $("fo_frage") ? $("fo_frage").value : FO.vor; FO.groesse = g; foZeige(); }
function foZeige(){
  var el = $("fo_feld"); if(!el) return; var s = FO.s, h = "", G = FBForscher.GROESSEN; if($("fo_frage")) FO.vor = $("fo_frage").value; if($("fo_plan")) FO.planText = $("fo_plan").value;
  if(!s || s.stufe === "fertig"){
    h += '<div class="pk"><div class="kl2">Neues Thema</div><textarea id="fo_frage" rows="4" style="width:100%;margin-top:8px;border-radius:12px;padding:10px;font-size:16px;background:var(--k);color:inherit;border:1px solid var(--r)" placeholder="Was soll ich herausfinden?"></textarea><div style="display:flex;gap:8px;margin-top:10px">' + Object.keys(G).filter(function(k){ return !G[k].probe; }).map(function(k){ return '<button class="plos' + (FO.groesse === k ? "" : " an") + '" style="margin:0;padding:10px 4px;font-size:15px" onclick="foGroesse(\'' + k + '\')">' + G[k].name + "<br><small>ab " + G[k].min + ' Min.</small></button>'; }).join("") + '</div><button class="plos" onclick="foNeu($(\'fo_frage\').value)">🧭 Plan machen</button></div>';
  } else if(s.stufe === "bereit"){
    h += '<div class="pk"><div class="kl2">Dein Plan</div><div class="kl">Eine Teilfrage pro Zeile. Du kannst ändern, löschen oder ergänzen.</div><textarea id="fo_plan" rows="12" style="width:100%;margin-top:8px;border-radius:12px;padding:10px;font-size:16px;background:var(--k);color:inherit;border:1px solid var(--r)"></textarea><div class="kl">' + (FO.eigen || []).map(function(d){ return "📎 " + esc(d.name); }).join("<br>") + '</div><button class="pmehr" onclick="$(\'fo_datei\').click()">📎 Eigene Dateien dazunehmen</button><input type="file" id="fo_datei" hidden multiple accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.csv" onchange="foDatei(this)"><button class="plos" onclick="foStart()">▶ Recherche starten</button><button class="pmehr" onclick="foWeg()">Verwerfen</button></div>';
  } else {
    var st = FBForscher.stand(s); h += '<div class="pk"><div class="kl2">' + esc(s.frage.slice(0, 120)) + '</div><div class="gz">' + st.prozent + ' %</div><div class="kl">' + esc(st.text) + '</div><div class="bal"><div style="width:' + st.prozent + '%"></div></div></div><div class="pk"><div class="kl2">Jetzt</div><div style="font-size:17px;font-weight:600;margin-top:4px">' + esc((s.log[s.log.length - 1] || {}).t || "Fängt an …") + '</div><div class="kl">' + (FO.an ? (tonLaeuft() ? "🔒 Läuft. Du kannst sperren und weglegen." : "Läuft. Tippe einmal irgendwo hin, dann darfst du sperren.") : "Steht. Nichts geht verloren.") + "</div></div>" + (FO.an ? '<button class="plos an" onclick="foHalt()">⏸ Anhalten</button>' : '<button class="plos" onclick="foAn()">▶ Weiter</button><button class="pmehr" onclick="if(confirm(\'Diese Recherche verwerfen?\'))foWeg()">Verwerfen</button>') + '<details class="pk"' + (FO.auf ? " open" : "") + ' ontoggle="FO.auf=this.open"><summary>Protokoll</summary>' + s.log.slice().reverse().map(function(x){ return '<div class="pz"><span class="kl">' + new Date(x.z).toLocaleTimeString("de-DE", {hour: "2-digit", minute: "2-digit"}) + "</span> " + esc(x.t) + "</div>"; }).join("") + "</details>";
  }
  if(FO.warum) h += '<div class="pk">' + esc(FO.warum) + "</div>";
  var l = lies("fb_forsch_liste", []); if(l.length) h += '<div class="pk"><div class="kl2">Fertige Berichte</div>' + l.map(function(x){ return '<div class="pz"><b>' + esc(x.t) + '</b><div class="kl">' + new Date(x.z).toLocaleDateString("de-DE") + " · " + x.s + " Seiten · " + x.q.gefunden + " Quellen gefunden, " + x.q.gelesen + " gelesen, " + x.q.genutzt + ' im Bericht</div><button class="plos" style="float:none;padding:12px;font-size:17px;border:0;background:#4da3ff;color:#001a33" onclick="foPdf(\'' + x.id + '\')">📄 PDF öffnen</button><button class="pmehr" style="float:none" onclick="foFragenDazu(\'' + x.id + '\')">💬 Fragen dazu stellen</button><button class="pmehr" style="float:none" onclick="foLit(\'' + x.id + '\')">📚 Literaturliste</button><button class="pmehr" style="float:none" onclick="foLoeschen(\'' + x.id + '\')">Löschen</button></div>'; }).join("") + "</div>";
  if(h === FO.html) return; var fok = document.activeElement && document.activeElement.id; FO.html = h; el.innerHTML = h; if($("fo_frage")) $("fo_frage").value = FO.vor || ""; if($("fo_plan")){ if(FO.planFuer !== s.start){ FO.planFuer = s.start; FO.planText = FBForscher.planText(s); } $("fo_plan").value = FO.planText; } if(fok && /^fo_/.test(fok) && $(fok)) $(fok).focus();
  var b = $("p_forsch"); if(b) b.textContent = FO.an && s ? "🔬 Recherche läuft: " + FBForscher.stand(s).prozent + " %" : "🔬 Große Recherche";
}
function foRueckkehr(){ if(!lies("fb_forsch_an", 0)) return; foSpeicher("lies", "akt").then(function(s){ if(s && s.v === 1 && FO_TUN[s.stufe]){ FO.s = s; forscher(true); foAn(); } }).catch(function(){}); }
