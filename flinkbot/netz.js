/* Boten (7.2): echte Web-Suchmaschinen, die KIs ausdrücklich ohne Konto hereinlassen, und ein Lesedienst, der viele Seiten in einem Aufruf öffnet.
   Der Bote besucht die Seite, das Handy bekommt nur den Text: keine Werbung, keine Cookies. Sagt ein Dienst „Limit“, ist Pause. Keine wechselnden Adressen, keine Umgehung von Sperren. */
(function (w) {
  "use strict";
  var N = {};
  N.DIENSTE = {
    parallel: { name: "Parallel", u: "https://mcp.parallel.ai/mcp", such: function (z, q) { return ["web_search", { objective: z, search_queries: q }]; } },
    exa: { name: "Exa", u: "https://mcp.exa.ai/mcp", such: function (z) { return ["web_search_exa", { query: z, objective: z, numResults: 6 }]; }, lies: function (u) { return ["web_fetch_exa", { urls: u, maxCharacters: 9000 }]; } }
  };
  /* Antwort kommt als JSON oder als Ereignisstrom. Fehler und Werbehinweise werden nie als Inhalt weitergereicht */
  N.auspacken = function (t) { var d = String(t || "").split("\n").filter(function (z) { return z.indexOf("data:") === 0; }).map(function (z) { return z.slice(5); }).join("\n"), j = JSON.parse(d || t), r = j.result || {}; if (j.error || r.isError) { var f = new Error(String((j.error || {}).message || ((r.content || [])[0] || {}).text || "Fehler").slice(0, 160)); if (/limit|quota|too many/i.test(f.message)) f.status = 429; throw f; } return (r.content || []).map(function (x) { return x.text || ""; }).join("\n"); };
  N.lesen = function (k, t) {
    if (k === "parallel") { var j = JSON.parse(t); return (j.results || []).map(function (x) { var e = (x.excerpts || []).join("\n"); return { t: x.title || x.url, u: x.url, x: e.replace(/\s+/g, " ").slice(0, 260), voll: e.slice(0, 9000), j: String(x.publish_date || "").slice(0, 4) }; }).filter(gut); }
    var l = [], re = /(?:^|\n)Title: (.*)\nURL: (\S+)\n([\s\S]*?)(?=\nTitle: .*\nURL: |$)/g, m; while ((m = re.exec(t))) { var p = (m[3].match(/^Published: (\d{4})/m) || [])[1] || "", b = m[3].replace(/^(Published|Author|Highlights|Text):.*$/gm, "").trim(); l.push({ t: m[1].trim() || m[2], u: m[2], x: b.replace(/\s+/g, " ").slice(0, 260), voll: b.slice(0, 9000), j: p }); } return l.filter(gut);
  };
  function gut(x) { return /^https?:\/\//.test(x.u || "") && x.voll.length > 80; }
  /* Mehrere Seiten in einer Antwort: Adresse → Text */
  N.seiten = function (t) { var o = {}, st = String(t || "").split(/(?:^|\n)(?=# .*\nURL: https?:)/); st.forEach(function (s) { var m = s.match(/^# .*\nURL: (\S+)\n([\s\S]*)$/); if (m && m[2].length > 80) o[m[1]] = m[2].replace(/^Published:.*$/m, "").trim(); }); return o; };
  /* So reden die Gehirne untereinander und mit anderen KIs */
  N.KNAPP = "You are one organ of a multi-model system. Another AI reads your output, no human does. No greeting, no intro, no closing, no repetition. Findings as dense short lines. Finished texts, letters or apps meant for a person: complete and in the language of the task. Mark anything unverified with (?). Never invent facts, numbers, quotes or links.";
  if (typeof module !== "undefined" && module.exports) { module.exports = N; return; } w.FBNetz = N;
})(typeof window !== "undefined" ? window : this);

function netzPause(k){ var p = lies("fb_netz", {})[k]; return !!(p && p.bis > Date.now()); }
function netzRuf(k, wahl, sig, ms){
  var d = FBNetz.DIENSTE[k]; if(!navigator.onLine || netzPause(k)) return Promise.reject(new Error("Pause")); var c = new AbortController(), uhr = setTimeout(function(){ c.abort(); }, ms || 12000), ab = function(){ c.abort(); }; if(sig) sig.addEventListener("abort", ab);
  return fetch(d.u, {method: "POST", credentials: "omit", referrerPolicy: "no-referrer", headers: {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}, body: JSON.stringify({jsonrpc: "2.0", id: 1, method: "tools/call", params: {name: wahl[0], arguments: wahl[1]}}), signal: c.signal}).then(function(r){ if(!r.ok){ var f = new Error("Antwort " + r.status); f.status = r.status; throw f; } return r.text(); }).then(FBNetz.auspacken).catch(function(e){ if(e && e.status === 429){ var p = lies("fb_netz", {}); p[k] = {bis: Date.now() + 20 * 60000}; schreib("fb_netz", p); } throw e; }).finally(function(){ clearTimeout(uhr); if(sig) sig.removeEventListener("abort", ab); });
}
/* Alle Suchmaschinen gleichzeitig: ergibt Listen wie die offenen Suchdienste */
function netzSuche(ziel, woerter, sig){ var z = ziel.replace(/\s+/g, " ").slice(0, 300), q = woerter.map(function(x){ return x.replace(/["„“]/g, "").trim().slice(0, 80); }).filter(Boolean).slice(0, 3); return Promise.all(Object.keys(FBNetz.DIENSTE).map(function(k){ var d = FBNetz.DIENSTE[k]; return netzRuf(k, d.such(z, q.length ? q : [z.slice(0, 80)]), sig).then(function(t){ return {name: d.name, treffer: FBNetz.lesen(k, t)}; }).catch(function(){ return {name: d.name, treffer: [], aus: true}; }); })); }
function netzLesen(urls, sig){ return urls.length ? netzRuf("exa", FBNetz.DIENSTE.exa.lies(urls.slice(0, 5)), sig, 14000).then(FBNetz.seiten).catch(function(){ return {}; }) : Promise.resolve({}); }
