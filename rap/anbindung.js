/* Anbindung an die Gehirne (Google Gemini und Dienste im OpenAI-Format) mit Werkzeug-Aufrufen. Stammt aus dem FLINK-BOT-Assistenten. */
(function (w) {
  "use strict";
  var A = { GEM: "https://generativelanguage.googleapis.com/v1beta/models", MAX_SCHRITTE: 8, ERGEBNIS_MAX: 9000 };
  /* ---------- Modelle: nie feste Namen, immer die Liste des Anbieters fragen (Namen ändern sich oft) ---------- */
  A.version = function (name) { var v = String(name).match(/(\d+(?:\.\d+)?)/); return v ? parseFloat(v[1]) : 0; };
  A.rangliste = function (namen) {
    var l = (namen || []).map(function (x) { return String(x).replace(/^models\//, ""); }).filter(function (x) { return !/preview|exp|image|tts|live|audio|embed|aqa|robotics|computer|learnlm/i.test(x); });
    function neu(a, b) { return A.version(b) - A.version(a) || (a < b ? 1 : -1); }
    var flash = l.filter(function (x) { return /^gemini-[\d.]+-flash$/.test(x); }).sort(neu);
    var lite = l.filter(function (x) { return /^gemini-[\d.]+-flash-lite$/.test(x); }).sort(neu);
    var aus = flash.slice(0, 2);
    if (l.indexOf("gemini-flash-latest") >= 0) aus.push("gemini-flash-latest");
    aus = aus.concat(lite.slice(0, 2));
    if (l.indexOf("gemini-flash-lite-latest") >= 0) aus.push("gemini-flash-lite-latest");
    return aus.filter(function (x, i) { return aus.indexOf(x) === i; });
  };
  A.NOTLISTE = ["gemini-flash-latest", "gemini-flash-lite-latest"];

  /* ---------- Werkzeug-Beschreibungen in beide Formate ---------- */
  A.gross = function (s) {
    if (!s || typeof s !== "object") return s;
    var o = Array.isArray(s) ? [] : {};
    for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) o[k] = (k === "type" && typeof s[k] === "string") ? s[k].toUpperCase() : A.gross(s[k]);
    return o;
  };
  A.fuerGemini = function (wz) {
    return Object.keys(wz).map(function (n) { var d = { name: n, description: wz[n].beschreibung }; if (wz[n].parameter) d.parameters = A.gross(wz[n].parameter); return d; });
  };
  A.fuerOffen = function (wz) {
    return Object.keys(wz).map(function (n) { return { type: "function", function: { name: n, description: wz[n].beschreibung, parameters: wz[n].parameter || { type: "object", properties: {} } } }; });
  };

  A.kurz = function (x, max) {
    var t = typeof x === "string" ? x : JSON.stringify(x === undefined ? null : x), m = max || A.ERGEBNIS_MAX;
    return t.length > m ? t.slice(0, m) + "\n… (gekürzt, " + t.length + " Zeichen insgesamt)" : t;
  };

  /* Ein Werkzeug ausführen. Fehler werden zum Ergebnis, nie zum Absturz: das Modell soll daraus lernen und anders weitermachen. */
  A.tun = async function (wz, name, args, o) {
    var d = wz[name];
    if (!d) return "FEHLER: Das Werkzeug „" + name + "“ gibt es nicht. Vorhanden: " + Object.keys(wz).join(", ");
    if (o.anStatus) o.anStatus((d.zeige || name) + " …");
    try {
      var r = await d.lauf(args && typeof args === "object" ? args : {}, o);
      return A.kurz(r === undefined || r === null || r === "" ? "(kein Ergebnis)" : r);
    } catch (e) {
      if (e && e.name === "AbortError") throw e;
      return "FEHLER im Werkzeug " + name + ": " + String(e && e.message || e).slice(0, 300);
    }
  };

  function fehler(text, status) { var f = new Error(text); f.status = status; return f; }
  async function antwortFehler(r, wer) {
    var t = ""; try { t = await r.text(); } catch (e) {}
    var j = {}; try { j = JSON.parse(t); } catch (e) {}
    return fehler((j.error && (j.error.message || j.error)) ? String(j.error.message || j.error).slice(0, 300) : (wer + ": HTTP " + r.status), r.status);
  }

  /* ---------- Gemini: ein Aufruf, Antwort als Strom gelesen ---------- */
  A.sseTeile = function (text) {
    var aus = [];
    String(text).split("\n").forEach(function (z) { z = z.replace(/\r$/, ""); if (z.indexOf("data:") !== 0) return; try { aus.push(JSON.parse(z.slice(5))); } catch (e) {} });
    return aus;
  };
  A.geminiRuf = async function (o, modell, body, anText) {
    var r = await o.fetch(A.GEM + "/" + encodeURIComponent(modell) + ":streamGenerateContent?alt=sse", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": o.key }, body: JSON.stringify(body), signal: o.signal });
    if (!r.ok) throw await antwortFehler(r, "Gemini");
    var teile = [], quellen = [], nutzung = null, text = "", ende = "";
    function nimm(j) {
      var k = (j.candidates || [])[0] || {}; if (k.finishReason) ende = String(k.finishReason);
      if (j.usageMetadata) nutzung = { ein: j.usageMetadata.promptTokenCount || 0, aus: j.usageMetadata.candidatesTokenCount || 0 };
      ((k.content || {}).parts || []).forEach(function (p) {
        teile.push(p);
        if (p.text && !p.thought) { text += p.text; if (anText) anText(text); }
      });
      (((k.groundingMetadata || {}).groundingChunks) || []).forEach(function (x) { if (x.web && x.web.uri && !quellen.some(function (y) { return y.u === x.web.uri; })) quellen.push({ u: x.web.uri, t: x.web.title || "" }); });
    }
    if (r.body && r.body.getReader) {
      var leser = r.body.getReader(), dek = new TextDecoder(), puf = "";
      for (;;) {
        var x = await leser.read();
        if (x.value) puf += dek.decode(x.value, { stream: true });
        var z = puf.split("\n"); puf = z.pop(); A.sseTeile(z.join("\n")).forEach(nimm);
        if (x.done) { A.sseTeile(puf).forEach(nimm); break; }
      }
    } else A.sseTeile(await r.text()).forEach(nimm);
    return { teile: teile, quellen: quellen, nutzung: nutzung, text: text, ende: ende };
  };

  /* ---------- Ersatz: Anbieter mit OpenAI-Format (OpenRouter gratis, Groq) ---------- */
  A.offenLauf = async function (o, x) {
    var wz = o.werkzeuge, schritte = [], nutzung = { ein: 0, aus: 0 };
    var msgs = [{ role: "system", content: o.system }].concat(o.verlauf.map(function (m) { return { role: m.r === "user" ? "user" : "assistant", content: String(m.t || "") }; }));
    for (var schritt = 0; ; schritt++) {
      var letzter = schritt >= (o.maxSchritte || A.MAX_SCHRITTE), body = { model: x.modell, messages: msgs, temperature: 0.4 };
      if (!letzter && !o.ohneWerkzeuge && Object.keys(wz).length) body.tools = A.fuerOffen(wz);
      o.zaehler.anfragen++;
      var r = await o.fetch(x.base + "/chat/completions", { method: "POST", headers: { "Authorization": "Bearer " + x.key, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: o.signal });
      if (!r.ok) throw await antwortFehler(r, x.name);
      var j = await r.json(), m = ((j.choices || [])[0] || {}).message || {}, rufe = m.tool_calls || [];
      if (j.usage) { nutzung.ein += j.usage.prompt_tokens || 0; nutzung.aus += j.usage.completion_tokens || 0; }
      if (!rufe.length || letzter) {
        var t = String(m.content || ""); if (!t.trim()) throw fehler(x.name + ": leere Antwort", 0);
        if (o.anText) o.anText(t);
        return { text: t, quellen: [], schritte: schritte, modell: j.model || x.modell, anbieter: x.id, nutzung: nutzung };
      }
      msgs.push({ role: "assistant", content: m.content || "", tool_calls: rufe });
      for (var i = 0; i < rufe.length; i++) {
        var f = rufe[i].function || {}, args = {}; try { args = JSON.parse(f.arguments || "{}"); } catch (e) {}
        var erg = await A.tun(wz, f.name, args, o);
        schritte.push((wz[f.name] && wz[f.name].kurz) || f.name);
        msgs.push({ role: "tool", tool_call_id: rufe[i].id, content: erg });
      }
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = A; else w.FBAs = A;
})(typeof window !== "undefined" ? window : globalThis);
