/* FLINK-BOT Gehirn-Sammlung: Handy-Gehirne Stück für Stück herunterladen.
   Jedes Stück einzeln, mit Wiederholung und Stillstand-Wächter. Fertige Stücke bleiben gespeichert, ein Abbruch kostet nichts.
   Lädt auch die kleinen Begleitdateien (Einstellungen, Wörterbuch, Programmteil), damit das Gehirn danach ohne Internet startet.
   Gleiche Speicherorte und Adressen wie das Handy-KI-Programm (WebLLM 0.2.89).
   Browser: window.FBSammlung. Node (nur die reine Logik): module.exports. */
(function (root, fabrik) {
  var F = fabrik();
  if (typeof module === "object" && module.exports) module.exports = F; else root.FBSammlung = F;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var F = { version: "1.0" };
  F.MODELLE = [
    { id: "gemma-4-E2B-it-q4f16_1-MLC", name: "Gemma 4 E2B", von: "Google", mb: 3387, kann: "Gespräch und Deutsch · lief schon auf deinem iPhone" },
    { id: "Qwen3.5-4B-q4f16_1-MLC", name: "Qwen 3.5 · 4 B", von: "Alibaba", mb: 3868, kann: "stark im Denken · groß, kann abstürzen" },
    { id: "Ministral-3-3B-Instruct-2512-BF16-q4f16_1-MLC", name: "Ministral 3 · 3 B", von: "Mistral", mb: 2864, kann: "Allrounder" },
    { id: "Qwen3.5-2B-q4f16_1-MLC", name: "Qwen 3.5 · 2 B", von: "Alibaba", mb: 2245, kann: "Denken, kleiner" },
    { id: "Hermes-3-Llama-3.2-3B-q4f16_1-MLC", name: "Hermes 3 · 3 B", von: "Nous Research", mb: 2264, kann: "Allrounder" },
    { id: "LFM2.5-1.2B-Instruct-q4f16_1-MLC", name: "LFM 2.5 · 1,2 B", von: "Liquid AI", mb: 1001, kann: "sehr schnell, kurze Antworten" },
    { id: "LFM3-1.7B-q4f16_1-MLC", name: "LFM 3 · 1,7 B", von: "Liquid AI", mb: 991, kann: "neu, schnell und klein" },
    { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", name: "Qwen 2.5 · 1,5 B", von: "Alibaba", mb: 1630, kann: "klein und sicher" },
    { id: "Qwen3.5-0.8B-q4f16_1-MLC", name: "Qwen 3.5 · 0,8 B", von: "Alibaba", mb: 1629, kann: "winzig, für den Notfall" }
  ];
  /* Gleiche Regel wie WebLLM (cleanModelUrl) */
  F.basis = function (url) {
    url = String(url || ""); url += /\/$/.test(url) ? "" : "/";
    if (!/.+\/resolve\/.+\//.test(url)) url += "resolve/main/";
    return new URL(url).href;
  };
  /* Ist dieses Gehirn hier schon einmal beim Laden abgestürzt? (gilt 7 Tage, je Umgebung; zweimal überall) */
  F.abgestuerzt = function (absturz, id, umgebung, jetzt) {
    var a = absturz && absturz[id]; if (!a) return false;
    if ((jetzt || Date.now()) - (a.zeit || 0) > 7 * 864e5) return false;
    return !a.umgebung || a.umgebung === umgebung || (a.n || 0) >= 2;
  };
  /* Welches Gehirn nimmt FLINK-BOT ohne Internet? Wunsch zuerst, sonst das beste vorhandene, das nicht abstürzt. */
  F.handyWahl = function (vorhanden, o) {
    o = o || {}; vorhanden = vorhanden || [];
    var reihe = (o.wunsch ? [o.wunsch] : []).concat(F.MODELLE.map(function (m) { return m.id; }));
    for (var i = 0; i < reihe.length; i++) if (vorhanden.indexOf(reihe[i]) >= 0 && !F.abgestuerzt(o.absturz, reihe[i], o.umgebung, o.jetzt)) return reihe[i];
    return null;
  };
  F.absturzBuchen = function (absturz, flagge) {
    absturz = (absturz && typeof absturz === "object") ? absturz : {};
    if (!flagge || !flagge.modell) return absturz;
    var alt = absturz[flagge.modell] || {};
    absturz[flagge.modell] = { zeit: flagge.zeit || Date.now(), umgebung: flagge.umgebung || "", n: (alt.n || 0) + 1 };
    return absturz;
  };

  function warte(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* K60: Das Handy-KI-Programm kennt LFM3 noch nicht. Gewichte und Programmteil gibt es beim selben Anbieter, also tragen wir es nach. */
  F.erweitern = function (webllm) {
    var l = webllm && webllm.prebuiltAppConfig && webllm.prebuiltAppConfig.model_list, neu = "LFM3-1.7B-q4f16_1-MLC"; if (!l || l.some(function (m) { return m.model_id === neu; })) return webllm;
    var v = l.filter(function (m) { return m.model_id === "LFM2.5-1.2B-Instruct-q4f16_1-MLC"; })[0]; if (!v) return webllm;
    l.push(Object.assign({}, v, { model: "https://huggingface.co/mlc-ai/" + neu, model_id: neu, model_lib: v.model_lib.replace(/[^/]+$/, "LFM3-1.7B-q4f16_1_cs256-webgpu.wasm"), vram_required_MB: 1400 })); return webllm;
  };
  F.eintrag = function (webllm, id) {
    F.erweitern(webllm);
    var r = webllm.prebuiltAppConfig.model_list.filter(function (m) { return m.model_id === id; })[0];
    if (!r) throw new Error("Gehirn " + id + " unbekannt");
    return r;
  };
  function angehalten() { var s = new Error("angehalten"); s.angehalten = true; return s; }
  /* Ein Stück holen: 45 Sekunden ohne neue Daten = neuer Anlauf; bis zu „versuche“ Anläufe */
  F.holen = async function (cache, url, versuche, melde, stopp) {
    for (var v = 1; v <= versuche; v++) {
      if (stopp && stopp()) throw angehalten();
      var ctl = new AbortController(), uhr = null, zuletzt = Date.now();
      try {
        if (typeof navigator !== "undefined" && navigator.onLine === false) { if (melde) melde({ text: "Keine Verbindung. Ich warte auf Internet …" }); await warte(3000); }
        uhr = setInterval(function () { if (Date.now() - zuletzt > 45000) ctl.abort(); }, 5000);
        var r = await fetch(url, { signal: ctl.signal });
        if (!r.ok) { var f = new Error("HTTP " + r.status); f.status = r.status; throw f; }
        var teile = [], n = 0, leser = r.body && r.body.getReader ? r.body.getReader() : null;
        if (leser) {
          for (;;) {
            var x = await leser.read(); if (x.done) break;
            zuletzt = Date.now(); teile.push(x.value); n += x.value.byteLength;
            if (melde) melde({ bytes: n });
            if (stopp && stopp()) { ctl.abort(); throw angehalten(); }
          }
        } else { var ab = await r.arrayBuffer(); teile.push(new Uint8Array(ab)); n = ab.byteLength; }
        clearInterval(uhr); uhr = null;
        await cache.put(new Request(url), new Response(new Blob(teile), { headers: { "content-type": r.headers.get("content-type") || "application/octet-stream" } }));
        return n;
      } catch (e) {
        if (uhr) clearInterval(uhr);
        if (e && e.angehalten) throw e;
        if (e && (e.status === 401 || e.status === 403 || e.status === 404)) throw e;
        if (v === versuche) throw e;
        if (melde) melde({ text: "Verbindung hakt (Versuch " + v + " von " + versuche + "). Gleich nochmal …" });
        await warte(Math.min(15000, 1500 * v));
      }
    }
  };
  /* Ein ganzes Gehirn: Einstellungen, Stückliste, alle Stücke, Wörterbuch, Programmteil */
  F.laden = async function (webllm, id, melde, stopp) {
    var rec = F.eintrag(webllm, id), basis = F.basis(rec.model);
    var mc = await caches.open("webllm/model"), cc = await caches.open("webllm/config"), wc = await caches.open("webllm/wasm");
    var sicher = async function (cache, url, n) { var da = await cache.match(new Request(url)); if (da) return da; await F.holen(cache, url, n || 8, null, stopp); return cache.match(new Request(url)); };
    if (melde) melde({ text: "Bereite vor …" });
    var cfg = await (await sicher(cc, basis + "mlc-chat-config.json")).json();
    if (rec.model_manifest) await sicher(cc, new URL(rec.model_manifest, basis).href);
    var liste = ((await (await sicher(mc, basis + "tensor-cache.json")).json()).records) || [], urls = [];
    liste.forEach(function (x) { var u = new URL(x.dataPath, basis).href; if (urls.indexOf(u) < 0) urls.push(u); });
    var vorhanden = {}; (await mc.keys()).forEach(function (r) { vorhanden[r.url] = 1; });
    var fertig = 0, neu = 0, gesamt = urls.length + 2;
    for (var i = 0; i < urls.length; i++) {
      if (vorhanden[urls[i]]) { fertig++; continue; }
      var stueck = fertig + 1;
      neu += await F.holen(mc, urls[i], 12, function (p) { if (melde) melde({ text: p.text, stueck: stueck, von: urls.length, bytes: p.bytes, anteil: fertig / gesamt }); }, stopp);
      fertig++;
      if (melde) melde({ text: "Stück " + fertig + " von " + urls.length + " gespeichert (" + Math.round(neu / 1048576) + " MB neu).", anteil: fertig / gesamt });
    }
    var tf = cfg.tokenizer_files || [], tok = tf.indexOf("tokenizer.json") >= 0 ? "tokenizer.json" : tf.indexOf("tokenizer.model") >= 0 ? "tokenizer.model" : null;
    if (tok) await sicher(mc, new URL(tok, basis).href);
    if (/^https?:/.test(rec.model_lib || "")) await sicher(wc, rec.model_lib);
    if (melde) melde({ text: "Fertig ✓", anteil: 1 });
    try { var s = JSON.parse(localStorage.getItem("fb_sammlung") || "{}"); s[id] = { fertig: Date.now() }; localStorage.setItem("fb_sammlung", JSON.stringify(s)); } catch (e) {}
    return { stuecke: urls.length, neuMB: Math.round(neu / 1048576) };
  };
  /* Stand je Gehirn: bereit (auch ohne Internet), fast (Stücke da, kleine Dateien fehlen), teil, fehlt */
  F.status = async function (webllm, ids) {
    var aus = {}, M = {}, C = {}, W = {}, mc = await caches.open("webllm/model");
    (await mc.keys()).forEach(function (r) { M[r.url] = 1; });
    (await (await caches.open("webllm/config")).keys()).forEach(function (r) { C[r.url] = 1; });
    (await (await caches.open("webllm/wasm")).keys()).forEach(function (r) { W[r.url] = 1; });
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], rec, b;
      try { rec = F.eintrag(webllm, id); b = F.basis(rec.model); } catch (e) { aus[id] = { stand: "unbekannt", anteil: 0, da: 0, von: 0 }; continue; }
      if (!M[b + "tensor-cache.json"]) { aus[id] = { stand: "fehlt", anteil: 0, da: 0, von: 0 }; continue; }
      var liste = []; try { liste = (await (await mc.match(new Request(b + "tensor-cache.json"))).json()).records || []; } catch (e) {}
      var urls = []; liste.forEach(function (x) { var u = new URL(x.dataPath, b).href; if (urls.indexOf(u) < 0) urls.push(u); });
      var da = urls.filter(function (u) { return M[u]; }).length, komplett = urls.length > 0 && da === urls.length;
      var klein = !!C[b + "mlc-chat-config.json"] && (!/^https?:/.test(rec.model_lib || "") || !!W[rec.model_lib]) && (!!M[b + "tokenizer.json"] || !!M[b + "tokenizer.model"]);
      aus[id] = { stand: komplett && klein ? "bereit" : komplett ? "fast" : da ? "teil" : "fehlt", anteil: urls.length ? da / urls.length : 0, da: da, von: urls.length };
    }
    return aus;
  };
  F.wach = async function () { try { if (navigator.wakeLock && navigator.wakeLock.request) return await navigator.wakeLock.request("screen"); } catch (e) {} return null; };
  F.dauerhaft = async function () { try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) {} return false; };
  F.platz = async function () { try { if (navigator.storage && navigator.storage.estimate) { var e = await navigator.storage.estimate(); return { belegt: e.usage || 0, gesamt: e.quota || 0 }; } } catch (e) {} return null; };
  return F;
});
