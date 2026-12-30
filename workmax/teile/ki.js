
/* TARAMAX – KI-Schicht: ein austauschbares "Gehirn".
   TARAMAX bringt Regeln, Arbeitsweise und Pruefungen mit; rechnen kann jede KI, die erreichbar ist:
     claude    – Claude, wenn die Seite als Claude-Artefakt geoeffnet ist
     chrome    – die in Chrome eingebaute KI (rechnet auf dem Geraet, auch offline)
     lokal     – Ollama oder LM Studio auf demselben Computer (offline)
     webllm    – ein offenes Modell direkt im Browser (einmal laden, dann offline) – experimentell
     frei      – freie Dienste im Internet ohne Konto (nur nach ausdruecklicher Zustimmung)
     eigen     – jede selbst eingetragene Verbindung (OpenAI-kompatibel oder Anthropic)
   Vor dem ersten Klick sendet diese Schicht nichts ins Netz. Einfaches JavaScript. */
var HWK = (function () {
  "use strict";
  var KEY = "homework.ki.v1";
  var WEBLLM_URL = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
  var U = { fetch: null, speicher: null, global: (typeof window !== "undefined" ? window : {}), jetzt: function () { return Date.now(); },
    importiere: null, artefakt: false };
  var E = { persV2: true, persV3: true, frei: false, nurGeraet: false, persoenlich: false, schalter: {}, pin: "", eigene: [], webllm: "", webllmGroesse: "", frisch: {}, neues: [], gesehen: 0 };
  var claudeSample = null, lokal = [], status = {}, hinweisLokal = "";
  var web = { engine: null, modell: "", laedt: null, lib: null, fortschritt: 0, text: "" };

  /* Freie Dienste ohne Konto. Stand der Angaben: 10.12.2026 (Modell-Listen von OVHcloud und Kilo an diesem Tag abgerufen).
     Solche Angebote aendern sich staendig. Deshalb fragt TARAMAX die Modell-Liste eines Dienstes von selbst neu ab (auffrischen),
     nimmt die staerksten Text-Modelle und weicht aus, wenn eines ausfaellt. "start" ist nur der Anfangsbestand. */
  var DIENSTE = [
    { id: "ovh", name: "OVHcloud", basis: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1", privat: "eu", an: false, liste: true, max: 4,   /* 23.12.2026 gemessen: ohne Konto nur noch 1 Anfrage im Jahr */
      start: ["gpt-oss-120b", "Meta-Llama-3_3-70B-Instruct", "Mistral-Small-3.2-24B-Instruct-2506", "Qwen3.8-27B"] },
    { id: "pollinations", name: "Pollinations", basis: "https://text.pollinations.ai/openai", privat: "extern", an: false, liste: false, start: ["openai-fast"] },   /* 23.12.2026 gemessen: verlangt im Browser eine Menschen-Pruefung */
    { id: "kilo", name: "Kilo Gateway", basis: "https://ai-gateway.kilo.ai/api/v1", privat: "protokoll", an: true, liste: true, max: 3, nur: /free/i, start: ["kilo-auto/free"] },
    { id: "horde", name: "AI Horde", basis: "https://oai.aihorde.net/v1", schluessel: "0000000000", privat: "oeffentlich", an: true, liste: true, max: 1, start: [""] }
  ];
  var KEIN_TEXTMODELL = /embed|whisper|tts|guard|diffusion|bge|rerank|summar|translat|-vl\b|vision|omni|ocr|audio|image|speech|coder/i;
  var FRISCH_NACH = 6 * 3600000;        // bei jeder Nutzung, hoechstens alle sechs Stunden
  var STAND = "2026-12-23";             // Tag, an dem Dienste-Liste, Regeln und Hinweise dieser Fassung zuletzt von Hand geprueft wurden
  var KONTO_PAUSE = 86400000;           // verlangt ein freier Dienst ploetzlich ein Konto, wird er einen Tag ausgelassen und dann neu versucht
  var PRIVAT = {
    geraet: { rang: 5, text: "rechnet auf diesem Gerät – nichts verlässt es" },
    claude: { rang: 4, text: "läuft über dein Claude-Konto" },
    eu: { rang: 3, text: "Dienst in der EU; laut Anbieter keine Speicherung; ohne Konto nur sehr wenige Anfragen" },
    eigen: { rang: 3, text: "dein eigener Zugang – es gelten die Bedingungen des Anbieters" },
    extern: { rang: 2, text: "fremder Dienst im Internet; ohne Konto etwa eine Anfrage alle 15 Sekunden" },
    protokoll: { rang: 1, text: "leitet an Anbieter weiter, die Eingaben protokollieren und zum Training nutzen können" },
    oeffentlich: { rang: 0, text: "Rechner von Freiwilligen – behandle alles, was du sendest, als öffentlich; oft langsam" }
  };
  var VORLAGEN = [
    { id: "openrouter", name: "OpenRouter (viele Modelle, auch kostenlose)", art: "openai", basis: "https://openrouter.ai/api/v1", modell: "" },
    { id: "groq", name: "Groq (kostenloser Zugang mit Konto)", art: "openai", basis: "https://api.groq.com/openai/v1", modell: "" },
    { id: "gemini", name: "Google Gemini (kostenlos in Europa laut Bedingungen unklar)", art: "openai", basis: "https://generativelanguage.googleapis.com/v1beta/openai", modell: "" },
    { id: "mistral", name: "Mistral (EU, kostenloser Zugang mit Konto)", art: "openai", basis: "https://api.mistral.ai/v1", modell: "" },
    { id: "openai", name: "OpenAI", art: "openai", basis: "https://api.openai.com/v1", modell: "" },
    { id: "anthropic", name: "Anthropic (Claude über eigenen Schlüssel)", art: "anthropic", basis: "https://api.anthropic.com/v1", modell: "" },
    { id: "ollama", name: "Ollama auf diesem Computer", art: "openai", basis: "http://localhost:11434/v1", modell: "", lokal: true },
    { id: "lmstudio", name: "LM Studio auf diesem Computer", art: "openai", basis: "http://localhost:1234/v1", modell: "", lokal: true },
    { id: "andere", name: "Anderer Dienst (OpenAI-kompatibel)", art: "openai", basis: "", modell: "" }
  ];

  function kiFehler(code, text) { var e = new Error(text); e.code = code; return e; }

  // ------------------------------------------------------------------ Einstellungen
  function speicher() {
    if (U.speicher) { return U.speicher; }
    return { lies: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
      schreib: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} } };
  }
  function laden() {
    try { var r = JSON.parse(speicher().lies() || "null"); if (r) { for (var k in E) { if (r[k] !== undefined) { E[k] = r[k]; } } if (r.persV2 === undefined) { E.persV2 = true; } if (r.persV3 === undefined) { E.persoenlich = false; E.persV3 = true; }      /* 9.0: erst einmal aus – wer persoenlichere Antworten will, schaltet es selbst ein */ } } catch (e) {}
    return E;
  }
  function sichern() { speicher().schreib(JSON.stringify(E)); }
  function setze(name, wert) { E[name] = wert; sichern(); }
  function schalte(id, an) { E.schalter[id] = !!an; sichern(); }
  function bevorzuge(id) { E.pin = E.pin === id ? "" : id; sichern(); }
  function eigeneSpeichern(v) {
    var i, neu = { id: v.id || "eigen-" + U.jetzt(), name: v.name || v.modell || "Eigene Verbindung", art: v.art || "openai",
      basis: String(v.basis || "").replace(/\/+$/, ""), modell: v.modell || "", schluessel: v.schluessel || "", lokal: !!v.lokal };
    for (i = 0; i < E.eigene.length; i++) { if (E.eigene[i].id === neu.id) { E.eigene[i] = neu; sichern(); return neu; } }
    E.eigene.push(neu); sichern(); return neu;
  }
  function eigeneLoeschen(id) { E.eigene = E.eigene.filter(function (v) { return v.id !== id; }); if (E.pin === id) { E.pin = ""; } sichern(); }

  // ------------------------------------------------------------------ Staerke schaetzen (nur eine Schaetzung aus dem Modellnamen)
  function staerke(name) {
    var n = String(name || "").toLowerCase(), m, max = 0;
    if (/claude|fable|mythos|opus/.test(n)) { return /haiku/.test(n) ? 4 : 5; }
    if (/gpt-[5-9]|gpt-4|\bo[3-9]\b|gemini.*(pro|ultra)/.test(n)) { return /mini|nano/.test(n) ? 3.8 : 4.6; }
    if (/nemotron.*ultra|glm-[5-9]/.test(n)) { return 4.2; }          // 30.12.2026 in der Liste nachgesehen: große Modelle, deren Größe nicht (richtig) im Namen steht
    if (/intellect-[4-9]/.test(n)) { return 3.9; }
    if (/gemini|deepseek|grok|command-r/.test(n)) { return 3.8; }
    var re = /(\d+(?:[.,]\d+)?)\s*b\b/g;
    while ((m = re.exec(n))) { var w = parseFloat(m[1].replace(",", ".")); if (w > max && w < 2000) { max = w; } }
    if (max >= 100) { return 4; }
    if (max >= 60) { return 3.7; }
    if (max >= 20) { return 3.2; }
    if (max >= 12) { return 2.8; }
    if (max >= 7) { return 2.5; }
    if (max >= 3) { return 2; }
    if (max >= 1) { return 1.5; }
    if (max > 0) { return 1; }
    if (/kilo-auto|free-router/.test(n)) { return 3; }
    if (/openai-fast|nano/.test(n)) { return 2.6; }
    if (/large|max|plus/.test(n)) { return 3.6; }
    if (/small|mini|flash|lite|fast/.test(n)) { return 3; }
    return 2.5;
  }

  // ------------------------------------------------------------------ Liste aller Verbindungen
  function zustand(id) { return status[id] || {}; }
  function kontoPause(v) { var fr = v.dienst ? E.frisch[v.dienst] : null; return !!(fr && fr.frei === "nein" && U.jetzt() - (fr.freiZeit || 0) < KONTO_PAUSE); }
  function alle() {
    var out = [], i, v, G = U.global;
    function dazu(o) {
      var s = zustand(o.id), schalterId = o.dienst || o.id;
      o.staerke = o.staerke || staerke(o.modell || o.name);
      o.an = E.schalter[schalterId] !== undefined ? E.schalter[schalterId] : (o.an !== false);
      if (o.gruppe === "frei" && !E.frei) { o.an = false; }
      o.privatText = PRIVAT[o.privat].text;
      o.status = s;
      o.gesperrt = !!(s.gesperrtBis && s.gesperrtBis > U.jetzt());
      o.bereit = s.ok === true ? "ja" : (s.ok === false && U.jetzt() - (s.zeit || 0) < 600000 ? "nein" : "unbekannt");
      o.kontoNoetig = kontoPause(o);
      o.nutzbar = o.an && !o.gesperrt && !o.kontoNoetig && o.bereit !== "nein" && (!E.nurGeraet || o.privat === "geraet") && (o.art !== "webllm" || !!E.webllm || !!web.engine) &&
        (o.art !== "chrome" || s.ok === true);        // die Chrome-KI gibt es in vielen Browsern nur dem Namen nach: erst nach bestandener Pruefung benutzen
      o.kontext = o.art === "webllm" ? 5500 : (o.art === "chrome" ? 9000 : 24000);
      /* Name und Gedankenarchiv: immer nur auf dem Geraet und im eigenen Claude-Konto. Bei eigenen Zugaengen nur, wenn die Person es einschaltet.
         Freie Dienste ohne Konto bekommen sie nie (sie duerfen Eingaben protokollieren). */
      o.persoenlich = o.privat === "geraet" || o.privat === "claude" || (!!E.persoenlich && o.gruppe !== "frei");
      out.push(o);
    }
    if (claudeSample) { dazu({ id: "claude", name: "Claude (dein Konto)", art: "claude", gruppe: "claude", privat: "claude", modell: "claude", staerke: 5 }); }
    if (G.LanguageModel) { dazu({ id: "chrome", name: "Chrome-KI (Gemini Nano)", art: "chrome", gruppe: "geraet", privat: "geraet", modell: "gemini-nano", staerke: 2.2 }); }
    for (i = 0; i < lokal.length; i++) { v = lokal[i]; dazu({ id: v.id, name: v.name, art: "openai", gruppe: "geraet", privat: "geraet", basis: v.basis, modell: v.modell, modelle: v.modelle, erkannt: true }); }
    if (!U.artefakt && G.navigator && G.navigator.gpu) {
      dazu({ id: "webllm", name: "Offline-KI im Browser" + (E.webllm ? " · " + E.webllm.replace(/-MLC$/, "") : ""), art: "webllm", gruppe: "geraet", privat: "geraet",
        modell: E.webllm || "", staerke: E.webllm ? Math.min(2.6, staerke(E.webllm)) : 1.5 });
    }
    if (!U.artefakt) {
      DIENSTE.forEach(function (d) {
        var f = E.frisch[d.id], liste = f && f.modelle && f.modelle.length ? f.modelle : d.start;
        liste.forEach(function (m) {
          dazu({ id: d.id + ":" + m, dienst: d.id, name: d.name + (m ? " · " + m : ""), art: "openai", gruppe: "frei", privat: d.privat, basis: d.basis, modell: m, schluessel: d.schluessel || "", an: d.an });
        });
      });
      for (i = 0; i < E.eigene.length; i++) {
        v = E.eigene[i];
        dazu({ id: v.id, name: v.name, art: v.art, gruppe: "eigen", privat: v.lokal ? "geraet" : "eigen", basis: v.basis, modell: v.modell, schluessel: v.schluessel });
      }
    }
    return out;
  }
  function finde(id) { var l = alle(); for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } } return null; }
  /* Reihenfolge: bevorzugte zuerst, dann nach geschaetzter Staerke, erreichbar gepruefte vor ungeprueften, Datenschutz, Tempo.
     Eine Verbindung, die gerade versagt hat, setzt zehn Minuten aus und wird danach wieder versucht. */
  function kandidaten(opts) {
    opts = opts || {};
    var l = alle().filter(function (v) { return v.nutzbar && (!opts.meiden || opts.meiden.indexOf(v.id) === -1); });
    l.sort(function (a, b) {
      if ((a.id === E.pin) !== (b.id === E.pin)) { return a.id === E.pin ? -1 : 1; }
      if (a.staerke !== b.staerke) { return b.staerke - a.staerke; }
      if ((a.bereit === "ja") !== (b.bereit === "ja")) { return a.bereit === "ja" ? -1 : 1; }
      if (PRIVAT[a.privat].rang !== PRIVAT[b.privat].rang) { return PRIVAT[b.privat].rang - PRIVAT[a.privat].rang; }
      return (a.status.ms || 9e9) - (b.status.ms || 9e9);
    });
    return nachTempo(l);
  }
  function beste() { var k = kandidaten(); return k.length ? k[0] : null; }
  /* Tempo (23.12.2026 abends gemessen): Die kostenlosen Modelle wechseln oft. Manche schreiben nach einer Sekunde, manche denken zwei Minuten, bevor das erste Wort kommt.
     Darum merkt sich TARAMAX je Modell, wie lange das erste Wort gebraucht hat, und fragt die schnellen zuerst. Gilt einen Tag, nur unter den kostenlosen Modellen;
     eigene Zugänge und Angeheftetes bleiben, wo sie sind. */
  var WETT = 8000;
  function tempoMerken(v, ms, mind) { if (!v || !v.id) { return; } E.tempo = E.tempo || {}; E.tempo[v.id] = { ms: Math.round(ms), mind: !!mind, zeit: U.jetzt() }; try { sichern(); } catch (e) {} }
  function tempoKlasse(v) { var t = E.tempo && E.tempo[v.id]; if (!t || U.jetzt() - t.zeit > 86400000) { return 1; } return !t.mind && t.ms < (U.wette || WETT) ? 0 : 2; }
  function nachTempo(l) {
    var frei = [], platz = [];
    l.forEach(function (v, i) { if (v.gruppe === "frei" && v.id !== E.pin) { frei.push({ v: v, i: frei.length, k: tempoKlasse(v) }); platz.push(i); } });
    if (frei.length < 2) { return l; }
    function rang(x) { var t = E.tempo[x.v.id]; return (t.mind ? 1e9 : 0) + t.ms; }          // unter den Langsamen: wer schon einmal geliefert hat, vor denen, die nur gedacht haben
    frei.sort(function (a, b) { if (a.k !== b.k) { return a.k - b.k; } if (a.k === 2 && rang(a) !== rang(b)) { return rang(a) - rang(b); } return a.i - b.i; });
    var out = l.slice(); platz.forEach(function (p, n) { out[p] = frei[n].v; }); return out;
  }
  /* Wie lange bekommt ein Modell Vorsprung, bevor das nächste dazukommt? Bewährt schnell: acht Sekunden. Unbekannt: gut zwei. Hat zuletzt nur gedacht: eine.
     Bewährt, aber gemächlich: anderthalbmal seine übliche Zeit. */
  function vorsprung(v) { var w = U.wette || WETT, t = E.tempo && E.tempo[v.id]; if (!t || U.jetzt() - t.zeit > 86400000) { return w * 0.3; } return t.mind ? w * 0.125 : Math.max(w, t.ms * 1.5); }
  function reihe(opts) {
    if (opts.verbindung) { return [finde(opts.verbindung)].filter(function (v) { return v; }); }
    var l = kandidaten(opts); if (opts.ordnen) { l = opts.ordnen(l); } return nachTempo(l);
  }

  // ------------------------------------------------------------------ Takt
  /* Freie Dienste ohne Konto lassen nur wenige Anfragen kurz hintereinander zu (Kilo, 23.12.2026 gemessen: zwei gehen sofort, danach etwa eine alle 20 Sekunden;
     wer schneller fragt, bekommt eine Absage, die wie "kein Netz" aussieht). Darum wartet TARAMAX selbst, statt zu scheitern. */
  var TAKT = { kilo: { voll: 4, je: 20000 }, horde: { voll: 1, je: 10000 } }, taktStand = {};          // Kilo: 200 Fragen je Stunde und Anschluss; 4 sofort + 180 je Stunde bleibt darunter
  function taktWarte(v) {
    var r = v.dienst && TAKT[v.dienst]; if (!r) { return 0; }
    var s = taktStand[v.dienst] || (taktStand[v.dienst] = { n: r.voll, t: U.jetzt() }), j = U.jetzt();
    s.n = Math.min(r.voll, s.n + (j - s.t) / r.je); s.t = j;
    if (s.n >= 1) { s.n -= 1; return 0; }
    var ms = Math.ceil((1 - s.n) * r.je); s.n -= 1; return ms;
  }
  /* Wie viele Fragen gehen gerade sofort? Nebensaechliches (Zusammenfassungen unter Quellen) wartet, bis voller Vorrat da ist, damit das Wichtige nie warten muss. */
  var laufend = 0;
  function vorrat() { if (laufend) { return 0; } var v = beste(), r = v && v.dienst && TAKT[v.dienst], s = r && taktStand[v.dienst]; if (!v) { return 0; } return !r ? 9 : !s ? r.voll : Math.min(r.voll, s.n + (U.jetzt() - s.t) / r.je); }
  function voll() { var v = beste(), r = v && v.dienst && TAKT[v.dienst]; return !!v && vorrat() >= (r ? r.voll - 0.05 : 1); }
  function schlaf(ms, signal) {
    return new Promise(function (ok, nein) {
      if (!ms) { ok(); return; }
      var z = (U.timer || setTimeout)(ok, ms);
      if (signal) { signal.addEventListener("abort", function () { clearTimeout(z); nein(kiFehler("abbruch", "Abgebrochen.")); }); }
    });
  }
  function online() { var nv = U.global.navigator; return !nv || nv.onLine !== false; }

  // ------------------------------------------------------------------ Netz
  function netz(url, init, timeout) {
    var f = U.fetch || (typeof fetch !== "undefined" ? fetch : null);
    if (!f) { return Promise.reject(kiFehler("kein_netz", "Dieser Browser kann keine Internetabfragen senden.")); }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null, abgelaufen = false;
    var timer = setTimeout(function () { abgelaufen = true; if (ctrl) { ctrl.abort(); } }, timeout || 90000);
    if (ctrl) {
      if (init.signal) { init.signal.addEventListener("abort", function () { ctrl.abort(); }); }
      init.signal = ctrl.signal;
    }
    return f(url, init).then(function (r) { clearTimeout(timer); return r; }, function () {
      clearTimeout(timer);
      throw kiFehler(abgelaufen ? "zeit" : "netz", abgelaufen ? "Der Dienst hat zu lange nicht geantwortet." : "nicht erreichbar (offline, Dienst abgeschaltet oder er lässt Anfragen aus dem Browser nicht zu)");
    });
  }
  function ohneDenken(t) {
    t = String(t || "").replace(/<think>[\s\S]*?<\/think>/g, "");
    var i = t.indexOf("<think>"); if (i !== -1) { t = t.slice(0, i); }
    return t.replace(/^\s+/, "");
  }
  function httpFehler(r) {
    return r.text().then(function (t) { return t; }, function () { return ""; }).then(function (t) {
      var kurz = ""; try { var j = JSON.parse(t); kurz = (j.error && (j.error.message || j.error)) || j.message || j.detail || ""; } catch (e) { kurz = t; }
      kurz = String(kurz || "").replace(/\s+/g, " ").slice(0, 160);
      if (r.status === 401 || r.status === 403) { throw kiFehler("schluessel", "Der Dienst verlangt einen gültigen Schlüssel oder lässt diesen Zugriff nicht zu" + (kurz ? " (" + kurz + ")" : "")); }
      if (r.status === 429) { var e = kiFehler("limit", "Limit erreicht – der Dienst bremst gerade"); e.warte = parseInt(r.headers && r.headers.get && r.headers.get("retry-after"), 10) || 35; throw e; }
      if (r.status === 404) { throw kiFehler("modell", "Adresse oder Modell nicht gefunden" + (kurz ? " (" + kurz + ")" : "")); }
      throw kiFehler("dienst", "Der Dienst meldet Fehler " + r.status + (kurz ? " (" + kurz + ")" : ""));
    });
  }
  /* Liest eine Antwort als Server-Sent Events (Strom) oder als fertiges JSON. extrahiere(json) -> Textstueck. */
  /* Sagt der Dienst selbst, dass er an seiner Längen-Grenze aufgehört hat? (OpenAI-Form: finish_reason "length", Anthropic: stop_reason "max_tokens") */
  function endeMerken(o, j) {
    var c = j && j.choices && j.choices[0], g = (c && c.finish_reason) || (j && j.delta && j.delta.stop_reason) || (j && j.stop_reason) || "";
    if (g) { o.ende = g === "max_tokens" || g === "length" ? "length" : String(g); }
  }
  /* Antworten, die mitten im Satz aufhören (26.12.2026, aus der Prüfung mit zwölf Testpersonen: „or do you want to keep“).
     abgerissen: "sicher", wenn der Dienst es selbst sagt; "wohl", wenn die letzte Zeile wie ein angefangener Satz aussieht; sonst "".
     Listenpunkte, Überschriften, Tabellen, Links und Zeilen mit Satzzeichen am Ende gelten als fertig. */
  var HALBWORT = /^(und|oder|aber|denn|weil|dass|wenn|ob|als|wie|der|die|das|den|dem|des|ein|eine|einen|einem|einer|mit|für|von|vom|zu|zum|zur|im|in|an|am|auf|aus|bei|bzw|sowie|the|a|an|and|or|but|to|of|for|with|that|keep|is|are)$/i;
  function abgerissen(text, ende) {
    if (ende === "length") { return "sicher"; }
    var t = String(text || "").replace(/\s+$/, ""); if (t.length < 40) { return ""; }
    var z = t.split("\n"), l = z[z.length - 1].replace(/^\s+/, ""), stueck = l.split(/[.!?…:]["“”»)\]]*\s+/).pop(), w = stueck.split(/\s+/), letztes = w[w.length - 1] || "";          // stueck: der letzte angefangene Satz der letzten Zeile
    if (/^(AKTION:|[-*•–]\s|\d+[.)]\s|#|\||>)/.test(l) || (t.match(/```/g) || []).length % 2 === 1) { return ""; }
    if (/^(https?:\/\/|www\.)/i.test(letztes) || letztes.indexOf("@") > 0) { return ""; }
    if (/[,;(\-–]$/.test(l)) { return "wohl"; }
    if (!/[A-Za-zÄÖÜäöüß0-9]$/.test(l)) { return ""; }
    if (HALBWORT.test(letztes)) { return "wohl"; }
    return w.length >= 6 ? "wohl" : "";
  }
  /* Schneidet auf den letzten ganzen Satz zurück. Bleibt dabei zu wenig übrig, bleibt der Text, wie er ist. */
  function bisSatz(text) {
    var t = String(text || "").replace(/\s+$/, ""), re = /[.!?…]["“”»)\]]*(?=\s|$)|\n/g, m, bis = -1;
    while ((m = re.exec(t))) { if (m.index + m[0].length < t.length) { bis = m.index + (m[0] === "\n" ? 0 : m[0].length); } }
    if (bis < 20 || bis < t.length * 0.4) { return t; }
    var k = t.slice(0, bis).replace(/\s+$/, ""), zl = k.split("\n"), le = zl[zl.length - 1];
    if (zl.length > 1 && /:$/.test(le) && le.length < 60) { zl.pop(); k = zl.join("\n").replace(/\s+$/, ""); }       // eine Ankündigung ohne das Angekündigte („Kleine Rückfrage:“) fällt mit weg
    return k || t;
  }
  var WEITER = "Deine letzte Antwort hat mitten im Satz aufgehört. Schreib nur den fehlenden Rest, genau ab dieser Stelle, in derselben Sprache. Wiederhole nichts, keine Einleitung. Fass dich kurz und hör mit einem ganzen Satz auf. War die Antwort schon vollständig, antworte nur mit dem Wort FERTIG.";
  /* Hängt die Fortsetzung an: ohne Doppeltes an der Naht, mit Leerzeichen, wo eines fehlt. */
  function fuege(a, b) {
    a = String(a || "").replace(/\s+$/, ""); var roh = String(b || ""), r = roh.replace(/^\s+/, "").replace(/\s+$/, "");
    if (!r || /^FERTIG\b/i.test(r) || /^["„“]?FERTIG["“”]?[.!]?$/i.test(r)) { return a; }
    for (var k = Math.min(300, r.length, a.length); k >= 12; k--) { if (a.slice(-k) === r.slice(0, k)) { r = r.slice(k); break; } }
    if (!r.replace(/\s+/g, "")) { return a; }
    return a + (/^[.,;:!?…)\]]/.test(r) ? "" : " ") + r.replace(/^\s+/, "");
  }

  function liesStrom(r, o, extrahiere, ganz) {
    var text = "";
    function fertig() {
      var t = ohneDenken(text).replace(/\s+$/, "");
      if (!t) { throw kiFehler("leer", "Die KI hat nichts geantwortet."); }
      return t;
    }
    function zeile(z) {
      z = z.replace(/^\s+|\s+$/g, "");
      if (z.indexOf("data:") !== 0) { return; }
      var d = z.slice(5).replace(/^\s+/, "");
      if (!d || d === "[DONE]") { return; }
      var j; try { j = JSON.parse(d); } catch (e) { return; }
      if (j.error) { throw kiFehler("dienst", String(j.error.message || j.error).slice(0, 160)); }
      endeMerken(o, j);
      var stueck = extrahiere(j);
      if (stueck) { text += stueck; if (o.onText) { o.onText(ohneDenken(text)); } }
    }
    var typ = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
    if (typ.indexOf("event-stream") !== -1 && r.body && r.body.getReader && typeof TextDecoder !== "undefined") {
      var leser = r.body.getReader(), dek = new TextDecoder(), rest = "";
      var pumpe = function () {
        return leser.read().then(function (x) {
          if (x.done) { if (rest) { zeile(rest); } return fertig(); }
          rest += dek.decode(x.value, { stream: true });
          var teile = rest.split("\n"); rest = teile.pop();
          for (var i = 0; i < teile.length; i++) { zeile(teile[i]); }
          return pumpe();
        });
      };
      return pumpe();
    }
    return r.text().then(function (t) {
      if (/^\s*data:/.test(t)) { var teile = t.split("\n"); for (var i = 0; i < teile.length; i++) { zeile(teile[i]); } return fertig(); }
      var j; try { j = JSON.parse(t); } catch (e) { throw kiFehler("dienst", "Der Dienst hat etwas Unlesbares geantwortet."); }
      if (j.error) { throw kiFehler("dienst", String(j.error.message || j.error).slice(0, 160)); }
      endeMerken(o, j); text = ganz(j) || "";
      if (o.onText && text) { o.onText(ohneDenken(text)); }
      return fertig();
    });
  }

  // ------------------------------------------------------------------ Anbieter: OpenAI-kompatibel (auch Ollama, LM Studio, freie Dienste)
  function modellSichern(v) {
    if (v.modell) { return Promise.resolve(v.modell); }
    return modelle(v).then(function (l) { if (!l.length) { throw kiFehler("modell", "Der Dienst bietet gerade kein Modell an."); } v.modell = l[0]; return l[0]; });
  }
  var schlicht = {}, taktGut = {};      // taktGut: dieser freie Dienst hat in dieser Sitzung schon geantwortet
      // Dienste, die Anfragen aus dem Browser nur in der schlichten Form annehmen
  function kopf(v) {
    var h = { "Content-Type": schlicht[v.basis] ? "text/plain;charset=UTF-8" : "application/json" };
    if (v.schluessel) { h.Authorization = "Bearer " + v.schluessel; }
    return h;
  }
  function openaiChat(v, nachrichten, o) {
    return modellSichern(v).then(function (modell) {
      var url = v.basis.replace(/\/+$/, "") + "/chat/completions";
      function anfrage(voll) {
        var body = { model: modell, messages: nachrichten };
        if (voll) { body.stream = true; body.temperature = 0.3; }
        return netz(url, { method: "POST", headers: kopf(v), body: JSON.stringify(body), signal: o.signal }, o.timeout);
      }
      return anfrage(true).then(null, function (e) {
        // Manche Dienste ohne Konto beantworten die Vorab-Rueckfrage des Browsers nicht. Dann einmal in der schlichten Form versuchen,
        // die ohne Rueckfrage auskommt; klappt das, merkt sich TARAMAX es fuer diesen Dienst.
        if (e.code !== "netz" || v.schluessel || schlicht[v.basis] || (status[v.id] && status[v.id].chat) || (v.dienst && taktGut[v.dienst])) { throw e; }
        schlicht[v.basis] = true;
        return anfrage(true).then(null, function (e2) { delete schlicht[v.basis]; throw e2; });
      }).then(function (r) {
        if (r.status === 400 || r.status === 422) { return anfrage(false); }   // manche Modelle lehnen Zusatzangaben ab
        return r;
      }).then(function (r) {
        if (!r.ok) { return httpFehler(r); }
        return liesStrom(r, o, function (j) { var c = j.choices && j.choices[0]; return c ? ((c.delta && c.delta.content) || (c.message && c.message.content) || "") : ""; },
          function (j) { var c = j.choices && j.choices[0]; return c && c.message ? c.message.content : ""; });
      });
    });
  }
  function modelle(v) {
    return netz(v.basis.replace(/\/+$/, "") + "/models", { method: "GET", headers: v.schluessel ? { Authorization: "Bearer " + v.schluessel } : {} }, 15000).then(function (r) {
      if (!r.ok) { return httpFehler(r); }
      return r.json().then(function (j) {
        var d = j.data || j.models || [], out = [], i;
        for (i = 0; i < d.length; i++) { var id = d[i].id || d[i].name; if (id && !/embed|whisper|tts|guard|diffusion|bge|rerank/i.test(id)) { out.push(String(id).replace(/^models\//, "")); } }
        return out;
      });
    });
  }
  // ------------------------------------------------------------------ Anbieter: Anthropic
  function anthropicChat(v, nachrichten, o) {
    var system = "", rest = [], i;
    for (i = 0; i < nachrichten.length; i++) { if (nachrichten[i].role === "system") { system += nachrichten[i].content + "\n"; } else { rest.push(nachrichten[i]); } }
    var body = { model: v.modell, max_tokens: 2500, messages: rest, stream: true };
    if (system) { body.system = system; }
    return netz(v.basis.replace(/\/+$/, "") + "/messages", { method: "POST", signal: o.signal, body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", "x-api-key": v.schluessel, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } }, o.timeout).then(function (r) {
      if (!r.ok) { return httpFehler(r); }
      return liesStrom(r, o, function (j) { return j.type === "content_block_delta" && j.delta ? (j.delta.text || "") : ""; },
        function (j) { return j.content && j.content[0] ? j.content[0].text : ""; });
    });
  }
  // ------------------------------------------------------------------ Anbieter: Claude im Artefakt
  function claudeChat(v, nachrichten, o) {
    var system = "", rest = [], i;
    for (i = 0; i < nachrichten.length; i++) { if (nachrichten[i].role === "system") { system += nachrichten[i].content + "\n\n"; } else { rest.push({ role: nachrichten[i].role, content: nachrichten[i].content }); } }
    while (rest.length && rest[0].role !== "user") { rest.shift(); }
    if (!rest.length) { return Promise.reject(kiFehler("leer", "Keine Frage.")); }
    if (system) { rest[0].content = system + "NACHRICHT DER PERSON:\n" + rest[0].content; }
    return claudeSample(rest, { cache: false, onText: function (t) { if (o.onText) { o.onText(t.text); } } }).then(function (r) {
      return r.text + (r.truncated ? "\n\n(Antwort wurde gekürzt.)" : "");
    }, function (e) {
      if (e && e.code === "not_granted") { claudeSample = null; throw kiFehler("schluessel", "Claude wurde für diese Seite nicht freigegeben."); }
      if (e && e.code === "rate_limited") { var f = kiFehler("limit", "Limit erreicht"); f.warte = 120; throw f; }
      throw kiFehler("dienst", "Claude hat nicht geantwortet.");
    });
  }
  // ------------------------------------------------------------------ Anbieter: Chrome-KI
  function chromeChat(v, nachrichten, o) {
    var LM = U.global.LanguageModel, vor = [], letzte = nachrichten[nachrichten.length - 1], i;
    for (i = 0; i < nachrichten.length - 1; i++) { vor.push({ role: nachrichten[i].role, content: nachrichten[i].content }); }
    function erzeuge(mitSprache) {
      var opt = { initialPrompts: vor, monitor: function (m) {
        m.addEventListener("downloadprogress", function (e) { if (o.onStatus) { o.onStatus("Chrome lädt sein KI-Modell: " + Math.round((e.loaded || 0) * 100) + " %"); } });
      } };
      if (mitSprache) { opt.expectedInputs = [{ type: "text", languages: ["de"] }]; opt.expectedOutputs = [{ type: "text", languages: ["de"] }]; }
      return LM.create(opt);
    }
    return erzeuge(true).then(null, function () { return erzeuge(false); }).then(function (sitzung) {
      var text = "";
      function ende() { try { sitzung.destroy(); } catch (e) {} var t = text.replace(/^\s+|\s+$/g, ""); if (!t) { throw kiFehler("leer", "Die KI hat nichts geantwortet."); } return t; }
      if (!sitzung.promptStreaming) { return sitzung.prompt(letzte.content).then(function (t) { text = t; if (o.onText) { o.onText(text); } return ende(); }); }
      var leser = sitzung.promptStreaming(letzte.content).getReader();
      var pumpe = function () {
        return leser.read().then(function (x) {
          if (x.done) { return ende(); }
          var s = String(x.value);
          text = (text && s.indexOf(text) === 0) ? s : text + s;     // aeltere Chrome-Versionen liefern den ganzen Text, neuere nur das neue Stueck
          if (o.onText) { o.onText(text); }
          return pumpe();
        });
      };
      return pumpe();
    }, function (e) { throw kiFehler("dienst", "Die Chrome-KI lässt sich nicht starten" + (e && e.message ? " (" + String(e.message).slice(0, 120) + ")" : "")); });
  }
  // ------------------------------------------------------------------ Anbieter: offenes Modell im Browser (WebLLM) – experimentell
  function idb(fn) {
    return new Promise(function (ok, nein) {
      var G = U.global; if (!G.indexedDB) { nein(new Error("kein Speicher")); return; }
      var req = G.indexedDB.open("homework-ki", 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("dateien"); };
      req.onerror = function () { nein(req.error); };
      req.onsuccess = function () {
        var db = req.result, tx = db.transaction("dateien", "readwrite"), r = fn(tx.objectStore("dateien"));
        tx.oncomplete = function () { ok(r && r.result); db.close(); }; tx.onerror = function () { nein(tx.error); };
      };
    });
  }
  function importiere(url) {
    if (U.importiere) { return U.importiere(url); }
    return (new Function("u", "return import(u)"))(url);     // so verschluckt sich kein alter Browser am Wort "import"
  }
  function webBibliothek() {
    if (web.lib) { return Promise.resolve(web.lib); }
    return importiere(WEBLLM_URL).then(function (m) {
      web.lib = m;
      // Kopie der Bibliothek auf dem Geraet ablegen, damit die Offline-KI spaeter ohne Internet startet
      var f = U.fetch || (typeof fetch !== "undefined" ? fetch : null);
      if (f) { f(WEBLLM_URL).then(function (r) { return r.text(); }).then(function (t) { return idb(function (s) { return s.put(t, "webllm-lib"); }); }).then(null, function () {}); }
      return m;
    }, function () {
      return idb(function (s) { return s.get("webllm-lib"); }).then(function (t) {
        if (!t) { throw kiFehler("netz", "Die Offline-KI muss einmal mit Internet eingerichtet werden."); }
        return importiere(URL.createObjectURL(new Blob([t], { type: "text/javascript" })));
      }).then(function (m) { web.lib = m; return m; });
    });
  }
  function groesseAusName(id) { var m = /(\d+(?:\.\d+)?)B/i.exec(id); return m ? parseFloat(m[1]) : 0; }
  /* Waehlt aus der Modell-Liste der Bibliothek je ein Modell fuer klein / mittel / gross. f16 = braucht die Grafik-Erweiterung shader-f16. */
  function webAuswahl(liste, f16) {
    var FAMILIEN = [/^Qwen2\.5-.*Instruct/i, /^Llama-3\.2-.*Instruct/i, /^Qwen3-/i, /^gemma3?-/i, /^Phi-3\.5-mini/i, /^Llama-3\.1-.*Instruct/i, /^Hermes-3/i, /^Mistral-7B-Instruct/i];
    var stufen = { klein: [0, 1700], mittel: [1700, 3800], gross: [3800, 7500] }, out = {}, name;
    for (name in stufen) {
      var best = null, bestRang = 99, i;
      for (i = 0; i < liste.length; i++) {
        var r = liste[i], id = r.model_id || "";
        if (/embed|snowflake|vision|-1k$|coder|math|TinyLlama|stories/i.test(id)) { continue; }
        if (/f16/.test(id) !== !!f16 && /f(16|32)/.test(id)) { continue; }
        var mb = r.vram_required_MB || (groesseAusName(id) * 750 + 500);
        if (mb < stufen[name][0] || mb >= stufen[name][1]) { continue; }
        var rang = 50; for (var k = 0; k < FAMILIEN.length; k++) { if (FAMILIEN[k].test(id)) { rang = k; break; } }
        rang = rang * 10 - Math.min(9, groesseAusName(id));          // innerhalb der Familie das groessere Modell
        if (rang < bestRang) { bestRang = rang; best = { id: id, mb: Math.round(mb) }; }
      }
      if (best) { out[name] = best; }
    }
    return out;
  }
  function webModelle() {
    var G = U.global;
    if (!G.navigator || !G.navigator.gpu || !G.navigator.gpu.requestAdapter) { return Promise.reject(kiFehler("geraet", "Dieser Browser unterstützt die nötige Grafik-Schnittstelle (WebGPU) nicht.")); }
    // erst pruefen, ob das Geraet ueberhaupt rechnen kann – dann erst die Bibliothek laden
    return G.navigator.gpu.requestAdapter().then(function (a) { return a; }, function () { return null; }).then(function (a) {
      if (!a) { throw kiFehler("geraet", "Dieses Gerät stellt keine Grafikeinheit bereit, mit der die Offline-KI rechnen könnte."); }
      var f16 = !!(a.features && a.features.has("shader-f16"));
      return webBibliothek().then(function (lib) { return webAuswahl(lib.prebuiltAppConfig.model_list, f16); });
    });
  }
  function webStarten(modell, onStatus) {
    if (web.engine && web.modell === modell) { return Promise.resolve(web.engine); }
    if (web.laedt) { return web.laedt; }
    web.laedt = webBibliothek().then(function (lib) {
      return lib.CreateMLCEngine(modell, { appConfig: lib.prebuiltAppConfig, initProgressCallback: function (p) {
        web.fortschritt = (p && p.progress) || 0; web.text = (p && p.text) || "";
        if (onStatus) { onStatus("Offline-KI wird geladen: " + Math.round(web.fortschritt * 100) + " %"); }
      } });
    }).then(function (engine) { web.engine = engine; web.modell = modell; web.laedt = null; E.webllm = modell; sichern(); status.webllm = { ok: true, zeit: U.jetzt() }; return engine; },
      function (e) { web.laedt = null; status.webllm = { ok: false, zeit: U.jetzt(), fehler: String(e && e.message || e).slice(0, 200) };
        throw kiFehler(e && e.code === "netz" ? "netz" : "dienst", "Die Offline-KI lässt sich auf diesem Gerät nicht starten: " + String(e && e.message || e).slice(0, 200)); });
    return web.laedt;
  }
  function webEntfernen() {
    var lib = web.lib, modell = E.webllm, p = Promise.resolve();
    if (web.engine && web.engine.unload) { p = web.engine.unload().then(null, function () {}); }
    web.engine = null; web.modell = ""; E.webllm = ""; sichern(); delete status.webllm;
    return p.then(function () { if (lib && lib.deleteModelAllInfoInCache && modell) { return lib.deleteModelAllInfoInCache(modell).then(null, function () {}); } });
  }
  function webChat(v, nachrichten, o) {
    return webStarten(v.modell || E.webllm, o.onStatus).then(function (engine) {
      var n = nachrichten.slice();
      if (/^Qwen3/i.test(v.modell || E.webllm) && n.length && n[0].role === "system") { n[0] = { role: "system", content: n[0].content + "\n/no_think" }; }
      return engine.chat.completions.create({ messages: n, stream: true, temperature: 0.3, max_tokens: 900 });
    }).then(function (strom) {
      var it = strom[Symbol.asyncIterator] ? strom[Symbol.asyncIterator]() : strom, text = "";
      var pumpe = function () {
        return it.next().then(function (x) {
          if (x.done) { var t = ohneDenken(text).replace(/\s+$/, ""); if (!t) { throw kiFehler("leer", "Die KI hat nichts geantwortet."); } return t; }
          var c = x.value && x.value.choices && x.value.choices[0];
          if (c && c.delta && c.delta.content) { text += c.delta.content; if (o.onText) { o.onText(ohneDenken(text)); } }
          return pumpe();
        });
      };
      return pumpe();
    });
  }

  // ------------------------------------------------------------------ Fragen
  /* Selbstpruefung bei jeder Nutzung: Jede echte Antwort eines freien Dienstes zeigt, ob er noch ohne Konto antwortet.
     Verlangt er ploetzlich einen Schluessel, wird das vermerkt, gemeldet und der Dienst einen Tag ausgelassen. */
  function neues(text) { E.neues.unshift({ zeit: U.jetzt(), text: text }); E.neues = E.neues.slice(0, 8); }
  function merkeFrei(v, ok, e) {
    if (!v.dienst) { return; }
    if (!ok && (!e || e.code !== "schluessel")) { return; }          // Limit oder Ausfall sagt nichts darueber, ob der Dienst noch kostenlos ist
    var f = E.frisch[v.dienst] || (E.frisch[v.dienst] = { zeit: 0, modelle: null }), alt = f.frei, name = v.name.split(" · ")[0];
    f.frei = ok ? "ja" : "nein"; f.freiZeit = U.jetzt();
    if (!ok && alt !== "nein") { neues(name + " verlangt inzwischen ein Konto und wird ausgelassen, bis der Dienst wieder frei antwortet."); }
    if (ok && alt === "nein") { neues(name + " antwortet wieder ohne Konto."); }
    sichern();
  }
  function rufe(v, nachrichten, o) {
    o = o || {};
    var start = U.jetzt(), p; laufend++; function fertig() { laufend = Math.max(0, laufend - 1); }
    if (v.art === "claude") { p = claudeChat(v, nachrichten, o); }
    else if (v.art === "chrome") { p = chromeChat(v, nachrichten, o); }
    else if (v.art === "webllm") { p = webChat(v, nachrichten, o); }
    else if (v.art === "anthropic") { p = anthropicChat(v, nachrichten, o); }
    else {
      var ms = taktWarte(v);
      var bis = U.jetzt() + ms, zaehler = null; function sagt() { o.onStatus("Die kostenlose KI macht kurz Pause. Weiter in " + Math.max(1, Math.ceil((bis - U.jetzt()) / 1000)) + " Sekunden."); }
      if (ms && o.onStatus) { sagt(); if (!U.timer) { zaehler = setInterval(sagt, 1000); } }
      p = schlaf(ms, o.signal).then(function () { clearInterval(zaehler); start = U.jetzt(); return openaiChat(v, nachrichten, o); }, function (e) { clearInterval(zaehler); if (taktStand[v.dienst]) { taktStand[v.dienst].n += 1; } throw e; });
    }
    p.then(fertig, fertig); return p.then(function (t) { status[v.id] = { ok: true, chat: true, ms: U.jetzt() - start, zeit: U.jetzt() }; if (v.dienst) { taktGut[v.dienst] = true; } merkeFrei(v, true); return t; }, function (e) {
      /* Abgebrochen (vom Menschen, oder weil ein anderes Modell schneller war): Das sagt nichts über den Dienst. Früher galt er danach zehn Minuten als kaputt. */
      if (o.signal && o.signal.aborted) { throw kiFehler("abbruch", "Abgebrochen."); }
      /* Ein freier Dienst, der eben noch geantwortet hat und jetzt "nicht erreichbar" ist, obwohl das Geraet online ist, bremst nur: kurze Pause statt zehn Minuten Sperre */
      if (e.code === "netz" && v.dienst && taktGut[v.dienst] && online()) { e = kiFehler("limit", "Limit erreicht – der Dienst bremst gerade"); e.warte = 25; if (taktStand[v.dienst]) { taktStand[v.dienst].n = Math.min(taktStand[v.dienst].n, 0); } }
      var s = { ok: e.code === "limit" ? true : false, zeit: U.jetzt(), fehler: e.message };
      merkeFrei(v, false, e);
      if (e.code === "limit") { s.gesperrtBis = U.jetzt() + (e.warte || 35) * 1000; }
      status[v.id] = s;
      throw e;
    });
  }
  /* Der Rahmen: Jede Frage an eine KI bekommt dasselbe kurze Wissen mit (Fach, Abschluss, Hochschule, Vorgaben, laufende Arbeit).
     Die Oberflaeche liefert ihn ueber RAHMEN.fn(verbindung, opts) und laesst dabei den Namen weg. So weiss jeder Teil von TARAMAX, fuer wen er arbeitet.
     Der Chat bringt sein eigenes, ausfuehrlicheres Wissen mit (Marke unten); wer keinen Rahmen will, setzt opts.rahmen = false. */
  var RAHMEN = { fn: null, MARKE: "WAS DU ÜBER DIE PERSON WEISST", KOPF: "FÜR WEN DU ARBEITEST" };
  function mitRahmen(n, v, opts) {
    if (!n || !n.length || (opts && opts.rahmen === false) || typeof RAHMEN.fn !== "function") { return n; }
    var i, t = "";
    for (i = 0; i < n.length; i++) { if (n[i].role === "system" && (String(n[i].content).indexOf(RAHMEN.MARKE) >= 0 || String(n[i].content).indexOf(RAHMEN.KOPF) >= 0)) { return n; } }
    try { t = String(RAHMEN.fn(v, opts || {}) || ""); } catch (e) { t = ""; }
    if (!t) { return n; }
    t = RAHMEN.KOPF + " (nur zur Einordnung. Die Aufgabe unten geht vor. Erfinde nichts über die Person dazu):\n" + t;
    var k = n.slice();
    if (k[0].role === "system") { k[0] = { role: "system", content: k[0].content + "\n\n" + t }; } else { k.unshift({ role: "system", content: t }); }
    return k;
  }
  /* Stellt eine Frage an die beste verfuegbare KI und weicht bei Fehlern auf die naechste aus.
     bauer: Nachrichten-Liste oder Funktion(verbindung) -> Liste (damit Umfang und Persoenliches zur Verbindung passen). */
  function frageEine(bauer, opts) {
    opts = opts || {};
    auffrischen(false).then(null, function () {});       // im Hintergrund; wirkt ab der naechsten Frage
    var liste = reihe(opts), versuche = [], i = 0, gezaehlt = 0, jeDienst = {}, runden = 0, max = opts.maxVersuche || 5;      // die Steuerzentrale legt die Reihenfolge je Aufgabe fest, das gemessene Tempo rückt Langsame nach hinten
    if (!liste.length) { return Promise.reject(kiFehler("keine", "Es ist keine KI verbunden.")); }
    function naechste() {
      // Nicht alle Versuche bei EINEM Dienst verbrauchen: nach zwei Fehlschlaegen (oder wenn er eben ein Konto verlangt hat) zum naechsten Dienst.
      while (i < liste.length && (kontoPause(liste[i]) || (liste[i].dienst && (jeDienst[liste[i].dienst] || 0) >= 2))) { i++; }
      if (i >= liste.length || gezaehlt >= max) {
        /* Bremst ein Dienst nur kurz, lohnt Warten mehr als Aufgeben (hoechstens zweimal, hoechstens 40 Sekunden) */
        var bald = 0; liste.forEach(function (x) { var g = (status[x.id] || {}).gesperrtBis || 0; if (g > U.jetzt() && g - U.jetzt() <= 40000 && (!bald || g < bald)) { bald = g; } });
        if (bald && runden < 2 && !(opts.signal && opts.signal.aborted)) {
          runden++; var ms = bald - U.jetzt() + 500;
          if (opts.onStatus) { opts.onStatus("Der freie Dienst bremst kurz. Weiter in " + Math.ceil(ms / 1000) + " Sekunden."); }
          if (opts.beiWarten) { try { opts.beiWarten(); } catch (eW) {} }          // im Wettlauf: nicht alle warten lassen, das nächste Modell startet sofort
          return schlaf(ms, opts.signal).then(function () { liste = reihe(opts); i = 0; gezaehlt = 0; jeDienst = {}; return naechste(); });
        }
        var e = kiFehler("alle", "Keine der verbundenen KIs hat geantwortet."); e.versuche = versuche; return Promise.reject(e);
      }
      var v = liste[i++]; gezaehlt++;
      if (opts.onStatus) { opts.onStatus("Frage geht an: " + v.name); }
      var n = mitRahmen(typeof bauer === "function" ? bauer(v) : bauer, v, opts);
      // Haengt ein Dienst, nicht 90 s warten, solange noch ein anderer bereitsteht (gemessen bis zur ersten Antwort, Streams laufen danach weiter).
      var frist = opts.timeout || (i < liste.length ? 25000 : 0);
      var ro = { onText: opts.onText, onStatus: opts.onStatus, signal: opts.signal, timeout: frist };
      return rufe(v, n, ro).then(function (t) {
        return { text: t, verbindung: v, versuche: versuche, ende: ro.ende || "" };
      }, function (e) {
        versuche.push({ id: v.id, name: v.name, fehler: e.message });
        if (v.dienst) { jeDienst[v.dienst] = (jeDienst[v.dienst] || 0) + 1; if (e.code !== "modell" && e.code !== "dienst") { jeDienst[v.dienst] = 2; } }      // leer, Limit, Zeit, Schluessel, Unsinn: der ganze Dienst ist gerade nichts – gleich zum naechsten
        if (opts.onText) { opts.onText(""); }
        if (opts.signal && opts.signal.aborted) { throw kiFehler("abbruch", "Abgebrochen."); }
        return naechste();
      });
    }
    return naechste();
  }
  /* Wettlauf unter den kostenlosen Modellen: Kommt nach acht Sekunden kein erstes Wort, startet das nächste dazu. Wer zuerst schreibt, gewinnt,
     die anderen werden abgebrochen. Fällt eines aus (zum Beispiel „gerade überlastet“), startet sofort das nächste. Sind alle im Feld durch,
     übernimmt die geduldige alte Reihenfolge den Rest (zum Beispiel AI Horde). Eigene Zugänge, Angeheftetes und eine fest gewählte KI laufen einzeln wie bisher. */
  function mit(a, b) { var o = {}, k; for (k in a) { o[k] = a[k]; } for (k in b) { o[k] = b[k]; } return o; }
  function frage(bauer, opts) {
    opts = opts || {};
    var liste = opts.verbindung ? [] : reihe(opts), feld = [], k;
    for (k = 0; k < liste.length && feld.length < 3 && liste[k].gruppe === "frei" && liste[k].id !== E.pin; k++) { feld.push(liste[k]); }
    if (feld.length < 2) { return frageEine(bauer, opts); }
    var abstand = U.wette || WETT;
    return new Promise(function (fertig, abbruch) {
      var letzter = null;
      var laeufe = [], sieger = null, zu = false, uhr = null, n = 0, versuche = [];
      function schluss(fn, x) { if (zu) { return; } zu = true; clearTimeout(uhr); laeufe.forEach(function (l) { if (l !== sieger) { l.stopp(); } }); fn(x); }
      function offen() { return laeufe.some(function (l) { return !l.aus; }); }
      function rest() {
        frageEine(bauer, mit(opts, { meiden: (opts.meiden || []).concat(feld.map(function (v) { return v.id; })) })).then(function (r) { r.versuche = versuche.concat(r.versuche || []); schluss(fertig, r); }, function (e) {
          if (e && e.code === "abbruch") { schluss(abbruch, e); return; }
          var f = kiFehler("alle", "Keine der verbundenen KIs hat geantwortet."); f.versuche = versuche.concat((e && e.versuche) || []); schluss(abbruch, f);
        });
      }
      function plane() { clearTimeout(uhr); if (zu || sieger || n >= feld.length) { return; } uhr = setTimeout(function () { if (!zu && !sieger) { start(); plane(); } }, letzter ? vorsprung(letzter) : abstand); if (uhr && uhr.unref) { uhr.unref(); } }
      function start() {
        if (zu || sieger || n >= feld.length) { return false; }
        var v = feld[n++], ctrl = typeof AbortController !== "undefined" ? new AbortController() : null, l = { v: v, aus: false, wort: false, t0: U.jetzt() };
        l.stopp = function () { if (l.aus) { return; } l.aus = true; if (!l.wort && sieger && U.jetzt() - l.t0 >= abstand * 0.25) { tempoMerken(v, U.jetzt() - l.t0, true); } if (ctrl) { try { ctrl.abort(); } catch (e) {} } };
        laeufe.push(l); letzter = v;
        frageEine(bauer, mit(opts, { verbindung: v.id, signal: ctrl ? ctrl.signal : opts.signal,
          onText: function (t) {
            if (zu || l.aus) { return; }
            if (t && !l.wort) { l.wort = true; if (!sieger) { sieger = l; clearTimeout(uhr); tempoMerken(v, U.jetzt() - l.t0, false); laeufe.forEach(function (x) { if (x !== l) { x.stopp(); } }); } }
            if (sieger === l && opts.onText) { opts.onText(t); }
          },
          onStatus: function (t) { if (!zu && !l.aus && (sieger ? sieger === l : laeufe[laeufe.length - 1] === l) && opts.onStatus) { opts.onStatus(t); } },
          beiWarten: function () { if (!zu && !sieger && !l.aus && start()) { plane(); } } }))
        .then(function (r) {
          if (zu || (l.aus && sieger !== l)) { return; } l.aus = true;
          if (!sieger) { sieger = l; if (!l.wort) { tempoMerken(v, U.jetzt() - l.t0, false); } }
          if (sieger !== l) { return; }
          r.versuche = versuche.concat(r.versuche || []); schluss(fertig, r);
        }, function (e) {
          if (zu) { return; } var war = l.aus; l.aus = true;
          if (war && sieger !== l) { return; }                                   // abgebrochener Verlierer: zählt nicht
          ((e && e.versuche) || [{ id: v.id, name: v.name, fehler: e && e.message }]).forEach(function (x) { versuche.push(x); });
          if (opts.signal && opts.signal.aborted) { schluss(abbruch, kiFehler("abbruch", "Abgebrochen.")); return; }
          if (sieger === l) { sieger = null; if (opts.onText) { opts.onText(""); } }          // der Führende ist mitten im Schreiben ausgefallen
          if (start()) { plane(); } else if (!offen()) { rest(); }
        });
        return true;
      }
      if (opts.signal) { opts.signal.addEventListener("abort", function () { schluss(abbruch, kiFehler("abbruch", "Abgebrochen.")); }); }
      start(); plane();
    });
  }
  /* Der Auftrag an die zusammenfuehrende KI; budget = Zeichen, die alle Antworten zusammen hoechstens einnehmen duerfen. */
  function ratAuftrag(frageText, antworten, budget) {
    var je = Math.floor((budget || 24000) / (antworten.length + 1));
    var teile = antworten.map(function (x, nr) { return "ANTWORT " + String.fromCharCode(65 + nr) + ":\n" + String(x.text).slice(0, je); }).join("\n\n");
    return "Mehrere KI-Modelle haben unabhängig voneinander dieselbe Frage beantwortet.\n\nFRAGE:\n" + frageText + "\n\n" + teile +
      "\n\nAUFGABE: Schreibe EINE Antwort auf die Frage. Übernimm, worin sich die Antworten einig sind. Wo sie sich widersprechen oder nur ein Modell etwas behauptet, " +
      "stelle es nicht als Tatsache dar, sondern nenne es am Ende unter der Überschrift „Unsicher“. Füge nichts hinzu, was in keiner Antwort steht. Erwähne die Modelle nicht.";
  }
  /* Grosser Rat: Der Mensch traegt denselben Auftrag in mehrere KI-Apps (je ein eigener Zugang) und bringt die Antworten zurueck.
     handAuftrag = Text zum Kopieren; handZusammen = die staerkste verbundene KI fuehrt zusammen (mit Ausweichkette). */
  function handAuftrag(frageText, kontextText) {
    return "Beantworte die Frage unten für eine wissenschaftliche Arbeit. Halte dich an diese Regeln:\n" +
      "1. Antworte auf Deutsch, klar und in höchstens etwa 300 Wörtern.\n" +
      "2. Nenne nur Quellen, die es sicher gibt – mit Autor, Jahr, Titel und wenn möglich DOI. Erfinde keine Quelle, keine Seitenzahl und keine Zahl.\n" +
      "3. Was du nicht sicher weißt, schreibst du am Ende unter die Überschrift „Unsicher“.\n" +
      (kontextText ? "\nZUSAMMENHANG:\n" + kontextText + "\n" : "") + "\nFRAGE:\n" + frageText;
  }
  function handGut(antworten) {
    return (antworten || []).filter(function (x) { return x && String(x.text || "").replace(/\s+/g, "").length > 20; });
  }
  function handZusammen(frageText, antworten, opts) {
    var gut = handGut(antworten); opts = opts || {};
    if (gut.length < 2) { return Promise.reject(kiFehler("wenig", "Füge mindestens zwei Antworten ein.")); }
    return frage(function (v) {
      return [{ role: "system", content: "Du führst Antworten mehrerer KI-Modelle sorgfältig zusammen. Du erfindest nichts hinzu und antwortest auf Deutsch." },
        { role: "user", content: ratAuftrag(frageText, gut, Math.floor(v.kontext * 0.8)) }];
    }, opts);
  }
  /* Team: EINE Aufgabe, mehrere Rollen nacheinander. Die Rollen sind Daten (erweiterbar); jede Rolle geht an die KI, die dafuer am besten passt:
     Entwurf und Schlussfassung an die staerkste, die Kritik moeglichst an eine ANDERE (unabhaengiger Blick).
     opts.pruefe(entwurf) -> Text: Befunde, die das Programm selbst ohne KI ermittelt hat (z. B. Belegpruefung gegen die Datenbank). */
  var ROLLEN = [
    { id: "entwurf", name: "Entwurf" },
    { id: "kritik", name: "Kritik", system: "Du bist die kritische Gutachterin in einem Arbeitsteam für wissenschaftliches Arbeiten. Du prüfst streng und sachlich. Du schreibst den Text nicht neu. Du antwortest auf Deutsch.",
      auftrag: "Prüfe den Entwurf. Nenne höchstens fünf Einwände, jeden in einem Satz: (1) Aussagen, die falsch oder zweifelhaft sind, (2) Aussagen ohne Beleg oder mit einer Quelle, die es vermutlich nicht gibt, (3) was zur Beantwortung der Frage fehlt. Ist der Entwurf in Ordnung, antworte nur mit: KEINE EINWÄNDE" },
    { id: "schluss", name: "Schlussfassung",
      auftrag: "Schreibe die endgültige Antwort auf die Frage. Behebe die berechtigten Einwände. Streiche, was sich nicht halten lässt. Was offen bleibt, steht am Ende unter der Überschrift „Unsicher“. Füge keine neuen Quellen hinzu. Erwähne weder den Entwurf noch die Einwände." }
  ];
  function rolle(id) { for (var i = 0; i < ROLLEN.length; i++) { if (ROLLEN[i].id === id) { return ROLLEN[i]; } } return null; }
  function team(bauer, opts) {
    opts = opts || {};
    var schritte = [], frageText = "", entwurf = "", erster = null;
    function stand(r) { return function (s) { if (opts.onStatus) { opts.onStatus("Team · " + r.name + ": " + String(s).replace(/^Frage geht an: /, "")); } }; }
    function ohneEinwand(t) { return /^\W*keine\s+einw[aä]nde\W*$/i.test(String(t).replace(/\s+/g, " ")); }
    return frage(function (v) { var n = typeof bauer === "function" ? bauer(v) : bauer; frageText = n[n.length - 1].content; return n; },
      { onText: opts.onText, onStatus: stand(rolle("entwurf")), signal: opts.signal, timeout: opts.timeout, ordnen: opts.ordnen }).then(function (r) {
      entwurf = r.text; erster = r.verbindung; schritte.push({ rolle: "Entwurf", name: r.verbindung.name });
      var befund = opts.pruefe ? String(opts.pruefe(entwurf) || "") : "";
      if (befund) { schritte.push({ rolle: "Prüfung durch TARAMAX", name: "ohne KI", text: befund }); }
      var k = rolle("kritik"), andere = kandidaten({ meiden: [erster.id] }).length > 0;
      return frage(function (v) {
        return [{ role: "system", content: k.system }, { role: "user", content: "FRAGE:\n" + frageText + "\n\nENTWURF:\n" + entwurf.slice(0, Math.floor(v.kontext * 0.6)) + "\n\nAUFGABE: " + k.auftrag }];
      }, { meiden: andere ? [erster.id] : null, onStatus: stand(k), signal: opts.signal, timeout: opts.timeout, maxVersuche: 2, ordnen: opts.ordnen }).then(function (rk) {
        schritte.push({ rolle: "Kritik", name: rk.verbindung.name, text: rk.text, andere: rk.verbindung.id !== erster.id }); return rk.text;
      }, function (e) {
        if (opts.signal && opts.signal.aborted) { throw e; }
        schritte.push({ rolle: "Kritik", name: "ausgefallen", fehler: e.message }); return "";
      }).then(function (kritik) {
        var einwand = kritik && !ohneEinwand(kritik);
        if (!einwand && !befund) { return { text: entwurf, schritte: schritte, verbindung: erster, unveraendert: true }; }
        var s = rolle("schluss");
        return frage(function (v) {
          var n = typeof bauer === "function" ? bauer(v) : bauer, system = n[0].role === "system" ? [n[0]] : [], teil = Math.floor(v.kontext * 0.3);
          return system.concat([{ role: "user", content: "FRAGE:\n" + frageText + "\n\nENTWURF:\n" + entwurf.slice(0, teil) +
            (einwand ? "\n\nEINWÄNDE DER GUTACHTERIN:\n" + kritik.slice(0, teil) : "") + (befund ? "\n\nPRÜFUNG DURCH DAS PROGRAMM (gilt als sicher):\n" + befund : "") + "\n\nAUFGABE: " + s.auftrag }]);
        }, { onText: opts.onText, onStatus: stand(s), signal: opts.signal, timeout: opts.timeout }).then(function (rs) {
          schritte.push({ rolle: "Schlussfassung", name: rs.verbindung.name });
          return { text: rs.text, schritte: schritte, verbindung: rs.verbindung };
        }, function (e) {
          if (opts.signal && opts.signal.aborted) { throw e; }
          if (opts.onText) { opts.onText(entwurf); }
          schritte.push({ rolle: "Schlussfassung", name: "ausgefallen", fehler: e.message });
          return { text: entwurf, schritte: schritte, verbindung: erster, unveraendert: true };
        });
      });
    });
  }
  /* Rat der KIs: mehrere verschiedene Modelle antworten unabhaengig, die staerkste fasst zusammen und benennt Widersprueche. */
  function rat(bauer, opts) {
    opts = opts || {};
    var liste = opts.ordnen ? opts.ordnen(kandidaten()) : kandidaten(), gewaehlt = [], gesehen = {}, i;
    for (i = 0; i < liste.length && gewaehlt.length < (opts.anzahl || 3); i++) {
      var key = liste[i].modell || liste[i].id;
      if (!gesehen[key]) { gesehen[key] = true; gewaehlt.push(liste[i]); }
    }
    if (!gewaehlt.length) { return Promise.reject(kiFehler("keine", "Es ist keine KI verbunden.")); }
    if (opts.onStatus) { opts.onStatus("Frage geht an " + gewaehlt.length + " KIs: " + gewaehlt.map(function (v) { return v.name; }).join(", ")); }
    var einzel = [];
    return Promise.all(gewaehlt.map(function (v) {
      var n = typeof bauer === "function" ? bauer(v) : bauer;
      return rufe(v, n, { signal: opts.signal, timeout: opts.timeout }).then(function (t) { einzel.push({ name: v.name, id: v.id, text: t }); },
        function (e) { einzel.push({ name: v.name, id: v.id, fehler: e.message }); });
    })).then(function () {
      var gut = einzel.filter(function (x) { return x.text; });
      if (!gut.length) { var e = kiFehler("alle", "Keine der verbundenen KIs hat geantwortet."); e.versuche = einzel; throw e; }
      if (gut.length === 1) { return { text: gut[0].text, einzel: einzel, richter: null, verbindung: finde(gut[0].id) }; }
      var richter = finde(gut[0].id), k;
      for (k = 0; k < gut.length; k++) { var c = finde(gut[k].id); if (c && (!richter || c.staerke > richter.staerke)) { richter = c; } }
      var basis = typeof bauer === "function" ? bauer(richter) : bauer, frageText = basis[basis.length - 1].content, system = basis[0].role === "system" ? basis[0].content : "";
      var auftrag = ratAuftrag(frageText, gut, richter.kontext);
      if (opts.onStatus) { opts.onStatus("Zusammenführen durch: " + richter.name); }
      var n = (system ? [{ role: "system", content: system }] : []).concat([{ role: "user", content: auftrag }]);
      return rufe(richter, n, { onText: opts.onText, signal: opts.signal, timeout: opts.timeout }).then(function (t) {
        return { text: t, einzel: einzel, richter: richter, verbindung: richter };
      }, function () { return { text: gut[0].text, einzel: einzel, richter: null, verbindung: finde(gut[0].id) }; });
    });
  }

  // ------------------------------------------------------------------ Ideen-Schmiede: getrennt denken, kreuzen, Turnier, Feinschliff
  /* Gemeinsames Brainstorming laeuft auf dasselbe hinaus. Deshalb denken mehrere KIs zuerst GETRENNT, jede in einer
     ungewoehnlichen Rolle. Dann kreuzt ein strenger Richter die zwei staerksten Ideen, laesst alle im Turnier gegeneinander
     antreten und schaerft den Sieger noch einmal. Hoechstens vier Anfragen. Regeln: keine Quellen, Zahlen, Zitate oder
     Erlebnisse erfinden; alles sind Vorschlaege. */
  var SCHMIEDE_ROLLEN = {
    querdenker: { name: "Querdenker", auftrag: "Du bist die Querdenkerin: Widersprich der naheliegenden Sicht. Suche die unbequeme, aber begründbare Wendung, an die sonst niemand denkt." },
    fremd: { name: "Fachfremde", auftrag: "Du kommst aus einem ganz anderen Fach (wähle eins, das weit weg ist: z. B. Biologie, Architektur, Musik, Spieldesign, Kochen, Seefahrt). Übertrage ein Prinzip aus deinem Fach auf die Aufgabe und sag kurz, welches." },
    umkehrer: { name: "Umkehrer", auftrag: "Du stellst die Aufgabe auf den Kopf: Was wäre das Gegenteil, die Rückseite, der Blick von der anderen Seite? Was lernt man daraus für eine neue Idee?" },
    kind: { name: "Neugieriges Kind", auftrag: "Du bist ein neugieriges, kluges Kind: Stell die einfachste, scheinbar naive Frage, die alle übersehen – und mach daraus eine Idee." },
    praktiker: { name: "Praktikerin", auftrag: "Du bist Praktikerin: Was ist klein, konkret und in der verfügbaren Zeit machbar – und trotzdem überraschend?" }
  };
  var SCHMIEDE_REGELN = "Regeln: Antworte auf Deutsch, in einfachen Worten. Gib genau 3 Ideen, nummeriert, je höchstens 2 Sätze. Keine Quellen, keine Zahlen, keine Zitate und keine Studien nennen – nichts erfinden. Nichts über die Person behaupten, was sie nicht selbst gesagt hat. Ideen sind Vorschläge.";
  function schmiede(bauer, opts) {
    opts = opts || {};
    var liste = opts.ordnen ? opts.ordnen(kandidaten()) : kandidaten();
    if (!liste.length) { return Promise.reject(kiFehler("keine", "Es ist keine KI verbunden.")); }
    var rollen = (opts.rollen && opts.rollen.length ? opts.rollen : ["querdenker", "fremd", "umkehrer"]).filter(function (r) { return SCHMIEDE_ROLLEN[r]; }).slice(0, 3);
    var schritte = [];
    if (opts.onStatus) { opts.onStatus("Ideen-Schmiede: " + rollen.length + " Köpfe denken getrennt …"); }
    return Promise.all(rollen.map(function (r, i) {
      var v = liste[i % liste.length], basis = typeof bauer === "function" ? bauer(v) : bauer, frageText = basis[basis.length - 1].content;
      var n = (basis[0].role === "system" ? [basis[0]] : []).concat([{ role: "user", content: SCHMIEDE_ROLLEN[r].auftrag + "\n\n" + SCHMIEDE_REGELN + "\n\nAUFGABE: " + frageText }]);
      return rufe(v, n, { signal: opts.signal, timeout: opts.timeout }).then(function (t) { schritte.push({ rolle: SCHMIEDE_ROLLEN[r].name, id: r, name: v.name, text: t }); },
        function (e) { schritte.push({ rolle: SCHMIEDE_ROLLEN[r].name, id: r, name: v.name, fehler: e.message, kiId: v.id }); });
    })).then(function () {
      var gut = schritte.filter(function (x) { return x.text; });
      if (!gut.length) { var e = kiFehler("alle", "Keine der verbundenen KIs hat geantwortet."); e.versuche = schritte.map(function (x) { return { id: x.kiId, name: x.name, fehler: x.fehler }; }); throw e; }
      var richter = liste[0], k;
      for (k = 0; k < liste.length; k++) { if (liste[k].staerke > richter.staerke) { richter = liste[k]; } }
      var basis = typeof bauer === "function" ? bauer(richter) : bauer, frageText = basis[basis.length - 1].content;
      var g = opts.geschmack || { gut: [], schlecht: [] };
      var auftrag = "Du bist eine strenge, faire Jury. Hier sind Ideen aus getrennten Köpfen zu dieser AUFGABE:\n" + frageText + "\n\n" +
        gut.map(function (x) { return "[" + x.rolle + "]\n" + x.text; }).join("\n\n") +
        (g.gut.length ? "\n\nDieser Person gefiel früher z. B.: " + g.gut.join(" | ") : "") + (g.schlecht.length ? "\nNicht gefallen hat ihr z. B.: " + g.schlecht.join(" | ") : "") +
        "\n\nSo gehst du vor: 1) Kreuze die zwei stärksten Ideen zu einer neuen, die mehr ist als beide. 2) Lass alle Ideen und die Kreuzung im Turnier gegeneinander antreten – " +
        "Maßstab: überraschend, klug, zur Aufgabe passend, in der Zeit machbar, ehrlich. 3) Schärfe den Sieger noch einmal: klarer, frischer, konkreter.\n" +
        "Erfinde keine Quellen, Zahlen, Zitate, Studien oder Erlebnisse der Person. Einfache Wörter, keine Fachsprache ohne Erklärung.\n" +
        "Antworte GENAU in dieser Form, ohne Einleitung:\nIDEE: (die geschärfte Siegeridee, 2 bis 4 Sätze)\nWARUM: (1 bis 2 Sätze, was daran stark ist)\nAUCH STARK:\n- (zweitbeste Idee, 1 Satz)\n- (drittbeste Idee, 1 Satz)\nNÄCHSTER SCHRITT: (ein kleiner erster Schritt, 1 Satz)\nHERKUNFT: (Rollenname der Siegeridee oder „Kreuzung aus X und Y“)";
      if (opts.onStatus) { opts.onStatus("Kreuzen, Turnier und Feinschliff durch " + richter.name + " …"); }
      var n = (basis[0].role === "system" ? [basis[0]] : []).concat([{ role: "user", content: auftrag }]);
      return rufe(richter, n, { signal: opts.signal, timeout: opts.timeout }).then(function (t) {
        var h = /HERKUNFT:\s*(.+)\s*$/i.exec(t), herkunft = h ? h[1] : "", sieger = [];
        gut.forEach(function (x) { if (herkunft.toLowerCase().indexOf(x.rolle.toLowerCase()) !== -1) { sieger.push(x.id); } });
        schritte.push({ rolle: "Jury (kreuzen, Turnier, schärfen)", name: richter.name, text: t });
        return { text: schmiedeText(t), roh: t, schritte: schritte, sieger: sieger, herkunft: herkunft, verbindung: richter };
      }, function () {
        return { text: "Hier sind die Ideen aus den getrennten Köpfen (die Jury war gerade nicht erreichbar):\n\n" + gut.map(function (x) { return x.rolle + ":\n" + x.text; }).join("\n\n"), schritte: schritte, sieger: [], herkunft: "", verbindung: finde(liste[0].id) || liste[0] };
      });
    });
  }
  /* Macht aus der Jury-Antwort eine ruhige Antwort ohne Formularwoerter. */
  function schmiedeText(t) {
    function teil(name, bis) { var re = new RegExp(name + ":\\s*([\\s\\S]*?)(?=\\n(?:" + bis + "):|$)", "i"), m = re.exec(t); return m ? m[1].replace(/^\s+|\s+$/g, "") : ""; }
    var alle = "IDEE|WARUM|AUCH STARK|NÄCHSTER SCHRITT|NAECHSTER SCHRITT|HERKUNFT";
    var idee = teil("IDEE", alle), warum = teil("WARUM", alle), auch = teil("AUCH STARK", alle), schritt = teil("N(?:Ä|AE)CHSTER SCHRITT", alle);
    if (!idee) { return t.replace(/\n?HERKUNFT:.*$/i, ""); }
    var L = ["💡 " + idee];
    if (warum) { L.push("", "Warum das stark ist: " + warum); }
    if (auch) { L.push("", "Auch spannend:", auch.replace(/^\s*[-–•]\s*/gm, "• ")); }
    if (schritt) { L.push("", "Erster Schritt: " + schritt); }
    L.push("", "Das sind Vorschläge – du entscheidest. Sag mir, was dir gefällt, dann denke ich in diese Richtung weiter.");
    return L.join("\n");
  }

  // ------------------------------------------------------------------ Pruefen und Erkennen
  /* Leichte Pruefung ohne Verbrauch: ist der Dienst erreichbar? Ob er auch antwortet, zeigt die erste echte Frage. */
  function pruefeEine(v) {
    var start = U.jetzt();
    function merke(ok, text) { var alt = status[v.id] || {}; status[v.id] = { ok: ok, chat: ok ? alt.chat : false, ms: U.jetzt() - start, zeit: U.jetzt(), fehler: ok ? "" : text, gesperrtBis: alt.gesperrtBis }; return status[v.id]; }
    if (v.art === "claude" || v.erkannt) { return Promise.resolve(merke(true)); }      // gerade erst gefunden: nicht doppelt pruefen
    if (v.art === "chrome") {
      var LM = U.global.LanguageModel;
      return Promise.resolve(LM.availability ? LM.availability({ expectedInputs: [{ type: "text", languages: ["de"] }], expectedOutputs: [{ type: "text", languages: ["de"] }] }) : "available").then(function (a) {
        if (a === "unavailable") { return merke(false, "Dieses Gerät erfüllt die Voraussetzungen der Chrome-KI nicht."); }
        var s = merke(true); if (a !== "available") { s.hinweis = "Chrome lädt sein Modell beim ersten Gebrauch herunter."; } return s;
      }, function (e) { return merke(false, String(e && e.message || e).slice(0, 120)); });
    }
    if (v.art === "webllm") { return Promise.resolve(merke(!!(E.webllm || web.engine), "noch nicht eingerichtet")); }
    if (v.art === "anthropic") { return Promise.resolve(merke(!!v.schluessel, "Schlüssel fehlt")); }
    return netz(v.basis.replace(/\/+$/, "") + "/models", { method: "GET", headers: v.schluessel ? { Authorization: "Bearer " + v.schluessel } : {} }, 12000).then(function (r) {
      if (r.status === 401 || r.status === 403) { return merke(false, "Der Dienst verlangt einen gültigen Schlüssel."); }
      return merke(true);            // auch 404 heisst: Dienst antwortet dem Browser
    }, function (e) { return merke(false, e.message); });
  }
  /* Haelt die Modell-Listen der freien Dienste von selbst aktuell (hoechstens alle drei Tage, nur wenn freie Dienste erlaubt sind).
     Verschwindet ein Modell beim Anbieter, faellt es hier weg; kommt ein staerkeres dazu, wird es kuenftig benutzt. */
  var frischLaeuft = null;
  function auffrischen(erzwingen) {
    if (U.artefakt || !E.frei || E.nurGeraet) { return Promise.resolve(false); }
    if (frischLaeuft) { return frischLaeuft; }
    var faellig = DIENSTE.filter(function (d) {
      var an = E.schalter[d.id] !== undefined ? E.schalter[d.id] : d.an, f = E.frisch[d.id];
      return d.liste && an && (erzwingen || !f || U.jetzt() - f.zeit > FRISCH_NACH);
    });
    if (!faellig.length) { return Promise.resolve(false); }
    frischLaeuft = Promise.all(faellig.map(function (d) {
      return modelle({ basis: d.basis, schluessel: d.schluessel || "" }).then(function (liste) {
        var gut = liste.filter(function (m) { return !KEIN_TEXTMODELL.test(m) && (!d.nur || d.nur.test(m)); });
        gut.sort(function (a, b) { return staerke(b) - staerke(a) || (a < b ? -1 : 1); });
        var f = E.frisch[d.id] || (E.frisch[d.id] = { zeit: 0, modelle: null });
        f.zeit = U.jetzt(); f.erreichbar = true;
        if (!gut.length) { return; }
        var vorher = (f.modelle && f.modelle.length ? f.modelle : d.start).filter(function (m) { return m; }), jetzt = gut.slice(0, d.max || 3);
        var dazu = jetzt.filter(function (m) { return vorher.indexOf(m) === -1; }), weg = vorher.filter(function (m) { return jetzt.indexOf(m) === -1; });
        f.modelle = jetzt;
        if (vorher.length && (dazu.length || weg.length)) {
          neues(d.name + ": " + (dazu.length ? "neu dabei " + dazu.join(", ") : "") + (dazu.length && weg.length ? "; " : "") + (weg.length ? "nicht mehr dabei " + weg.join(", ") : "") + ".");
        }
      }, function () {
        var f = E.frisch[d.id] || (E.frisch[d.id] = { zeit: 0, modelle: null });
        f.erreichbar = false; f.zeit = U.jetzt() - FRISCH_NACH + 3600000;       // Dienst nicht erreichbar: in einer Stunde noch einmal
      });
    })).then(function () { frischLaeuft = null; sichern(); return true; });
    return frischLaeuft;
  }
  /* Was die Selbstpruefung zuletzt ergeben hat – fuer die Anzeige. */
  function stand() {
    var dienste = DIENSTE.map(function (d) {
      var f = E.frisch[d.id] || {}, an = E.frei && (E.schalter[d.id] !== undefined ? E.schalter[d.id] : d.an);
      return { id: d.id, name: d.name, an: !!an, liste: !!d.liste, listeZeit: f.erreichbar !== undefined ? f.zeit : 0, erreichbar: f.erreichbar, frei: f.frei || "", freiZeit: f.freiZeit || 0,
        pause: f.frei === "nein" && U.jetzt() - (f.freiZeit || 0) < KONTO_PAUSE };
    });
    var zuletzt = 0; dienste.forEach(function (x) { zuletzt = Math.max(zuletzt, x.erreichbar !== undefined ? x.listeZeit : 0, x.freiZeit); });
    var tage = Math.floor((U.jetzt() - new Date(STAND + "T12:00:00").getTime()) / 86400000);
    return { stand: STAND, tageAlt: tage, veraltet: tage > 90, zuletzt: zuletzt, dienste: dienste, neues: E.neues.slice(),
      ungesehen: E.neues.filter(function (n) { return n.zeit > (E.gesehen || 0); }).length };
  }
  function gesehen() { if (E.neues.length && (E.gesehen || 0) < E.neues[0].zeit) { E.gesehen = U.jetzt(); sichern(); } }
  /* Prueft ohne Netz, was auf dem Geraet schon vorhanden ist (die in Chrome eingebaute KI). */
  function pruefeGeraet() {
    var v = finde("chrome");
    return v ? pruefeEine(v) : Promise.resolve(null);
  }
  /* Sucht KI-Programme auf diesem Computer (Ollama, LM Studio). */
  function erkenneLokal() {
    var kand = [{ id: "ollama", name: "Ollama", basis: "http://localhost:11434/v1", tags: "http://localhost:11434/api/tags", wurzel: "http://localhost:11434/" },
      { id: "lmstudio", name: "LM Studio", basis: "http://localhost:1234/v1", tags: "http://localhost:1234/v1/models", wurzel: "http://localhost:1234/" }];
    lokal = []; hinweisLokal = "";
    if (U.artefakt) { return Promise.resolve(lokal); }
    return Promise.all(kand.map(function (k) {
      return netz(k.tags, { method: "GET", headers: {} }, 2500).then(function (r) {
          if (!r.ok) { return; }
        return r.json().then(function (j) {
          var d = j.models || j.data || [], best = null, namen = [], i;
          for (i = 0; i < d.length; i++) {
            var id = d[i].name || d[i].id; if (!id || /embed/i.test(id)) { continue; }
            namen.push(id);
            var gr = d[i].size || 0; if (!best || gr > best.gr) { best = { id: id, gr: gr }; }
          }
          if (best) { lokal.push({ id: k.id, name: k.name + " · " + best.id, basis: k.basis, modell: best.id, modelle: namen }); status[k.id] = { ok: true, zeit: U.jetzt() }; }
          else { hinweisLokal += k.name + " läuft, hat aber noch kein Modell geladen. "; }
        });
      }, function () {
        // Laeuft das Programm, laesst aber diese Seite nicht zu? Eine Anfrage ohne Lesezugriff verraet es.
        var f = U.fetch || (typeof fetch !== "undefined" ? fetch : null);
        if (!f) { return; }
        return f(k.wurzel, { method: "GET", mode: "no-cors" }).then(function () {
          hinweisLokal += k.name + " läuft, lässt aber diese Seite nicht zu. " + (k.id === "ollama" ? "Stelle bei Ollama die Einstellung OLLAMA_ORIGINS auf * und starte es neu. " : "Schalte im Server-Bereich von LM Studio „CORS“ ein. ");
        }, function () {});
      });
    })).then(function () { return lokal; });
  }
  function pruefeAlle(fortschritt) {
    return erkenneLokal().then(function () { return auffrischen(true); }).then(function () {
      var l = alle().filter(function (v) { return v.an; }), fertig = 0;
      return Promise.all(l.map(function (v) { return pruefeEine(v).then(function () { fertig++; if (fortschritt) { fortschritt(fertig, l.length); } }); }));
    }).then(function () { return alle(); });
  }

  return { U: U, laden: laden, einstellungen: function () { return E; }, setze: setze, schalte: schalte, bevorzuge: bevorzuge, eigeneSpeichern: eigeneSpeichern, eigeneLoeschen: eigeneLoeschen,
    alle: alle, finde: finde, kandidaten: kandidaten, beste: beste, frage: frage, staerkeVon: staerke, abgerissen: abgerissen, bisSatz: bisSatz, fuege: fuege, WEITER: WEITER, frageEine: frageEine, RAHMEN: RAHMEN, mitRahmen: mitRahmen, nachTempo: nachTempo, voll: voll, stand: stand, gesehen: gesehen, STAND: STAND, rat: rat, team: team, schmiede: schmiede, schmiedeText: schmiedeText, SCHMIEDE_ROLLEN: SCHMIEDE_ROLLEN, ROLLEN: ROLLEN, ratAuftrag: ratAuftrag, handAuftrag: handAuftrag, handGut: handGut, handZusammen: handZusammen, rufe: rufe, modelle: modelle, pruefeEine: pruefeEine, pruefeAlle: pruefeAlle, auffrischen: auffrischen, DIENSTE: DIENSTE,
    erkenneLokal: erkenneLokal, pruefeGeraet: pruefeGeraet, lokalHinweis: function () { return hinweisLokal; }, setzeClaude: function (s) { claudeSample = s; },
    webModelle: webModelle, webStarten: webStarten, webEntfernen: webEntfernen, webAuswahl: webAuswahl, webZustand: function () { return web; },
    staerke: staerke, ohneDenken: ohneDenken, VORLAGEN: VORLAGEN, PRIVAT: PRIVAT,
    zuruecksetzen: function () { lokal = []; status = {}; hinweisLokal = ""; claudeSample = null; web.engine = null; web.lib = null; web.laedt = null; web.modell = "";
      E = { persV2: true, persV3: true, frei: false, nurGeraet: false, persoenlich: false, schalter: {}, pin: "", eigene: [], webllm: "", webllmGroesse: "", frisch: {}, neues: [], gesehen: 0 }; frischLaeuft = null; schlicht = {}; taktGut = {}; taktStand = {}; } };
})();
if (typeof module !== "undefined") { module.exports = HWK; }

