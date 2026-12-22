/* Reine Oberfläche: keine Bildzeichen (Emojis) mehr, nirgends in der App. Atze, 22.12.2026: „Mach diese ganzen hässlichen Zeichen weg.“
   Ein Filter für alles, was angezeigt wird, auch für künftige Bildschirme. Gespeichertes bleibt, wie es ist.
   Nicht angefasst: was der Nutzer selbst schreibt, Code, Eingabefelder. Stand ein Knopf nur aus einem Bildzeichen, bekommt er ein schlichtes Linien-Symbol. */
(function (root) {
  "use strict";
  var R = {};
  /* Ein Bildzeichen mit allem, was daran hängt (Darstellungs-Wähler, Hautton, zusammengesetzte Zeichen, Flaggen) */
  var BILD = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:[\uFE0E\uFE0F\u20E3]|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*)/gu;
  var KANN = /[\u00A9\u00AE\u203C-\u3299\u{1F000}-\u{1FAFF}]/u;
  /* Zeichen mit Bedeutung werden zu schlichten Schriftzeichen, farbige Punkte bleiben Punkte */
  var TAUSCH = { "\u2705": "\u2713", "\u2714": "\u2713", "\u2611": "\u2713", "\u274C": "\u2715", "\u2716": "\u2715", "\u274E": "\u2715", "\u27A1": "\u2192", "\u2B05": "\u2190", "\u2B06": "\u2191", "\u2B07": "\u2193", "\u2795": "+", "\u2796": "\u2013", "\u2753": "?", "\u2757": "!", "\u2B1C": "\u25A1", "\u2B1B": "\u25A0", "\u2B50": "\u2605" };
  var PUNKT = { "\u{1F7E2}": "g", "\u{1F7E1}": "y", "\u{1F7E0}": "o", "\u{1F534}": "r", "\u{1F535}": "b", "\u26AA": "w", "\u26AB": "s" };
  var FARBE = { g: "#5E9C76", y: "#D9B157", o: "#D97757", r: "#C8553D", b: "#6E8FB8", w: "#A39E93", s: "#55514B" };
  function eins(m) {
    if (/^[0-9#*]/.test(m)) return m[0];
    var z = String.fromCodePoint(m.codePointAt(0)), c = m.codePointAt(0);
    if (PUNKT[z]) return "\u0001" + PUNKT[z];
    if (TAUSCH[z]) return TAUSCH[z];
    if (c === 0xA9 || c === 0xAE || c === 0x2122 || c === 0x203C || c === 0x2049) return z;
    if ((c >= 0x2190 && c <= 0x21FF) || (c >= 0x25A0 && c <= 0x25FF) || c === 0x2934 || c === 0x2935) return z + "\uFE0E"; /* Pfeile und Formen bleiben, aber als Schriftzeichen */
    return "\u0000";
  }
  function wandeln(s) { return s.replace(BILD, eins).replace(/[ \u00A0]+\u0000(?=[.,!?:;)]|$)/g, "").replace(/\u0000[ \u00A0]*/g, ""); }
  /* Für reine Texte (Meldungen): farbige Punkte werden zu einem schlichten Punkt */
  R.text = function (s) { s = String(s === undefined || s === null ? "" : s); return KANN.test(s) ? wandeln(s).replace(/\u0001./g, "\u25CF") : s; };
  R.hatBild = function (s) { return R.text(s) !== String(s); };

  if (typeof document === "undefined") { if (typeof module === "object" && module.exports) module.exports = R; return; }

  var svg = function (d) { return '<svg class="fb-ikon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var DAUMEN = '<path d="M7 11v9H4v-9h3Zm0 0 4-7a2 2 0 0 1 2 2v3h5a2 2 0 0 1 2 2.3l-1.2 6a2 2 0 0 1-2 1.7H7"/>';
  var IKON = {
    "\u{1F5D1}": svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
    "\u{1F44D}": svg(DAUMEN), "\u{1F44E}": svg('<g transform="rotate(180 12 12)">' + DAUMEN + "</g>"),
    "\u{1F310}": svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'),
    "\u{1F399}": svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    "\u{1F4CE}": svg('<path d="M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.5 3.5 0 0 1 5 5L10 17.5a2 2 0 0 1-3-3L14.5 7"/>'),
    "\u23F1": svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>'),
    "\u{1F50C}": svg('<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0V8ZM12 16v5"/>'),
    "\u2699": svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>')
  };
  IKON["\u{1F3A4}"] = IKON["\u{1F399}"];
  var WORT = { "\u{1F34F}": "Apple" };
  var AUS = /^(SCRIPT|STYLE|TEXTAREA|PRE|CODE|NOSCRIPT|TITLE)$/;
  function frei(e) { for (; e && e.nodeType === 1; e = e.parentNode) { if (AUS.test(e.tagName) || e.isContentEditable || (e.classList && (e.classList.contains("user") && e.classList.contains("msg") || e.classList.contains("fb-roh")))) return false; } return true; }
  /* Blieb von einem Knopf nichts übrig, bekommt er ein Linien-Symbol oder sein Wort */
  function leer(p, alt) {
    if (!p || p.nodeType !== 1 || p.children.length || p.textContent.trim()) return;
    var z = (alt.match(BILD) || [""])[0], k = z ? String.fromCodePoint(z.codePointAt(0)) : "";
    if (IKON[k]) p.innerHTML = IKON[k]; else if (WORT[k]) p.textContent = WORT[k]; else if (/^(BUTTON|A)$/.test(p.tagName) && (p.getAttribute("aria-label") || p.title)) p.textContent = p.getAttribute("aria-label") || p.title;
  }
  function knoten(n) {
    var alt = n.nodeValue; if (!alt || !KANN.test(alt)) return;
    var p = n.parentNode; if (!p || !frei(p)) return;
    var neu = wandeln(alt); if (neu === alt) return;
    if (neu.indexOf("\u0001") < 0) { n.nodeValue = neu; leer(p, alt); return; }
    var f = document.createDocumentFragment();
    neu.split(/(\u0001.)/).forEach(function (t) { if (!t) return; if (t.charAt(0) === "\u0001") { var s = document.createElement("span"); s.className = "fb-punkt"; s.style.background = FARBE[t.charAt(1)]; s.setAttribute("aria-hidden", "true"); f.appendChild(s); } else f.appendChild(document.createTextNode(t)); });
    p.replaceChild(f, n);
  }
  R.baum = function (w) {
    if (!w) return; if (w.nodeType === 3) return knoten(w); if (w.nodeType !== 1 && w.nodeType !== 11) return;
    var g = document.createTreeWalker(w, 4, null), l = [], k; while ((k = g.nextNode())) if (KANN.test(k.nodeValue)) l.push(k);
    l.forEach(knoten);
  };
  var stil = document.createElement("style");
  stil.textContent = ".fb-punkt{display:inline-block;width:.55em;height:.55em;border-radius:50%;margin:0 .35em .08em 0;vertical-align:middle}.fb-ikon{display:inline-block;vertical-align:middle}";
  (document.head || document.documentElement).appendChild(stil);
  R.baum(document.documentElement);
  new MutationObserver(function (l) {
    for (var i = 0; i < l.length; i++) {
      var m = l[i];
      if (m.type === "characterData") knoten(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) R.baum(m.addedNodes[j]);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  /* Auch die kleinen Systemfenster */
  ["alert", "confirm", "prompt"].forEach(function (k) { var alt = root[k]; if (typeof alt === "function") root[k] = function (t, v) { return alt.call(root, R.text(t), v); }; });
  root.FBRein = R;
})(typeof window !== "undefined" ? window : globalThis);
