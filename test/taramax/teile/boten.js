/* TARAMAX – Web-Boten. Suchen im Netz (Exa, Parallel: ausdruecklich ohne Konto nutzbar) und lesen Seiten und PDFs als Text (Jina Reader).
   Uebernommen aus FLINK-BOT. Nur nach einem Tipp der Person. Gesendet werden Suchworte und Adressen, nie Name oder eigene Texte. Sagt ein Dienst „Limit“, ist Pause. */
var HWB = (function () {
  "use strict";
  var B = { fetch: null }, pause = {};
  var D = { parallel: { u: "https://mcp.parallel.ai/mcp", ruf: function (q) { return ["web_search", { objective: q, search_queries: [q.slice(0, 80)] }]; } }, exa: { u: "https://mcp.exa.ai/mcp", ruf: function (q) { return ["web_search_exa", { query: q, objective: q, numResults: 8 }]; } } };
  function hol(u, o, ms) { var f = B.fetch || fetch, c = typeof AbortController !== "undefined" ? new AbortController() : null, t = c ? setTimeout(function () { c.abort(); }, ms || 15000) : 0; o = o || {}; if (c) { o.signal = c.signal; } o.credentials = "omit"; o.referrerPolicy = "no-referrer"; function ende(x) { clearTimeout(t); return x; } return f(u, o).then(function (r) { if (!r.ok) { var e = new Error("Antwort " + r.status); e.status = r.status; throw e; } return r.text(); }).then(ende, function (e) { ende(); throw e; }); }
  B.auspacken = function (t) { var d = String(t || "").split("\n").filter(function (z) { return z.indexOf("data:") === 0; }).map(function (z) { return z.slice(5); }).join("\n"), j = JSON.parse(d || t), r = j.result || {}; if (j.error || r.isError) { throw new Error(String((j.error || {}).message || ((r.content || [])[0] || {}).text || "Fehler").slice(0, 160)); } return (r.content || []).map(function (x) { return x.text || ""; }).join("\n"); };
  B.treffer = function (k, t) {
    if (k === "parallel") { return (JSON.parse(t).results || []).map(function (x) { return { t: x.title || x.url, u: x.url, x: (x.excerpts || []).join("\n").slice(0, 6000) }; }).filter(gut); }
    var l = [], re = /(?:^|\n)Title: (.*)\nURL: (\S+)\n([\s\S]*?)(?=\nTitle: .*\nURL: |$)/g, m; while ((m = re.exec(t))) { l.push({ t: m[1] || m[2], u: m[2], x: m[3].replace(/^(Published|Author|Highlights|Text):/gm, "").slice(0, 6000) }); } return l.filter(gut);
  };
  function gut(x) { return /^https?:\/\//.test(x.u || ""); }
  B.such = function (q) {
    var ok = 0; return Promise.all(Object.keys(D).map(function (k) { if (pause[k] > Date.now()) { return []; } var r = D[k].ruf(q); return hol(D[k].u, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: r[0], arguments: r[1] } }) }).then(B.auspacken).then(function (t) { ok++; return B.treffer(k, t); }).then(null, function (e) { if (e && e.status === 429) { pause[k] = Date.now() + 1200000; } return []; }); })).then(function (l) { if (!ok) { throw new Error("Die Suche ist gerade nicht erreichbar. Versuch es später noch einmal oder lade den Leitfaden selbst hoch."); } var da = {}, aus = []; l.forEach(function (y) { y.forEach(function (x, i) { var a = x.u.replace(/[#?].*$/, ""); if (da[a]) { da[a].p += 1 / (3 + i); if (x.x.length > da[a].x.length) { da[a].x = x.x; } return; } x.p = 1 / (3 + i); da[a] = x; aus.push(x); }); }); return aus.sort(function (a, b) { return b.p - a.p; }); });
  };
  B.lies = function (url) { return hol("https://r.jina.ai/" + url, { headers: { "X-Return-Format": "text" } }, 40000).then(function (t) { return t.replace(/^Title:.*\n+|^URL Source:.*\n+|^Markdown Content:\n+/gm, "").slice(0, 900000); }); };
  B.host = function (u) { return String(u).replace(/^https?:\/\/(www\d?\.)?/, "").replace(/\/.*$/, "").toLowerCase(); };

  /* Gehoert die Adresse zur Hochschule? Vergleicht Ort und Kuerzel mit dem Rechnernamen. Nachhilfe- und Verkaufsseiten zaehlen nie als Vorgabe. */
  var KURZ = { "rwth": "rwth-aachen", "karlsruher institut": "kit.edu", "erlangen": "fau.", "freie universität berlin": "fu-berlin", "humboldt": "hu-berlin", "goethe": "uni-frankfurt", "duisburg": "uni-due", "düsseldorf": "hhu.", "bochum": "ruhr-uni-bochum|rub.", "gießen": "uni-giessen|thm.", "fernuniversität": "fernuni-hagen", "leuphana": "leuphana", "bundeswehr": "unibw", "helmut-schmidt": "hsu-hh", "duale hochschule": "dhbw", "iu internationale": "iu.", "der medien": "hdm-stuttgart", "alice salomon": "ash-berlin", "saarland": "uni-saarland", "münchen": "lmu.|tum.|hm.edu|ksh-muenchen", "köln": "koeln", "zürich": "uzh.|ethz.|zhaw", "rheinmain": "hs-rm", "charité": "charite", "wirtschaft und recht berlin|hwr": "hwr-berlin", "mittelhessen": "thm.", "rheinland-pfälzische|rptu": "rptu", "medizinische hochschule hannover": "mh-hannover" };
  function um(s) { return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"); }
  B.vonHochschule = function (host, hs) {
    var n = String(hs || "").toLowerCase(), h = "." + um(host), k, ok = false; for (k in KURZ) { if (k.split("|").some(function (x) { return n.indexOf(x) >= 0; }) && KURZ[k].split("|").some(function (x) { return h.indexOf(x) >= 0; })) { ok = true; } }
    return ok || um(n).split(/[^a-z0-9]+/).some(function (w) { return w.length > 2 && !/^(universitaet|university|hochschule|fuer|angewandte|wissenschaften|und|der|die|des|zu|main|frankfurt am|kuenste|bildenden?|paedagogische|evangelische|katholische|technische|akademie|kunst)$/.test(w) && (h.indexOf(w) >= 0); });
  };
  function fachWorte(f) { return um(String(f || "")).split(/[^a-z]+/).filter(function (w) { return w.length > 4 && !/wissenschaft(en)?$/.test(w) || /wissenschaft/.test(w) && w.length > 14; }).map(function (w) { return w.replace(/(wissenschaften|wissenschaft|ische|isch|en|er|e)$/, "").slice(0, 9); }).filter(function (w) { return w.length > 3; }); }
  B.leitfaden = function (hs, fach, inst, melde) {
    var U = typeof HWU !== "undefined" ? HWU : require("./hochschule.js"), fw = fachWorte((fach || "") + " " + (inst || "")); melde = melde || function () {};
    melde("Sucht auf den Seiten deiner Hochschule …");
    var fragen = [[hs, inst || fach, "Leitfaden wissenschaftliches Arbeiten Hausarbeit formale Vorgaben PDF"], [hs, fach, "Hinweise Abschlussarbeit Bachelorarbeit Zitierweise Seitenränder Umfang"]].map(function (x) { return x.filter(Boolean).join(" "); });
    return Promise.all(fragen.map(function (q) { return B.such(q).then(function (l) { return { l: l }; }, function (e) { return { l: [], e: e }; }); })).then(function (r) {
      if (r.every(function (x) { return x.e; })) { throw r[0].e; } var da = {}, l = []; r.forEach(function (x) { x.l.forEach(function (y) { if (!da[y.u] && B.vonHochschule(B.host(y.u), hs)) { da[y.u] = 1; l.push(y); } }); });
      l.forEach(function (x) { var t = um(x.t + " " + x.u), v = um(x.x); x.punkte = (/leitfaden|hinweise|richtlinie|hausarbeit|abschlussarbeit|wissenschaftlich/.test(t) ? 2 : 0) + (fw.some(function (w) { return t.indexOf(w) >= 0; }) ? 4 : fw.some(function (w) { return v.indexOf(w) >= 0; }) ? 2 : 0) + Math.min(3, (x.x.match(/zeilenabstand|seitenr[aä]nd|schriftgr|zitier|fu(ß|ss)note/gi) || []).length) + (/\.pdf/i.test(x.u) ? 1 : 0) + x.p; });
      l = l.sort(function (a, b) { return b.punkte - a.punkte; }).slice(0, 4); if (!l.length) { return []; } melde("Liest " + (l.length === 1 ? "eine Fundstelle" : l.length + " Fundstellen") + " …");
      return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return t; }, function () { return x.x; }).then(function (t) { x.text = t.length > x.x.length ? t : x.x; x.regeln = U.lesen(x.text); x.fachPasst = !fw.length || fw.some(function (w) { return um(x.t + " " + x.u + " " + x.text.slice(0, 6000)).indexOf(w) >= 0; }); x.wert = x.regeln.length + (x.fachPasst ? 5 : 0) + (U.istLeitfaden(x.text) ? 2 : 0); return x; }); })).then(function (y) { return y.filter(function (x) { return x.regeln.length >= 2; }).sort(function (a, b) { return b.wert - a.wert; }).map(function (x) { return { name: x.t.slice(0, 120), url: x.u, host: B.host(x.u), regeln: x.regeln, fachPasst: x.fachPasst, text: x.text }; }); });
    });
  };
  /* Worauf achten die Pruefenden dort? Nur veroeffentlichte Kriterien der Hochschule, woertlich mit Fundstelle. */
  B.kriterien = function (hs, fach, inst) {
    return B.such([hs, inst || fach, "Bewertungskriterien Hausarbeit Bachelorarbeit Gutachten Kriterien Bewertung"].filter(Boolean).join(" ")).then(function (l) { l = l.filter(function (x) { return B.vonHochschule(B.host(x.u), hs); }).slice(0, 3); return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return { u: x.u, t: t }; }, function () { return { u: x.u, t: x.x }; }); })); }).then(function (l) {
      var aus = [], da = {}; l.forEach(function (d) { var z = d.t.replace(/([a-zäöüß])-\n\s*([a-zäöüß])/g, "$1$2").split(/\n+/).map(function (x) { return x.replace(/\s+/g, " ").replace(/^[\s•\-–*·]+| $/g, ""); }), an = 0; z.forEach(function (x) { if (/bewertungskriteri|kriterien (?:für|der|zur) (?:die )?(?:bewertung|beurteilung)|beurteilungskriteri|wird bewertet|bewertet werden/i.test(x)) { an = 14; } var k = x.toLowerCase().slice(0, 40); if (an > 0 && x.length > 14 && x.length < 240 && !da[k] && !/\.{4}/.test(x)) { da[k] = 1; aus.push({ t: x, u: d.u }); } an--; }); }); return aus.slice(0, 16);
    });
  };
  return B;
})();
if (typeof module !== "undefined") { module.exports = HWB; }
