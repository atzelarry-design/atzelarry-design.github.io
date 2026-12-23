/* FLINK-BOT Schleuse 1.1 (POCKET P03 / AEGIS): schwärzt Privates, bevor Text an Cloud-Gehirne geht, und setzt es danach wieder ein.
   Reine Logik, läuft auf dem Handy, ohne Netz. Grenze: Namen ohne Sperrwort erkennt sie nicht sicher. Browser: FBSchleuse. Node: module.exports.
   1.1: Hülle um fetch – nur KI-Aufrufe (Gemini, OpenRouter, Groq, OpenAI, Anthropic) werden geschwärzt, Antworten zurückgesetzt, Ampel gemeldet.
   Sperrwörter und Karte bleiben im Speicher des Handys, nie im Repo, Funk oder Netz. */
(function (root, f) { var S = f(); if (typeof module === "object" && module.exports) module.exports = S; else root.FBSchleuse = S; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var S = { version: "1.1" };
  var MUSTER = [
    ["SCHLUESSEL", /AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|gsk_[A-Za-z0-9]{16,}|ya29\.[A-Za-z0-9_\-]{20,}/g],
    ["MAIL", /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g],
    ["IBAN", /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,4})?\b/g],
    ["KARTE", /\b(?:\d[ \-]?){13,19}\b/g],
    ["TEL", /(?:\+|\b00)\d{1,3}[\s\-\/]?\(?\d{2,5}\)?[\s\-\/]?\d{3,}(?:[\s\-]?\d{2,})*|\b0\d{2,5}[\s\-\/]?\d{4,}(?:[\s\-]?\d{2,})*/g]
  ];
  /* Muster als Text (für die Kurzbefehle auf dem iPhone, kurzbefehle.md; ein Test hält beide gleich). */
  S.muster = function () { return MUSTER.map(function (m) { return [m[0], m[1].source]; }); };
  function esc(w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function sperrListe(sperr) {
    if (typeof sperr === "string") sperr = sperr.split(/[\n,;]+/);
    return (sperr || []).map(function (w) { return String(w || "").trim(); }).filter(function (w) { return w.length > 1; });
  }
  /* sperr: eigene Sperrwörter (nur lokal). karte (optional): bestehende Karte weiterführen – gleicher Wert bleibt gleicher Platzhalter.
     Rückgabe: Text mit Platzhaltern [MAIL_1] … und die Karte zum Zurücksetzen. */
  S.schwaerzen = function (text, sperr, karte) {
    var t = String(text || ""), k = karte || {}, liste = MUSTER.slice(), neu = 0;
    sperrListe(sperr).forEach(function (w) { liste.push(["PRIVAT", new RegExp(esc(w), "gi")]); });
    liste.forEach(function (m) {
      t = t.replace(m[1], function (x) {
        for (var p in k) if (k[p] === x) { neu++; return p; }
        var n = 1; while (k["[" + m[0] + "_" + n + "]"] !== undefined) n++;
        var q = "[" + m[0] + "_" + n + "]"; k[q] = x; neu++; return q;
      });
    });
    return { text: t, karte: k, n: neu, ampel: neu ? "🟡" : "🟢" };
  };
  S.zurueck = function (text, karte) { var t = String(text || ""); Object.keys(karte || {}).forEach(function (p) { t = t.split(p).join(karte[p]); }); return t; };
  /* Zurücksetzen in JSON-Text: Wert JSON-sicher einsetzen (Anführungszeichen, Backslash). */
  S.zurueckJson = function (text, karte) { var t = String(text || ""); Object.keys(karte || {}).forEach(function (p) { t = t.split(p).join(JSON.stringify(karte[p]).slice(1, -1)); }); return t; };
  /* Privat: ja geht nie an Cloud-Gehirne. */
  S.darfInsNetz = function (kopf) { return !/^\s*ja\b/i.test(String((kopf || {}).privat || "")); };

  /* Welche Aufrufe gehen an ein Cloud-Gehirn? Nur POST an bekannte KI-Endpunkte. Drive, Wikipedia, Listen der Modelle: nicht. */
  var KI = /^https:\/\/(?:generativelanguage\.googleapis\.com\/v1beta\/models\/[^/?]+:(?:streamGenerateContent|generateContent)|openrouter\.ai\/api\/v1\/chat\/completions|api\.groq\.com\/openai\/v1\/chat\/completions|api\.openai\.com\/v1\/chat\/completions|api\.anthropic\.com\/v1\/messages)(?:[?#]|$)/;
  S.istKi = function (url, opt) { return KI.test(String(url || "")) && String((opt || {}).method || "GET").toUpperCase() === "POST"; };
  /* Alle Texte in einem Anfrage-Objekt schwärzen. Bilder (inline_data, image_url) und Felder wie model bleiben unberührt. */
  var LASSEN = { model: 1, role: 1, mime_type: 1, mimeType: 1, inline_data: 1, inlineData: 1, image_url: 1, type: 1 };
  S.schwaerzenTief = function (obj, sperr, karte) {
    var k = karte || {}, zahl = 0;
    function gehe(x, schl) {
      if (typeof x === "string") { var r = S.schwaerzen(x, sperr, k); zahl += r.n; return r.text; }
      if (Array.isArray(x)) return x.map(function (y) { return gehe(y, schl); });
      if (x && typeof x === "object") { var o = {}; Object.keys(x).forEach(function (s) { o[s] = LASSEN[s] ? x[s] : gehe(x[s], s); }); return o; }
      return x;
    }
    return { obj: gehe(obj), karte: k, n: zahl, ampel: zahl ? "🟡" : "🟢" };
  };
  /* Antwort zurücksetzen. Strom (SSE): Zeile für Zeile. Ein Platzhalter, der im Strom zerteilt ankommt, bleibt als Platzhalter sichtbar
     (sicher, nur unschön) – darum setzt die App den fertigen Text zusätzlich mit S.zurueck zurück. */
  function antwortZurueck(r, karte) {
    if (!r || !Object.keys(karte).length || typeof Response === "undefined") return r;
    var art = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
    var init = { status: r.status, statusText: r.statusText, headers: r.headers };
    if (/event-stream/i.test(art) && r.body && typeof TransformStream !== "undefined" && typeof TextDecoder !== "undefined") {
      var dek = new TextDecoder(), enk = new TextEncoder(), rest = "";
      var tr = new TransformStream({
        transform: function (teil, ctl) { rest += dek.decode(teil, { stream: true }); var z = rest.split("\n"); rest = z.pop(); if (z.length) ctl.enqueue(enk.encode(z.map(function (x) { return S.zurueckJson(x, karte); }).join("\n") + "\n")); },
        flush: function (ctl) { rest += dek.decode(); if (rest) ctl.enqueue(enk.encode(S.zurueckJson(rest, karte))); }
      });
      return new Response(r.body.pipeThrough(tr), init);
    }
    return r.text().then(function (t) { return new Response(S.zurueckJson(t, karte), init); });
  }
  /* huelle(fetch, holeSperr, karte, ampel): gibt ein fetch zurück, das KI-Aufrufe vorher schwärzt und die Antwort zurücksetzt.
     holeSperr() liefert die Sperrwörter (aus localStorage), ampel(n, url) meldet, wie viel geschwärzt wurde. Fehler in der Schleuse
     schicken nie ungeschwärzt los: dann wird der Aufruf abgebrochen. */
  S.huelle = function (rohFetch, holeSperr, karte, ampel) {
    var k = karte || {};
    return function (url, opt) {
      if (!S.istKi(url, opt) || typeof (opt || {}).body !== "string") return rohFetch(url, opt);
      var neu, n;
      try {
        var r = S.schwaerzenTief(JSON.parse(opt.body), holeSperr ? holeSperr() : [], k);
        neu = Object.assign({}, opt, { body: JSON.stringify(r.obj) }); n = r.n;
      } catch (e) { return Promise.reject(new Error("Schleuse: Anfrage nicht geschwärzt, darum nicht gesendet")); }
      try { if (ampel) ampel(n, url); } catch (e) {}
      return rohFetch(url, neu).then(function (antwort) { return n || Object.keys(k).length ? antwortZurueck(antwort, k) : antwort; });
    };
  };
  return S;
});
