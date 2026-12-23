/* Das Gehirn der Rap-Maschine. Reihenfolge: Google-Schlüssel, OpenRouter (Anmeldung mit einem Tipp), Groq, zuletzt freie Dienste ohne Konto (nur nach Zustimmung).
   Die Schlüssel bleiben im Browser und gehen nur an den jeweiligen Anbieter. Aufruf: Hirn.ruf(auftrag, {tools, signal}) → {text, modell} */
(function (w) {
  "use strict";
  var A = w.FBAs, H = {}, liste = null, voll = {};
  var lies = function (k) { try { var v = localStorage.getItem(k); if (v === null) return ""; try { v = JSON.parse(v); } catch (e) { } return typeof v === "string" ? v.trim() : ""; } catch (e) { return ""; } };
  H.google = function () { return lies("fb_key") || lies("rt_key"); };
  H.andere = function () { return [{ id: "openrouter", name: "OpenRouter", sp: "fb_key_or", base: "https://openrouter.ai/api/v1", modell: "openrouter/free" }, { id: "groq", name: "Groq", sp: "fb_key_groq", base: "https://api.groq.com/openai/v1" }].map(function (x) { x.key = lies(x.sp); return x; }).filter(function (x) { return x.key; }); };
  H.da = function () { return !!(H.google() || H.andere().length || H.frei()); };
  H.setze = function (k, v) { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) { } H.neu(); };
  H.frei = function () { return lies("rap_frei") === "ja"; };
  H.name = function () { return H.google() ? "Google Gemini" : (H.andere()[0] || {}).name || (H.frei() ? "Freie Dienste ohne Konto" : ""); };
  /* Anmeldung bei OpenRouter (PKCE, ohne eigenen Server): Der Zugang landet nur in diesem Browser */
  var b64 = function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  H.anmelden = async function () { var r = new Uint8Array(32); crypto.getRandomValues(r); var v = b64(r); localStorage.setItem("rap_pkce", JSON.stringify(v)); location.href = "https://openrouter.ai/auth?callback_url=" + encodeURIComponent(location.origin + location.pathname) + "&code_challenge=" + b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))) + "&code_challenge_method=S256"; };
  H.zurueck = async function () {
    var m = /[?&]code=([^&#]+)/.exec(location.search); if (!m) return null; var v = lies("rap_pkce"); history.replaceState(null, "", location.pathname); if (!v) return "Die Anmeldung kam in einem anderen Fenster an. Tippe hier bitte noch einmal auf „Anmelden“.";
    localStorage.removeItem("rap_pkce"); try { var r = await fetch("https://openrouter.ai/api/v1/auth/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: decodeURIComponent(m[1]), code_verifier: v, code_challenge_method: "S256" }) }), j = await r.json(); if (!j.key) throw 0; H.setze("fb_key_or", j.key); return "Verbunden. Du kannst jetzt Reime erfinden lassen."; } catch (e) { return "Die Anmeldung hat nicht geklappt. Versuch es bitte noch einmal."; }
  };
  var FREI = [{ id: "ovh", name: "OVHcloud", base: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1", modelle: ["gpt-oss-120b", "Meta-Llama-3_3-70B-Instruct", "Mistral-Small-3.2-24B-Instruct-2506"] }, { id: "pollinations", name: "Pollinations", base: "https://text.pollinations.ai/openai", modelle: ["openai-fast"] }];
  /* Für Gehirne ohne Werkzeuge: fragen, das Ohr prüfen lassen, Urteil zurückgeben, einmal nachbessern lassen */
  async function schlicht(o, x, modell, auftrag, tools) {
    var msgs = [{ role: "user", content: auftrag + (tools.length ? "\n\nWICHTIG: Du hast hier keine Werkzeuge. Antworte sofort mit dem JSON. Danach bekommst du das Urteil des Ohrs und darfst einmal nachbessern." : "") }], text = "";
    for (var i = 0; i < 2; i++) {
      var r = await o.fetch(x.base + "/chat/completions", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, x.key ? { Authorization: "Bearer " + x.key } : {}), body: JSON.stringify({ model: modell, messages: msgs, temperature: 0.9 }), signal: o.signal });
      if (!r.ok) { var f = new Error("HTTP " + r.status); f.status = r.status; if (text) return { text: text, modell: modell }; throw f; }
      var j = await r.json(), neu = String((((j.choices || [])[0] || {}).message || {}).content || "").replace(/<think>[\s\S]*?<\/think>/g, ""); if (!neu.trim()) { if (text) break; throw new Error("Leere Antwort"); } text = neu;
      if (!tools.length || i) break; var g = w.Gehirn.json(text), w0 = tools[0], e = w0.name === "ohr" ? { vorschlaege: g && g.beste || w.Gehirn.zeilenAus(text) } : { zeilen: g && g.zeilen || [] };
      msgs.push({ role: "assistant", content: text }, { role: "user", content: "URTEIL DES OHRS:\n" + w0.execute(e) + "\n\nErsetze alles mit NEIN durch bessere Einfälle. Antworte wieder nur mit JSON in derselben Form." });
    }
    return { text: text, modell: modell };
  }
  var fehler = function (code, t) { var e = new Error(t || code); e.code = code; return e; };
  var weg = function (e, s) { return (e && e.name === "AbortError") || (s && s.aborted); };
  var falsch = function (e) { return e.status === 401 || e.status === 403 || (e.status === 400 && /API key/i.test(e.message)); };

  async function modelle(o) {
    if (liste) return liste;
    var r = await o.fetch(A.GEM + "?pageSize=200", { headers: { "x-goog-api-key": o.key }, signal: o.signal });
    if (!r.ok) { var t = ""; try { t = (await r.json()).error.message; } catch (e) { } var f = new Error(t || "HTTP " + r.status); f.status = r.status; if (falsch(f)) throw f; return A.NOTLISTE; }
    var j = await r.json(), l = A.rangliste((j.models || []).filter(function (m) { return !m.supportedGenerationMethods || m.supportedGenerationMethods.indexOf("generateContent") >= 0; }).map(function (m) { return m.name; }));
    return (liste = l.length ? l : A.NOTLISTE);
  }
  /* Ein Modell: denken, Ohr fragen, nachbessern, bis die fertige Antwort da ist */
  async function google(o, modell, auftrag) {
    var c = [{ role: "user", parts: [{ text: auftrag }] }];
    for (var i = 0; i < 7; i++) {
      var b = { contents: c, generationConfig: { temperature: 1 } };
      if (!Object.keys(o.werkzeuge).length) { /* nur Text, ohne Ohr */ } else if (i < 6) b.tools = [{ functionDeclarations: A.fuerGemini(o.werkzeuge) }]; else c.push({ role: "user", parts: [{ text: "Genug geprüft. Antworte jetzt mit dem JSON." }] });
      var e = await A.geminiRuf(o, modell, b), rufe = e.teile.filter(function (p) { return p.functionCall; });
      if (!rufe.length) { if (!e.text.trim()) throw new Error("Leere Antwort"); return { text: e.text, modell: modell }; }
      c.push({ role: "model", parts: e.teile }); var antw = [];
      for (var k = 0; k < rufe.length; k++) { var f = rufe[k].functionCall, x = { name: f.name, response: { result: await A.tun(o.werkzeuge, f.name, f.args, o) } }; if (f.id) x.id = f.id; antw.push({ functionResponse: x }); }
      c.push({ role: "user", parts: antw });
    }
    throw new Error("Keine Antwort");
  }
  H.ruf = async function (auftrag, op) {
    if (!H.da()) throw fehler("kein_schluessel");
    var wz = {}, letzter = null, limit = false; (op.tools || []).forEach(function (t) { wz[t.name] = { beschreibung: t.description, parameter: t.inputSchema, lauf: function (a) { return t.execute(a); } }; });
    var o = { fetch: w.fetch.bind(w), key: H.google(), signal: op.signal, werkzeuge: wz, zaehler: { anfragen: 0 }, maxSchritte: 6 };
    if (o.key) try {
      var l = await modelle(o);
      for (var i = 0; i < l.length; i++) {
        if (voll[l[i]] > Date.now()) { limit = true; continue; }
        try { return await google(o, l[i], auftrag); }
        catch (e) { if (weg(e, op.signal) || falsch(e)) throw e; letzter = e; if (e.status === 429) { limit = true; voll[l[i]] = Date.now() + (/per day|daily|PerDay/i.test(e.message) ? 36e5 : 6e4); } }
      }
    } catch (e) { if (weg(e, op.signal)) throw e; letzter = e; }
    var x = H.andere();
    for (var n = 0; n < x.length; n++) try {
      if (!x[n].modell) { var r = await o.fetch(x[n].base + "/models", { headers: { Authorization: "Bearer " + x[n].key }, signal: op.signal }), g = r.ok ? ((await r.json()).data || []).map(function (m) { return m.id; }).filter(function (m) { return !/whisper|tts|guard|embed|vision/i.test(m); }).sort(function (a, b) { return (/120b|70b/.test(b) ? 1 : 0) - (/120b|70b/.test(a) ? 1 : 0); }) : []; if (!g.length) continue; x[n].modell = g[0]; }
      try { return await A.offenLauf(Object.assign({}, o, { system: "Du bist ein deutscher Rap-Texter.", verlauf: [{ r: "user", t: auftrag }] }), x[n]); } catch (e) { if (weg(e, op.signal) || e.status === 401 || e.status === 403 || e.status === 429) throw e; return await schlicht(o, x[n], x[n].modell, auftrag, op.tools || []); }
    } catch (e) { if (weg(e, op.signal)) throw e; letzter = e; if (e.status === 429) limit = true; }
    if (H.frei()) for (var d = 0; d < FREI.length; d++) for (var q = 0; q < FREI[d].modelle.length; q++) { try { var a = await schlicht(o, FREI[d], FREI[d].modelle[q], auftrag, op.tools || []); a.name = FREI[d].name; return a; } catch (e) { if (weg(e, op.signal)) throw e; letzter = letzter || e; if (e.status === 429) limit = true; if (!e.status || e.status === 401 || e.status === 403) break; } }
    throw fehler(letzter && falsch(letzter) ? "schluessel_falsch" : limit ? "voll" : "fehler", letzter && letzter.message);
  };
  H.neu = function () { liste = null; voll = {}; };
  w.Hirn = H;
})(typeof window !== "undefined" ? window : globalThis);
