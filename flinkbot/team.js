/* FLINK-BOT Team: zehn Experten in einer Instanz. Ein Dirigent plant, jeder Experte arbeitet mit frischem Kopf
   auf einer gemeinsamen Tafel, der Prüfer kontrolliert, der Schreiber antwortet. Keine Schein-Debatte im selben Chat:
   unabhängige Versuche und harte Prüfungen (Drive-Befund „Rat der Gehirne“).
   Browser: window.FBTeam (braucht window.FBKern). Node: module.exports. */
(function (root, fabrik) {
  var K = (typeof module === "object" && module.exports) ? require("./kern.js") : root.FBKern;
  var T = fabrik(K);
  if (typeof module === "object" && module.exports) module.exports = T; else root.FBTeam = T;
})(typeof self !== "undefined" ? self : this, function (K) {
  "use strict";
  var T = { version: "1.0" };
  T.EXPERTEN = [
    { id: "dirigent", icon: "🧭", name: "Dirigent", rolle: "plant die Arbeit und verteilt sie" },
    { id: "gedaechtnis", icon: "🧠", name: "Gedächtnis", rolle: "sucht im Lernbuch und in früheren Gesprächen" },
    { id: "recherche", icon: "🔎", name: "Rechercheur", rolle: "sucht im Internet und liest die beste Quelle selbst" },
    { id: "rechner", icon: "🧮", name: "Rechner", rolle: "rechnet exakt mit dem eingebauten Rechner" },
    { id: "programmierer", icon: "💻", name: "Programmierer", rolle: "schreibt Python und führt es im Handy aus, verbessert bei Fehlern" },
    { id: "gestalter", icon: "🎨", name: "Gestalter", rolle: "baut Webseiten und kleine Apps als eine HTML-Datei" },
    { id: "nachbauer", icon: "🧪", name: "Nachbauer", rolle: "Photoshop-Methode: Bestes finden, beschreiben, nachbauen" },
    { id: "erfinder", icon: "💡", name: "Erfinder", rolle: "erfindet Neues, wo es keinen bekannten Weg gibt: kombiniert alle Fakten zu einer Lösung, die es noch nicht gab, und prüft sie logisch" },
    { id: "rat", icon: "🗳", name: "Rat der Unabhängigen", rolle: "drei getrennte Versuche, die Mehrheit entscheidet" },
    { id: "schreiber", icon: "✍️", name: "Schreiber", rolle: "schreibt die Antwort einfach, kurz und klar" },
    { id: "pruefer", icon: "🛡", name: "Prüfer", rolle: "prüft gegen das Material und die Regeln" }
  ];
  T.alle = function (eigene) {
    var e = (eigene || []).filter(function (x) { return x && /^[a-zäöüß0-9-]{2,20}$/.test(x.id) && x.anleitung; }).map(function (x) { return { id: x.id, icon: "🧩", name: x.name || x.id, rolle: String(x.anleitung).slice(0, 120), anleitung: x.anleitung, eigen: true }; });
    return T.EXPERTEN.concat(e.filter(function (x) { return !T.EXPERTEN.some(function (y) { return y.id === x.id; }); }));
  };
  /* Plan des Dirigenten lesen: Zeilen „experte | Auftrag“ */
  T.planLesen = function (text, experten) {
    var ids = (experten || T.EXPERTEN).map(function (x) { return x.id; }).filter(function (x) { return x !== "dirigent" && x !== "pruefer"; }), plan = [];
    String(text || "").split("\n").forEach(function (z) {
      var m = z.replace(/^[\s\-*\d.)]+/, "").match(/^([a-zäöüß0-9-]+)\s*[|:–-]\s*(.{3,})$/i);
      if (m && ids.indexOf(m[1].toLowerCase()) >= 0 && plan.length < 6) plan.push({ id: m[1].toLowerCase(), auftrag: m[2].trim().slice(0, 300) });
    });
    plan = plan.filter(function (x) { return x.id !== "schreiber"; });
    if (!plan.length) return null;
    plan.push({ id: "schreiber", auftrag: "Schreibe die fertige Antwort." });
    return plan;
  };
  /* Plan ohne Modell (Regelwerk), wenn kein Dirigent-Gehirn nötig oder verfügbar ist */
  T.regelPlan = function (aufgabe, lage) {
    var a = String(aufgabe || ""), art = K.aufgabenArt(a), l = lage || {}, p = [{ id: "gedaechtnis", auftrag: "Was weiß ich schon über: " + a.slice(0, 120) }];
    var baut = /(webseite|website|html|app|seite bauen|bau mir|spiel)/i.test(a);
    if (l.online && !baut && (art === "wissen" || art === "aktuell" || /recherch|vergleich|aktuell|neueste|quelle/i.test(a))) p.push({ id: "recherche", auftrag: a.slice(0, 200) });
    if (K.rechenFrage(a)) p.push({ id: "rechner", auftrag: a.slice(0, 200) });
    if (baut) p.push({ id: "gestalter", auftrag: a.slice(0, 200) });
    else if (art === "code" || /(programm|python|skript|auswert|tabelle|statistik)/i.test(a)) p.push({ id: "programmierer", auftrag: a.slice(0, 200) });
    if (/(erfind|erfinde|neue idee|ideen|kreativ|revolution|gibt es (noch )?nicht|unmöglich|lösung finden|ganz neu|noch nie)/i.test(a)) p.push({ id: "erfinder", auftrag: a.slice(0, 300) });
    if (/(nachbau|wie .* (macht|machen)|bestes? (lösung|app)|vorbild)/i.test(a)) p.push({ id: "nachbauer", auftrag: a.slice(0, 200) });
    if (l.handy && a.length < 160 && (K.rechenFrage(a) || art === "wissen") && !l.online) p.push({ id: "rat", auftrag: a.slice(0, 200) });
    p.push({ id: "schreiber", auftrag: "Schreibe die fertige Antwort." });
    return p;
  };
  /* Ideen und Probleme ohne bekannten Weg: der Erfinder schaltet sich von selbst ein */
  T.ideeAufgabe = function (text) {
    var t = String(text || "").trim();
    if (t.length < 25 || /^\//.test(t)) return false;
    return /(ich habe (eine|ne) idee|ich komme nicht weiter|es gibt (dafür )?(noch )?keine lösung|gibt es (irgendeinen|einen|eine) (weg|möglichkeit|lösung)|wie (könnte|kann|schaffe) (man|ich|wir)|geht das überhaupt|ich (möchte|will|brauche)[^.?!]{0,80}(lösung|einen weg|eine möglichkeit)|finde (mir )?(eine|einen) (lösung|weg))/i.test(t);
  };
  T.grosseAufgabe = function (text) {
    var t = String(text || "");
    return t.length >= 140 && /(plane|planen|vergleich|erstell|bau|entwickl|recherchier|analysier|untersuch|konzept|strategie|schritt für schritt|ausarbeit)/i.test(t);
  };
  T.tafelText = function (tafel, max) {
    var t = (tafel || []).map(function (x, i) { return { name: "t" + i, text: "[" + x.name + "] " + x.auftrag + "\n→ " + x.ergebnis, prio: i + 1 }; });
    return K.packen(t, max || 6000).teile.map(function (x) { return x.text; }).filter(Boolean).join("\n\n");
  };
  T.codeAus = function (text, sprache) {
    var re = new RegExp("```" + (sprache || "[a-z]*") + "\\s*\\n([\\s\\S]*?)```", "i"), m = String(text || "").match(re);
    return m ? m[1].trim() : null;
  };
  T.kurz = function (t) { return String(t || "").replace(/```[\s\S]*?```/g, "[Code]").replace(/\s+/g, " ").trim().slice(0, 90); };

  /* ---------- Der Teamlauf ---------- */
  T.lauf = async function (aufgabe, A, melde) {
    var experten = T.alle(A.eigene), finde = function (id) { return experten.filter(function (x) { return x.id === id; })[0]; };
    var tafel = [], board = [], quellen = [], artefakte = [], zahlen = [];
    var zeige = function (text) { if (melde) melde(board, text || ""); };
    var karte = function (id, status, kurz) { var e = finde(id) || { icon: "🧩", name: id }, b = board.filter(function (x) { return x.id === id; })[0]; if (!b) { b = { id: id, icon: e.icon, name: e.name }; board.push(b); } b.status = status; if (kurz !== undefined) b.kurz = kurz; zeige(); };
    var denke = async function (prompt, rolle, o) {
      o = o || {};
      if (A.cloudDa && !o.handy) { try { return await A.cloud(prompt, rolle, o); } catch (e) { if (e && e.name === "AbortError") throw e; } }
      if (A.handyDa) return { t: await A.handy(prompt, rolle, o), q: [], handy: true };
      throw new Error("Kein Gehirn verfügbar");
    };
    var kopf = function (id) { var e = finde(id); return "Du bist der Experte „" + e.name + "“ im Team von FLINK-BOT. Deine Aufgabe: " + e.rolle + ". Antworte auf Deutsch, sachlich, erfinde nichts." + (e.anleitung ? "\nDeine Arbeitsanleitung: " + e.anleitung : ""); };

    /* 1. Dirigent */
    karte("dirigent", "arbeitet", "plant …");
    var plan = null, wer = "Regelwerk";
    if (A.cloudDa && aufgabe.length >= 120) {
      var liste = experten.filter(function (x) { return x.id !== "dirigent" && x.id !== "pruefer"; }).map(function (x) { return x.id + " = " + x.rolle; }).join("\n");
      try { var pl = await denke("AUFGABE:\n" + aufgabe + "\n\nVerfügbare Experten:\n" + liste + "\n\nTeile die Aufgabe in 2 bis 5 Arbeitsschritte. Schreibe für jeden Schritt eine Zeile im Format: experte | genauer Auftrag. Der letzte Schritt ist schreiber. Nur die Zeilen.", kopf("dirigent"), {});
        plan = T.planLesen(pl.t, experten); if (plan) wer = "Dirigent"; } catch (e) { if (e && e.name === "AbortError") throw e; }
    }
    if (!plan) plan = T.regelPlan(aufgabe, { online: A.online, handy: A.handyDa });
    (A.pflicht || []).forEach(function (id) { if (finde(id) && !plan.some(function (x) { return x.id === id; })) plan.splice(plan.length - 1, 0, { id: id, auftrag: aufgabe.slice(0, 300) }); });
    karte("dirigent", "fertig", plan.length + " Schritte (" + wer + ")");
    plan.forEach(function (s) { if (s.id !== "schreiber") karte(s.id, "wartet", s.auftrag.slice(0, 60)); });
    karte("schreiber", "wartet", ""); karte("pruefer", "wartet", "");

    /* 2. Experten arbeiten nacheinander, jeder mit frischem Kopf und der Tafel */
    for (var i = 0; i < plan.length; i++) {
      var s = plan[i], e = finde(s.id); if (!e || s.id === "schreiber") continue;
      if (A.stopp && A.stopp()) break;
      karte(s.id, "arbeitet");
      var erg = "", ctx = "AUFGABE:\n" + aufgabe + "\n\nDEIN AUFTRAG: " + s.auftrag + "\n\nBISHERIGE TAFEL:\n" + (T.tafelText(tafel, A.cloudDa ? 6000 : 2500) || "(leer)");
      try {
        if (s.id === "gedaechtnis") erg = (await A.gedaechtnis(aufgabe)) || "Nichts Passendes im Lernbuch oder in früheren Gesprächen.";
        else if (s.id === "rechner") {
          var w = K.weiche(s.auftrag) || K.weiche(aufgabe), r0 = w ? null : await A.rechnen(s.auftrag);
          erg = w ? w.antwort : (r0 || "Keine Rechnung gefunden.");
          var zs = K.zahlenIn(erg); if (zs.length) zahlen.push({ wert: zs[zs.length - 1], text: erg });
        } else if (s.id === "recherche") {
          if (!A.online) { karte(s.id, "übersprungen", "kein Internet"); continue; }
          var rr = A.cloudDa ? await A.cloud(ctx, kopf("recherche") + " Nutze die Websuche. Nenne Fakten mit Datum und Zahlen.", { suche: true }).catch(function () { return null; }) : null;
          if (rr && rr.t) { erg = rr.t; (rr.q || []).forEach(function (q) { quellen.push(q); }); }
          else erg = (await A.wiki(s.auftrag)) || "Keine Quelle gefunden.";
          if (quellen.length && A.lesen) { var seite = await A.lesen(quellen[0].u); if (seite) erg += "\n\nSELBST GELESEN (" + quellen[0].u.slice(0, 80) + "):\n" + K.umhuellen(seite.slice(0, 1500), "Quelle"); }
        } else if (s.id === "programmierer") {
          var p1 = await denke(ctx + "\n\nSchreibe ein vollständiges Python-Programm, das den Auftrag löst und das Ergebnis mit print ausgibt. Nur Standardbibliothek. Antworte nur mit einem ```python Codeblock.", kopf("programmierer"), {});
          var code = T.codeAus(p1.t, "python") || T.codeAus(p1.t), lauf = code ? await A.python(code) : { ok: false, t: "Kein Code erhalten" };
          if (code && !lauf.ok) { karte(s.id, "arbeitet", "Fehler gefunden, verbessere …"); var p2 = await denke("Dieses Python-Programm hat einen Fehler:\n```python\n" + code + "\n```\nFEHLER:\n" + lauf.t.slice(-800) + "\n\nGib das korrigierte vollständige Programm zurück, nur als ```python Codeblock.", kopf("programmierer"), {}); var c2 = T.codeAus(p2.t, "python") || T.codeAus(p2.t); if (c2) { code = c2; lauf = await A.python(code); } }
          erg = code ? "PROGRAMM:\n```python\n" + code + "\n```\nAUSGABE (" + (lauf.ok ? "lief fehlerfrei" : "Fehler") + "):\n" + String(lauf.t).slice(0, 1500) : "Kein Programm erhalten.";
          if (code) artefakte.push({ art: "python", code: code, ok: lauf.ok });
        } else if (s.id === "gestalter") {
          var g = await denke(ctx + "\n\nBaue eine vollständige, schöne, handyfreundliche HTML-Datei (CSS und JavaScript in derselben Datei, keine fremden Server). Antworte nur mit einem ```html Codeblock.", kopf("gestalter"), {});
          var h = T.codeAus(g.t, "html"); erg = h ? "Webseite gebaut (" + h.length + " Zeichen)." : "Keine Webseite erhalten."; if (h) artefakte.push({ art: "html", code: h });
        } else if (s.id === "erfinder") {
          /* 1. Zerlegen: Ziel, Hindernis, Widerspruch */
          karte(s.id, "arbeitet", "zerlegt das Problem …");
          var zer = (await denke(ctx + "\n\nZerlege das Problem: Was ist das eigentliche Ziel? Was steht im Weg? Welcher Widerspruch steckt darin (X soll besser werden, ohne dass Y schlechter wird)? Welche Bausteine (Fakten, Werkzeuge, Dinge) liegen auf der Tafel oder sind allgemein bekannt? Kurz, als Liste.", kopf("erfinder"), {})).t;
          /* 2. Drei getrennte Denkrichtungen (Richtungszwang, keine Schein-Debatte) */
          var RICHTUNG = ["ALCHEMIE: Kombiniere zwei oder drei vorhandene Bausteine so, dass der eine liefert, was der andere braucht.",
            "FREMDES GEBIET: Übertrage eine Lösung aus einem ganz anderen Bereich (Natur, Medizin, Spiele, Logistik, Musik) auf das Problem.",
            "WIDERSPRUCH AUFLÖSEN: Trenne den Widerspruch nach Zeit, Ort oder Teil auf, kehre das Problem um oder mache das Störende nützlich."], ideen = [];
          for (var ri = 0; ri < RICHTUNG.length; ri++) {
            if (A.stopp && A.stopp()) break;
            karte(s.id, "arbeitet", "Denkrichtung " + (ri + 1) + " von 3 …");
            var ide = await denke("AUFGABE:\n" + aufgabe + "\n\nZERLEGUNG:\n" + zer + "\n\nDENKRICHTUNG: " + RICHTUNG[ri] + "\n\nErfinde genau eine neue Lösung, die es so noch nicht gibt. Antworte genau in vier Zeilen:\nIDEE: …\nWARUM: …\nMECHANISMUS: wie es Schritt für Schritt funktioniert, nur mit bekannten Fakten\nKLEINSTER TEST: wie man es billig in einem Tag prüft", kopf("erfinder"), { temp: 0.9 });
            ideen.push((ri + 1) + ". " + ide.t.trim());
          }
          /* 3. Logik-Prüfung und Auswahl */
          karte(s.id, "arbeitet", "prüft die Ideen logisch …");
          var urteil = (await denke("AUFGABE:\n" + aufgabe + "\n\nIDEEN:\n" + ideen.join("\n\n") + "\n\nPrüfe jede Idee streng: Widerspricht sie Naturgesetzen oder Fakten? Ist der Mechanismus lückenlos? Ist der Test machbar? Gib jeder Idee eine Note von 1 (tragfähig) bis 5 (verworfen) mit einem Satz Begründung. Dann: Kann man die zwei besten zu einer noch besseren Lösung verbinden? Wenn ja, beschreibe sie in den vier Zeilen IDEE, WARUM, MECHANISMUS, KLEINSTER TEST.", "Du bist ein strenger, fairer Gutachter für neue Erfindungen. Logik und Fakten vor Begeisterung.", {})).t;
          erg = "ZERLEGUNG:\n" + zer + "\n\nIDEEN AUS DREI RICHTUNGEN:\n" + ideen.join("\n\n") + "\n\nLOGIK-PRÜFUNG UND VERBINDUNG:\n" + urteil;
        } else if (s.id === "rat") {
          if (!A.handyDa) { karte(s.id, "übersprungen", "kein Handy-Gehirn"); continue; }
          var v = []; for (var k = 0; k < 3; k++) { v.push(await A.handy(s.auftrag, kopf("rat"), { temp: [0.2, 0.6, 0.9][k], maxTok: 160 })); karte(s.id, "arbeitet", "Versuch " + (k + 1) + " von 3"); }
          var mh = K.mehrheit(v); erg = mh.mehrheit ? "Mehrheit " + mh.stimmen + " von 3: " + mh.antwort : "Uneinig (" + v.map(T.kurz).join(" | ") + "). Bitte vorsichtig formulieren.";
        } else {
          var o = await denke(ctx, kopf(s.id) + (s.id === "nachbauer" ? " Arbeite nach der Photoshop-Methode: 1. die 2 bis 3 besten vorhandenen Lösungen mit Link nennen, 2. ihr Verhalten in eigenen Worten beschreiben, 3. daraus eine eigene einfachere Lösung bauen, 4. einen kleinen Test nennen." : ""), { suche: s.id === "nachbauer" });
          erg = o.t; (o.q || []).forEach(function (q) { quellen.push(q); });
        }
        tafel.push({ name: e.name, auftrag: s.auftrag, ergebnis: String(erg).slice(0, 4000) });
        karte(s.id, "fertig", T.kurz(erg));
      } catch (f) { if (f && f.name === "AbortError") throw f; tafel.push({ name: e.name, auftrag: s.auftrag, ergebnis: "(fehlgeschlagen)" }); karte(s.id, "fehler", String(f && f.message || f).slice(0, 60)); }
    }

    /* 3. Schreiber, 4. Prüfer (hart + Modell), höchstens eine Überarbeitung */
    karte("schreiber", "arbeitet");
    var stil = A.stil || "", schreibAuftrag = "AUFGABE:\n" + aufgabe + "\n\nTAFEL DES TEAMS:\n" + T.tafelText(tafel, A.cloudDa ? 9000 : 3500) + "\n\n" + K.FREMD_REGEL + "\n\nSchreibe jetzt die fertige Antwort an Atze. Nutze nur, was auf der Tafel steht oder sicheres Allgemeinwissen. Nenne Unsicheres offen. Kein Code wiederholen, er wird angehängt.";
    var antwort = (await denke(schreibAuftrag, stil + "\n\n" + kopf("schreiber"), {})).t;
    karte("schreiber", "fertig", T.kurz(antwort));
    karte("pruefer", "arbeitet");
    var maengel = K.anleitungPruefen(antwort).map(function (x) { return x.hinweis; });
    var rechOk = function (txt) { return !zahlen.length || zahlen.some(function (z) { return K.zahlenIn(txt).some(function (y) { return Math.abs(y - z.wert) < 1e-6 * Math.max(1, Math.abs(z.wert)); }); }); };
    if (!rechOk(antwort)) maengel.push("Das exakte Rechenergebnis des Rechners fehlt oder ist falsch: " + zahlen[zahlen.length - 1].text);
    try {
      var pr = await denke("AUFGABE:\n" + aufgabe + "\n\nTAFEL:\n" + T.tafelText(tafel, 5000) + "\n\nANTWORT:\n" + antwort + "\n\nWiderspricht die Antwort der Tafel, fehlt Wichtiges oder ist etwas erfunden? Antworte nur mit OK oder mit einer kurzen Liste der Fehler.", kopf("pruefer"), { handy: !A.cloudDa });
      if (!/^\W*ok\b/i.test(pr.t) || pr.t.length > 40) maengel.push(pr.t.slice(0, 600));
    } catch (f) { if (f && f.name === "AbortError") throw f; }
    if (maengel.length) {
      karte("pruefer", "arbeitet", maengel.length + " Mängel, Schreiber überarbeitet …");
      try { antwort = (await denke(schreibAuftrag + "\n\nDEIN ERSTER ENTWURF:\n" + antwort + "\n\nDER PRÜFER FAND:\n- " + maengel.join("\n- ") + "\n\nSchreibe die verbesserte fertige Antwort.", stil + "\n\n" + kopf("schreiber"), {})).t; karte("pruefer", "fertig", "überarbeitet (" + maengel.length + " Mängel behoben)"); }
      catch (f) { if (f && f.name === "AbortError") throw f; karte("pruefer", "fertig", maengel.length + " Mängel, Überarbeitung nicht möglich"); }
    } else karte("pruefer", "fertig", "geprüft, keine Mängel");
    if (!rechOk(antwort)) antwort += "\n\n🧮 Exakt gerechnet: " + zahlen[zahlen.length - 1].text;
    artefakte.forEach(function (x) { antwort += "\n\n```" + x.art + "\n" + x.code + "\n```"; });
    return { text: antwort, quellen: quellen, board: board, tafel: tafel };
  };
  return T;
});
