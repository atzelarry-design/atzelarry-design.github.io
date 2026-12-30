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
  var KURZ = { "rwth": "rwth-aachen", "karlsruher institut": "kit.edu", "erlangen": "fau.", "freie universität berlin": "fu-berlin", "humboldt": "hu-berlin", "goethe": "uni-frankfurt", "duisburg": "uni-due", "düsseldorf": "hhu.", "bochum": "ruhr-uni-bochum|rub.", "gießen": "uni-giessen|thm.", "fernuniversität": "fernuni-hagen", "leuphana": "leuphana", "bundeswehr": "unibw", "helmut-schmidt": "hsu-hh", "duale hochschule": "dhbw", "iu internationale": ".iu.de|iu-fernstudium|.iu.org", "der medien": "hdm-stuttgart", "alice salomon": "ash-berlin", "saarland": "uni-saarland", "münchen": "lmu.|tum.|hm.edu|ksh-muenchen", "köln": "koeln", "zürich": "uzh.|ethz.|zhaw", "rheinmain": "hs-rm", "charité": "charite", "wirtschaft und recht berlin|hwr": "hwr-berlin", "mittelhessen": "thm.", "rheinland-pfälzische|rptu": "rptu", "medizinische hochschule hannover": "mh-hannover", "iu fernstudium": ".iu.de|iu-fernstudium|.iu.org", "wilhelm büchner": "wb-fernstudium", "europäische fernhochschule|euro-fh": "euro-fh", "srh fernhochschule": "mobile-university", "ist-hochschule": "ist-hochschule", "angewandtes management": "fham.", "finanzwirtschaft": "s-hochschule", "inu innovative": ".inu.", "digital business university": "dbuas", "german university of digital": "german-uds", "hamburger fern": "hfh-fernstudium", "wings": "wings." };
  function um(s) { return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"); }
  /* Hochschulen weltweit (30.12.): Die Internet-Adresse kommt aus OpenAlex, weil sich „ox.ac.uk“ nicht aus dem Namen erraten lässt. Was in der deutschen Liste steht, braucht das nicht. */
  var DOM = {};
  B.stammDomain = function (host) { var t = String(host || "").split("."), n = /^(ac|edu|gov|co|org|com|gob|sch)$/.test(t[t.length - 2] || "") && (t[t.length - 1] || "").length === 2 ? 3 : 2; return t.slice(-n).join("."); };
  B.domain = function (hs) {
    var k = String(hs || "").trim().toLowerCase(), U = typeof HWU !== "undefined" ? HWU : require("./hochschule.js"); if (!k || DOM[k] || U.LISTE.some(function (x) { return x.toLowerCase() === k; })) { return Promise.resolve(DOM[k] || null); }
    return hol("https://api.openalex.org/institutions?per-page=3&select=display_name,display_name_alternatives,country_code,homepage_url,type&search=" + encodeURIComponent(k.replace(/[,|:]/g, " ")), {}, 15000).then(function (t) { var j = typeof t === "string" ? JSON.parse(t) : t, x = (j.results || []).filter(function (y) { return y.homepage_url; })[0]; if (!x) { return null; } DOM[k] = { host: B.stammDomain(B.host(x.homepage_url)), land: x.country_code || "", name: x.display_name }; return DOM[k]; }).then(null, function () { return null; });
  };
  B.ausland = function (hs) { var d = DOM[String(hs || "").trim().toLowerCase()]; return !!d && !/^(DE|AT|CH|LI|LU)$/.test(d.land); };
  B.vonHochschule = function (host, hs) {
    var dd = DOM[String(hs || "").trim().toLowerCase()]; if (dd && ("." + String(host).toLowerCase()).slice(-(dd.host.length + 1)) === "." + dd.host) { return true; }
    var n = String(hs || "").toLowerCase(), h = "." + um(host), k, ok = false; for (k in KURZ) { if (k.split("|").some(function (x) { return n.indexOf(x) >= 0; }) && KURZ[k].split("|").some(function (x) { return h.indexOf(x) >= 0; })) { ok = true; } }
    return ok || um(n).split(/[^a-z0-9]+/).some(function (w) { return w.length > 2 && !/^(universitaet|university|hochschule|fuer|angewandte|wissenschaften|und|der|die|des|zu|main|frankfurt am|kuenste|bildenden?|paedagogische|evangelische|katholische|technische|akademie|kunst|fernstudium|fernhochschule|fern|fernstudienverbund|applied|sciences|science|digital|business|deutsche|europaeische|private|management|gesundheit|gesundheitswirtschaft|gesundheitsmanagement|sport|innovation|innovative|perspektive|praevention|finanzwirtschaft|german|ist|ham|inu|the|mobile|online|internationale|international)$/.test(w) && (h.indexOf(w) >= 0); });
  };
  function fachWorte(f) { return um(String(f || "")).split(/[^a-z]+/).filter(function (w) { return w.length > 4 && !/wissenschaft(en)?$/.test(w) || /wissenschaft/.test(w) && w.length > 14; }).map(function (w) { return w.replace(/(wissenschaften|wissenschaft|ische|isch|en|er|e)$/, "").slice(0, 9); }).filter(function (w) { return w.length > 3; }); }
  B.leitfaden = function (hs, fach, inst, melde) {
    var U = typeof HWU !== "undefined" ? HWU : require("./hochschule.js"), fw = fachWorte((fach || "") + " " + (inst || "")); melde = melde || function () {};
    melde("Sucht auf den Seiten deiner Hochschule …"); if (!B.leitfaden.bereit) { B.leitfaden.bereit = 1; return B.domain(hs).then(function () { return B.leitfaden(hs, fach, inst, melde); }).then(function (x) { B.leitfaden.bereit = 0; return x; }, function (e) { B.leitfaden.bereit = 0; throw e; }); }
    var fragen = B.ausland(hs) ? [[hs, inst || fach, "thesis essay formatting guidelines referencing style handbook PDF"].filter(Boolean).join(" "), [hs, fach, "dissertation submission requirements word count margins citation style"].filter(Boolean).join(" ")] : [[hs, inst || fach, "Leitfaden wissenschaftliches Arbeiten Hausarbeit formale Vorgaben PDF"], [hs, fach, "Hinweise Abschlussarbeit Bachelorarbeit Zitierweise Seitenränder Umfang"]].map(function (x) { return x.filter(Boolean).join(" "); });
    return Promise.all(fragen.map(function (q) { return B.such(q).then(function (l) { return { l: l }; }, function (e) { return { l: [], e: e }; }); })).then(function (r) {
      if (r.every(function (x) { return x.e; })) { throw r[0].e; } var da = {}, l = []; r.forEach(function (x) { x.l.forEach(function (y) { if (!da[y.u] && B.vonHochschule(B.host(y.u), hs)) { da[y.u] = 1; l.push(y); } }); });
      l.forEach(function (x) { var t = um(x.t + " " + x.u), v = um(x.x); x.punkte = (/leitfaden|hinweise|richtlinie|hausarbeit|abschlussarbeit|wissenschaftlich/.test(t) ? 2 : 0) + (fw.some(function (w) { return t.indexOf(w) >= 0; }) ? 4 : fw.some(function (w) { return v.indexOf(w) >= 0; }) ? 2 : 0) + Math.min(3, (x.x.match(/zeilenabstand|seitenr[aä]nd|schriftgr|zitier|fu(ß|ss)note/gi) || []).length) + (/\.pdf/i.test(x.u) ? 1 : 0) + x.p; });
      l = l.sort(function (a, b) { return b.punkte - a.punkte; }).slice(0, 4); if (!l.length) { return []; } melde("Liest " + (l.length === 1 ? "eine Fundstelle" : l.length + " Fundstellen") + " …");
      return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return t; }, function () { return x.x; }).then(function (t) { x.text = t.length > x.x.length ? t : x.x; x.regeln = U.lesen(x.text); x.fachPasst = !fw.length || fw.some(function (w) { return um(x.t + " " + x.u + " " + x.text.slice(0, 6000)).indexOf(w) >= 0; }); x.wert = x.regeln.length + (x.fachPasst ? 5 : 0) + (U.istLeitfaden(x.text) ? 2 : 0); return x; }); })).then(function (y) { return y.filter(function (x) { return x.regeln.length >= 2; }).sort(function (a, b) { return b.wert - a.wert; }).map(function (x) { return { name: x.t.slice(0, 120), url: x.u, host: B.host(x.u), regeln: x.regeln, fachPasst: x.fachPasst, text: x.text }; }); });
    });
  };
  /* Worauf achten die Pruefenden dort? Nur veroeffentlichte Kriterien der Hochschule, woertlich mit Fundstelle. */
  B.kriterien = function (hs, fach, inst) {
    /* zwei Anläufe: veröffentlichte Kriterien und die Prüfungsordnung (dort steht, was bei Hausarbeit, Referat und Präsentation bewertet wird) */
    var q2 = B.ausland(hs) ? [[hs, inst || fach, "marking criteria essay dissertation assessment"].filter(Boolean).join(" "), [hs, fach || inst, "programme specification learning outcomes assessment"].filter(Boolean).join(" ")] : [[hs, inst || fach, "Bewertungskriterien Hausarbeit Bachelorarbeit Gutachten Kriterien Bewertung"], [hs, fach || inst, "Prüfungsordnung Prüfungsleistungen Bewertung Hausarbeit Präsentation bewertet werden"]].map(function (x) { return x.filter(Boolean).join(" "); });
    return Promise.all(q2.map(function (q) { return B.such(q).then(null, function () { return []; }); })).then(function (r) { var da = {}, l = []; r.forEach(function (y) { y.forEach(function (x) { var k = x.u.replace(/[#?].*$/, ""); if (!da[k]) { da[k] = 1; l.push(x); } }); }); if (!l.length && !r.some(function (y) { return y.length; })) { return []; } l = l.filter(function (x) { return B.vonHochschule(B.host(x.u), hs); }).sort(function (a, b) { return b.p - a.p; }).slice(0, 4); return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return { u: x.u, t: t }; }, function () { return { u: x.u, t: x.x }; }); })); }).then(function (l) {
      var aus = [], da = {}; l.forEach(function (d) { var z = d.t.replace(/([a-zäöüß])-\n\s*([a-zäöüß])/g, "$1$2").replace(/([^\n]{55,}[^\n.!?:;])\n(?=\S)/g, "$1 ").replace(/([.!?])[ \t]+(?=[A-ZÄÖÜ(§])/g, "$1\n").split(/\n+/).map(function (x) { return x.replace(/\s+/g, " ").replace(/^[\s•\-–*·]+| $/g, ""); }), an = 0; z.forEach(function (x) { if (/bewertungskriteri|kriterien (?:für|der|zur) (?:die )?(?:bewertung|beurteilung)|beurteilungskriteri|wird bewertet|bewertet werden/i.test(x)) { an = 14; } var k = x.toLowerCase().slice(0, 40); if (an > 0 && x.length > 14 && x.length < 320 && !da[k] && !/\.{4}/.test(x)) { da[k] = 1; aus.push({ t: x, u: d.u }); } an--; }); }); return aus.slice(0, 16);
    });
  };

  /* ---------- Die eigene Hochschule kennen: Studiengang finden, Fragen aus ihren Seiten beantworten ---------- */
  /* Text einer Webseite aufraeumen: Bilder, Linkziele und Zeichen der Auszeichnung raus, Zeilen bleiben */
  B.sauber = function (t) { return String(t || "").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, " ").replace(/\\([*_.\-|])/g, "$1").replace(/[#*_>|]+/g, " ").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{2,}/g, "\n").trim(); };
  /* Das Wesentliche eines Auszugs in einer Zeile: ohne Sprungmarken und Doppeltes */
  B.kern = function (x, n) { var da = {}, aus = []; B.sauber(x).split("\n").forEach(function (z) { z = z.replace(/^[\s\-–•·]+|\s+$/g, ""); var k = z.toLowerCase(); if (z.length < 2 && !/\d/.test(z) || da[k] && !/^\d+$/.test(z) || /^(direkt zum inhalt|skip to|zum inhalt|zur navigation|menü|menu|suche|navigation|cookie|weiterlesen|anzeige verkürzen|published|author|highlights|text|n\/a|---)/i.test(z) || /^[-\s]+$/.test(z)) { return; } da[k] = 1; aus.push(z); }); var t = aus.join(" · "); n = n || 600; return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + " …" : t; };
  function ohneAbschluss(a) { return a && !/offen|wei(ß|ss)|egal|keinen/i.test(a) ? a : ""; }
  /* Die Seite des eigenen Studiengangs. Gezaehlt werden nur Adressen der Hochschule selbst. Das ist ein Fund, kein Wissen: Die Person bestaetigt ihn. */
  function ohneSeite(t) { t = String(t || ""); return t.replace(/\s*[|–—]\s*[^|–—]{2,90}$/, "").trim() || t.trim(); }
  B.kopf = function (url) { return hol("https://r.jina.ai/" + url, { headers: { "X-Return-Format": "text" } }, 30000).then(function (t) { var m = /^Title:[ \t]*(.*)$/m.exec(t); return { titel: m ? m[1].trim() : "", text: t.replace(/^Title:.*\n+|^URL Source:.*\n+|^Markdown Content:\n+/gm, "") }; }); };
  B.studiengang = function (hs, fach, abschluss) {
    var fw = fachWorte(fach), ab = ohneAbschluss(abschluss), FAKTEN = "Abschluss Dauer Semester ECTS Voraussetzung Zulassungsbeschränkung Studienbeginn Standort Regelstudienzeit";
    function fund(titel, url, text) { return [{ titel: B.sauber(ohneSeite(titel)).replace(/^studiengang[:\s]+/i, "").slice(0, 110) || B.sauber(titel).slice(0, 110), url: url, host: B.host(url), auszug: B.kern(text.length > 1500 ? B.stellen(B.sauber(text), FAKTEN, 1400) : text, 600) }]; }
    return B.such([hs, fach, B.ausland(hs) ? "" : ab, B.ausland(hs) ? "degree programme" : "Studiengang"].filter(Boolean).join(" ")).then(function (l) {
      l = l.filter(function (x) { return B.vonHochschule(B.host(x.u), hs); });
      l.forEach(function (x) { var pfad = um(x.u.replace(/^https?:\/\/[^\/]+/, "")), ti = um(ohneSeite(x.t)), t = ti + " " + pfad;
        x.punkte = (/\/(studiengaenge|studiengang|studienangebot|studienangebote)\//.test(pfad) ? 3 : 0) + (/studiengang|bachelor|master|\bb\.? ?a\b|\bm\.? ?a\b|\bb\.? ?sc\b|\bm\.? ?sc\b/.test(ti) ? 2 : 0) + (fw.some(function (w) { return t.indexOf(w) >= 0; }) ? 3 : 0) + (ab && t.indexOf(um(ab).slice(0, 6)) >= 0 ? 1 : 0) - (/news|aktuell|presse|veranstaltung|termin|personen|team|stellenangebot|forschung|projekt/.test(t) ? 3 : 0) + x.p; });
      l.sort(function (a, b) { return b.punkte - a.punkte; }); var x = l[0]; if (!x) { return []; }
      /* Unterseite gefunden (…/studiengaenge/NAME/bewerbung)? Dann zaehlt die Hauptseite des Studiengangs. */
      var m = /^(https?:\/\/[^\/]+\/(?:[^\/?#]+\/){0,4}?(?:studiengaenge|studiengang|studienangebot|studienangebote)\/[^\/?#]+)\/[^?#]+/i.exec(x.u); if (!m) { return fund(x.t, x.u, x.x); }
      return B.kopf(m[1]).then(function (k) { return k.titel && k.text.length > 200 ? fund(k.titel, m[1], k.text) : fund(x.t, x.u, x.x); }, function () { return fund(x.t, x.u, x.x); });
    });
  };
  /* Darf ein gefundener Leitfaden OHNE Rueckfrage gelten? Nur wenn das Fach im Titel oder in der Adresse steht (nicht bloss im Namen der Hochschule,
     „Hochschule fuer angewandte Wissenschaft und Kunst“ ist kein Kunst-Leitfaden) und der Abschluss nicht widerspricht. Sonst entscheidet die Person. */
  B.sicherMeiner = function (x, fach, abschluss) {
    var fw = fachWorte(fach), t = um(ohneSeite(x.name || x.t || "") + " " + String(x.url || x.u || "").replace(/^https?:\/\/[^\/]+/, "")).replace(/(hochschule|universitaet|akademie) (fuer|der) [a-z ,\-]*?(wissenschaft(en)?|kunst|kuenste|technik|wirtschaft|musik|gestaltung)( und (kunst|kuenste|technik|wirtschaft|gestaltung|design|medien|musik))?/g, " ");
    if (!fw.length || !fw.some(function (w) { return t.indexOf(w) >= 0; })) { return false; }
    var ab = um(ohneAbschluss(abschluss) || ""); if (/bachelor/.test(ab) && /master/.test(t) && !/bachelor/.test(t)) { return false; } if (/master/.test(ab) && /bachelor/.test(t) && !/master/.test(t)) { return false; }
    return true;
  };
  /* Die Stellen einer langen Seite, die zur Frage passen (damit auch kleine KIs sie lesen koennen) */
  B.stellen = function (text, frage, n) {
    var w = um(String(frage || "")).split(/[^a-z0-9]+/).filter(function (x) { return x.length > 4; }).map(function (x) { return x.slice(0, 7); }), z = String(text || "").split(/\n+/), p = z.map(function (s) { var t = um(s), k = 0; w.forEach(function (x) { if (t.indexOf(x) >= 0) { k++; } }); return k; }), nimm = {}, lang = 0, i, j, ord = z.map(function (s, i) { return i; }).sort(function (a, b) { return p[b] - p[a] || a - b; });
    n = n || 3000; for (i = 0; i < ord.length && lang < n; i++) { if (!p[ord[i]] && lang > 0) { break; } for (j = Math.max(0, ord[i] - 2); j <= Math.min(z.length - 1, ord[i] + 7); j++) { if (!nimm[j]) { nimm[j] = 1; lang += z[j].length + 1; } } }
    return z.filter(function (s, i) { return nimm[i]; }).join("\n").slice(0, n);
  };
  /* Eine Frage, die nur die eigene Hochschule beantworten kann (Zulassung, Fristen, Module, Pruefungen): auf IHREN Seiten suchen und die besten lesen.
     Liefert Seiten mit Text. Die Antwort schreibt danach eine KI nur aus diesen Seiten, oder die Person liest die Auszuege selbst. */
  B.beiHochschule = function (hs, fach, abschluss, frage, melde) {
    melde = melde || function () {}; var ab = ohneAbschluss(abschluss);
    var kern = (" " + String(frage || "").replace(/[?!.,;:„“"]+/g, " ") + " ").replace(/ (ich|mein\w*|mir|mich|bitte|kannst|könntest|du|was|wie|wo|wann|welche\w*|sind|ist|gibt|es|die|der|das|den|dem|ein\w*|für|fuer|an|in|im|bei|zu|zum|zur|und|oder|mal|denn|eigentlich|genau|hochschule|uni|universität|studium|studiere|studiengang|muss|brauche|brauch|erfüllen|haben|wissen|sag|erklär\w*) (?=(\S+ )*)/gi, " ").replace(/\s+/g, " ").trim().slice(0, 110);
    var fragen = [[hs, fach, ab, kern].filter(Boolean).join(" ")]; if (fach) { fragen.push([hs, kern].filter(Boolean).join(" ")); }
    melde("Sucht auf den Seiten deiner Hochschule …");
    return Promise.all(fragen.map(function (q) { return B.such(q).then(function (l) { return { l: l }; }, function (e) { return { l: [], e: e }; }); })).then(function (r) {
      if (r.every(function (x) { return x.e; })) { throw r[0].e; }
      var da = {}, l = []; r.forEach(function (x, n) { x.l.forEach(function (y) { var a = y.u.replace(/[#?].*$/, ""); if (da[a] || !B.vonHochschule(B.host(y.u), hs)) { return; } da[a] = 1; y.rang = y.p + (n === 0 ? 0.1 : 0); l.push(y); }); });
      l = l.sort(function (a, b) { return b.rang - a.rang; }).slice(0, 3); if (!l.length) { return []; }
      melde("Liest " + (l.length === 1 ? "eine Seite" : l.length + " Seiten") + " …");
      return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return t; }, function () { return ""; }).then(function (t) { return { titel: B.sauber(String(x.t).replace(/\s*[|–—]\s*[^|–—]{2,40}$/, "")).slice(0, 110) || B.sauber(x.t).slice(0, 110), url: x.u, host: B.host(x.u), text: B.sauber(t.length > x.x.length ? t : x.x), auszug: B.kern(x.x, 420) }; }); }));
    });
  };
  /* Was der Studiengang will: Saetze von den Seiten der Hochschule ueber Ziele, Profil und Schwerpunkte. Woertlich, mit Fundstelle, nichts erfunden. */
  B.zielSaetze = function (text, url) {
    var aus = [], da = {}; B.sauber(text).replace(/([a-zäöüß])-\n\s*([a-zäöüß])/g, "$1$2").replace(/([.!?])[ \t]+(?=[A-ZÄÖÜ])/g, "$1\n").split(/\n+/).forEach(function (x) {
      x = x.replace(/\s+/g, " ").replace(/^[\s•\-–*·]+| $/g, ""); var k = x.toLowerCase().slice(0, 50);
      if (x.length < 60 || x.length > 280 || da[k] || !/[.!]$/.test(x) || /cookie|datenschutz|newsletter|bewerbungsfrist|bewerben sie|klicken|kontakt|impressum|\?$/i.test(x)) { return; }
      if (!/(ziel(e)? des studi|studienziel|qualifikationsziel|absolvent|befähig|vermittelt|erwerben|erlernen|lernen (sie|die studierenden)|im mittelpunkt|im zentrum|schwerpunkt|kompetenz|legt (\w+ )?wert|zeichnet sich|studierende (entwickeln|lernen|arbeiten|erwerben)|das studium (verbindet|bietet|vermittelt|bereitet|ist))/i.test(x)) { return; }
      da[k] = 1; aus.push({ t: x, u: url });
    }); return aus;
  };
  B.ziele = function (hs, fach, abschluss, seite) {
    var ab = ohneAbschluss(abschluss);
    return B.such([hs, fach, ab, "Studiengang Studienziele Qualifikationsziele Kompetenzen Profil"].filter(Boolean).join(" ")).then(function (l) { return l; }, function () { return []; }).then(function (l) {
      function gleich(u) { return String(u).replace(/[#?].*$/, "").replace(/\/+$/, "").replace(/^https?:\/\/(www\.)?/, ""); } var da = {}; if (seite) { l.unshift({ u: seite, t: "", x: "" }); }
      l = l.filter(function (x) { var g = gleich(x.u); if (da[g] || !B.vonHochschule(B.host(x.u), hs)) { return false; } da[g] = 1; return true; }).slice(0, 3);
      return Promise.all(l.map(function (x) { return B.lies(x.u).then(function (t) { return { u: x.u, t: t.length > (x.x || "").length ? t : x.x || "" }; }, function () { return { u: x.u, t: x.x || "" }; }); }));
    }).then(function (l) { var aus = []; l.forEach(function (d) { B.zielSaetze(d.t, d.u).slice(0, 4).forEach(function (z) { if (aus.length < 6 && !aus.some(function (y) { return y.t.slice(0, 50) === z.t.slice(0, 50); })) { aus.push(z); } }); }); return aus; });
  };
  /* Steht jede Zahl und jedes Datum der Antwort wirklich auf den Seiten? Saetze mit einer Zahl, die dort nicht steht, fliegen raus. */
  B.belegt = function (antwort, quellen) {
    var q = " " + String(quellen || "").replace(/\s+/g, " ") + " ", eng = q.replace(/\s/g, ""), raus = 0;
    var teile = String(antwort || "").replace(/([.!?])[ \t]+(?=[A-ZÄÖÜ„"\[•\-])/g, "$1\u0001").split(/\u0001|\n/), aus = [];
    teile.forEach(function (s) {
      var roh = s.replace(/\[\d+\]/g, " "), z = roh.match(/\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{2,4})?|\d+(?:[.,]\d+)?/g) || [], ok = true;
      z.forEach(function (x) { var k = x.replace(/\s/g, "").replace(/\.$/, ""); if (/^\d{1,2}\.\d{1,2}/.test(k)) { if (eng.indexOf(k) < 0) { ok = false; } } else if (!new RegExp("(^|[^0-9])" + k.replace(/[.,]/g, "[.,]") + "([^0-9]|$)").test(q)) { ok = false; } });
      if (ok || !s.trim()) { aus.push(s); } else { raus++; }
    });
    return { text: aus.join("\n").replace(/\n{3,}/g, "\n\n").replace(/([^\n])\n(?=[^\n\-•\d#])/g, "$1 ").trim(), raus: raus };
  };
  return B;
})();
if (typeof module !== "undefined") { module.exports = HWB; }
