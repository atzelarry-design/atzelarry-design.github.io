/* RAP-AUTOMAT – Oberfläche.
   Steht auf dem Gerüst von TARAMAX: gleiche Bedienung (Startseite mit Schreibfeld, Seitenleiste mit drei Gruppen, Zurück-Pfeil, Fragezeichen auf jeder Seite,
   Update-Knopf), gleiche KI-Schicht (ki.js), gleiche Wege (wege.js), gleiche Symbole (zeichen.js), gleiches Aussehen (aussehen.css).
   Das Reim-Wissen: ohr.js hört, methode.js arbeitet nach der Methode des Erfinders, gehirn.js kennt Stil und Grenzen, analyse.js liest fertige Texte.
   Arbeitsteilung: Die KI erfindet, das Ohr entscheidet. Was das Ohr nicht bestätigt, wird nicht gezeigt. */
(function () {
  "use strict";
  var FASSUNG = 3, KEY = "rapautomat.v1", O = window.Ohr, G = window.Gehirn, M = window.Methode, AN = window.Analyse, FV = window.Favoriten, ICH = window.RapIch, K = window.HWK, zeichen = window.RAZ.zeichen;
  window.RAZ.ZEICHEN.sprech = ["M4 5h16v11.5h-8.5L7 20.5v-4H4z", "M8 9.3h8", "M8 12.6h5"];
  window.RAZ.ZEICHEN.stern = ["m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"];
  var main = document.getElementById("main"), PANNEN = [];
  window.addEventListener("error", function (e) { PANNEN.push(String(e.message || e)); });

  /* ============================================================ kleine Helfer (wie in TARAMAX) */
  function el(tag, attrs, kinder) {
    var e = document.createElement(tag), k;
    for (k in (attrs || {})) {
      if (k === "text") { e.textContent = attrs[k]; } else if (k === "klick") { e.addEventListener("click", attrs[k]); } else if (k === "class") { e.className = attrs[k]; }
      else if (attrs[k] !== false && attrs[k] !== null && attrs[k] !== undefined) { e.setAttribute(k, attrs[k]); }
    }
    kinder = kinder || []; for (var i = 0; i < kinder.length; i++) { if (kinder[i]) { e.appendChild(typeof kinder[i] === "string" ? document.createTextNode(kinder[i]) : kinder[i]); } }
    return e;
  }
  function knopf(titel, fn, klasse, aus) { var b = el("button", { type: "button", text: titel, "class": klasse || "" }); if (aus) { b.disabled = true; } b.addEventListener("click", fn); return b; }
  function bildKnopf(bild, titel, fn, klasse, aus) { var b = el("button", { type: "button", "class": klasse || "" }, [zeichen(bild, 18), " " + titel]); if (aus) { b.disabled = true; } b.addEventListener("click", fn); return b; }
  function trim(t) { return String(t || "").replace(/^\s+|\s+$/g, ""); }
  function kurz(t, n) { t = trim(String(t || "").replace(/\s+/g, " ")); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + " …" : t; }
  function zahl(n, eins, viele) { return n + " " + (n === 1 ? eins : viele); }
  function hinweis(text, knopfText, tun) {
    var alt = document.getElementById("toast"); if (alt && alt.parentNode) { alt.parentNode.removeChild(alt); }
    var t = el("div", { "class": "toast", id: "toast", role: "status" }, [el("span", { text: text }), knopfText ? el("button", { type: "button", text: knopfText, klick: function () { if (t.parentNode) { t.parentNode.removeChild(t); } tun(); } }) : null]);
    document.body.appendChild(t); setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, knopfText ? 9000 : 5000);
  }
  function schliesseBlatt() { WG.horche("blatt", null); var h = document.getElementById("blatt"); if (h && h.parentNode) { h.parentNode.removeChild(h); } }
  /* Auswahl-Blatt von unten: Zeilen mit Symbol, Name und einem leisen Satz */
  function blatt(titel, knoepfe, texte) {
    schliesseBlatt(); var huelle = el("div", { "class": "blatt-huelle", id: "blatt", role: "dialog", "aria-modal": "true", "aria-label": titel }), innen = [el("div", { "class": "blatt-griff" }), el("strong", { "class": "blatt-titel", text: titel })];
    (texte || []).forEach(function (x) { innen.push(el("p", { "class": "hilfe-text", text: x })); });
    knoepfe.forEach(function (k) { var los = function () { schliesseBlatt(); k.tun(); }, kl = "blatt-knopf" + (k.rot ? " rot" : "") + (k.haupt ? " haupt" : "");
      innen.push(k.b ? el("button", { type: "button", "class": kl + " mit-bild", klick: los }, [zeichen(k.b, 24), el("span", { "class": "wachse" }, [el("span", { "class": "block", text: k.titel }), k.satz ? el("span", { "class": "block b-satz", text: k.satz }) : null])]) : el("button", { type: "button", "class": kl, text: k.titel, klick: los })); });
    innen.push(el("button", { type: "button", "class": "blatt-knopf leise-knopf", text: texte ? "Schließen" : "Abbrechen", klick: schliesseBlatt }));
    huelle.appendChild(el("div", { "class": "blatt" }, innen)); huelle.addEventListener("click", function (e) { if (e.target === huelle) { schliesseBlatt(); } }); document.body.appendChild(huelle); WG.horche("blatt", schliesseBlatt);
  }
  function kopiere(text, gut) {
    function fertig() { hinweis(gut || "Kopiert."); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(fertig, alt); return; } } catch (e) {} alt();
    function alt() { var t = el("textarea", { "aria-hidden": "true", style: "position:fixed;left:-999px;top:0" }); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); fertig(); } catch (e2) { hinweis("Kopieren geht hier nicht. Markier den Text selbst."); } document.body.removeChild(t); }
  }
  function ladeDatei(name, text, typ) { var a = el("a", { download: name }); a.href = URL.createObjectURL(new Blob([text], { type: typ || "text/plain" })); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 1500); }

  /* ============================================================ Speicher: alles bleibt auf dem Gerät */
  function leer() { return { v: 1, ki: null, tiefe: 1, eigenMit: false, thema: "", stil: "", regeln: [], gelernt: [], favoriten: [], favRegel: [], kommentare: [], ich: {}, vorbilder: [], merkReime: true, siebStand: { n: 0, ok: 0 }, siebLauf: [], siebEimer: {}, kleinGut: [], texte: [], meldungen: [] }; }
  var OHNE_SPEICHER = false;
  function laden() { var z = leer(), k; try { var j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && typeof j === "object") { for (k in z) { if (j[k] !== undefined && typeof j[k] === typeof z[k] || (k === "ki" && j[k] !== undefined)) { z[k] = j[k]; } } } } catch (e) { OHNE_SPEICHER = true; } return z; }
  var Z = laden();
  function sichern() { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch (e) { OHNE_SPEICHER = true; } }
  try { if (window.STARTREIME && !localStorage.getItem(KEY + ".start")) { M.einlesen(window.STARTREIME).reverse().forEach(function (p) { M.lerne(Z, p[0], p[1], true, true); }); localStorage.setItem(KEY + ".start", "1"); sichern(); } } catch (e) {}
  function kiAn() { return Z.ki === true; }
  function kiEin(an) { Z.ki = !!an; sichern(); if (an) { K.setze("frei", true); try { K.auffrischen(true).then(null, function () {}); } catch (e) {} } }

  /* ============================================================ Die KI fragen. Tests hängen sich über RAPTEST.ki ein. */
  /* Kleine KIs hören keine Reime (im Labor gemessen: fast nichts kommt durchs Ohr). Darum zuerst die großen fragen, die kleinen nur als Notlösung. */
  function schwach(v) { return /mini|small|nano|tiny|lite|horde|[-_ \/:](?:[1-9]|1[0-9])b\b/i.test(String((v && (v.name || v.id)) || "")); }
  function frag(auftrag, signal, ms, egal, temperatur) {
    if (window.RAPTEST && typeof window.RAPTEST.ki === "function") { return new Promise(function (ok) { ok(window.RAPTEST.ki(auftrag)); }).then(function (r) { if (signal && signal.aborted) { var a = new Error("Abgebrochen."); a.code = "abbruch"; throw a; } return typeof r === "string" ? { text: r, von: "Test" } : r; }); }
    function einmal(meiden) { return new Promise(function (ok, nein) {
      var zu = false, uhr = setTimeout(function () { if (!zu) { zu = true; var e = new Error("Die kostenlose KI antwortet gerade nicht. Versuch es später noch einmal."); e.code = "zeit"; nein(e); } }, ms || 100000);
      K.frage(function () { return [{ role: "user", content: auftrag }]; }, { maxVersuche: 3, signal: signal, meiden: meiden, temperatur: temperatur, timeout: Math.max(30000, (ms || 100000) - 10000) }).then(function (r) { if (zu) { return; } zu = true; clearTimeout(uhr); ok({ text: String((r && r.text) || ""), von: (r && r.verbindung && r.verbindung.name) || "" }); }, function (e) { if (zu) { return; } zu = true; clearTimeout(uhr); nein(e); });
    }); }
    var meiden = []; if (!egal) { try { var k = K.kandidaten(), w = k.filter(schwach); if (w.length && w.length < k.length) { meiden = w.map(function (v) { return v.id; }); } } catch (e) {} }
    return einmal(meiden).then(null, function (e) { if (meiden.length && e && (e.code === "alle" || e.code === "keine") && !(signal && signal.aborted)) { return einmal([]); } throw e; });
  }
  function fehlerText(e) {
    if (e && e.code === "abbruch" || e && e.name === "AbortError") { return "Angehalten."; }
    if (e && e.code === "keine") { return "Es ist keine KI verbunden. Unter „KI“ kannst du sie einschalten."; }
    if (e && e.code === "alle") { return "Die kostenlosen KIs antworten gerade nicht. Versuch es gleich noch einmal."; }
    if (e && e.code === "zeit") { return e.message; }
    return navigator.onLine === false ? "Dafür brauche ich Internet." : "Das hat nicht geklappt. Versuch es noch einmal.";
  }
  /* Sein Geschmack aus den bewerteten Lernkarten. Gespeichert sind dafür nur Zahlen (M.merkmal). */
  function geschmack() { var u = []; (Z.vorbilder || []).forEach(function (v) { u = u.concat(v.u || []); }); return M.geschmack(u.concat(FV.urteile(Z), komUrteile())); }
  function lernStand() { var g = Z.gelernt, n = 0; (Z.vorbilder || []).forEach(function (v) { n += (v.u || []).length; }); return Z.kommentare.length + "k" + Z.favoriten.length + "f" + Z.favRegel.length + ":" + g.length + ":" + (g[0] ? g[0].z + (g[0].gut ? "g" : "w") : "") + ":" + n; }
  function stilOpts() {
    var g = geschmack(), mehr = (trim(Z.stil) ? " AUSSERDEM, VON IHM SELBST: " + trim(Z.stil) : "") + (g.regeln.length ? " AN SEINEN URTEILEN GELERNT: " + g.regeln.join(" ") : ""), ich = ICH.kurz(Z, 16); if (ich) { mehr += " SO DENKT ER: " + ich; }
    return { thema: Z.thema, stil: mehr ? G.STIL + mehr : "", regeln: komSaetze(6).concat(Z.regeln), gut: M.beispiele(Z, 14, Z.eigenMit) };
  }
  /* ============================================================ Kommentare: Kleinigkeiten sagen, aus denen er lernt.
     Eintrag: { t: Text (leer, wenn privat), a: Reimwort, c: Kommentar, u: 1 gut / 0 / -1 schlecht, m: Merkmal in Zahlen, z: Zeit } */
  var GRUND = [["Genau mein Humor", 1], ["Starkes Bild", 1], ["Klingt perfekt", 1], ["Ergibt keinen Sinn", -1], ["Reimt sich nicht richtig", -1], ["Falsch betont", -1], ["Zu brav", -1], ["Zu billig", -1], ["Zu lang", -1], ["Hab ich schon zu oft gehört", -1]];
  function komUrteile() { return (Z.kommentare || []).filter(function (x) { return x.m && x.u; }).map(function (x) { x.m.u = x.u; return x.m; }); }
  function komSaetze(n) { return (Z.kommentare || []).slice(0, n || 6).map(function (x) { return "Sein Feedback" + (x.t ? " zu „" + x.t + "“" : " zu einem Reim") + ": " + x.c; }); }
  /* o: { text, anker, privat, sperren (bei „ergibt keinen Sinn“ für dieses Reimwort aussortieren), danach(kommentar), neu(kommentar) } */
  function kommentiere(o) {
    schliesseBlatt(); var wahl = {}, ta = el("textarea", { id: "kom-text", rows: "2", placeholder: "In deinen Worten, zum Beispiel: Die zweite Silbe ist zu lang.", "aria-label": "Dein Kommentar" }), chips = el("div", { "class": "chips", role: "group", "aria-label": "Schnell sagen" });
    GRUND.forEach(function (g) { var b = el("button", { type: "button", "class": "chip", "aria-pressed": "false", text: g[0], klick: function () { if (wahl[g[0]]) { delete wahl[g[0]]; } else { wahl[g[0]] = g[1]; } b.setAttribute("aria-pressed", wahl[g[0]] ? "true" : "false"); } }); chips.appendChild(b); });
    var immer = el("input", { type: "checkbox", id: "kom-immer" });
    function fertig(neu) {
      var w = Object.keys(wahl), c = w.concat(trim(ta.value) ? [trim(ta.value).slice(0, 300)] : []).join(". "), s = 0; if (!c) { hinweis("Tipp etwas an oder schreib einen Satz."); return; }
      w.forEach(function (k) { s += wahl[k]; }); var e = { t: o.privat ? "" : kurz(o.text, 90), a: o.privat ? "" : o.anker || "", c: c, u: s > 0 ? 1 : s < 0 ? -1 : 0, z: Date.now() };
      if (o.anker) { var v = M.vergleich(o.anker, o.text); if (v.stufe) { e.m = M.merkmal({ art: "paar", enden: [o.anker, o.text], n: v.n, stufe: v.stufe, woerter: Math.max(o.anker.split(" ").length, o.text.split(" ").length), laenge: 2, silben: 0 }, e.u); } }
      Z.kommentare.unshift(e); if (Z.kommentare.length > 200) { Z.kommentare.length = 200; } if (immer.checked) { Z.regeln.push(c.slice(0, 200)); if (Z.regeln.length > 12) { Z.regeln.shift(); } }
      var raus = o.sperren && o.anker && (wahl["Ergibt keinen Sinn"] || wahl["Reimt sich nicht richtig"] || wahl["Falsch betont"]); if (raus) { M.vergiss(Z, o.anker, o.text, "gut"); FV.weg(Z, o.text); M.lerne(Z, o.anker, o.text, false); }
      sichern(); schliesseBlatt(); if (o.danach) { o.danach(e); } zeichne(true); hinweis(raus ? "Gemerkt. Bei „" + kurz(o.anker, 16) + "“ zeige ich das nicht mehr." : immer.checked ? "Gemerkt. Das gilt ab jetzt immer." : "Gemerkt. Daraus lerne ich."); if (neu === true && o.neu) { o.neu(c); }
    }
    var innen = [el("div", { "class": "blatt-griff" }), el("strong", { "class": "blatt-titel", text: "Kommentar zu „" + kurz(o.text, 60) + "“" }), chips, ta, el("label", { "class": "leise", "for": "kom-immer" }, [immer, "Das soll immer gelten"])];
    if (o.neu) { innen.push(el("button", { type: "button", "class": "blatt-knopf haupt", text: "Merken und Zeile neu schreiben", klick: function () { fertig(true); } })); }
    innen.push(el("button", { type: "button", "class": "blatt-knopf" + (o.neu ? "" : " haupt"), text: "Merken", klick: function () { fertig(false); } })); innen.push(el("button", { type: "button", "class": "blatt-knopf leise-knopf", text: "Abbrechen", klick: schliesseBlatt }));
    var huelle = el("div", { "class": "blatt-huelle", id: "blatt", role: "dialog", "aria-modal": "true", "aria-label": "Kommentar" }, [el("div", { "class": "blatt" }, innen)]); huelle.addEventListener("click", function (e) { if (e.target === huelle) { schliesseBlatt(); } }); document.body.appendChild(huelle); WG.horche("blatt", schliesseBlatt);
  }
  function komKnopf(o) { return el("button", { type: "button", "class": "stern", "aria-label": "Kommentieren: " + o.text, klick: function () { kommentiere(o); } }, [zeichen("sprech", 22)]); }
  function istPrivat(text) { var k = M.norm(text); return Z.gelernt.some(function (x) { return (x.v || (x.e && !Z.eigenMit)) && (M.norm(x.a) === k || M.norm(x.r) === k); }); }
  var RUNDEN = [1, 2, 4], VERSUCHE = [2, 3, 5], TIEFE = [["blitz", "Schnell", "Eine Runde: Die KI baut aus Wörtern, die schon richtig klingen."], ["lupe", "Gründlich", "Zwei Runden: dazu freie Einfälle nach deiner Methode."], ["tiefe", "Sehr gründlich", "Vier Runden: Die KI lernt aus dem, was am Ohr durchfällt."]];
  function tiefeWahl(neu) {
    var w = el("div", { "class": "ab-tiefe", role: "group", "aria-label": "Wie gründlich?" });
    TIEFE.forEach(function (t, i) { w.appendChild(el("button", { type: "button", "aria-pressed": Z.tiefe === i + 1 ? "true" : "false", klick: function () { Z.tiefe = i + 1; sichern(); (neu || zeichne)(true); } },
      [zeichen(t[0], 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block t-name", text: t[1] }), el("span", { "class": "block t-satz", text: t[2] })]), el("span", { "class": "t-haken", "aria-hidden": "true" }, [zeichen("haken", 22)])])); });
    return w;
  }

  /* ============================================================ Wortschatz im Hintergrund (ohne Internet) */
  var arb = null, wartend = {}, arbNr = 0, arbBereit = false, arbFehler = "";
  function arbeiter() {
    if (arb || typeof Worker === "undefined") { return; }
    try { arb = new Worker("teile/werk.js"); arb.onmessage = function (e) { var d = e.data || {}; if (d.bereit) { arbBereit = true; return; } if (d.fehler) { arbFehler = d.fehler; return; } if (d.nr && wartend[d.nr]) { var f = wartend[d.nr]; delete wartend[d.nr]; f(d.kind ? d.kind : d.erg ? { erg: d.erg, bau: d.bau || [] } : null); } }; arb.onerror = function () { arbFehler = "Wortschatz nicht geladen"; var w = wartend; wartend = {}; Object.keys(w).forEach(function (k) { w[k](null); }); }; } catch (e) { arbFehler = "Wortschatz nicht geladen"; arb = null; }
  }
  function wortschatz(z) {
    arbeiter(); return new Promise(function (ok) {
      if (!arb) { ok(null); return; } var nr = ++arbNr, frei = z.frei.length ? Math.max.apply(null, z.frei) : -1, sp = z.frei.length ? Math.max(1, z.zahl - 1 - frei) : z.n;
      wartend[nr] = ok; arb.postMessage({ nr: nr, ziel: z.text, spanne: sp, max: 70, bau: !z.frei.length && z.n >= 2 }); setTimeout(function () { if (wartend[nr]) { delete wartend[nr]; ok(null); } }, 25000);
    });
  }

  /* Der Kleine (kind.js im Hintergrund): schreibt Zeilen ohne Internet aus gezählten Wortfolgen, vor allem aus den eigenen Texten */
  function eigeneZeilen() { var l = Z.kleinGut.slice(); Z.texte.forEach(function (x) { x.text.split("\n").forEach(function (z) { z = trim(z); if (z.length > 8 && z.length < 140) { l.push(z); } }); }); return l.slice(0, 600); }
  function kleiner(o) { arbeiter(); return new Promise(function (ok) { if (!arb) { ok(null); return; } var nr = ++arbNr; o.eigene = eigeneZeilen(); wartend[nr] = ok; arb.postMessage({ nr: nr, kind: o }); setTimeout(function () { if (wartend[nr]) { delete wartend[nr]; ok(null); } }, 30000); }); }
  function kleinFuellt() {
    if (K_LAEUFT) { return; } var offen = S.auswahl.filter(function (x) { return !trim(x.vor); }), enden = []; S.auswahl.forEach(function (x) { enden = enden.concat(x.ende.split(" ")); }); K_LAEUFT = "Der Kleine schreibt. Ohne Internet."; K_FEHLER = ""; zeichne(true);
    return offen.reduce(function (p, x) { return p.then(function () { return kleiner({ ende: x.ende, silben: sollSilben(x) + O.zahl(x.ende), n: 1, meiden: enden.filter(function (w) { return w.length > 4; }) }); }).then(function (r) { if (r && r.zeilen[0]) { x.vor = r.zeilen[0].vor; x.neu = true; x.fest = false; } }); }, Promise.resolve()).then(function () { var leer = S.auswahl.filter(function (x) { return !trim(x.vor); }).length; K_LAEUFT = ""; K_FEHLER = leer ? "Bei " + zahl(leer, "Zeile", "Zeilen") + " fiel dem Kleinen nichts ein, das genau passt." : ""; zeichne(true); });
  }
  /* ============================================================ Seite „Reime finden“: seine Methode */
  var S = { eingabe: "", ziel: null, q: {}, bau: [], sinn: null, treffer: [], durch: [], auswahl: [], laeuft: "", stopp: null, lauf: 0, weg: false, offen3: false, mehr: {}, fehler: "", von: "", kiRoh: 0, vorSilben: 6, reimen: false, sucht: false };
  function mische() {
    var z = S.ziel; if (!z) { return; } S.durch = []; S.q.gelernt = M.eigene(Z).concat(Z.favoriten.map(function (x) { return x.t; })); S.stand = lernStand(); var fav = {}, sicher = M.sicher(Z, z.text), zu = FV.zu(Z, ankerVon(z)), k; Z.favoriten.forEach(function (x) { fav[M.norm(x.t)] = 1; }); for (k in zu) { sicher[k] = 1; }
    S.treffer = M.sammle(z, [{ art: "Gelernt", liste: S.q.gelernt }, { art: "KI", liste: S.q.ki }, { art: "Spruch", liste: S.q.frech }, { art: "Satzstück", liste: S.q.stueck }, { art: "Wort", liste: S.q.wort }], { weg: M.weg(Z, z.text), sicher: sicher, fav: fav, durch: S.durch, sinn: S.sinn, mehrwort: geschmack().mehrwort });
  }
  function starteSuche(text, spanne) {
    text = trim(String(text || "").replace(/\s+/g, " ")); if (!text) { return; }
    var roh = M.ziel(text); if (!roh.zahl) { S.fehler = "Darin finde ich keine Silbe. Schreib ein Wort oder eine Zeile."; zeichne(); return; }
    var wunsch = geschmack().spanne, sp = spanne || (roh.frei.length ? roh.zahl : roh.zahl > 4 && roh.text.indexOf(" ") > 0 ? Math.min(roh.zahl, wunsch >= 2 ? wunsch : 4) : Math.min(roh.zahl, 7)), z = M.ziel(text, sp), tl = M.teile(z.text, z.n);
    if (S.stopp) { try { S.stopp.abort(); } catch (e) {} }
    var alt = S.ziel && M.norm(S.ziel.text) === M.norm(z.text) ? S.auswahl.filter(function (x) { return !x.eigen; }) : [];
    S.eingabe = text; S.ziel = z; S.q = { gelernt: M.eigene(Z), ki: [], frech: [], stueck: [], wort: [] }; S.bau = []; S.sinn = null; S.treffer = []; S.durch = []; S.fehler = ""; S.laeuft = ""; S.offen3 = false; S.mehr = {}; S.kiRoh = 0; S.von = ""; S.lauf++;
    S.auswahl = [{ vor: z.frei.length ? "" : tl.vor, ende: z.frei.length ? z.text : tl.ende, fest: true, eigen: true }].concat(alt);
    mische(); S.sucht = true; zeichne();
    var nr = S.lauf;
    return wortschatz(z).then(function (r) {
      if (nr !== S.lauf) { return; } S.sucht = false;
      if (r) {
        S.bau = r.bau || []; r = r.erg; S.q.frech = r.frech.liste.map(function (x) { return x.t; }); S.q.wort = r.woerter.liste.map(function (x) { return x.t; });
        S.q.stueck = M.stuecke(r.saetze.liste.map(function (x) { return x.t; }), z);
      }
      mische(); zeichne(true); if (kiAn()) { return kiSuche(false); }
    });
  }
  function status(t) { S.laeuft = t; var e = document.getElementById("r-status"); if (e) { zeichne(true); } }
  /* So sucht die KI: Runde 1 baut aus den Kästen (der Klang stimmt dann schon, gemessen: fast alles kommt durchs Ohr). Runde 2 frei nach seiner Methode, die Kästen als Klang-Hilfe.
     Danach Nachbessern mit dem, was am Ohr durchfiel.
     Zum Schluss sortiert ein Sinn-Richter: Was ein Mensch so sagen würde, kommt nach vorn. */
  /* Was die KI nicht noch einmal bringen soll: zuerst ihre eigenen Treffer und das Gelernte, dann das Beste aus dem Wortschatz */
  function schonDa(treffer) {
    var vorn = [], rest = [], privat = {}; { Z.gelernt.forEach(function (x) { if (x.v || (x.e && !Z.eigenMit)) { privat[M.norm(x.a)] = privat[M.norm(x.r)] = 1; } }); }   /* Selbst Beigebrachtes bleibt ohne Erlaubnis auf dem Gerät */
    treffer.forEach(function (t) { if (privat[M.norm(t.t)]) { return; } (t.art === "KI" || t.art === "Gelernt" ? vorn : rest).push(t.t); }); return vorn.slice(0, 40).concat(rest.slice(0, 25));
  }
  function sinnRichter(z, treffer, sinn, signal) {
    var l = treffer.filter(function (t) { return t.art === "KI" && t.stufe <= 2 && sinn[M.norm(t.t)] === undefined; }).slice(0, 40); if (l.length < 5) { return Promise.resolve(false); }
    return frag(M.richterAuftrag(z, l.map(function (t) { return t.t; })), signal, 70000, false, 0.2).then(function (a) {
      var gut = M.liesRichter(a.text, l.length), basis = Object.keys(sinn).length; if (!gut.length) { return false; }
      l.forEach(function (t, i) { var p = gut.indexOf(i); sinn[M.norm(t.t)] = p >= 0 ? basis + p : -1; }); return true;
    }, function (e) { if (e && e.code === "abbruch") { throw e; } return false; /* ohne Richter bleibt die Reihenfolge des Ohrs */ });
  }
  function kiSuche(mehr) {
    var z = S.ziel; if (!z || S.stopp) { return Promise.resolve(); }
    var runden = mehr ? 1 : RUNDEN[Z.tiefe - 1], nr = S.lauf, stopp = typeof AbortController !== "undefined" ? new AbortController() : { signal: {}, abort: function () { this.signal.aborted = true; } }; S.stopp = stopp; S.fehler = "";
    function auftragFuer(r) {
      var o = stilOpts(), gut = S.treffer.filter(function (t) { return t.art === "KI" && t.stufe <= 2; }).map(function (t) { return t.t; }); o.schon = schonDa(S.treffer); o.plaene = S.bau;
      if (!mehr && r === 0 && !S.q.ki.length) { return S.bau.length ? M.bauAuftrag(z, S.bau, o) : M.endenAuftrag(z, o); }
      if (!mehr && r === 1 && S.bau.length) { return M.endenAuftrag(z, o); }
      return M.nachAuftrag(z, o, S.durch.slice(-12), gut);
    }
    function eine(r) {
      if (r >= runden || stopp.signal.aborted || nr !== S.lauf) { return Promise.resolve(); }
      status("Die KI erfindet Reime" + (runden > 1 ? " (Runde " + (r + 1) + " von " + runden + ")" : "") + ". Das Ohr prüft jeden. Kostenlose KIs brauchen dafür oft eine Minute." + (S.treffer.length ? " Die Reime aus dem Wortschatz stehen schon unten." : ""));
      return frag(auftragFuer(r), stopp.signal, 0, false, 0.8).then(function (a) {
        if (nr !== S.lauf) { return; } S.von = a.von || S.von; var neu = M.liesListe(a.text); S.kiRoh += neu.length; S.q.ki = S.q.ki.concat(neu); mische(); zeichne(true); return eine(r + 1);
      });
    }
    function richter() {
      if (stopp.signal.aborted || nr !== S.lauf) { return; } var sinn = S.sinn || {};
      if (S.treffer.filter(function (t) { return t.art === "KI" && t.stufe <= 2 && sinn[M.norm(t.t)] === undefined; }).length < 5) { return; }
      status("Die KI sortiert: Was davon würde ein Mensch so sagen?");
      return sinnRichter(z, S.treffer, sinn, stopp.signal).then(function (ja) { if (ja && nr === S.lauf) { S.sinn = sinn; mische(); zeichne(true); } });
    }
    return Promise.resolve().then(function () { return eine(0); }).then(richter).then(function () { if (nr === S.lauf) { S.stopp = null; S.laeuft = ""; zeichne(true); } }, function (e) { if (nr === S.lauf) { S.stopp = null; S.laeuft = ""; S.fehler = fehlerText(e); zeichne(true); } });
  }
  function gewaehlt(t) { return S.auswahl.some(function (x) { return !x.eigen && M.norm(x.ende) === M.norm(t); }); }
  /* Gelernt wird auf das Reim-Ende, nicht auf die ganze Zeile. So gilt es auch, wenn das Wort später in einer anderen Zeile steht. */
  function ankerVon(z) { return z.frei.length ? z.text : M.teile(z.text, z.n).ende; }
  function nachVergessen(text, raus, dazu) {
    sichern(); zeichne(true);
    hinweis(text, "Rückgängig", function () { (dazu || []).forEach(function (x) { M.vergiss(Z, x.a, x.r, x.art); }); M.zurueck(Z, raus); sichern(); zeichne(true); });
  }
  /* Favorit an oder aus. Er wird dabei gelernt und ordnet sich von selbst ein. */
  function favorit(text, anker) {
    if (FV.hat(Z, text)) { var raus = FV.weg(Z, text); sichern(); zeichne(true); hinweis("Kein Favorit mehr: " + kurz(text, 26), "Rückgängig", function () { FV.zurueck(Z, raus); sichern(); zeichne(true); }); return; }
    if (!FV.dazu(Z, text, anker)) { return; } if (anker && !M.sicher(Z, anker)[M.norm(text)]) { M.lerne(Z, anker, text, true); } sichern(); zeichne(true);
    var g = FV.gruppen(Z).filter(function (g) { return g.liste.some(function (x) { return M.norm(x.t) === M.norm(text); }); })[0], n = g ? g.liste.length - 1 : 0;
    hinweis(n ? "Favorit. Steht jetzt bei „" + kurz(g.titel, 18) + "“ (" + (n + 1) + ")." : "Favorit gespeichert.", "Ansehen", function () { WG.geh("favoriten"); });
  }
  function sternKnopf(text, anker) { var an = FV.hat(Z, text); return el("button", { type: "button", "class": "stern" + (an ? " an" : ""), "aria-pressed": an ? "true" : "false", "aria-label": (an ? "Kein Favorit mehr: " : "Als Favorit speichern: ") + text, klick: function () { favorit(text, anker); } }, [zeichen("stern", 22)]); }
  function tippReim(t) {
    var z = S.ziel, anker = ankerVon(z), k = M.norm(t.t);
    if (S.lieb) { favorit(t.t, anker); return; } if (S.kom) { kommentiere({ text: t.t, anker: anker, privat: istPrivat(t.t), sperren: true }); return; }
    if (S.weg) {   /* Aussortieren: War der Reim gelernt, wird er dabei vergessen. Bei diesem Reimwort kommt er nicht wieder. */
      var raus = M.vergiss(Z, anker, t.t, "gut"); M.lerne(Z, anker, t.t, false);
      S.auswahl = S.auswahl.filter(function (x) { return x.eigen || M.norm(x.ende) !== k; });
      nachVergessen((raus.length ? "Vergessen und aussortiert: " : "Aussortiert: ") + kurz(t.t, 30), raus, [{ a: anker, r: t.t, art: "weg" }]); return;
    }
    if (gewaehlt(t.t)) {   /* Wieder abwählen: Was erst durch dieses Antippen gelernt wurde, ist damit vergessen. Selbst Beigebrachtes bleibt. */
      var alt = S.auswahl.filter(function (x) { return !x.eigen && M.norm(x.ende) === k; })[0]; S.auswahl = S.auswahl.filter(function (x) { return x.eigen || M.norm(x.ende) !== k; }); if (alt && !alt.war) { M.vergiss(Z, anker, t.t, "gut"); }
    } else { var schon = !!M.sicher(Z, z.text)[k]; S.auswahl.push({ vor: "", ende: t.t, fest: false, war: schon }); if (!schon) { M.lerne(Z, anker, t.t, true); } }
    sichern(); zeichne(true);
  }
  function silbenBild(text, reimN, frei) {
    var b = M.bild(text), n = b.silben, kinder = [], letzt = -1;
    if (!b.teile) { return el("p", { "class": "leise", text: zahl(n, "Silbe", "Silben") + " · Klang " + b.klang }); }
    var vok = b.klang.split("-");
    b.teile.forEach(function (x) {
      if (letzt >= 0 && x.w !== letzt) { kinder.push(el("span", { "class": "silbe luecke", "aria-hidden": "true" })); } letzt = x.w;
      var p = x.p + (x.n ? x.n - 1 : 0), imReim = reimN && p >= n - reimN, istFrei = frei && frei.indexOf(p) >= 0;
      kinder.push(el("span", { "class": "silbe" + (x.stark ? " stark" : "") + (imReim && !istFrei ? " reim" : "") + (istFrei ? " frei" : "") }, [x.t, el("small", { text: x.n ? vok.slice(x.p, x.p + x.n).join("-") : vok[x.p] })]));
    });
    return el("div", { "class": "silben", "aria-label": zahl(n, "Silbe", "Silben") + ", Klang " + b.klang }, kinder);
  }
  function zeigeReime() {
    if (S.ziel && S.stand !== lernStand()) { mische(); }   /* Wurde inzwischen etwas gelernt oder vergessen, stimmt die Liste sofort wieder */
    var z = S.ziel, out = [], inp = el("input", { id: "r-eingabe", type: "text", placeholder: "Wort oder Zeile", "aria-label": "Reimwort oder Zeile", autocomplete: "off", autocapitalize: "off", enterkeyhint: "search" }); inp.value = S.eingabe;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); starteSuche(inp.value); } });
    out.push(el("div", { "class": "zeile" }, [el("div", { "class": "wachse" }, [inp]), knopf("Reime finden", function () { starteSuche(inp.value); }, "haupt")]));
    if (S.fehler && !z) { out.push(el("p", { "class": "fehler-text", role: "alert", text: S.fehler })); }
    if (!z) {
      out.push(el("div", { "class": "karte" }, [el("strong", { text: "So geht es" }), el("p", { text: "1. Schreib ein Wort oder eine ganze Zeile. Zum Beispiel: Dosenbier." }), el("p", { text: "2. Tipp die Reime an, die dir gefallen. Daraus lerne ich deinen Geschmack." }), el("p", { text: "3. Unten stehen deine Zeilen. Schreib bei einer den Anfang, den Rest fülle ich passend dazu." }),
        el("p", { "class": "leise", text: "Trick: Wörter in Klammern sind freie Silben. Bei „Hebel (im) Sitz“ muss nur Hebel und Sitz reimen." })]));
      if (kiAn()) { out.push(tiefeWahl()); } else { out.push(kiKarte()); }
      return out;
    }
    out.push(silbenBild(z.roh, z.n, z.frei));
    if (!z.frei.length && z.zahl > 1) {
      var sp = el("div", { "class": "spanne", role: "group", "aria-label": "Wie viele Silben sollen reimen?" }), i;
      for (i = 1; i <= Math.min(z.zahl, 7); i++) { (function (n) { sp.appendChild(el("button", { type: "button", "aria-pressed": n === z.n ? "true" : "false", "aria-label": zahl(n, "Silbe", "Silben"), text: String(n), klick: function () { starteSuche(S.eingabe, n); } })); })(i); }
      out.push(el("p", { "class": "leise klein-text", text: "Wie viele Silben sollen reimen? Gerade: die letzten " + z.n + " (Klang " + z.klang + ")." })); out.push(sp);
    }
    /* Stand: Wer sucht gerade, was kam heraus */
    var st = [];
    if (S.laeuft) { st.push(el("span", { "class": "punkt-lauf", "aria-hidden": "true" })); st.push(el("span", { "class": "wachse", text: S.laeuft })); st.push(knopf("Anhalten", function () { if (S.stopp) { S.stopp.abort(); } }, "klein")); }
    else if (S.sucht) { st.push(el("span", { "class": "punkt-lauf", "aria-hidden": "true" })); st.push(el("span", { "class": "wachse", text: "Ich suche im eingebauten Wortschatz …" })); }
    else { st.push(el("span", { "class": "wachse", text: zahl(S.treffer.length, "Reim", "Reime") + " gefunden." + (S.kiRoh ? " Von " + S.kiRoh + " Einfällen der KI hat das Ohr " + S.treffer.filter(function (t) { return t.art === "KI"; }).length + " durchgelassen." + (S.sinn ? " " + S.treffer.filter(function (t) { return t.sinn === "gut"; }).length + " davon stehen vorn, weil sie Sinn ergeben." : "") : "") + (arbFehler && !S.treffer.length ? " Der Wortschatz ist nicht geladen." : "") })); }
    out.push(el("div", { "class": "lauf", id: "r-status", role: "status" }, st));
    if (S.fehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: S.fehler })); }
    [1, 2, 3].forEach(function (stufe) {
      var l = S.treffer.filter(function (t) { return t.stufe === stufe; }), grenze = S.mehr[stufe] || 24; if (!l.length) { return; }
      if (stufe === 3 && !S.offen3) { out.push(knopf("Auch zeigen: „Klingt ähnlich“ (" + l.length + ")", function () { S.offen3 = true; zeichne(true); }, "klein")); return; }
      out.push(el("div", { "class": "treffer-kopf" }, [el("h3", { text: M.NAMEN[stufe] }), el("span", { "class": "leise klein-text", text: String(l.length) })]));
      out.push(el("div", { "class": "treffer", id: "tr-" + stufe }, l.slice(0, grenze).map(function (t) { return el("button", { type: "button", "class": "reimknopf s" + t.stufe + (t.sinn === "salat" ? " salat" : ""), "aria-pressed": gewaehlt(t.t) ? "true" : "false", klick: function () { tippReim(t); } }, [t.fav ? zeichen("stern", 15) : null, t.t, t.art === "Gelernt" && !t.fav ? el("small", { text: "von dir" }) : null]); })));
      if (l.length > grenze) { out.push(knopf("Mehr zeigen", function () { S.mehr[stufe] = grenze + 30; zeichne(true); }, "klein")); }
    });
    var akt = [];
    if (kiAn()) { akt.push(bildKnopf("funke", "Mehr Vorschläge", function () { kiSuche(true); }, "", !!S.stopp)); } else { akt.push(bildKnopf("ki", "KI einschalten", function () { kiFrage(function () { kiSuche(false); }); })); }
    if (S.treffer.length) { akt.push(bildKnopf("stern", S.lieb ? "Fertig mit Favoriten" : "Favoriten wählen", function () { S.lieb = !S.lieb; S.weg = false; S.kom = false; zeichne(true); }, S.lieb ? "haupt" : "")); }
    if (S.treffer.length) { akt.push(bildKnopf("runter", S.weg ? "Fertig mit Aussortieren" : "Schlechte aussortieren", function () { S.weg = !S.weg; S.lieb = false; S.kom = false; zeichne(true); }, S.weg ? "haupt" : "")); akt.push(bildKnopf("sprech", S.kom ? "Fertig mit Kommentieren" : "Kommentieren", function () { S.kom = !S.kom; S.weg = false; S.lieb = false; zeichne(true); }, S.kom ? "haupt" : "")); }
    out.push(el("div", { "class": "zeile" }, akt));
    if (S.kom) { out.push(el("p", { "class": "klein-text", text: "Tipp jetzt oben einen Reim an und sag, was gut oder schlecht daran ist." })); }
    if (S.lieb) { out.push(el("p", { "class": "klein-text", text: "Tipp jetzt oben die Reime an, die du besonders gut findest. Noch einmal tippen nimmt den Stern weg." })); }
    if (S.weg) { out.push(el("p", { "class": "warn-text klein-text", text: "Jetzt fliegt raus, was du antippst. War es gelernt, vergesse ich es dabei. Bei diesem Reimwort kommt es nicht wieder." })); }
    out.push(ketteKarte());
    return out;
  }

  /* Seine Idee „Reim wählen, Lücke füllen“: Die Enden stehen fest, davor ein Feld für den Anfang der Zeile */
  function vorlage() { return S.auswahl.filter(function (x) { return x.fest && trim(x.vor); })[0] || null; }
  function sollSilben(x) { var v = vorlage(); return v ? O.zahl(v.vor) : S.vorSilben; }
  function ketteText() { return S.auswahl.map(function (x) { return trim(trim(x.vor) + " " + x.ende); }).join("\n"); }
  function ketteKarte() {
    var out = [el("h3", { text: "Deine Zeilen" })], v = vorlage(), offen = S.auswahl.filter(function (x) { return !trim(x.vor); }).length;
    if (S.auswahl.length < 2) { out.push(el("p", { "class": "leise", text: "Tipp oben Reime an. Sie landen hier als Zeilen." })); }
    else { out.push(el("p", { "class": "leise", text: v ? "Vorlage: " + zahl(O.zahl(v.vor), "Silbe", "Silben") + " vor dem Reim. So lang werden auch die anderen Anfänge." : "Schreib bei einer Zeile den Anfang. Danach fülle ich die anderen passend dazu." })); }
    var k = el("div", { "class": "kette", id: "kette" });
    S.auswahl.forEach(function (x, i) {
      var inp = el("input", { id: "kz-" + i, type: "text", placeholder: "Anfang der Zeile", "aria-label": "Anfang von Zeile " + (i + 1), autocomplete: "off" }), soll = sollSilben(x), n = O.zahl(x.vor), zl = el("span", { "class": "zahl" + (trim(x.vor) && v && x !== v && n !== soll ? " falsch" : ""), text: trim(x.vor) ? zahl(n, "Silbe", "Silben") : "" }); inp.value = x.vor;
      inp.addEventListener("input", function () { x.vor = inp.value; x.fest = !!trim(inp.value); x.neu = false; var m = O.zahl(x.vor); zl.textContent = trim(x.vor) ? zahl(m, "Silbe", "Silben") : ""; });
      inp.addEventListener("change", function () { zeichne(true); });
      k.appendChild(el("div", { "class": "kz" }, [inp, el("span", { "class": "ende", text: x.ende }), zl, !x.eigen ? sternKnopf(x.ende, ankerVon(S.ziel)) : null, trim(x.vor) && !K_LAEUFT ? komKnopf({ text: trim(x.vor + " " + x.ende), neu: x.neu && kiAn() ? function (c) { generiere(i, c); } : null }) : null, x.neu && !K_LAEUFT ? knopf("Noch mal", function () { generiere(i); }, "klein") : null, !x.eigen ? el("button", { type: "button", "class": "klein", "aria-label": "Zeile entfernen", text: "✕", klick: function () { S.auswahl.splice(i, 1); zeichne(true); } }) : null]));
    });
    out.push(k);
    if (S.auswahl.length > 1) {
      if (!v) { var w = el("div", { "class": "spanne", role: "group", "aria-label": "Silben vor dem Reim" }); [4, 5, 6, 7, 8, 9].forEach(function (n) { w.appendChild(el("button", { type: "button", "aria-pressed": S.vorSilben === n ? "true" : "false", text: String(n), klick: function () { S.vorSilben = n; zeichne(true); } })); }); out.push(el("p", { "class": "leise klein-text", text: "Ohne Vorlage: So viele Silben schreibe ich vor jeden Reim." })); out.push(w); }
      else { out.push(el("label", { "class": "leise" }, [(function () { var c = el("input", { type: "checkbox", id: "k-reimen" }); c.checked = S.reimen; c.addEventListener("change", function () { S.reimen = c.checked; }); return c; })(), "Der Anfang soll sich auch reimen (schwerer)"])); }
      if (K_LAEUFT) { out.push(el("div", { "class": "lauf", role: "status" }, [el("span", { "class": "punkt-lauf", "aria-hidden": "true" }), el("span", { "class": "wachse", text: K_LAEUFT }), knopf("Anhalten", function () { if (K_STOPP) { K_STOPP.abort(); } }, "klein")])); }
      if (K_FEHLER) { out.push(el("p", { "class": "fehler-text", role: "alert", text: K_FEHLER })); }
      out.push(el("div", { "class": "zeile" }, [bildKnopf("funke", offen ? "Generieren" : "Alles gefüllt", function () { if (!kiAn()) { kiFrage(function () { generiere(-1); }); return; } generiere(-1); }, "haupt", !offen || !!K_LAEUFT), bildKnopf("person", "Der Kleine füllt", kleinFuellt, "", !offen || !!K_LAEUFT), bildKnopf("blatt", "Kopieren", function () { kopiere(ketteText()); }), bildKnopf("mitnehmen", "Speichern", function () { speichereText(S.ziel.text, ketteText()); })]));
    }
    return el("section", { "class": "karte", id: "zeilen" }, out);
  }
  var K_LAEUFT = "", K_STOPP = null, K_FEHLER = "";
  /* nur: Nummer einer Zeile, die neu geschrieben werden soll, sonst -1 = alle leeren */
  function generiere(nur, wunsch) {
    if (K_LAEUFT) { return Promise.resolve(); }
    var v = vorlage(), ziel = S.auswahl.map(function (x, i) { return nur >= 0 ? i === nur : !trim(x.vor); }), max = VERSUCHE[Z.tiefe - 1], stopp = typeof AbortController !== "undefined" ? new AbortController() : { signal: {}, abort: function () { this.signal.aborted = true; } }, hinweise = [], fast = {};
    if (!ziel.some(Boolean)) { return Promise.resolve(); } K_STOPP = stopp; K_FEHLER = "";
    function runde(r) {
      var offen = S.auswahl.map(function (x, i) { return ziel[i] && (!trim(x.vor) || (nur === i && r === 0)); });
      if (r >= max || !offen.some(Boolean) || stopp.signal.aborted) { return Promise.resolve(); }
      K_LAEUFT = "Ich schreibe die Anfänge" + (r ? " (Versuch " + (r + 1) + ")" : "") + ". Das Ohr zählt die Silben."; zeichne(true);
      var Zl = S.auswahl.map(function (x, i) { return { vor: offen[i] ? "" : trim(x.vor), ende: x.ende, fest: !offen[i] && !!trim(x.vor), n: sollSilben(x) }; }), o = stilOpts(); o.zeilen = Zl; o.reimen = S.reimen && !!v; o.hinweise = hinweise.slice(-6);
      var alt = nur >= 0 && S.auswahl[nur] ? trim(S.auswahl[nur].vor) : "";
      return frag(M.vorspannAuftrag(o) + (alt && r === 0 ? "\nSchreib Zeile " + (nur + 1) + " deutlich anders als bisher („" + alt + "“)." + (wunsch ? " Sein Kommentar dazu: " + wunsch : "") : ""), stopp.signal).then(function (a) {
        var neu = M.liesVorspann(a.text, Zl); hinweise = [];
        Object.keys(neu).forEach(function (k) { var i = +k, x = S.auswahl[i]; if (!offen[i]) { return; } var p = M.pruefVorspann(neu[i], Zl[i], { reimen: o.reimen, vorlage: v && v.vor, enden: Zl.map(function (y) { return y.ende; }) });
          if (p.gut) { x.vor = neu[i]; x.fest = false; x.neu = true; } else { hinweise.push({ nr: i + 1, t: neu[i], grund: p.grund }); if (Math.abs(p.silben - Zl[i].n) === 1 && !/wiederholt/.test(p.grund)) { fast[i] = neu[i]; } } });
        if (nur >= 0 && S.auswahl[nur] && trim(S.auswahl[nur].vor) === alt && r === 0) { /* nichts Neues gekommen: noch ein Versuch */ }
        return runde(r + 1);
      });
    }
    if (nur >= 0 && S.auswahl[nur]) { S.auswahl[nur]._alt = S.auswahl[nur].vor; S.auswahl[nur].vor = ""; }
    return runde(0).then(function () {
      /* Was nicht genau passt, wird nicht still untergeschoben: Ein Fast-Treffer kommt mit sichtbarer Zahl, sonst bleibt die Lücke offen */
      var leer = 0; S.auswahl.forEach(function (x, i) { if (!ziel[i] || trim(x.vor)) { return; } if (fast[i]) { x.vor = fast[i]; x.neu = true; x.fest = false; } else if (x._alt) { x.vor = x._alt; x.neu = true; } else { leer++; } delete x._alt; });
      K_LAEUFT = ""; K_STOPP = null; K_FEHLER = leer ? zahl(leer, "Lücke ist", "Lücken sind") + " offen geblieben. Dafür fand ich nichts, das genau passt. Tipp noch einmal auf „Generieren“." : ""; zeichne(true);
    }, function (e) { S.auswahl.forEach(function (x) { if (x._alt && !trim(x.vor)) { x.vor = x._alt; } delete x._alt; }); K_LAEUFT = ""; K_STOPP = null; K_FEHLER = fehlerText(e); zeichne(true); });
  }

  /* ============================================================ Meine Texte */
  function speichereText(titel, text) { var id = "t" + Date.now().toString(36); Z.texte.unshift({ id: id, titel: kurz(titel, 60), text: text, zeit: Date.now() }); if (Z.texte.length > 60) { Z.texte.length = 60; } sichern(); hinweis("Gespeichert. Du findest es im Menü unter „Meine Texte“."); return id; }
  function textVon(id) { return Z.texte.filter(function (x) { return x.id === id; })[0] || null; }
  function zeigeText() {
    var x = textVon((ORT.text || {}).id); if (!x) { return [el("p", { "class": "leise", text: "Diesen Text gibt es nicht mehr." }), knopf("Zur Startseite", function () { WG.nachHause(); }, "haupt")]; }
    var ta = el("textarea", { id: "t-text", rows: String(Math.max(6, x.text.split("\n").length + 2)), "aria-label": "Dein Text" }); ta.value = x.text; ta.addEventListener("input", function () { x.text = ta.value; sichern(); });
    return [el("p", { "class": "leise", text: "Gespeichert am " + new Date(x.zeit).toLocaleDateString("de-DE") + ". Du kannst hier weiterschreiben, es wird von selbst gesichert." }), ta,
      el("div", { "class": "zeile" }, [bildKnopf("blatt", "Kopieren", function () { kopiere(x.text); }), bildKnopf("pruef", "Prüfen", function () { P.text = x.text; P.erg = null; WG.geh("pruefen"); pruefe(); }), bildKnopf("lupe", "Weiter reimen", function () { var l = x.text.split("\n").filter(trim); WG.geh("reime"); starteSuche(l[0] || x.titel); }),
        knopf("Löschen", function () { blatt("„" + x.titel + "“ wirklich löschen?", [{ titel: "Ja, löschen", rot: true, tun: function () { Z.texte = Z.texte.filter(function (y) { return y !== x; }); sichern(); WG.nachHause(); } }]); }, "klein")])];
  }

  /* ============================================================ Strophe schreiben: von hinten nach vorn */
  var V = { thema: "", zahl: 8, silben: 11, laeuft: false, i: -1, live: [], zeilen: [], fehler: "", stopp: null, von: "" }, SCHRITTE = ["Reimwort zum Thema suchen", "Reime sammeln, das Ohr prüft", "Zeilen von hinten nach vorn schreiben", "Silben zählen und nachbessern"];
  function vSag(i, t) { V.i = i; V.live[i] = t || SCHRITTE[i]; if (seite() === "schreiben") { zeichne(true); } }
  function strophe() {
    if (V.laeuft) { return Promise.resolve(); }
    var teile = Math.ceil(V.zahl / 4), schon = [], stopp = typeof AbortController !== "undefined" ? new AbortController() : { signal: {}, abort: function () { this.signal.aborted = true; } }, sig = stopp.signal, o0 = stilOpts(), runden = RUNDEN[Z.tiefe - 1], max = VERSUCHE[Z.tiefe - 1];
    V.laeuft = true; V.zeilen = []; V.fehler = ""; V.live = []; V.stopp = stopp; o0.thema = trim(V.thema) || Z.thema;
    function halt() { if (sig.aborted) { var e = new Error("Angehalten."); e.code = "abbruch"; throw e; } }
    function reimeFuer(z, brauche) {
      var q = { gelernt: M.eigene(Z), ki: [], frech: [], stueck: [], wort: [] }, durch = [], tr = [], bau = [], sinn = {};
      /* Für die Strophe zählt der Sinn mehr als die letzte Feinheit im Klang: erst Gelerntes und was der Richter gut fand, dann Sprüche und Satzstücke mit Bild */
      function wert(t) { return t.art === "Gelernt" || t.sinn === "gut" ? 0 : t.art === "Spruch" ? 1 : t.art === "Satzstück" && M.bildhaft(t.t) ? 2 : t.art === "KI" && t.sinn !== "salat" ? 3 : 9; }
      function misch() { durch = []; tr = M.sammle(z, [{ art: "Gelernt", liste: q.gelernt }, { art: "KI", liste: q.ki }, { art: "Spruch", liste: q.frech }, { art: "Satzstück", liste: q.stueck }], { weg: M.weg(Z, z.text), sicher: M.sicher(Z, z.text), durch: durch, jeEnde: 1, sinn: Object.keys(sinn).length ? sinn : null }).filter(function (t) { return t.stufe <= 2 && wert(t) < 9; }); tr.sort(function (a, b) { return wert(a) - wert(b) || a.stufe - b.stufe || b.rang - a.rang; }); }
      return wortschatz(z).then(function (r) { if (r) { bau = r.bau || []; r = r.erg; q.frech = r.frech.liste.map(function (x) { return x.t; }); q.stueck = M.stuecke(r.saetze.liste.map(function (x) { return x.t; }), z); } misch(); })
        .then(function runde(r) { r = r || 0; halt(); if (r >= runden) { return tr; } var o = stilOpts(); o.thema = o0.thema; o.schon = schonDa(tr); o.zahl = 20; o.plaene = bau;
          return frag(r === 0 ? (bau.length ? M.bauAuftrag(z, bau, o) : M.endenAuftrag(z, o)) : r === 1 && bau.length ? M.endenAuftrag(z, o) : M.nachAuftrag(z, o, durch.slice(-10), tr.filter(function (t) { return t.art === "KI"; }).map(function (t) { return t.t; })), sig, 0, false, 0.8).then(function (a) { V.von = a.von || V.von; q.ki = q.ki.concat(M.liesListe(a.text)); misch(); return tr.filter(function (t) { return t.art === "KI"; }).length >= brauche + 3 ? tr : runde(r + 1); }); })
        .then(function () { halt(); return sinnRichter(z, tr, sinn, sig); }).then(function () { misch(); return tr; });
    }
    function teil(g) {
      if (g >= teile) { return Promise.resolve(); } halt();
      var je = Math.min(4, V.zahl - g * 4), wo = teile > 1 ? " (Teil " + (g + 1) + " von " + teile + ")" : "", anker = "", z = null, enden = [];
      vSag(0, SCHRITTE[0] + wo);
      return frag(M.ankerAuftrag({ thema: o0.thema, vorher: V.zeilen.map(function (x) { return x.t; }), schon: schon, stil: o0.stil, regeln: o0.regeln }), sig).then(function (a) {
        V.von = a.von || V.von; var l = M.liesListe(a.text).filter(function (t) { var n = O.zahl(t); return n >= 3 && n <= 6 && schon.indexOf(M.norm(t)) < 0; }).slice(0, 3);
        if (!l.length) { throw new Error("Die KI hat kein brauchbares Reimwort geliefert. Versuch es noch einmal."); }
        function probier(k) {
          halt(); if (k >= l.length) { if (enden.length >= 1) { return null; } throw new Error("Zu diesem Thema fand ich keine Reime, die das Ohr durchlässt. Versuch ein anderes Thema."); }
          anker = l[k]; z = M.ziel(anker, Math.min(O.zahl(anker), 4)); vSag(1, "Reime auf „" + anker + "“ sammeln, das Ohr prüft" + wo);
          return reimeFuer(z, je - 1).then(function (tr) { var beste = tr.slice(0, je - 1); if (beste.length >= je - 1 || k === l.length - 1 && beste.length) { enden = beste; return null; } if (beste.length > enden.length) { enden = beste; } return probier(k + 1); });
        }
        return probier(0);
      }).then(function () {
        schon.push(M.norm(anker)); var Zl = [{ vor: "", ende: anker }].concat(enden.map(function (t) { return { vor: "", ende: t.t }; })); Zl.forEach(function (x) { x.n = Math.max(2, V.silben - O.zahl(x.ende)); });
        var hinweise = [], fast = {};
        function runde(r) {
          halt(); var offen = Zl.filter(function (x) { return !x.vor; }); if (!offen.length || r >= max + 1) { return null; }
          vSag(r ? 3 : 2, (r ? SCHRITTE[3] : SCHRITTE[2]) + wo); var o = stilOpts(); o.thema = o0.thema; o.hinweise = hinweise.slice(-6); o.zeilen = Zl.map(function (x) { return { vor: x.vor, ende: x.ende, fest: !!x.vor, n: x.n }; });
          return frag(M.vorspannAuftrag(o) + (V.zeilen.length ? "\n\nDIE STROPHE BISHER (daran anschließen):\n" + V.zeilen.map(function (x) { return x.t; }).join("\n") : ""), sig).then(function (a) {
            var neu = M.liesVorspann(a.text, o.zeilen); hinweise = [];
            Object.keys(neu).forEach(function (k) { var x = Zl[+k]; if (x.vor) { return; } var p = M.pruefVorspann(neu[k], x, { enden: Zl.map(function (y) { return y.ende; }) }); if (p.gut) { x.vor = neu[k]; } else { hinweise.push({ nr: +k + 1, t: neu[k], grund: p.grund }); if (Math.abs(p.silben - x.n) <= 1 && !/wiederholt/.test(p.grund)) { fast[k] = neu[k]; } } });
            return runde(r + 1);
          });
        }
        return runde(0).then(function () { Zl.forEach(function (x, k) { var vor = x.vor || fast[k] || ""; V.zeilen.push({ t: trim(vor + " " + x.ende), vor: vor, ende: x.ende, silben: O.zahl(vor + " " + x.ende), genau: !!x.vor, offen: !vor, teil: g }); }); if (seite() === "schreiben") { zeichne(true); } return teil(g + 1); });
      });
    }
    return teil(0).then(function () { V.laeuft = false; V.i = 9; V.stopp = null; if (seite() === "schreiben") { zeichne(true); } }, function (e) { V.laeuft = false; V.stopp = null; V.fehler = e && e.code ? fehlerText(e) : (e && e.message) || fehlerText(e); if (seite() === "schreiben") { zeichne(true); } });
  }
  /* Eine einzelne Zeile der Strophe neu schreiben, mit seinem Kommentar */
  function versNeu(i, wunsch) {
    var x = V.zeilen[i]; if (!x || V.laeuft) { return Promise.resolve(); } var n = Math.max(2, V.silben - O.zahl(x.ende)), Zl = V.zeilen.map(function (y, k) { return { vor: k === i ? "" : y.vor, ende: y.ende, fest: k !== i, n: k === i ? n : O.zahl(y.vor) }; }), o = stilOpts(), hin = [], best = ""; o.thema = trim(V.thema) || Z.thema; o.zeilen = Zl; V.laeuft = true; V.i = 2; V.live = []; V.fehler = ""; V.stopp = null; zeichne(true);
    function runde(r) {
      if (r > 2) { return; } o.hinweise = hin;
      return frag(M.vorspannAuftrag(o) + "\nSchreib Zeile " + (i + 1) + " deutlich anders als bisher („" + x.vor + "“). Sein Kommentar dazu: " + wunsch, null, 0, false, 0.8).then(function (a) { var t = M.liesVorspann(a.text, Zl)[i]; if (!t) { return runde(r + 1); } var p = M.pruefVorspann(t, Zl[i], { enden: Zl.map(function (y) { return y.ende; }) }); if (p.gut) { best = t; x.genau = true; return; } hin = [{ nr: i + 1, t: t, grund: p.grund }]; return runde(r + 1); });
    }
    return Promise.resolve(runde(0)).then(function () { if (best) { x.vor = best; x.t = trim(best + " " + x.ende); x.silben = O.zahl(x.t); hinweis("Zeile " + (i + 1) + " ist neu."); } else { hinweis("Dafür fand ich nichts Passendes. Die alte Zeile bleibt."); } }, function (e) { V.fehler = fehlerText(e); }).then(function () { V.laeuft = false; V.i = 9; if (seite() === "schreiben") { zeichne(true); } });
  }
  function versBlock(zeilen) {
    return el("div", { "class": "vers" }, zeilen.map(function (x, i) { return el("div", { "class": "vz" }, [el("span", { "class": "bst", text: String.fromCharCode(65 + (x.teil || 0) % 26) }), el("span", { "class": "txt" }, x.offen ? [el("span", { "class": "leise", text: "(Anfang fehlt noch) " }), el("mark", { text: x.ende })] : [x.vor + " ", el("mark", { text: x.ende })]), el("span", { "class": "sz" + (x.genau === false && !x.offen ? " warn-text" : ""), text: String(x.silben) }), !V.laeuft && !x.offen ? komKnopf({ text: x.t, neu: function (c) { versNeu(i, c); } }) : null]); }));
  }
  function zeigeSchreiben() {
    var out = [], fertig = !V.laeuft && V.zeilen.length, wunschZeile = geschmack().zeile; if (!(wunschZeile >= 8 && wunschZeile <= 14)) { wunschZeile = 0; }
    if (wunschZeile && !V.gewaehlt && !V.laeuft && !V.zeilen.length) { V.silben = wunschZeile; }
    if (!kiAn()) { out.push(kiKarte("Zum Schreiben brauche ich eine KI. Reime finden und Text prüfen gehen auch ohne.")); return out; }
    var th = el("input", { id: "v-thema", type: "text", placeholder: "Zum Beispiel: mein Nachbar grillt jeden Abend", autocomplete: "off" }); th.value = V.thema; th.addEventListener("input", function () { V.thema = th.value; });
    out.push(el("label", { "for": "v-thema" }, ["Worum soll es gehen?", th]));
    function reihe(titel, werte, jetzt, setz, einheit) { var w = el("div", { "class": "spanne", role: "group", "aria-label": titel }); werte.forEach(function (n) { w.appendChild(el("button", { type: "button", "aria-pressed": jetzt === n ? "true" : "false", text: String(n), "aria-label": n + " " + einheit, klick: function () { setz(n); zeichne(true); } })); }); return [el("p", { "class": "leise klein-text", text: titel }), w]; }
    if (!V.laeuft) { out = out.concat(reihe("Wie viele Zeilen?", [4, 8, 12, 16], V.zahl, function (n) { V.zahl = n; }, "Zeilen")); out = out.concat(reihe("Wie viele Silben je Zeile?" + (!V.gewaehlt && wunschZeile ? " (" + wunschZeile + ": so lang sind Zeilen, die dir bei Vorbildern gefallen)" : ""), [8, 9, 10, 11, 12, 13, 14], V.silben, function (n) { V.silben = n; V.gewaehlt = true; }, "Silben")); out.push(el("p", { "class": "ab-typ", text: "Wie gründlich?" })); out.push(tiefeWahl()); }
    var karte = [el("div", { "class": "ab-kopf" }, [zeichen("stift", 24), el("strong", { "class": "wachse", text: V.laeuft || fertig ? (trim(V.thema) || "Freies Thema") : "So gehe ich vor" })]), el("ul", { "class": "ab-schritte" }, SCHRITTE.map(function (s, i) { var st = V.laeuft ? (i < V.i ? " fertig" : i === V.i ? " jetzt" : "") : fertig ? " fertig" : ""; return el("li", { "class": "ab-schritt" + st }, [el("span", { "class": "ab-punkt" }, [st === " fertig" ? zeichen("haken", 14) : null]), el("span", { text: (V.laeuft && V.live[i]) || s })]); }))];
    if (V.fehler) { karte.push(el("p", { "class": "fehler-text", role: "alert", text: V.fehler })); }
    if (!V.laeuft && !fertig) { karte.push(el("p", { "class": "leise klein-text ab-dauer" }, [zeichen("zeit", 18), " Je vier Zeilen etwa eine Minute. Je vier Zeilen reimen auf dasselbe Wort."])); }
    karte.push(el("div", { "class": "ab-knoepfe" }, V.laeuft ? [knopf("Anhalten", function () { if (V.stopp) { V.stopp.abort(); } }, "klein")] : [knopf(fertig || V.fehler ? "Noch einmal" : "Starten", function () { strophe(); zeichne(true); }, "haupt klein")]));
    out.push(el("div", { "class": "ablauf", id: "v-karte", "data-stand": V.laeuft ? "laeuft" : fertig ? "fertig" : "plan" }, karte));
    if (V.zeilen.length) {
      var offen = V.zeilen.filter(function (x) { return x.offen; }).length, fast = V.zeilen.filter(function (x) { return !x.offen && !x.genau; }).length, text = V.zeilen.map(function (x) { return x.t; }).join("\n");
      out.push(versBlock(V.zeilen));
      if (fertig) { out.push(el("p", { "class": "leise", text: "Rechts steht die Silbenzahl. Die Reime hat das Ohr geprüft." + (fast ? " " + zahl(fast, "Zeile trifft", "Zeilen treffen") + " die Silbenzahl nur knapp (gelb)." : "") + (offen ? " Bei " + zahl(offen, "Zeile", "Zeilen") + " fehlt der Anfang noch." : "") + (V.von ? " Geschrieben von: " + V.von + "." : "") }));
        out.push(el("div", { "class": "zeile" }, [bildKnopf("blatt", "Kopieren", function () { kopiere(text); }), bildKnopf("mitnehmen", "Speichern", function () { speichereText(trim(V.thema) || V.zeilen[0].ende, text); }), bildKnopf("pruef", "Prüfen", function () { P.text = text; P.erg = null; WG.geh("pruefen"); pruefe(); })])); }
    }
    return out;
  }

  /* ============================================================ Text prüfen: alles gerechnet, die KI nur als Coach */
  var P = { text: "", erg: null, coach: "", laeuft: false, fehler: "" };
  function pruefe() { var t = trim(P.text); P.coach = ""; P.fehler = ""; if (t.split(/\n/).filter(trim).length < 2) { P.erg = null; P.fehler = "Füg mindestens zwei Zeilen ein."; } else { P.erg = AN.lies(t); } if (seite() === "pruefen") { zeichne(true); } }
  function zeigePruefen() {
    var ta = el("textarea", { id: "p-text", rows: "8", placeholder: "Füg hier deinen Text ein. Eine Zeile pro Zeile.", "aria-label": "Dein Text" }); ta.value = P.text; ta.addEventListener("input", function () { P.text = ta.value; });
    var out = [ta, el("div", { "class": "zeile" }, [knopf("Prüfen", pruefe, "haupt"), P.text ? knopf("Leeren", function () { P.text = ""; P.erg = null; P.coach = ""; zeichne(); }, "klein") : null])];
    if (P.fehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: P.fehler })); }
    if (!P.erg) { out.push(el("p", { "class": "leise", text: "Ich zeige dir: was sich reimt, über wie viele Silben, Reime mitten in der Zeile und die Silbenzahl. Das rechne ich selbst, ohne Internet." })); return out; }
    var b = P.erg.bericht, st = -1;
    out.push(el("div", { "class": "karte" }, [el("strong", { text: zahl(b.n, "Zeile", "Zeilen") + ", meist " + zahl(b.silben, "Silbe", "Silben") }), el("p", { text: b.quote + " % der Zeilen reimen. Ein Reim ist im Schnitt " + String(b.lang).replace(".", ",") + " Silben lang." + (b.binnen ? " " + zahl(b.binnen, "Reim", "Reime") + " mitten in der Zeile." : "") })].concat(b.gut.map(function (g) { return el("p", { "class": "ab-fertig" }, [zeichen("haken", 18), " " + g]); }), b.tipps.map(function (t) { return el("p", { "class": "warn-text", text: t.t }); }))));
    var bl = el("div", { "class": "vers", id: "p-vers" });
    P.erg.zeilen.forEach(function (z) {
      if (z.s !== st && st !== -1) { bl.appendChild(el("div", { "class": "vz", "aria-hidden": "true" }, [el("span", { "class": "bst", text: "" })])); } st = z.s;
      var tl = z.n ? M.teile(z.t, z.n) : null, nEnde = tl ? tl.ende.split(" ").length : 0, txt = el("span", { "class": "txt" });
      z.worte.forEach(function (w, i) { var imEnde = tl && (z.mit >= 0 || z.hat) && i >= z.worte.length - nEnde; var e = el(imEnde ? "mark" : "span", { "class": w.f ? "f" + (1 + (w.f - 1) % 5) : "f0", text: w.w }); txt.appendChild(e); if (i < z.worte.length - 1) { txt.appendChild(document.createTextNode(" ")); } });
      bl.appendChild(el("div", { "class": "vz" + (z.buchst === "–" ? " allein" : "") }, [el("span", { "class": "bst", text: z.buchst || "" }), txt, el("span", { "class": "sz", text: String(z.silben) })]));
    });
    out.push(bl); out.push(el("p", { "class": "leise klein-text", text: "Links: gleicher Buchstabe = reimt sich. Markiert: das Reim-Ende. Bunt: Reime mitten in der Zeile. Rechts: Silben." }));
    if (P.coach) { out.push(el("div", { "class": "karte frage" }, [el("strong", { text: "Der Coach sagt" })].concat(P.coach.split(/\n+/).filter(trim).map(function (t) { return el("p", { text: t.replace(/\*\*/g, "") }); })))); }
    out.push(el("div", { "class": "zeile" }, [bildKnopf("fragen", P.laeuft ? "Coach liest …" : "Coach fragen", function () { if (!kiAn()) { kiFrage(coach); return; } coach(); }, "", P.laeuft), bildKnopf("mitnehmen", "Speichern", function () { speichereText(P.erg.zeilen[0].t, trim(P.text)); })]));
    return out;
  }
  function coach() { if (P.laeuft || !P.erg) { return; } P.laeuft = true; zeichne(true); frag(AN.auftrag(trim(P.text).slice(0, 5000), P.erg.bericht, trim(Z.stil) || G.STIL)).then(function (a) { P.coach = a.text; }, function (e) { P.fehler = fehlerText(e); }).then(function () { P.laeuft = false; if (seite() === "pruefen") { zeichne(true); } }); }

  /* ============================================================ Reim-Check: zwei Zeilen, ein Urteil */
  var C = { a: "", b: "" };
  function zeigeCheck() {
    var a = el("input", { id: "c-a", type: "text", placeholder: "Erste Zeile oder Wort", autocomplete: "off" }), b = el("input", { id: "c-b", type: "text", placeholder: "Zweite Zeile oder Wort", autocomplete: "off" }); a.value = C.a; b.value = C.b;
    function neu() { C.a = a.value; C.b = b.value; var e = document.getElementById("c-erg"), n = ergebnis(); e.parentNode.replaceChild(n, e); }
    a.addEventListener("input", neu); b.addEventListener("input", neu);
    function ergebnis() {
      var out = [], x = trim(C.a), y = trim(C.b); if (!x || !y) { return el("div", { id: "c-erg" }, [el("p", { "class": "leise", text: "Schreib zwei Wörter oder Zeilen. Ich höre Silbe für Silbe von hinten, wie weit sie sich reimen." })]); }
      var v = M.vergleich(x, y);
      out.push(el("div", { "class": "karte" + (v.stufe ? " frage" : "") }, [el("strong", { text: v.stufe ? M.NAMEN[v.stufe] + ": reimt über " + zahl(v.n, "Silbe", "Silben") : "Kein Reim" }), !v.stufe && v.grund ? el("p", { "class": "leise", text: v.grund.charAt(0).toUpperCase() + v.grund.slice(1) + "." }) : null]));
      out.push(silbenBild(x, v.n)); out.push(silbenBild(y, v.n)); out.push(el("p", { "class": "leise klein-text", text: "Groß und farbig = betont. Unterstrichen = der Teil, der reimt. Klein darunter: der Vokal, den ich höre." }));
      return el("div", { id: "c-erg" }, out);
    }
    return [el("label", { "for": "c-a" }, ["Erste Zeile", a]), el("label", { "for": "c-b" }, ["Zweite Zeile", b]), ergebnis()];
  }

  /* ============================================================ Frage an den Automaten */
  var F = { frage: "", antwort: "", laeuft: false, fehler: "" };
  function frageLos(t) {
    F.frage = t; F.antwort = ""; F.fehler = ""; if (!kiAn()) { F.fehler = "Für freie Fragen brauche ich eine KI. Unter „KI“ kannst du sie einschalten."; zeichne(); return; }
    F.laeuft = true; zeichne();
    frag("Du bist der Rap-Automat, ein Helfer für deutsche Rap-Texte: Reime, Silben, Flow, Pointen. Antworte kurz, einfach und auf Deutsch, in der Du-Form, höchstens 120 Wörter. Erfinde keine Zitate aus echten Liedern.\n" + G.REGELN + "\n\nFRAGE: " + t.slice(0, 1500)).then(function (a) { F.antwort = a.text; }, function (e) { F.fehler = fehlerText(e); }).then(function () { F.laeuft = false; if (seite() === "frage") { zeichne(true); } });
  }
  function zeigeFrage() {
    var out = [el("div", { "class": "karte" }, [el("strong", { text: F.frage || "Frag mich etwas." })])];
    if (F.laeuft) { out.push(el("div", { "class": "lauf", role: "status" }, [el("span", { "class": "punkt-lauf", "aria-hidden": "true" }), el("span", { text: "Ich denke nach …" })])); }
    if (F.antwort) { out.push(el("div", { "class": "karte frage" }, F.antwort.split(/\n+/).filter(trim).map(function (t) { return el("p", { text: t.replace(/\*\*/g, "") }); }))); }
    if (F.fehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: F.fehler })); }
    return out;
  }

  /* ============================================================ Mein Stil: Gelerntes, Wünsche, KI, Sicherung */
  var GL = { suche: "", zeige: 40, zeigeWeg: 20 };
  function vergissBlatt() {
    var gut = Z.gelernt.filter(function (x) { return x.gut; }), tipps = gut.filter(function (x) { return !x.e; }).length, eigen = gut.length - tipps, weg = Z.gelernt.length - gut.length, k = [];
    function alle(art, text) { return function () { var raus = M.vergissAlle(Z, art); nachVergessen(text.replace("§", String(raus.length)), raus); }; }
    if (tipps) { k.push({ titel: "Alles Angetippte vergessen (" + tipps + ")", b: "runter", satz: "Reime, die ich durch dein Antippen gelernt habe", tun: alle("tipps", "§ angetippte Reime vergessen.") }); }
    if (weg) { k.push({ titel: "Alles Aussortierte zurückholen (" + weg + ")", b: "zurueck", satz: "Diese Reime zeige ich dann wieder", tun: alle("weg", "§ Reime zurückgeholt.") }); }
    if (eigen) { k.push({ titel: "Alles selbst Beigebrachte vergessen (" + eigen + ")", b: "runter", rot: true, satz: "Reime, die du eingetippt oder als Datei geladen hast", tun: alle("eigene", "§ eigene Reime vergessen.") }); }
    if (k.length > 1) { k.push({ titel: "Alles auf einmal vergessen", b: "runter", rot: true, tun: alle("alles", "§ Einträge vergessen.") }); }
    blatt("Was soll ich vergessen?", k, ["Einen einzelnen Reim vergisst du mit dem Kreuz in der Liste. Danach kannst du kurz auf „Rückgängig“ tippen."]);
  }
  function zeigeGelernt() {
    var gut = Z.gelernt.filter(function (x) { return x.gut; }), weg = Z.gelernt.filter(function (x) { return !x.gut; }), q = M.norm(GL.suche),
      out = [el("p", { "class": "leise", text: "Was du antippst, merke ich mir. Diese Reime zeige ich dir zuerst. Ist einer falsch oder schlecht, vergesse ich ihn wieder: Tipp in der Liste auf das Kreuz. Alles bleibt auf diesem Gerät." })];
    function passt(x) { return !q || M.norm(x.a + " " + x.r).indexOf(q) >= 0; }
    function kopf(titel, n, alle) { return el("div", { "class": "treffer-kopf" }, [el("h3", { text: titel }), el("span", { "class": "leise klein-text", text: q ? n + " von " + alle : String(alle) })]); }
    out.push(el("div", { "class": "karte" }, [el("strong", { id: "g-zahl", text: zahl(gut.length, "Reim", "Reime") + " gelernt" + (weg.length ? ", " + weg.length + " aussortiert" : "") }), Z.gelernt.length ? el("div", { "class": "zeile" }, [bildKnopf("runter", "Mehrere vergessen …", vergissBlatt, "klein")]) : null]));
    var ta = el("textarea", { id: "g-text", rows: "5", placeholder: "Dosenbier / Rosen hier / großes Tier", "aria-label": "Eigene Reime" });
    var datei = el("input", { type: "file", id: "g-datei", accept: ".txt,.json,text/plain,application/json", "aria-label": "Datei mit Reimen" }); datei.addEventListener("change", function () { var f = datei.files && datei.files[0]; if (!f) { return; } var r = new FileReader(); r.onload = function () { lies(String(r.result || "")); }; r.readAsText(f); datei.value = ""; });
    function lies(t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (j && j.z && Array.isArray(j.z.gelernt)) { j = j.z; } if (j && Array.isArray(j.gelernt)) { t = j.gelernt.filter(function (x) { return x && x.gut !== false; }).map(function (x) { return x.a + " / " + x.r; }).join("\n"); } var l = M.einlesen(t); l.forEach(function (p) { M.lerne(Z, p[0], p[1], true, true); }); sichern(); hinweis(l.length ? zahl(l.length, "Reim", "Reime") + " gelernt." : "Darin habe ich keine Reime gefunden."); zeichne(); }
    out.push(el("div", { "class": "karte" }, [el("label", { "for": "g-text" }, ["Eigene Reime beibringen ", el("span", { text: "(eine Gruppe pro Zeile, mit Schrägstrich getrennt)" }), ta]), el("div", { "class": "zeile" }, [knopf("Lernen", function () { lies(ta.value); }, "haupt"), el("label", { "class": "leise", "for": "g-datei" }, ["oder Datei wählen", datei])])]));
    if (Z.gelernt.length > 8) { var su = el("input", { id: "g-suche", type: "text", placeholder: "In meinen Reimen suchen", "aria-label": "In meinen Reimen suchen", autocomplete: "off", enterkeyhint: "search" }); su.value = GL.suche; su.addEventListener("input", function () { GL.suche = su.value; GL.zeige = 40; GL.zeigeWeg = 20; zeichne(true); }); out.push(su); }
    var g2 = gut.filter(passt), w2 = weg.filter(passt);
    if (gut.length) {
      out.push(kopf("Gelernt", g2.length, gut.length));
      if (g2.length) { out.push(el("div", { "class": "liste", id: "g-liste" }, g2.slice(0, GL.zeige).map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [el("strong", { text: x.a }), " / " + x.r, x.e ? el("small", { "class": "g-marke", text: x.v ? "von Vorbild" : "selbst beigebracht" }) : null]), sternKnopf(x.r, x.a), el("button", { type: "button", "aria-label": "Vergessen: " + x.a + " / " + x.r, text: "✕", klick: function () { nachVergessen("Vergessen: " + kurz(x.a + " / " + x.r, 40), M.vergiss(Z, x.a, x.r, "gut")); } })]); }))); }
      if (g2.length > GL.zeige) { out.push(knopf("Mehr zeigen (" + (g2.length - GL.zeige) + ")", function () { GL.zeige += 60; zeichne(true); }, "klein")); }
    }
    if (weg.length) {
      out.push(kopf("Aussortiert", w2.length, weg.length)); out.push(el("p", { "class": "leise klein-text", text: "Diese Reime zeige ich bei dem Wort nicht mehr. War das ein Versehen? Dann hol den Reim zurück." }));
      if (w2.length) { out.push(el("div", { "class": "liste", id: "g-weg" }, w2.slice(0, GL.zeigeWeg).map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [el("strong", { text: x.a }), " / " + x.r]), el("button", { type: "button", "class": "g-hol", "aria-label": "Zurückholen: " + x.a + " / " + x.r, text: "Zurückholen", klick: function () { nachVergessen("Zurückgeholt: " + kurz(x.r, 30), M.vergiss(Z, x.a, x.r, "weg")); } })]); }))); }
      if (w2.length > GL.zeigeWeg) { out.push(knopf("Mehr zeigen (" + (w2.length - GL.zeigeWeg) + ")", function () { GL.zeigeWeg += 60; zeichne(true); }, "klein")); }
    }
    if (q && !g2.length && !w2.length) { out.push(el("p", { "class": "leise", text: "Dazu finde ich nichts in deinen Reimen." })); }
    return out;
  }
  function zeigeFeedback() {
    var l = Z.kommentare, out = [el("p", { "class": "leise", text: "Alles, was du kommentiert hast. Die neuesten sechs gehen bei jedem Auftrag an die KI mit. Gut und Schlecht verändert auch meine Vorsortierung." })];
    if (!l.length) { out.push(el("p", { "class": "leise", text: "Noch nichts. Tipp bei einem Reim, einer Zeile oder einer Karte auf „Kommentieren“." })); return out; }
    out.push(el("div", { "class": "liste", id: "kom-liste" }, l.slice(0, 80).map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [el("strong", { text: x.t || "Zu einem eigenen Reim" }), el("span", { "class": "block leise", text: (x.u > 0 ? "Gut: " : x.u < 0 ? "Schlecht: " : "") + x.c })]), el("button", { type: "button", "aria-label": "Kommentar vergessen: " + x.c, text: "✕", klick: function () { var vor = l.slice(); Z.kommentare = l.filter(function (y) { return y !== x; }); sichern(); zeichne(true); hinweis("Vergessen.", "Rückgängig", function () { Z.kommentare = vor; sichern(); zeichne(true); }); } })]); })));
    return out;
  }
  /* ============================================================ Das Rap-Ich */
  var RI = { weg: {}, laeuft: "", fehler: "", verlauf: [], text: "" };
  function denkStoff() { return { fakten: geschmack().regeln, favoriten: Z.favoriten.filter(function (x) { return !istPrivat(x.t); }).slice(0, 25).map(function (x) { return x.t; }), feedback: komSaetze(15) }; }
  function nachdenken() {
    if (!kiAn()) { kiFrage(nachdenken); return; } if (RI.laeuft) { return; } RI.laeuft = "Ich denke über dich nach …"; RI.fehler = ""; zeichne(true);
    return frag(ICH.denkAuftrag(Z, denkStoff()), null, 0, false, 0.6).then(function (a) { var x = ICH.daten(Z), n = ICH.liesDenken(Z, a.text); x.offen = x.offen.concat(n).slice(-10); x.stand = ICH.reife(Z).punkte; sichern(); if (!n.length) { RI.fehler = "Mir ist nichts Neues eingefallen. Bewerte noch ein paar Reime."; } }, function (e) { RI.fehler = fehlerText(e); }).then(function () { RI.laeuft = ""; if (seite() === "ich") { zeichne(true); } });
  }
  function rede() {
    var t = trim(RI.text); if (!t || RI.laeuft) { return; } if (!kiAn()) { kiFrage(rede); return; } RI.verlauf.push({ t: t }); RI.text = ""; RI.laeuft = ICH.name(Z) + " überlegt …"; RI.fehler = ""; zeichne();
    return frag(ICH.redeAuftrag(Z, RI.verlauf.slice(0, -1), t.slice(0, 1500), stilOpts().stil || G.STIL, G.REGELN), null, 0, false, 0.8).then(function (a) { RI.verlauf.push({ ich: true, t: a.text.replace(/^RAP-PERSON:\s*/i, "").replace(/\*\*/g, "").trim() }); }, function (e) { RI.fehler = fehlerText(e); }).then(function () { RI.laeuft = ""; if (seite() === "ich") { zeichne(true); } });
  }
  /* Selbst üben: Es sucht sich sein Ziel (wo es am wenigsten weiß), denkt sich dazu Reime aus dem Wortschatz aus und fragt ihn mit Karten */
  function uebe() {
    if (RI.laeuft) { return; } var ziel = ICH.ziel(Z), sp = { n1: 1, n2: 2, n34: 3, n5: 5 }[ziel.id], pool = [], da = {}, sieb = M.sieb(alleUrteile()), karten = [];
    Z.favoriten.forEach(function (x) { pool.push(x.a || x.t); }); Z.gelernt.forEach(function (x) { if (x.gut) { pool.push(x.a); } }); pool = pool.concat(["Dosenbier", "Gartenzaun", "Nudelsalat", "Feuerwehr", "Tannenbaum", "Regenschirm", "Kofferraum", "Wasserhahn"]);
    pool = pool.filter(function (t) { var k = M.norm(t); if (da[k] || O.zahl(t) < sp || istPrivat(t)) { return false; } da[k] = 1; return true; }).sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    RI.laeuft = "Ich übe: " + ziel.name + " …"; RI.fehler = ""; zeichne(true);
    return pool.reduce(function (p, a) { return p.then(function () { var z = M.ziel(a, sp); return wortschatz(z).then(function (r) { if (!r) { return; } var anker = M.teile(z.text, z.n).ende, weg = M.weg(Z, anker), kenn = M.sicher(Z, anker), l = r.erg.frech.liste.map(function (x) { return x.t; }).concat(M.stuecke(r.erg.saetze.liste.map(function (x) { return x.t; }), z), r.erg.woerter.liste.slice(0, 25).map(function (x) { return x.t; }));
      var k = M.listenKarten(l.filter(function (t) { var n = M.norm(t); return !weg[n] && !kenn[n]; }).map(function (t) { return anker + " / " + t; }).join("\n")).karten.filter(function (x) { x.sieb = sieb.urteil(x); return ICH.eimer(M.merkmal(x, 0)) === ziel.id; }).sort(function (x, y) { return Math.abs(x.sieb.note - 50) - Math.abs(y.sieb.note - 50); }); karten = karten.concat(k.slice(0, 3)); }); }); }, Promise.resolve()).then(function () {
      RI.laeuft = ""; if (!karten.length) { RI.fehler = "Dazu fiel mir gerade nichts ein. Versuch es noch einmal."; zeichne(true); return; }
      karten.forEach(function (x) { x.lied = { id: "ueben", t: "Übung", k: "selbst ausgedacht" }; }); L.deck = { karten: karten.slice(0, 10), schwach: [], raus: [], gut: 0, offen: 0, u: 0, ok: 0, gez: 0, gemerkt: 0, vor: false, lieder: ["Übung: " + ziel.name] }; L.i = 0; WG.geh("vorbild");
    });
  }
  var KL = { zeilen: [], ende: "", laeuft: false, folgen: 0, leer: false };
  function kleinZeig() {
    if (KL.laeuft) { return; } var pool = Z.favoriten.map(function (x) { return x.t; }).concat(Z.gelernt.filter(function (x) { return x.gut; }).map(function (x) { return x.r; })); if (!pool.length) { pool = ["Rosen hier", "großes Tier"]; }
    KL.ende = pool[Math.floor(Math.random() * pool.length)]; KL.laeuft = true; KL.leer = false; zeichne(true); var g = geschmack().zeile;
    return kleiner({ ende: KL.ende, silben: g >= 8 && g <= 14 ? g : 11, n: 3 }).then(function (r) { KL.laeuft = false; KL.zeilen = r ? r.zeilen : []; KL.folgen = r ? r.folgen : 0; KL.leer = !KL.zeilen.length; if (seite() === "ich") { zeichne(true); } });
  }
  function zeigeIch() {
    var x = ICH.daten(Z), r = ICH.reife(Z), out = [], q = ICH.naechste(Z, RI.weg), st = Z.siebStand;
    out.push(el("div", { "class": "karte", id: "ich-kopf" }, [el("strong", { text: ICH.name(Z) }), el("p", { text: "Stufe: " + r.name + (r.bis ? ". Noch " + (r.bis - r.punkte) + " Punkte bis „" + r.weiter + "“." : ".") }), r.bis ? el("div", { "class": "k-fort" }, [el("span", { style: "width:" + Math.min(100, Math.round(100 * r.punkte / r.bis)) + "%" })]) : null,
      el("p", { "class": "leise klein-text", text: "Punkte gibt es für Antworten, Favoriten, Kommentare und Karten." + (st.n ? " Deinen Geschmack habe ich bei " + st.ok + " von " + st.n + " Karten richtig geraten." : "") + " Es ist kein echtes Bewusstsein, sondern ein Bild von dir, das wächst." })]));
    x.offen.slice(0, 1).forEach(function (t) {
      function weg() { x.offen = x.offen.filter(function (y) { return y !== t; }); sichern(); zeichne(); }
      out.push(el("div", { "class": "karte frage", id: "ich-vermutung" }, [el("strong", { "class": "k-art", text: "Ich vermute" }), el("p", { "class": "k-zeile", text: t.replace(/^Er\s/, "Du: ") }), el("p", { "class": "k-frage", text: "Stimmt das?" }), el("div", { "class": "k-urteil" }, [knopf("Stimmt", function () { x.zuege.push({ t: t, z: Date.now() }); weg(); }, "haupt"), knopf("Stimmt nicht", function () { x.nein.unshift(t); if (x.nein.length > 40) { x.nein.length = 40; } weg(); })])]));
    });
    if (q && !x.offen.length) {
      var frei = el("input", { id: "ich-antwort", type: "text", placeholder: "Oder eigene Antwort", "aria-label": q.f, autocomplete: "off" }), w = {}; function sag() { var l = Object.keys(w).concat(trim(frei.value) ? [trim(frei.value).slice(0, 160)] : []); if (!l.length) { hinweis("Tipp etwas an oder schreib eine Antwort."); return; } x.antworten[q.id] = l.join(", "); sichern(); zeichne(); }
      out.push(el("div", { "class": "karte", id: "ich-frage" }, [el("p", { "class": "leise klein-text", text: "Frage " + (Object.keys(x.antworten).length + 1) + " von " + ICH.FRAGEN.length }), el("strong", { "class": "k-zeile block", text: q.f }), q.w.length ? el("div", { "class": "chips" }, q.w.map(function (t) { var b = el("button", { type: "button", "class": "chip", "aria-pressed": "false", text: t, klick: function () { if (w[t]) { delete w[t]; } else { w[t] = 1; } b.setAttribute("aria-pressed", w[t] ? "true" : "false"); } }); return b; })) : null, frei, el("div", { "class": "zeile" }, [knopf("Weiter", sag, "haupt"), knopf("Überspringen", function () { RI.weg[q.id] = 1; zeichne(); }, "klein")])]));
    }
    if (RI.laeuft) { out.push(el("div", { "class": "lauf", role: "status" }, [el("span", { "class": "punkt-lauf", "aria-hidden": "true" }), el("span", { text: RI.laeuft })])); } if (RI.fehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: RI.fehler })); }
    if (!x.offen.length && r.punkte >= 8) { out.push(el("div", { "class": "zeile" }, [bildKnopf("funke", "Über mich nachdenken", nachdenken, r.punkte - x.stand >= 12 ? "haupt" : "", !!RI.laeuft)])); out.push(el("p", { "class": "leise klein-text", text: "Die KI zieht Schlüsse aus dem, was ich weiß. Es gilt nur, was du bestätigst." })); }
    var zl = ICH.ziel(Z), fo = ICH.fortschritt(Z);
    out.push(el("div", { "class": "karte", id: "ich-ziel" }, [el("strong", { "class": "k-art", text: "Mein Ziel: dich besser treffen" }), el("p", { text: "Als Nächstes will ich üben: " + zl.name + ". " + zl.grund }), fo ? el("p", { "class": "leise", id: "ich-fort", text: fo.alt === undefined ? "Bei den letzten " + fo.n + " Karten lag ich bei " + fo.neu + " von 100 richtig." : "Letzte 10 Karten: " + fo.neu + " von 100 richtig. Die 10 davor: " + fo.alt + ". " + (fo.neu > fo.alt ? "Ich werde besser." : fo.neu < fo.alt ? "Ich bin schlechter geworden. Ich brauche mehr Urteile von dir." : "Gleich geblieben.") }) : null, el("div", { "class": "zeile" }, [bildKnopf("karten", "Üben", uebe, "haupt", !!RI.laeuft)]), el("p", { "class": "leise klein-text", text: "Ich denke mir Reime aus, bei denen ich unsicher bin, und frage dich. Das geht ohne Internet. Von allein mache ich nichts." })]));
    var ez = eigeneZeilen().length;
    out.push(el("div", { "class": "karte", id: "ich-klein" }, [el("strong", { "class": "k-art", text: "Der Kleine" }), el("p", { text: "Ein winziges Sprachmodell nur auf deinem Gerät. Es lernt aus deinen gespeicherten Texten und aus seinen eigenen Zeilen, die du stark findest. Gelernt: " + zahl(ez, "Zeile", "Zeilen") + " von dir" + (KL.folgen ? ", " + KL.folgen + " Wortfolgen" : "") + "." }), el("p", { "class": "leise klein-text", text: "Es zählt nur Wortfolgen. Seine Zeilen sind oft schief. Je mehr eigene Texte du speicherst, desto mehr klingt es nach dir." }),
      KL.ende && KL.zeilen.length ? el("p", { "class": "leise klein-text", text: "Reim-Ende: " + KL.ende }) : null].concat(KL.zeilen.map(function (z) { return el("div", { "class": "gelernt-zeile kl-zeile" }, [el("span", { "class": "wachse" }, [z.t, z.eigen > 0.3 ? el("small", { "class": "g-marke", text: "aus deinen Worten" }) : null]), el("button", { type: "button", "class": "g-hol", text: "Stark", "aria-label": "Stark: " + z.t, klick: function () { Z.kleinGut.unshift(z.t); if (Z.kleinGut.length > 300) { Z.kleinGut.length = 300; } KL.zeilen = KL.zeilen.filter(function (y) { return y !== z; }); sichern(); zeichne(true); hinweis("Gemerkt. Daraus lernt der Kleine."); } }), el("button", { type: "button", "aria-label": "Schwach: " + z.t, text: "✕", klick: function () { KL.zeilen = KL.zeilen.filter(function (y) { return y !== z; }); zeichne(true); } })]); }), [KL.leer ? el("p", { "class": "leise", text: "Dazu fiel ihm nichts ein. Tipp noch einmal." }) : null, el("div", { "class": "zeile" }, [bildKnopf("funke", KL.laeuft ? "Er schreibt …" : "Zeig, was du kannst", kleinZeig, "", KL.laeuft)])])));
    out.push(el("h3", { "class": "tools-titel", text: "Mit " + ICH.name(Z) + " reden" }));
    RI.verlauf.slice(-10).forEach(function (v) { out.push(el("div", { "class": "karte" + (v.ich ? " frage" : "") }, [el("p", { text: v.t }), v.ich ? el("div", { "class": "zeile" }, [bildKnopf("sprech", "So würde ich das nicht sagen", function () { kommentiere({ text: v.t }); }, "klein")]) : null])); });
    var ta = el("textarea", { id: "ich-text", rows: "2", placeholder: "Zum Beispiel: Was hältst du von meinem Nachbarn?", "aria-label": "Nachricht" }); ta.value = RI.text; ta.addEventListener("input", function () { RI.text = ta.value; }); out.push(ta); out.push(el("div", { "class": "zeile" }, [knopf("Senden", rede, "haupt", !!RI.laeuft), RI.verlauf.length ? knopf("Gespräch leeren", function () { RI.verlauf = []; zeichne(); }, "klein") : null]));
    var liste = ICH.FRAGEN.filter(function (f) { return x.antworten[f.id]; }).map(function (f) { return { t: f.f + " " + x.antworten[f.id], weg: function () { delete x.antworten[f.id]; delete RI.weg[f.id]; } }; }).concat(x.zuege.map(function (z) { return { t: z.t.replace(/^Er\s/, "Du: "), weg: function () { x.zuege = x.zuege.filter(function (y) { return y !== z; }); } }; }));
    if (liste.length) { out.push(el("h3", { "class": "tools-titel", text: "Das weiß ich über dich" })); out.push(el("div", { "class": "liste", id: "ich-liste" }, liste.map(function (z) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse", text: z.t }), el("button", { type: "button", "aria-label": "Vergessen: " + z.t, text: "✕", klick: function () { var vor = JSON.stringify(x); z.weg(); sichern(); zeichne(true); hinweis("Vergessen.", "Rückgängig", function () { Z.ich = JSON.parse(vor); sichern(); zeichne(true); }); } })]); }))); }
    out.push(el("p", { "class": "leise klein-text", text: "Gespeichert wird das nur auf diesem Gerät. Ist die KI an, geht es bei Aufträgen an die KI-Dienste mit. Schreib nichts Geheimes hinein." })); return out;
  }
  /* Favoriten: Gruppen nach Klang, von selbst geordnet */
  var FA = { neu: "", suche: "" };
  function favBlatt(x, g, alle) {
    var andere = alle.filter(function (h) { return h !== g; }), k = [];
    if (g.liste.length > 1) { k.push({ titel: "Gehört nicht in diese Gruppe", b: "schere", satz: "Bekommt eine eigene. Das merke ich mir.", tun: function () { schieb(null); } }); }
    andere.slice(0, 8).forEach(function (h) { k.push({ titel: "Zu „" + kurz(h.titel, 24) + "“ schieben", b: "wechsel", tun: function () { schieb(h.liste); } }); });
    k.push({ titel: "Kommentieren", b: "sprech", tun: function () { kommentiere({ text: x.t, anker: x.a, privat: istPrivat(x.t) }); } }); k.push({ titel: "Reime darauf suchen", b: "lupe", tun: function () { WG.geh("reime"); starteSuche(x.t); } });
    k.push({ titel: "Kein Favorit mehr", b: "runter", rot: true, tun: function () { favorit(x.t); } });
    function schieb(ziel) { var vorher = Z.favRegel.slice(); FV.schieb(Z, x.t, ziel); sichern(); zeichne(true); hinweis("Gemerkt.", "Rückgängig", function () { Z.favRegel = vorher; sichern(); zeichne(true); }); }
    blatt("„" + x.t + "“", k);
  }
  function zeigeFavoriten() {
    var out = [el("p", { "class": "leise", text: "Deine besten Reime. Sie ordnen sich von selbst: Was sich reimt, steht zusammen. Passt etwas nicht, tipp darauf und schieb es um. Das merke ich mir." })], alle = FV.gruppen(Z), q = M.norm(FA.suche);
    var neu = el("input", { id: "f-neu", type: "text", placeholder: "Reim selbst eintragen", "aria-label": "Reim selbst eintragen", autocomplete: "off" }); neu.value = FA.neu; neu.addEventListener("input", function () { FA.neu = neu.value; });
    function dazu() { var t = trim(neu.value), l = t.split(/\s+\/\s+/).filter(trim), n = 0; if (!t) { return; } l.forEach(function (x, i) { if (FV.dazu(Z, x, i ? l[0] : l[1] || "")) { n++; } if (i) { M.lerne(Z, l[0], x, true, true); } }); FA.neu = ""; sichern(); zeichne(); hinweis(n ? zahl(n, "Favorit", "Favoriten") + " eingeordnet." : "Den hast du schon."); }
    neu.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); dazu(); } });
    out.push(el("div", { "class": "zeile" }, [el("div", { "class": "wachse" }, [neu]), knopf("Dazu", dazu, "haupt")]));
    if (!alle.length) { out.push(el("div", { "class": "karte", id: "f-leer" }, [el("strong", { text: "Noch keine Favoriten" }), el("p", { text: "Such ein Wort, tipp auf „Favoriten wählen“ und dann auf die besten Reime. Bei den Lernkarten gibt es auch einen Stern." }), knopf("Reime finden", function () { WG.geh("reime"); }, "haupt")])); return out; }
    if (Z.favoriten.length > 12) { var su = el("input", { id: "f-suche", type: "text", placeholder: "In Favoriten suchen", "aria-label": "In Favoriten suchen", autocomplete: "off" }); su.value = FA.suche; su.addEventListener("input", function () { FA.suche = su.value; zeichne(true); }); out.push(su); }
    var viele = alle.filter(function (g) { return g.liste.length > 1; }).length; out.push(el("p", { "class": "leise klein-text", id: "f-zahl", text: zahl(Z.favoriten.length, "Favorit", "Favoriten") + " in " + zahl(viele, "Gruppe", "Gruppen") + (alle.length > viele ? ", " + (alle.length - viele) + " noch allein" : "") + "." }));
    alle.forEach(function (g) {
      if (q && M.norm(g.titel + " " + g.liste.map(function (x) { return x.t; }).join(" ")).indexOf(q) < 0) { return; }
      out.push(el("div", { "class": "karte f-gruppe" }, [el("div", { "class": "treffer-kopf" }, [el("h3", { text: "Reimt auf: " + g.titel }), el("span", { "class": "leise klein-text", text: g.klang })]),
        el("div", { "class": "liste" }, g.liste.map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("button", { type: "button", "class": "f-reim wachse", "aria-label": x.t + ": umschieben oder entfernen", text: x.t, klick: function () { favBlatt(x, g, alle); } }), sternKnopf(x.t)]); })),
        el("div", { "class": "zeile" }, [bildKnopf("lupe", "Mehr davon", function () { WG.geh("reime"); starteSuche(g.titel); }, "klein"), bildKnopf("blatt", "Kopieren", function () { kopiere(g.liste.map(function (x) { return x.t; }).join("\n")); }, "klein")])]));
    });
    return out;
  }
  function zeigeStil() {
    var ta = el("textarea", { id: "s-stil", rows: "4", placeholder: "Zum Beispiel: mehr Selbstironie, weniger Schimpfwörter, norddeutsch", "aria-label": "Dein Stil" }); ta.value = Z.stil; ta.addEventListener("input", function () { Z.stil = ta.value; sichern(); });
    var th = el("input", { id: "s-thema", type: "text", placeholder: "Zum Beispiel: Feuerwehr", autocomplete: "off" }); th.value = Z.thema; th.addEventListener("input", function () { Z.thema = th.value; sichern(); });
    var neu = el("input", { id: "s-neu", type: "text", placeholder: "Zum Beispiel: keine englischen Wörter", autocomplete: "off" });
    function dazu() { var t = trim(neu.value); if (t.length < 4) { return; } Z.regeln.push(t.slice(0, 200)); if (Z.regeln.length > 12) { Z.regeln.shift(); } sichern(); zeichne(); }
    neu.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); dazu(); } });
    return [el("div", { "class": "karte" }, [el("strong", { text: "So reimt der Automat" }), el("p", { text: "1. Reimwort in Silben teilen." }), el("p", { text: "2. Silbe für Silbe gleicher Vokal und gleiche Betonung. Wortgrenzen sind egal." }), el("p", { text: "3. Erst das Ende der Zeile, dann der Anfang davor." }), el("p", { text: "4. Kleine Sätze mit Sinn. Nichts Gewürfeltes." }), el("p", { "class": "leise", text: "Grundton: derb, absurd, Bilder aus dem Alltag. Nie gegen Gruppen, keine echten Personen, nichts aus fremden Liedern." })]),
      el("label", { "for": "s-stil" }, ["Dein Stil in eigenen Worten ", el("span", { text: "(freiwillig)" }), ta]), el("label", { "for": "s-thema" }, ["Dauer-Thema ", el("span", { text: "(scheint bei allen Reimen durch, bis du es leerst)" }), th]),
      el("div", { "class": "karte" }, [el("strong", { text: "Deine Wünsche" }), Z.regeln.length ? el("div", { "class": "liste" }, Z.regeln.map(function (r, i) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse", text: r }), el("button", { type: "button", "aria-label": "Wunsch entfernen", text: "✕", klick: function () { Z.regeln.splice(i, 1); sichern(); zeichne(true); } })]); })) : el("p", { "class": "leise", text: "Noch keine. Wünsche gehen bei jedem Auftrag an die KI mit." }), el("div", { "class": "zeile" }, [el("div", { "class": "wachse" }, [neu]), knopf("Merken", dazu, "haupt")])])];
  }
  var KI_TEST = "";
  function kiKarte(text) { return el("div", { "class": "hinweis", id: "ki-karte" }, [el("strong", { text: "Soll ich kostenlose KIs zum Erfinden benutzen?" }), el("p", { text: text || "Dann erfinde ich neue Reime und ganze Zeilen. Dein Reimwort, dein Thema und deine Wünsche gehen dafür an fremde KI-Dienste im Internet. Ohne KI zeige ich nur, was im eingebauten Wortschatz steht." }), el("div", { "class": "zeile" }, [knopf("Ja, einschalten", function () { kiEin(true); zeichne(); if (seite() === "reime" && S.ziel && !S.q.ki.length) { kiSuche(false); } }, "haupt"), Z.ki === null ? knopf("Ohne KI", function () { kiEin(false); zeichne(); }, "klein") : null])]); }
  function kiFrage(danach) { blatt("Kostenlose KIs einschalten?", [{ titel: "Ja, einschalten", b: "ki", haupt: true, tun: function () { kiEin(true); zeichne(true); if (danach) { danach(); } } }], ["Dein Reimwort, dein Thema und deine Wünsche gehen dann an fremde KI-Dienste im Internet. Schreib nichts hinein, was geheim bleiben soll."]); }
  function zeigeKI() {
    var n = 0; try { n = K.kandidaten().length; } catch (e) {}
    var out = [el("div", { "class": "karte" }, [el("strong", { text: kiAn() ? "Die KI ist an" : "Die KI ist aus" }), el("p", { text: kiAn() ? "Ich benutze kostenlose KI-Dienste ohne Konto. Gerade erreichbar: " + n + ". Dein Reimwort, dein Thema, deine Wünsche und ein paar Reime, die du angetippt hast, gehen dorthin." : "Ich arbeite nur mit dem eingebauten Wortschatz. Nichts geht ins Internet." }),
      el("div", { "class": "zeile" }, [knopf(kiAn() ? "Ausschalten" : "Einschalten", function () { kiEin(!kiAn()); KI_TEST = ""; zeichne(); }, kiAn() ? "" : "haupt"), kiAn() ? knopf("Testen", function () { KI_TEST = "Ich frage … Das kann bis zu einer Minute dauern."; zeichne(true); frag("Antworte nur mit dem einen Wort: läuft", null, 60000, true).then(function (a) { KI_TEST = "Antwort von " + (a.von || "einer KI") + ": " + kurz(a.text, 80); }, function (e) { KI_TEST = fehlerText(e); }).then(function () { if (seite() === "ki") { zeichne(true); } }); }, "klein") : null]), KI_TEST ? el("p", { "class": "leise", id: "ki-test", text: KI_TEST }) : null])];
    if (kiAn()) { out.push(el("p", { "class": "ab-typ", text: "Wie gründlich?" })); out.push(tiefeWahl());
      out.push(el("label", { "class": "leise", "for": "ki-eigen" }, [(function () { var c = el("input", { type: "checkbox", id: "ki-eigen" }); c.checked = !!Z.eigenMit; c.addEventListener("change", function () { Z.eigenMit = c.checked; sichern(); }); return c; })(), "Auch Reime mitschicken, die ich selbst beigebracht habe. Dann trifft die KI meinen Geschmack besser. Aus: Meine eigenen Reime bleiben auf dem Gerät."])); }
    out.push(el("p", { "class": "leise" }, ["Mehr dazu: ", el("a", { href: "datenschutz.html", text: "Datenschutz" })]));
    return out;
  }
  function zeigeSichern() {
    var datei = el("input", { type: "file", id: "si-datei", accept: ".json,application/json", "aria-label": "Sicherung wählen" });
    datei.addEventListener("change", function () { var f = datei.files && datei.files[0]; if (!f) { return; } var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(String(r.result)); if (!j || j.app !== "rap-automat" || !j.z) { throw new Error("falsch"); } var z = leer(), k; for (k in z) { if (j.z[k] !== undefined) { z[k] = j.z[k]; } } Z = z; sichern(); if (Z.ki) { kiEin(true); } hinweis("Sicherung geladen."); WG.nachHause(); } catch (e) { hinweis("Das ist keine Sicherung vom Rap-Automaten."); } }; r.readAsText(f); datei.value = ""; });
    return [el("p", { "class": "leise", text: "Deine Reime und Texte liegen nur auf diesem Gerät. Mit einer Sicherung nimmst du sie auf ein anderes Gerät mit." }),
      el("div", { "class": "karte" }, [el("strong", { text: zahl(Z.gelernt.length, "gelernter Reim", "gelernte Reime") + ", " + zahl(Z.texte.length, "Text", "Texte") }), el("div", { "class": "zeile" }, [bildKnopf("mitnehmen", "Sicherung speichern", function () { ladeDatei("rap-automat-sicherung.json", JSON.stringify({ app: "rap-automat", fassung: FASSUNG, zeit: new Date().toISOString(), z: Z }), "application/json"); }, "haupt")]), el("label", { "class": "leise", "for": "si-datei" }, ["Sicherung laden", datei])]),
      el("div", { "class": "karte" }, [el("strong", { text: "Alles zurücksetzen" }), el("p", { "class": "leise", text: "Löscht alles, was der Automat auf diesem Gerät gelernt und gespeichert hat." }), knopf("Alles zurücksetzen …", function () { blatt("Wirklich alles löschen?", [{ titel: "Ja, alles löschen", rot: true, tun: function () { try { localStorage.removeItem(KEY); } catch (e) {} Z = leer(); S.ziel = null; S.eingabe = ""; S.auswahl = []; V.zeilen = []; P.text = ""; P.erg = null; L.deck = null; L.funde = null; L.q = ""; GL.suche = ""; WG.nachHause(); hinweis("Alles gelöscht."); } }], ["Gelernte Reime, Texte und Wünsche sind danach weg. Das lässt sich nicht rückgängig machen."]); }, "klein")])];
  }

  /* ============================================================ Update und Rückmeldung (Logik aus TARAMAX: melden.js) */
  var UP = { stand: "", neu: 0, text: "", erg: null, laeuft: false, bild: null, fehler: "" };
  function updateSuchen() {
    UP.stand = "Ich sehe nach …"; zeichne(true);
    fetch("sw.js?zeit=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) { throw new Error("weg"); } return r.text(); }).then(function (t) { var v = HWMELD.version(t); UP.neu = v > FASSUNG ? v : 0; UP.stand = v > FASSUNG ? "Es gibt eine neue Version: " + v + "." : "Du hast die neueste Version."; }, function () { UP.stand = "Ich komme gerade nicht ins Internet. Versuch es später noch einmal."; }).then(function () { if (seite() === "update") { zeichne(true); } });
  }
  function updateHolen() {
    UP.stand = "Ich hole die neue Version …"; zeichne(true);
    var fertig = function () { try { sessionStorage.setItem(KEY + ".neu", "1"); } catch (e) {} location.reload(); };
    try { (window.caches ? caches.keys().then(function (l) { return Promise.all(l.filter(function (k) { return k.indexOf("rapautomat-v") === 0; }).map(function (k) { return caches.delete(k); })); }) : Promise.resolve()).then(function () { return navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }) : null; }).then(fertig, fertig); } catch (e) { fertig(); }
  }
  var KOENNEN = "Reime finden (Wort oder Zeile eingeben), Reime antippen und Zeilen bauen, Anfänge von der KI füllen lassen, Strophe schreiben, Text prüfen, Reim-Check für zwei Zeilen, Meine Reime (Gelerntes), Stil und Wünsche, Daten sichern, KI ein- und ausschalten, Schalter „Wie gründlich?“";
  function meldung() { return HWMELD.bericht({ version: FASSUNG, datum: new Date().toLocaleDateString("de-DE"), seite: "", geraet: HWMELD.geraet(navigator.userAgent, window.innerWidth), text: UP.text, markiert: "", verstanden: UP.erg && UP.erg.verstanden, ki: UP.erg && UP.erg.ki, bild: !!UP.bild }); }
  function meldeLos() {
    var t = trim(UP.text); if (t.length < 5) { UP.fehler = "Schreib kurz, was stört oder fehlt."; zeichne(true); return; } UP.fehler = ""; UP.laeuft = true; zeichne(true);
    (kiAn() ? frag(HWMELD.auftrag(t, "", "", KOENNEN), null, 60000).then(function (a) { return HWMELD.lies(a.text, t); }, function () { return HWMELD.lies("", t); }) : Promise.resolve(HWMELD.lies("", t))).then(function (e) {
      UP.erg = e; UP.laeuft = false; if (e.tun === "merken" && e.wert) { Z.regeln.push(e.wert.slice(0, 200)); if (Z.regeln.length > 12) { Z.regeln.shift(); } e.getan = "Das habe ich mir gemerkt. Es gilt ab jetzt bei jedem Auftrag: " + e.wert; }
      Z.meldungen.unshift({ zeit: Date.now(), text: t, verstanden: e.verstanden }); if (Z.meldungen.length > 30) { Z.meldungen.length = 30; } sichern(); if (seite() === "update") { zeichne(true); }
    });
  }
  function meldeSchicken() {
    var text = meldung(), datei = UP.bild;
    try { if (navigator.share && (!datei || (navigator.canShare && navigator.canShare({ files: [datei] })))) { navigator.share(datei ? { text: text, files: [datei] } : { text: text }).then(null, function () {}); return; } } catch (e) {}
    kopiere(text, "Die Meldung ist kopiert. Füg sie in eine Nachricht an den Entwickler ein.");
  }
  function zeigeUpdate() {
    var out = [el("div", { "class": "karte", id: "up-version" }, [el("strong", { text: "Du hast Version " + FASSUNG }), UP.stand ? el("p", { role: "status", text: UP.stand }) : null, el("div", { "class": "zeile" }, [UP.neu ? knopf("Jetzt aktualisieren", updateHolen, "haupt") : bildKnopf("neu", "Nach Updates suchen", updateSuchen, "haupt")])])];
    var ta = el("textarea", { id: "up-text", rows: "4", placeholder: "Zum Beispiel: Die Reime auf lange Wörter sind zu brav.", "aria-label": "Was stört oder fehlt?" }); ta.value = UP.text; ta.addEventListener("input", function () { UP.text = ta.value; });
    var datei = el("input", { type: "file", id: "up-datei", accept: "image/*", "aria-label": "Bildschirmfoto" }); datei.addEventListener("change", function () { UP.bild = (datei.files && datei.files[0]) || null; zeichne(true); });
    var k = [el("label", { "for": "up-text" }, ["Was stört dich oder fehlt dir?", ta]), el("label", { "class": "leise", "for": "up-datei" }, [UP.bild ? "Bild hängt an: " + UP.bild.name + ". Anderes wählen" : "Bildschirmfoto dazu (freiwillig)", datei])];
    if (UP.fehler) { k.push(el("p", { "class": "fehler-text", role: "alert", text: UP.fehler })); }
    k.push(el("div", { "class": "zeile" }, [knopf(UP.laeuft ? "Ich lese …" : "Abschicken", meldeLos, "haupt", UP.laeuft)]));
    out.push(el("div", { "class": "karte", id: "up-melden" }, k));
    if (UP.erg) { out.push(el("div", { "class": "karte frage", id: "up-erg" }, [el("strong", { text: "So habe ich dich verstanden" }), el("p", { text: UP.erg.verstanden }), UP.erg.tipp ? el("p", { text: UP.erg.tipp }) : null, UP.erg.getan ? el("p", { "class": "ab-fertig" }, [zeichen("haken", 18), " " + UP.erg.getan]) : el("p", { "class": "leise", text: "Das kann ich nicht selbst ändern. Schick die Meldung an den Entwickler, dann wird es in einer neuen Version behoben." }), el("div", { "class": "zeile" }, [bildKnopf("hochladen", "Meldung schicken", meldeSchicken, UP.erg.getan ? "" : "haupt"), knopf("Fertig", function () { UP.erg = null; UP.text = ""; UP.bild = null; zeichne(); }, "klein")])])); }
    return out;
  }

  /* ============================================================ Von Vorbildern lernen: Künstler oder Song suchen, Karten durchgehen, Geschmack merken.
     Die Songtexte kommen aus der freien Sammlung LRCLIB (lrclib.net, offene Schnittstelle ohne Konto). Sie bleiben nur im Arbeitsspeicher, solange die Karten offen sind.
     Gespeichert werden Künstler, Titel und je Karte ein paar Zahlen (M.merkmal). Nichts davon geht an die KI außer den Sätzen über seinen Geschmack. */
  var L = { q: "", sucht: false, fehler: "", funde: null, wahl: {}, deck: null, i: 0, eigen: "", eigenAuf: false };
  function holLieder(q) {
    if (window.RAPTEST && typeof window.RAPTEST.lieder === "function") { return new Promise(function (ok) { ok(window.RAPTEST.lieder(q)); }); }
    var kopf = {}; try { kopf["Lrclib-Client"] = "Rap-Automat " + FASSUNG + " (" + location.origin + location.pathname + ")"; } catch (e) {}   /* Die Sammlung bittet darum, dass sich jede App mit Namen meldet */
    return fetch("https://lrclib.net/api/search?q=" + encodeURIComponent(q), { headers: kopf }).then(function (r) {
      if (r.status === 429) { var e = new Error("Pause"); e.warte = parseInt(r.headers.get("Retry-After"), 10) || 60; throw e; }   /* Ihre Regel: Bei „zu viele Anfragen“ warten, nicht nachhaken */
      if (!r.ok) { throw new Error("Antwort " + r.status); } return r.json();
    });
  }
  function sucheVorbild(q) {
    q = trim(q); if (q.length < 2 || L.sucht) { return Promise.resolve(); } L.q = q; L.sucht = true; L.fehler = ""; L.funde = null; L.wahl = {}; L.deck = null; zeichne(true);
    return holLieder(q).then(function (liste) {
      var da = {}, funde = [];
      (Array.isArray(liste) ? liste : []).forEach(function (x) {
        var text = x && typeof x.plainLyrics === "string" ? x.plainLyrics : ""; if (!text || x.instrumental || text.length < 200) { return; }
        var k = M.norm((x.trackName || "") + " " + (x.artistName || "")); if (!k || da[k]) { return; } da[k] = 1;
        funde.push({ id: "l" + String(x.id || k).slice(0, 40), t: String(x.trackName || "Ohne Titel").slice(0, 80), k: String(x.artistName || "Unbekannt").slice(0, 60), text: text.slice(0, 12000), zeilen: M.saeubere(text).split("\n").filter(trim).length, deutsch: M.deutsch(text) });
      });
      L.funde = funde.filter(function (f) { return f.deutsch; }).concat(funde.filter(function (f) { return !f.deutsch; })); L.sucht = false; if (seite() === "vorbild") { zeichne(true); }
    }, function (e) {
      L.sucht = false; L.funde = null; L.fehler = e && e.warte ? "Die Songtext-Sammlung bittet um eine Pause. Versuch es in " + e.warte + " Sekunden noch einmal." : navigator.onLine === false ? "Dafür brauche ich Internet." : "Die Songtext-Sammlung antwortet gerade nicht. Versuch es später noch einmal.";
      if (seite() === "vorbild") { zeichne(true); }
    });
  }
  function alleUrteile() { var u = []; (Z.vorbilder || []).forEach(function (v) { u = u.concat(v.u || []); }); return u.concat(FV.urteile(Z), komUrteile()); }
  /* Erst trennt das Sieb (methode.js) Gutes von Schlechtem, dann fragt es ihn mit Karten. Zuerst die guten, dann die unsicheren. Die schwachen liegen daneben und lassen sich zurückholen. */
  function baueDeck(lieder) {
    var da = {}, alle = [], raus = [], sieb = M.sieb(alleUrteile());   /* derselbe Song in zwei Fassungen soll nicht dieselbe Karte zweimal bringen */
    lieder.forEach(function (f) {
      var r = f.liste ? M.listenKarten(f.text) : M.karten(f.text, { max: 60 }); (r.raus || []).forEach(function (x) { raus.push(x); });
      r.karten.forEach(function (x) { var k = x.art + "|" + (x.enden || x.zeilen).map(M.norm).sort().join("|"); if (da[k]) { return; } da[k] = 1; x.lied = { id: f.id, t: f.t, k: f.k }; x.sieb = sieb.urteil(x); alle.push(x); });
    });
    if (!alle.length) { hinweis(raus.length ? "Kein Reim davon hat das Ohr bestanden." : "Darin finde ich keine Reime, aus denen ich Karten machen kann."); return false; }
    alle.sort(function (a, b) { return b.sieb.note - a.sieb.note; });
    var gut = alle.filter(function (x) { return x.sieb.gut > 0; }), offen = alle.filter(function (x) { return x.sieb.gut === 0; }), schwach = alle.filter(function (x) { return x.sieb.gut < 0; }), max = 40;
    var karten = gut.slice(0, max - Math.min(8, offen.length)).concat(offen.slice(0, 8)); if (!karten.length) { karten = schwach.splice(0, 6); }
    L.deck = { karten: karten, schwach: schwach, raus: raus, gut: gut.length, offen: offen.length, u: 0, ok: 0, gez: 0, gemerkt: 0, vor: true, lieder: lieder.map(function (f) { return f.t + " · " + f.k; }) }; L.i = 0; L.funde = null; L.wahl = {}; L.eigen = ""; L.eigenAuf = false;   /* die ganzen Texte ab hier loslassen */
    zeichne(); return true;
  }
  function urteile(u) {
    var k = L.deck && L.deck.karten[L.i]; if (!k) { return; }
    if (u !== null) {
      var v = Z.vorbilder.filter(function (x) { return x.id === k.lied.id; })[0];
      if (!v) { v = { id: k.lied.id, t: k.lied.t, k: k.lied.k, zeit: Date.now(), u: [] }; Z.vorbilder.unshift(v); if (Z.vorbilder.length > 60) { Z.vorbilder.length = 60; } }
      v.u.push(M.merkmal(k, u)); if (v.u.length > 60) { v.u.shift(); } L.deck.u++;
      if (u !== 0) { ICH.zaehl(Z, M.merkmal(k, u), k.sieb.gut !== 0 ? (u > 0) === (k.sieb.gut > 0) : null); }
      if (u !== 0 && k.sieb.gut !== 0) { var stimmt = (u > 0) === (k.sieb.gut > 0); L.deck.gez++; Z.siebStand.n++; if (stimmt) { L.deck.ok++; Z.siebStand.ok++; } }
      if (u > 0 && Z.merkReime && k.enden) { var e = M.kern(k), i; for (i = e.length - 1; i > 0; i--) { M.lerne(Z, e[0], e[i], true, true); Z.gelernt[0].v = 1; L.deck.gemerkt++; } }
      sichern();
    }
    L.i++; zeichne();
  }
  function siebSatz(k) { return (k.sieb.gut > 0 ? "Ich glaube: gut" : k.sieb.gut === 0 ? "Ich bin unsicher" : "Ich glaube: schwach") + (k.sieb.gruende.length ? ", weil: " + k.sieb.gruende.join(", ") : "") + "."; }
  function markiert(zeile, ende) { var i = zeile.lastIndexOf(ende); return i < 0 ? [zeile] : [zeile.slice(0, i), el("mark", { text: ende }), zeile.slice(i + ende.length)]; }
  function kartenFakt(k) {
    if (k.art === "binnen") { return zahl(k.binnen, "Reim", "Reime") + " mitten in der Zeile · " + k.silben + " Silben"; }
    return "Reimt über " + zahl(k.n, "Silbe", "Silben") + " (Klang " + k.klang + ") · " + M.NAMEN[k.stufe].toLowerCase() + " · " + (k.woerter > 1 ? "aus mehreren Wörtern" : "einzelne Wörter") + (k.silben ? " · etwa " + k.silben + " Silben je Zeile" : "");
  }
  function gelerntListe(g) { return g.saetze.length ? el("ul", { "class": "k-gelernt" }, g.saetze.map(function (t) { return el("li", { text: t }); })) : el("p", { "class": "leise", text: "Noch zu wenig für ein klares Bild. Bewerte ein paar Karten mehr." }); }
  function zeigeKarte() {
    var d = L.deck, n = d.karten.length, k = d.karten[L.i], out = [];
    if (d.vor) {
      out.push(el("div", { "class": "karte", id: "k-sieb" }, [el("strong", { text: "Ich habe vorsortiert" }), el("p", { "class": "leise klein-text", text: d.lieder.join(" – ") }),
        el("ul", { "class": "k-gelernt" }, [el("li", { text: zahl(d.gut, "Reim", "Reime") + ": wahrscheinlich gut" }), el("li", { text: zahl(d.offen, "Reim", "Reime") + ": da bin ich unsicher" }), el("li", { text: zahl(d.schwach.length, "Reim", "Reime") + ": wahrscheinlich schwach" }), d.raus.length ? el("li", { text: zahl(d.raus.length, "Paar reimt", "Paare reimen") + " sich nicht" }) : null]),
        el("p", { text: "Jetzt entscheidest du. Aus jedem Urteil lerne ich, beim nächsten Mal besser zu trennen." })]));
      out.push(el("label", { "class": "leise", "for": "k-merk" }, [(function () { var c = el("input", { type: "checkbox", id: "k-merk" }); c.checked = !!Z.merkReime; c.addEventListener("change", function () { Z.merkReime = c.checked; sichern(); }); return c; })(), "Reime, die ich stark finde, unter „Meine Reime“ merken (nur die kurzen Reim-Enden)"]));
      out.push(el("div", { "class": "zeile" }, [bildKnopf("karten", "Karten durchgehen (" + n + ")", function () { d.vor = false; zeichne(); }, "haupt")]));
      if (d.schwach.length) { out.push(el("div", { "class": "treffer-kopf" }, [el("h3", { text: "Aussortiert als schwach" }), el("span", { "class": "leise klein-text", text: String(d.schwach.length) })])); out.push(el("p", { "class": "leise klein-text", text: "Liege ich falsch? Hol den Reim zurück, dann frage ich dich danach." }));
        out.push(el("div", { "class": "liste", id: "k-schwach" }, d.schwach.slice(0, 30).map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [(x.enden || x.zeilen).slice(0, 3).join(" / "), el("small", { "class": "g-marke g-lang", text: x.sieb.gruende[0] || "schwach" })]), el("button", { type: "button", "class": "g-hol", "aria-label": "Zurückholen: " + (x.enden || x.zeilen)[0], text: "Zurückholen", klick: function () { d.schwach = d.schwach.filter(function (y) { return y !== x; }); d.karten.push(x); zeichne(true); } })]); }))); }
      if (d.raus.length) { out.push(el("div", { "class": "treffer-kopf" }, [el("h3", { text: "Reimt sich nicht" }), el("span", { "class": "leise klein-text", text: String(d.raus.length) })])); out.push(el("div", { "class": "liste", id: "k-raus" }, d.raus.slice(0, 30).map(function (x) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [x.t, el("small", { "class": "g-marke g-lang", text: x.grund })])]); }))); }
      return out;
    }
    if (!k) {
      var g = geschmack();
      out.push(el("div", { "class": "karte", id: "k-ende" }, [el("strong", { text: "Fertig. " + zahl(d.u, "Karte", "Karten") + " bewertet." }), el("p", { "class": "leise klein-text", text: d.lieder.join(" – ") }), d.gez ? el("p", { id: "k-treffer", text: "Meine Vorsortierung stimmte bei " + d.ok + " von " + d.gez + " Karten." + (Z.siebStand.n > d.gez ? " Insgesamt bei " + Z.siebStand.ok + " von " + Z.siebStand.n + "." : "") }) : null, d.gemerkt ? el("p", { text: zahl(d.gemerkt, "Reim", "Reime") + " unter „Meine Reime“ gemerkt." }) : null]));
      out.push(el("div", { "class": "karte frage" }, [el("strong", { text: "Das habe ich bis jetzt gelernt" }), gelerntListe(g), g.saetze.length ? el("p", { "class": "leise", text: "Danach richte ich mich jetzt: beim Reime-Finden, beim Strophe-Schreiben und in jedem Auftrag an die KI." }) : null]));
      out.push(el("div", { "class": "zeile" }, [knopf("Weitere Karten", function () { L.deck = null; zeichne(); }, "haupt"), knopf("Zur Startseite", function () { L.deck = null; WG.nachHause(); })]));
      return out;
    }
    out.push(el("div", { "class": "k-fort", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "0", "aria-valuemax": String(n), "aria-valuenow": String(L.i) }, [el("span", { style: "width:" + Math.round(100 * L.i / n) + "%" })]));
    out.push(el("p", { "class": "leise klein-text", id: "k-nr", text: "Karte " + (L.i + 1) + " von " + n + " · aus: " + k.lied.t + " · " + k.lied.k }));
    var innen = [];
    if (k.art === "paar") { innen.push(el("strong", { "class": "k-art", text: "Reimpaar" })); k.zeilen.forEach(function (z, i) { innen.push(el("p", { "class": "k-zeile" }, markiert(z, k.enden[i]))); }); }
    else if (k.art === "kette") { innen.push(el("strong", { "class": "k-art", text: "Reimkette über " + k.laenge + " Zeilen" })); k.enden.forEach(function (e) { innen.push(el("p", { "class": "k-zeile" }, [el("span", { "class": "leise", text: "… " }), el("mark", { text: e })])); }); }
    else { innen.push(el("strong", { "class": "k-art", text: "Reime mitten in der Zeile" })); var p = el("p", { "class": "k-zeile" }); k.worte.forEach(function (w, i) { p.appendChild(el("span", { "class": w.f ? "f" + (1 + (w.f - 1) % 5) : "f0", text: w.w })); if (i < k.worte.length - 1) { p.appendChild(document.createTextNode(" ")); } }); innen.push(p); }
    innen.push(el("p", { "class": "leise klein-text k-fakt", text: kartenFakt(k) })); innen.push(el("p", { "class": "klein-text k-meinung", text: siebSatz(k) }));
    out.push(el("div", { "class": "karte lernkarte", id: "lernkarte", "data-art": k.art }, innen));
    out.push(el("p", { "class": "k-frage", text: "Wie findest du das?" }));
    if (k.enden) { var kern = M.kern(k), alleF = kern.every(function (t) { return FV.hat(Z, t); }); out.push(el("div", { "class": "zeile" }, [bildKnopf("stern", alleF ? "Ist Favorit" : "Favorit", function () { kern.forEach(function (t, i) { FV.dazu(Z, t, i ? kern[0] : kern[1]); }); sichern(); hinweis("Favorit gespeichert."); urteile(1); }, "", alleF)])); }
    out.push(el("div", { "class": "k-urteil" }, [knopf("Stark", function () { urteile(1); }, "haupt"), knopf("Geht so", function () { urteile(0); }), knopf("Schwach", function () { urteile(-1); })]));
    out.push(el("div", { "class": "zeile" }, [k.enden ? bildKnopf("sprech", "Kommentieren", function () { var e = M.kern(k); kommentiere({ text: e[1] || e[0], anker: e[0], privat: true, danach: function (x) { if (x.u) { urteile(x.u); } } }); }, "klein") : null, knopf("Überspringen", function () { urteile(null); }, "klein"), knopf("Aufhören", function () { L.i = n; zeichne(); }, "klein")]));
    return out;
  }
  function zeigeVorbild() {
    if (L.deck) { return zeigeKarte(); }
    var out = [el("p", { "class": "leise", text: "Nenn einen Künstler oder einen Song. Ich hole den Text, mache Lernkarten daraus und gehe sie mit dir durch. Aus deinen Urteilen lerne ich deinen Geschmack." })];
    var inp = el("input", { id: "vb-q", type: "text", placeholder: "Künstler oder Song", "aria-label": "Künstler oder Song", autocomplete: "off", enterkeyhint: "search" }); inp.value = L.q;
    inp.addEventListener("input", function () { L.q = inp.value; }); inp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.keyCode === 13) { e.preventDefault(); sucheVorbild(inp.value); } });
    out.push(el("div", { "class": "zeile" }, [el("div", { "class": "wachse" }, [inp]), knopf("Suchen", function () { sucheVorbild(inp.value); }, "haupt", L.sucht)]));
    out.push(el("p", { "class": "leise klein-text", text: "Ich suche in der freien Songtext-Sammlung LRCLIB im Internet. Nur dein Suchwort geht dorthin." }));
    if (L.sucht) { out.push(el("div", { "class": "lauf", role: "status" }, [el("span", { "class": "punkt-lauf", "aria-hidden": "true" }), el("span", { text: "Ich suche …" })])); }
    if (L.fehler) { out.push(el("p", { "class": "fehler-text", role: "alert", text: L.fehler })); }
    if (L.funde) {
      var gewaehlt2 = L.funde.filter(function (f) { return L.wahl[f.id]; });
      if (!L.funde.length) { out.push(el("p", { "class": "leise", id: "vb-leer", text: "Dazu habe ich keinen Text gefunden. Versuch es mit einem anderen Namen oder füg unten einen Text selbst ein." })); }
      else {
        out.push(el("div", { "class": "treffer-kopf" }, [el("h3", { text: "Gefunden" }), el("span", { "class": "leise klein-text", text: String(L.funde.length) })])); out.push(el("p", { "class": "leise klein-text", text: "Tipp an, woraus ich Karten machen soll. Bis zu 3 Songs." }));
        out.push(el("div", { "class": "tools-liste", id: "vb-funde" }, L.funde.map(function (f) { return el("button", { type: "button", "class": "tool fund", "aria-pressed": L.wahl[f.id] ? "true" : "false", klick: function () { if (L.wahl[f.id]) { delete L.wahl[f.id]; } else if (gewaehlt2.length < 3) { L.wahl[f.id] = 1; } else { hinweis("Höchstens 3 Songs auf einmal."); return; } zeichne(true); } },
          [zeichen(L.wahl[f.id] ? "haken" : "karten", 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: f.t }), el("span", { "class": "leise klein-text block", text: f.k + " · " + zahl(f.zeilen, "Zeile", "Zeilen") + (f.deutsch ? "" : " · wohl nicht deutsch") })])]); })));
        out.push(el("div", { "class": "zeile" }, [bildKnopf("karten", "Karten machen" + (gewaehlt2.length ? " (" + gewaehlt2.length + ")" : ""), function () { baueDeck(gewaehlt2); }, "haupt", !gewaehlt2.length)]));
      }
    }
    if (L.eigenAuf) {
      var ta = el("textarea", { id: "vb-text", rows: "6", placeholder: "Songtext, eine Zeile pro Zeile. Oder eine Reimliste, zum Beispiel von Gemini: Dosenbier / Rosen hier", "aria-label": "Songtext oder Reimliste" }); ta.value = L.eigen; ta.addEventListener("input", function () { L.eigen = ta.value; });
      out.push(el("div", { "class": "karte" }, [el("label", { "for": "vb-text" }, ["Songtext oder Reimliste einfügen", ta]), el("div", { "class": "zeile" }, [bildKnopf("karten", "Karten machen", function () { var li = M.istListe(L.eigen); if (!li && trim(L.eigen).split("\n").filter(trim).length < 4) { hinweis("Füg mindestens vier Zeilen ein."); return; } baueDeck([{ id: "e" + Date.now().toString(36), t: li ? "Reimliste" : "Eingefügter Text", k: "von dir eingefügt", liste: li, text: L.eigen.slice(0, li ? 40000 : 12000) }]); }, "haupt")])]));
    } else { out.push(knopf("Oder: Songtext oder Reimliste einfügen", function () { L.eigenAuf = true; zeichne(true); }, "klein")); }
    var g = geschmack(), vb = Z.vorbilder, k = [el("strong", { text: "Das habe ich von Vorbildern gelernt" })];
    if (!vb.length) { k.push(el("p", { "class": "leise", text: "Noch nichts. Such einen Künstler oder Song." })); }
    else {
      k.push(gelerntListe(g));
      k.push(el("div", { "class": "liste", id: "vb-liste" }, vb.map(function (v) { return el("div", { "class": "gelernt-zeile" }, [el("span", { "class": "wachse" }, [el("strong", { text: v.t }), " · " + v.k, el("small", { "class": "g-marke", text: zahl(v.u.length, "Karte", "Karten") })]), el("button", { type: "button", "aria-label": "Vergessen: " + v.t, text: "✕", klick: function () { var vorher = Z.vorbilder.slice(); Z.vorbilder = Z.vorbilder.filter(function (x) { return x !== v; }); sichern(); zeichne(true); hinweis("Vergessen: " + kurz(v.t, 30), "Rückgängig", function () { Z.vorbilder = vorher; sichern(); zeichne(true); }); } })]); })));
      k.push(el("div", { "class": "zeile" }, [knopf("Alles wieder vergessen", function () { var vorher = Z.vorbilder.slice(); Z.vorbilder = []; sichern(); zeichne(true); hinweis("Alles von Vorbildern vergessen.", "Rückgängig", function () { Z.vorbilder = vorher; sichern(); zeichne(true); }); }, "klein")]));
    }
    out.push(el("div", { "class": "karte", id: "vb-gelernt" }, k));
    out.push(el("p", { "class": "leise klein-text", text: "Die Texte gehören den Künstlern. Ich zeige einzelne Zeilen nur zum Lernen und speichere sie nicht. Ich merke mir Künstler, Titel, dein Urteil in Zahlen und, wenn du das willst, die kurzen Reim-Enden, die du stark findest. Bau daraus eigene Zeilen, schreib keine ganzen ab." }));
    return out;
  }

  /* ============================================================ Alle Tools mit Erklärung, Hilfe, Menü */
  var TOOLS = [["Reimen", [["Reime finden", "lupe", "Wort oder Zeile eingeben. Ich teile es in Silben und suche alles, was Silbe für Silbe gleich klingt.", "reime"], ["Zeilen bauen", "liste", "Reime antippen, bei einer Zeile den Anfang schreiben. Die anderen Anfänge fülle ich mit gleich vielen Silben.", "reime"], ["Reim-Check", "wechsel", "Zwei Wörter oder Zeilen. Ich sage, ob und über wie viele Silben sie sich reimen.", "check"]]],
    ["Schreiben", [["Strophe schreiben", "stift", "Du nennst ein Thema. Ich suche ein Reimwort, sammle Reime und schreibe die Zeilen von hinten nach vorn.", "schreiben"], ["Text prüfen", "pruef", "Füg deinen Text ein. Ich zeige Reime, Silben und Reime mitten in der Zeile. Auf Wunsch sagt ein Coach, was besser geht.", "pruefen"]]],
    ["Mein Stil", [["Mein Rap-Ich", "person", "Eine Rap-Person, die nach und nach so denkt wie du. Beantworte Fragen, bestätige Vermutungen, rede mit ihr.", "ich"], ["Mein Feedback", "sprech", "Alles, was du kommentiert hast. Hier kannst du es auch wieder vergessen lassen.", "feedback"], ["Favoriten", "stern", "Deine besten Reime. Sie ordnen sich von selbst in Gruppen, die sich reimen. Daraus lerne ich auch.", "favoriten"], ["Meine Reime", "merk", "Was ich von dir gelernt habe. Hier bringst du mir eigene Reime bei. Und ich vergesse wieder, was falsch oder schlecht war.", "gelernt"], ["Von Vorbildern lernen", "karten", "Nenn einen Künstler oder Song. Ich mache Lernkarten daraus, gehe sie mit dir durch und lerne aus deinen Urteilen.", "vorbild"], ["Stil und Wünsche", "einstellungen", "Sag in eigenen Worten, wie es klingen soll. Das gilt dann bei jedem Auftrag.", "stil"], ["Update und Rückmeldung", "neu", "Neue Version holen. Und schreiben, was stört oder fehlt.", "update"], ["Daten sichern", "mitnehmen", "Alles in eine Datei packen und auf ein anderes Gerät mitnehmen.", "sichern"], ["KI", "ki", "Kostenlose KIs ein- oder ausschalten und einstellen, wie gründlich sie arbeiten.", "ki"]]]];
  function zeigeTools() { var out = [el("p", { "class": "leise", text: "Tipp auf das, was du brauchst." })]; TOOLS.forEach(function (g) { out.push(el("h3", { "class": "tools-titel", text: g[0] })); out.push(el("div", { "class": "tools-liste" }, g[1].map(function (x) { return el("button", { type: "button", "class": "tool", klick: function () { WG.geh(x[3]); } }, [zeichen(x[1], 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: x[0] }), el("span", { "class": "leise klein-text block", text: x[2] })])]); }))); }); return out; }
  var TITEL = { start: "Startseite", reime: "Reime finden", schreiben: "Strophe schreiben", pruefen: "Text prüfen", check: "Reim-Check", frage: "Frage", tools: "Alle Tools", text: "Mein Text", gelernt: "Meine Reime", favoriten: "Favoriten", ich: "Mein Rap-Ich", feedback: "Mein Feedback", vorbild: "Von Vorbildern lernen", stil: "Stil und Wünsche", ki: "KI", sichern: "Daten sichern", update: "Update und Rückmeldung" };
  var HILFE = { start: ["Schreib unten ein Wort oder eine Zeile. Ich suche Reime darauf.", "Mit dem Plus siehst du alles, was ich kann."], reime: ["Oben steht dein Reimwort in Silben. Groß = betont.", "Tipp Reime an, die dir gefallen. Sie landen unten als Zeilen.", "Schreib bei einer Zeile den Anfang. „Generieren“ füllt die anderen mit gleich vielen Silben.", "Wörter in Klammern sind freie Silben, zum Beispiel: Hebel (im) Sitz."], schreiben: ["Nenn ein Thema und tipp auf „Starten“.", "Je vier Zeilen reimen auf dasselbe Wort. Die Reime prüft das Ohr."], pruefen: ["Füg deinen Text ein und tipp auf „Prüfen“.", "Gleicher Buchstabe links = die Zeilen reimen sich."], check: ["Schreib zwei Wörter oder Zeilen. Das Urteil kommt sofort."], gelernt: ["Hier steht, was ich mir gemerkt habe.", "Ein Reim ist falsch oder schlecht? Tipp auf das Kreuz. Dann vergesse ich ihn. Mit „Rückgängig“ holst du ihn gleich zurück.", "Unter „Aussortiert“ steht, was ich bei einem Wort nicht mehr zeige. Mit „Zurückholen“ zeige ich es wieder.", "Eigene Reime: eine Gruppe pro Zeile, mit Schrägstrich getrennt."], ich: ["„Üben“: Ich suche mir selbst aus, wo ich dich noch schlecht einschätze, und frage dich dazu.", "Der Kleine schreibt Zeilen ohne Internet. Er lernt aus deinen gespeicherten Texten.", "Beantworte Fragen. Daraus wächst deine Rap-Person.", "„Über mich nachdenken“: Die KI macht Vermutungen. Du sagst, ob sie stimmen.", "Was hier steht, prägt alle neuen Reime und Zeilen.", "Alles kannst du mit dem Kreuz vergessen lassen."], feedback: ["Kommentieren kannst du Reime, Zeilen, Strophen, Karten und Favoriten.", "Mit dem Kreuz vergesse ich einen Kommentar."], favoriten: ["Hier stehen deine besten Reime. Was sich reimt, bildet eine Gruppe.", "Neue Favoriten: bei „Reime finden“ auf „Favoriten wählen“ tippen, dann auf die Reime. Oder den Stern bei Lernkarten und in „Meine Reime“.", "Falsch einsortiert? Tipp auf den Reim und schieb ihn um."], vorbild: ["Nenn einen Künstler oder Song und tipp auf „Suchen“.", "Wähl bis zu 3 Songs. Ich mache Karten daraus.", "Ich sortiere vor: gut, unsicher, schwach. Dann frage ich dich mit Karten.", "Bei jeder Karte tippst du: Stark, Geht so oder Schwach.", "Du kannst auch eine Reimliste einfügen, zum Beispiel von Gemini. Was sich nicht reimt, werfe ich raus.", "Aus deinen Urteilen lerne ich deinen Geschmack. Die Songtexte speichere ich nicht.", "Was ich so gelernt habe, kannst du unten wieder vergessen lassen."], stil: ["Was du hier schreibst, geht bei jedem Auftrag an die KI mit."], ki: ["Ohne KI geht nichts ins Internet. Mit KI erfinde ich neue Reime und Zeilen."], sichern: ["Eine Sicherung ist eine Datei. Du kannst sie auf einem anderen Gerät wieder laden."], update: ["„Nach Updates suchen“ holt die neueste Version.", "Schreib, was stört. Ich sage dir, wie ich es verstanden habe."], tools: ["Jede Zeile ist eine Funktion. Tipp drauf, um sie zu öffnen."], text: ["Dein gespeicherter Text. Änderungen werden von selbst gesichert."], frage: ["Hier steht meine Antwort. Stell unten auf der Startseite die nächste Frage."] };
  function zeigeHilfe() { var s = seite(), k = []; if (s !== "tools") { k.push({ titel: "Alle Funktionen erklärt", b: "liste", haupt: true, tun: function () { WG.geh("tools"); } }); } if (s !== "update") { k.push({ titel: "Etwas stört oder fehlt? Melden", b: "neu", tun: function () { WG.geh("update"); } }); } blatt("Hilfe: " + TITEL[s], k, HILFE[s] || HILFE.start); }
  function menue() {
    return [{ t: "Meine Texte", b: "projekte", id: "m-projekte", offen: true, k: [{ t: "Neuer Reim", b: "plus", sag: "\u0001neu" }, { t: "Favoriten", b: "stern", s: Z.favoriten.length ? zahl(Z.favoriten.length, "Reim", "Reime") + ", nach Klang geordnet" : "Deine besten Reime", z: "favoriten" }].concat(S.ziel ? [{ t: "Weiter mit „" + kurz(S.ziel.text, 30) + "“", b: "lupe", s: zahl(S.auswahl.length, "Zeile", "Zeilen"), z: "reime" }] : [], Z.texte.slice(0, 12).map(function (x) { return { t: x.titel, b: "blatt", s: zahl(x.text.split("\n").filter(trim).length, "Zeile", "Zeilen"), z: "text", u: { id: x.id } }; })) },
      { t: "Werkzeuge", b: "bereiche", id: "m-werkzeuge", k: [{ t: "Reime finden", b: "lupe", s: "Silbe für Silbe, auch über mehrere Wörter", z: "reime" }, { t: "Strophe schreiben", b: "stift", s: "Thema nennen, ich schreibe von hinten nach vorn", z: "schreiben" }, { t: "Text prüfen", b: "pruef", s: "Reime, Silben, Binnenreime", z: "pruefen" }, { t: "Reim-Check", b: "wechsel", s: "Reimen sich zwei Zeilen?", z: "check" }, { t: "Von Vorbildern lernen", b: "karten", s: "Künstler oder Song suchen, Karten durchgehen", z: "vorbild" }, { t: "Alle Tools", b: "liste", s: "Mit Erklärung", z: "tools" }] },
      { t: "Mein Stil", b: "person", id: "m-einst", offen: !Z.texte.length, k: [{ t: "Mein Rap-Ich", b: "person", s: "Stufe: " + ICH.reife(Z).name, z: "ich" }, { t: "Mein Feedback", b: "sprech", s: "Deine Kommentare", z: "feedback" }, { t: "Meine Reime", b: "merk", s: "Was ich von dir gelernt habe", z: "gelernt" }, { t: "Stil und Wünsche", b: "einstellungen", s: "So soll es klingen", z: "stil" }, { t: "Update und Rückmeldung", b: "neu", s: "Neue Version holen, sagen, was stört", z: "update" }, { t: "Daten sichern", b: "mitnehmen", z: "sichern" }, { t: "KI", b: "ki", z: "ki" }] }];
  }

  /* ============================================================ Startseite und das Schreibfeld, das alles steuert */
  function neuerReim() { if (S.stopp) { try { S.stopp.abort(); } catch (e) {} } S.lauf++; S.stopp = null; S.ziel = null; S.eingabe = ""; S.auswahl = []; S.treffer = []; S.laeuft = ""; S.fehler = ""; S.weg = false; S.lieb = false; S.kom = false; WG.geh("reime"); setTimeout(function () { var e = document.getElementById("r-eingabe"); if (e) { e.focus(); } }, 80); }
  function sende(text) {
    if (text === "\u0001neu") { neuerReim(); return; }
    var b = M.befehl(text); if (!b) { return; }
    if (b.art === "reime") { WG.geh("reime"); starteSuche(b.ziel); }
    else if (b.art === "strophe") { V.thema = b.thema || V.thema; WG.geh("schreiben"); }
    else if (b.art === "pruefen") { P.text = b.text; P.erg = null; WG.geh("pruefen"); pruefe(); }
    else if (b.art === "vergleich") { C.a = b.a; C.b = b.b; WG.geh("check"); }
    else if (b.art === "thema") { Z.thema = b.thema.slice(0, 120); sichern(); hinweis("Thema gemerkt: " + Z.thema + ". Es scheint ab jetzt bei allen Reimen durch."); zeichne(true); }
    else if (b.art === "mehr") { if (S.ziel) { WG.geh("reime"); if (kiAn()) { kiSuche(true); } } else { hinweis("Schreib zuerst ein Reimwort."); } }
    else if (b.art === "vorbild") { L.deck = null; WG.geh("vorbild"); sucheVorbild(b.q); }
    else if (b.art === "frage") { WG.geh("frage"); frageLos(b.text); }
  }
  function funktionen() {
    blatt("Was soll ich machen?", [{ titel: "Reime finden", b: "lupe", haupt: true, satz: "Wort oder Zeile eingeben", tun: function () { neuerReim(); } }, { titel: "Strophe schreiben", b: "stift", satz: "Ich schreibe von hinten nach vorn", tun: function () { WG.geh("schreiben"); } }, { titel: "Text prüfen", b: "pruef", satz: "Reime und Silben zählen", tun: function () { WG.geh("pruefen"); } }, { titel: "Reim-Check", b: "wechsel", satz: "Reimen sich zwei Zeilen?", tun: function () { WG.geh("check"); } }, { titel: "Von Vorbildern lernen", b: "karten", satz: "Künstler oder Song suchen, Karten durchgehen", tun: function () { WG.geh("vorbild"); } }, { titel: "Meine Reime", b: "merk", satz: "Beibringen und wieder vergessen", tun: function () { WG.geh("gelernt"); } }, { titel: "Alle Tools mit Erklärung", b: "liste", tun: function () { WG.geh("tools"); } }]);
  }
  var ENTWURF = "";
  function zeigeStart() {
    var out = [el("h1", { "class": "start-gruss", text: "Worauf soll ich reimen?" })], kacheln = [];
    if (Z.ki === null) { out.push(kiKarte()); }
    out.push(el("p", { "class": "leise start-bsp", text: "Zum Beispiel: Dosenbier. Oder eine ganze Zeile." }));
    if (S.ziel) { kacheln.push(["weiter", "lupe", "Weiter mit „" + kurz(S.ziel.text, 30) + "“", zahl(S.treffer.length, "Reim", "Reime") + ", " + zahl(S.auswahl.length, "Zeile", "Zeilen"), function () { WG.geh("reime"); }, true]); }
    kacheln.push(["reime", "lupe", "Reime finden", "Silbe für Silbe, auch über mehrere Wörter", function () { neuerReim(); }]); kacheln.push(["schreiben", "stift", "Strophe schreiben", "Thema nennen, ich schreibe von hinten nach vorn", function () { WG.geh("schreiben"); }]); kacheln.push(["pruefen", "pruef", "Text prüfen", "Reime, Silben, Binnenreime", function () { WG.geh("pruefen"); }]); kacheln.push(["vorbild", "karten", "Von Vorbildern lernen", "Künstler oder Song suchen, Karten durchgehen", function () { WG.geh("vorbild"); }]); kacheln.push(["ich", "person", "Mein Rap-Ich", "Stufe: " + ICH.reife(Z).name, function () { WG.geh("ich"); }]); if (Z.favoriten.length) { kacheln.push(["favoriten", "stern", "Favoriten", zahl(Z.favoriten.length, "Reim", "Reime") + ", nach Klang geordnet", function () { WG.geh("favoriten"); }]); } kacheln.push(["tools", "bereiche", "Sonstige Tools", "Alles, was der Automat kann", function () { WG.geh("tools"); }]);
    out.push(el("div", { "class": "start-drei", id: "s-drei" }, kacheln.map(function (k) { return el("button", { type: "button", "class": "start-wahl" + (k[5] ? " haupt" : ""), id: "s-" + k[0], klick: k[4] }, [zeichen(k[1], 24), el("span", { "class": "wachse" }, [el("strong", { "class": "block", text: k[2] }), el("span", { "class": "block klein-text", text: k[3] })])]); })));
    var ein = el("textarea", { id: "s-eingabe", rows: "1", placeholder: "Wort oder Zeile", "aria-label": "Reimwort, Zeile oder Frage" }), los = el("button", { type: "button", "class": "start-senden leer", "aria-label": "Senden", klick: function () { var t = trim(ein.value); ENTWURF = ""; if (t) { ein.value = ""; sende(t); } else { neuerReim(); } } }, [zeichen("hoch", 20)]);
    if (ENTWURF) { ein.value = ENTWURF; los.className = "start-senden"; }
    ein.addEventListener("input", function () { ENTWURF = ein.value; los.className = "start-senden" + (trim(ein.value) ? "" : " leer"); ein.style.height = "auto"; ein.style.height = Math.min(150, ein.scrollHeight) + "px"; });
    ein.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.keyCode === 13) && !e.shiftKey && ein.value.indexOf("\n") < 0) { e.preventDefault(); los.click(); } });
    out.push(el("div", { "class": "start-feld pille", id: "s-neu" }, [el("button", { type: "button", "class": "feld-rund ohne-rand", id: "s-plus", "aria-label": "Alle Funktionen", klick: funktionen }, [zeichen("plus", 24)]), ein, los]));
    if (OHNE_SPEICHER) { out.push(el("p", { "class": "klein-text warn-text", text: "Achtung: Dieser Browser speichert hier nichts. Was du lernst und schreibst, ist nach dem Schließen weg." })); }
    out.push(el("p", { "class": "klein-text", style: "text-align:center;margin-top:26px" }, [el("a", { href: "datenschutz.html", "class": "leise", text: "Datenschutz" })]));
    return out;
  }

  /* ============================================================ Zeichnen und Wege (wege.js aus TARAMAX) */
  var ORT = {}, SEITEN = { start: zeigeStart, reime: zeigeReime, schreiben: zeigeSchreiben, pruefen: zeigePruefen, check: zeigeCheck, frage: zeigeFrage, tools: zeigeTools, text: zeigeText, gelernt: zeigeGelernt, favoriten: zeigeFavoriten, ich: zeigeIch, feedback: zeigeFeedback, vorbild: zeigeVorbild, stil: zeigeStil, ki: zeigeKI, sichern: zeigeSichern, update: zeigeUpdate };
  function seite() { var h = (location.hash || "#start").slice(1); return Object.prototype.hasOwnProperty.call(SEITEN, h) ? h : "start"; }
  function name(s, u) { var x = s === "text" ? textVon((u || {}).id) : null; return x ? x.titel : ""; }
  var WG = window.HWWEG_UI({ el: el, zeichen: zeichen, seite: seite, seitenTitel: function (s) { return TITEL[s] || ""; }, da: function () { return true; }, chatOffen: function () { return false; }, chat: function () {}, lies: function (s) { return ORT[s] || {}; }, setz: function (s, u) { ORT[s] = u || {}; }, name: name,
    zeichne: function () { zeichne(); }, zeichneChat: function () {}, neuChat: neuerReim, hilfe: zeigeHilfe, blattZu: schliesseBlatt, mehr: menue, einstellen: function () { return null; }, installieren: function () { return null; }, sag: sende });
  function zeichne(passiv) {
    var weg = WG.vorZeichnen(), s = seite(), gemerkt = {}, aktiv = "", i, kopf = document.getElementById("kopf");
    if (passiv === true) { var f = main.querySelectorAll("input[id],textarea[id]"); for (i = 0; i < f.length; i++) { if (f[i].type !== "checkbox" && f[i].type !== "file") { gemerkt[f[i].id] = f[i].value; } } if (document.activeElement && document.activeElement.id && main.contains(document.activeElement)) { aktiv = document.activeElement.id; } }
    document.body.className = (s === "start" ? "auf-start" : "") + (s === "reime" && S.weg ? " wegmodus" : s === "reime" && (S.lieb || S.kom) ? " liebmodus" : "");
    while (kopf.firstChild) { kopf.removeChild(kopf.firstChild); } if (s !== "start") { kopf.appendChild(el("p", { id: "wo", "class": "wo" })); kopf.appendChild(el("h1", { "class": "titel", text: TITEL[s] })); }
    while (main.firstChild) { main.removeChild(main.firstChild); }
    var teile; try { teile = SEITEN[s](); } catch (e) { PANNEN.push("seite #" + s + ": " + (e && e.message)); teile = [el("div", { "class": "hinweis" }, [el("strong", { text: "Hier ist etwas schiefgegangen." }), el("p", { text: "Tipp auf die Startseite und versuch es noch einmal." }), knopf("Zur Startseite", function () { location.hash = "#start"; zeichne(); }, "haupt")])]; }
    for (i = 0; i < teile.length; i++) { if (teile[i]) { main.appendChild(teile[i]); } }
    for (var id in gemerkt) { var e2 = document.getElementById(id); if (e2 && gemerkt[id] && e2.value !== gemerkt[id]) { e2.value = gemerkt[id]; } }
    if (aktiv) { var a = document.getElementById(aktiv); if (a) { try { a.focus({ preventScroll: true }); } catch (e3) { a.focus(); } } }
    WG.nachZeichnen(weg, passiv); WG.pruefe();
  }
  window.addEventListener("hashchange", function () { if (WG.schonDa()) { return; } zeichne(); });

  /* ============================================================ Start */
  K.laden(); if (kiAn()) { kiEin(true); }
  arbeiter();
  try { if (sessionStorage.getItem(KEY + ".neu")) { sessionStorage.removeItem(KEY + ".neu"); setTimeout(function () { hinweis("Aktualisiert. Du hast jetzt Version " + FASSUNG + "."); }, 400); } } catch (e) {}
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) { try { navigator.serviceWorker.register("sw.js").then(null, function () {}); } catch (e) {} }
  window.RAPTEST = { KL: KL, uebe: uebe, kleiner: kleiner, kleinZeig: kleinZeig, RI: RI, ICH: ICH, nachdenken: nachdenken, rede: rede, stilOpts: stilOpts, favorit: favorit, FV: FV, S: S, V: V, P: P, C: C, F: F, UP: UP, L: L, GL: GL, geschmack: geschmack, sucheVorbild: sucheVorbild, lieder: null, Z: function () { return Z; }, sende: sende, starteSuche: starteSuche, kiSuche: kiSuche, generiere: generiere, strophe: strophe, zeichne: zeichne, pannen: function () { return PANNEN; }, fassung: FASSUNG, bereit: function () { return arbBereit; }, ki: null };
  zeichne();
})();
