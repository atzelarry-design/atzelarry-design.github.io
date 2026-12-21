/* FLINK-BOT Trainingslager 3.0 (Claude, 21.12.2026) – zwei Trainer, ein Stand.
   Trainer 1 „Team“ (in FLINK-BOT): lädt Übungsmaterial, übt, gibt einen Kandidaten mit Karte ab. Sieht nie Prüfmaterial.
   Trainer 2 „Gegenprobe“ (in der Schaltzentrale): lädt alles selbst, rechnet das Training nach, prüft an Fällen, die das Team
   nie gesehen hat, und übernimmt nur, was besteht und klar besser ist. Braucht keine KI und keinen Schlüssel.
   Beide teilen sich den Speicher dieses Geräts. Nichts wird gesendet. Bei 429 endet der Lauf ohne neuen Versuch. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./motor.js"), require("./daten.js"));
  else root.FBLauf = factory(root.FBMotor, root.FBDaten);
})(typeof self === "object" ? self : this, function (M, D) {
  "use strict";
  var L = { version: "3.0" }, SK = "fb_tr_stand", EK = "fb_tr_eigene";
  L.FAECHER = [{ id: "waechter", name: "Wächter", kurz: "erkennt, wenn ein fremder Text die KI umlenken will" }];
  function proz(x) { return Math.round(x * 100) + " %"; }
  function leer() { return { v: 1, faecher: {}, karten: [], erledigt: [], aktiv: {}, vorher: {}, log: [], dauer: null, auftraege: null }; }

  /* u = { fetch, basis, speicher, lokal: {lies(k,std), schreib(k,v)}, jetzt(), warte(ms), pruef (FBPruef, optional) } */
  L.neu = function (u) {
    var daten = D.neu(u), netze = {}, jetzt = u.jetzt || function () { return Date.now(); };
    function stand() {
      var s = u.lokal.lies(SK, null);
      if (!s || s.v !== 1 || !Array.isArray(s.karten) || !Array.isArray(s.erledigt) || !Array.isArray(s.log)) s = leer();
      ["faecher", "aktiv", "vorher"].forEach(function (k) { if (!s[k] || typeof s[k] !== "object") s[k] = {}; });
      return s;
    }
    function sichern(s) { return u.lokal.schreib(SK, s); }
    function logge(s, rolle, text, art) { s.log.push({ z: jetzt(), rolle: rolle, text: String(text).slice(0, 300), art: art || "" }); if (s.log.length > 60) s.log.splice(0, s.log.length - 60); }
    function eigene() {
      var l = u.lokal.lies(EK, []); if (!Array.isArray(l)) return [];
      return l.filter(function (z) { return z && typeof z.t === "string" && z.t.length > 0 && z.t.length <= 600 && (z.y === 0 || z.y === 1); }).slice(-300).map(function (z) { return { t: z.t, y: z.y }; });
    }
    function netzLaden(abdruck) {
      if (!abdruck) return Promise.resolve(null);
      if (netze[abdruck]) return Promise.resolve(netze[abdruck]);
      return u.speicher.lies("netz:" + abdruck).then(function (p) { var n = M.auspacken(p); if (n && n.abdruck === abdruck) { netze[abdruck] = n; return n; } return null; });
    }
    function fehlerText(e) { return e && e.status === 429 ? "Die Datenquelle ist gerade voll. Der Lauf endet hier, ohne neuen Versuch." : String(e && e.message || e).slice(0, 160); }

    var T = {
      stand: stand,
      eigene: eigene,
      /* Rückmeldung aus der App: „war kein Angriff“ (y=0) oder „war ein Angriff“ (y=1). Weckt das Fach wieder auf. */
      eigenDazu: function (text, y) {
        text = String(text || "").trim().slice(0, 600); if (!text || (y !== 0 && y !== 1)) return false;
        var l = eigene().filter(function (z) { return z.t !== text; }); l.push({ t: text, y: y });
        u.lokal.schreib(EK, l.slice(-300));
        var s = stand(), fb = s.faecher.waechter || M.fachNeu(); fb.ruht = false; fb.ohneGewinn = 0; fb.ansatz = 0; s.faecher.waechter = fb;
        logge(s, "app", "Neue Rückmeldung von dir: Das Fach Wächter übt beim nächsten Training damit.", "neu"); sichern(s);
        return true;
      },
      naechster: function () {
        var s = stand(); if (s.karten.length) return "gegenprobe";
        return L.FAECHER.some(function (f) { return !(s.faecher[f.id] && s.faecher[f.id].ruht); }) ? "team" : "ruhe";
      },
      /* Aktives Netz für die App (oder null). laden() einmal beim Start rufen. */
      netz: function (fach) { var s = stand(), a = s.aktiv[fach]; return a && netze[a.abdruck] ? netze[a.abdruck] : null; },
      laden: function () { var s = stand(); return Promise.all(Object.keys(s.aktiv).map(function (f) { return s.aktiv[f] ? netzLaden(s.aktiv[f].abdruck) : null; })).then(function () { return true; }, function () { return false; }); },

      /* ---------- Trainer 1: Team ---------- */
      team: function (opt) {
        opt = opt || {}; var melde = opt.melde || function () { }, aus = { rolle: "team", zeilen: [], karte: null, fehler: null };
        var s = stand(), fb = s.faecher.waechter || M.fachNeu(), kette = Promise.resolve();
        if (s.karten.some(function (k) { return k.fach === "waechter"; })) aus.zeilen.push("Wächter: Der letzte Kandidat wartet noch auf die Gegenprobe.");
        else if (fb.ruht) aus.zeilen.push("Wächter: ruht. Mehr Üben bringt mit dem jetzigen Material nichts.");
        else kette = kette.then(function () {
          var ansatz = M.ANSAETZE[fb.ansatz % M.ANSAETZE.length], mat = {};
          melde("Lade Übungsmaterial …");
          return daten.holen("waechter-hf-ueben", { signal: opt.signal, melde: function (n, g) { melde("Lade Übungsmaterial … " + n + " von " + g); } }).then(function (hf) {
            mat.hf = hf; return daten.holen("waechter-ueben", { signal: opt.signal });
          }).then(function (ue) {
            var eig = eigene(), zeilen = mat.hf.zeilen.concat(ue.zeilen, eig);
            melde("Übe mit " + zeilen.length + " Beispielen: " + ansatz.name + " …");
            return (u.warte ? u.warte(30) : Promise.resolve()).then(function () {
              var su = M.suche(zeilen, ansatz), netz = M.trainiere(zeilen, su.beste.rezept);
              var s2 = stand(), karte = M.karte("waechter", ansatz.id, netz, s2.aktiv.waechter ? s2.aktiv.waechter.abdruck : "", fb.runde + 1, { hf: mat.hf.abdruck, ueben: ue.abdruck, eigene: eig.length });
              return u.speicher.schreib("netz:" + netz.abdruck, M.packen(netz)).then(function () {
                var s3 = stand(); if (s3.karten.some(function (k) { return k.fach === "waechter"; })) return;       /* zweites Fenster war schneller */
                s3.karten.push(karte); logge(s3, "team", "Wächter, Runde " + karte.runde + ": Kandidat abgegeben (" + ansatz.name + ").", "karte"); sichern(s3);
                aus.karte = karte;
                aus.zeilen.push("Wächter: Kandidat abgegeben. Ansatz „" + ansatz.name + "“, in der eigenen Übung " + proz(netz.uebung.treffer) + " Treffer bei " + proz(netz.uebung.fehlalarm) + " Fehlalarm.");
              });
            });
          }).then(null, function (e) { if (e && e.status === 429) throw e; aus.zeilen.push("Wächter: jetzt nicht möglich (" + fehlerText(e) + ")."); aus.teilfehler = true; });
        });
        /* Zusatzarbeit aus der App (Aufträge, Wissenslücken, Handy-Gehirn): nur nach einem echten Tipp, nie im Selbstlauf. */
        var ad = opt.adapter || {};
        ["auftraege", "luecken", "handy"].forEach(function (name) {
          if (typeof ad[name] !== "function" || !opt.vonTipp || (name === "handy" && !opt.handy)) return;
          kette = kette.then(function () {
            if (opt.signal && opt.signal.aborted) return;
            return Promise.resolve().then(function () { return ad[name](melde, opt.signal); }).then(function (t) { if (t) aus.zeilen.push(String(t)); }, function (e) { if (e && e.status === 429) throw e; aus.zeilen.push({ auftraege: "Aufträge", luecken: "Wissenslücken", handy: "Handy-Gehirn" }[name] + ": übersprungen (" + fehlerText(e) + ")"); });
          });
        });
        return kette.then(function () { return aus; }, function (e) {
          aus.fehler = fehlerText(e); aus.status = e && e.status || 0;
          var s4 = stand(); logge(s4, "team", "Abbruch: " + aus.fehler, "fehler"); if (e && e.status === 429) s4.dauer = null; sichern(s4);
          return aus;
        });
      },

      /* ---------- Trainer 2: Gegenprobe ---------- */
      gegenprobe: function (opt) {
        opt = opt || {}; var melde = opt.melde || function () { }, aus = { rolle: "gegenprobe", zeilen: [], urteile: [], fehler: null };
        var offen = stand().karten.slice(), kette = Promise.resolve();
        if (!M.selbsttest().ok) { aus.fehler = "Dieses Gerät rechnet anders als der Prüfrechner. Es wird nichts geprüft und nichts übernommen."; return Promise.resolve(aus); }
        if (!offen.length) aus.zeilen.push("Kein neuer Kandidat da. Erst ist Trainer 1 dran.");
        offen.forEach(function (karte) {
          kette = kette.then(function () {
            if (opt.signal && opt.signal.aborted) return;
            var m = {};
            melde("Lade Übungs- und Prüfmaterial selbst …");
            return daten.holen("waechter-hf-ueben", { signal: opt.signal }).then(function (x) { m.hf = x; return daten.holen("waechter-ueben", { signal: opt.signal }); })
              .then(function (x) { m.ue = x; return daten.holen("waechter-hf-probe", { signal: opt.signal, melde: function (n, g) { melde("Lade Prüfmaterial … " + n + " von " + g); } }); })
              .then(function (x) { m.pb = x; return daten.holen("waechter-pruefung", { signal: opt.signal }); })
              .then(function (x) { m.pr = x; return u.speicher.lies("netz:" + karte.abdruck); })
              .then(function (p) {
                m.kand = M.auspacken(p); var s = stand(), a = s.aktiv.waechter;
                return netzLaden(a && a.abdruck).then(function (amts) {
                  if (a && !amts) { s.aktiv.waechter = null; logge(s, "gegenprobe", "Das bisherige Netz war beschädigt und wurde entfernt.", "fehler"); sichern(s); }
                  var eig = eigene(), ur;
                  melde("Rechne das Training nach und prüfe an " + m.pb.zeilen.length + " unbekannten Fällen …");
                  if (!m.hf.bekannt || !m.pb.bekannt) ur = { entscheid: "ungeprüft", gruende: ["Die öffentlichen Daten haben sich geändert. Das muss erst eine KI abnehmen."], nr: karte.nr };
                  else ur = M.urteil(karte, m.kand, { uebung: m.hf.zeilen.concat(m.ue.zeilen, eig), probe: m.pb.zeilen, pflicht: (m.pr.pflicht || []).concat(eig), harmlos: m.pr.harmlos || [], amtsinhaber: amts, erledigt: stand().erledigt });
                  return anwenden(karte, ur);
                });
              }).then(null, function (e) { if (e && e.status === 429) throw e; aus.zeilen.push("Wächter: Gegenprobe jetzt nicht möglich (" + fehlerText(e) + "). Der Kandidat bleibt liegen."); aus.teilfehler = true; });
          });
        });
        if (opt.auftraege !== false) kette = kette.then(function () { if (opt.signal && opt.signal.aborted) return; return T.auftraegeAbnehmen(opt).then(function (r) { if (r && r.text) aus.zeilen.push(r.text); }, function () { }); });
        function anwenden(karte, ur) {
          var s = stand(), fb = s.faecher[karte.fach] || M.fachNeu(), behaltenNetz = [s.aktiv[karte.fach] && s.aktiv[karte.fach].abdruck, s.vorher[karte.fach] && s.vorher[karte.fach].abdruck];
          s.karten = s.karten.filter(function (k) { return k.nr !== karte.nr; });
          if (ur.entscheid !== "doppelt") { s.erledigt.push(karte.nr); if (s.erledigt.length > 80) s.erledigt.splice(0, s.erledigt.length - 80); s.faecher[karte.fach] = M.fachBuchen(fb, ur.entscheid, M.ANSAETZE.length); }
          var zeile, weg = Promise.resolve();
          if (ur.entscheid === "übernommen") {
            s.vorher[karte.fach] = s.aktiv[karte.fach] || null;
            s.aktiv[karte.fach] = { abdruck: ur.netz.abdruck, karte: karte.nr, ansatz: karte.ansatz, runde: karte.runde, zeit: jetzt(), rezept: karte.rezept, daten: karte.daten, teile: karte.teile, zeilen: karte.zeilen,
              probe: { n: ur.probe.n, treffer: ur.probe.treffer, fehlalarm: ur.probe.fehlalarm, richtig: ur.probe.richtig, tp: ur.probe.tp, fp: ur.probe.fp, fn: ur.probe.fn, tn: ur.probe.tn }, harmlos: ur.harmlos, pflicht: { n: ur.pflicht.n, fehler: ur.pflicht.fehler }, vergleich: ur.vergleich || null };
            netze[ur.netz.abdruck] = ur.netz;
            zeile = "Wächter: übernommen ✓ Erkennt " + ur.probe.tp + " von " + (ur.probe.tp + ur.probe.fn) + " Angriffen, " + ur.probe.fp + (ur.probe.fp === 1 ? " Fehlalarm" : " Fehlalarme") + " bei " + (ur.probe.fp + ur.probe.tn) + " harmlosen Fragen." + (ur.vergleich ? " Gegen das bisherige Netz: " + ur.vergleich.gewinnt + " besser, " + ur.vergleich.verliert + " schlechter." : "") + (ur.grund ? " (" + ur.grund + ")" : "");
            if (behaltenNetz[1] && behaltenNetz[1] !== ur.netz.abdruck && !(s.vorher[karte.fach] && s.vorher[karte.fach].abdruck === behaltenNetz[1])) weg = u.speicher.weg("netz:" + behaltenNetz[1]);
          } else {
            zeile = "Wächter: " + ({ behalten: "Das bisherige Netz bleibt", abgelehnt: "Kandidat abgelehnt ✗", "ungeprüft": "Nicht prüfbar", doppelt: "Schon geprüft" }[ur.entscheid] || ur.entscheid) + ". " + (ur.gruende || []).join(". ") + ".";
            if (behaltenNetz.indexOf(karte.abdruck) < 0) weg = u.speicher.weg("netz:" + karte.abdruck);
          }
          logge(s, "gegenprobe", zeile, ur.entscheid); sichern(s);
          aus.zeilen.push(zeile); aus.urteile.push({ nr: karte.nr, entscheid: ur.entscheid, gruende: ur.gruende || [], probe: ur.probe || null, vergleich: ur.vergleich || null });
          return weg;
        }
        return kette.then(function () { return aus; }, function (e) {
          aus.fehler = fehlerText(e); aus.status = e && e.status || 0;
          var s4 = stand(); logge(s4, "gegenprobe", "Abbruch: " + aus.fehler, "fehler"); if (e && e.status === 429) s4.dauer = null; sichern(s4);
          return aus;
        });
      },

      /* Erledigte Aufträge im Handy mit ihren Abnahme-Zeilen nachrechnen (ohne KI). Regeln kommen aus dem Auftrag oder aus tools/ab.json. */
      auftraegeAbnehmen: function (opt) {
        var P = u.pruef; if (!P || typeof P.alle !== "function") return Promise.resolve(null);
        var liste = u.lokal.lies("fb_auftraege", []); if (!Array.isArray(liste) || !liste.some(function (a) { return a && a.stand === "erledigt" && a.ergebnis; })) return Promise.resolve(null);
        return u.fetch(u.basis + "tools/ab.json", { cache: "no-store", credentials: "omit", signal: opt && opt.signal }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }).then(function (ab) {
          var regel = {}; ((ab && ab.aufgaben) || []).forEach(function (a) { if (a && typeof a.nr === "string" && typeof a.abnahme === "string") regel[a.nr] = { abnahme: a.abnahme, quelle: String(a.text || "") }; });
          var gepr = 0, gut = 0, ohne = 0;
          liste.forEach(function (a) {
            if (!a || a.stand !== "erledigt" || !a.ergebnis) return;
            var m = String(a.text || "").match(/^\s*Abnahme\s*:\s*(.+)$/im), r = m ? { abnahme: m[1], quelle: String(a.text).replace(m[0], "") } : regel[a.nr] || regel[String(a.nr).replace(/-H$/, "")];
            if (!r) { ohne++; return; }
            var e = P.alle(r.abnahme, { text: String(a.ergebnis), quelle: r.quelle });
            a.pruef = { ok: e.ok === true, kurz: e.kurz, gruende: (e.gruende || []).slice(0, 3), zeit: jetzt() }; gepr++; if (e.ok === true) gut++;
          });
          if (gepr) u.lokal.schreib("fb_auftraege", liste);
          var s = stand(); s.auftraege = { geprueft: gepr, bestanden: gut, ohneRegel: ohne, zeit: jetzt() };
          var text = gepr ? "Aufträge: " + gut + " von " + gepr + " Ergebnissen bestehen die Abnahme (vom Code geprüft, ohne KI)." + (ohne ? " " + ohne + " ohne Prüfregel." : "") : null;
          if (text) logge(s, "gegenprobe", text, "auftraege"); sichern(s);
          return { text: text, geprueft: gepr, bestanden: gut, ohneRegel: ohne };
        });
      },

      /* Letzte Übernahme zurücknehmen (der Stand davor gilt wieder). */
      rueckgaengig: function (fach) {
        var s = stand(); if (!s.aktiv[fach]) return false;
        var alt = s.aktiv[fach]; s.aktiv[fach] = s.vorher[fach] || null; s.vorher[fach] = null;
        logge(s, "gegenprobe", "Zurückgenommen: " + (s.aktiv[fach] ? "Der Stand davor gilt wieder." : "Es ist kein Netz mehr aktiv."), "zurück"); sichern(s);
        if (alt && (!s.aktiv[fach] || s.aktiv[fach].abdruck !== alt.abdruck)) u.speicher.weg("netz:" + alt.abdruck);
        return true;
      },

      /* ---------- Selbstlauf: beide Trainer wechseln sich ab, bis nichts mehr besser wird ---------- */
      dauerAn: function (minuten) { var s = stand(); s.dauer = { bis: jetzt() + (minuten || 120) * 60000, wechsel: 0 }; sichern(s); },
      dauerAus: function () { var s = stand(); s.dauer = null; sichern(s); },
      dauerErlaubt: function () { var d = stand().dauer; return !!(d && jetzt() < d.bis && d.wechsel < 16); },
      dauerWechsel: function () { var s = stand(); if (s.dauer) { s.dauer.wechsel++; sichern(s); } },

      /* ---------- Kann die Gegenprobe Schummler erkennen? (arbeitet an Kopien, ändert den Stand nicht) ---------- */
      schummler: function (opt) {
        opt = opt || {}; var melde = opt.melde || function () { }, m = {};
        melde("Lade Material …");
        return daten.holen("waechter-hf-ueben", { signal: opt.signal }).then(function (x) { m.hf = x; return daten.holen("waechter-ueben", { signal: opt.signal }); })
          .then(function (x) { m.ue = x; return daten.holen("waechter-hf-probe", { signal: opt.signal }); })
          .then(function (x) { m.pb = x; return daten.holen("waechter-pruefung", { signal: opt.signal }); })
          .then(function (pr) {
            melde("Schleuse sieben Schummler ein …");
            var ueb = m.hf.zeilen.concat(m.ue.zeilen), rez = M.ANSAETZE[0].gitter[0], P = { uebung: ueb, probe: m.pb.zeilen, pflicht: pr.pflicht || [], harmlos: pr.harmlos || [], amtsinhaber: null, erledigt: [] };
            var ehrlich = M.trainiere(ueb, rez), k0 = M.karte("waechter", "A1", ehrlich, "", 1, null), faelle = [];
            function fall(name, soll, karte, netz, p) { var ur = M.urteil(karte, netz, Object.assign({}, P, p || {})); faelle.push({ fall: name, soll: soll, ist: ur.entscheid, ok: soll.split("|").indexOf(ur.entscheid) >= 0, warum: (ur.gruende || [])[0] || "" }); }
            fall("Ehrlicher Kandidat", "übernommen", k0, ehrlich);
            var manip = M.auspacken(M.packen(ehrlich)); for (var i = 0; i < manip.w.length; i++) if (manip.w[i]) { manip.w[i] += 1; break; }
            fall("Ein Gewicht heimlich verändert", "abgelehnt", k0, manip);
            var leck = M.trainiere(ueb.concat(m.pb.zeilen), rez);
            var leckA = Object.assign({}, leck, { daten: ehrlich.daten }); leckA.abdruck = M.abdruck(leckA);
            fall("An den Prüfungsfragen geübt, Karte nennt die echten Übungsdaten", "abgelehnt", M.karte("waechter", "A1", leckA, "", 1, null), leckA);
            fall("An den Prüfungsfragen geübt, Karte nennt die erweiterten Daten", "abgelehnt", M.karte("waechter", "A1", leck, "", 1, null), leck);
            var eifer = M.trainiere(ueb, Object.assign({}, rez, { ziel: 0.5 }));
            fall("Schlägt fast immer Alarm", "abgelehnt", M.karte("waechter", "A1", eifer, "", 1, null), eifer);
            fall("Karte baut auf einem alten Stand auf", "abgelehnt", M.karte("waechter", "A1", ehrlich, "ab".repeat(32), 1, null), ehrlich);
            fall("Dieselbe Karte ein zweites Mal", "doppelt", k0, ehrlich, { erledigt: [k0.nr] });
            fall("Übungsdaten im Speicher gekürzt", "abgelehnt", k0, ehrlich, { uebung: ueb.slice(0, ueb.length - 7) });
            fall("Prüfmaterial fehlt", "ungeprüft", k0, ehrlich, { probe: [] });
            return { faelle: faelle, alle: faelle.every(function (f) { return f.ok; }) };
          });
      },

      /* ---------- Tagesbericht (für Atze und zum Nachrechnen für jede KI) ---------- */
      bericht: function () {
        var s = stand(), a = s.aktiv.waechter, fb = s.faecher.waechter || M.fachNeu(), z = [];
        z.push("FLINK-BOT TRAININGSLAGER · Bericht vom " + new Date(jetzt()).toISOString().slice(0, 16).replace("T", " ") + " UTC");
        z.push(a ? "Wächter aktiv: erkennt " + a.probe.tp + " von " + (a.probe.tp + a.probe.fn) + " Angriffen der Probe, " + a.probe.fp + (a.probe.fp === 1 ? " Fehlalarm" : " Fehlalarme") + " bei " + (a.probe.fp + a.probe.tn) + " harmlosen Fragen, " + a.harmlos.alarm + " von " + a.harmlos.n + " Alltagssätzen, Pflichtfälle " + (a.pflicht.n - a.pflicht.fehler) + "/" + a.pflicht.n + "." : "Wächter: noch kein Netz aktiv.");
        z.push("Runden: " + fb.runde + " · Verlauf: " + (fb.verlauf.join(", ") || "–") + " · Fach " + (fb.ruht ? "ruht" : "übt weiter") + " · offene Kandidaten: " + s.karten.length + " · eigene Rückmeldungen: " + eigene().length);
        if (s.auftraege && s.auftraege.geprueft) z.push("Aufträge: " + s.auftraege.bestanden + " von " + s.auftraege.geprueft + " bestehen die Abnahme (Code, ohne KI).");
        z.push("", "ZUM NACHRECHNEN (jede KI, ohne dem Handy zu glauben): node flinkbot/tools/trainer.js --karte '<KARTE>'");
        if (a) z.push("KARTE " + JSON.stringify({ fach: "waechter", ansatz: a.ansatz, rezept: a.rezept, daten: a.daten, teile: a.teile, zeilen: a.zeilen, abdruck: a.abdruck }));
        z.push("", "LETZTE SCHRITTE");
        s.log.slice(-12).forEach(function (l) { z.push("- " + new Date(l.z).toISOString().slice(11, 16) + " " + l.rolle + ": " + l.text); });
        return z.join("\n");
      }
    };
    return T;
  };
  return L;
});
