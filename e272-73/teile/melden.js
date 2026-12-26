/* TARAMAX – Update und Rückmeldung: reine Logik. Die Person schreibt, was stört, und kreist es auf einem Bildschirmfoto ein.
   TARAMAX versteht es, ändert sofort, was es selbst ändern darf (merken, Aussehen), und packt den Rest als Meldung für den Entwickler. */
var HWMELD = (function () {
  "use strict";
  var M = {};
  M.version = function (swText) { var m = /NAME\s*=\s*"[a-z0-9]+-v(\d+)"/.exec(String(swText || "")); return m ? +m[1] : 0; };
  /* Kasten um alles Eingekreiste, mit Rand; null, wenn nichts gezeichnet wurde. striche: [[{x,y},…],…] in Bildpunkten */
  M.rahmen = function (striche, w, h) {
    var x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; (striche || []).forEach(function (s) { s.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); });
    if (x1 < 0) { return null; } var r = Math.round(Math.max(24, (x1 - x0) * 0.12)), q = Math.round(Math.max(24, (y1 - y0) * 0.12));
    x0 = Math.max(0, Math.round(x0) - r); y0 = Math.max(0, Math.round(y0) - q); x1 = Math.min(w, Math.round(x1) + r); y1 = Math.min(h, Math.round(y1) + q);
    return x1 - x0 < 8 || y1 - y0 < 8 ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  /* Standbilder aus einem Video: gleichmäßig verteilt, nie ganz am Anfang oder Ende */
  M.zeiten = function (dauer, n) { var l = [], i; n = Math.max(1, Math.min(n || 6, Math.floor(dauer) || 1)); for (i = 0; i < n; i++) { l.push(Math.round((dauer * (i + 0.5) / n) * 10) / 10); } return l; };
  function eins(t, n) { return String(t || "").replace(/\s+/g, " ").trim().slice(0, n); }
  M.auftrag = function (text, markiert, seite, koennen) {
    return "Jemand benutzt die Reim-App Rap-Automat (Reime finden, Reimketten bauen, Rap-Texte prüfen) und meldet, was stört oder fehlt. Versteh die Meldung genau. Antworte NUR mit JSON:\n{\"verstanden\":\"…\",\"art\":\"fehler|bedienung|aussehen|wunsch|frage\",\"tun\":\"merken|aussehen|knopf|werkzeug|startknopf|nichts\",\"name\":\"…\",\"wert\":\"…\",\"tipp\":\"…\"}\n" +
      "verstanden: ein bis zwei einfache Sätze auf Deutsch, in der Du-Form: Was genau stört, und wo. Nichts dazuerfinden.\ntun: „merken“, wenn es um die Art der Antworten geht (kürzer, einfacher, andere Sprache, kein Fachwort); dann wert = die Regel als ein Satz. „aussehen“, wenn es um Farbe, Schriftgröße oder Helligkeit geht; dann wert = der Wunsch als kurzer Satz. „knopf“, wenn die Person einen Auftrag an die KI immer wieder braucht (zum Beispiel: Text in einfache Sprache); dann name = 1 bis 3 Wörter, wert = der Auftrag als ganzer Satz. „werkzeug“, wenn ihr ein kleines eigenes Programm fehlt, das rechnet, zählt, plant oder abfragt (zum Beispiel Notenrechner, Lernzeit-Uhr); dann wert = genaue Beschreibung, was es können soll. „startknopf“, wenn sie etwas aus der Liste DAS GIBT ES SCHON direkt auf der Startseite haben will; dann wert = der Name genau wie in der Liste. Sonst „nichts“ und wert leer. Fehler im Programm sind immer „nichts“.\ntipp: Nur wenn es das Gewünschte laut der Liste DAS GIBT ES SCHON gibt: ein Satz, wo man es findet. Sonst leer.\n\n" +
      "MELDUNG: " + eins(text, 1500) + (markiert ? "\nAUF DEM BILDSCHIRMFOTO EINGEKREIST (vom Programm gelesen, kann Lesefehler haben): " + eins(markiert, 500) : "") + (seite ? "\nSEITE: " + eins(seite, 60) : "") + "\n\nDAS GIBT ES SCHON:\n" + koennen;
  };
  M.lies = function (antwort, text) {
    var m = /\{[\s\S]*\}/.exec(String(antwort || "")), j = null; try { j = m ? JSON.parse(m[0]) : null; } catch (e) { j = null; }
    var r = { verstanden: eins(j && j.verstanden, 400) || eins(text, 400), art: j && /^(fehler|bedienung|aussehen|wunsch|frage)$/.test(j.art) ? j.art : "wunsch", tun: "nichts", wert: "", name: "", tipp: eins(j && j.tipp, 240), ki: !!(j && j.verstanden) };
    if (j && /^(merken|aussehen|knopf|werkzeug|startknopf)$/.test(j.tun) && eins(j.wert, 400).length > 5) { r.tun = j.tun; r.wert = eins(j.wert, 400); r.name = eins(j.name, 28); }
    return r;
  };
  M.bericht = function (o) {
    return ["Rap-Automat-Meldung", "Version " + o.version + " · " + o.datum + (o.seite ? " · Seite: " + o.seite : ""), o.geraet ? "Gerät: " + o.geraet : "", "", "Was stört:", eins(o.text, 1500), o.markiert ? "\nEingekreist war (vom Programm gelesen): " + eins(o.markiert, 500) : "", o.verstanden && o.ki ? "\nSo hat der Rap-Automat es verstanden: " + o.verstanden : "", o.bild ? "\nDas Bild mit der Markierung hängt an." : ""].filter(function (x) { return x !== ""; }).join("\n");
  };
  M.geraet = function (ua, breite) { ua = String(ua || ""); return (/iPhone/.test(ua) ? "iPhone" : /iPad|Macintosh.*Mobile/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows-PC" : /Mac/.test(ua) ? "Mac" : "anderes Gerät") + (/Firefox\//.test(ua) ? ", Firefox" : /Edg\//.test(ua) ? ", Edge" : /CriOS|Chrome\//.test(ua) ? ", Chrome" : /Safari\//.test(ua) ? ", Safari" : "") + (breite ? ", " + breite + " breit" : ""); };
  /* Gelesener Text aus einem Bildschirmfoto: Symbole liest die Texterkennung als ein, zwei sinnlose Großbuchstaben („OÖ Text schreiben“). Die fliegen am Anfang raus. */
  M.glatt = function (t) { return String(t || "").replace(/\s+/g, " ").trim().replace(/^(?:[^A-Za-zÄÖÜäöüß0-9]*[A-ZÄÖÜ]{1,2}[^A-Za-zÄÖÜäöüß0-9]+)+(?=[A-ZÄÖÜ][a-zäöüß]{2})/, ""); };
  return M;
})();
if (typeof module !== "undefined") { module.exports = HWMELD; }
