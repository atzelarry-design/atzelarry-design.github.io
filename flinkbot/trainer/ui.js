/* FLINK-BOT Trainingslager 3.0 – Bedienfeld für beide Apps (Claude, 21.12.2026).
   FBTrainerUI.zeige(element, { rolle: "team" | "gegenprobe", andere: Adresse der anderen App, basis: Adresse von flinkbot/, adapter })
   Ein großer Knopf. Er tut immer den nächsten sinnvollen Schritt: üben, prüfen oder zur anderen App wechseln.
   Nichts hier sendet Nutzerdaten. Geladen wird nur öffentliches Übungsmaterial (GET). */
(function (root) {
  "use strict";
  var M = root.FBMotor, D = root.FBDaten, L = root.FBLauf, U = { version: "3.1" };
  /* Kurzbeschreibung des Geräts für den Bericht (Beleg „läuft auf dem iPhone“). Kein Name, keine Kennung. */
  function geraet() {
    var a = String((root.navigator && root.navigator.userAgent) || ""), m = a.match(/(iPhone|iPad)[^)]*OS (\d+)[_.](\d+)/);
    if (m) return m[1] + ", iOS " + m[2] + "." + m[3] + (/CriOS/.test(a) ? ", Chrome" : /FxiOS/.test(a) ? ", Firefox" : "");
    if (/Android/.test(a)) return "Android";
    return /Mac OS X/.test(a) ? "Mac" : /Windows/.test(a) ? "Windows" : /Linux/.test(a) ? "Linux" : "unbekannt";
  }
  function lies(k, std) { try { var v = localStorage.getItem(k); return v === null ? std : JSON.parse(v); } catch (e) { return std; } }
  function schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var CSS = ".tr{font:16px/1.45 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:var(--t,#f4efe9)}" +
    ".tr *{box-sizing:border-box}.tr-kopf{display:flex;align-items:baseline;gap:8px;margin:2px 0 6px}.tr-nr{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:var(--a,#ffd23f);font-weight:700}" +
    ".tr-kopf b{font-size:21px}.tr-zweck{color:var(--m,#a59a8e);margin:0 0 14px;font-size:15px}" +
    ".tr-fach{background:var(--k,#1f1b18);border:1px solid var(--r,#3a332d);border-radius:16px;padding:14px;margin:0 0 12px}" +
    ".tr-fz{display:flex;justify-content:space-between;gap:8px;align-items:center}.tr-fz b{font-size:17px}.tr-marke{font-size:12px;border-radius:99px;padding:3px 10px;background:var(--k2,#2a2521);color:var(--m,#a59a8e);white-space:nowrap}" +
    ".tr-marke.gut{background:rgba(119,230,186,.16);color:#77e6ba}.tr-marke.wart{background:rgba(255,210,63,.16);color:var(--a,#ffd23f)}" +
    ".tr-klein{color:var(--m,#a59a8e);font-size:14px;margin-top:6px}.tr-punkte{display:flex;gap:5px;margin-top:10px}.tr-punkte i{height:6px;flex:1;border-radius:9px;background:var(--k2,#2a2521)}.tr-punkte i.ja{background:#77e6ba}.tr-punkte i.nein{background:var(--m,#a59a8e)}.tr-punkte i.x{background:var(--f,#ff6b5e)}" +
    ".tr .tr-haupt{display:block;width:100%;min-height:64px;border:0;border-radius:18px;background:var(--a,#ffd23f);color:#14110f;font-family:inherit;font-weight:700;font-size:20px;line-height:1.2;padding:14px 16px;margin:4px 0 6px;touch-action:manipulation;cursor:pointer;text-align:center;text-decoration:none}" +
    ".tr .tr-haupt[disabled]{opacity:.45}.tr .tr-haupt.stopp{background:var(--k2,#2a2521);color:var(--f,#ff6b5e);border:1px solid var(--f,#ff6b5e)}.tr .tr-haupt small{display:block;font-family:inherit;font-weight:500;font-size:13px;line-height:1.3;opacity:.75;margin-top:4px}" +
    ".tr-status{min-height:24px;font-size:15px;margin:8px 2px;white-space:pre-wrap}.tr-status.f{color:var(--f,#ff6b5e)}.tr-erg{margin:8px 0}.tr-e{background:var(--k,#1f1b18);border-left:3px solid #77e6ba;border-radius:8px;padding:9px 11px;margin:6px 0;font-size:15px}.tr-e.n{border-left-color:var(--m,#a59a8e)}.tr-e.x{border-left-color:var(--f,#ff6b5e)}" +
    ".tr .tr-zeile{display:flex;gap:10px;align-items:flex-start;margin:14px 2px;font-size:15px;font-weight:400;color:var(--m,#a59a8e);text-transform:none;letter-spacing:0}.tr .tr-zeile input{width:22px;height:22px;margin:1px 0 0;flex:none;accent-color:var(--a,#ffd23f)}.tr .tr-zeile span{flex:1}" +
    ".tr-log{margin:14px 0 0;font-size:14px;color:var(--m,#a59a8e)}.tr-l{padding:6px 0;border-top:1px solid var(--r,#3a332d)}.tr-l b{color:var(--t,#f4efe9);font-weight:600}" +
    ".tr details{margin-top:16px}.tr summary{cursor:pointer;padding:10px 0;font-weight:600}.tr .tr-neben{display:block;width:100%;min-height:48px;border:1px solid var(--r,#3a332d);border-radius:14px;background:var(--k2,#2a2521);color:var(--t,#f4efe9);font-family:inherit;font-weight:600;font-size:16px;padding:10px 12px;margin:8px 0;cursor:pointer;text-align:left}" +
    ".tr-liste{margin:8px 0;font-size:14px}.tr-s{padding:7px 0;border-top:1px solid var(--r,#3a332d)}";
  function stil() { if (document.getElementById("tr_stil")) return; var s = document.createElement("style"); s.id = "tr_stil"; s.textContent = CSS; document.head.appendChild(s); }

  U.zeige = function (el, opt) {
    if (!el || !M || !D || !L) return null;
    stil(); opt = opt || {};
    var rolle = opt.rolle === "gegenprobe" ? "gegenprobe" : "team", istTeam = rolle === "team";
    var T = L.neu({ fetch: function (a, b) { return root.fetch(a, b); }, basis: opt.basis, speicher: D.speicher(root.indexedDB), lokal: { lies: lies, schreib: schreib }, pruef: root.FBPruef, geraet: geraet() });
    function lehrerDa() { return !!(istTeam && opt.adapter && typeof opt.adapter.lehrer === "function" && (!opt.adapter.lehrerDa || opt.adapter.lehrerDa())); }
    if (istTeam) T.lehrerMelden(lehrerDa());
    var laeuft = null, sperre = null, ergebnis = null, statusText = "", statusF = false, auto = null;
    el.innerHTML = '<div class="tr"><div class="tr-kopf"><span class="tr-nr">Trainer ' + (istTeam ? "1" : "2") + '</span><b>' + (istTeam ? "Team" : "Gegenprobe") + '</b></div>' +
      '<p class="tr-zweck">' + (istTeam ? "Lädt Übungsmaterial ins Handy, übt und gibt einen Kandidaten ab. Prüffragen sieht dieser Trainer nie." : "Rechnet das Training selbst nach und prüft an Fällen, die Trainer 1 nie gesehen hat. Übernimmt nur, was besteht und klar besser ist. Braucht keine KI und keinen Schlüssel.") + '</p>' +
      '<div class="tr-fach" data-tr="fach"></div><div class="tr-fach" data-tr="auf" hidden></div><div data-tr="knopf"></div><div class="tr-status" role="status" data-tr="status"></div><div class="tr-erg" data-tr="erg"></div>' +
      '<label class="tr-zeile"><input type="checkbox" data-tr="dauer"><span>Beide Trainer wechseln sich von selbst ab, bis nichts mehr besser wird. Lass das Handy dabei offen liegen.</span></label>' +
      (istTeam && opt.adapter && opt.adapter.handyDa && opt.adapter.handyDa() ? '<label class="tr-zeile"><input type="checkbox" data-tr="handy"><span>Auch das Gehirn im Handy üben lassen (10 bis 15 Minuten, am besten am Ladekabel).</span></label>' : '') +
      '<div class="tr-log" data-tr="log"></div><details><summary>Mehr</summary>' +
      (istTeam ? '' : '<button class="tr-neben" data-tr="schummler">🕵️ Kann die Gegenprobe Schummler erkennen?</button><div class="tr-liste" data-tr="schliste"></div>') +
      '<button class="tr-neben" data-tr="bericht">📋 Bericht kopieren (für Claude oder ChatGPT)</button><button class="tr-neben" data-tr="zurueck">↩️ Letzte Übernahme zurücknehmen</button>' +
      '<div class="tr-klein" data-tr="info"></div></details></div>';
    function q(n) { return el.querySelector('[data-tr="' + n + '"]'); }
    function melde(t, f) { statusText = t || ""; statusF = !!f; var s = q("status"); s.textContent = statusText; s.className = "tr-status" + (statusF ? " f" : ""); }
    function andereUrl(selbst) { return opt.andere + "#trainer" + (selbst ? "=auto" : ""); }

    function fachHtml() {
      var s = T.stand(), a = s.aktiv.waechter, fb = s.faecher.waechter || M.fachNeu(), wartet = s.karten.some(function (k) { return k.fach === "waechter"; });
      var marke = wartet ? ['wart', 'Kandidat wartet'] : fb.ruht ? ['', 'ruht'] : a ? ['gut', 'aktiv'] : ['', 'noch kein Netz'];
      var text = a ? "Erkennt " + a.probe.tp + " von " + (a.probe.tp + a.probe.fn) + " Umlenk-Versuchen aus der Probe, " + a.probe.fp + " Fehlalarm" + (a.probe.fp === 1 ? "" : "e") + " bei " + (a.probe.fp + a.probe.tn) + " harmlosen Fragen. Pflichtfälle " + (a.pflicht.n - a.pflicht.fehler) + " von " + a.pflicht.n + "."
        : "Der Wächter erkennt, wenn ein fremder Text (Webseite, Auftrag, eingefügte Antwort) die KI umlenken will. Nach dem ersten Training und der Gegenprobe schützt er mit." + (!istTeam && !fb.runde && !wartet ? " Tipp: Starte in FLINK-BOT und wechsle über den großen Knopf hierher. Nur dann teilen sich beide denselben Speicher." : "");
      var punkte = fb.verlauf.slice(-8).map(function (v) { return '<i class="' + (v === "übernommen" ? "ja" : v === "behalten" ? "nein" : "x") + '" title="' + esc(v) + '"></i>'; }).join("");
      return '<div class="tr-fz"><b>🛡 Wächter</b><span class="tr-marke ' + marke[0] + '">' + marke[1] + '</span></div><div class="tr-klein">' + esc(text) + '</div>' +
        (fb.runde ? '<div class="tr-punkte">' + punkte + '</div><div class="tr-klein">Runde ' + fb.runde + (fb.ruht ? " · " + ruhtText() : "") + (T.eigene().length ? " · " + T.eigene().length + (T.eigene().length === 1 ? " Rückmeldung" : " Rückmeldungen") + " von dir" : "") + '</div>' + materialHtml() : '');
    }
    function ruhtText() {
      var n = T.naechster(), li = T.lehrerInfo();
      if (n === "mehr") return "ruht, neues Material aus dem Internet wartet";
      if (n === "lehrer") return "ruht, der Lehrer kann neues Material schreiben";
      if (li.grund === "fertig") return "fertig: neues Material bringt nichts mehr";
      if (li.grund === "heute") return "ruht bis morgen (Lehrer hat heute genug geschrieben)";
      return "ruht, bis neues Material da ist";
    }
    function materialHtml() {
      var f = T.fundusInfo(), li = T.lehrerInfo(); if (!f.genutzt.length && !li.saetze) return "";
      return '<div class="tr-klein">Material: ' + f.genutzt.length + " von " + f.alle.length + " Quellen aus dem Internet" + (li.saetze ? " · " + li.saetze + " Sätze vom Lehrer" : "") + "</div>";
    }
    /* Zweite Karte: Fleißarbeit für andere KIs. FLINK-BOT erledigt die Aufträge, Trainer 2 rechnet die Abnahme-Zeilen nach. */
    function aufHtml() {
      var l = lies("fb_auftraege", []); if (!Array.isArray(l) || !l.length) return "";
      var erl = l.filter(function (a) { return a && a.stand === "erledigt"; }), off = l.filter(function (a) { return a && (a.stand === "offen" || a.stand === "arbeitet"); }).length;
      var gep = erl.filter(function (a) { return a.pruef; }), gut = gep.filter(function (a) { return a.pruef.ok; }).length, unge = erl.length - gep.length;
      var marke = gep.length ? [gut === gep.length ? "gut" : "wart", gut + " von " + gep.length + " bestehen"] : erl.length ? ["wart", "wartet auf Abnahme"] : ["", off + " offen"];
      return '<div class="tr-fz"><b>📒 Aufträge</b><span class="tr-marke ' + marke[0] + '">' + marke[1] + '</span></div><div class="tr-klein">' + esc("Arbeit, die Claude, ChatGPT oder Gemini abgegeben haben: " + erl.length + " erledigt, " + off + " offen." + (gep.length ? " Abnahme vom Code geprüft, ohne KI." : "") + (unge && gep.length ? " " + unge + " noch ungeprüft oder ohne Prüfregel." : "")) + '</div>';
    }
    function knopfHtml() {
      if (sperre) return '<button class="tr-haupt" disabled>' + esc(sperre) + '</button>';
      if (laeuft) return '<button class="tr-haupt stopp" data-tr="los">■ Stopp</button>';
      var n = T.naechster(), s = T.stand(), erste = !(s.faecher.waechter && s.faecher.waechter.runde) && !s.karten.length;
      if (istTeam) {
        if (n === "team") return '<button class="tr-haupt" data-tr="los">▶ ' + (erste ? "Training starten" : "Nächste Runde üben") + '<small>lädt Material und übt im Handy</small></button>';
        if (n === "gegenprobe") return '<a class="tr-haupt" data-tr="wechsel" href="' + esc(andereUrl(false)) + '">➡ Weiter zur Gegenprobe<small>öffnet die Schaltzentrale (Trainer 2)</small></a>';
        if (n === "mehr") return '<button class="tr-haupt" data-tr="los">▶ Neues Material aus dem Internet<small>lädt offene Übungsdaten und übt damit</small></button>';
        if (n === "lehrer") return lehrerDa() ? '<button class="tr-haupt" data-tr="los">▶ Neues Material vom Lehrer<small>dein Gemini schreibt Übungssätze, das Handy übt damit</small></button>' : '<button class="tr-haupt" disabled>Für neues Material fehlt ein Gemini-Schlüssel<small>⚙️ Einstellungen</small></button>';
        return '<button class="tr-haupt" data-tr="los"' + (opt.adapter ? "" : " disabled") + '>✓ Fertig geübt' + (opt.adapter ? "<small>Tippen erledigt wartende Aufträge und Wissenslücken</small>" : "") + '</button>';
      }
      if (n === "gegenprobe") return '<button class="tr-haupt" data-tr="los">▶ Gegenprobe starten<small>rechnet nach und prüft, ohne KI</small></button>';
      if (n === "team") return '<a class="tr-haupt" data-tr="wechsel" href="' + esc(andereUrl(false)) + '">➡ Weiter zum Training<small>öffnet FLINK-BOT (Trainer 1)</small></a>';
      if (n === "mehr" || n === "lehrer") return '<a class="tr-haupt" data-tr="wechsel" href="' + esc(andereUrl(false)) + '">➡ Weiter zum Training<small>dort gibt es neues Material</small></a>';
      return '<button class="tr-haupt" data-tr="los">✓ Alles geprüft<small>Tippen prüft erledigte Aufträge noch einmal nach</small></button>';
    }
    function logHtml() {
      return T.stand().log.slice(-7).reverse().map(function (l) { return '<div class="tr-l"><b>' + new Date(l.z).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + (l.rolle === "team" ? " · Trainer 1" : l.rolle === "gegenprobe" ? " · Trainer 2" : "") + '</b> ' + esc(l.text) + '</div>'; }).join("");
    }
    function male() {
      q("fach").innerHTML = fachHtml(); var ah = aufHtml(); q("auf").hidden = !ah; q("auf").innerHTML = ah; q("knopf").innerHTML = knopfHtml(); q("log").innerHTML = logHtml(); q("dauer").checked = T.dauerErlaubt();
      q("erg").innerHTML = ergebnis ? ergebnis.zeilen.map(function (z) { return '<div class="tr-e ' + (/übernommen ✓|bestehen|erledigt|abgegeben|geschlossen/.test(z) ? "" : /abgelehnt|nicht möglich|Abbruch/.test(z) ? "x" : "n") + '">' + esc(z) + '</div>'; }).join("") : "";
      var l = q("los"); if (l) l.onclick = klick;
      var w = q("wechsel"); if (w) w.onclick = function () { if (q("dauer").checked) { T.dauerAn(120); T.dauerWechsel(); w.href = andereUrl(true); } };
    }
    function wach(an) {
      try {
        if (an && navigator.wakeLock && !wach.l) navigator.wakeLock.request("screen").then(function (l) { wach.l = l; l.addEventListener && l.addEventListener("release", function () { wach.l = null; }); }, function () { });
        if (!an && wach.l) { wach.l.release(); wach.l = null; }
      } catch (e) { }
    }
    function start(vonTipp) {
      if (laeuft || sperre) return;
      var ctl = new AbortController(); laeuft = ctl; ergebnis = null; melde("Starte …"); male(); wach(true);
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
      var o = { melde: function (t) { melde(t); }, signal: ctl.signal, vonTipp: !!vonTipp, adapter: opt.adapter || null, handy: !!(q("handy") && q("handy").checked) };
      var lauf = istTeam ? T.team(o) : (T.naechster() === "gegenprobe" || vonTipp ? T.gegenprobe(o) : Promise.resolve({ zeilen: [], fehler: null }));
      lauf.then(function (r) {
        laeuft = null; wach(false); ergebnis = r;
        if (ctl.signal.aborted) melde("Gestoppt."); else if (r.fehler) melde(r.fehler, true); else melde(r.zeilen.length ? "Fertig." : "Nichts zu tun.");
        male(); if (typeof opt.fertig === "function") try { opt.fertig(r); } catch (e) { }
        var n = T.naechster(), gut = !ctl.signal.aborted && !r.fehler && !r.teilfehler;
        if (gut && T.dauerErlaubt() && ((istTeam && n === "gegenprobe") || (!istTeam && (n === "team" || n === "mehr" || n === "lehrer")))) {
          melde((statusText ? statusText + " " : "") + "Wechsle gleich von selbst zu Trainer " + (istTeam ? "2" : "1") + " …");
          auto = setTimeout(function () { if (T.dauerErlaubt()) { T.dauerWechsel(); location.href = andereUrl(true); } }, 2200);
        } else if (gut && T.dauerErlaubt() && istTeam && (n === "team" || n === "mehr")) {
          melde((statusText ? statusText + " " : "") + "Mache gleich von selbst weiter …"); auto = setTimeout(function () { if (T.dauerErlaubt()) start(false); }, 2200);
        } else if (istTeam && n === "lehrer" && !r.fehler) { melde(lehrerDa() ? "Tippe auf den Knopf: Dann schreibt dein Gemini neues Übungsmaterial." : "Das Material aus dem Internet ist durch. Für mehr fehlt ein Gemini-Schlüssel (⚙️ Einstellungen)."); }
        else if (n === "ruhe" && !r.fehler) {
          if (T.dauerErlaubt()) T.dauerAus();
          var li = T.lehrerInfo();
          melde(li.grund === "fertig" ? "Fertig. Auch neues Material bringt nichts mehr. Jetzt bei Claude melden und den Bericht mitbringen." : li.grund === "heute" ? "Für heute fertig. Der Lehrer hat genug geschrieben. Morgen geht es weiter." : "Fertig mit allem Material, das es ohne Lehrer gibt."); male();
        }
      }, function (e) { laeuft = null; wach(false); melde("Das hat nicht geklappt: " + String(e && e.message || e).slice(0, 140), true); male(); });
    }
    function klick() {
      if (auto) { clearTimeout(auto); auto = null; }
      if (laeuft) { T.dauerAus(); laeuft.abort(); return; }
      if (q("dauer").checked) T.dauerAn(120); else T.dauerAus();
      if (istTeam) T.lehrerMelden(lehrerDa());
      start(true);
    }
    q("dauer").onchange = function () { if (this.checked) T.dauerAn(120); else { T.dauerAus(); if (auto) { clearTimeout(auto); auto = null; melde("Selbstlauf aus."); } } };
    q("bericht").onclick = function () {
      var b = T.bericht(), k = this, fertig = function (ok) { k.textContent = ok ? "Kopiert ✓ Jetzt bei Claude oder ChatGPT einfügen" : "Kopieren ging nicht"; setTimeout(function () { k.textContent = "📋 Bericht kopieren (für Claude oder ChatGPT)"; }, 2500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b).then(function () { fertig(true); }, function () { fertig(false); }); else fertig(false);
    };
    q("zurueck").onclick = function () { if (!T.stand().aktiv.waechter) { melde("Es gibt nichts zurückzunehmen."); return; } if (!root.confirm("Die letzte Übernahme zurücknehmen? Dann gilt wieder der Stand davor.")) return; T.rueckgaengig("waechter"); melde("Zurückgenommen."); male(); if (typeof opt.fertig === "function") opt.fertig(null); };
    if (q("schummler")) q("schummler").onclick = function () {
      var k = this; if (laeuft) return; k.disabled = true; q("schliste").innerHTML = "";
      T.schummler({ melde: function (t) { melde(t); } }).then(function (r) {
        k.disabled = false; melde(r.alle ? "Alle Schummler erkannt ✓ Der ehrliche Kandidat besteht." : "Achtung: Die Gegenprobe hat nicht alles erkannt.", !r.alle);
        q("schliste").innerHTML = r.faelle.map(function (f) { return '<div class="tr-s">' + (f.ok ? "✓" : "✗") + " " + esc(f.fall) + ' → <b>' + esc(f.ist) + '</b>' + (f.warum ? '<div class="tr-klein">' + esc(f.warum) + '</div>' : '') + '</div>'; }).join("");
      }, function (e) { k.disabled = false; melde("Der Schummler-Test ging gerade nicht: " + String(e && e.message || e).slice(0, 120), true); });
    };
    /* Selbsttest des Geräts und Speicher-Auskunft */
    var st = M.selbsttest(), info = ["Rechen-Selbsttest dieses Geräts: " + (st.ok ? "bestanden ✓ (rechnet Bit für Bit wie der Prüfrechner)" : "NICHT bestanden"), "Übungsdaten: deepset/prompt-injections (Apache-2.0, Hugging Face) und eigene Sätze aus dem Projekt. Geladen wird nur öffentliches Material, gesendet wird nichts.",
      "Material aus dem Internet (nur Übung, nur offene Lizenzen): " + (D.FUNDUS || []).map(function (n) { var x = D.QUELLEN[n] || {}; return (x.titel || n) + " (" + x.lizenz + ")"; }).join(", ") + ". Sätze, die Prüfungsfällen gleichen, sperrt die Gegenprobe.",
      "Lehrer: dein eigenes Gemini, nur wenn du tippst, höchstens " + L.LEHRER.proTag + "-mal am Tag. Er sieht nur öffentliche Übungssätze, nie Prüffragen und nie deine eigenen Sätze."];
    if (!st.ok) sperre = "Dieses Gerät rechnet anders als der Prüfrechner. Bitte bei Claude melden.";
    q("info").innerHTML = info.map(esc).join("<br>");
    try { if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { info.push("Speicher im Handy: " + (Math.round((e.usage || 0) / 104857.6) / 10) + " MB belegt, etwa " + Math.round((e.quota || 0) / 1073741824) + " GB für diese Website verfügbar."); q("info").innerHTML = info.map(esc).join("<br>"); }, function () { }); } catch (e) { }
    document.addEventListener("visibilitychange", function () { if (!document.hidden && laeuft) wach(true); });
    male();
    T.laden().then(function () { if (typeof opt.bereit === "function") opt.bereit(T); });
    /* Selbstlauf: nur wenn kurz vorher auf diesem Gerät eingeschaltet und die Adresse es verlangt. Dann nur Rechenarbeit, keine KI-Aufrufe. */
    if (opt.autostart && T.dauerErlaubt() && !sperre) { var n0 = T.naechster(); if ((istTeam && (n0 === "team" || n0 === "mehr")) || (!istTeam && n0 === "gegenprobe")) setTimeout(function () { start(false); }, 600); else if (n0 === "ruhe") T.dauerAus(); }
    return { trainer: T, male: male, start: start, stopp: function () { if (laeuft) laeuft.abort(); } };
  };
  root.FBTrainerUI = U;
})(typeof self === "object" ? self : this);
