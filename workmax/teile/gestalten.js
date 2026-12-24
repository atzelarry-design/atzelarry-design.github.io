/* TARAMAX – Aussehen per Satz aendern: „Mach alles blau und die Schrift groesser“. Geaendert werden nur geprueft erlaubte Werte, nie Programmcode.
   Klare Saetze versteht das Programm selbst (ohne Netz). Alles andere kann eine KI in dieselben erlaubten Werte uebersetzen. Jede Aenderung laesst sich zuruecknehmen. */
var HWD = (function () {
  "use strict";
  var D = {}, FARBE = { gelb: "#ffd92e", gold: "#f0c14b", orange: "#ffab5c", koralle: "#ff9d85", rot: "#ff8080", rosa: "#ffb3d1", pink: "#ff8fc4", lila: "#c9a6ff", violett: "#c9a6ff", flieder: "#c9b1ff", blau: "#8cc8ff", himmelblau: "#8cc8ff", hellblau: "#a8dcff", "türkis": "#6fe0dc", mint: "#7fe0b5", "grün": "#8ee07f", "hellgrün": "#b6ec8f", beige: "#e8d3a8", "weiß": "#f1efe9", grau: "#c4c4c4" };
  var GRUND = {
    dunkel: null,
    schwarz: { grund: "#000000", blatt: "#141414", hoch: "#232323", tinte: "#f5f5f5", leise: "#a6a6a6", linie: "#333333" },
    nachtblau: { grund: "#0e131d", blatt: "#182132", hoch: "#22304a", tinte: "#eef1f7", leise: "#9ba6bd", linie: "#2c3852" },
    waldgruen: { grund: "#121a15", blatt: "#1c2820", hoch: "#28382d", tinte: "#eff5ef", leise: "#9db3a3", linie: "#314437" },
    pflaume: { grund: "#1b131d", blatt: "#291d2c", hoch: "#38283c", tinte: "#f6eef7", leise: "#b8a3bc", linie: "#453249" },
    hell: { grund: "#f6f4ee", blatt: "#ffffff", hoch: "#e9e5da", tinte: "#1b1a17", leise: "#66625a", linie: "#d8d3c6", blau: "#1a56c4", gut: "#1c7a48", warn: "#8a5a00", stop: "#b3261e", hell: 1 },
    papier: { grund: "#f5ecd9", blatt: "#fdf7ea", hoch: "#ebdfc5", tinte: "#2b2318", leise: "#6d5f49", linie: "#dccfb2", blau: "#1f4f9c", gut: "#2b6b40", warn: "#8a5200", stop: "#a3271c", hell: 1 }
  };
  D.FARBE = FARBE; D.GRUND = GRUND;
  function dunkler(h) { return h.replace(/[0-9a-f]{2}/gi, function (x) { return ("0" + Math.round(parseInt(x, 16) * 0.55).toString(16)).slice(-2); }); }
  function helle(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  D.kontrast = function (a, b) { var x = helle(a), y = helle(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* Satz -> erlaubte Aenderung oder null */
  D.lies = function (text, jetzt) {
    var t = " " + String(text || "").toLowerCase().replace(/[.,!?„“"]/g, " ").replace(/\s+/g, " ") + " ", o = {}, k, da; jetzt = jetzt || {}; if (t.length > 220) { return null; }
    if (!/\b(mach|mache|macht|änder|ändere|stell|stelle|setz|ich (will|möchte|hätte|mag|brauche)|kannst du|könntest du|bitte|gib|zeig|lieber|soll|sollen|ist (mir )?zu|sind (mir )?zu|wechsel|wechsle|gestalte|zurück)\b/.test(t)) { return null; }
    var ding = /\b(schrift|schriftgröße|buchstaben|farbe|farben|farbig|knöpfe|knopf|kacheln|karten|ecken|abstand|abstände|hintergrund|design|aussehen|oberfläche|modus|app|alles|taramax|look|layout)\b/.test(t) || / (hell|dunkel)modus /.test(t) || /\b(dunkles|helles|farbiges|buntes|anderes|neues) (thema|theme)\b/.test(t); if (!ding) { return null; }
    /* „Thema“ meint fast immer das Thema der Arbeit, nicht das Aussehen: „Mach eine Recherche zu meinem Thema“ ist kein Design-Wunsch. */
    if (/\b(mein|meine|meinen|meinem|meiner) (text|arbeit|hausarbeit|kapitel|satz|thema|projekt|referat|studium|fach)\b|\bkarteikarten\b|\blernkarten\b|\b(recherche|recherchier\w*|quellen|literatur|gliederung|zusammenfassung|zeitplan|grundwissen|vorgaben|leitfaden)\b/.test(t)) { return null; }
    if (/\b(normal|standard|ursprünglich|wie (vorher|am anfang|früher)|zurücksetzen)\b/.test(t) && /\b(design|aussehen|farbe|farben|oberfläche|schrift|alles|app)\b/.test(t)) { return { zurueck: true }; }
    if (/\b(schrift|schriftgröße|buchstaben|alles)\b/.test(t)) { if (/\b(größer|groß|riesig|zu klein)\b/.test(t)) { o.schrift = Math.min(1.45, (jetzt.schrift || 1) + (/riesig|viel|deutlich/.test(t) ? 0.3 : 0.15)); } else if (/\b(kleiner|klein|zu groß)\b/.test(t)) { o.schrift = Math.max(0.85, (jetzt.schrift || 1) - 0.15); } }
    if (/\b(serifen|buchschrift|wie (in )?(einem|im) buch|klassische schrift)\b/.test(t)) { o.art = "buch"; } else if (/\b(schlichte|einfache|moderne|normale) schrift\b/.test(t)) { o.art = "schlicht"; }
    if (/\b(knöpfe|knopf|ecken|kacheln|karten|alles|design)\b/.test(t)) { if (/\b(runder|rund|runde|rundere|weicher)\b/.test(t)) { o.ecken = "rund"; } else if (/\b(eckig|eckiger|kantig|kantiger|gerade ecken)\b/.test(t)) { o.ecken = "eckig"; } }
    if (/\b(abstand|abstände|luft|luftiger|platz|enger|kompakter|kompakt)\b/.test(t)) { o.luft = /\b(enger|kompakter|kompakt|weniger)\b/.test(t) ? "eng" : "weit"; }
    if (/\b(papier|vergilbt|sepia)\b/.test(t)) { o.grund = "papier"; } else if (/\b(hell(e|er|en|es)?|hellmodus|weißer hintergrund|hintergrund (\w+ )?weiß|zu dunkel)\b/.test(t)) { o.grund = "hell"; } else if (/\b(schwarz(e|er|en|es)?|pechschwarz)\b/.test(t)) { o.grund = "schwarz"; } else if (/\b(dunkel|dunkle[rnms]?|dunkler|dunkelmodus|nachtmodus|zu hell)\b/.test(t)) { o.grund = "dunkel"; }
    for (k in FARBE) { if (new RegExp("(^|[^a-zäöüß])" + k + "(e|er|es|en|em)?([^a-zäöüß]|$)").test(t)) { da = k; } }
    if (da && !(da === "weiß" && o.grund === "hell")) { if (/\bhintergrund\b/.test(t)) { o.grund = /blau/.test(da) ? "nachtblau" : /grün|mint|türkis/.test(da) ? "waldgruen" : /lila|violett|flieder|pink|rosa/.test(da) ? "pflaume" : /beige|gelb/.test(da) ? "papier" : o.grund || (/grau/.test(da) ? "dunkel" : undefined); if (!o.grund) { delete o.grund; } } else { o.farbe = FARBE[da]; } }
    if (Object.keys(o).length) { return o; }
    /* Nichts Eindeutiges erkannt: nur dann nachfragen, wenn wirklich ein Teil der App genannt ist. „Erklär mir bitte Farben bei Monet“ ist eine Frage zum Fach. */
    return /\b(schrift|schriftgröße|buchstaben|knöpfe|knopf|kacheln|ecken|abstand|abstände|hintergrund|design|aussehen|oberfläche|modus|app|taramax|layout|look)\b| (farbe|farben) .*(änder|wechsel|wechsle|umstell)| (andere[rnms]?|neue[rnms]?) (farbe|farben) /.test(t) && !/ (erklär\w*|was ist|was sind|bedeutet|warum|wieso|geschichte|theorie) /.test(t) ? { unklar: true } : null;
  };
  /* Was auch immer eine KI liefert: nur Erlaubtes kommt durch */
  D.pruefe = function (j) { var o = {}; if (!j || typeof j !== "object") { return null; } if (typeof j.schrift === "number") { o.schrift = Math.max(0.85, Math.min(1.45, j.schrift)); } if (/^(buch|schlicht|standard)$/.test(j.art)) { o.art = j.art; } if (/^(rund|eckig|normal)$/.test(j.ecken)) { o.ecken = j.ecken; } if (/^(eng|normal|weit)$/.test(j.luft)) { o.luft = j.luft; } if (Object.prototype.hasOwnProperty.call(GRUND, j.grund)) { o.grund = j.grund; } if (/^#[0-9a-f]{6}$/i.test(j.farbe || "")) { o.farbe = j.farbe.toLowerCase(); } return Object.keys(o).length ? o : null; };
  D.auftrag = function (wunsch, jetzt) { return "Übersetze den WUNSCH zum Aussehen einer App in Einstellungen. Antworte nur mit JSON und nur mit den Feldern, die sich ändern sollen:\n{\"farbe\":\"#rrggbb Knopffarbe, eher hell und freundlich\",\"grund\":\"" + Object.keys(GRUND).join("|") + "\",\"schrift\":0.85 bis 1.45,\"art\":\"standard|buch|schlicht\",\"ecken\":\"normal|rund|eckig\",\"luft\":\"normal|eng|weit\"}\nJETZT: " + JSON.stringify(jetzt || {}) + "\nWUNSCH: " + String(wunsch).slice(0, 400); };
  /* Einstellungen -> Werte fuer das Aussehen. Zu wenig Kontrast wird nie zugelassen. */
  D.werte = function (a) {
    a = a || {}; var v = {}, g = GRUND[a.grund] || null, f = /^#[0-9a-f]{6}$/i.test(a.farbe || "") ? a.farbe : ""; if (g) { ["grund", "blatt", "hoch", "tinte", "leise", "linie", "blau", "gut", "warn", "stop"].forEach(function (k) { if (g[k]) { v["--" + k] = g[k]; } }); }
    if (f) { var n = 0; while (g && g.hell && D.kontrast(f, g.blatt) < 3 && n++ < 4) { f = dunkler(f); } while ((!g || !g.hell) && D.kontrast(f, g ? g.blatt : "#25241f") < 3 && n++ < 6) { f = "#" + f.slice(1).replace(/[0-9a-f]{2}/gi, function (x) { return ("0" + Math.min(255, Math.round(parseInt(x, 16) * 1.25 + 30)).toString(16)).slice(-2); }); } v["--marker"] = f; v["--marker-rgb"] = [1, 3, 5].map(function (i) { return parseInt(f.slice(i, i + 2), 16); }).join(","); v["--auf-marker"] = D.kontrast(f, "#141a26") >= D.kontrast(f, "#ffffff") ? "#141a26" : "#ffffff"; }
    if (a.art === "buch") { v["--body"] = 'Georgia,"Iowan Old Style","Times New Roman",serif'; v["--display"] = v["--body"]; } else if (a.art === "schlicht") { v["--body"] = '-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif'; v["--display"] = v["--body"]; }
    return { v: v, hell: !!(g && g.hell), klassen: [a.ecken === "rund" ? "g-rund" : a.ecken === "eckig" ? "g-eckig" : "", a.luft === "eng" ? "g-eng" : a.luft === "weit" ? "g-weit" : ""].filter(Boolean) };
  };
  D.sag = function (o) { var l = []; if (o.farbe) { var n = Object.keys(FARBE).filter(function (k) { return FARBE[k] === o.farbe; })[0]; l.push(n ? "Knöpfe in " + n.charAt(0).toUpperCase() + n.slice(1) : "neue Knopffarbe"); } if (o.grund) { l.push({ dunkel: "dunkler Hintergrund", schwarz: "schwarzer Hintergrund", nachtblau: "blauer Hintergrund", waldgruen: "grüner Hintergrund", pflaume: "lila Hintergrund", hell: "heller Hintergrund", papier: "Hintergrund wie Papier" }[o.grund]); } if (o.schrift) { l.push("Schrift auf " + Math.round(o.schrift * 100) + " %"); } if (o.art) { l.push(o.art === "buch" ? "Schrift wie im Buch" : "schlichte Schrift"); } if (o.ecken) { l.push(o.ecken === "eckig" ? "eckige Formen" : o.ecken === "rund" ? "runde Formen" : "normale Formen"); } if (o.luft) { l.push(o.luft === "eng" ? "weniger Abstand" : o.luft === "weit" ? "mehr Abstand" : "normaler Abstand"); } return l.join(", "); };
  return D;
})();
if (typeof module !== "undefined") { module.exports = HWD; }
