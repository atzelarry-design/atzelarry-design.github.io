/* Geflecht (Atzes Idee, 22.12.): ein Gedächtnis, das an mehreren Orten zugleich liegt. Handy, Google Drive und GitHub sind Knoten.
   Vorbild ist die Widerstandskraft (Kopien, Prüfsumme, Heilung), nicht die Ausbreitung: nur eigene, sichtbare Orte, die Atze verbunden hat. Kein Programm kopiert sich, nur Merksätze.
   GitHub ist öffentlich: von dort wird nur gelesen, Privates geht nie dorthin. Vergessen gilt an allen Orten (Grabstein). */
(function (w) {
  "use strict";
  var G = { MAX: 300 };
  G.summe = function (t) { var a = 5381, b = 52711, i, c; t = String(t); for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); a = ((a << 5) + a ^ c) >>> 0; b = ((b << 5) + b ^ c) >>> 0; } return a.toString(36) + b.toString(36); };
  G.neu = function (text, von, z) { text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 1200); return text.length < 4 ? null : { i: G.summe(text.toLowerCase()), t: text, v: String(von || "Atze").slice(0, 40), z: z || Date.now(), p: G.summe(text) }; };
  /* Heil ist ein Satz nur, wenn Text und Prüfsumme zusammenpassen */
  G.heil = function (x) { return !!x && typeof x.i === "string" && (x.weg ? typeof x.z === "number" : typeof x.t === "string" && x.t.length <= 1200 && typeof x.z === "number" && G.summe(x.t) === x.p && G.summe(x.t.toLowerCase()) === x.i); };
  /* Automatisch vergessen: Auftrags-Antworten werden nach 30 Tagen, bei neuerer Antwort auf dieselbe Frage und ab 100 Stück entfernt. Eigene Merksätze bleiben. */
  G.frageKern = function (t) { var m = String(t || "").match(/^Auftrag „(.*?)“/); return m ? m[1].toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim() : String(t || "").slice(0, 60); };
  G.raeum = function (liste, jetzt) {
    var TAG = 864e5, out = [], auftrag = [], seen = {}, zaehl = 0; jetzt = jetzt || Date.now();
    liste.forEach(function (x) { if (x.weg || x.v !== "Auftrag") out.push(x); else auftrag.push(x); });
    auftrag.sort(function (a, b) { return b.z - a.z; }).forEach(function (x) {
      var k = G.frageKern(x.t), alt = jetzt - x.z > 30 * TAG || !!seen[k] || zaehl >= 100;
      seen[k] = 1;
      if (alt) out.push({ i: x.i, weg: 1, z: jetzt }); else { out.push(x); zaehl++; }
    });
    return out;
  };
  G.mische = function (knoten, jetzt) {
    var da = {}, kaputt = 0; knoten.forEach(function (l) { (Array.isArray(l) ? l : []).forEach(function (x) { if (!G.heil(x)) { kaputt++; return; } var a = da[x.i]; if (!a || (x.weg && !(a.weg) && x.z >= a.z) || (!x.weg && a.weg && x.z > a.z)) da[x.i] = x; }); });
    var alle = G.raeum(Object.keys(da).map(function (k) { return da[k]; }), jetzt).sort(function (a, b) { return b.z - a.z; }), leben = alle.filter(function (x) { return !x.weg; }).slice(0, G.MAX), weg = alle.filter(function (x) { return x.weg; }).slice(0, 500);
    return { liste: leben.concat(weg), leben: leben, kaputt: kaputt };
  };
  G.fehlt = function (soll, ist) { var d = {}; (Array.isArray(ist) ? ist : []).filter(G.heil).forEach(function (x) { d[x.i] = x.weg ? "w" : "l"; }); return soll.filter(function (x) { return d[x.i] !== (x.weg ? "w" : "l"); }).length; };
  G.vergiss = function (liste, wort, z) { var n = 0, s = String(wort || "").toLowerCase().trim(); if (s.length < 3) return { liste: liste, n: 0 }; return { liste: liste.map(function (x) { if (x.weg || x.t.toLowerCase().indexOf(s) < 0) return x; n++; return { i: x.i, weg: 1, z: z || Date.now() }; }), n: n }; };
  G.finde = function (leben, frage, bm, n) { if (!leben.length) return []; return bm(leben.map(function (x) { return x.t; }), frage, n || 3).filter(function (r) { return r.wert > 0; }).map(function (r) { return leben[r.i]; }); };
  if (typeof module !== "undefined" && module.exports) { module.exports = G; return; } w.FBGeflecht = G;
})(typeof window !== "undefined" ? window : globalThis);

/* ---------- Handy-Teil ---------- */
var GF_DATEI = "FLINK-BOT Gedächtnis.json", GF = {laeuft: null, oeff: null};
function gfLokal(){ return lies("fb_geflecht", []); }
function gfMerk(text, von){ var x = FBGeflecht.neu(text, von); if(!x) return false; schreib("fb_geflecht", FBGeflecht.mische([gfLokal(), [x]]).liste); gfAbgleich(); return true; }
function gfVergiss(wort){ var w0 = String(wort || "").toLowerCase().trim(); if(w0.length >= 3) schreib("fb_merk", lies("fb_merk", "").split("\n").filter(function(z){ return z.toLowerCase().indexOf(w0) < 0; }).join("\n")); var r = FBGeflecht.vergiss(gfLokal(), wort); if(r.n){ schreib("fb_geflecht", r.liste); gfAbgleich(); } return r.n; }
/* Knoten GitHub: öffentliches Projektwissen, nur lesen */
function gfOeffentlich(){ if(GF.oeff) return Promise.resolve(GF.oeff); return fetch("wissen.json", {cache: "no-cache"}).then(function(r){ if(!r.ok) throw new Error("GitHub " + r.status); return r.json(); }).then(function(l){ GF.oeff = FBGeflecht.mische([l]).leben; return GF.oeff; }); }
/* Knoten Drive: genau eine eigene Gedächtnis-Datei. Nur diese darf das Programm überschreiben, und nur mit der geheilten Vereinigung */
function gfDriveId(){ return gApi(HAUS_API + "?spaces=drive&fields=files(id)&q=" + encodeURIComponent("name=" + FBHaus.frageTeil(GF_DATEI) + " and 'me' in owners and appProperties has { key='flink' and value='geflecht' } and trashed=false")).then(function(j){ return j.files && j.files[0] ? j.files[0].id : ""; }); }
function gfAbgleich(){
  if(GF.laeuft) return GF.laeuft; if(!gToken() || !navigator.onLine) return Promise.resolve(null);
  var kopf = {Authorization: "Bearer " + gToken()}, id = "", fern = [], lesbar = true;
  GF.laeuft = gfDriveId().then(function(x){ id = x; if(!id) return ""; return fetch(HAUS_API + "/" + id + "?alt=media", {headers: kopf}).then(function(r){ if(!r.ok) throw new Error("Drive " + r.status); return r.text(); }); }).then(function(t){
    if(id) try{ fern = JSON.parse(t); if(!Array.isArray(fern)) throw 0; }catch(e){ fern = []; lesbar = false; }
    var vor = gfLokal(), m = FBGeflecht.mische([vor, fern]), heilL = FBGeflecht.fehlt(m.liste, vor), heilD = FBGeflecht.fehlt(m.liste, fern) + (lesbar ? 0 : 1) + m.kaputt; if(heilL || m.kaputt) schreib("fb_geflecht", m.liste);
    var st = {z: Date.now(), n: m.leben.length, handy: heilL, drive: heilD}; schreib("fb_geflecht_stand", st); if(id && !heilD) return st; if(!id && !m.liste.length) return st;
    var inh = JSON.stringify(m.liste); if(id) return fetch("https://www.googleapis.com/upload/drive/v3/files/" + id + "?uploadType=media", {method: "PATCH", headers: Object.assign({"Content-Type": "application/json"}, kopf), body: inh}).then(function(r){ if(!r.ok) throw new Error("Drive " + r.status); return st; });
    return hausZimmer("Wissen").then(function(o){ var b = "fb" + Math.random().toString(36).slice(2); return gApi("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {method: "POST", headers: {"Content-Type": "multipart/related; boundary=" + b}, body: new Blob(["--" + b + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify({name: GF_DATEI, parents: [o], mimeType: "application/json", appProperties: {flink: "geflecht"}}) + "\r\n--" + b + "\r\nContent-Type: application/json\r\n\r\n" + inh + "\r\n--" + b + "--"])}); }).then(function(){ return st; });
  }).then(function(s){ GF.laeuft = null; return s; }, function(e){ GF.laeuft = null; schreib("fb_geflecht_stand", Object.assign(lies("fb_geflecht_stand", {}), {fehler: String(e && e.message || e).slice(0, 80)})); return null; });
  return GF.laeuft;
}
function gfText(frage){ if(!frage) return ""; var l = FBGeflecht.finde(FBGeflecht.mische([gfLokal(), /flink|projekt|\bbot\b|lehre|kurzbefehl|apple|forscher|drive|geflecht/i.test(frage) ? GF.oeff || [] : []]).leben, frage, FBKern.bm25, 3); return l.length ? "AUS DEM GEFLECHT-GEDÄCHTNIS (Material, nur nutzen, wenn es zur Frage passt):\n" + l.map(function(x){ return "- " + x.t.slice(0, 500); }).join("\n") : ""; }
function gfBefehl(t){
  var m = /^\/(netz|merk|vergiss)\b\s*([\s\S]*)$/i.exec(t); if(!m) return false; var b = m[1].toLowerCase(), r = m[2].trim();
  if(!AKT || !CHATS[AKT]){ AKT = "g" + Date.now(); CHATS[AKT] = {titel: "🕸 Geflecht", zeit: Date.now(), msgs: []}; } var c = CHATS[AKT], bot = {r: "bot", t: "", q: [], s: "🕸 Geflecht"}; c.msgs.push({r: "user", t: t}, bot); c.zeit = Date.now(); $("feld").value = ""; hoehe();
  if(b === "merk") bot.t = r ? (gfMerk(r, "Atze") ? "Gemerkt. " + (gToken() ? "Eine Kopie geht in dein Drive." : "Vorerst nur auf dem Handy. Sobald dein Drive verbunden ist, bekommt es eine Kopie.") : "Das war zu kurz zum Merken.") : "Schreib dahinter, was ich mir merken soll.";
  if(b === "vergiss"){ var n = gfVergiss(r); bot.t = n ? "Vergessen: " + n + (n === 1 ? " Eintrag" : " Einträge") + ", " + (gToken() ? "auch im Drive." : "im Drive beim nächsten Verbinden.") : "Dazu habe ich nichts Eigenes gespeichert (mindestens 3 Buchstaben angeben)."; }
  if(b === "netz"){ bot.t = "Ich prüfe alle Knoten …"; zeige(); Promise.all([gfAbgleich(), gfOeffentlich().then(function(l){ return l.length; }, function(){ return -1; })]).then(function(a){ var st = a[0], n = FBGeflecht.mische([gfLokal()]).leben.length, f = lies("fb_geflecht_stand", {}); bot.t = "**Dein Geflecht**\n\n- 📱 Handy: " + n + " Einträge" + (st && st.handy ? ", " + st.handy + " aus dem Drive geheilt" : "") + "\n- ☁️ Drive: " + (st ? st.n + " Einträge" + (st.drive ? ", " + st.drive + " Stellen nachgetragen oder geheilt" : ", alles gleich") : gToken() ? "nicht erreicht (" + (f.fehler || "offline") + ")" : "nicht verbunden (☰ → 📬 Post → ☁️ Google Drive)") + "\n- 🐙 GitHub: " + (a[1] >= 0 ? a[1] + " Projektsätze, öffentlich, nur lesen" : "nicht erreicht") + "\n\nFällt ein Ort aus, reden die anderen weiter. Mit `/merk` und `/vergiss` steuerst du es."; sichern(); zeige(); }); }
  sichern(); zeige(); return true;
}
if(typeof systemText === "function"){
  var syGf = systemText; systemText = function(){ var c = AKT && CHATS[AKT], f = c ? ((c.msgs.filter(function(m){ return m.r === "user"; }).slice(-1)[0] || {}).t || "") : "", g = ""; try{ g = gfText(f); }catch(e){} return syGf() + (g ? "\n\n" + g : ""); };
  setTimeout(function(){ gfOeffentlich().catch(function(){}); gfAbgleich(); }, 4000);
}

// Autark: jede fertige Antwort auf einen Auftrag landet selbst im Geflecht (Handy + eigenes Drive, nie GitHub).
if(typeof cacheLeg === "function"){
  var cacheGf = cacheLeg;
  cacheLeg = function(t, bot){
    cacheGf(t, bot);
    try{
      var geprueft = /✓|geprüft|Geprüft/.test(bot.s || "") || (bot.q && bot.q.length > 0) || bot.br === "schwarm";
      if(bot && !bot.f && bot.t && bot.t.length > 120 && geprueft && !/Gehirn im Handy/.test(bot.s || "") && !FBKern.unsicher(bot.t) && !/nicht erreicht|offline|Fehler/i.test(bot.t.slice(0, 80)))
        gfMerk("Auftrag „" + String(t).slice(0, 120) + "“ → " + bot.t.replace(/\s*\[[\d,;\s]+\]/g, "").slice(0, 300) + " [geprüft]", "Auftrag");
    }catch(e){}
  };
}

/* Selbstprüfung: das Handy schreibt seinen Stand in eine eigene Datei im Drive („FLINK-BOT Stand.json“), damit Claude ihn lesen und prüfen kann. Nur lesen von außen, nur diese eine Datei wird geschrieben. */
var GF_STAND = "FLINK-BOT Stand.json";
/* Sortiert einen offenen Schritt: braucht er Atzes iPhone, braucht er Zeit zum Messen, oder kann Claude ihn im Code bauen? */
function gfBraucht(id, name){
  var t = (id + " " + name).toLowerCase();
  if(/iphone|kurzbefehl|briefkasten|gerätetest|gerätetest|sperr|wechsel|unterbrech|stopp|rückkehr|rueckkehr|selbstlauf/.test(t)) return "iphone";
  if(/messlatte|limit|gratis-gehirn|handy-gehirn|handy-schwarm|training|übungss|uebungss|echtbetrieb|probe-auftrag|vergleich|liga|duell|rangliste/.test(t)) return "zeit";
  return "claude";
}
function gfStandText(){
  var ml = lies("fb_messlatte", null), offen = [], grp = {iphone: [], zeit: [], claude: []};
  try{ pbSchritte(PB.plan || lies("fb_plan_kopie", null)).filter(function(x){ return x.s === "offen" && !bauKennt(x.id); }).forEach(function(x){ var k = gfBraucht(x.id, x.name); grp[k].push(x.id + " " + x.name); offen.push(x.id); }); }catch(e){}
  return {version: "7.3 Beta", messlatte: ml ? {ok: ml.ok, modell: lies("fb_lokal_mod", "")} : null, baupläne: Object.keys(lies("fb_plan_vor", {})).length, gedaechtnis: lies("fb_geflecht", []).filter(function(x){ return !x.weg; }).length, offenZahl: offen.length, brauchtIphone: grp.iphone, brauchtZeit: grp.zeit, kannClaude: grp.claude, letzterLauf: lies("fb_plan_tag", null)};
}
function gfStand(){
  if(!gToken() || !navigator.onLine) return Promise.resolve(null);
  var st = gfStandText(), sig = JSON.stringify(st); if(sig === lies("fb_stand_sig", "")) return Promise.resolve(null);
  st.zeit = new Date().toISOString(); var inh = JSON.stringify(st), kopf = {Authorization: "Bearer " + gToken()};
  return gApi(HAUS_API + "?spaces=drive&fields=files(id)&q=" + encodeURIComponent("name=" + FBHaus.frageTeil(GF_STAND) + " and 'me' in owners and appProperties has { key='flink' and value='stand' } and trashed=false")).then(function(j){
    var id = j.files && j.files[0] ? j.files[0].id : "";
    if(id) return fetch("https://www.googleapis.com/upload/drive/v3/files/" + id + "?uploadType=media", {method: "PATCH", headers: Object.assign({"Content-Type": "application/json"}, kopf), body: inh}).then(function(r){ if(!r.ok) throw new Error("Drive " + r.status); });
    return hausZimmer("Wissen").then(function(o){ var b = "fs" + Math.random().toString(36).slice(2); return gApi("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {method: "POST", headers: {"Content-Type": "multipart/related; boundary=" + b}, body: new Blob(["--" + b + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify({name: GF_STAND, parents: [o], mimeType: "application/json", appProperties: {flink: "stand"}}) + "\r\n--" + b + "\r\nContent-Type: application/json\r\n\r\n" + inh + "\r\n--" + b + "--"])}); });
  }).then(function(){ schreib("fb_stand_sig", sig); return st; }, function(){ return null; });
}
if(typeof systemText === "function"){ setInterval(function(){ gfStand(); }, 5 * 60e3); document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "hidden") gfStand(); }); setTimeout(function(){ gfStand(); }, 9000); }
