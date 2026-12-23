/* Wege: wo bin ich, wo war ich, wie komme ich zurück.
   Jeder Ort (Seite + geöffnetes Ding darin + Chat) liegt auf einem Stapel. Zurück heißt immer: dahin, woher du gerade kamst. */
var HWWEG = (function () {
  "use strict";
  /* Das Menü bleibt kurz: Startseite, deine Arbeiten, die drei Sachen, die du am meisten brauchst, Einstellungen. Der Rest liegt eingeklappt unter „Alles andere“. */
  var P = {
    start: { t: "Startseite", b: "start", z: "start" },
    werkstatt: { t: "Werkstatt", s: "Von der Idee zur fertigen Arbeit", b: "stift", z: "werkstatt" }, lernen: { t: "Lernen", s: "Unterlagen rein, abfragen lassen", b: "karten", z: "lernen" }, quellen: { t: "Quellen", s: "Suchen, prüfen, richtig zitieren", b: "quellen", z: "quellen" },
    schreibtisch: { t: "Schreibtisch", s: "Texte schreiben, als Word mitnehmen", b: "stift", z: "schreibtisch" }, pruefer: { t: "Zwischenprüfer", s: "Einen Text prüfen lassen", b: "schild", z: "pruefer" }, uni: { t: "Meine Uni", s: "Vorgaben deiner Hochschule", b: "wissen", z: "uni" }, knoepfe: { t: "Eigene Knöpfe", b: "plus", z: "knoepfe" },
    gliederung: { t: "Gliederung", z: "werkzeuge", u: { reiter: "gliederung" } }, sauber: { t: "Sauber schreiben", s: "Schutz vor Plagiaten", z: "sauber" }, wissen: { t: "Grundwissen", s: "Nachschlagen, auch ohne Internet", z: "wissen" }, zeitplan: { t: "Zeitplan", z: "werkzeuge", u: { reiter: "zeitplan" } },
    gedanken: { t: "Gedanken", z: "gedanken" }, kompass: { t: "Kompass", s: "Was TARAMAX für dich gefunden hat", z: "kompass" }, werkzeug: { t: "Eigene Werkzeuge", z: "werkzeug" }, rat: { t: "Großer Rat", s: "Mehrere KIs vergleichen", z: "rat" }
  }, REST = ["werkstatt", "schreibtisch", "gliederung", "sauber", "pruefer", "lernen", "wissen", "quellen", "uni", "zeitplan", "gedanken", "kompass", "knoepfe", "werkzeug", "rat"];
  function menue(haeufig) {
    var l = haeufig.filter(function (x) { return P[x]; }).slice(0, 3);
    return [P.start, { t: "Meine Arbeiten", b: "projekte", arbeiten: true, k: [{ t: "Neue Arbeit", z: "neu" }, { t: "Alle Arbeiten", z: "projekte" }] }].concat(l.map(function (x) { return P[x]; }), [
      { t: "Einstellungen", b: "person", k: [{ t: "Profil", s: "Name, Farbe, Zitierweise", z: "ich" }, { t: "Über dich", s: "Was TARAMAX gelernt hat", z: "kennen" }, { t: "KI-Verbindungen", z: "ki" }, { t: "Sichern und mitnehmen", z: "mitnehmen" }, { t: "Bausteine", z: "bereiche" }] },
      { t: "Alles andere", b: "bereiche", k: REST.filter(function (x) { return l.indexOf(x) < 0; }).map(function (x) { var p = P[x]; return { t: p.t, s: p.s, z: p.z, u: p.u }; }) }]);
  }
  function schluessel(o) { return o ? o.s + "|" + (o.chat ? 1 : 0) + "|" + JSON.stringify(o.u || {}) : ""; }
  /* Passt der Menüpunkt zum Ort? */
  function passt(p, o) { if (!o || o.chat) { return !!(o && p.chat); } if (p.z !== o.s) { return false; } return !p.u || !p.u.reiter || p.u.reiter === (o.u || {}).reiter; }
  function gruppe(m, o) { for (var i = 0; i < m.length; i++) { var g = m[i]; if (passt(g, o) || (g.arbeiten && !o.chat && o.s === "projekt") || (g.k && g.k.some(function (p) { return passt(p, o); }))) { return g; } } return null; }
  /* „Öffne den Schreibtisch“, „Wo ist mein Zeitplan?“: nur ganz klare Sätze, sonst null */
  var NAMEN = [["start", "startseite|start|hauptseite|home"], ["projekte", "(?:alle |meine )?arbeiten|projekte"], ["ich", "profil"], ["ki", "ki-verbindungen|ki verbindungen"], ["mitnehmen", "sicherung|sichern und mitnehmen"], ["lernen", "lernen|lernraum|karteikarten"], ["pruefer", "zwischenprüfer|prüfer"], ["bereiche", "bausteine|alle werkzeuge"], ["kennen", "über dich"]];
  function wohin(text) {
    var m = /^(?:bitte )?(?:öffne|öffnen|zeig(?:e)?(?: mir)?|geh(?:e)?(?: bitte)?(?: zu[rm]?| in| auf| an)|wo (?:ist|sind|finde ich)|bring mich zu[rm]?)\s+(?:bitte\s+)?(?:(?:den|die|das|der|dem|meine[nmr]?|mein)\s+)?(.{3,30}?)(?:\s+bitte)?[.!?\s]*$/i.exec(String(text || "").trim()), i, x; if (!m) { return null; } x = m[1].toLowerCase();
    for (i = 0; i < NAMEN.length; i++) { if (new RegExp("^(?:" + NAMEN[i][1] + ")$").test(x)) { return { z: NAMEN[i][0], u: {} }; } }
    for (i in P) { if (P[i].t.toLowerCase() === x || P[i].t.toLowerCase().replace(/^(meine|eigene|großer) /, "") === x) { return { z: P[i].z, u: P[i].u || {} }; } } return null;
  }
  /* Gesprochenes zusammensetzen. Manche Android-Geräte melden „hallo“, „hallo du“, „hallo du da“ als drei fertige Stücke: Dann zählt nur das letzte. */
  function gehoert(l) {
    var fertig = [], i, t, a, b, n; for (i = 0; i < l.length; i++) { t = String(l[i][0] && l[i][0].transcript || "").replace(/\s+/g, " "); a = t.replace(/^ | $/g, "").toLowerCase(); n = fertig.length; b = n ? fertig[n - 1].replace(/^ | $/g, "").toLowerCase() : ""; if (!a) { continue; } if (b && (a === b || a.indexOf(b + " ") === 0)) { fertig[n - 1] = t; } else { fertig.push(t); } }
    return fertig.map(function (x) { return x.replace(/^ | $/g, ""); }).join(" ");
  }
  function kurz(t, n) { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).replace(/\s+$/, "") + "…" : t; }
  function neuerStapel() {
    var l = [], i = -1;
    return {
      ort: function () { return l[i] || null; }, platz: function () { return i; },
      /* "gleich" = nichts passiert, "ersetzt" = von selbst zum vorigen Ort gegangen, "neu" = weiter gegangen */
      melde: function (o) { var k = schluessel(o); if (i >= 0 && schluessel(l[i]) === k) { l[i].name = o.name; return "gleich"; } if (i > 0 && schluessel(l[i - 1]) === k) { o.y = l[i - 1].y; l[i] = o; l.length = i + 1; return "ersetzt"; } l.length = i + 1; l.push(o); i++; return "neu"; },
      vorher: function () { var k = schluessel(l[i]), j = i - 1; while (j >= 0 && schluessel(l[j]) === k) { j--; } return j; },
      hol: function (j) { return l[j] || null; }, setz: function (j) { if (l[j]) { i = j; } return l[i] || null; }, leere: function () { l = []; i = -1; }
    };
  }
  return { PUNKTE: P, REST: REST, menue: menue, schluessel: schluessel, passt: passt, gruppe: gruppe, wohin: wohin, gehoert: gehoert, kurz: kurz, neuerStapel: neuerStapel };
})();

/* c: el, zeichen, seite, seitenTitel(s), da(), chatOffen(), chat(an), lies(s), setz(s,u), name(s,u), zeichne, zeichneChat, arbeiten(), haeufig() */
function HWWEG_UI(c) {
  "use strict";
  var el = c.el, zeichen = c.zeichen, W = HWWEG, ST = W.neuerStapel(), LAUF = String(Date.now()) + Math.random(), gemalt = "", malSeite = "", wartet = false, offen = {}, zuvor = null, H = window.history;
  try { H.scrollRestoration = "manual"; } catch (e) {}
  function hier() { var s = c.seite(), u = c.lies(s) || {}; return { s: s, chat: c.chatOffen(), u: u, name: c.chatOffen() ? "Chat" : c.name(s, u) || c.seitenTitel(s, u), y: 0 }; }
  function zustand() { try { return H.state && H.state.lauf === LAUF ? H.state.platz : null; } catch (e) { return null; } }
  function melden() {
    wartet = false; if (!c.da()) { ST.leere(); leiste(); return; } if (c.seite() !== malSeite) { return; }          // die neue Seite wird gleich erst gezeichnet
    var o = hier(), r = ST.melde(o), n = { lauf: LAUF, platz: ST.platz() };
    try { if (r === "neu" && zustand() !== null && ST.platz() > 0) { H.pushState(n, ""); } else if (zustand() !== ST.platz()) { H.replaceState(n, ""); } } catch (e) {}
    leiste();
  }
  function pruefe() { if (wartet) { return; } wartet = true; if (window.Promise) { Promise.resolve().then(melden); } else { setTimeout(melden, 0); } }
  /* Vor dem Zeichnen: selber Ort? Dann bleibt die Stelle auf der Seite, sonst nach oben. */
  function vorZeichnen() { var o = c.da() ? hier() : null; o = o ? W.schluessel({ s: o.s, u: o.u }) : ""; var gleich = !!o && o === gemalt && !/^(kompass|start)\||"sicht":"ueben"/.test(o); return { gleich: gleich, y: window.pageYOffset || 0 }; }
  function nachZeichnen(v, passiv) { malSeite = c.seite(); var o = c.da() ? hier() : null, k = o ? W.schluessel({ s: o.s, u: o.u }) : "", neu = k !== gemalt; gemalt = k; try { if (v.gleich || (passiv === true && !neu)) { window.scrollTo(0, v.y); } else { window.scrollTo(0, 0); } } catch (e) {} }
  window.addEventListener("scroll", function () { var o = ST.ort(); if (o && !o.chat && !c.chatOffen() && W.schluessel({ s: o.s, u: o.u }) === gemalt && c.seite() === o.s) { o.y = window.pageYOffset || 0; } }, { passive: true });
  function stelleHer(o) {
    var y = o.y || 0, seiteDa = W.schluessel({ s: o.s, u: o.u }) === gemalt; c.chat(o.chat);
    if (seiteDa) { c.zeichneChat(); if (!o.chat) { try { window.scrollTo(0, y); } catch (e) {} } } else { c.setz(o.s, o.u || {}); c.zeichne(); try { window.scrollTo(0, y); } catch (e2) {} }
    leiste();
  }
  /* Der Browser ist gewandert (Pfeil, Wischen vom Rand, Zurück-Taste) */
  window.addEventListener("popstate", function (e) { var s = e.state; if (!s || s.lauf !== LAUF || !c.da()) { return; } if (s.platz === ST.platz() && W.schluessel(hier()) === W.schluessel(ST.ort())) { return; } menueZu(); c.blattZu(); var o = ST.setz(s.platz); if (o && c.seite() === o.s) { stelleHer(o); } });
  /* Hat popstate schon alles gezeichnet? Dann muss hashchange nichts mehr tun. */
  function schonDa() { var o = ST.ort(); return !!o && zustand() === ST.platz() && c.seite() === malSeite && W.schluessel(hier()) === W.schluessel(o); }
  function zurueck() { var j = ST.vorher(); if (j < 0) { nachHause(); return; } if (zustand() === ST.platz()) { H.go(j - ST.platz()); } else { var o = ST.hol(j); geh(o.s, o.u, o.chat); } }
  function geh(s, u, chat) { menueZu(); c.chat(!!chat); c.setz(s, u || {}); if (c.seite() === s) { c.zeichne(); } else { location.hash = "#" + s; } }
  function nachHause() { geh("start"); }

  function leisteTeile(chat) {
    var o = c.da() ? hier() : null, j = ST.vorher(), v = ST.hol(j), l = [];
    l.push(el("button", { type: "button", "class": "w-menue", "aria-label": "Menü öffnen", "aria-expanded": "false", klick: menueAuf }, [zeichen("liste", 22), el("span", { text: "Menü" })]));
    if (o && o.s === "start" && !o.chat) { l.push(el("span", { "class": "wachse w-mitte" }, [el("span", { "class": "marke", text: "TARAMAX" })])); l.push(el("a", { "class": "rund", href: "#ich", "aria-label": "Profil", title: "Profil" }, [zeichen("person")])); return l; }
    var ziel = v ? v.name : "Startseite";
    l.push(el("button", { type: "button", "class": "w-zurueck", id: chat ? "chat-zu" : "zurueck", "aria-label": "Zurück zu " + ziel, klick: zurueck }, [zeichen("zurueck", 22), el("span", { "class": "w-ziel" }, [el("span", { "class": "w-klein", text: "Zurück zu" }), el("span", { "class": "w-name", text: ziel })])]));
    l.push(el("span", { "class": "wachse" })); if (!chat) { l.push(el("button", { type: "button", "class": "rund w-chat", "aria-label": "Chat öffnen: Frag TARAMAX", title: "Chat", klick: function () { c.chat(true); c.zeichneChat(); } }, [zeichen("fragen")])); } l.push(el("button", { type: "button", "class": "rund w-haus", "aria-label": "Zur Startseite", title: "Startseite", klick: nachHause }, [zeichen("start")])); return l;
  }
  function fuelle(e, l) { while (e.firstChild) { e.removeChild(e.firstChild); } l.forEach(function (x) { if (x) { e.appendChild(x); } }); }
  function leiste() {
    var app = document.getElementById("app"), b = document.getElementById("leiste-oben"), p = document.getElementById("wo"), kopf = document.getElementById("kopf"), chat = document.getElementById("chat-leiste"), hatte = document.activeElement && document.activeElement.id;
    if (!b) { b = el("div", { id: "leiste-oben" }); app.insertBefore(b, kopf); }
    if (!c.da()) { fuelle(b, []); return; }
    if (c.seite() !== malSeite) { return; }
    var o = hier(); fuelle(b, leisteTeile(false)); if (chat) { fuelle(chat, leisteTeile(true)); }
    if (p) { var n = c.name(o.s, o.u), titel = kopf.querySelector(".titel"); fuelle(p, n ? [el("span", { text: c.seitenTitel(o.s, o.u) + " › " }), el("strong", { text: n })] : []); if (titel) { titel.className = "titel" + (n ? " nur-vorlesen" : ""); } }          // tiefer drin: „Werkstatt › Meine Arbeit“
    if (hatte === "zurueck" || hatte === "chat-zu") { var f = document.getElementById(hatte); if (f) { f.focus(); } }
  }

  /* ---------- Seitenleiste ---------- */
  function punkt(p, o) {
    var an = p.nr ? !o.chat && o.s === "projekt" && (o.u || {}).nr === p.nr : W.passt(p, o);
    return el("button", { type: "button", "class": "m-punkt" + (an ? " an" : ""), "aria-current": an ? "page" : null, klick: function () { if (an && !c.name(o.s, o.u)) { menueZu(); return; } if (p.chat) { menueZu(); c.chat(true); c.zeichneChat(); return; } if (p.nr && c.arbeitDa && c.arbeitDa(p.nr)) { menueZu(); return; } geh(p.z, p.u); } },
      [p.b ? zeichen(p.b, 22) : null, el("span", { "class": "wachse" }, [el("span", { "class": "block m-titel", text: p.t }), p.s ? el("span", { "class": "block m-satz", text: p.s }) : null]), an ? el("span", { "class": "m-hier", text: "Hier" }) : null]);
  }
  /* Zurück-Taste (Android) und Esc (PC) schließen zuerst, was obendrauf liegt. Ohne CloseWatcher räumt popstate auf. */
  var WACHE = {};
  function horche(wer, zu) {
    var w = WACHE[wer]; if (w) { delete WACHE[wer]; try { w.destroy(); } catch (e) {} } if (!zu || !window.CloseWatcher) { return; }
    try { w = WACHE[wer] = new window.CloseWatcher(); w.onclose = function () { if (WACHE[wer] === w) { delete WACHE[wer]; } zu(); }; } catch (e2) {}
  }
  function menueAuf() {
    menueZu(); zuvor = document.activeElement; var o = hier(), M = W.menue(c.haeufig()), g = W.gruppe(M, o);
    var innen = [el("div", { "class": "m-kopf" }, [el("span", { "class": "marke wachse", text: "TARAMAX" }), el("button", { type: "button", "class": "rund", id: "menue-zu", "aria-label": "Menü schließen", text: "✕", klick: menueZu })])];
    M.forEach(function (m) {
      if (!m.k) { innen.push(punkt(m, o)); return; }
      var k = m.k; if (m.arbeiten) { k = c.arbeiten().slice(0, 8).map(function (x) { return { t: W.kurz(x.titel, 60), s: x.unter, z: "projekt", u: { nr: x.nr }, nr: x.nr }; }).concat(k); }
      var auf = m === g || offen[m.t], d = el("details", { "class": "m-gruppe" + (m === g ? " an" : "") }, [el("summary", {}, [zeichen(m.b, 22), el("span", { "class": "wachse", text: m.t }), el("span", { "class": "m-pfeil" }, [zeichen("weiter", 18)])]), el("div", { "class": "m-kinder" }, k.map(function (p) { return punkt(p, o); }))]);
      if (auf) { d.setAttribute("open", "open"); } d.addEventListener("toggle", function () { offen[m.t] = d.open; }); innen.push(d);
    });
    var blatt = el("nav", { id: "menue", "aria-label": "Menü" }, innen), h = el("div", { id: "menue-huelle", klick: function (e) { if (e.target === h) { menueZu(); } } }, [blatt]);
    var ins = c.installieren(); if (ins) { blatt.appendChild(el("button", { type: "button", "class": "m-punkt m-installieren", klick: function () { menueZu(); ins(); } }, [zeichen("mitnehmen", 22), el("span", { "class": "wachse" }, [el("span", { "class": "block m-titel", text: "Als App installieren" })])])); }
    document.body.appendChild(h); horche("menue", menueZu); ["app", "chat-blatt"].forEach(function (id) { var e = document.getElementById(id); if (e) { e.setAttribute("inert", ""); } }); document.documentElement.style.overflow = "hidden";
    document.getElementById("menue-zu").focus(); var an = blatt.querySelector(".m-punkt.an"); if (an && an.offsetTop > blatt.clientHeight - 80) { blatt.scrollTop = an.offsetTop - blatt.clientHeight / 2; }
  }
  function menueZu() {
    horche("menue", null);
    var h = document.getElementById("menue-huelle"); if (!h) { return; } h.parentNode.removeChild(h); ["app", "chat-blatt"].forEach(function (id) { var e = document.getElementById(id); if (e) { e.removeAttribute("inert"); } });
    document.documentElement.style.overflow = c.chatOffen() ? "hidden" : ""; if (zuvor && document.body.contains(zuvor)) { try { zuvor.focus({ preventScroll: true }); } catch (e) {} } zuvor = null;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.keyCode === 27) { menueZu(); if (!window.CloseWatcher) { c.blattZu(); } } });
  document.addEventListener("touchstart", function () {}, { passive: true });          // erst damit zeigt das iPhone, was man gerade antippt
  return { horche: horche, pruefe: pruefe, vorZeichnen: vorZeichnen, nachZeichnen: nachZeichnen, schonDa: schonDa, zurueck: zurueck, geh: geh, nachHause: nachHause, menueAuf: menueAuf, menueZu: menueZu, stapel: ST, hier: hier };
}
if (typeof module !== "undefined") { module.exports = HWWEG; }
