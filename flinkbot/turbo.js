/* Verbindet turbo-kern.js (Entwurf von Gemini, unverändert übernommen) mit FLINK-BOT. Hier stehen die Korrekturen, die beim Einbau nötig waren. */
var TURBO_REGELN = "fb_ace_playbook";
function turboRegeln(){ return lies(TURBO_REGELN, []); }
/* Neue Korrektur gewinnt: der Entwurf behält bei ähnlichen Regeln den alten Text, auch wenn die neue das Gegenteil sagt („immer“ / „nie“) */
function turboRegel(text){
  var alt = turboRegeln(), t = String(text || "").trim().slice(0, 260);
  var neu = FBTurbo.aceMerge(alt, [t]);
  if(neu.length === alt.length) neu.forEach(function(r){ var v = alt.filter(function(x){ return x.id === r.id; })[0]; if(v && r.gut > (v.gut || 0)) r.text = t; });
  schreib(TURBO_REGELN, neu);
}
function turboVergiss(was){
  var wo = FBKern.woerter(was); if(!wo.length) return;
  schreib(TURBO_REGELN, turboRegeln().filter(function(r){ var zw = FBKern.woerter(r.text); return !wo.every(function(w){ return zw.indexOf(w) >= 0; }); }));
}
/* 👍/👎 zählt nur für Regeln, die zur Frage passen. Sonst würde jedes 👎 alle Regeln abwerten, weil immer alle mitgehen. */
function turboPassend(frage){
  var f = FBKern.woerter(frage || "");
  return turboRegeln().filter(function(r){ return FBKern.woerter(r.text).filter(function(w){ return w.length > 3 && f.indexOf(w) >= 0; }).length >= 2; }).map(function(r){ return r.id; });
}
function turboWerten(ids, gut){ if(ids && ids.length) schreib(TURBO_REGELN, FBTurbo.aceWerten(turboRegeln(), ids, gut)); }
function turboLetzteFrage(c){ return (c.msgs.filter(function(m){ return m.r === "user"; }).slice(-1)[0] || {}).t || ""; }
/* Kontext für das einzelne Gehirn: fester Teil oben, alles Wechselnde direkt vor der letzten Frage */
function turboBau(c, bot, webMax){
  var q = turboLetzteFrage(c), st = FBKern.steckbrief(lies("fb_signale", null)).text, sk = "";
  if(SKILL_AKT){ var pk = window.FBPaket && FBPaket.neu(SKILL_AKT.name, SKILL_AKT.text, SKILL_AKT); sk = pk ? FBPaket.prompt(pk) : "FÄHIGKEIT /" + SKILL_AKT.name + ": " + SKILL_AKT.text; }
  bot.ace = turboPassend(q);
  return FBTurbo.kontext({
    systemStatisch: SYSTEM + (st ? "\n\n" + st : ""), merk: lies("fb_merk", ""), playbook: turboRegeln(), behaltNeu: 9,
    verlauf: c.msgs.filter(function(m){ return m !== bot && !m.f; }).map(function(m){ return {r: m.r, t: mText(m, webMax)}; }),
    lern: q ? lernText(q, false) : "", erinnerung: q ? erinnerung(q) : "", skill: sk
  });
}
/* Ruckelfreies Zeichnen: nur das geänderte Stück der laufenden Antwort anfassen */
var TURBO_CBN = typeof WeakMap === "function" ? new WeakMap() : null;
function turboMalen(el, bot, liste){
  if(!window.FBTurbo || !TURBO_CBN || !/(^| )bot( |$)/.test(el.className)) return false;
  /* Code-Kästchen bekommen bei jedem Zeichnen dieselbe Nummer, sonst gelten sie jedes Mal als geändert */
  if(TURBO_CBN.has(bot)) CBN = TURBO_CBN.get(bot); else TURBO_CBN.set(bot, CBN);
  var tmp = document.createElement("div");
  tmp.innerHTML = blase({r: "bot", t: bot.t || "", q: bot.q, s: bot.s, team: bot.team, wache: bot.wache, aktiv: true, laedt: !bot.t});
  if(window.FBRein) FBRein.baum(tmp); /* gleiche Reinigung wie in der Anzeige, sonst gälte jedes Stück als geändert */
  var neu = tmp.querySelector(".bl"), ziel = el.querySelector(".bl"); if(!neu || !ziel) return false;
  FBTurbo.streamPatch(ziel, neu.innerHTML, liste);
  return true;
}
/* Sicherheitsnetz gegen die 5-MB-Grenze: localStorage bleibt der Hauptspeicher, nichts wird dort entfernt.
   Zusätzlich liegt eine Kopie in IndexedDB. Passt etwas nicht mehr in den Hauptspeicher, kommt beim nächsten Start die neuere Kopie zurück. */
var TURBO_GROSS = ["fb_chats", "fb_seiten", "fb_plan_vor"], TURBO_UEBER = {}, TURBO_BEREIT = false, TURBO_Z = 0;
var TURBO_MARKE = {}; TURBO_GROSS.forEach(function(k){ TURBO_MARKE[k] = +localStorage.getItem("turbo_z_" + k) || 0; });
var liesGrund = lies, schreibGrund = schreib;
lies = function(k, std){ return Object.prototype.hasOwnProperty.call(TURBO_UEBER, k) ? JSON.parse(JSON.stringify(TURBO_UEBER[k])) : liesGrund(k, std); };
schreib = function(k, v){
  var ok = schreibGrund(k, v);
  if(TURBO_GROSS.indexOf(k) < 0 || !window.indexedDB) return ok;
  if(ok) delete TURBO_UEBER[k]; else TURBO_UEBER[k] = v;
  if(!TURBO_BEREIT) return ok;
  var z = TURBO_Z = Math.max(Date.now(), TURBO_Z + 1);
  if(ok) try{ localStorage.setItem("turbo_z_" + k, String(z)); }catch(e){}
  FBTurbo.speicher.schreib("kopie:" + k, {z: z, v: v}).then(function(){ localStorage.removeItem("kopie:" + k); });
  return ok;
};
var TURBO_START = !window.indexedDB ? Promise.resolve() : Promise.all(TURBO_GROSS.map(function(k){
  return FBTurbo.speicher.lies("kopie:" + k, null).then(function(kopie){ if(kopie && kopie.z > TURBO_MARKE[k]) TURBO_UEBER[k] = kopie.v; });
})).then(function(){
  if(TURBO_UEBER.fb_chats){ var jetzt = CHATS; CHATS = lies("fb_chats", {}); Object.keys(jetzt).forEach(function(id){ if(!CHATS[id]) CHATS[id] = jetzt[id]; }); }
  if(TURBO_UEBER.fb_seiten) SEITEN = lies("fb_seiten", []);
  if((TURBO_UEBER.fb_chats || TURBO_UEBER.fb_seiten) && !LAUF) zeige();
}).catch(function(){}).then(function(){ TURBO_BEREIT = true; });
