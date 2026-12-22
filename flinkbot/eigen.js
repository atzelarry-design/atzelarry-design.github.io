/* Eigene Gehirne (Atze, 22.12.2026): „Wir nehmen diese ganzen unnötigen Gehirne raus. Lass es über unser gebasteltes + Apple Intelligence laufen.
   Wenn man das mit dem Internet verbindet, ist das schneller als die ganze Zeit die Suche nach neuen Gehirnen.“
   Ist ein eigenes Gehirn im Handy, läuft alles darüber: kein Tageslimit, kein Warten, kein Gehirn-Suchen. Das Internet liefert Suchtreffer, das eigene Gehirn antwortet.
   Die Internet-Gehirne sind nicht gelöscht, nur abgeschaltet (Schalter in den Einstellungen). Sie springen nur noch ein, solange kein eigenes Gehirn im Handy liegt, und für Bilder.
   Apple Intelligence: Eine Webseite kann Apples Modell nicht selbst aufrufen (Safari bietet dafür keine Schnittstelle). Es bleibt der Kurzbefehl im Pult.
   Kommt die Schnittstelle (window.LanguageModel) eines Tages, wird sie hier erkannt und gemeldet. */
function eigenAn(){ return lies("fb_eigen", true) !== false; }
function eigenBereit(){ return eigenAn() && (!!LOKAL || (HANDY_DA && !!navigator.gpu)); }
function eigenHirn(){ return {anbieter: "handy", modell: lies("fb_lokal_mod", "") || "Handy-Gehirn", id: "handy:eigen"}; }
function eigenApple(){ return typeof window.LanguageModel === "object" || typeof window.LanguageModel === "function"; }
/* Das Handy-Gehirn liest nur wenig auf einmal: lange Aufträge behalten Anfang und Ende */
function eigenKuerzen(t, max){ t = String(t || ""); max = max || 9000; if(t.length <= max) return t; var a = Math.round(max * 0.65); return t.slice(0, a) + "\n[… gekürzt, weil das Handy-Gehirn nur kurze Texte liest …]\n" + t.slice(-(max - a)); }
/* Ein Gehirn, eine Schlange: Es kann immer nur eine Sache zugleich rechnen. Das Gespräch geht vor: Es überholt wartende Hintergrund-Arbeit
   und unterbricht laufende. Hintergrund-Arbeit läuft nur, solange du da bist oder etwas gestartet hast. Sonst würde das Handy heimlich heiß und leer. */
var EIGEN = {warte: [], laeuft: null, tipp: Date.now()}, EIGEN_ZAHL = {rufe: 0, zugleich: 0, max: 0, verdraengt: 0};
["pointerdown", "keydown", "touchstart"].forEach(function(k){ addEventListener(k, function(){ EIGEN.tipp = Date.now(); }, {passive: true, capture: true}); });
function eigenWach(){ return Date.now() - EIGEN.tipp < 180000 || !!LAUF || (typeof PB !== "undefined" && !!PB.an) || (typeof FO !== "undefined" && !!FO.an); }
function eigenDran(tun, vorn){
  return new Promise(function(ok, nein){
    var j = {tun: tun, vorn: !!vorn, ok: ok, nein: nein};
    if(vorn){ var i = 0; while(i < EIGEN.warte.length && EIGEN.warte[i].vorn) i++; EIGEN.warte.splice(i, 0, j);
      if(EIGEN.laeuft && !EIGEN.laeuft.vorn && !EIGEN.laeuft.weg){ EIGEN.laeuft.weg = true; EIGEN_ZAHL.verdraengt++; try{ if(LOKAL) LOKAL.interruptGenerate(); }catch(e){} } }
    else EIGEN.warte.push(j);
    eigenWeiter();
  });
}
function eigenWeiter(){
  if(EIGEN.laeuft || !EIGEN.warte.length) return;
  var j = EIGEN.laeuft = EIGEN.warte.shift(), ende = function(){ EIGEN_ZAHL.zugleich--; EIGEN.laeuft = null; eigenWeiter(); };
  EIGEN_ZAHL.rufe++; EIGEN_ZAHL.zugleich++; EIGEN_ZAHL.max = Math.max(EIGEN_ZAHL.max, EIGEN_ZAHL.zugleich);
  Promise.resolve().then(j.tun).then(function(x){ if(j.weg) j.nein(new Error("Das Gespräch geht vor")); else j.ok(x); ende(); }, function(e){ j.nein(j.weg ? new Error("Das Gespräch geht vor") : e); ende(); });
}
function eigenRuf(sys, prompt, temp, sig, maxTok, bei){
  var abbruch = function(){ var e = new Error("abgebrochen"); e.name = "AbortError"; return e; };
  if(!eigenWach()) return Promise.reject(new Error("Das eigene Gehirn ruht, bis du wieder da bist"));
  return eigenDran(function(){
    if(sig && sig.aborted) throw abbruch();
    return lokalStart().then(function(e){
      var ab = function(){ try{ e.interruptGenerate(); }catch(x){} }; if(sig) sig.addEventListener("abort", ab);
      var fertig = function(){ if(sig) sig.removeEventListener("abort", ab); };
      return strom(e, [{role: "system", content: eigenKuerzen(sys, 2500)}, {role: "user", content: eigenKuerzen(prompt, 9000)}], maxTok || 900, bei).then(function(t){ fertig(); if(sig && sig.aborted) throw abbruch(); if(!t) throw new Error("leere Antwort"); return t; }, function(f){ fertig(); throw (sig && sig.aborted) ? abbruch() : f; });
    });
  }, false);
}
/* Internet als Sinnesorgan: Suchdienste ohne Schlüssel und ohne Limit-Jagd liefern Treffer, kein fremdes Gehirn schreibt mit */
function eigenSuche(frage, sig){
  if(!navigator.onLine) return Promise.resolve(null);
  var frei = window.FBSchleuse ? FBSchleuse.schwaerzen(frage, lies("fb_sperr", ""), {}).text.replace(/\[[A-Z]+_\d+\]/g, " ") : frage, wort = FBFach.suchwoerter(frei) || frei.slice(0, 80), l = FBFach.sucher(frage);
  var hol = Promise.all([Promise.all(l.map(function(s){ return suchHol(s, wort, sig); })), netzSuche(frei, [wort], sig).catch(function(){ return []; })]).then(function(b){
    var tr = FBFach.fusion(b[1].concat(b[0]), wort.toLowerCase().split(/\s+/), 5); if(!tr.length) return null;
    return {q: tr.map(function(x){ return {t: x.t, u: x.u}; }), text: "SUCHTREFFER AUS DEM INTERNET (von heute, wichtiger als dein Gedächtnis; nenne nur, was darin steht):\n" + FBKern.umhuellen(tr.map(function(x, i){ return (i + 1) + ". " + x.t + "\n" + String(x.x || "").slice(0, 420); }).join("\n\n").slice(0, 2800), "Websuche") + "\n" + FBKern.FREMD_REGEL};
  }, function(){ return null; });
  return Promise.race([hol, new Promise(function(ok){ setTimeout(function(){ ok(null); }, 12000); })]);
}
/* Das Gespräch: eigenes Gehirn, bei Wissens- und Aktuell-Fragen mit Suchtreffern */
function eigenChat(c, anh, bot, sig){
  var q = turboLetzteFrage(c), art = FBKern.aufgabenArt(q, !!anh), m = c.msgs.filter(function(x){ return x.r === "user"; }).slice(-1)[0];
  if(anh && anh.text && m && !m.web){ m.web = String(anh.text).slice(0, 6000); m.webq = anh.name || "Datei"; }
  var gruss = q.length < 70 && /^\s*(hallo|hi|hey|moin|servus|guten (morgen|tag|abend)|danke|na\b)/i.test(q);
  var such = navigator.onLine && !anh && !gruss && !(m && m.web) && q.length > 8 && (art === "aktuell" || art === "wissen" || FBKern.istAktuell(q)), netz = null;
  if(such){ bot.s = "Sucht im Internet"; MALT = 0; malen(bot); }
  return (such ? eigenSuche(q, sig) : Promise.resolve(null)).then(function(n){
    netz = n; if(sig && sig.aborted){ var e = new Error("abgebrochen"); e.name = "AbortError"; throw e; }
    return eigenDran(function(){ return lokalFrage(c, bot, false, sig, false, n ? n.text : ""); }, true);
  }).then(function(){
    bot.br = "handy"; if(netz) netz.q.forEach(function(x){ if(!bot.q.some(function(y){ return y.u === x.u; })) bot.q.push(x); });
    bot.s = "Eigenes Gehirn im Handy" + (netz ? " · mit Internet-Suche, " + netz.q.length + (netz.q.length === 1 ? " Quelle" : " Quellen") : such ? " · die Suche fand nichts, Fakten können falsch sein" : navigator.onLine ? "" : " · ohne Internet") + (/exakt gerechnet/.test(bot.s || "") ? " · exakt gerechnet" : "");
  });
}
/* Aufträge aus dem Inneren (Recherche, Bauen, Prüfen): gleicher Weg, gleiche Schlange */
function eigenFrage(c, anh, bot, sig, opt){
  opt = opt || {};
  if(!opt.contents) return eigenChat(c, anh, bot, sig);
  var text = opt.contents.map(function(m){ return (m.parts || []).map(function(p){ return p.text || ""; }).join(""); }).join("\n\n");
  return eigenRuf(opt.system || handyRegeln().text, text, opt.temp, sig, 900, bot.stumm ? null : function(t){ bot.t = t; malen(bot); }).then(function(t){ bot.t = t; bot.br = "handy"; });
}
/* Solange kein eigenes Gehirn im Handy liegt, sagt FLINK-BOT das einmal je Sitzung offen dazu */
var EIGEN_GESAGT = false;
function eigenHinweis(bot){
  if(!eigenAn() || eigenBereit() || EIGEN_GESAGT || bot.h || bot.f) return; EIGEN_GESAGT = true;
  bot.h = navigator.gpu ? "Das eigene Gehirn ist noch nicht im Handy. Bis dahin antwortet ein Internet-Gehirn. Laden: Menü, dann „Gehirne“." : "Dieses Gerät oder dieser Browser kann kein eigenes Gehirn laden. Darum antwortet ein Internet-Gehirn.";
}
