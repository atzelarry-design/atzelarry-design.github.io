/* RAP-AUTOMAT – die Methode. Reine Rechnung, kein Netz, keine Oberfläche.
   So hat der Erfinder dem Automaten das Reimen beigebracht (in eigenen Worten nachgebaut, seine eigenen Texte stehen hier nicht):
   1. Reimwort nehmen und in Silben teilen.
   2. Wörter oder kleine Wortgruppen suchen, die Silbe für Silbe gleich klingen: gleicher Vokal, gleiche Betonung. Wortgrenzen sind egal.
   3. Erst das Ende der Zeile, dann der Anfang davor (der Vorspann). Zeilen werden von hinten nach vorn gebaut.
   4. Die letzte Silbe trägt der Beat. Schwache Silben dazwischen dürfen abweichen.
   5. Wörter in Klammern sind freie Silben: Sie zählen für den Rhythmus, müssen aber nicht reimen.
   6. Kleine Sätze mit Sinn. Nichts Gewürfeltes.
   Das Hören macht ohr.js, Stil und Grenzen stehen in gehirn.js. */
(function (root) {
  "use strict";
  var O = root.Ohr, G = root.Gehirn, M = {};
  M.NAMEN = ["", "Passt genau", "Passt gut", "Klingt ähnlich"];
  M.norm = function (t) { return String(t || "").toLowerCase().replace(/[^a-zäöüß0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); };
  M.putz = function (t) { return String(t || "").replace(/^[\s\-*•·\d.)„“"»«']+/, "").replace(/[\s„“"»«.,;:!?']+$/, "").replace(/\s+/g, " ").trim().slice(0, 140); };
  function liste(l) { return l.map(function (x) { return "- " + x; }).join("\n"); }

  /* ---------- Silben für die Anzeige: Schreib-Silben, nur wenn ihre Zahl zum Gehörten passt ---------- */
  var VOK = /^(?:aa|ee|oo|ie|ei|ai|au|äu|eu|[aeiouäöüy])/i, EINS = /^(?:sch|ch|ck|ph|th|qu|ß)/i;
  var ANLAUT = /^(?:[bpfgk][lr]|[dt]r|kn|sch[lmnrw]|pf[lr]?)$/i;
  M.trenne = function (wort) {
    var w = String(wort || ""), tok = [], i = 0, m, t;
    while (i < w.length) { var rest = w.slice(i); if (!/^qu/i.test(rest) && (m = VOK.exec(rest))) { tok.push({ v: 1, t: m[0] }); i += m[0].length; continue; } m = EINS.exec(rest); t = m ? m[0] : w.charAt(i); tok.push({ v: 0, t: t }); i += t.length; }
    var sil = [], akt = "", hat = false, k, j, gr;
    for (k = 0; k < tok.length; k++) {
      if (tok[k].v) { if (hat) { sil.push(akt); akt = ""; } akt += tok[k].t; hat = true; continue; }
      if (!hat) { akt += tok[k].t; continue; }
      gr = []; j = k; while (j < tok.length && !tok[j].v) { gr.push(tok[j].t); j++; }
      if (j >= tok.length) { akt += gr.join(""); break; }
      var mit = gr.length >= 3 && ANLAUT.test(gr[gr.length - 2] + gr[gr.length - 1]) ? 2 : 1;          /* „Pau-sen-brot“, „Was-ser-schlauch“ */
      akt += gr.slice(0, -mit).join(""); sil.push(akt); akt = gr.slice(-mit).join(""); hat = false; k = j - 1;
    }
    if (akt) { sil.push(akt); } return sil;
  };
  /* Silben-Bild einer Zeile: [{t: Text der Silbe, stark, schwach, w: Nummer des Wortes}] oder null, wenn Schreibung und Klang nicht zusammenpassen */
  M.bild = function (text) {
    var roh = String(text || "").replace(/[()]/g, " ").replace(/\s+/g, " ").trim(), S = O.silben(roh), worte = roh ? roh.split(" ") : [], aus = [], p = 0, ok = true;
    worte.forEach(function (w, nr) {
      var n = O.zahl(w), sch = M.trenne(w), i; if (!n) { return; }
      if (sch.length === n) { for (i = 0; i < n; i++) { aus.push({ t: sch[i].replace(/-$/, ""), w: nr, p: p + i }); } } else { aus.push({ t: w, w: nr, p: p, n: n }); }
      p += n;
    });
    if (p !== S.length) { ok = false; }
    if (ok) { aus.forEach(function (x) { var s = S[x.p + (x.n ? x.n - 1 : 0)]; x.stark = !!s && s.k === "H"; x.schwach = !!s && s.k === "S"; }); }
    return { silben: S.length, klang: O.folge(S), teile: ok ? aus : null };
  };
  /* Zeile teilen: vorn der Vorspann, hinten das Reim-Ende mit mindestens n Silben. Geteilt wird nur an Wortgrenzen. */
  M.teile = function (text, n) {
    var worte = String(text || "").replace(/\s+/g, " ").trim().split(" "), z = 0, i = worte.length;
    while (i > 0 && z < n) { i--; z += O.zahl(worte[i]); }
    return { vor: worte.slice(0, i).join(" "), ende: worte.slice(i).join(" "), silben: z };
  };

  /* Aus ganzen Sätzen nur das Ende nehmen: Das sind kleine Wortgruppen mit Sinn, genau wie er sie selbst sucht („schon gepackt“, „ohne Salz“).
     Nichts, was auf ein Füllwort endet, nichts über ein Komma hinweg. */
  var ENDKLEIN = /^(und|oder|aber|der|die|das|den|dem|des|ein|eine|einen|einem|einer|so|ja|zu|an|am|auf|aus|bei|mit|von|vom|für|als|wie|in|im|um|ab|da|es|er|sie|ich|du|wir|ihr|a|o|oh|hallo)$/i;
  M.stuecke = function (saetze, z) {
    var aus = [], da = {};
    (saetze || []).forEach(function (s) {
      var t = M.teile(String(s).replace(/["„“»«]/g, ""), z.n).ende, i = Math.max(t.lastIndexOf(","), t.lastIndexOf(";"), t.lastIndexOf(":")); if (i >= 0) { t = t.slice(i + 1); }
      t = t.replace(/[.!?…]+$/, "").replace(/\s+/g, " ").trim(); var n = O.zahl(t), w = t.split(" "), k = M.norm(t);
      if (w.length < 2 || n < z.n || n > z.n + 1 || ENDKLEIN.test(w[w.length - 1]) || da[k]) { return; } da[k] = 1; aus.push(t);
    }); return aus;
  };

  /* ---------- Das Reimziel. Klammern = freie Silben („Hebel (im) Sitz“) ---------- */
  M.ziel = function (text, spanne) {
    var t = String(text || "").replace(/\s+/g, " ").trim(), frei = [], p = 0, klar = [], re = /\(([^)]*)\)|([^()]+)/g, m, i;
    while ((m = re.exec(t))) { var st = (m[1] !== undefined ? m[1] : m[2]).trim(); if (!st) { continue; } var n = O.zahl(st); if (m[1] !== undefined) { for (i = 0; i < n; i++) { frei.push(p + i); } } p += n; klar.push(st); }
    klar = klar.join(" "); var S = O.silben(klar), N = S.length; if (p !== N) { frei = []; }
    var sp = Math.max(1, Math.min(frei.length ? N : (spanne || N), N, 7));
    return { text: klar, roh: t, silben: S, zahl: N, n: sp, frei: frei.filter(function (x) { return x >= N - sp; }), klang: O.folge(S.slice(-sp)) };
  };
  M.urteil = function (z, kand) {
    if (!z.frei.length) { return O.urteil(z.text, kand, z.n); }
    var T = z.silben, C = O.silben(kand), n = z.n, a = M.norm(z.text).split(" ").pop(), b = M.norm(kand).split(" ").pop();
    if (!C.length) { return { stufe: 0, note: 0, n: n, grund: "leer" }; }
    if (a === b) { return { stufe: 0, note: 0, n: n, grund: "endet auf dasselbe Wort" }; }
    if (C.length !== T.length) { return { stufe: 0, note: 0, n: n, grund: C.length + " statt " + T.length + " Silben" }; }
    var C2 = C.slice(); z.frei.forEach(function (i) { C2[i] = T[i]; });
    var m = O.messen(T, C2, n); if (!m) { return { stufe: 0, note: 0, n: n, grund: "die letzten Silben klingen anders: gebraucht „" + O.folge(T.slice(-2)) + "“, da steht „" + O.folge(C.slice(-2)) + "“" }; }
    var s = O.stufe(m.note); return { stufe: s, note: m.note, n: n, fremd: m.fremd, grund: s ? "" : "Silbe " + (m.fremd.join(" und ") || "?") + " klingt anders: gebraucht „" + O.folge(T.slice(-n)) + "“, da steht „" + O.folge(C.slice(-n)) + "“" };
  };
  /* Viele Vorschläge aus mehreren Quellen durch das Ohr schicken. quellen: [{art, liste}], o: {weg, durch, jeEnde} */
  /* Kleine Sätze mit Sinn zuerst: Gelerntes, Erfundenes, Sprüche, Satzstücke. Einzelne Wörter aus dem Wortschatz kommen danach. */
  var BONUS = { KI: 14, Spruch: 12, "Satzstück": 10, Wort: 6 }, KLASSE = { Gelernt: 0 }, KEINBILD = /^(das|der|die|den|dem|des|ein|eine|einen|ich|du|er|sie|es|wir|ihr|hast|hat|habt|war|warst|ist|bist|sind|was|wie|wo|wer|wann|dann|dass|wenn|nach|vor|mit|mal|am|im|zum|zur|so|schon|noch|nur|auch|aber|und|oder|da|ja|nein|nicht|kein|keine|mein|dein|sein|alles|ganz|sehr|viel|mehr|man|sich|mir|dir|uns|euch|aus|auf|bei|von|vom|für|als|an|in|um|zu|na|oh|hey)$/i;
  /* Ein Bild im Kopf braucht ein Hauptwort: „Haufen Schrott“ ja, „schon gesagt“ nein */
  M.bildhaft = function (t) { return String(t).split(" ").some(function (w, i) { return /^[A-ZÄÖÜ]/.test(w) && (i > 0 || !KEINBILD.test(w)); }); };
  M.sammle = function (z, quellen, o) {
    o = o || {}; var da = {}, aus = [], je = {}, selbst = M.norm(z.text), sicher = o.sicher || {}, schluss = selbst.split(" ").pop(), sinn = o.sinn || null;
    quellen.forEach(function (q) { (q.liste || []).forEach(function (t) {
      t = M.putz(t); var k = M.norm(t); if (!k || k === selbst || da[k] || (o.weg && o.weg[k])) { return; } da[k] = 1;
      var u = M.urteil(z, t), n = O.zahl(t);
      if (u.stufe && !sicher[k] && schluss.length > 3 && k.indexOf(schluss) >= 0) { u = { stufe: 0, grund: "das Reimwort kommt selbst darin vor" }; }
      /* Was er selbst als Reim auf genau dieses Wort beigebracht hat, gilt. Auch wenn das Ohr es anders hört. */
      if (!u.stufe && sicher[k]) { u = { stufe: 2, note: 70 }; }
      if (!u.stufe) { if (o.durch && q.art === "KI") { o.durch.push({ t: t, grund: u.grund }); } return; }
      var art = sicher[k] ? "Gelernt" : q.art, kl = o.fav && o.fav[k] ? -2 : sicher[k] ? -1 : KLASSE[art] !== undefined ? KLASSE[art] : 2, rang = u.note + (o.mehrwort ? o.mehrwort * (t.indexOf(" ") > 0 ? 6 : -6) : 0) + (n === z.n ? 8 : n === z.zahl ? 6 : -2 * Math.max(0, n - z.n)) + (art === "Satzstück" ? (M.bildhaft(t) ? 10 : 0) : (BONUS[art] || 0)) + (o.griff ? o.griff(t, art, n) : 0), urteil = "";
      /* Hat der Sinn-Richter geurteilt? Gutes nach vorn (in seiner Reihenfolge), Wortsalat ans Ende der Gruppe. Was er noch nicht kennt, mischt sich nach Klang unter den Wortschatz. */
      if (art === "KI" && sinn && sinn[k] !== undefined) { if (sinn[k] >= 0) { kl = 1; rang = 1000 - sinn[k]; urteil = "gut"; } else { kl = 3; urteil = "salat"; } }
      aus.push({ t: t, art: art, gesagt: !!sicher[k], fav: !!(o.fav && o.fav[k]), sinn: urteil, stufe: u.stufe, note: u.note, silben: n, klasse: kl, rang: rang });
    }); });
    aus.sort(function (a, b) { return a.stufe - b.stufe || a.klasse - b.klasse || b.rang - a.rang; });
    return aus.filter(function (x) { var e = M.norm(x.t).split(" ").pop(); e = e.length > 6 ? e.slice(-6) : e; je[e] = (je[e] || 0) + 1; return je[e] <= (o.jeEnde || 3); });
  };

  /* ---------- Aufträge an die KI. Sie erfindet, das Ohr entscheidet. ---------- */
  var LANG = { a: "A", e: "E", i: "I", o: "O", u: "U", "ä": "Ä", "ö": "Ö", "ü": "Ü", ai: "EI", au: "AU", oy: "EU" };
  M.silbenText = function (z) {
    return z.silben.slice(-z.n).map(function (s, i) { var frei = z.frei.indexOf(z.zahl - z.n + i) >= 0, v = O.klang(s);
      return (i + 1) + ". Silbe: " + (frei ? "frei, hier darf alles stehen" : (s.k === "S" ? "schwach, klingt wie " + (s.q === "ɐ" ? "„a“ in „Mutter“" : "„e“ in „bitte“") : (s.k === "H" ? "betont, " : s.k === "N" ? "mittel, " : "unbetont, ") + (v.length > 1 ? "Doppellaut " : s.lang ? "langes " : "kurzes ") + (LANG[v] || v.toUpperCase()))); }).join("\n");
  };
  var MUSTER = [["hosenstall", "HO-sen-STALL → OH-ne KNALL → O-pas BALL"], ["nudelsalat", "NU-del-sa-LAT → KU-gel am START"], ["dosenbier", "DO-sen-BIER → RO-sen HIER"]];
  function weg(z) { var k = z ? M.norm(z.text) : "", b = MUSTER.filter(function (m) { return k.indexOf(m[0]) < 0; }).slice(0, 2); return WEG.replace("§", "Beispiel: " + b[0][1] + ". Oder: " + b[1][1] + "."); }
  var WEG = "SEINE METHODE (genau so arbeiten):\n" +
    "1. Sprich das Reimwort Silbe für Silbe.\n" +
    "2. Such Wörter oder kleine Wortgruppen, die Silbe für Silbe gleich klingen: gleicher Vokal, gleiche Betonung. Die Mitlaute sind frei, Wortgrenzen sind egal. §\n" +
    "3. Betonte Silben und die letzte Silbe müssen stimmen. Schwache Silben dazwischen dürfen leicht abweichen. Kleine unbetonte Wörter (er, der, den, im, am, ne) dürfen schwache Silben füllen.\n" +
    "4. Gesprochen zählt, nicht geschrieben. „-er“ am Ende klingt wie „a“. Englische Wörter zählen so, wie man sie auf Deutsch spricht.\n" +
    "5. Jeder Reim ist ein kleiner Satz oder ein fester Ausdruck, bei dem man sofort ein Bild sieht. Nichts Gewürfeltes, keine verdrehte Grammatik, kein Wort nur wegen des Klangs.\n" +
    "6. Das Schlusswort nicht wiederholen, auch nicht als Teil eines längeren Wortes.\n" +
    "7. Das Naheliegende weglassen. Der dritte Einfall ist meist besser als der erste.";
  M.WEG = weg(null); M.wegText = weg;
  /* Klang-Hilfe: die Kästen aus bausatz.js, nach ihrer Stelle im Reim sortiert. plaene: [{teile, kaesten}] */
  M.hilfeText = function (plaene, je) {
    var da = {}, aus = []; (plaene || []).forEach(function (p) { var pos = 0; p.teile.forEach(function (len, i) {
      var k = pos + "-" + len + (i === p.teile.length - 1 ? "!" : ""); if (!da[k]) { da[k] = 1; aus.push({ pos: pos, len: len, t: (len === 1 ? "Silbe " + (pos + 1) : "Silben " + (pos + 1) + " bis " + (pos + len)) + ": " + p.kaesten[i].slice(0, je || 22).map(function (x) { return x.t || x; }).join(", ") }); } pos += len; }); });
    return aus.sort(function (a, b) { return a.pos - b.pos || b.len - a.len; }).map(function (x) { return x.t; }).join("\n");
  };
  function rahmen(o) { return (o.thema ? "THEMA (soll durchscheinen, wo es passt): " + o.thema + "\n" : "") + "STIL: " + (o.stil || G.STIL) + "\n" + G.REGELN + (root.Witz ? "\n" + (o.witzLang ? root.Witz.WISSEN : root.Witz.KURZ) : "") + (o.regeln && o.regeln.length ? "\nREGELN UND SEINE WÜNSCHE (weiter unten steht, was ihm wichtiger ist; „FEST“ gilt immer):\n" + liste(o.regeln.slice(-24)) : ""); }
  M.endenAuftrag = function (z, o) {
    o = o || {}; var mit = !!(o.plaene && o.plaene.length), zahl = o.zahl || (mit ? 20 : 30);
    return "Du bist der Reim-Partner eines deutschen Rappers. Finde Reime auf: „" + z.text + "“\n\n" +
      "ZIELKLANG: die letzten " + z.n + " Silben, Klang " + z.klang + " (groß = betont, kleines e = schwach)\n" + M.silbenText(z) + "\n" +
      (z.frei.length ? "Der Reim hat genau " + z.zahl + " Silben, wie das Ziel.\n" : "Am besten hat der Reim genau " + z.n + " Silben. Bis zu 2 Silben davor sind erlaubt.\n") + "\n" + weg(z) + "\n\n" +
      (o.plaene && o.plaene.length ? "KLANG-HILFE. Diese Wörter klingen an ihrer Stelle schon richtig. Bau damit. Du darfst auch eigene Wörter nehmen, wenn sie an der Stelle genauso klingen:\n" + M.hilfeText(o.plaene) + "\n\n" : "") + rahmen(o) + "\n\n" +
      (o.gut && o.gut.length ? "DAS GEFIEL IHM FRÜHER (Geschmack abschauen, nicht wiederholen):\n" + liste(o.gut.slice(0, 14)) + "\n\n" : "") +
      (o.schon && o.schon.length ? "SCHON DA, nicht nochmal: " + o.schon.slice(0, 65).join(" · ") + "\n\n" : "") +
      "WICHTIG: Jeder Reim ist etwas, das ein Mensch so sagen würde. Jeder Reim hat ein anderes letztes Wort und einen anderen Satzbau. Das Reimwort selbst kommt nicht vor.\n" +
      (mit ? "" : "Sprich jeden Einfall laut mit und vergleiche ihn Silbe für Silbe mit dem Zielklang. ") + "Antworte nur mit " + zahl + " Reimen, einer pro Zeile. Keine Nummern, keine Erklärung, keine Anführungszeichen.";
  };
  /* Bauen statt raten: Die Kästen (bausatz.js) liefern den Klang, die KI sorgt nur für den Sinn. plaene: [{teile, kaesten: [[{t}]]}] */
  M.bauAuftrag = function (z, plaene, o) {
    o = o || {}; var B = "ABCDEF", zahl = o.zahl || 16, je = o.jeKasten || 20, letzter = O.klang(z.silben[z.silben.length - 1]),
      bsp = letzter === "a" ? "Aus [Rosen, Dosen, oben] + [Bier, hier, Tier] wird „Dosen Bier“ und „Rosen hier“, aber nicht „oben Bier“." : "Aus [ohne, oben, Opas] + [Knall, Ball, Fall] wird „ohne Knall“ und „Opas Ball“, aber nicht „oben Fall“.";
    return "Du hilfst einem deutschen Rapper. Er sucht Reime auf: „" + z.text + "“ (Klang " + z.klang + ").\n" +
      "Der Klang ist schon gelöst: In den Kästen stehen Wörter, die an ihrer Stelle richtig klingen. Deine Aufgabe ist nur der SINN.\n\n" +
      plaene.slice(0, 4).map(function (p, i) { return "BAUPLAN " + B[i] + ": " + p.kaesten.map(function (k, j) { return "[" + B[i] + (j + 1) + "]"; }).join(" + ") + "\n" + p.kaesten.map(function (k, j) { return B[i] + (j + 1) + ": " + k.slice(0, je).map(function (x) { return x.t || x; }).join(", "); }).join("\n"); }).join("\n\n") +
      "\n\nSO GEHT ES:\n- Nimm aus jedem Kasten eines Bauplans genau ein Wort, in der Reihenfolge der Kästen. Nichts dazwischen, nichts weglassen, kein Wort verändern.\n" +
      "- Nimm nur Kombinationen, die zusammen etwas bedeuten: ein fester Ausdruck, ein kleiner Satz, ein Bild, das man sofort sieht. Beispiel mit anderen Kästen: " + bsp + "\n" +
      "- Kein Wortsalat. Lieber wenige gute als viele schlechte. Nimm alle Baupläne dran.\n\n" + rahmen(o) + "\n\n" +
      (o.gut && o.gut.length ? "DAS GEFIEL IHM FRÜHER (so ein Ton, nicht wiederholen): " + o.gut.slice(0, 8).join(" · ") + "\n\n" : "") +
      (o.schon && o.schon.length ? "SCHON DA, nicht nochmal: " + o.schon.slice(0, 65).join(" · ") + "\n\n" : "") +
      "Antworte nur mit bis zu " + zahl + " Wortgruppen, eine pro Zeile. Keine Nummern, keine Erklärung, keine Anführungszeichen.";
  };
  /* Nachbessern: die KI bekommt gesagt, was am Ohr durchgefallen ist und warum */
  M.nachAuftrag = function (z, o, durch, gut) {
    return M.endenAuftrag(z, { thema: o.thema, stil: o.stil, regeln: o.regeln, gut: o.gut, plaene: o.plaene, schon: (gut || []).concat((o.schon || []).filter(function (t) { return (gut || []).indexOf(t) < 0; })), zahl: o.zahl || 24 }) +
      (durch && durch.length ? "\n\nDAS OHR HAT DIESE EINFÄLLE ABGELEHNT. Lern daraus und mach es diesmal genauer:\n" + durch.slice(0, 12).map(function (d) { return "- " + d.t + " → " + d.grund; }).join("\n") : "") +
      (gut && gut.length ? "\n\nDIESE HABEN BESTANDEN (so ist es richtig, mehr von dieser Art, aber neue Bilder): " + gut.slice(0, 10).join(" · ") : "");
  };
  /* Der Sinn-Richter: Der Klang ist geprüft, jetzt sortiert die KI nach Sinn. Antwort: Nummern, beste zuerst. */
  M.richterAuftrag = function (z, liste) {
    return "Ein deutscher Rapper hat Wortgruppen gesammelt, die sich auf „" + z.text + "“ reimen. Der Klang stimmt schon. Du prüfst nur den SINN.\n\nLISTE:\n" + liste.map(function (t, i) { return (i + 1) + ". " + t; }).join("\n") +
      "\n\nBehalte nur Wortgruppen, die ein Mensch so sagen würde oder die sofort ein Bild machen: fester Ausdruck, kleiner Satz, Befehl, Beschreibung. Streiche Wortsalat und alles, was grammatisch nicht geht.\nAntworte nur mit den Nummern der guten, die beste zuerst, durch Komma getrennt. Sonst nichts. Beispiel: 7, 2, 15";
  };
  M.liesRichter = function (antwort, n) { var da = {}, aus = []; (String(antwort || "").match(/\d+/g) || []).forEach(function (x) { x = +x; if (x >= 1 && x <= n && !da[x]) { da[x] = 1; aus.push(x - 1); } }); return aus; };
  M.liesListe = function (antwort) { return G.zeilenAus(antwort).map(M.putz).filter(function (t) { return t && t.split(" ").length <= 9 && !/^(hier|gern|klar|okay|reime|vorschl)/i.test(t); }); };

  /* Der Vorspann: Die Reim-Enden stehen fest, geschrieben wird nur der Anfang der Zeile. o: {zeilen:[{vor, ende, fest, n}], thema, reimen, hinweise} */
  M.vorspannAuftrag = function (o) {
    var Z = o.zeilen, vorlage = Z.filter(function (x) { return x.fest && x.vor; })[0];
    return "Du schreibst mit einem deutschen Rapper eine Reimkette. Die Enden der Zeilen stehen fest und reimen sich schon. Du schreibst nur den Anfang jeder offenen Zeile (den Vorspann).\n\n" +
      (vorlage ? "SEINE VORLAGE: „" + vorlage.vor + " | " + vorlage.ende + "“. So soll es klingen.\n" : "") +
      "REGELN:\n- Jeder Vorspann hat genau so viele Silben, wie bei der Zeile steht. Zähl laut mit.\n- Vorspann und Ende ergeben zusammen einen Satz mit Sinn. Der Vorspann führt zum Ende hin, das Ende ist die Pointe.\n- Alle Zeilen bleiben in einer Szene. Zeile für Zeile geht die kleine Geschichte weiter.\n- Immer zwei Zeilen gehören zusammen: Die erste setzt ein Bild, die zweite erklärt es oder kippt es (oft mit „weil“, „denn“, „und dann“).\n- Wenn es sich ergibt, reimt auch ein Wort vorn in der Zeile auf ein Wort vorn in der Nachbarzeile. Sinn und Silbenzahl gehen vor.\n- Das Ende nicht verändern, nicht wiederholen. Kein Reimwort aus irgendeiner Zeile darf im Vorspann stehen.\n- Keine Füllwörter nur für die Silben. Keine Zeile ohne Bild oder Pointe.\n" +
      (o.reimen && vorlage ? "- Der Vorspann soll sich Silbe für Silbe auf den Vorspann der Vorlage reimen (Klang " + O.folge(O.silben(vorlage.vor)) + ").\n" : "") + "\n" + rahmen({ thema: o.thema, stil: o.stil, regeln: o.regeln, witzLang: true }) + "\n\nDIE ZEILEN:\n" +
      Z.map(function (x, i) { return (i + 1) + " " + (x.fest && x.vor ? "[steht fest] " + x.vor + " | " + x.ende : "[offen, Vorspann mit genau " + x.n + " Silben] … | " + x.ende); }).join("\n") +
      (o.hinweise && o.hinweise.length ? "\n\nBEIM LETZTEN MAL DURCHGEFALLEN:\n" + o.hinweise.map(function (h) { return "- Zeile " + h.nr + ": „" + h.t + "“ → " + h.grund; }).join("\n") : "") +
      "\n\nAntworte nur mit den offenen Zeilen, je eine pro Zeile, in dieser Form:\n2: der Vorspann ohne das Ende";
  };
  M.liesVorspann = function (antwort, zeilen) {
    var aus = {}; String(antwort || "").split(/\n/).forEach(function (l) {
      var m = /^\s*(?:Zeile\s*)?(\d+)\s*[:.)\-–]\s*(.+)$/.exec(l.replace(/[*_`#]/g, "")); if (!m) { return; } var i = +m[1] - 1, z = zeilen[i]; if (!z || (z.fest && z.vor)) { return; }
      var t = m[2].replace(/\[[^\]]*\]/g, "").replace(/…/g, "").split("|")[0].replace(/[\s„“"»«]+$/, "").replace(/^[\s„“"»«]+/, "").trim(), e = M.norm(z.ende), n = M.norm(t);
      if (e && n.slice(-e.length) === e) { t = t.slice(0, Math.max(0, t.length - z.ende.length)).replace(/[\s,;:\-–]+$/, ""); }
      if (t) { aus[i] = t; }
    }); return aus;
  };
  M.pruefVorspann = function (vor, z, o) {
    o = o || {}; var s = O.zahl(vor), r = { t: vor, silben: s, gut: true, grund: "" }, ende = M.norm(z.ende).split(" "), w = M.norm(vor).split(" ");
    if (!s) { r.gut = false; r.grund = "leer"; return r; }
    if (ende.some(function (e) { return e.length > 3 && w.indexOf(e) >= 0; })) { r.gut = false; r.grund = "wiederholt ein Wort aus dem Ende"; return r; }
    if ((o.enden || []).some(function (e) { return M.norm(e).split(" ").some(function (x) { return x.length > 4 && w.indexOf(x) >= 0; }); })) { r.gut = false; r.grund = "wiederholt ein Reimwort aus einer anderen Zeile"; return r; }
    if (Math.abs(s - z.n) > (o.spiel || 0)) { r.gut = false; r.grund = s + " Silben statt " + z.n; return r; }
    if (o.reimen && o.vorlage) { var u = O.urteil(o.vorlage, vor, Math.min(O.zahl(o.vorlage), s, 7)); if (!u.stufe) { r.gut = false; r.grund = "reimt nicht auf den Vorspann der Vorlage: " + u.grund; } }
    return r;
  };
  /* Für eine ganze Strophe: erst ein Reimwort zum Thema finden */
  M.ankerAuftrag = function (o) {
    return "Ein deutscher Rapper braucht Reimwörter für eine Strophe.\n" + (o.thema ? "THEMA: " + o.thema + "\n" : "") + (o.vorher && o.vorher.length ? "DIE STROPHE BISHER:\n" + o.vorher.join("\n") + "\n" : "") +
      "Schlag 8 Zeilen-Enden vor, auf die man gut und lang reimen kann: zusammengesetzte Hauptwörter oder kurze Ausdrücke mit 3 bis 5 Silben und klaren, vollen Vokalen (wie Gartenzaun, Nudelsalat, Dosenbier). Sie sollen zum Thema passen und ein Bild machen." +
      (o.schon && o.schon.length ? " Nicht nehmen: " + o.schon.join(", ") + "." : "") + "\n" + rahmen({ stil: o.stil, regeln: o.regeln }) + "\nAntworte nur mit den 8 Enden, eines pro Zeile, ohne Nummern.";
  };

  /* ---------- Lernen: Was er antippt, zählt als gutes Beispiel. Was er wegwirft, kommt nicht wieder. ---------- */
  function paarGleich(x, a, r) { var xa = M.norm(x.a), xr = M.norm(x.r); return (xa === a && xr === r) || (xa === r && xr === a); }
  function passtZu(k, t) { t = M.norm(t); return !!t && (t === k || k.slice(-(t.length + 1)) === " " + t); }
  M.lerne = function (D, ziel, reim, gut, eigen) {
    D.gelernt = D.gelernt || []; var a = M.norm(ziel), r = M.norm(reim); if (!a || !r) { return; }
    D.gelernt = D.gelernt.filter(function (x) { return !paarGleich(x, a, r); }); var neu = { a: ziel, r: reim, gut: gut !== false, z: Date.now() }; if (eigen) { neu.e = 1; } D.gelernt.unshift(neu); if (D.gelernt.length > 800) { D.gelernt.length = 800; }
  };
  /* Vergessen: das Paar, egal in welcher Richtung es gelernt wurde. art: "gut" nur Gelerntes, "weg" nur Aussortiertes, sonst beides.
     Gibt zurück, was entfernt wurde und wo es stand. Damit geht „Rückgängig“. */
  M.vergiss = function (D, ziel, reim, art) {
    var a = M.norm(ziel), r = M.norm(reim), raus = [];
    D.gelernt = (D.gelernt || []).filter(function (x, i) { var weg = paarGleich(x, a, r) && (!art || (art === "gut") === !!x.gut); if (weg) { raus.push({ i: i, x: x }); } return !weg; }); return raus;
  };
  /* Viele auf einmal. art: "tipps" (angetippt gelernt), "eigene" (selbst beigebracht), "weg" (aussortiert), "alles" */
  M.vergissAlle = function (D, art) {
    var raus = [];
    D.gelernt = (D.gelernt || []).filter(function (x, i) { var weg = art === "alles" || (art === "weg" && !x.gut) || (art === "tipps" && !!x.gut && !x.e) || (art === "eigene" && !!x.gut && !!x.e); if (weg) { raus.push({ i: i, x: x }); } return !weg; }); return raus;
  };
  /* Rückgängig: Entferntes kommt an seinen alten Platz zurück (nichts doppelt) */
  M.zurueck = function (D, raus) {
    D.gelernt = D.gelernt || [];
    (raus || []).slice().sort(function (p, q) { return p.i - q.i; }).forEach(function (e) { var a = M.norm(e.x.a), r = M.norm(e.x.r); if (D.gelernt.some(function (x) { return paarGleich(x, a, r); })) { return; } D.gelernt.splice(Math.min(e.i, D.gelernt.length), 0, e.x); });
  };
  M.beispiele = function (D, n, mitEigenen) { var da = {}, aus = []; var lieb = {}; (D.favoriten || []).forEach(function (f) { lieb[M.norm(f.t)] = 1; });
    /* Favoriten zuerst: Sie zeigen seinen Geschmack am besten */
    (D.gelernt || []).slice().sort(function (p, q) { return (lieb[M.norm(q.r)] || 0) - (lieb[M.norm(p.r)] || 0); }).forEach(function (x) { if (!x.gut || x.v || (x.e && !mitEigenen) || aus.length >= (n || 12)) { return; } var k = M.norm(x.a); da[k] = (da[k] || 0) + 1; if (da[k] <= 2) { aus.push(x.a + " / " + x.r); } }); return aus; };
  /* Alles Gelernte als Kandidaten: Jeder Reim und jedes Reimwort kann auch auf das neue Ziel passen */
  M.eigene = function (D) { var da = {}, aus = []; (D.gelernt || []).forEach(function (x) { if (!x.gut) { return; } [x.a, x.r].forEach(function (t) { var k = M.norm(t); if (!da[k]) { da[k] = 1; aus.push(t); } }); }); return aus; };
  /* Reime, die er genau für dieses Reimwort beigebracht hat (das Paar gilt in beide Richtungen, auch am Ende einer Zeile) */
  M.sicher = function (D, ziel) {
    var k = M.norm(ziel), aus = {};
    (D.gelernt || []).forEach(function (x) { if (!x.gut) { return; } if (passtZu(k, x.a)) { aus[M.norm(x.r)] = 1; } else if (passtZu(k, x.r)) { aus[M.norm(x.a)] = 1; } }); return aus;
  };
  /* Aussortiert für dieses Reimwort. Gilt wie das Lernen in beide Richtungen und auch am Ende einer Zeile. */
  M.weg = function (D, ziel) {
    var k = M.norm(ziel), aus = {};
    (D.gelernt || []).forEach(function (x) { if (x.gut) { return; } if (passtZu(k, x.a)) { aus[M.norm(x.r)] = 1; } else if (passtZu(k, x.r)) { aus[M.norm(x.a)] = 1; } }); return aus;
  };
  /* Eigene Reime einlesen. Eine Zeile je Gruppe: „Wort / Reim / Reim“ oder „Wort - Reim, Reim“ */
  M.einlesen = function (text) {
    var aus = []; String(text || "").split(/\n/).forEach(function (l) {
      l = l.replace(/^\s*\d+[.)]\s*/, "").trim(); if (!l || /^[#/]{2}/.test(l)) { return; }
      var t = l.indexOf("/") >= 0 ? l.split("/") : / [-–—:] /.test(l) ? [l.split(/ [-–—:] /)[0]].concat(l.split(/ [-–—:] /).slice(1).join(" - ").split(",")) : l.split(",");
      t = t.map(M.putz).filter(Boolean); if (t.length < 2) { return; } for (var i = 1; i < t.length; i++) { if (M.norm(t[i]) !== M.norm(t[0])) { aus.push([t[0], t[i]]); } }
    }); return aus;
  };

  /* ---------- Zwei Zeilen vergleichen: Wie weit reimt es von hinten? ---------- */
  M.vergleich = function (a, b) {
    var sa = O.silben(a), sb = O.silben(b), m = Math.min(sa.length, sb.length, 7), best = null, locker = null, erst = null, n, u;
    for (n = m; n >= 1; n--) { u = O.urteil(a, b, n); if (!erst) { erst = u; } if (u.stufe === 1 || u.stufe === 2) { best = u; break; } if (u.stufe === 3 && !locker) { locker = u; } }
    u = best || locker || erst || { stufe: 0, n: 0, note: 0, grund: "leer" };
    return { stufe: u.stufe, n: u.stufe ? u.n : 0, note: u.note, grund: u.stufe ? "" : (O.urteil(a, b, Math.min(2, m || 1)).grund || u.grund || ""), a: { silben: sa.length, klang: O.folge(sa) }, b: { silben: sb.length, klang: O.folge(sb) } };
  };


  /* ---------- Einfall: Er redet frei („Hey, mir ist was eingefallen: A, B und C. Speicher das in meine Favoriten.“).
     Das Ohr sucht in dem Satz die Stücke, die sich aufeinander reimen. Was Befehl oder Gerede ist, fällt dabei von selbst raus, weil es sich auf nichts reimt.
     Zurück: null oder { stuecke: [Text], n: Silben des Reims, will: speichern gewünscht, mehr: Vorschläge gewünscht, einzeln: nur ein Stück } */
  var EF_WORT = "speicher\\w*|abspeicher\\w*|favorit\\w*|merk\\w*|einfall\\w*|eingefallen|idee\\w*|reimkette\\w*|reinpass\\w*|guck\\w*|schau\\w*|irgendwo|existier\\w*|vorschl[äa]g\\w*|schlag\\w*|bitte|kannst|könntest|sollst|f[äa]llt|hallo|hey|moin|servus|digga|alter|gerade|grade|gehabt|folgendes?", EF_RE = new RegExp("(?:^|[^a-zäöüß])(?:" + EF_WORT + ")(?![a-zäöüß])", "i"), EF_TEIL = new RegExp("(?:^|\\s)(?:" + EF_WORT + ")(?=$|[\\s,.;:!?])", "gi");
  function efReimt(a, b) { if (M.norm(a) === M.norm(b)) { return 0; } var v = M.vergleich(a, b), na = O.zahl(a), nb = O.zahl(b); return v.stufe >= 1 && v.stufe <= 2 && v.n >= Math.min(na, nb, 2) && (v.n >= 2 || (na === 1 && nb === 1)) ? v.n : 0; }
  /* Ein Stück ohne Trennzeichen (diktiert): von hinten in Teile schneiden, die sich alle auf das letzte reimen */
  function efSchneide(worte) {
    var best = null, L, K;
    for (L = 1; L <= Math.min(4, worte.length - 1); L++) {
      var ref = worte.slice(-L).join(" "), teile = [ref], ende = worte.length - L, summe = 0;
      for (;;) { var gut = null; for (K = 1; K <= Math.min(4, ende); K++) { var c = worte.slice(ende - K, ende).join(" "), n = efReimt(ref, c); if (n >= 2 && n >= Math.min(O.zahl(ref), 3) && (!gut || n > gut.n)) { gut = { k: K, n: n, c: c }; } } if (!gut) { break; } teile.unshift(gut.c); summe += gut.n; ende -= gut.k; }
      if (teile.length >= 2 && (!best || teile.length > best.teile.length || (teile.length === best.teile.length && summe > best.summe))) { best = { teile: teile, summe: summe }; }
    }
    return best ? best.teile : null;
  }
  var EF_STOP = {}; "ich du er sie es wir ihr mich mir dich dir ihn ihm uns euch mein meine meinen meiner meinem dein deine deinen der die das den dem des ein eine einen einem einer nen ne und oder aber dann denn dass ob wenn als wie so auch noch schon mal nur ja nein nicht kein keine in im an am auf aus bei mit von vom zu zum zur für über unter vor nach um durch ohne bis ist bin bist sind war hat habe hab hast haben hatte wird werde kann kannst soll will was wer wo wie warum neu neue neuen neuer neues gerade grade jetzt hier da mehr welche welchen etwas irgendwas dazu rein".split(" ").forEach(function (w) { EF_STOP[w] = 1; });
  function efInhalt(t) { return M.norm(t).split(" ").some(function (w) { return w && !EF_STOP[w]; }); }
  /* Die größte Gruppe von Stücken, die sich alle auf eines reimen. { liste, n: kürzester Reim in Silben } */
  function efGruppe(st) {
    var best = null; st.forEach(function (a, i) { var g = [i], n = 9; st.forEach(function (b, j) { if (i === j) { return; } var v = efReimt(a, b); if (v) { g.push(j); n = Math.min(n, v); } }); if (g.length >= 2 && (!best || n > best.n || (n === best.n && g.length > best.g.length))) { best = { g: g, n: n }; } });
    return best ? { liste: best.g.sort(function (x, y) { return x - y; }).map(function (i) { return st[i]; }), n: best.n } : null;
  }
  M.reimtN = efReimt;
  /* Wie viele Tasten liegen zwei Wörter auseinander? (ein Buchstabe falsch, zu viel, zu wenig, zwei vertauscht) */
  M.abstand = function (a, b) {
    var la = a.length, lb = b.length, i, j, p2 = null, p1 = [], c, k; for (j = 0; j <= lb; j++) { p1[j] = j; }
    for (i = 1; i <= la; i++) { c = [i]; for (j = 1; j <= lb; j++) { k = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; c[j] = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + k); if (p2 && i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) { c[j] = Math.min(c[j], p2[j - 2] + 1); } } p2 = p1; p1 = c; }
    return p1[lb];
  };
  /* Vertippte Befehlswörter glätten („speicehr“, „Favoritne“, „Synonmye“), damit der Satz trotzdem verstanden wird. Nur Wörter, die fast ein Befehlswort sind. */
  var GLATT = ["speicher", "speichern", "favoriten", "einfall", "synonyme", "synonym", "update", "updates", "strophe", "reimkette", "vorschläge", "eingefallen"];
  M.glatt = function (text) {
    return String(text || "").replace(/[A-Za-zÄÖÜäöüß]{6,}/g, function (w) { var k = w.toLowerCase(), i; if (GLATT.indexOf(k) >= 0) { return w; } for (i = 0; i < GLATT.length; i++) { if (Math.abs(GLATT[i].length - k.length) <= 1 && k.charAt(0) === GLATT[i].charAt(0) && M.abstand(k, GLATT[i]) === 1) { return GLATT[i].charAt(0).toUpperCase() === GLATT[i].charAt(0) ? GLATT[i] : (w.charAt(0) === w.charAt(0).toUpperCase() ? GLATT[i].charAt(0).toUpperCase() + GLATT[i].slice(1) : GLATT[i]); } } return w; });
  };
  /* ---------- Flow-Raster: Eine Zeile ist ein Takt mit vier Schlägen. Die Silben kommen der Reihe nach auf Achtel (8 Plätze) oder, wenn es mehr sind, auf Sechzehntel (16 Plätze).
     Mehr als 16 Silben passen nicht in einen Takt. Zurück je Zeile: { t, silben: [Text], plaetze: 8 oder 16, voll: zu viele, zahl } */
  M.raster = function (text) {
    return String(text || "").split(/\n/).map(function (l) { return l.replace(/\[[^\]]*\]/g, "").trim(); }).filter(function (l) { return l && /[a-zäöü]/i.test(l); }).slice(0, 8).map(function (l) {
      var sil = []; l.split(/\s+/).forEach(function (w) { var tr = M.trenne(w); if (!tr || !tr.length) { if (O.zahl(w)) { sil.push(w); } return; } Array.prototype.forEach.call(tr, function (x, i) { sil.push(x + (i < tr.length - 1 ? "-" : "")); }); });
      var n = sil.length; return { t: l, silben: sil, zahl: n, plaetze: n > 8 ? 16 : 8, voll: n > 16 };
    });
  };
  /* Welche Schlagzeug-Teile kommen auf welches Sechzehntel (0 bis 15)? Kick auf 1 und 3, Snare auf 2 und 4, Hi-Hat auf jedes Achtel. */
  M.schlag = function (i) { return { kick: i === 0 || i === 8 ? 1 : i === 10 ? 0.6 : 0, snare: i === 4 || i === 12 ? 1 : 0, hat: i % 2 === 0 ? (i % 4 === 0 ? 0.5 : 0.3) : 0 }; };
  M.einfall = function (text) {
    var t = String(text || "").replace(/[„“"»«]/g, " ").replace(/[ \t]+/g, " ").trim(); if (!t) { return null; }
    var will = /(?:^|[^a-zäöüß])(?:favorit\w*|speicher\w*|abspeicher\w*|merk dir|merken|heb\w* (?:das|die|den) auf)(?![a-zäöüß])/i.test(t), idee = /(?:^|[^a-zäöüß])(?:einfall|eingefallen|idee|reimkette|neuer reim|neuen reim|neue reime)(?![a-zäöüß])/i.test(t),
      mehr = /(?:^|[^a-zäöüß])(?:f[äa]llt dir|noch welche|noch was|noch mehr|vorschl[äa]g\w*|schlag\w* .{0,20}vor|weitere|erg[äa]nz\w*|reinpass\w*|rein passt|passt .{0,30}(?:rein|dazu)|reimkette)(?![a-zäöüß])/i.test(t);
    if (!will && !idee) { return null; }
    function stuecke(mitUnd) {
      var aus = [], da = {}; t.split(/[.!?\n:]+/).forEach(function (satz, nr) {
        satz.split(mitUnd ? /\s*(?:[\/,;|–—]|\s-\s|\sreimt sich (?:auf|mit)\s|\sund\s|\soder\s|\ssowie\s)\s*/i : /\s*(?:[\/,;|–—]|\s-\s|\sreimt sich (?:auf|mit)\s)\s*/i).forEach(function (p) {
          /* Befehlswörter schneiden das Stück: Davor und danach kann Reim stehen */
          var teile = p.replace(EF_TEIL, " \u0001 ").split("\u0001"); teile.forEach(function (q) { q = M.putz(q); var k = M.norm(q); if (!k || da[k] || !O.zahl(q) || q.split(" ").length > 12) { return; } da[k] = 1; aus.push({ t: q, s: nr, rein: teile.length === 1 }); });
        });
      }); return aus;
    }
    var kand = [], i, alle = stuecke(true);
    [true, false].forEach(function (mitUnd) {
      var st = (mitUnd ? alle : stuecke(false)).map(function (x) { return x.t; }).filter(efInhalt), g = efGruppe(st); if (g) { kand.push(g); }
      st.forEach(function (x) { var w = x.split(" "), c = w.length >= 2 && w.length <= 14 ? efSchneide(w) : null; if (c) { c = c.filter(efInhalt); var gg = c.length >= 2 ? efGruppe(c) : null; if (gg && gg.liste.length === c.length) {
        /* Ohne Trennzeichen bleiben oft Bindewörter vorn hängen („und harter Clown“). Weg damit, wenn es sich danach noch reimt. */
        var l = gg.liste.map(function (x, i) { var w2 = x.split(" "); while (w2.length > 1 && /^(?:und|oder|zu|sowie|dann|also)$/i.test(w2[0]) && gg.liste.every(function (y, j) { return i === j || efReimt(w2.slice(1).join(" "), y) >= 2; })) { w2.shift(); } return w2.join(" "); }), g2 = efGruppe(l);
        kand.push(g2 && g2.liste.length === l.length ? g2 : gg); } } });
    });
    kand.sort(function (a, b) { return b.n - a.n || b.liste.length - a.liste.length; });
    /* Kurze Stücke ohne Befehlswort: Das können Reime sein, die nur nicht (oder noch nicht) passen */
    function kurz(x) { return x.rein && efInhalt(x.t) && x.t.split(" ").length <= 5 && O.zahl(x.t) >= 2; }
    if (kand.length) {
      /* Lange Stücke mit Gerede davor auf den Reim kürzen: nur so viele Wörter, wie der Reim braucht */
      var n = kand[0].n, roh = kand[0].liste, liste = roh.map(function (x) { return x.split(" ").length > 4 ? M.teile(x, Math.max(n, 2)).ende : x; });
      /* Was im selben Satz stand, aber nicht mitreimt: vielleicht vertippt oder falsch diktiert. Darüber wird nachgefragt, nicht geraten. */
      var saetze = {}, rest = []; alle.forEach(function (x) { if (roh.indexOf(x.t) >= 0) { saetze[x.s] = 1; } });
      alle.forEach(function (x) { if (saetze[x.s] && roh.indexOf(x.t) < 0 && kurz(x) && !liste.some(function (y) { return M.norm(y) === M.norm(x.t) || efReimt(y, x.t); })) { rest.push(x.t); } });
      return { stuecke: liste, n: n, will: will, mehr: mehr, einzeln: false, rest: rest.slice(0, 3) };
    }
    /* Kein Reim gefunden, aber er nennt mehrere kurze Stücke: unsicher. Dann fragt die App nach. */
    var jeSatz = {}; alle.forEach(function (x) { if (kurz(x)) { (jeSatz[x.s] = jeSatz[x.s] || []).push(x.t); } });
    var bester = Object.keys(jeSatz).map(function (k) { return jeSatz[k]; }).sort(function (a, b) { return b.length - a.length; })[0];
    if (bester && bester.length >= 2) { return { stuecke: bester.slice(0, 6), n: 0, will: will, mehr: mehr, einzeln: false, unsicher: true, rest: [] }; }
    /* Nur ein Stück: „Speicher Kabelsalat in meine Favoriten“ */
    var m = /(?:speicher\w*|abspeicher\w*|merk dir|pack\w*|tu\w*|leg\w*|nimm)\s+(?:mir\s+|mal\s+|bitte\s+)*(.+?)\s+(?:in|zu|bei|unter|als)\s+(?:mein\w*\s+|die\s+|den\s+|einen\s+)?favorit\w*/i.exec(t) || /favorit\w*\s*:\s*(.+)$/i.exec(t);
    if (m && O.zahl(m[1]) && m[1].split(" ").length <= 8 && !EF_RE.test(m[1])) { return { stuecke: [M.putz(m[1])], n: 0, will: true, mehr: mehr, einzeln: true }; }
    return null;
  };

  /* Redet er mit mir (Gruß, Bitte, Meinung gefragt) oder ist das eine Zeile zum Reimen? Im Zweifel: Zeile. */
  M.gerede = function (t) { t = String(t || "").trim(); var w = t.split(/\s+/).length; return /^(?:hey|hi|hallo|moin|servus)[\s!.,]*$/i.test(t) || w >= 3 && (/^(?:hey|hi|hallo|moin|servus|yo|ey|na|guten (?:morgen|tag|abend))(?:[\s,!.]|$)/i.test(t) && w >= 4 || /(?:^|[^a-zäöüß])(?:kannst du|könntest du|kannste|sag mal|sag mir|was hältst du|was haltest du|wie findest du|was denkst du|was meinst du|erklär\w* mir|hilf mir|was ist dein\w*|wer bist du|wie geht'?s|was geht|lass uns|erzähl\w*|warum ist|wieso ist|ist das witzig|findest du das)(?![a-zäöüß])/i.test(t)); };

  /* ---------- Das Eingabefeld versteht ganze Sätze ---------- */
  /* Bereiche der App, wie man sie im Gespräch nennt: [Muster, Seite, Name, Reiter] */
  M.BEREICHE = [[/song basteln|basteln/, "song", "Song basteln"], [/reimkette|favorit|ketten/, "favoriten", "Reimketten", "ketten"], [/\bsongs?\b|meine texte/, "favoriten", "Songs", "songs"], [/flow|takt|beat/, "takt", "Flow-Trainer"], [/fachw|rap-?wissen|lexikon/, "wissen", "Rap-Wissen"], [/stil nachbau|nachbau|zerleg/, "nachbau", "Stil nachbauen"], [/text pr(?:ü|ue)f|pr(?:ü|ue)fen/, "pruefen", "Text prüfen"], [/reim-?check/, "check", "Reim-Check"], [/vorbild|lernkarten|karten/, "vorbild", "Von Vorbildern lernen"], [/mein kopf|rap-?ich|tagebuch|w(?:ü|ue)nsche/, "ich", "Mein Rap-Ich"], [/update|r(?:ü|ue)ckmeldung/, "update", "Update"], [/werkstatt|selbst verbessern/, "werkstatt", "Selbst verbessern"], [/gelernt|meine reime/, "gelernt", "Meine Reime"], [/sichern|backup/, "sichern", "Daten sichern"], [/feedback|kommentare/, "feedback", "Mein Feedback"], [/strophe schreiben/, "schreiben", "Strophe schreiben"], [/reime finden|reimsuche/, "reime", "Reime finden"], [/einstellung|\bki\b/, "ki", "KI"], [/alle tools|alles|funktionen|was du kannst|tools/, "tools", "Alle Tools"]];
  M.bereich = function (text) { var k = String(text || "").toLowerCase(), i; for (i = 0; i < M.BEREICHE.length; i++) { if (M.BEREICHE[i][0].test(k)) { return { z: M.BEREICHE[i][1], name: M.BEREICHE[i][2], r: M.BEREICHE[i][3] || "" }; } } return null; };
  /* Was will er im Gespräch? Reine Logik, ohne KI. { a: link | liste | text | zeilen | heften | abheften | seite | das | schreib | ankuendigung | befehl | reime | reden | unklar } */
  /* „Recherchier mal nach den besten Texten von X“, „google X“, „Lyrics von X“: Das ist ein Suchauftrag fürs Netz, kein Reimwunsch und kein Geplauder.
     Starke Wörter (recherchier, google, deep search) zählen immer. Schwache (such, find, zeig, hol, gib) nur, wenn es um Songs oder Texte von jemand anderem geht. */
  M.recherche = function (text) {
    var t = String(text || "").trim().replace(/[.!?]+$/, ""), k = t.toLowerCase(), m, q, lied = /\b(?:songtexte?n?|texte?n?|songs?|lieder?n?|lied|lyrics|tracks?|lines|parts?)\b/i;
    var stark = /^(?:ey |hey |jo |bitte |kannst du |k(?:ö|oe)nntest du )?(?:mach\w*(?: mir| mal| bitte)* (?:eine? )?)?(?:deep[ -]?search|deep[ -]?research|tiefensuche|recherche|recherchier\w*|google\w*)\b/i,
      schwach = /^(?:ey |hey |jo |bitte |kannst du |k(?:ö|oe)nntest du )?(?:such\w*|find\w*|durchsuch\w*|hol\w*|zeig\w*|gib\w*)\b/i, kopf = stark.exec(t), st = !!kopf;
    if (!kopf && (m = /^(?:lyrics|songtexte?)\s+(?:von\s+|zu\s+)?(.{2,120})$/i.exec(t) || /^(.{2,120}?)[\s-]+(?:lyrics|songtexte?)$/i.exec(t)) && !/^(?:schreib|mach|bau|pr(?:ü|ue)f|speicher|mein)/i.test(m[1].trim())) { return { a: "recherche", q: m[1].trim(), lieder: true, beste: false }; }
    if (!kopf) { kopf = schwach.exec(t); if (!kopf || !lied.test(k) || /\breim|\bmein(?:e|en|er|em)?\b|\bunser|\bfavorit|\bkette/.test(k)) { return null; } }
    var rest = t.slice(kopf[0].length).replace(/^(?:\s+(?:mir|mal|bitte|dir|uns|kurz|schnell|im netz|im internet|im web|bei google|online|alles|was))*\s*(?:(?:nach|zu|zum|zur|über|ueber)\s+)?/i, "").trim();
    var beste = /\b(?:best\w*|st(?:ä|ae)rkst\w*|krassest\w*|geilst\w*|bekanntest\w*|top)\b/i.test(rest);
    rest = rest.replace(/^(?:(?:den|die|das|der|dem|ein paar|paar|alle|allen)\s+)?(?:(?:\d+\s+)?(?:best\w*|st(?:ä|ae)rkst\w*|krassest\w*|geilst\w*|bekanntest\w*|top(?:\s+\d+)?)\s+)?/i, "").trim();
    if ((m = /\b(?:songtexte?n?|texte?n?|songs?|lieder?n?|lied|lyrics|tracks?|lines|parts?)\s+(?:von|vom|zu|zum)\s+(.+)$/i.exec(rest))) { q = m[1]; }
    else if ((m = /^(.+?)[\s-]+(?:songtexte?n?|texte?n?|songs?|lieder?n?|lyrics|tracks?|lines|parts?)$/i.exec(rest))) { q = m[1]; }
    else if ((m = /^(?:songtexte?n?|texte?n?|lyrics)\s+(.+)$/i.exec(rest))) { q = m[1]; }
    else if (st) { q = rest; return q.length >= 2 ? { a: "recherche", q: q.slice(0, 120), lieder: false, beste: beste } : null; }
    else { return null; }
    q = q.replace(/^(?:von|vom)\s+/i, "").replace(/\s+(?:raus|heraus|bitte|mal)$/i, "").trim();
    return q.length >= 2 ? { a: "recherche", q: q.slice(0, 120), lieder: true, beste: beste } : null;
  };
  M.absicht = function (text) {
    var t = String(text || "").replace(/\r/g, "").trim(), k = t.toLowerCase(), zl = t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean), m, b, w = k.split(/\s+/).length, be = M.bereich(k);
    function kurzS(l) { return l.every(function (x) { return x.split(/\s+/).length <= 5 && !/[?]$/.test(x); }); }
    if (/^https?:\/\/\S+$/i.test(t)) { return { a: "link", url: t }; }
    if (/^VX[123]\|/.test(t)) { return { a: "seele", code: zl[0], rest: zl.slice(1) }; }
    if (/(?:^|\n)[\s*`>-]*GOLD\s*\|\s*[A-Z]+\d+\s*\|/.test(t)) { return { a: "goldhoer", text: t }; }
    if (zl.length > 40 && /Tiefenprofile und kuratierte/.test(t)) { return { a: "goldbericht", text: t }; }
    if (zl.length === 1 && /^(?:geh\w* |mach\w* |zeig\w* (?:mir )?|was hast du )?(?:mal |die |den |deine |zum |zur )?(?:(?:er)?forsch\w*|recherche\w*|deep research)(?: gehen| starten| öffnen| zeigen| abholen| holen)?\W*$/i.test(t)) { return { a: "forschen" }; }
    if (zl.length === 1 && /^(?:zeig\w* (?:mir )?|mach\w* )?(?:die |das )?gold(?:[- ]?zeilen)?(?: sichten| sichtung| weiter| zeigen)?\W*$/i.test(t)) { return { a: "gold" }; }
    var st = t.split(/\s*\/\s*|\n+/).map(function (x) { return x.replace(/^[\s\-•*\d.)]+/, "").replace(/[,;.]+$/, "").trim(); }).filter(Boolean);
    if (st.length >= 2 && st.length <= 12 && kurzS(st)) { return { a: "liste", stuecke: st }; }
    var ko = t.split(/\s*,\s*|\s+und\s+/).map(function (x) { return x.replace(/[.!]+$/, "").trim(); }).filter(Boolean);
    if (zl.length === 1 && ko.length >= 2 && ko.length <= 12 && kurzS(ko) && t.indexOf(":") < 0 && ko.slice(1).some(function (x) { return M.vergleich(ko[0], x).stufe >= 1; })) { return { a: "liste", stuecke: ko }; }
    if (zl.length >= 6) { return { a: "text", text: t }; }
    if (zl.length === 1 && w <= 14) {
      if (/^(?:ey |hey |jo |komm[, ]+|bitte |lass uns |wir feiern |ich will )?(?:(?:eine |ne )?hochzeit(?: feiern)?|heirat\w*)(?: mit (?:der |dem )?(?:claude\w*(?:[ -]seele)?|ki))?(?: feiern)?\W*$/i.test(t)) { return { a: "hochzeit" }; }
      if (/^(?:zeig\w* (?:mir )?)?(?:dein\w* |mein\w* |die |den )?(?:seele|vx2|seelen[- ]?code|erbgut|dna)(?:[- ]code)?(?: zeigen| kopieren)?\W*$/i.test(t)) { return { a: "seelezeig" }; }
      if (/^(?:hol\w* |lad\w* |such\w* )?(?:mal |mir |die |neue |bitte )*cloud(?:[- ]?duelle)?(?: abrufen| holen| laden)?\W*$/i.test(t) || /^(?:cloud[- ]?duelle abrufen|duelle aus der cloud(?: holen)?)\W*$/i.test(t)) { return { a: "cloud" }; }
      if (/^(?:ey |hey |jo |komm[, ]+|bitte )?(?:brabbel\w*|zeig\w*(?: mir| mal)*,? was du (?:selbst|selber|allein\w*) kannst|schreib\w* (?:mal )?(?:was )?(?:selbst|selber|ohne ki|ganz allein\w*)|duell ohne ki|rapp\w* (?:mal )?(?:selbst|selber|ohne ki))\W*$/i.test(t)) { return { a: "selbst" }; }
      if (/^(?:ey |hey |jo |komm[, ]+|bitte |ab |los[, ]+)?(?:geh\w* (?:mal )?(?:zur|in die) schule|(?:ab )?(?:zur|in die) schule(?: mit dir)?|lern\w* (?:mal )?(?:lesen|buchstaben|schreiben)|werd\w* (?:mal )?(?:ä|ae)lter|schul(?:e|tag)|lerntag|mach\w* (?:mal )?(?:einen |nen )?lerntag)\W*$/i.test(t)) { return { a: "schule" }; }
      if ((m = /^(?:du hei(?:ß|ss)t(?: jetzt| ab jetzt)?|ich nenn(?:e)? dich(?: jetzt| ab jetzt)?|dein name ist(?: jetzt)?|ich taufe dich(?: auf)?)\s+(?:auf\s+)?([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9 .\-]{1,19})\W*$/i.exec(t))) { return { a: "taufe", name: m[1].trim() }; }
      if (/pers(?:ö|oe)nlichkeit|wie bist du (?:so )?drauf|wie tickst du|was hast du (?:schon |bisher |von mir )*gelernt|was magst du|wer bist du geworden|dein(?:en)? geschmack/.test(k)) { return { a: "wesen" }; }
      if ((m = /^(?:ey |hey |jo |komm[, ]+|bitte |lass uns |ich will |ich m(?:ö|oe)chte )?(?:dich )?(?:(?:ein |noch ein |n(?:ä|ae)chstes )?duell|erzieh\w*(?: mich| dich)?|trainier\w*(?: mich| dich)?|training|lern\w* von mir|bring\w* dir was bei)(?: mal| jetzt| bitte| weiter)*(?:\s+(?:zu|zum thema|über|ueber|mit)\s+(.{2,80}))?\W*$/i.exec(t))) { return { a: "duell", thema: (m[1] || "").replace(/[.!?]+$/, "").trim() }; }
    }
    if (zl.length === 1 && w <= 24) { var re = M.recherche(t); if (re) { return re; } }
    if (zl.length === 1 && /^(?:ey |hey |jo |komm[, ]+|bitte )?(?:(?:ü|ue)b\w*(?: mal| bitte| jetzt| ein bisschen| was)*(?: allein\w*| selbst| selber| f(?:ü|ue)r dich)?|mach\w* (?:mal )?deine hausaufgaben|geh (?:mal )?(?:ü|ue)ben|lern\w* (?:mal )?(?:allein\w*|selbst|selber|f(?:ü|ue)r dich))\W*$/i.test(t)) { return { a: "ueben" }; }
    var frage = /\?\s*$/.test(t) && /^(was|wie|warum|wieso|findest|ist|sind|taugt|geht|kann|soll|meinst|glaubst)\b/.test(k);   /* eine echte Frage ist kein Auftrag */
    if (zl.length === 1 && w <= 12) {
      if (be && /(hefte|pinn|leg|pack|setz|zeig|will|h(?:ä|ae)tte|mach|tu).{0,50}(auf (?:den|die|der|meinen|meine) start|ins? men(?:ü|ue)|im men(?:ü|ue)|anheften|\ban\W*$|startseite|oben hin|immer sehen)/.test(k)) { return { a: "heften", z: be.z, name: be.name, r: be.r }; }
      if (be && /(nimm|mach|entfern|l(?:ö|oe)sch|schmei(?:ß|ss)|tu).{0,50}(weg|\bab\b|raus|vom start|aus dem men)/.test(k)) { return { a: "abheften", z: be.z, name: be.name, r: be.r }; }
      if (be && /^(zeig|(?:ö|oe)ffne|mach|geh|bring|wo|ich will|lass|gib)\b/.test(k) && w <= 9 && !/ auf \S+$/.test(k.replace(/mach .* auf\W*$/, "")) && !/(über|ueber|zum thema) /.test(k)) { return { a: "seite", z: be.z, name: be.name, r: be.r }; }
      if (t.indexOf(":") < 0 && (/^(ja[, ]+|ok[, ]+|dann )?(speicher|merk|sicher|pack|leg|tu|nimm)\b.{0,14}\b(das|die|den|sie|es|alle|beide|davon)\b/.test(k) || /^(ab )?in die favoriten\W*$/.test(k))) { return { a: "das", tun: "speichern" }; }
      if (!frage && (/(mach|bau|schreib|bastel|rapp).{0,30}\b(draus|daraus|damit|davon)\b/.test(k) || /(song|part|strophe|text|zeilen).{0,14}\b(draus|daraus)\b|\b(draus|daraus)\b.{0,20}(song|part|strophe|text)/.test(k))) { return { a: "das", tun: "song" }; }
      if (/^(und |noch |gib mir )*(mehr|weitere)( davon| reime| dazu)?\W*$|was reimt sich noch|mehr davon|noch mehr/.test(k)) { return { a: "das", tun: "mehr" }; }
      if (/^(pr(?:ü|ue)f|check|guck|schau).{0,12}\b(das|den|die|es)\b/.test(k)) { return { a: "das", tun: "pruefen" }; }
      if (/^(vergiss|l(?:ö|oe)sch|nimm|mach).{0,12}\b(das|die|den|es)\b/.test(k) && /vergiss|wieder|weg|raus|l(?:ö|oe)sch/.test(k)) { return { a: "das", tun: "weg" }; }
      if ((m = /^(?:ey |hey |bitte |komm[, ]+)?(?:schreib|mach|bau|bastel|rapp|gib|hau)(?: mir| uns)?(?: mal| bitte| schnell| kurz)*\s+(?:was|etwas|(?:ein|eine|einen|nen|ne|n)\s+(song|part|strophe|hook|text|sechzehner|16er|achter|lied|track)|(?:ein paar |paar )?(?:zeilen|lines|bars))?\s*(?:über|ueber|zu|zum thema|von|mit)\s+(.{2,120})$/i.exec(t))) { return { a: "schreib", thema: m[2].replace(/[.!?]+$/, "").trim(), song: /song|lied|track/i.test(m[1] || "") }; }
    }
    b = M.befehl(t);
    if (zl.length === 1 && (!b || b.art === "reime" || b.art === "frage")) {
      var nach = t.indexOf(":") >= 0 ? t.slice(t.lastIndexOf(":") + 1).trim() : null;
      if (/(reim|line|zeile|idee|einfall|eingefallen|was neues|neuen? (?:text|part|song|hook))/.test(k) && /^(ey |hey |jo |yo |also |digga |alter |ok |okay )*(ich|mir|hab|pass|h(?:ö|oe)r|guck|check|schau|wir)\b/.test(k) && (nach === "" || (nach === null && w <= 12 && !/\?$/.test(k) && !/ auf \S/.test(k)))) { return { a: "ankuendigung", was: /text|part|song|hook/.test(k) && !/reim/.test(k) ? "text" : "reime" }; }
    }
    if (b && b.art !== "reime") { return { a: "befehl", b: b }; }
    if ((m = /^(?:was reimt sich auf|reime? auf|reim mal auf|finde? reime auf|gib mir reime auf|such reime auf)\s+(.+)$/i.exec(t))) { return { a: "reime", ziel: m[1].replace(/[?!.]+$/, "").trim() }; }
    if (zl.length >= 2) { return { a: "zeilen", text: t }; }
    if (/\?\s*$/.test(t) || /^(hey|hi|hallo|moin|na|jo|yo|ey|digga|alter|was|wie|warum|wieso|weshalb|wer|wo|wann|kannst|k(?:ö|oe)nntest|bist|hast|willst|soll|ich bin|ich hab|ich habe|ich will|ich m(?:ö|oe)chte|ich wei(?:ß|ss)|ich find|mir|sag|erz(?:ä|ae)hl|erkl(?:ä|ae)r|danke|ok|okay|ja|nein|nee|geil|stark|krass|lol|haha|du)\b/.test(k)) { return { a: "reden", text: t }; }
    if (w <= 4) { return { a: "reime", ziel: (b && b.ziel) || t }; }
    return { a: "unklar", text: t };
  };
  M.befehl = function (text) {
    var t = M.glatt(String(text || "").trim()), m, zeilen = t.split(/\n/).filter(function (x) { return x.trim(); });
    if (!t) { return null; }
    if ((m = /^(?:hey[,!]?\s+)?(?:bitte\s+)?(?:such\w*|mach\w*|hol\w*|zieh\w*)?\s*(?:mal\s+)?(?:dir\s+)?(?:ein\s+|nach\s+(?:einem\s+)?)?(?:updates?|aktualisier\w*)(?:\s+dich)?(?:\s+(?:mal|bitte|selbst|durch))*[.!]*$/i.exec(t)) || /^(?:update|aktualisier\w*) dich\b/i.test(t)) { return { art: "update" }; }
    if ((m = /^(?:bitte\s+)?(?:andere w[öo]rter|synonyme?|anderes wort|was (?:hei[sß]t|sagt man) noch)\s+(?:f[üu]r|zu|von)\s+(.{2,60}?)[.!?]*$/i.exec(t))) { return { art: "syn", wort: m[1].replace(/^[„"»]|[“"«]$/g, "").trim() }; }
    if ((m = /^(?:bitte\s+)?(?:verbesser\w* dich|programmier\w* dich|bring dir (?:selbst |selber )?bei|bau\w* dir (?:ein(?:e|en)? )?(?:werkzeug|funktion|tool)|schreib\w* dir (?:ein(?:e|en)? )?(?:werkzeug|funktion|tool)|lern\w* (?:selbst|selber))\b[\s,:]*(.*)$/i.exec(t))) { return { art: "werk", wunsch: m[1].replace(/^(?:das|die|der|mit dem|womit|um|dass|wie man)\s+/i, "").trim() }; }
    if (/^(?:hey[,!]?\s+)?(?:wie (?:wirst du|werden wir|kannst du) besser|was sind deine schw[äa]chen|wo bist du (?:noch )?schwach|verbesser dich(?: selbst)?|werd besser)\b[\s\S]{0,40}$/i.test(t)) { return { art: "plan" }; }
    var ef = M.einfall(t); if (ef) { return { art: "einfall", einfall: ef }; }
    if (zeilen.length >= 3) { return { art: "pruefen", text: t }; }
    if ((m = /^(?:bitte\s+)?(?:pr[üu]f\w*|check\w*|analysier\w*)\b[^:\n]{0,40}[:\n]\s*([\s\S]{20,})$/i.exec(t))) { return { art: "pruefen", text: m[1].trim() }; }
    if ((m = /^(?:bitte\s+)?(?:schreib\w*|mach\w*|bau\w*)\b.{0,30}\b(?:strophe|part|sechzehner|16er|8er|text|zeilen)\b\s*(?:über|zum thema|zu|von|:)?\s*(.*)$/i.exec(t))) { return { art: "strophe", thema: m[1].replace(/[.!?]+$/, "").trim() }; }
    if ((m = /^(?:bitte\s+)?(?:bastel\w*|bau\w*|mach\w*|schreib\w*)\b.{0,30}\b(?:song|lied|track)\b\s*(?:über|zum thema|zu|von|:)?\s*(.*)$/i.exec(t)) || (m = /\b(?:idee|einfall)\s+für\s+(?:einen|nen|n|ein)\s+(?:song|lied|track)\b\s*(?:über|zum thema|zu|von|:)?\s*(.*)$/i.exec(t))) { return { art: "song", thema: m[1].replace(/[.!?]+$/, "").trim() }; }
    if ((m = /^(?:thema|es geht um)\s*:?\s+(.{2,})$/i.exec(t))) { return { art: "thema", thema: m[1].replace(/[.!?]+$/, "").trim() }; }
    if ((m = /^(?:reimt sich|reimt)\s+(.+?)\s+(?:auf|mit)\s+(.+?)\??$/i.exec(t)) || (m = /^(.{2,60}?)\s*(?:\/|=|<>| vs\.? )\s*(.{2,60})$/i.exec(t))) { return { art: "vergleich", a: M.putz(m[1]), b: M.putz(m[2]) }; }
    if ((m = /^(?:bitte\s+)?(?:(?:finde?|such\w*|gib)\s+(?:mir\s+)?)?(?:reime?|reimw[öo]rter|was reimt sich)\s+(?:auf|zu|für)\s+(.+?)[.!?]*$/i.exec(t))) { return { art: "reime", ziel: m[1].replace(/^[„"»]|[“"«]$/g, "").trim() }; }
    if ((m = /^(?:bitte\s+)?(?:lern\w*|karten|vorbild\w*)\s+(?:von|zu|über|aus|mit)\s+(.{2,80}?)[.!]*$/i.exec(t))) { return { art: "vorbild", q: m[1].replace(/^[„"»]|[“"«]$/g, "").trim() }; }
    if (/^(?:nochmal|noch mal|mehr|weiter|mehr vorschläge)[.!]*$/i.test(t)) { return { art: "mehr" }; }
    if ((/\?$/.test(t) && t.split(" ").length > 4) || M.gerede(t)) { return { art: "frage", text: t }; }
    return { art: "reime", ziel: t.replace(/[.!]+$/, "") };
  };
  /* ---------- Von Vorbildern lernen. Aus einem Songtext werden Lernkarten: Reimpaare, Reimketten, Reime mitten in der Zeile.
     Die Karten gibt es nur, solange man sie durchgeht. Gespeichert wird danach nur das Urteil mit ein paar Zahlen (M.merkmal), nie der Text. */
  M.saeubere = function (text) {
    return String(text || "").replace(/\r/g, "").split("\n").map(function (l) { return l.replace(/\[[^\]]*\]/g, " ").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim(); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };
  M.karten = function (text, o) {
    o = o || {}; var A = root.Analyse.lies(M.saeubere(text)), Zn = A.zeilen || [], eltern = [], gr = {}, aus = [], da = {}, i, binnen = 0;
    function wurzel(i) { while (eltern[i] !== i) { eltern[i] = eltern[eltern[i]]; i = eltern[i]; } return i; }
    function fest(z) { return z.mit >= 0 && z.n >= 1 && z.stufe >= 1 && z.stufe <= 2 && Zn[z.mit] && Zn[z.mit].s === z.s; }
    for (i = 0; i < Zn.length; i++) { eltern[i] = i; }
    Zn.forEach(function (z, i) { if (fest(z)) { eltern[wurzel(i)] = wurzel(z.mit); } });
    Zn.forEach(function (z, i) { var w = wurzel(i); (gr[w] = gr[w] || []).push(i); });
    Object.keys(gr).forEach(function (w) {
      var idx = gr[w], n = 99, stufe = 1, gesehen = {}, zeilen = [], sil = 0; if (idx.length < 2) { return; }
      idx.forEach(function (i) { var z = Zn[i]; if (fest(z)) { n = Math.min(n, z.n); stufe = Math.max(stufe, z.stufe); } });
      if (n === 99) { return; }
      idx.forEach(function (i) { var k = M.norm(Zn[i].t); if (k && !gesehen[k] && zeilen.length < 6) { gesehen[k] = 1; zeilen.push(Zn[i]); } });
      if (zeilen.length < 2) { return; }
      var enden = zeilen.map(function (z) { return M.teile(z.t, n).ende; }), verschieden = {}; enden.forEach(function (e) { verschieden[M.norm(e)] = 1; }); if (Object.keys(verschieden).length < 2) { return; }
      /* Wiederholungen (Refrain) nur einmal: Kennt eine frühere Karte schon alle diese Enden, bringt die neue nichts */
      var neue = Object.keys(verschieden).filter(function (e) { return !da["e|" + e]; }); if (!neue.length) { return; } Object.keys(verschieden).forEach(function (e) { da["e|" + e] = 1; });
      zeilen.forEach(function (z) { sil += z.silben; });
      var woerter = Math.max.apply(null, enden.map(function (e) { return e.split(" ").length; })), kette = zeilen.length >= 3;
      aus.push({ art: kette ? "kette" : "paar", zeilen: zeilen.map(function (z) { return z.t; }), enden: enden, n: n, stufe: stufe, woerter: woerter, laenge: zeilen.length, silben: Math.round(sil / zeilen.length), klang: M.ziel(zeilen[0].t, n).klang, ort: idx[0],
        wert: n * 10 + (woerter > 1 ? 6 : 0) + (kette ? Math.min(zeilen.length, 6) * 3 : 0) + (stufe === 1 ? 3 : 0) });
    });
    Zn.forEach(function (z, i) {
      var k = "b|" + M.norm(z.t); if (!(z.binnen >= 2) || da[k] || binnen >= 3 || z.silben < 6) { return; } da[k] = 1; binnen++;
      aus.push({ art: "binnen", zeilen: [z.t], worte: z.worte.map(function (w) { return { w: w.w, f: w.f || 0 }; }), n: 0, stufe: 0, woerter: 1, laenge: 1, binnen: z.binnen, silben: z.silben, ort: i, wert: 8 + z.binnen * 3 });
    });
    aus.sort(function (a, b) { return b.wert - a.wert; }); aus = aus.slice(0, o.max || 10); aus.sort(function (a, b) { return a.ort - b.ort; });
    return { karten: aus, zeilen: Zn.length, quote: A.bericht ? A.bericht.quote : 0 };
  };
  /* Was von einer bewerteten Karte bleibt: nur Zahlen. u: 1 stark, 0 geht so, -1 schwach */
  M.merkmal = function (k, u) { var m = { a: k.art === "kette" ? "k" : k.art === "binnen" ? "b" : "p", n: k.n || 0, w: k.woerter > 1 ? 2 : 1, s: k.stufe || 0, l: k.laenge || 1, z: k.silben || 0, u: u }; if (k.enden) { m.b = bilder(k.enden); m.t = billig(k.enden) ? 1 : 0; } return m; };
  /* ---------- Das Sieb: Gutes von Schlechtem trennen. Erst der Grundgeschmack (aus seinen eigenen Reimpaaren abgelesen: mehrere Silben, mehrere Wörter, Bilder),
     dann das, was er an den Karten geurteilt hat. Je mehr Karten, desto mehr zählt sein Urteil. */
  function bilder(enden) { var c = 0; enden.forEach(function (e) { if (M.bildhaft(e)) { c++; } }); return c / enden.length >= 0.5 ? 1 : 0; }
  /* Billig: gleiche Endung (Hoffnung/Wohnung) oder dasselbe Schlusswort in Grün (gehen/vergehen) */
  function billig(enden) {
    var l = enden.map(function (e) { return M.norm(e).split(" ").pop(); }), i, j;
    for (i = 0; i < l.length; i++) { for (j = i + 1; j < l.length; j++) { var a = l[i], b = l[j]; if (a === b || (a.length > 3 && b.length > 3 && (a.slice(-b.length) === b || b.slice(-a.length) === a))) { return true; } } }
    return ["ung", "ungen", "keit", "heit", "lich", "isch", "ieren", "iert", "tion", "schaft"].some(function (s) { return l.every(function (w) { return w.length > s.length + 1 && w.slice(-s.length) === s; }); });
  }
  function zahlen(m) { return [1, m.n === 1 ? 1 : 0, m.n === 2 ? 1 : 0, m.n >= 3 && m.n <= 4 ? 1 : 0, m.n >= 5 ? 1 : 0, m.w === 2 ? 1 : 0, m.s === 1 ? 1 : 0, m.a === "k" ? 1 : 0, m.a === "b" ? 1 : 0, m.b === undefined ? 0.5 : m.b, m.t || 0]; }
  /* Kleiner Lerner (logistische Regression mit Bremse). Rechnet in Millisekunden auf dem Handy, braucht kein Internet. */
  /* Die festen Regeln des Siebs, ohne Gelerntes: { q, gr: was dafür spricht, st: was dagegen spricht } */
  M.siebRegel = function (m) {
    var q = 40, gr = [], st = [];
    if (m.a === "b") { q = 52; gr.push("Reime mitten in der Zeile"); }
    else {
      if (m.n <= 1) { q -= 22; st.push("reimt nur über eine Silbe"); } else if (m.n === 2) { q += 6; } else { q += m.n === 3 ? 16 : 22; gr.push("reimt über " + m.n + " Silben"); }
      if (m.s === 1) { q += 6; gr.push("klingt genau gleich"); } else if (m.s === 3) { q -= 14; st.push("klingt nur ähnlich"); }
      if (m.w === 2) { q += 8; gr.push("aus mehreren Wörtern"); }
      if (m.b) { q += 10; gr.push("macht ein Bild"); } else { q -= 10; st.push("kein Bild"); }
      if (m.a === "k") { q += 5; gr.push("lange Kette"); }
      if (m.t) { q -= 32; st.push("billiger Reim"); }
    }
    return { q: q, gr: gr, st: st };
  };
  function siebLern(D, runden) {
    var w = zahlen({}).map(function () { return 0; }), r, k;
    function p(x) { var s = 0; for (k = 0; k < w.length; k++) { s += w[k] * x[k]; } return 1 / (1 + Math.exp(-s)); }
    if (D.length) { for (r = 0; r < runden; r++) { var g = w.map(function (v, i) { return i ? 1.0 * v : 0.2 * v; }); D.forEach(function (d) { var f = p(d.x) - d.y; for (k = 0; k < w.length; k++) { g[k] += f * d.x[k]; } }); for (k = 0; k < w.length; k++) { w[k] -= g[k] * 1.5 / (D.length + 4); } } }
    return p;
  }
  /* Das Sieb lernt nur aus seinen Urteilen, nie daraus, von wem ein Reim stammt.
     Schutz vor Verschlimmbessern: Vor jedem Einsatz wird das Gelernte an seinen eigenen früheren Urteilen geprüft, die es dabei nicht sehen durfte (4 Teile, reihum).
     Trifft das Gelernte ihn schlechter als die festen Regeln, bekommt es nur noch wenig Gewicht. So kann neues Lernen die Trefferquote nicht nach unten ziehen. */
  M.sieb = function (U) {
    var D = (U || []).filter(function (x) { return x.u !== 0; }).map(function (x) { return { x: zahlen(x), y: x.u > 0 ? 1 : 0, m: x }; }), p = siebLern(D, 200), gewicht = D.length / (D.length + 8), pruef = null;
    if (D.length >= 12) {
      var okR = 0, okG = 0, f, i; D.forEach(function (d) { if ((M.siebRegel(d.m).q >= 50 ? 1 : 0) === d.y) { okR++; } });
      for (f = 0; f < 4; f++) { var lern = D.filter(function (d, j) { return j % 4 !== f; }), test = D.filter(function (d, j) { return j % 4 === f; }), pf = siebLern(lern, 80); for (i = 0; i < test.length; i++) { if ((pf(test[i].x) >= 0.5 ? 1 : 0) === test[i].y) { okG++; } } }
      pruef = { n: D.length, regel: Math.round(100 * okR / D.length), gelernt: Math.round(100 * okG / D.length), schutz: okG < okR }; if (pruef.schutz) { gewicht *= 0.3; }
    }
    return { karten: D.length, pruef: pruef, urteil: function (karte) {
      var m = M.merkmal(karte, 0), R = M.siebRegel(m), q = R.q, gr = R.gr, st = R.st;
      if (D.length >= 4) { var pp = p(zahlen(m)); q = q * (1 - gewicht) + 100 * pp * gewicht; if (pp > 0.62) { gr.unshift("so etwas hat dir gefallen"); } else if (pp < 0.38) { st.unshift("so etwas fandest du schwach"); } }
      q = Math.max(0, Math.min(100, Math.round(q))); return { note: q, gut: q >= 58 ? 1 : q >= 42 ? 0 : -1, gruende: (q >= 42 ? gr : st.length ? st : gr).slice(0, 3) };
    } };
  };
  /* Je Künstler: Wie viel fand er stark, wie viel schwach, und woran lag das Schwache meistens? Auch Lieblingsrapper schreiben nicht nur Gutes. */
  M.kuenstler = function (vorbilder) {
    var K = {}; (vorbilder || []).forEach(function (v) { var k = v.k || "Unbekannt", e = K[k] = K[k] || { k: k, n: 0, gut: 0, schwach: 0, gr: {}, lieder: 0 }; e.lieder++; (v.u || []).forEach(function (m) { if (!m.u) { return; } e.n++; if (m.u > 0) { e.gut++; } else { e.schwach++; M.siebRegel(m).st.forEach(function (g) { e.gr[g] = (e.gr[g] || 0) + 1; }); } }); });
    return Object.keys(K).map(function (k) { var e = K[k]; e.gruende = Object.keys(e.gr).sort(function (a, b) { return e.gr[b] - e.gr[a]; }).slice(0, 2); delete e.gr; return e; }).filter(function (e) { return e.n; }).sort(function (a, b) { return b.n - a.n; });
  };
  /* Eine Reimliste (zum Beispiel von einer anderen KI) statt eines Songtexts? Zeilen wie „A / B / C“. */
  M.istListe = function (text) { var l = listenZeilen(text), alle = String(text || "").split("\n").filter(function (x) { return x.trim(); }).length; return l.length >= 1 && l.length >= alle * 0.3; };
  function listenZeilen(text) { return String(text || "").split("\n").map(function (l) { return l.replace(/[*`_]/g, "").replace(/^\s*(?:[-•–]|\d+[.):])\s*/, "").trim(); }).filter(function (l) { return / \/ /.test(l) && !/https?:|www\./i.test(l); }); }
  /* Jede Gruppe geht durchs Ohr. Was nicht reimt, fliegt mit Grund raus. */
  function genau(a, b) {
    var v = M.vergleich(a, b), A = O.silben(a), B = O.silben(b), n, u; if (!(v.stufe >= 1 && v.stufe <= 2) || v.n >= 2 || A.length < 2 || B.length < 2) { return v; }
    /* Nur die letzte Silbe passt: Klingt das Ganze wenigstens ähnlich, soll er selbst entscheiden */
    for (n = Math.min(A.length, B.length, 5); n >= 3; n--) { u = O.urteil(a, b, n); if (u.stufe === 3) { return { stufe: 3, n: n, lang: true }; } }
    /* Unbetonte Endung allein (gehen/sagen) ist kein Reim */
    if (!/^[HN]$/.test(A[A.length - 1].k) || !/^[HN]$/.test(B[B.length - 1].k)) { return { stufe: 0, n: 0, grund: "nur die Endung ist gleich" }; } return v;
  }
  M.listenKarten = function (text) {
    var aus = [], raus = [], da = {};
    listenZeilen(text).forEach(function (l, i) {
      var t = l.split(/ \/ /).map(function (x) { return x.replace(/["„“»«]/g, "").replace(/\s+/g, " ").trim(); }).filter(Boolean), gut = [t[0]], n = 99, st = 1; if (t.length < 2) { return; }
      t.slice(1, 8).forEach(function (b) {
        if (O.zahl(b) > 9 || O.zahl(t[0]) > 9) { raus.push({ t: t[0] + " / " + b, grund: "zu lang für ein Reim-Ende" }); return; }
        if (M.norm(b) === M.norm(t[0])) { return; } var v = genau(t[0], b); if (!v.stufe || v.stufe > 2) { if (!(v.stufe === 3 && v.lang)) { raus.push({ t: t[0] + " / " + b, grund: v.grund || "reimt sich nicht" }); return; } }
        gut.push(b); n = Math.min(n, v.n); st = Math.max(st, v.stufe);
      });
      if (gut.length < 2) { return; } var k = gut.map(M.norm).sort().join("|"); if (da[k]) { return; } da[k] = 1;
      var s = 0; gut.forEach(function (g) { s += O.zahl(g); });
      aus.push({ art: gut.length >= 3 ? "kette" : "paar", liste: true, zeilen: gut, enden: gut, n: n, stufe: st, woerter: Math.max.apply(null, gut.map(function (g) { return g.split(" ").length; })), laenge: gut.length, silben: 0, klang: M.ziel(gut[0], Math.min(n, O.zahl(gut[0]))).klang, ort: i, wert: 0 });
    });
    return { karten: aus, raus: raus };
  };
  /* Kurze Reim-Enden einer Karte zum Merken: höchstens 5 Silben, nie die ganze Zeile */
  M.kern = function (k) { var da = {}; return (k.liste ? k.enden : k.zeilen.map(function (z) { return M.teile(z, Math.max(2, Math.min(k.n, 5))).ende; })).map(function (t) { return t.replace(/[,;.!?…]+$/, "").trim(); }).filter(function (t) { var x = M.norm(t); if (!x || da[x]) { return false; } da[x] = 1; return true; }); };
  /* Aus allen Urteilen wird sein Geschmack. saetze: für ihn (du). regeln: für die KI (er). Dazu Zahlen, nach denen sich der Automat richtet. */
  M.geschmack = function (U) {
    U = U || []; var g = { karten: U.length, saetze: [], regeln: [], spanne: 0, mehrwort: 0, unrein: 0, ketten: 0, binnen: 0, zeile: 0 }, best = null, n;
    function mittel(f) { var s = 0, c = 0; U.forEach(function (x) { if (f(x)) { s += x.u; c++; } }); return c >= 2 ? { m: s / c, n: c } : null; }
    function sag(du, er) { g.saetze.push(du); g.regeln.push(er); }
    function reim(x) { return x.a !== "b"; }
    function fuer(n) { return mittel(function (x) { return reim(x) && (n === 5 ? x.n >= 5 : x.n === n); }); }
    for (n = 2; n <= 5; n++) { var m = fuer(n); if (m && m.m > 0.3 && (!best || m.m >= best.m)) { best = { m: m.m, n: n }; } }
    if (best) { g.spanne = best.n; var wie = best.n === 5 ? "5 und mehr" : String(best.n); sag("Du magst Reime über " + wie + " Silben.", "Er mag Reime über " + wie + " Silben."); }
    var eins = fuer(1); if (eins && eins.m < -0.3) { sag("Einsilbige Reime sind dir zu einfach.", "Einsilbige Reime sind ihm zu einfach."); }
    var mw = mittel(function (x) { return reim(x) && x.w === 2; }), ew = mittel(function (x) { return reim(x) && x.w === 1; });
    if (mw && ew && mw.m - ew.m > 0.4) { g.mehrwort = 1; sag("Reime aus mehreren Wörtern gefallen dir besser als einzelne Wörter.", "Reime aus mehreren Wörtern gefallen ihm besser als einzelne Wörter."); }
    else if (mw && ew && ew.m - mw.m > 0.4) { g.mehrwort = -1; sag("Ein starkes einzelnes Wort gefällt dir besser als ein Reim aus mehreren Wörtern.", "Ein starkes einzelnes Wort gefällt ihm besser als ein Reim aus mehreren Wörtern."); }
    var un = mittel(function (x) { return reim(x) && x.s === 2; });
    if (un && un.m < -0.3) { g.unrein = -1; sag("Unsaubere Reime stören dich.", "Unsaubere Reime stören ihn: Nimm nur Reime, die genau passen."); }
    else if (un && un.m > 0.3) { g.unrein = 1; sag("Ein Reim muss für dich nicht ganz sauber sein.", "Ein Reim muss für ihn nicht ganz sauber sein, wenn er gut klingt."); }
    var ke = mittel(function (x) { return x.a === "k"; });
    if (ke && ke.m > 0.3) { g.ketten = 1; sag("Du magst lange Reimketten.", "Er mag lange Reimketten: denselben Klang über viele Zeilen halten."); }
    else if (ke && ke.m < -0.3) { g.ketten = -1; sag("Lange Reimketten sind dir zu viel.", "Lange Reimketten sind ihm zu viel: lieber Paare."); }
    var bi = mittel(function (x) { return x.a === "b"; });
    if (bi && bi.m > 0.3) { g.binnen = 1; sag("Reime mitten in der Zeile gefallen dir.", "Er mag Reime mitten in der Zeile."); }
    else if (bi && bi.m < -0.3) { g.binnen = -1; sag("Reime mitten in der Zeile brauchst du nicht.", "Reime mitten in der Zeile braucht er nicht."); }
    var s = 0, c = 0; U.forEach(function (x) { if (x.u > 0 && x.z) { s += x.z; c++; } });
    if (c >= 3) { g.zeile = Math.round(s / c); sag("Zeilen, die dir gefallen, haben etwa " + g.zeile + " Silben.", "Zeilen, die ihm gefallen, haben etwa " + g.zeile + " Silben."); }
    return g;
  };
  /* Ist ein Text wohl deutsch? (Das Ohr kennt nur deutsche Aussprache.) */
  M.deutsch = function (text) { var w = M.norm(String(text || "").slice(0, 3000)).split(" "), n = 0; w.forEach(function (x) { if (/^(der|die|das|und|ich|du|nicht|ist|ein|eine|mit|auf|für|im|den|dem|zu|von|es|wir|ihr|sie|mein|dein|wie|was|aber|auch|noch|nur|doch|wenn|dann|bin|hab|mich|dich|mir|dir)$/.test(x)) { n++; } }); return w.length > 20 && n / w.length >= 0.12; };
  root.Methode = M; if (typeof module === "object" && module.exports) { module.exports = M; }
})(typeof window !== "undefined" ? window : globalThis);
