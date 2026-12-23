/* TARAMAX – Mitschrift: nimmt Vorlesungen auf und tippt sie ab. Nichts kostet etwas, kein Konto.
   Von Haus aus ganz im Handy: Whisper base (freies Modell von OpenAI), geladen von Hugging Face (ohr-arbeiter.js).
   Wer selbst einen kostenlosen Groq-Zugang verbunden hat, kann das groessere Whisper dort nehmen. OVHcloud ohne Konto ging bis Herbst 2026, erlaubt aber nur noch eine Anfrage im Jahr.
   Der Ton liegt nur auf diesem Geraet, bis er abgetippt ist. Danach wird er geloescht. */
var HWM = (function () {
  "use strict";
  var M = { MODELLE: ["whisper-large-v3-turbo", "whisper-large-v3"], GROQ: "https://api.groq.com/openai/v1", STUECK: 56, warteMs: 21000 };

  /* ---------- Rechnen (ohne Browser pruefbar) ---------- */
  var MUELL = /^\W*(?:untertitel(?:ung)?\b.*|vielen dank f(?:ü|ue)rs? zuschauen.*|vielen dank\W*|copyright .*|swr \d{4}|amara\.org.*|das war'?s f(?:ü|ue)r heute\W*|bis zum n(?:ä|ae)chsten mal\W*|.*im auftrag des (?:zdf|ard|wdr|br).*|thank you\W*|\W*)$/i;
  /* Whisper erfindet bei Stille gern Saetze wie "Untertitel im Auftrag des ZDF" und wiederholt sich. Beides raus. */
  M.saubern = function (t) {
    var s = String(t || "").replace(/\s+/g, " ").trim(), out = [], n = 0, letzter = ""; if (!s || s.length < 60 && MUELL.test(s)) { return ""; }
    s.split(/([.!?]+ )/).reduce(function (l, x, i) { if (i % 2) { l[l.length - 1] += x; } else { l.push(x); } return l; }, []).forEach(function (x) {
      var k = x.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim(); if (!k) { return; } if (/untertitel(?:ung)? (?:im auftrag|der amara|von)|amara\.org/i.test(x)) { return; }
      n = k === letzter ? n + 1 : 0; letzter = k; if (n < 1 || k.length < 4 && n < 2) { out.push(x); }
    });
    return out.join("").replace(/((?:\S+ ){1,6}?)\1{3,}/g, "$1").trim();
  };
  /* Wo zwei Stuecke zusammenstossen, kann ein Wort doppelt sein */
  M.fuegen = function (l) {
    return l.filter(Boolean).reduce(function (a, b) { if (!a) { return b; } var x = a.split(" "), y = b.split(" "), n, w = function (z) { return z.join(" ").toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ""); }; for (n = Math.min(8, x.length, y.length); n > 1; n--) { if (w(x.slice(-n)) === w(y.slice(0, n))) { break; } } return a + " " + y.slice(n > 1 ? n : 0).join(" "); }, "");
  };
  M.absaetze = function (l) { var out = [], i; for (i = 0; i < l.length; i += 4) { var t = M.fuegen(l.slice(i, i + 4).map(function (x) { return x.text; })); if (t) { out.push("[" + M.zeit(l[i].ab) + "]\n" + t); } } return out.join("\n\n"); };
  M.zeit = function (s) { s = Math.round(s || 0); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + ("0" + s % 60).slice(-2); };
  /* Fachwoerter aus den eigenen Unterlagen: Damit versteht das Modell Namen und Begriffe besser */
  M.fachwoerter = function (fach, texte, max) {
    var z = {}, t = texte.join(" ").slice(0, 400000), m, r = /(^|[a-zäöüß,;:] )([A-ZÄÖÜ][a-zäöüß]{4,}(?:-[A-ZÄÖÜ]?[a-zäöüß]{3,})?)/g; while ((m = r.exec(t))) { z[m[2]] = (z[m[2]] || 0) + 1; r.lastIndex--; }
    var l = Object.keys(z).filter(function (w) { return z[w] > 1 && !/^(?:Seite|Kapitel|Beispiel|Folie|Menschen|Diese|Einen?|Haben|Werden|Damit)$/.test(w); }).sort(function (a, b) { return z[b] * Math.sqrt(b.length) - z[a] * Math.sqrt(a.length); }).slice(0, 45), s = "Vorlesung" + (fach ? " " + fach : "") + ". " + l.join(", "); return s.slice(0, max || 500).replace(/,[^,]*$/, function (x) { return s.length > (max || 500) ? "" : x; }) + ".";
  };
  /* Lange Aufnahme an leisen Stellen teilen */
  M.schneide = function (f, rate) {
    var out = [], a = 0, max = Math.floor(M.STUECK * rate), such = 12 * rate, f1 = Math.floor(rate / 10);
    while (a < f.length) { var b = Math.min(f.length, a + max); if (b < f.length) { var best = b, leise = 1e9, i, j, s; for (i = b - such; i < b; i += f1) { s = 0; for (j = i; j < i + f1; j += 4) { s += Math.abs(f[j]); } if (s < leise) { leise = s; best = i + (f1 >> 1); } } b = best; } out.push([a, b]); a = b; }
    return out;
  };
  M.still = function (f) { var s = 0, i, n = 0, b = 1600, best = 0; for (i = 0; i < f.length; i++) { s += f[i] * f[i]; if (++n === b) { best = Math.max(best, Math.sqrt(s / b)); s = n = 0; } } return best < 0.004; };

  /* ---------- Abtippen ---------- */
  var sperre = {};
  function warte(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  M.zugang = function (eigene) { return (eigene || []).filter(function (v) { return /^https:\/\/api\.groq\.com\//.test(v.basis) && v.schluessel; })[0] || null; };
  M.schicke = function (blob, name, worte, melde, weiter, zugang) {
    var versuch = 0;
    function lauf() {
      if (weiter && !weiter()) { return Promise.reject(new Error("angehalten")); }
      var jetzt = Date.now(), m = M.MODELLE.filter(function (x) { return !(sperre[x] > jetzt); })[0];
      if (!m) { if (melde) { melde("Kurz warten, der freie Dienst macht Pause …"); } return warte(3000).then(lauf); }
      sperre[m] = jetzt + 3500;
      var f = new FormData(); f.append("model", m); f.append("file", blob, name); f.append("language", "de"); f.append("response_format", "json"); if (worte) { f.append("prompt", worte); }
      return M.fetch(M.GROQ + "/audio/transcriptions", { method: "POST", body: f, headers: { Authorization: "Bearer " + zugang.schluessel } }).then(function (r) {
        if (r.status === 429) { sperre[m] = Date.now() + M.warteMs * (1 + Math.min(4, versuch)); if (++versuch > 14) { throw new Error("besetzt"); } return lauf(); }
        if (!r.ok) { throw new Error("Dienst meldet " + r.status); } return r.json().then(function (j) { return M.saubern(j.text); });
      }, function () { throw new Error("kein Netz"); });
    }
    return lauf();
  };
  M.fetch = function (u, o) { return fetch(u, o); };
  function ton(blob) { var AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new AC(1, 16000, 16000); return blob.arrayBuffer().then(function (b) { return new Promise(function (ok, nein) { var p = c.decodeAudioData(b, ok, nein); if (p && p.then) { p.then(ok, nein); } }); }).then(function (a) { if (a.sampleRate === 16000 && a.numberOfChannels === 1) { return a.getChannelData(0); } var o = new AC(1, Math.max(1, Math.ceil(a.duration * 16000)), 16000), q = o.createBufferSource(); q.buffer = a; q.connect(o.destination); q.start(); return new Promise(function (ok, nein) { o.oncomplete = function (e) { ok(e.renderedBuffer); }; var p = o.startRendering(); if (p && p.then) { p.then(ok, nein); } }).then(function (x) { return x.getChannelData(0); }); }); }
  M.ton = ton;
  /* ganz im Handy */
  var arb = null, nr = 0, offen = {};
  M.imHandy = function (f32, melde) {
    if (!arb) { arb = new Worker(((window.WM || {}).basis || "") + "teile/ohr-arbeiter.js", { type: "module" }); arb.onmessage = function (e) { var d = e.data, o = offen[d.nr]; if (!o) { return; } if (d.mb !== undefined) { o.melde("Lädt das Sprachmodell: " + d.mb + " von " + d.von + " MB (nur beim ersten Mal)"); return; } delete offen[d.nr]; if (d.f) { o.nein(new Error(d.f)); } else { o.ok(M.saubern(d.r)); } }; arb.onerror = function () { Object.keys(offen).forEach(function (k) { offen[k].nein(new Error("Das Handy schafft das Sprachmodell nicht.")); delete offen[k]; }); arb = null; }; }
    return new Promise(function (ok, nein) { var n = ++nr; offen[n] = { ok: ok, nein: nein, melde: melde || function () {} }; arb.postMessage({ nr: n, ton: f32 }, [f32.buffer]); });
  };
  M.aus = function () { if (arb) { arb.terminate(); arb = null; } };

  /* ---------- Lange Tondateien teilen, ohne sie zu entpacken (sonst reicht der Speicher im Handy nicht) ---------- */
  M.teileM4a = function (b, sek) {
    var d = new DataView(b), u = new Uint8Array(b); function typ(o) { return String.fromCharCode(u[o], u[o + 1], u[o + 2], u[o + 3]); }
    function kaesten(a, e) { var l = [], n; while (a + 8 <= e) { n = d.getUint32(a); var k = 8; if (n === 1) { n = d.getUint32(a + 8) * 4294967296 + d.getUint32(a + 12); k = 16; } else if (n === 0) { n = e - a; } if (n < k) { break; } l.push({ t: typ(a + 4), a: a + k, e: Math.min(e, a + n) }); a += n; } return l; }
    function in_(k, weg) { var i; for (i = 0; k && i < weg.length; i++) { k = kaesten(k.a, k.e).filter(function (x) { return x.t === weg[i]; })[0]; } return k; }
    if (b.byteLength < 100 || typ(4) !== "ftyp") { return null; } var alles = { a: 0, e: b.byteLength }, moov = in_(alles, ["moov"]); if (!moov) { return null; }
    var spur = kaesten(moov.a, moov.e).filter(function (x) { var h = x.t === "trak" && in_(x, ["mdia", "hdlr"]); return h && typ(h.a + 8) === "soun"; })[0]; if (!spur) { return null; }
    var st = in_(spur, ["mdia", "minf", "stbl"]), sd = in_(st, ["stsd"]), sz = in_(st, ["stsz"]), sc = in_(st, ["stsc"]), co = in_(st, ["stco"]), co8 = co ? null : in_(st, ["co64"]), i, j, p; if (!sd || !sz || !sc || !(co || co8) || typ(sd.a + 12) !== "mp4a") { return null; }
    for (i = sd.a; i < sd.e - 4 && typ(i) !== "esds"; i++) {} if (i >= sd.e - 4) { return null; } p = i + 8;
    function lang() { var n = 0, x; do { x = u[p++]; n = n * 128 + (x & 127); } while (x & 128); return n; }
    if (u[p++] !== 3) { return null; } lang(); p += 3; if (u[p++] !== 4) { return null; } lang(); if (u[p] !== 64) { return null; } p += 13; if (u[p++] !== 5) { return null; } lang();
    var obj = u[p] >> 3, fi = (u[p] & 7) << 1 | u[p + 1] >> 7, kan = u[p + 1] >> 3 & 15, raten = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350]; if (!raten[fi] || obj !== 2 && obj !== 5 && obj !== 29 || !kan) { return null; }
    var fest = d.getUint32(sz.a + 4), n = d.getUint32(sz.a + 8), nk = d.getUint32((co || co8).a + 4), nc = d.getUint32(sc.a + 4), je = Math.max(1, Math.round(sek * raten[fi] / 1024)), out = [], teile = [], s = 0, r = 0, anf = 0;
    function fertig() { if (teile.length) { out.push({ ab: anf * 1024 / raten[fi], d: (s - anf) * 1024 / raten[fi], teile: teile }); teile = []; anf = s; } }
    for (i = 0; i < nk && s < n; i++) { while (r + 1 < nc && d.getUint32(sc.a + 8 + (r + 1) * 12) <= i + 1) { r++; } var pro = d.getUint32(sc.a + 8 + r * 12 + 4), o = co ? d.getUint32(co.a + 8 + i * 4) : d.getUint32(co8.a + 8 + i * 8) * 4294967296 + d.getUint32(co8.a + 12 + i * 8);
      for (j = 0; j < pro && s < n; j++) { var g = fest || d.getUint32(sz.a + 12 + s * 4), L = g + 7; if (o + g > b.byteLength) { return null; } teile.push(new Uint8Array([255, 241, 64 | fi << 2 | kan >> 2, (kan & 3) << 6 | L >> 11, L >> 3 & 255, (L & 7) << 5 | 31, 252]), u.subarray(o, o + g)); o += g; s++; if (s - anf >= je) { fertig(); } } }
    fertig(); return out;
  };
  /* Tondatei -> Stuecke {ab, d, blob, name} */
  M.zerlege = function (f, melde) {
    return f.arrayBuffer().then(function (b) {
      var t = null; try { t = M.teileM4a(b, M.STUECK); } catch (e) { t = null; }
      if (t && t.length) { return t.map(function (x) { return { ab: x.ab, d: x.d, blob: new Blob(x.teile, { type: "audio/aac" }) }; }); }
      if (f.size > 30e6) { throw new Error("Diese Tondatei ist zu groß zum Umwandeln. Am besten geht eine Aufnahme aus der App „Sprachmemos“."); }
      if (melde) { melde("Wandelt den Ton um …"); }
      return ton(new Blob([b])).then(function (x) { return M.schneide(x, 16000).map(function (g) { var y = x.subarray(g[0], g[1]); return { ab: g[0] / 16000, d: (g[1] - g[0]) / 16000, still: M.still(y), blob: new Blob([FBKoennen.wav(y, 16000)], { type: "audio/wav" }) }; }); }, function () { throw new Error("Diese Tondatei kann das Handy nicht lesen."); });
    });
  };
  M.endung = function (t) { return /mp4/.test(t) ? "m4a" : /aac/.test(t) ? "aac" : /webm/.test(t) ? "webm" : /ogg/.test(t) ? "ogg" : "wav"; };

  /* ---------- Ablage: jedes Stueck sofort sichern, damit bei Absturz nichts weg ist ---------- */
  var DB = null;
  function db() { return DB || (DB = new Promise(function (ok, nein) { var r = indexedDB.open("tmtest-ton" + ((window.WM || {}).variante ? "-" + window.WM.variante : ""), 1); r.onupgradeneeded = function () { r.result.createObjectStore("k"); r.result.createObjectStore("s"); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nein(r.error); }; })); }
  function tu(wo, art, fn) { return db().then(function (d) { return new Promise(function (ok, nein) { var t = d.transaction(wo, art), r = fn(t.objectStore(wo)); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { nein(t.error || new Error("Speicher voll")); }; }); }); }
  M.kopf = function (k) { return tu("k", "readwrite", function (s) { return s.put(k, k.id); }); };
  /* Alle Aufnahmen und Abschriften-Stuecke loeschen (fuer „Alles löschen“) */
  M.leeren = function () { return tu("s", "readwrite", function (s) { return s.clear(); }).then(function () { return tu("k", "readwrite", function (s) { return s.clear(); }); }); };
  M.alle = function () { return tu("k", "readonly", function (s) { return s.getAll(); }).then(function (l) { return (l || []).sort(function (a, b) { return b.id - a.id; }); }); };
  /* als Bytes ablegen: aeltere iPhones verlieren Blobs in der Datenbank */
  M.lege = function (id, i, blob) { return blob.arrayBuffer().then(function (b) { return tu("s", "readwrite", function (s) { return s.put({ b: b, typ: blob.type }, id + "/" + i); }); }); };
  M.hole = function (id, i) { return tu("s", "readonly", function (s) { return s.get(id + "/" + i); }).then(function (x) { return x ? new Blob([x.b], { type: x.typ }) : null; }); };
  M.tonWeg = function (id, i) { return tu("s", "readwrite", function (s) { return s["delete"](id + "/" + i); }); };
  M.weg = function (k) { return tu("s", "readwrite", function (s) { k.st.forEach(function (x, i) { s["delete"](k.id + "/" + i); }); }).then(function () { return tu("k", "readwrite", function (s) { return s["delete"](k.id); }); }); };

  /* ---------- Aufnehmen ---------- */
  M.kann = function () { return !!(typeof MediaRecorder !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); };
  M.typ = function () { var i, l = ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg;codecs=opus"]; for (i = 0; i < l.length; i++) { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(l[i])) { return l[i]; } } return ""; };
  /* o.stueck(blob, ab, dauer, warLaut) nach jedem Stueck, o.pegel(0..1, sekunden), o.ende(grund) */
  M.aufnahme = function (o) {
    var A = { an: true, sek: 0 }, strom, rec, ac, an, uhr, wach = null, start, abSek = 0, laut = 0, still = 0, spitze = 0, daten;
    function wachHalten() { if (navigator.wakeLock && document.visibilityState === "visible") { navigator.wakeLock.request("screen").then(function (w) { wach = w; if (!A.an) { w.release(); } }, function () {}); } }
    function neu() { var t = M.typ(), teile = [], ab = A.sek, r = new MediaRecorder(strom, t ? { mimeType: t, audioBitsPerSecond: 32000 } : {}); laut = 0; start = Date.now(); abSek = ab; r.ondataavailable = function (e) { if (e.data && e.data.size) { teile.push(e.data); } }; r.onstop = function () { var b = new Blob(teile, { type: (r.mimeType || t || "audio/mp4").split(";")[0] }), d = r.dauer || 1; if (b.size) { o.stueck(b, ab, d, r.laut > 0.012); } if (!A.an && o.ende) { o.ende(A.grund || ""); } }; r.start(); rec = r; }
    function schnitt() { if (!rec || rec.state === "inactive") { return; } var r = rec; r.dauer = (Date.now() - start) / 1000; r.laut = spitze; spitze = 0; A.sek = abSek + r.dauer; if (A.an) { r.stop(); neu(); } else { r.stop(); } }
    A.stopp = function (grund) { if (!A.an) { return; } A.an = false; A.grund = grund || ""; clearInterval(uhr); schnitt(); strom.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (ac && ac.close) { ac.close(); } if (wach) { wach.release(); } document.removeEventListener("visibilitychange", sicht); };
    function sicht() { if (document.visibilityState === "visible") { wachHalten(); if (ac && ac.resume) { ac.resume(); } } else { schnitt(); } }
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }).then(function (s) {
      strom = s; s.getTracks()[0].onended = function () { A.stopp("Das Handy hat das Mikrofon beendet, zum Beispiel wegen eines Anrufs. Was bis dahin lief, ist gesichert."); };
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(s).connect(an); if (ac.resume) { ac.resume(); } daten = new Uint8Array(an.fftSize); } catch (e) { an = null; }
      neu(); wachHalten(); document.addEventListener("visibilitychange", sicht);
      uhr = setInterval(function () { var d = (Date.now() - start) / 1000, l = 0, i; if (an) { an.getByteTimeDomainData(daten); for (i = 0; i < daten.length; i++) { l += Math.pow((daten[i] - 128) / 128, 2); } l = Math.sqrt(l / daten.length); } else { l = 0.05; } spitze = Math.max(spitze, l); still = l < 0.015 ? still + 1 : 0; o.pegel(Math.min(1, l * 6), abSek + d); if (d > 44 && still >= 2 || d > M.STUECK) { schnitt(); } }, 200);
      return A;
    });
  };
  /* Abschrift in Ordnung bringen lassen, ohne etwas dazuzudichten */
  M.ordneAuftrag = function (text, worte) { return "Das ist die automatische Abschrift einer Vorlesung. Bring sie in Ordnung:\n- Kurze Überschriften (mit ## am Anfang) für jedes neue Thema.\n- Vollständige Sätze, Füllwörter und Wiederholungen weg.\n- Falsch gehörte Fachwörter verbessern, wenn der Sinn klar ist. Unklares so lassen und mit (?) markieren.\n- Nichts weglassen, was Inhalt ist. Nichts dazuerfinden: keine Zahlen, Namen oder Beispiele, die nicht dastehen.\n" + (worte ? "Fachwörter aus dem Skript: " + worte + "\n" : "") + "Antworte nur mit dem Text.\n\nABSCHRIFT:\n" + text; };
  return M;
})();
if (typeof module !== "undefined") { module.exports = HWM; }
