/* Aussehen mit Gemini ändern: kopieren, in Gemini einfügen, Antwort zurückholen. Nur Gestaltung (CSS), nie Programm.
   Neues gilt zuerst 30 Sekunden auf Probe. Ohne „Behalten“ kommt das alte Aussehen von selbst zurück. Notausgang: ?design=aus */
var DG = { css: "", uhr: null, alt: "" };
function dgPruefen(text){
  var t = String(text || ""), bl = t.match(/```(?:css)?[^\n]*\n([\s\S]*?)```/i), c = (bl ? bl[1] : t).trim();
  if(/<\/?(style|script|html|body|div)\b/i.test(c)) return {fehler: "Das ist eine ganze Webseite oder Programm. Sag Gemini: „Gib mir nur das CSS in einem Kasten.“"};
  if(c.length > 60000) return {fehler: "Das ist zu lang."};
  var p = c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\\([0-9a-f]{1,6})\s?/gi, function(x, h){ var n = parseInt(h, 16); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; }).replace(/\\/g, "");
  if(/url\s*\(|image-set|src\s*\(|@import|@font-face|https?:|javascript:|expression\s*\(/i.test(p)) return {fehler: "Darin wird etwas aus dem Internet geladen. Das lasse ich nicht zu. Sag Gemini: „Ohne Bilder, Schriften und Links.“"};
  var auf = (p.match(/\{/g) || []).length, zu = (p.match(/\}/g) || []).length;
  if(!auf || !/[\w-]+\s*:\s*[^;{}]+/.test(p)) return {fehler: "Darin steckt kein Aussehen (CSS). Hast du die Antwort von Gemini kopiert?"};
  if(auf !== zu) return {fehler: "Der Text ist abgeschnitten. Kopier bei Gemini den ganzen Kasten."};
  return {css: c};
}
function dgSetzen(css){
  var e = document.getElementById("dg_stil"); if(!e){ e = document.createElement("style"); e.id = "dg_stil"; document.head.appendChild(e); }
  /* Die Schutz-Anzeige bleibt immer sichtbar */
  e.textContent = css ? css + "\n#schleuse_ampel,#d_schutz{display:inline-block !important;visibility:visible !important;opacity:1 !important}#schleuse_ampel{width:7px !important;height:7px !important}" : "";
}
function dgInfo(t){ var e = $("d_dinfo"); if(e) e.textContent = t; }
function dgLaden(){ if(!DG.css) fetch("design.css", {cache: "no-store"}).then(function(r){ return r.ok ? r.text() : ""; }).then(function(t){ DG.css = t; }).catch(function(){}); }
function dgText(basis, eigen){
  return ["Du bist der Designer meiner iPhone-App FLINK-BOT. Du änderst nur das Aussehen (CSS).",
    "REGELN: 1. Antworte mit genau einem Kasten ```css. 2. Er enthält ALLE Änderungen, auch die bisherigen aus Teil B. Teil A bleibt immer geladen, wiederhole ihn nicht. 3. Keine Bilder, Schriften oder Links aus dem Internet, kein HTML, kein JavaScript. 4. Knöpfe mindestens 44 Pixel hoch, Text gut lesbar, für 390 Pixel Breite. 5. Danach ein kurzer Satz auf Deutsch, was neu ist.",
    "FLÄCHEN: header = Kopfzeile, #liste = Chat, #leer = Start, .msg.user .bl und .msg.bot .bl = Nachrichten, footer .eing = Eingabe, #feld = Textfeld, #senden = Senden, #d_blatt und .dpunkt = Blatt hinter Plus, #d_steuer, .dkarte, .dhaupt, .dneben = Steuerung rechts, #seite und .gross = Chats links, .ov und .okopf = große Fenster, .dchip = Modus-Schild. Farben: --bg --k --k2 --r --t --m --a in :root.",
    "TEIL A (Grundaussehen):\n```css\n" + basis + "\n```",
    "TEIL B (bisherige Änderungen):\n```css\n" + (eigen || "/* noch keine */") + "\n```",
    "MEIN WUNSCH: "].join("\n\n");
}
function dgKopieren(){
  if(!DG.css){ dgLaden(); dgInfo("Einen Moment, das Design wird geladen. Tipp gleich noch einmal."); return; }
  navigator.clipboard.writeText(dgText(DG.css, lies("fb_design", ""))).then(function(){ dgInfo("Kopiert ✓ Füg es in der Gemini-App ein und schreib ganz unten deinen Wunsch dazu."); }, function(){ dgInfo("Kopieren hat nicht geklappt. Tipp noch einmal."); });
}
function dgEinfuegen(){
  var f = $("d_ein"), von = f && f.value.trim() ? Promise.resolve(f.value) : (navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText() : Promise.reject(new Error("kein Zugriff")));
  return von.then(function(t){
    var r = dgPruefen(t); if(r.fehler){ dgInfo(r.fehler); return; }
    if(f){ f.value = ""; f.style.display = "none"; } dgProbe(r.css);
  }, function(){ if(f) f.style.display = "block"; dgInfo("Halte den Finger auf das Feld, tippe auf „Einsetzen“ und dann noch einmal auf „Design von Gemini einfügen“."); });
}
function dgProbe(css){
  if(DG.uhr) dgEnde(false);
  DG.alt = lies("fb_design", ""); DG.neu = css; dgSetzen(css); dsZu();
  var l = document.createElement("div"); l.id = "dg_leiste"; l.style.cssText = "position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 64px);z-index:99999;background:#242321;color:#F5F2EB;border:1px solid #D97757;border-radius:16px;padding:12px;font:15px -apple-system,system-ui,sans-serif";
  l.innerHTML = '<div id="dg_zeit" style="margin-bottom:8px"></div><div style="display:flex;gap:8px"><button onclick="dgEnde(true)" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#D97757;color:#fff;font-weight:600">Behalten</button><button onclick="dgEnde(false)" style="flex:1;min-height:44px;border:1px solid #383532;border-radius:12px;background:#191817;color:#F5F2EB;font-weight:600">Zurück</button></div>';
  document.body.appendChild(l);
  var n = 30, z = function(){ var e = $("dg_zeit"); if(e) e.textContent = "Neues Aussehen auf Probe. In " + n + " Sekunden kommt das alte zurück."; if(n-- <= 0) dgEnde(false); };
  z(); DG.uhr = setInterval(z, 1000);
}
function dgEnde(ja){
  clearInterval(DG.uhr); DG.uhr = null; var l = $("dg_leiste"); if(l) l.remove();
  if(ja){ schreib("fb_design_alt", DG.alt); schreib("fb_design", DG.neu); dgInfo("Neues Aussehen gespeichert (nur auf diesem Handy)."); }
  else { dgSetzen(DG.alt); dgInfo("Altes Aussehen ist zurück."); }
}
function dgZurueck(){
  var da = lies("fb_design", ""), vor = lies("fb_design_alt", "");
  if(!da){ dgInfo("Es ist schon das Grundaussehen."); return; }
  schreib("fb_design", vor); schreib("fb_design_alt", ""); dgSetzen(vor); dgInfo(vor ? "Das Aussehen davor ist zurück. Noch einmal tippen: Grundaussehen." : "Das Grundaussehen ist zurück.");
}
if(typeof document !== "undefined" && !/[?&]design=aus/.test(location.search)){ var dgStart = dgPruefen(lies("fb_design", "")); if(dgStart.css) dgSetzen(dgStart.css); }
if(typeof document !== "undefined") dgLaden();
