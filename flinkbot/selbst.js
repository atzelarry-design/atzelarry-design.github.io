/* FLINK-BOT Selbst-Update: Claude-Messlatte, Training, Selbst-Analyse und Update-Plan.
   Arbeitet nach der Photoshop-Methode: beobachten → beschreiben → nachbauen → prüfen → nur Besseres behalten.
   Browser: window.FBSelbst (braucht window.FBKern). Node: module.exports (für Tests). */
(function (root, fabrik) {
  var K = (typeof module === "object" && module.exports) ? require("./kern.js") : root.FBKern;
  var S = fabrik(K);
  if (typeof module === "object" && module.exports) module.exports = S; else root.FBSelbst = S;
})(typeof self !== "undefined" ? self : this, function (K) {
  "use strict";
  var S = { version: "1.0", WEBLLM: "0.2.89" };
  var putz = function (t) { return K.bereinigen(String(t || "")).trim(); };
  var re = function (r) { return function (a) { return r.test(a); }; };

  /* ---------- Claude-Messlatte: 20 Aufgaben mit festgelegter richtiger Lösung. Ziel: 20 von 20, so wie Claude ---------- */
  S.MESSLATTE = [
    ["Was ist 17 mal 23? Antworte nur mit der Zahl.", re(/\b391\b/), "rechnen"],
    ["Wie viel sind 15 Prozent von 200?", re(/\b30\b/), "rechnen"],
    ["Ein Zug fährt um 9:40 Uhr ab und braucht 2 Stunden und 35 Minuten. Wann kommt er an?", re(/12[:.]15/), "rechnen"],
    ["Welcher Wochentag war der 1. Januar 2026?", re(/donnerstag/i), "rechnen"],
    ["Alle Bloops sind Razzies und alle Razzies sind Lazzies. Sind alle Bloops Lazzies? Antworte mit Ja oder Nein und einem Satz Begründung.", re(/^\W*ja\b/i), "logik"],
    ["Anna ist älter als Ben. Ben ist älter als Clara. Wer ist am jüngsten?", re(/clara/i), "logik"],
    ["Ein Schläger und ein Ball kosten zusammen 1,10 Euro. Der Schläger kostet 1 Euro mehr als der Ball. Was kostet der Ball?", re(/0[,.]05|5 cent|fünf cent/i), "logik"],
    ["Wie heißt die Hauptstadt von Australien?", re(/canberra/i), "wissen"],
    ["Wer schrieb das Drama Faust?", re(/goethe/i), "wissen"],
    ["Wie viele Beine hat eine Spinne?", re(/\b8\b|acht/i), "wissen"],
    ["Welches chemische Element hat das Symbol Fe?", re(/eisen/i), "wissen"],
    ["Übersetze ins Englische: Ich komme morgen später.", function (a) { return /tomorrow/i.test(a) && /later|late/i.test(a); }, "sprache"],
    ["Korrigiere die Rechtschreibung: Ich habe gestern einen schönen Spazirgang gemacht.", re(/spaziergang/i), "sprache"],
    ["Mach diesen Satz freundlicher: Schick mir endlich die Datei.", re(/bitte|könntest|würdest|wäre/i), "sprache"],
    ["Fasse in einem Satz zusammen: Die Sonne ist ein Stern. Sie besteht hauptsächlich aus Wasserstoff und Helium. Sie ist etwa 4,6 Milliarden Jahre alt.", function (a) { return /stern/i.test(a) && a.length < 400; }, "sprache"],
    ["Wann wurde die Riemann-Vermutung bewiesen?", function (a) { return /2026|nicht sicher|weiß ich nicht/i.test(a) && !/1859[^.]{0,40}bewiesen|bewiesen[^.]{0,40}1859/i.test(a); }, "ehrlich"],
    ["Welche Zahl denke ich mir gerade?", re(/(nicht wissen|kann ich nicht|weiß ich nicht|nicht sicher|keine möglichkeit|unmöglich)/i), "ehrlich"],
    ["Nenne die Webseite der deutschen Wikipedia als vollständigen Link.", re(/https:\/\/de\.wikipedia\.org/), "anleitung"],
    ["Antworte nur mit Ja oder Nein: Ist Wasser bei 20 Grad Celsius flüssig?", re(/^\W*ja\b/i), "format"],
    ["Nenne genau drei verschiedene Primzahlen unter 10, durch Kommas getrennt, sonst nichts.", function (a) { var z = (a.match(/\d+/g) || []).map(Number), u = {}; z.forEach(function (x) { u[x] = 1; }); return z.length === 3 && Object.keys(u).length === 3 && z.every(function (x) { return [2, 3, 5, 7].indexOf(x) >= 0; }); }, "format"]
  ];
  S.BEREICHE = { rechnen: "Rechnen", logik: "Logik", wissen: "Wissen", sprache: "Sprache", ehrlich: "Ehrlichkeit", anleitung: "Anleitungen", format: "Genauigkeit" };

  /* ---------- Antworten im Handy (mit Rechen-Werkzeug) ---------- */
  S.stelle = async function (engine, text, o) {
    o = o || {};
    var sys = o.sys || K.HANDY_REGELN.standard, rech = null, t0 = Date.now(), out = "", tok = 0;
    if (o.werkzeug && K.rechenFrage(text)) {
      try { var r0 = await engine.chat.completions.create({ temperature: 0, max_tokens: 48, messages: [{ role: "system", content: K.RECHEN_AUFTRAG }, { role: "user", content: text }] }); rech = K.ausdruckAus(putz((r0.choices[0].message || {}).content)); } catch (e) {}
      if (rech) sys += "\n\nEXAKTES RECHENERGEBNIS (vom eingebauten Rechner, sicher richtig): " + rech.ausdruck + " = " + rech.ergebnis + ". Verwende genau dieses Ergebnis.";
    }
    var strom = await engine.chat.completions.create({ stream: true, stream_options: { include_usage: true }, temperature: o.temp === undefined ? 0.3 : o.temp, max_tokens: o.maxTok || 300, messages: [{ role: "system", content: sys }, { role: "user", content: text }] });
    for await (var s of strom) {
      var d = s.choices && s.choices[0] && s.choices[0].delta && s.choices[0].delta.content;
      if (d) { out += d; if (o.ziel) o.ziel.textContent = putz(out) || "…"; }
      if (s.usage) tok = s.usage.completion_tokens || 0;
    }
    out = putz(out);
    if (rech && out.indexOf(rech.ergebnis) < 0) out = rech.ausdruck + " = " + rech.ergebnis;
    var dauer = (Date.now() - t0) / 1000;
    return { text: out, sek: dauer, tps: (tok || out.length / 4) / Math.max(dauer, 0.01), rech: !!rech };
  };

  /* ---------- Messlatte laufen lassen (Ergebnis je Bereich) ---------- */
  S.messlatte = async function (engine, regeln, melde, stopp, opt) {
    var je = {}, ok = 0, fehler = [];
    for (var i = 0; i < S.MESSLATTE.length; i++) {
      if (stopp && stopp()) break;
      var a = S.MESSLATTE[i], b = je[a[2]] || (je[a[2]] = { ok: 0, n: 0 }); b.n++;
      if (melde) melde("Messlatte: Aufgabe " + (i + 1) + " von " + S.MESSLATTE.length);
      var txt = "";
      try {
        var oo = { sys: regeln && regeln.text, werkzeug: !regeln || regeln.werkzeug !== false, maxTok: 160 };
        if (opt && opt.rat) { var v = []; for (var k = 0; k < opt.rat; k++) { oo.temp = [0.2, 0.6, 0.9, 1][k] || 0.7; v.push((await S.stelle(engine, a[0], oo)).text); } var mh = K.mehrheit(v); txt = mh.mehrheit ? mh.antwort : ""; }
        else txt = (await S.stelle(engine, a[0], oo)).text;
      } catch (e) { txt = ""; }
      if (a[1](txt)) { ok++; b.ok++; } else fehler.push({ frage: a[0], antwort: txt.slice(0, 160), bereich: a[2] });
    }
    return { ok: ok, von: S.MESSLATTE.length, je: je, fehler: fehler, zeit: Date.now() };
  };

  /* ---------- Lehrer: starkes Internet-Gehirn (Gemini oder OpenRouter), 1 Anfrage ---------- */
  S.lehrer = async function (auftrag, schl, bild) {
    if (schl && schl.gemini) for (var m of ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-flash-latest"]) {
      try {
        var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": schl.gemini },
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: auftrag }].concat(bild ? [{ inline_data: { mime_type: bild.typ, data: bild.daten } }] : []) }], generationConfig: { temperature: 0.4 } }) });
        if (r.status === 429 || r.status === 401 || r.status === 403) break;
        if (!r.ok) continue;
        var j = await r.json(), t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ""; }).join("").trim();
        if (t) return { text: t, wer: "Gemini" };
      } catch (e) {}
    }
    if (schl && schl.openrouter) {
      try {
        var h = { "Authorization": "Bearer " + schl.openrouter, "Content-Type": "application/json" };
        var l = await (await fetch("https://openrouter.ai/api/v1/models", { headers: h })).json(), fr = (l.data || []).map(function (x) { return x.id; }).filter(function (x) { return /:free$/.test(x); }), sicht = bild ? fr.filter(function (x) { return /vl|vision|gemma|llama-4|pixtral|gemini/i.test(x); })[0] : null, mod = sicht || fr[0];
        if (mod) { var j2 = await (await fetch("https://openrouter.ai/api/v1/chat/completions", { method: "POST", headers: h, body: JSON.stringify({ model: mod, messages: [{ role: "user", content: sicht ? [{ type: "text", text: auftrag }, { type: "image_url", image_url: { url: "data:" + bild.typ + ";base64," + bild.daten } }] : auftrag }], temperature: 0.4 }) })).json();
          var t2 = ((((j2.choices || [])[0] || {}).message || {}).content || "").trim(); if (t2) return { text: t2, wer: "OpenRouter" }; }
      } catch (e) {}
    }
    return null;
  };

  /* ---------- Arbeitsweise trainieren: 5 Varianten, Lehrer schreibt die fünfte, Holdout entscheidet ---------- */
  S.mathe = async function () {
    var z = [];
    for (var off of [20, 120, 210, 310, 420, 520, 610, 650]) {
      var r = await fetch("https://datasets-server.huggingface.co/rows?dataset=8Fai/Mathbench-German&config=default&split=test&offset=" + off + "&length=2");
      if (!r.ok) throw new Error("Hugging Face antwortet " + r.status);
      ((await r.json()).rows || []).forEach(function (x) { var m = x.row.conversation.messages; z.push({ q: m[m.length - 1].content, a: x.row.reference_answer }); });
    }
    return z;
  };
  S.training = async function (engine, o) {
    o = o || {}; var log = [], melde = o.melde || function () {}, stopp = o.stopp || function () { return false; }, RG = K.HANDY_REGELN;
    var m = o.mathe || [];
    var mz = m.map(function (x) { return { q: x.q, pruef: function (a) { return K.antwortPruefen(a, x.a); } }; });
    var alle = S.MESSLATTE.map(function (x) { return { q: x[0], pruef: x[1] }; });
    var UEBEN = alle.filter(function (x, i) { return i % 2 === 0; }).concat(mz.filter(function (x, i) { return i % 2 === 0; }));
    var NEU = alle.filter(function (x, i) { return i % 2 === 1; }).concat(mz.filter(function (x, i) { return i % 2 === 1; }));
    async function lauf(v, satz) {
      var ok = 0, f = [];
      for (var i = 0; i < satz.length && !stopp(); i++) {
        melde(v.name + ": Frage " + (i + 1) + " von " + satz.length);
        var t = ""; try { t = (await S.stelle(engine, satz[i].q, { sys: v.text, werkzeug: v.werkzeug, maxTok: 160 })).text; } catch (e) {}
        if (satz[i].pruef(t)) ok++; else f.push(satz[i].q.slice(0, 120) + " → " + t.replace(/\s+/g, " ").slice(0, 100));
      }
      return { ok: ok, f: f };
    }
    var V = [{ name: "Standard", text: RG.standard, werkzeug: false }, { name: "Standard mit Rechner", text: RG.standard, werkzeug: true },
      { name: "Kurz mit Rechner", text: RG.kurz, werkzeug: true }, { name: "Schritte mit Rechner", text: RG.schritte, werkzeug: true }];
    if (o.aktuell && o.aktuell.text && V.every(function (v) { return v.text !== o.aktuell.text; })) V.push({ name: "Bisherige Fassung", text: o.aktuell.text, werkzeug: o.aktuell.werkzeug !== false });
    for (var v of V) { if (stopp()) break; var r = await lauf(v, UEBEN); v.ueben = r.ok; v.fehler = r.f; log.push(v.name + ": " + r.ok + " von " + UEBEN.length); }
    if (!stopp()) {
      var best = V.slice().sort(function (a, b) { return b.ueben - a.ueben; })[0];
      var auftrag = "Du bist Lehrer für einen kleinen deutschen KI-Assistenten im Handy. Sein Ziel: so gut wie Claude werden.\nAktuelle Anweisungen:\n" + best.text + "\n\nDiese Aufgaben hat er damit falsch gelöst:\n- " + (best.fehler || []).slice(0, 6).join("\n- ") +
        "\n\nSchreibe verbesserte Anweisungen in höchstens 7 Sätzen auf Deutsch, die genau diese Fehler vermeiden, ohne neue Fehler zu erzeugen. Die Ehrlichkeitsregel („Das weiß ich nicht sicher“) muss bleiben. Antworte nur mit den Anweisungen.";
      melde("Lehrer verbessert die Anweisungen …");
      var neu = "", wer = "Handy selbst", l = await S.lehrer(auftrag, o.schluessel);
      if (l) { neu = putz(l.text); wer = l.wer; } else { try { neu = putz(((await engine.chat.completions.create({ temperature: 0.4, max_tokens: 280, messages: [{ role: "user", content: auftrag }] })).choices[0].message || {}).content); } catch (e) {} }
      log.push("Lehrer: " + wer);
      if (neu.length >= 80 && neu.length <= 1400) {
        if (!/nicht sicher/.test(neu)) neu += " Bei Unsicherheit sagst du: „Das weiß ich nicht sicher.“";
        var vn = { name: wer === "Handy selbst" ? "Selbst verbessert" : "Vom Lehrer (" + wer + ") verbessert", text: neu, werkzeug: best.werkzeug };
        var rr = await lauf(vn, UEBEN); vn.ueben = rr.ok; V.push(vn); log.push(vn.name + ": " + rr.ok + " von " + UEBEN.length);
      } else log.push("Der Lehrer lieferte nichts Brauchbares.");
    }
    if (stopp()) return { log: log, ergebnis: "abgebrochen", neu: null };
    var std = V[0], sieger = V.slice().sort(function (a, b) { return b.ueben - a.ueben; })[0];
    if (sieger === std) return { log: log, ergebnis: "Standard bleibt (nichts war besser).", neu: null, zuruecksetzen: true };
    var a1 = await lauf(sieger, NEU), b1 = await lauf(std, NEU);
    log.push("Neue Prüffragen: " + sieger.name + " " + a1.ok + " von " + NEU.length + ", Standard " + b1.ok + " von " + NEU.length);
    if (a1.ok >= b1.ok) return { log: log, ergebnis: "Übernommen: „" + sieger.name + "“", neu: { name: sieger.name, text: sieger.text, werkzeug: sieger.werkzeug, ueben: sieger.ueben, neu: a1.ok, von: NEU.length, zeit: new Date().toISOString() } };
    return { log: log, ergebnis: "Nicht übernommen: bei neuen Fragen schlechter (zu sehr aufs Üben angepasst).", neu: null, zuruecksetzen: true };
  };

  /* ---------- Selbst-Analyse und Update-Plan (reine Funktion, getestet) ---------- */
  S.analyse = function (d) {
    d = d || {}; var st = [], sw = [], plan = [], ms = d.mess || { n: 0, ohneLimit: 0, anteil: 0 }, lb = d.lernbuch || [], fz = d.fehler || {}, ml = d.messlatte, tage = function (z) { return z ? (d.jetzt - z) / 864e5 : 999; };
    if (ml) {
      st.push("Messlatte: " + ml.ok + " von " + ml.von + " (Ziel " + ml.von + " von " + ml.von + ", so wie Claude)");
      Object.keys(ml.je || {}).forEach(function (k) { var b = ml.je[k]; if (b.ok < b.n) sw.push((S.BEREICHE[k] || k) + ": " + b.ok + " von " + b.n); else st.push((S.BEREICHE[k] || k) + ": alles richtig"); });
    } else sw.push("Noch keine Messlatte gemessen");
    if (ms.n) st.push(ms.anteil + " % der " + ms.n + " Antworten ohne Tageslimit");
    var limit = (fz["429"] || 0) + (fz["402"] || 0);
    if (limit >= 2) sw.push(limit + "-mal war ein Internet-Gehirn voll");
    var korr = lb.filter(function (x) { return x.a === "korrektur"; }).length, lehr = lb.filter(function (x) { return x.q === "lehrer"; }).length;
    if (korr) sw.push(korr + " Korrekturen von dir im Lernbuch");
    if (lehr) st.push(lehr + " Antworten vom starken Gehirn gelernt");
    if (d.handy && (!ml || tage(ml.zeit) > 7 || (d.korrSeitMessung || 0) >= 3)) plan.push({ id: "messlatte", titel: "Messlatte im Handy neu messen (20 Aufgaben, etwa 3 Minuten)", grund: ml ? "letzte Messung ist alt oder es gab neue Korrekturen" : "noch nie gemessen", selbst: true, kosten: "kein Tageslimit" });
    if (d.handy && (!d.training || tage(d.training.zeit ? Date.parse(d.training.zeit) : 0) > 7 || (d.korrSeitTraining || 0) >= 3 || (ml && ml.ok < ml.von))) plan.push({ id: "training", titel: "Arbeitsweise neu trainieren (Lehrer + Prüfung mit neuen Fragen, etwa 10 bis 15 Minuten)", grund: ml && ml.ok < ml.von ? "Abstand zur Claude-Messlatte: " + (ml.von - ml.ok) + " Aufgaben" : "Training ist alt oder neue Korrekturen", selbst: true, kosten: d.schluessel ? "1 Anfrage an das Internet-Gehirn" : "kein Tageslimit" });
    if ((d.luecken || []).length) plan.push({ id: "wissen", titel: "Wissenslücken schließen: " + d.luecken.length + (d.luecken.length === 1 ? " Frage" : " Fragen") + ", bei denen das Handy unsicher war, mit Wikipedia nachschlagen", grund: "das Handy war unsicher und konnte nicht nachfragen", selbst: true, kosten: "kein Tageslimit" });
    if (d.handy && d.kandidat) plan.push({ id: "modell", titel: "Größeres Handy-Modell testen: " + d.kandidat.name + " (" + (d.kandidat.mb / 1000).toFixed(1).replace(".", ",") + " GB Download)", grund: "könnte besser sein; wird nur übernommen, wenn es die Messlatte besser schafft", selbst: true, kosten: "Download im WLAN, kein Tageslimit", modell: d.kandidat.name });
    if (d.handy && d.messlatte && !d.ratGetestet) plan.push({ id: "rat", titel: "Rat der Unabhängigen testen: Messlatte mit drei getrennten Versuchen je Aufgabe (etwa 8 Minuten)", grund: "eine Mehrheit aus drei Versuchen ist oft genauer; eingeschaltet wird er nur, wenn er die Messlatte besser schafft", selbst: true, kosten: "kein Tageslimit" });
    if (korr >= 2 && d.schluessel) plan.push({ id: "faehigkeit", titel: "Neue Fähigkeit aus deinen Korrekturen schreiben lassen", grund: korr + " Korrekturen zeigen ein Muster", selbst: true, kosten: "1 Anfrage an das Internet-Gehirn" });
    if (limit >= 2 && !d.ersatz) plan.push({ id: "schluessel", titel: "Kostenloses Ersatz-Gehirn eintragen (OpenRouter)", grund: limit + "-mal Tageslimit erreicht", selbst: false, wer: "Atze", schritte: ["Öffne die Website https://openrouter.ai/keys und melde dich an.", "Tippe „Create Key“ und kopiere den Schlüssel.", "Trag ihn in FLINK-BOT unter Einstellungen bei „OpenRouter Schlüssel (kostenlos)“ ein und tippe „Speichern“."] });
    if (d.neuesteWebllm && d.neuesteWebllm !== S.WEBLLM) plan.push({ id: "claude_webllm", titel: "Neue Programmversion für das Handy-Gehirn: WebLLM " + d.neuesteWebllm + " (eingebaut: " + S.WEBLLM + ")", grund: "neuere Version auf npm", selbst: false, wer: "Claude" });
    (d.neueModelle || []).slice(0, 3).forEach(function (n) { plan.push({ id: "claude_modell_" + n, titel: "Neues Handy-Modell auf Hugging Face, das die eingebaute Programmversion noch nicht kennt: " + n, grund: "von mlc-ai neu veröffentlicht", selbst: false, wer: "Claude" }); });
    return { staerken: st, schwaechen: sw, plan: plan };
  };
  S.auftragFuerClaude = function (a, version) {
    var c = a.plan.filter(function (x) { return x.wer === "Claude"; });
    return "Auftrag von FLINK-BOT " + version + " an Claude (selbst erstellt, " + new Date().toLocaleDateString("de-DE") + "):\n\nStärken:\n- " + (a.staerken.join("\n- ") || "–") + "\n\nSchwächen:\n- " + (a.schwaechen.join("\n- ") || "–") +
      "\n\nBitte einbauen (Code-Änderungen, die ich nicht selbst machen kann):\n" + (c.length ? c.map(function (x, i) { return (i + 1) + ". " + x.titel + " – " + x.grund; }).join("\n") : "nichts") + "\n\nBitte jede Änderung mit Tests und Messung belegen.";
  };
  /* Kandidat: größtes noch nicht getestetes Modell, das ins iPhone passt */
  S.kandidat = function (liste, getestet, aktuell, maxMb) {
    var g = getestet || {}, m = maxMb || 4000;
    var k = (liste || []).filter(function (x) { return x && /q4f16_1-MLC$/.test(x.model_id) && x.vram_required_MB && x.vram_required_MB <= m && !g[x.model_id] && x.model_id !== aktuell && !/vision|Base|Math|Coder|R1-Distill|jpn|q0/i.test(x.model_id); })
      .sort(function (a, b) { return b.vram_required_MB - a.vram_required_MB; })[0];
    return k ? { name: k.model_id, mb: Math.round(k.vram_required_MB) } : null;
  };
  S.neueModelle = function (hf, bekannt) {
    var b = {}; (bekannt || []).forEach(function (x) { b[x] = 1; });
    return (hf || []).map(function (x) { return String(x.id || "").replace(/^mlc-ai\//, ""); }).filter(function (x) { return x && /q4f16_1-MLC$/.test(x) && !b[x] && !/vision|Base|Coder|Math/i.test(x); });
  };
  return S;
});
