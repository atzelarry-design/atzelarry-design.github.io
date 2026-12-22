/* Ein Update-Knopf (Atze, 22.12.2026: „Ich will einfach einen Update-Knopf.“). Ein Tipp erledigt alles, wofür man früher zwischen FLINK-BOT und der
   Schaltzentrale wechseln musste: neue Programm-Fassung holen, üben (Trainer 1), nachprüfen (Trainer 2, die Gegenprobe) und nur Besseres übernehmen.
   Die Regeln der beiden Trainer bleiben, wie sie sind (trainer/lauf.js): Der Übende sieht keine Prüffälle, übernommen wird nur, was die Gegenprobe besteht. */
(function (root) {
  "use strict";
  var U = {};
  /* Reiner Ablauf, ohne Browser prüfbar. T ist das Trainingslager (team, gegenprobe, naechster), o.melde zeigt den Stand. */
  U.runden = async function (T, o) {
    o = o || {}; var log = [], letzter = "", melde = o.melde || function () {};
    for (var i = 0; i < (o.max || 6); i++) {
      var n = T.naechster(); if (n !== "team" && n !== "gegenprobe") break;
      if (n === letzter) break; /* derselbe Schritt zweimal hintereinander: Es geht gerade nicht weiter */
      letzter = n; melde(n === "team" ? "Übt mit neuem Material" : "Prüft nach, ob es wirklich besser ist");
      var r = await (n === "team" ? T.team(Object.assign({}, o, { handy: !!o.handy && !log.length })) : T.gegenprobe(o));
      if (o.signal && o.signal.aborted) return { log: log, stopp: true };
      if (!r || r.fehler) return { log: log, fehler: (r && r.fehler) || "keine Antwort vom Trainingslager" };
      log.push({ wer: n, zeilen: (r.zeilen || []).map(String) }); if (r.teilfehler) break;
    }
    return { log: log, ruhe: T.naechster() === "ruhe" };
  };
  U.bericht = function (e, neu) {
    var z = [neu === true ? "Neue Programm-Fassung gefunden. Sie wird gleich geladen." : neu === false ? "Das Programm ist auf dem neuesten Stand." : "Ob es eine neue Programm-Fassung gibt, ließ sich gerade nicht prüfen."];
    (e.log || []).forEach(function (l) { z.push((l.wer === "team" ? "Geübt: " : "Nachgeprüft: ") + (l.zeilen.join(" ") || "nichts zu tun")); });
    if (e.stopp) z.push("Angehalten."); else if (e.fehler) z.push("Nicht fertig geworden: " + e.fehler); else if (e.ruhe) z.push("Fertig. Mit dem jetzigen Material wird nichts mehr besser."); else z.push("Fertig für jetzt.");
    return z.join("\n\n");
  };
  U.fassung = function (swText) { var m = String(swText || "").match(/flinkbot-v(\d+)/); return m ? +m[1] : 0; };
  if (typeof module === "object" && module.exports) module.exports = U; else root.FBUpdate = U;
})(typeof window !== "undefined" ? window : globalThis);

if (typeof document !== "undefined") {
  var UPDATE = { laeuft: null, fassung: null };
  var updateHol = function () { return fetch("sw.js?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(FBUpdate.fassung, function () { return 0; }); };
  /* Beim Start merken, welche Fassung geladen ist */
  updateHol().then(function (n) { UPDATE.fassung = n || null; });
  var update = function (auf) { if (typeof seite === "function") seite(false); if (typeof dsZu === "function") dsZu(); $("ov_update").classList.toggle("offen", !!auf); if (auf && !UPDATE.laeuft) { $("up_status").textContent = "Ein Tipp: FLINK-BOT holt die neueste Fassung, übt, prüft nach und behält nur, was wirklich besser ist."; $("up_knopf").textContent = "Update starten"; } };
  var updateLos = function () {
    if (UPDATE.laeuft) { UPDATE.laeuft.abort(); return; }
    var ctl = UPDATE.laeuft = new AbortController(), st = $("up_status"), kn = $("up_knopf"), sagt = function (t) { st.textContent = t + " …"; };
    kn.textContent = "Anhalten"; sagt("Sucht die neueste Fassung");
    var neu = null, ende = function (text) { UPDATE.laeuft = null; kn.textContent = "Update starten"; st.textContent = text; if (window.WAECHTER && WAECHTER.laden) try { WAECHTER.laden(); } catch (e) { } };
    return updateHol().then(function (n) {
      neu = !n || !UPDATE.fassung ? null : n > UPDATE.fassung;
      try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }, function () { }); } catch (e) { }
      if (!window.FBLauf || !window.FBDaten) return { log: [], fehler: "Das Trainingslager ist nicht geladen" };
      var T = FBLauf.neu({ fetch: function (a, b) { return fetch(a, b); }, basis: new URL("./", document.baseURI).href, speicher: FBDaten.speicher(window.indexedDB), lokal: { lies: lies, schreib: schreib }, pruef: window.FBPruef });
      return FBUpdate.runden(T, { melde: sagt, signal: ctl.signal, vonTipp: true, adapter: typeof trainerAdapter === "function" ? trainerAdapter() : null, handy: typeof eigenBereit === "function" && eigenBereit() });
    }).then(function (e) {
      ende(FBUpdate.bericht(e, neu));
      if (neu === true && !e.stopp) setTimeout(function () { location.reload(); }, 2500);
    }, function (f) { ende("Das Update hat nicht geklappt: " + String(f && f.message || f).slice(0, 160)); });
  };
}
