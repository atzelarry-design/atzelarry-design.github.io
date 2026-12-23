/* TARAMAX – Grundwissen-Paket: wie ein Sprachpaket, aber fuer ein Fach und eine Frage.
   Quellen, die man frei speichern darf: Wikipedia (CC BY-SA), dazu Angaben zu Buechern und frei zugaengliche Studien aus OpenAlex.
   Standardwerke selbst sind meist geschuetzt: gespeichert wird, WELCHE es sind und wo man sie findet, nicht ihr Text.
   Vorschlaege einer KI kommen nur hinein, wenn eine echte Datenbank sie kennt. Reine Logik, das Netz wird hereingereicht (hol). */
var HWF = (function () {
  "use strict";
  var F = {}, WP = "https://de.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&maxlag=5&", OA = "https://api.openalex.org/works?";
  function u(o) { return Object.keys(o).map(function (k) { return k + "=" + encodeURIComponent(o[k]); }).join("&"); }
  function norm(t) { return String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim(); }
  F.norm = norm;
  var STOP = {}; ("der die das und oder ein eine einer eines einem einen ist sind war was wie wer wo wann warum wieso welche welcher welches wenn dass von vom zu zum zur im in an am auf aus bei mit fuer ueber unter nach durch es sie er ich du wir mir mich dir man nicht auch nur so viele viel wenig bedeutet heisst erklaer erklaere bitte mal versteht verstehen gibt haben hat kann soll den dem des als sich zwischen thema frage").split(" ").forEach(function (w) { STOP[w] = 1; });
  function worte(t) { return norm(t).split(" ").filter(function (w) { return w.length > 2 && !STOP[w]; }); }
  function stamm(w) { return w.length > 5 ? w.replace(/(ungen|heiten|keiten|innen|ern|en|er|es|e|n|s)$/, "") : w; }
  F.id = function (fach, frage) { return norm(fach + " " + (frage || "")).replace(/ /g, "-").slice(0, 80) || "paket"; };
  F.name = function (P) { return P.fach || P.frage; };

  /* ---------- Auftrag an die KI: nur Namen nennen, nichts behaupten ---------- */
  F.auftrag = function (a) { return "Du stellst für eine Person das Grundwissen eines Gebiets zusammen, wie ein Lernpaket.\n" + (a.fach ? "FACH: " + a.fach + "\n" : "") + (a.abschluss ? "STUDIUM: " + a.abschluss + "\n" : "") + (a.frage ? "THEMA IHRER ARBEIT: " + a.frage + "\n" : "") + "\nAntworte nur mit JSON:\n{\"begriffe\":[\"30 Grundbegriffe, Theorien und Methoden, die man dafür kennen muss, jeweils genau so, wie der deutsche Wikipedia-Artikel heißt\"],\"werke\":[{\"autor\":\"Nachname\",\"titel\":\"Titel\"}]}\nBei werke höchstens 12 bekannte Standardwerke, Handbücher oder Einführungen. Lass weg, was du nicht sicher kennst. " + (a.frage ? "Ein Drittel der Begriffe soll direkt zum Thema gehören." : ""); };
  F.vorschlag = function (t) { var m = /\{[\s\S]*\}/.exec(String(t || "")), j; try { j = JSON.parse(m[0]); } catch (e) { return { begriffe: [], werke: [] }; } return { begriffe: (Array.isArray(j.begriffe) ? j.begriffe : []).filter(function (x) { return typeof x === "string" && x.length > 2 && x.length < 90; }).map(function (x) { return x.replace(/[|#\[\]{}<>]/g, "").trim(); }).slice(0, 40), werke: (Array.isArray(j.werke) ? j.werke : []).filter(function (x) { return x && typeof x.titel === "string" && x.titel.length > 4; }).map(function (x) { return { titel: x.titel.slice(0, 200), autor: String(x.autor || "").slice(0, 80) }; }).slice(0, 12) }; };

  /* ---------- Artikel ---------- */
  function artikel(p) { var t = String(p.extract || "").trim(), kurz = t.split(/\n/).filter(Boolean).slice(0, 2).join(" ").slice(0, 900); return { t: p.title, kurz: kurz, text: "", url: "https://de.wikipedia.org/wiki/" + encodeURIComponent(p.title.replace(/ /g, "_")), art: /\(\*\s|\*\s*(?:um\s|vor\s)?\d|;\s*†|†\s*\d/.test(kurz.slice(0, 220)) ? "person" : "begriff", p: 0 }; }
  function brauchbar(p) { return p && !p.missing && p.extract && p.extract.length > 80 && !/^(Liste|Portal|Kategorie|Wikipedia):?\b/.test(p.title) && !/\(Begriffsklärung\)$/.test(p.title) && !/steht für:|bezeichnet:\s*$/.test(p.extract.slice(0, 160)); }
  F.artikel = artikel; F.brauchbar = brauchbar;
  /* „Literatur“ am Ende eines Artikels: welche Buecher werden im Gebiet immer wieder genannt? */
  F.literatur = function (text) { var m = /\n==+\s*(?:Literatur|Grundlegende Literatur|Einführende Literatur|Weiterführende Literatur)\s*==+\n([\s\S]*?)(?=\n==[^=]|$)/.exec("\n" + text); if (!m) { return []; } return m[1].split("\n").map(function (z) { return z.replace(/^[\s*•–-]+/, "").trim(); }).filter(function (z) { return z.length > 25 && z.length < 420 && /\b(1[89]|20)\d\d\b/.test(z) && /[:.]/.test(z) && !/^==/.test(z); }); };
  function werkAus(z) { var m = /^(.{3,140}?):\s*(.+)$/.exec(z), j = /\b((?:1[89]|20)\d\d)\b(?!.*\b(?:1[89]|20)\d\d\b)/.exec(z.replace(/ISBN.*$/, "")); if (!m) { return null; } var titel = m[2].replace(/^[„"»]/, "").split(/\.\s|[“"«]\.?|\(Hrsg|,\s*\d+\.\s*Auflage/)[0].trim(); if (titel.length < 6 || titel.length > 180) { return null; } return { titel: titel, autoren: [m[1].replace(/\s*\((?:Hrsg|Hg)\.?\)/g, "").trim()], jahr: j ? j[1] : "", angabe: z }; }
  F.werkAus = werkAus;
  F.zaehle = function (artikel) { var da = {}; artikel.forEach(function (a) { var hier = {}; F.literatur(a.text).forEach(function (z) { var w = werkAus(z); if (!w) { return; } var k = norm(w.titel).slice(0, 45); if (hier[k]) { return; } hier[k] = 1; if (da[k]) { da[k].mal++; } else { w.mal = 1; da[k] = w; } }); }); return Object.keys(da).map(function (k) { return da[k]; }).filter(function (w) { return w.mal > 1; }).sort(function (a, b) { return b.mal - a.mal; }); };
  /* ---------- OpenAlex ---------- */
  function abstrakt(i) { if (!i) { return ""; } var l = []; Object.keys(i).forEach(function (w) { i[w].forEach(function (p) { l[p] = w; }); }); return l.join(" ").replace(/\s+/g, " ").trim(); }
  function ausOA(x) { var o = x.open_access || {}; return { titel: String(x.title || x.display_name || "").replace(/<[^>]+>/g, ""), autoren: (x.authorships || []).slice(0, 4).map(function (a) { return a.author && a.author.display_name || ""; }).filter(Boolean), jahr: x.publication_year ? String(x.publication_year) : "", doi: String(x.doi || "").replace(/^https?:\/\/doi\.org\//, ""), zitiert: x.cited_by_count || 0, frei: o.is_oa ? o.oa_url || "" : "", kurzfassung: abstrakt(x.abstract_inverted_index).slice(0, 1800), sprache: x.language || "" }; }
  F.ausOA = ausOA;
  var FELD = "title,authorships,publication_year,doi,cited_by_count,open_access,abstract_inverted_index,language";
  function aehnlich(a, b) { var x = worte(a).map(stamm), y = {}; worte(b).forEach(function (w) { y[stamm(w)] = 1; }); return x.length ? x.filter(function (w) { return y[w]; }).length / x.length : 0; }

  /* ---------- Das Paket bauen. a: {fach, frage, suche[], gross, ki: {begriffe, werke}} ---------- */
  F.baue = function (a, hol, melde, stopp) {
    var P = { id: F.id(a.fach, a.frage), fach: a.fach || "", frage: a.frage || "", zeit: a.jetzt || 0, gross: !!a.gross, artikel: [], werke: [], studien: [], luecken: [] }, da = {}, soll = a.gross ? 150 : 60, voll = a.voll || (a.gross ? 60 : 24);
    function wp(o) { if (stopp && stopp()) { return Promise.reject(new Error("angehalten")); } return hol(WP + u(o)); }
    function oa(o) { if (stopp && stopp()) { return Promise.reject(new Error("angehalten")); } return hol(OA + u(o)); }
    function weich(p, was) { return p.then(null, function (e) { if (e && e.message === "angehalten") { throw e; } P.luecken.push(was); return null; }); }
    var korpus = "", fest = false;
    function dazu(j, punkte, sprung) { var s = j && j.query && j.query.pages || []; s.slice().sort(function (x, y) { return (x.index || 0) - (y.index || 0); }).forEach(function (p, i) { if (!brauchbar(p)) { return; } var k = norm(p.title), w = punkte - i * (sprung || 0); if (da[k]) { da[k].p += w; da[k].fest = da[k].fest || fest; return; } var n = artikel(p); n.p = n.art === "person" ? w * 0.35 : w; n.fest = fest; da[k] = n; P.artikel.push(n); }); }
    function suche(q, n, punkte) { return wp({ action: "query", generator: "search", gsrsearch: q, gsrlimit: n, prop: "extracts", exintro: 1, explaintext: 1, exlimit: n }).then(function (j) { dazu(j, punkte, punkte / (n * 2)); }); }
    function titel(l) { return wp({ action: "query", titles: l.join("|"), redirects: 1, prop: "extracts", exintro: 1, explaintext: 1, exlimit: 20 }).then(function (j) { fest = true; dazu(j, 9, 0); fest = false; }); }
    var auf = []; function dann(text, fn, was) { auf.push(function () { melde(text); return weich(Promise.resolve().then(fn), was || text); }); }
    var haupt = "", phrase = /\s/.test(a.fach || "") ? "\"" + a.fach + "\"" : a.fach || "";
    /* Gehoert ein Treffer wirklich dazu? Er nennt das Fach, der Ueberblick nennt ihn, oder er deckt die Suchwoerter ab. Sonst raus (gemessen: „Straßenbahn Heidelberg“ bei Sozialer Arbeit). */
    function gehoert(x) { if (x.fest) { return true; } var k = " " + norm(x.t + " " + x.kurz) + " ", b = norm(x.t.replace(/\s*\(.*\)/, "")), f = worte(a.fach).map(stamm); if (f.length && new RegExp(" " + f.join("[a-z]* ")).test(k)) { return true; } if (b.length > 4 && korpus.indexOf(" " + b) >= 0) { return true; } return (a.suche || []).some(function (q) { var w = worte(q).map(stamm); return w.length && w.filter(function (v) { return k.indexOf(v.slice(0, 9)) >= 0; }).length >= Math.max(1, Math.ceil(w.length * 0.6)); }); }
    if (a.fach) { dann("Sucht die Grundlagen von " + a.fach, function () { return titel([a.fach]).then(function () { haupt = P.artikel[0] ? P.artikel[0].t : ""; if (P.artikel[0]) { P.artikel[0].p = 30; } return suche(a.fach, 20, 5); }); }, "Fach");
      /* Der Hauptartikel ist der Massstab: Was er mehrfach nennt und verlinkt, gehoert dazu */
      dann("Liest den Überblick", function () { if (!haupt) { return; } return wp({ action: "query", titles: haupt, redirects: 1, prop: "extracts|links", explaintext: 1, exsectionformat: "wiki", exlimit: 1, plnamespace: 0, pllimit: 500 }).then(function (j) { var s = j && j.query && j.query.pages && j.query.pages[0] || {}; korpus += " " + norm(s.extract); P.artikel[0].text = String(s.extract || "").slice(0, 60000); var l = (s.links || []).map(function (x) { var b = norm(x.title.replace(/\s*\(.*\)/, "")); return [x.title, b.length > 4 && !/^\d/.test(b) ? korpus.split(" " + b).length - 1 : 0]; }).filter(function (x) { return x[1] > 1; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, a.gross ? 60 : 20).map(function (x) { return x[0]; }), t = []; while (l.length) { t.push(l.splice(0, 20)); } return t.reduce(function (p, x) { return p.then(function () { return wp({ action: "query", titles: x.join("|"), redirects: 1, prop: "extracts", exintro: 1, explaintext: 1, exlimit: 20 }).then(function (j) { dazu(j, 6, 0); }); }); }, Promise.resolve()); }); }, "Überblick");
      dann("Sucht verwandte Gebiete", function () { return suche("morelike:" + (haupt || a.fach), 20, 5); }, "Verwandtes"); dann("Sucht Theorien und Methoden", function () { return suche("Theorie " + phrase, 20, 5).then(function () { return suche("Methode " + phrase, 20, 5); }); }, "Theorien"); }
    var ki = a.ki || { begriffe: [], werke: [] }; for (var i = 0; i < ki.begriffe.length; i += 20) { (function (l) { dann("Prüft vorgeschlagene Begriffe", function () { return titel(l); }, "Begriffe"); })(ki.begriffe.slice(i, i + 20)); }
    (a.suche || []).slice(0, a.gross ? 6 : 3).forEach(function (q) { dann("Sucht zu „" + q + "“", function () { return suche(q, a.gross ? 20 : 12, 8); }, q); });
    dann("Sucht wichtige Bücher", function () {
      var l = a.fach ? [oa({ filter: "title.search:" + a.fach.replace(/[,|:]/g, " ") + ",type:book", sort: "cited_by_count:desc", "per-page": 15, select: FELD })] : [];
      return Promise.all(l).then(function (r) { r.forEach(function (j) { (j.results || []).map(ausOA).filter(function (w) { return w.titel && w.autoren.length && w.zitiert > 9; }).slice(0, 10).forEach(function (w) { w.grund = w.zitiert.toLocaleString("de-DE") + "-mal zitiert"; w.kurzfassung = ""; P.werke.push(w); }); }); });
    }, "Bücher");
    ki.werke.forEach(function (k) { dann("Prüft, ob es „" + k.titel.slice(0, 50) + "“ wirklich gibt", function () { return oa({ search: k.titel + " " + k.autor, "per-page": 5, select: FELD }).then(function (j) { var g = (j.results || []).map(ausOA).filter(function (w) { return aehnlich(k.titel, w.titel) >= 0.75 && (!k.autor || w.autoren.some(function (n) { return norm(n).indexOf(norm(k.autor).split(" ").pop()) >= 0; })); }).sort(function (x, y) { return y.zitiert - x.zitiert; })[0]; if (g && !P.werke.some(function (w) { return norm(w.titel) === norm(g.titel); })) { g.grund = "Von der KI vorgeschlagen, in der Datenbank gefunden"; g.kurzfassung = ""; P.werke.push(g); } }); }, "ein Buch"); });
    dann("Sucht frei lesbare Studien", function () { var q = (a.suche || [])[0] || a.fach; return oa({ search: q, filter: "is_oa:true,has_abstract:true", "per-page": a.gross ? 40 : 20, select: FELD }).then(function (j) { P.studien = (j.results || []).map(ausOA).filter(function (s) { return s.titel && s.kurzfassung.length > 200; }); }); }, "Studien");
    auf.push(function () { P.artikel.sort(function (x, y) { return y.p - x.p; }); var pers = 0; P.artikel = P.artikel.filter(gehoert).filter(function (x) { return x.art !== "person" || ++pers <= (a.gross ? 25 : 10); }).slice(0, soll); return Promise.resolve(); });
    auf.push(function () {
      var l = P.artikel.filter(function (x) { return x.art !== "person" && !x.text; }).slice(0, voll), i = 0;
      return (function weiter() { if (i >= l.length) { return Promise.resolve(); } var x = l[i++]; melde("Speichert „" + x.t + "“ (" + i + " von " + l.length + ")"); return weich(wp({ action: "query", titles: x.t, redirects: 1, prop: "extracts", explaintext: 1, exsectionformat: "wiki", exlimit: 1 }).then(function (j) { var s = j && j.query && j.query.pages && j.query.pages[0]; if (s && s.extract) { x.text = s.extract.slice(0, 60000); } }), x.t).then(weiter); })();
    });
    return auf.reduce(function (p, f) { return p.then(f); }, Promise.resolve()).then(function () {
      F.zaehle(P.artikel).slice(0, 15).forEach(function (w) { if (!P.werke.some(function (x) { return norm(x.titel).slice(0, 45) === norm(w.titel).slice(0, 45); })) { w.grund = "Steht in " + w.mal + " Artikeln deines Pakets als Literatur"; P.werke.push(w); } });
      if (P.artikel.length < 3) { throw new Error("Dazu habe ich fast nichts gefunden. Versuch es mit einem allgemeineren Wort."); } P.groesse = JSON.stringify(P).length; return P;
    });
  };

  /* ---------- Offline suchen und antworten ---------- */
  F.suche = function (pakete, frage, max) {
    var w = worte(frage).map(stamm), aus = [], ganz = norm(frage); if (!w.length) { return []; }
    pakete.forEach(function (P) { P.artikel.forEach(function (a) { var t = " " + norm(a.t.replace(/\(.*\)/, "")), k = " " + norm(a.kurz), x = a._n || (a._n = " " + norm(a.text)), s = 0, n = 0; w.forEach(function (v) { var h = 0; if (t.indexOf(" " + v) >= 0) { h += 10; } else if (t.indexOf(v) >= 0) { h += 5; } if (k.indexOf(" " + v) >= 0) { h += 3; } if (x.length > 5) { h += Math.min(4, x.split(" " + v).length - 1); } if (h) { n++; } s += h; }); if (t.trim() === ganz || (t.trim().length > 3 && (" " + ganz + " ").indexOf(t + " ") >= 0)) { s += 15; } if (n) { aus.push({ a: a, P: P, s: s * n / w.length, titel: w.every(function (v) { return t.indexOf(v) >= 0; }) || (t.trim().length > 3 && (" " + ganz + " ").indexOf(t + " ") >= 0) }); } }); });
    return aus.sort(function (x, y) { return y.s - x.s; }).slice(0, max || 20);
  };
  /* Antwort nur, wenn der Begriff wirklich gemeint ist: der Artikelname muss in der Frage stehen */
  F.antwort = function (pakete, frage) { var l = F.suche(pakete, frage, 3).filter(function (x) { return x.titel && x.s >= 15; })[0]; return l ? { titel: l.a.t, text: l.a.kurz, url: l.a.url, a: l.a } : null; };
  F.abschnitte = function (text) { var l = [], akt = { t: "", x: "" }; String(text).split("\n").forEach(function (z) { var m = /^(==+)\s*(.+?)\s*==+$/.exec(z); if (m) { if (akt.x.trim()) { l.push(akt); } akt = { t: m[2], x: "" }; } else { akt.x += z + "\n"; } }); if (akt.x.trim()) { l.push(akt); } return l.filter(function (a) { return !/^(Einzelnachweise|Weblinks|Siehe auch|Anmerkungen|Belege)$/.test(a.t); }); };
  /* Karteikarten: der Artikel sagt im ersten Satz, was es ist. Der Begriff selbst wird in der Antwort verdeckt. */
  F.karten = function (P, n) { return P.artikel.filter(function (a) { return a.art === "begriff"; }).slice(0, n || 30).map(function (a) { var s = a.kurz.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)/g, "").replace(/\b(z|d|u|bzw|ca|Dr|Prof|lat|griech|engl|Abk|vgl)\.\s?/g, "$1\u0001 "), m = /^.{30,420}?[.!?](?=\s|$)/.exec(s); return m ? { f: "Was ist mit „" + a.t.replace(/\s*\(.*\)/, "") + "“ gemeint?", a: m[0].replace(/\u0001/g, "."), art: "paket", beleg: "Wikipedia: " + a.t } : null; }).filter(Boolean); };
  F.mb = function (n) { return n > 950000 ? String(Math.round(n / 100000) / 10).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1000)) + " KB"; };
  return F;
})();
if (typeof module !== "undefined") { module.exports = HWF; }
