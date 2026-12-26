/* Das Gehirn: baut den Auftrag für die KI, gibt ihm das Ohr als Werkzeug und lässt nur durch, was das Ohr bestätigt.
   Früher scheiterte es an zwei Dingen: Das Ohr allein findet Klang ohne Sinn, eine KI allein findet Sinn, hört aber falsch. Hier arbeiten beide im Wechsel. */
(function (root) {
  "use strict";
  var O = root.Ohr, G = {};
  G.STIL = "Deutscher Battle-Rap: derb, vulgär, absurd, schwarzer Humor, völlig überzogene Alltagsbilder, freche Anreden, Umgangssprache (hab, nen, ne, machste, kannste, Digga, Mudda). Der Witz kommt aus einem konkreten, unerwarteten Bild aus dem echten Leben (Kiosk, Hausflur, Amt, Dixi-Klo, Oma, Kegelbahn), nicht aus großen Worten. Schimpfwörter sind normales Baumaterial, auch um fehlende Silben zu holen.";
  G.REGELN = "GRENZEN: Ausgeteilt wird gegen den ausgedachten Gegner (und gern gegen sich selbst), nie gegen Gruppen wegen Herkunft, Religion, Geschlecht, Sexualität oder Behinderung. Keine echten Personen. Nichts Sexuelles mit Minderjährigen. Keine Zeile aus einem bestehenden Lied übernehmen, alles neu erfinden.";
  var HAND = "SO ENTSTEHEN GUTE REIME:\n" +
    "1. Der Reim läuft über mehrere Silben und über Wortgrenzen: Ho-sen-stall / oh-ne Knall. Betonte Silben und die letzte Silbe müssen denselben Vokal haben. Schwache Silben dazwischen dürfen abweichen: Wackelkontakt / Jacke versackt / Schnacker vom Amt.\n" +
    "2. Gesprochen zählt, nicht geschrieben. „-er“ am Ende klingt wie „a“. Verkürzen ist erlaubt, wenn man es wirklich so sagt.\n" +
    "3. Klingt wie ein echter Satz oder ein echter Ausdruck. Keine verdrehte Grammatik, kein Wort nur wegen des Klangs. Wer den Reim liest, muss sofort ein Bild sehen.\n" +
    "4. Nicht das Schlusswort wiederholen, auch nicht als Teil eines längeren Wortes (Lohn / Stundenlohn).\n" +
    "5. Wortarten mischen: Verb-Enden (hat er verkackt), Anreden (kacken, du Spinner), Ortsangaben, Vergleiche (wie ein Furz im Wind), neu gebaute Hauptwörter, zerlegte Wörter mit neuem Sinn (Blaulicht / blau ohne Licht).\n" +
    "6. Das Naheliegende weglassen. Der dritte Einfall ist meist besser als der erste.";
  /* „WA-ckel-kon-TAKT (A-e-o-A)“ */
  G.silbenBild = function (t) { var s = O.silben(t); return s.length + " Silben, Klang " + O.folge(s); };
  var liste = function (l) { return l.map(function (x) { return "- " + x; }).join("\n"); };

  G.reimAuftrag = function (o) {
    var T = O.silben(o.ziel), n = Math.min(o.spanne || T.length, T.length, 7), z = O.folge(T.slice(-n));
    return "Du bist der Reim-Partner eines deutschen Rappers. Finde Reime auf: „" + o.ziel + "“\n\n" +
      "ZIELKLANG: " + n + " Silben, " + z + " (groß = betont, e = schwaches e). Die letzten " + n + " Silben jedes Vorschlags müssen so klingen. Am besten hat der Vorschlag genau " + n + " Silben, bis zu 3 Silben Vorlauf sind erlaubt.\n" +
      (o.thema ? "THEMA (soll durchscheinen, wo es passt): " + o.thema + "\n" : "") + "\nSTIL: " + (o.stil || G.STIL) + "\n" + G.REGELN + "\n\n" + HAND + "\n\n" +
      (o.material && o.material.length ? "ROHMATERIAL, vom Ohr schon geprüft. Nimm es als Sprungbrett, nicht als Lösung:\n" + liste(o.material.slice(0, 24)) + "\n\n" : "") +
      (o.gut && o.gut.length ? "DAS GEFIEL IHM FRÜHER (Geschmack abschauen, nicht wiederholen):\n" + liste(o.gut.slice(-14)) + "\n\n" : "") +
      (o.schon && o.schon.length ? "SCHON DA, nicht nochmal: " + o.schon.slice(-60).join(" · ") + "\n\n" : "") +
      (o.werkzeug ? "ABLAUF: Schick 24 Einfälle auf einmal an das Werkzeug „ohr“. Es sagt dir zu jedem, ob er sitzt, und bei Fehlern, welche Silbe falsch klingt. Repariere die witzigsten durchgefallenen und schick neue, insgesamt höchstens 3 Aufrufe. Verlass dich beim Klang nur auf das Ohr, beim Witz nur auf dich.\n" +
        "Zum Schluss antworte nur mit JSON: {\"beste\":[\"…\"]} mit den 14 stärksten bestandenen Vorschlägen, der beste zuerst. Streng aussortieren: Was kein Bild macht oder nach Zweckreim riecht, fliegt raus."
        : "Sprich jeden Vorschlag laut mit und vergleiche ihn Silbe für Silbe mit dem Zielklang. Antworte nur mit 30 Vorschlägen, einer pro Zeile, ohne Nummern und ohne Erklärung.");
  };
  G.reimWerkzeug = function (o, treffer) {
    return { name: "ohr", description: "Prüft deutsche Reimvorschläge Silbe für Silbe gegen den Zielklang. Liefert je Vorschlag: sitzt, passt, locker oder NEIN mit Grund.",
      inputSchema: { type: "object", properties: { vorschlaege: { type: "array", items: { type: "string" }, description: "bis zu 40 Vorschläge" } }, required: ["vorschlaege"] },
      execute: function (e) { var l = (e && Array.isArray(e.vorschlaege) ? e.vorschlaege : []).slice(0, 40); if (!l.length) return "Keine Vorschläge bekommen."; return l.map(function (t) { var x = G.pruefReim(o, t); if (x.stufe) treffer(x); return x.t + " → " + (x.stufe ? ["", "sitzt", "passt", "locker"][x.stufe] : "NEIN, " + x.grund); }).join("\n"); } };
  };
  var putz = function (t) { return String(t || "").replace(/^[\s\-*•\d.)„“"»«]+/, "").replace(/[\s„“"»«]+$/, "").replace(/\s+/g, " ").trim().slice(0, 140); };
  G.pruefReim = function (o, t) { t = putz(t); var u = O.urteil(o.ziel, t, o.spanne); return { t: t, art: "Erfunden", stufe: u.stufe, note: u.note, n: u.n, grund: u.grund }; };
  G.json = function (t) { t = String(t || ""); var a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a < 0 || b <= a) return null; try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; } };

  /* ---------- Strophe ---------- */
  /* Reimschema: welche Zeile hängt an welcher. "AABB" wird über die Strophe wiederholt, jede Wiederholung bekommt neue Buchstaben (außer bei A) */
  G.buchstaben = function (schema, n) { var r = [], v = 0; if (schema === "A") { while (r.length < n) r.push("A"); return r; } var u = schema.split("").filter(function (x, i, l) { return l.indexOf(x) === i; }).length; for (var i = 0; i < n; i++) { v = Math.floor(i / schema.length); r.push(String.fromCharCode(65 + (schema.charCodeAt(i % schema.length) - 65 + v * u) % 26)); } return r; };
  /* Zeile: {t, fest (selbst geschrieben oder behalten), ende (gewählter Reim, Vorspann fehlt)} */
  G.partner = function (Z, i, B) { for (var k = 0; k < Z.length; k++) if (k !== i && B[k] === B[i] && (Z[k].t || Z[k].ende)) return Z[k].ende || Z[k].t; return ""; };
  G.pruefZeile = function (z, text, partner, silben) {
    text = putz(text); var s = O.zahl(text), r = { t: text, silben: s, gut: true, grund: "" };
    if (z.ende && text.toLowerCase().replace(/[^a-zäöüß ]/g, "").slice(-z.ende.replace(/[^A-Za-zÄÖÜäöüß ]/g, "").length) !== z.ende.toLowerCase().replace(/[^a-zäöüß ]/g, "")) { r.gut = false; r.grund = "muss auf „" + z.ende + "“ enden"; return r; }
    if (silben && Math.abs(s - silben) > 2) { r.gut = false; r.grund = s + " Silben statt " + silben; return r; }
    if (partner) { var u = G.reimVoll(partner, text); r.reim = u; if (!u.stufe) { r.gut = false; r.grund = "reimt nicht auf „" + partner.split(" ").slice(-3).join(" ") + "“: " + u.grund; } }
    return r;
  };
  /* Längster Reim zwischen zwei Zeilenenden: von 6 Silben abwärts */
  G.reimVoll = function (a, b) {
    var m = Math.min(O.zahl(a), O.zahl(b), 6), letzt = O.urteil(a, b, Math.min(2, m || 1)); if (O.gleichesEnde(a, b) && letzt.grund === "endet auf dasselbe Wort") return letzt;
    var best = null; for (var n = m; n >= 1; n--) { var u = O.urteil(a, b, n); if (u.stufe && u.note >= (n > 2 ? (u.gleich ? 53 : 57) : 70)) { best = u; break; } } return best || letzt;
  };
  G.strophenAuftrag = function (o) {
    var Z = o.zeilen, B = o.buchst;
    return "Du schreibst mit einem deutschen Rapper eine Strophe mit " + Z.length + " Zeilen.\n" + (o.thema ? "THEMA: " + o.thema + "\n" : "Kein Thema vorgegeben: Leite aus den vorhandenen Reimen eine kleine Geschichte ab.\n") +
      "SILBEN: jede Zeile " + o.silben + " Silben (höchstens 1 mehr oder weniger).\nSTIL: " + (o.stil || G.STIL) + "\n" + G.REGELN + "\n\n" + HAND + "\n\n" +
      "SO ARBEITET ER: erst die Reime sammeln, dann eine Szene finden, in die sie passen, dann vor und zurück gehen, bis alles zusammenhängt. Zeile 2 beantwortet oder kippt Zeile 1. Die letzte Zeile ist die härteste Pointe. Lieber eine durchgehende Szene als viele einzelne Sprüche. Binnenreime sind willkommen, wenn der Satz natürlich bleibt. Reimklang möglichst über 3 oder mehr Silben.\n\n" +
      "DIE STROPHE JETZT (gleicher Buchstabe = reimt sich):\n" + Z.map(function (z, i) { return (i + 1) + " [" + B[i] + "] " + (z.fest && z.t ? "STEHT FEST: " + z.t : z.ende ? "fehlt, muss enden auf: „" + z.ende + "“" : z.t ? "darf neu: " + z.t : "fehlt"); }).join("\n") + "\n\n" +
      (o.nur !== undefined ? "Schreib NUR Zeile " + (o.nur + 1) + " neu, deutlich anders als bisher.\n" : "Schreib alle Zeilen, die nicht feststehen.\n") +
      (o.gut && o.gut.length ? "SEIN GESCHMACK, frühere Favoriten (nicht wiederholen):\n" + liste(o.gut.slice(-10)) + "\n" : "") + "\n" +
      (o.werkzeug ? "ABLAUF: Prüf deinen Entwurf mit dem Werkzeug „strophe_pruefen“ (alle neuen Zeilen auf einmal). Repariere, was durchfällt, höchstens 4 Aufrufe. Die Prüfung hört Klang und Silben, für Sinn und Witz bist du zuständig.\nZum Schluss antworte nur mit JSON: {\"zeilen\":[{\"nr\":1,\"text\":\"…\"}]} mit allen neuen Zeilen."
        : "Zähl die Silben laut mit. Antworte nur mit der ganzen Strophe, eine Zeile pro Zeile, ohne Nummern und ohne Erklärung.");
  };
  G.pruefStrophe = function (o, neu) {
    var Z = o.zeilen.map(function (z) { return { t: z.t, ende: z.ende, fest: z.fest }; }), da = {}, erg = [];
    (neu || []).forEach(function (x) { var i = (+x.nr || 0) - 1; if (i < 0 || i >= Z.length || (o.zeilen[i].fest && o.zeilen[i].t) || (o.nur !== undefined && i !== o.nur)) return; da[i] = putz(x.text); });
    Object.keys(da).forEach(function (i) { Z[i] = { t: da[i], ende: "" }; });
    Object.keys(da).map(Number).sort(function (a, b) { return a - b; }).forEach(function (i) {
      var p = "", k; for (k = 0; k < Z.length; k++) if (k !== i && o.buchst[k] === o.buchst[i] && Z[k].t && (o.zeilen[k].fest || k < i || !da[k])) { p = Z[k].t; break; }
      if (!p) for (k = 0; k < Z.length; k++) if (k !== i && o.buchst[k] === o.buchst[i] && Z[k].ende) { p = Z[k].ende; break; }
      var r = G.pruefZeile({ ende: o.zeilen[i].fest ? "" : o.zeilen[i].ende }, da[i], p, o.silben); r.nr = i + 1; erg.push(r);
    });
    return erg;
  };
  G.strophenWerkzeug = function (o, melde) {
    return { name: "strophe_pruefen", description: "Prüft neue Zeilen: Silbenzahl, vorgegebenes Ende und Reim auf die Partnerzeile.",
      inputSchema: { type: "object", properties: { zeilen: { type: "array", items: { type: "object", properties: { nr: { type: "integer" }, text: { type: "string" } }, required: ["nr", "text"] } } }, required: ["zeilen"] },
      execute: function (e) { var r = G.pruefStrophe(o, e && e.zeilen); melde(r); return r.length ? r.map(function (x) { return x.nr + ": " + x.silben + " Silben, " + (x.gut ? (x.reim ? "reimt über " + x.reim.n + " Silben (" + ["", "sitzt", "passt", "locker"][x.reim.stufe] + ")" : "ok") : "NEIN, " + x.grund); }).join("\n") : "Keine neue Zeile erkannt."; } };
  };
  /* Antwort einer anderen KI einlesen: nur Textzeilen, ohne Überschriften */
  G.zeilenAus = function (t) { var j = G.json(t); if (j && Array.isArray(j.beste)) return j.beste.map(putz); if (j && Array.isArray(j.zeilen)) return j.zeilen.map(function (x) { return putz(x.text || x); }); return String(t || "").split(/\n/).map(function (z) { return putz(z.replace(/\[[A-Z]\]/g, "").replace(/[*_#`]/g, "")); }).filter(function (z) { return z && !/:$/.test(z) && /[a-zäöü]/i.test(z); }); };
  root.Gehirn = G; if (typeof module === "object" && module.exports) module.exports = G;
})(typeof window !== "undefined" ? window : globalThis);
