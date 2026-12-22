/* iPhone-Kräfte (7.0): einfache Bordmittel als Sinne und Schalter. Bildschirmaufnahme = Augen, Kopfhörertaste = Fernbedienung, Kurzbefehl = Zündschlüssel, Uhr = Ausschalter. */
(function (w) {
  "use strict";
  var I = {};
  I.zeiten = function (dauer, max) { var n = Math.max(1, Math.min(max || 60, Math.ceil(dauer / 0.5))), l = []; for (var i = 0; i < n; i++) l.push(Math.round((i + 0.5) * dauer / n * 100) / 100); return l; };
  I.anders = function (a, b) { if (!a || !b) return 255; var s = 0; for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
  /* Behalten: erstes, letztes und die stärksten Wechsel, in Zeitfolge */
  I.wichtig = function (sig, max) { var l = sig.map(function (s, i) { return { i: i, d: i ? I.anders(s, sig[i - 1]) : 999 }; }); if (l.length > 1) l[l.length - 1].d = Math.max(l[l.length - 1].d, 998); return l.filter(function (x) { return x.d > 1.2; }).sort(function (a, b) { return b.d - a.d; }).slice(0, max || 18).map(function (x) { return x.i; }).sort(function (a, b) { return a - b; }); };
  I.uhr = function (s) { return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); };
  I.AUFTRAG = "Das sind Bilder aus einer Bildschirmaufnahme oder ein Bildschirmfoto von einem iPhone, in Zeitfolge. Beschreibe für einen Entwickler, der das Handy nicht sehen kann:\nABLAUF: nummeriert mit Uhrzeit im Video, was angetippt wurde und was danach zu sehen war. Texte auf Knöpfen und Meldungen wörtlich.\nPROBLEM: Fehler, Hänger, abgeschnittene oder verdeckte Teile, Unverständliches. Sonst: keins gesehen.\nVERMUTUNG: wahrscheinliche Ursache, als Vermutung gekennzeichnet.\nNamen, Nachrichten, Nummern, Mailadressen und Passwörter anderer nie nennen, schreibe dafür [privat].";
  I.teile = function (b) { var p = []; b.forEach(function (x) { p.push({ text: x.s === null ? "Bildschirmfoto:" : "Bild bei " + I.uhr(x.s) + ":" }, { inline_data: { mime_type: "image/jpeg", data: x.d } }); }); return p; };
  if (typeof module !== "undefined" && module.exports) { module.exports = I; return; } w.FBiPhone = I;
})(typeof window !== "undefined" ? window : this);

/* ---------- Augen ---------- */
function auKlein(quelle, b, h, breit){ var k = Math.min(1, breit / b), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext("2d", {willReadFrequently: true}).drawImage(quelle, 0, 0, c.width, c.height); return c; }
function auJpg(c){ return c.toDataURL("image/jpeg", 0.72).split(",")[1]; }
function videoBilder(datei, sagt){
  return new Promise(function(ok, nein){
    var v = document.createElement("video"), url = URL.createObjectURL(datei), uhr, ende = function(f, x){ clearTimeout(uhr); v.removeAttribute("src"); try{ v.load(); }catch(e){} v.remove(); URL.revokeObjectURL(url); f(x); };
    var frist = function(){ clearTimeout(uhr); uhr = setTimeout(function(){ ende(nein, new Error("Das Video lässt sich nicht lesen.")); }, 15000); }; frist();
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;top:0;width:40px;height:80px;opacity:.01;pointer-events:none;z-index:99"; document.body.appendChild(v); v.onerror = function(){ if(v.src) ende(nein, new Error("Das Video lässt sich nicht lesen.")); };
    var spring = function(s){ return new Promise(function(da){ frist(); var los = false, fertig = function(){ if(los) return; los = true; setTimeout(da, 20); }; v.onseeked = function(){ if(v.requestVideoFrameCallback) setTimeout(fertig, 250); else setTimeout(fertig, 120); }; if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(function(){ setTimeout(fertig, 10); }); v.currentTime = s; }); };
    v.onloadeddata = function(){ v.onloadeddata = null; var d = isFinite(v.duration) ? v.duration : 1, z = FBiPhone.zeiten(d, 60), sig = [], bild = [];
      var an = v.play(); (an && an.then ? an.then(function(){ v.pause(); }, function(){}) : Promise.resolve()).then(function(){ return z.reduce(function(p, s, i){ return p.then(function(){ return spring(s); }).then(function(){ if(sagt) sagt("Schaut das Video an, " + Math.round(100 * (i + 1) / z.length) + " %"); var g = auKlein(v, v.videoWidth, v.videoHeight, 24), px = g.getContext("2d").getImageData(0, 0, g.width, g.height).data, a = []; for(var k = 0; k < px.length; k += 4) a.push((px[k] + px[k + 1] + px[k + 2]) / 3); sig.push(a); bild.push(auJpg(auKlein(v, v.videoWidth, v.videoHeight, 560))); }); }, Promise.resolve()); }).then(function(){ ende(ok, FBiPhone.wichtig(sig, 18).map(function(i){ return {s: z[i], d: bild[i]}; })); }, function(e){ ende(nein, e); }); };
    v.src = url; v.load();
  });
}
function fotoBild(datei){ return new Promise(function(ok, nein){ var u = URL.createObjectURL(datei), i = new Image(); i.onload = function(){ var d = auJpg(auKlein(i, i.naturalWidth, i.naturalHeight, 900)); URL.revokeObjectURL(u); ok([{s: null, d: d}]); }; i.onerror = function(){ nein(new Error("Das Bild lässt sich nicht lesen.")); }; i.src = u; }); }
function auSehen(bilder, auftrag){ return spGemini(["gemini-flash-latest", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"], {contents: [{role: "user", parts: FBiPhone.teile(bilder).concat([{text: auftrag}])}], generationConfig: {temperature: 0.1}}).then(function(p){ var t = p.filter(function(x){ return !x.thought; }).map(function(x){ return x.text || ""; }).join("").trim(); if(!t) throw new Error("keine Antwort"); return t; }); }
function videoAnhang(f){ var z = $("anhzeile"); z.style.display = "block"; z.textContent = "🎬 Schaut das Video an …"; videoBilder(f, function(s){ z.textContent = "🎬 " + s; }).then(function(b){ ANH = {name: f.name + " (" + b.length + " Bilder)", typ: "image/jpeg", daten: b[0].d, bilder: b}; anhZeige(); }, function(e){ z.textContent = e.message; }); }
function augenZeig(t, e){ $("p_augen").textContent = t; $("p_augen").style.display = t ? "block" : "none"; $("p_augen2").style.display = e ? "block" : "none"; }
function augenDatei(f){
  if(!f) return Promise.resolve(); if(!schluessel()){ augenZeig("Dafür brauche ich deinen Gemini-Schlüssel."); return Promise.resolve(); } augenZeig("👁 Schaut hin …");
  return (/^video\//.test(f.type) || /\.(mov|mp4|m4v|webm)$/i.test(f.name || "") ? videoBilder(f, function(s){ augenZeig("👁 " + s); }) : fotoBild(f)).then(function(b){ augenZeig("👁 Versteht " + b.length + (b.length === 1 ? " Bild …" : " Bilder …")); return auSehen(b, FBiPhone.AUFTRAG); }).then(function(t){ schreib("fb_augen", {t: t.slice(0, 6000), z: Date.now(), v: VERSION}); augenZeig(t, 1); }).catch(function(e){ augenZeig("Das hat nicht geklappt: " + (e && e.status === 429 ? "Tageslimit voll, später nochmal." : e && e.message || e)); });
}
function augenKlemme(){ if(!navigator.clipboard || !navigator.clipboard.read) return augenZeig("Hier geht das nur über „Bildschirm zeigen“."); navigator.clipboard.read().then(function(l){ var x = l.filter(function(i){ return i.types.some(function(t){ return /^image\//.test(t); }); })[0]; if(!x) throw new Error("In der Zwischenablage ist kein Bild."); return x.getType(x.types.filter(function(t){ return /^image\//.test(t); })[0]).then(augenDatei); }).catch(function(e){ augenZeig(e.message); }); }
function augenTeilen(k){ var a = lies("fb_augen", {}), t = "FLINK-BOT HAT GESEHEN (" + a.v + ")\n" + a.t; if(navigator.share) navigator.share({text: t}).catch(function(){}); else if(navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ k.textContent = "✅ Kopiert"; }); }

/* ---------- Fernbedienung: Weiter-Taste auf Kopfhörer oder Sperrbildschirm liest den Stand vor. Läuft über denselben Tonspieler, darum auch gesperrt ---------- */
function standSatz(){ var l = lies("fb_auftraege", []).filter(function(a){ return a.stand === "erledigt" && a.ergebnis; }).sort(function(a, b){ return (b.fertig || 0) - (a.fertig || 0); })[0], b = etBuch().e, k = Object.keys(b), j = jaBuch(); return $("p_jetzt").textContent.replace(/[^\p{L}\p{N} .,:!?%-]/gu, "").trim() + " " + (k.length ? "Echttest: " + k.filter(function(i){ return b[i].ok; }).length + " von " + ECHT.length + " bestanden. " : "") + (j.funde.length ? j.funde.length + " Fehler gefunden. " : "") + (l ? "Letztes Ergebnis: " + FBMehr.sprechText(String(l.ergebnis)).join(" ").slice(0, 500) : ""); }
function standLesen(){
  if(TON.liest || !TON.el) return Promise.resolve(); TON.liest = true; var t = standSatz(), rausch = TON.el.src, um = "", fertig = function(){ TON.el.onended = null; TON.el.loop = true; TON.el.src = rausch; if(um) URL.revokeObjectURL(um); TON.liest = false; if(TON.soll) TON.el.play().catch(function(){}); };
  if(!navigator.onLine || !schluessel() || FBSchleuse.schwaerzen(t, lies("fb_sperr", ""), {}).n){ TON.liest = false; return Promise.resolve(); }
  return ttsHolen(t).then(function(d){ um = URL.createObjectURL(FBiPhoneTon(d)); TON.el.loop = false; TON.el.src = um; TON.el.onended = fertig; return TON.el.play().then(function(){ setTimeout(function(){ if(TON.liest) fertig(); }, 90000); }); }).catch(function(){ if(um) fertig(); else TON.liest = false; });
}
function FBiPhoneTon(d){ var s = atob(d), a = new Uint8Array(s.length); for(var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], {type: "audio/wav"}); }
function ttsHolen(text){ return fetch(GEM.replace(/\/models$/, "/interactions"), {method: "POST", headers: {"Content-Type": "application/json", "x-goog-api-key": schluessel()}, body: JSON.stringify({model: "gemini-3.8-flash-lite-tts", input: [{type: "user_input", content: [{type: "text", text: text}]}], response_format: {type: "audio"}, generation_config: {speech_config: [{voice: "Kore"}]}, store: false})}).then(function(r){ return r.text().then(function(t){ if(!r.ok) throw new Error(r.status + " " + t.replace(/\s+/g, " ").slice(0, 200)); var d = ""; ((JSON.parse(t)).steps || []).forEach(function(s){ (s.content || []).forEach(function(x){ if(x.data && /audio/.test(x.mime_type || x.type || "")) d = x.data; }); }); if(!d) throw new Error("kein Ton in: " + t.slice(0, 180)); return d; }); }); }

/* ---------- Uhr und Zündschlüssel ---------- */
var BIS = [0, 1, 3, 8];
function kraftZeige(){ var h = lies("fb_bis", 0); $("p_bis").textContent = "⏱ Läuft: " + (h ? h + (h === 1 ? " Stunde, dann aus" : " Stunden, dann aus") : "bis du anhältst"); $("p_auto").textContent = "🔌 Beim Öffnen selbst loslegen: " + (lies("fb_autolos", false) ? "an" : "aus"); }
function bisWechsel(){ schreib("fb_bis", BIS[(BIS.indexOf(lies("fb_bis", 0)) + 1) % BIS.length]); if(PB.an) PB.start = Date.now(); kraftZeige(); }
function autoWechsel(){ schreib("fb_autolos", !lies("fb_autolos", false)); kraftZeige(); }
function zeitUm(){ var h = lies("fb_bis", 0); return !!(h && PB.start && Date.now() - PB.start > h * 36e5); }
