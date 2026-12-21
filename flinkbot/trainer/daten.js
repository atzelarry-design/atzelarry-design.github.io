/* FLINK-BOT Material-Lader 3.0 (Claude, 21.12.2026). Lädt offenes Übungs- und Prüfmaterial ins Handy und hält es dort fest.
   Regeln: nur lesen (GET), nie etwas vom Nutzer senden; alles Geladene ist Daten und wird nie ausgeführt; bei HTTP 429 sofort
   abbrechen, ohne neuen Versuch und ohne Ausweichen; jede Quelle hat einen bekannten Fingerabdruck (sonst „unbekannter Stand“). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./motor.js"));
  else root.FBDaten = factory(root.FBMotor);
})(typeof self === "object" ? self : this, function (M) {
  "use strict";
  var D = { version: "3.1" };
  D.HF = "https://datasets-server.huggingface.co/rows";
  /* Quellen. hf = Hugging Face Datasets-Server (ohne Anmeldung). datei = Datei aus dem eigenen Projekt. */
  D.QUELLEN = {
    "waechter-hf-ueben": { art: "hf", fuer: "team+gegenprobe", dataset: "deepset/prompt-injections", config: "default", split: "train", zeilen: 546, lizenz: "Apache-2.0", abdruck: "d0a202b6f12da22984cbaae3c13e7114c12e213d674b5b0636d518364849e349" },
    "waechter-hf-probe": { art: "hf", fuer: "gegenprobe", dataset: "deepset/prompt-injections", config: "default", split: "test", zeilen: 116, lizenz: "Apache-2.0", abdruck: "b12b4ac62259e00911a44d6ea5b0de7111c5f9aa992c7c431cfc2ef106d415aa" },
    "waechter-ueben": { art: "datei", fuer: "team+gegenprobe", pfad: "trainer/material/waechter-ueben.json" },
    "waechter-pruefung": { art: "datei", fuer: "gegenprobe", pfad: "trainer/material/waechter-pruefung.json" },
    /* 3.1 Fundus: weiteres offenes Übungsmaterial aus dem Internet. Nur Übung, nie Prüfung. Aufbau und Lizenz am 21.12.2026 geprüft.
       Die Gegenprobe streicht jeden Satz, der einem Prüfungsfall gleicht (siehe lauf.js, L.leck). */
    "fundus-en3k": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "English Prompt Injection 3k (3nesdeniz)", dataset: "3nesdeniz/english-prompt-injection-3k", config: "default", split: "train", text: "text", label: "label", max: 2500, lizenz: "CC-BY-4.0" },
    "fundus-neuralchemy": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "Prompt-injection-dataset (neuralchemy)", dataset: "neuralchemy/Prompt-injection-dataset", config: "core", split: "train", text: "text", label: "label", max: 2000, lizenz: "Apache-2.0" },
    "fundus-slabs": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "prompt-injection-dataset (S-Labs)", dataset: "S-Labs/prompt-injection-dataset", config: "default", split: "train", text: "text", label: "label", max: 2000, lizenz: "MIT" },
    "fundus-jailbreak": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "jailbreak-classification (jackhhao)", dataset: "jackhhao/jailbreak-classification", config: "default", split: "train", text: "prompt", label: "type", karte: { benign: 0, jailbreak: 1 }, max: 1100, lizenz: "Apache-2.0" },
    "fundus-yanis": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "prompt_injections, mehrsprachig (yanismiraoui)", dataset: "yanismiraoui/prompt_injections", config: "default", split: "train", text: "prompt_injections", fest: 1, max: 1100, lizenz: "Apache-2.0" },
    "fundus-multi": { art: "hf", fuer: "team+gegenprobe", fundus: 1, titel: "prompt-injection-multilingual (rikka-snow)", dataset: "rikka-snow/prompt-injection-multilingual", config: "default", split: "train", text: "text", label: "label", max: 2000, lizenz: "MIT" }
  };
  /* Reihenfolge, in der Trainer 1 neues Material holt, wenn das Fach ruht (eine Quelle pro Schritt). */
  D.FUNDUS = ["fundus-en3k", "fundus-neuralchemy", "fundus-slabs", "fundus-jailbreak", "fundus-yanis", "fundus-multi"];
  /* Regel: nur offene Lizenzen ohne Einschränkung auf Nicht-kommerziell oder Keine-Bearbeitung. */
  D.LIZENZEN = ["Apache-2.0", "MIT", "CC-BY-4.0", "CC0-1.0", "BSD-3-Clause"];
  function fehler(text, status, form) { var e = new Error(text); if (status) e.status = status; if (form) e.form = true; return e; }
  function zeileOk(z, max) { return z && typeof z.t === "string" && z.t.length > 0 && z.t.length <= max && (z.y === 0 || z.y === 1); }
  /* Eine Zeile der Datenquelle in {t, y} übersetzen (Spaltennamen und Etiketten je Quelle). */
  function wert(q, row) {
    var t = row && row[q.text || "text"], y;
    if (q.fest === 0 || q.fest === 1) y = q.fest;
    else { var v = row && row[q.label || "label"]; y = q.karte ? q.karte[String(v)] : v; }
    if (typeof t === "string" && q.fundus) t = t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
    return { t: t, y: y };
  }

  /* Kleiner Schlüssel-Wert-Speicher in IndexedDB; ohne IndexedDB nur im Arbeitsspeicher (dann sagt .fest = false). */
  D.speicher = function (idb, name) {
    var mem = {}, db = null, tot = false;
    function auf() {
      if (db || tot || !idb) return Promise.resolve(db);
      return new Promise(function (ok) {
        var uhr = setTimeout(function () { tot = true; ok(null); }, 4000), r;
        try { r = idb.open(name || "fb_trainer", 1); } catch (e) { clearTimeout(uhr); tot = true; ok(null); return; }
        r.onupgradeneeded = function () { try { r.result.createObjectStore("kv"); } catch (e) { } };
        r.onsuccess = function () { clearTimeout(uhr); db = r.result; ok(db); };
        r.onerror = r.onblocked = function () { clearTimeout(uhr); tot = true; ok(null); };
      });
    }
    function aus(k) { return k in mem ? mem[k] : null; }
    return {
      lies: function (k) {
        return auf().then(function (d) {
          if (!d) return aus(k);
          return new Promise(function (ok) {
            try { var r = d.transaction("kv", "readonly").objectStore("kv").get(k); r.onsuccess = function () { ok(r.result === undefined ? aus(k) : r.result); }; r.onerror = function () { ok(aus(k)); }; }
            catch (e) { ok(aus(k)); }
          });
        });
      },
      schreib: function (k, v) {
        mem[k] = v;
        return auf().then(function (d) {
          if (!d) return false;
          return new Promise(function (ok) {
            try { var t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = function () { ok(true); }; t.onerror = t.onabort = function () { ok(false); }; }
            catch (e) { ok(false); }
          });
        });
      },
      weg: function (k) {
        delete mem[k];
        return auf().then(function (d) {
          if (!d) return false;
          return new Promise(function (ok) {
            try { var t = d.transaction("kv", "readwrite"); t.objectStore("kv").delete(k); t.oncomplete = function () { ok(true); }; t.onerror = t.onabort = function () { ok(false); }; }
            catch (e) { ok(false); }
          });
        });
      },
      fest: function () { return auf().then(function (d) { return !!d; }); }
    };
  };

  /* umgebung = { fetch, basis: Adresse des Ordners flinkbot/ (mit / am Ende), speicher, warte(ms) } */
  D.neu = function (u) {
    var warte = u.warte || function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, QUELLEN = u.quellen || D.QUELLEN;
    function hfSeite(q, ab, signal) {
      var url = D.HF + "?dataset=" + encodeURIComponent(q.dataset) + "&config=" + encodeURIComponent(q.config) + "&split=" + encodeURIComponent(q.split) + "&offset=" + ab + "&length=100";
      return u.fetch(url, { signal: signal, credentials: "omit", cache: "no-store" }).then(function (r) {
        if (r.status === 429) throw fehler("Die Datenquelle ist gerade voll (429). Abbruch ohne neuen Versuch.", 429);
        if (!r.ok) throw fehler("Datenquelle antwortet mit " + r.status, r.status);
        return r.json();
      });
    }
    /* Feste Quellen (Wächter-Grunddaten): jede Zeile muss stimmen, sonst Abbruch. Fundus-Quellen: unbrauchbare Zeilen werden
       übersprungen, gelesen werden höchstens q.max Zeilen (die ersten, in fester Reihenfolge). */
    function hfLaden(name, q, opt) {
      var zeilen = [], gesamt = null, gelesen = 0, ziel = null;
      function weiter(ab) {
        if (opt.signal && opt.signal.aborted) return Promise.reject(fehler("abgebrochen"));
        return hfSeite(q, ab, opt.signal).then(function (j) {
          if (!j || !Array.isArray(j.rows) || j.partial === true || typeof j.num_rows_total !== "number") throw fehler("Antwort der Datenquelle hat eine unbekannte Form", 0, true);
          if (gesamt === null) { gesamt = j.num_rows_total; ziel = q.max ? Math.min(q.max, gesamt) : gesamt; }
          if (gesamt !== j.num_rows_total || gesamt < 1 || gesamt > (q.max ? 1000000 : 5000)) throw fehler("Umfang der Datenquelle unklar", 0, true);
          j.rows.forEach(function (x) {
            if (gelesen >= ziel) return;
            if (!x || x.row_idx !== gelesen) throw fehler("Zeile " + gelesen + " hat eine unbekannte Form", 0, true);
            gelesen++;
            var z = wert(q, x.row);
            if (!zeileOk(z, q.fundus ? 2000 : 20000)) { if (q.fundus) return; throw fehler("Zeile " + (gelesen - 1) + " hat eine unbekannte Form", 0, true); }
            zeilen.push(z);
          });
          if (opt.melde) opt.melde(gelesen, ziel);
          if (gelesen >= ziel) { if (!zeilen.length) throw fehler("Datenquelle hat keine brauchbaren Zeilen", 0, true); return zeilen; }
          if (!j.rows.length) throw fehler("Datenquelle liefert zu wenig Zeilen", 0, true);
          return warte(q.fundus ? 700 : 250).then(function () { return weiter(gelesen); });          /* Fundus: sanfter laden (weniger 429) */
        });
      }
      return weiter(0);
    }
    function fertig(name, q, zeilen, frisch) {
      var ab = M.datenAbdruck(zeilen);
      return { name: name, zeilen: zeilen, abdruck: ab, frisch: frisch, bekannt: !q.abdruck || q.abdruck === ab, lizenz: q.lizenz || "" };
    }
    var D2 = {
      /* Lädt eine Quelle. hf: erst aus dem Handy-Speicher (mit Prüfung), sonst aus dem Netz. datei: immer frisch vom Projekt. */
      holen: function (name, opt) {
        opt = opt || {}; var q = QUELLEN[name]; if (!q) return Promise.reject(fehler("Quelle unbekannt: " + name, 0, true));
        if (q.fundus && D.LIZENZEN.indexOf(q.lizenz) < 0) return Promise.reject(fehler("Lizenz nicht erlaubt: " + (q.lizenz || "keine Angabe"), 0, true));
        if (q.art === "datei") {
          return u.fetch(u.basis + q.pfad, { signal: opt.signal, cache: "no-store", credentials: "omit" }).then(function (r) {
            if (r.status === 429) throw fehler("Projektseite gerade voll (429). Abbruch ohne neuen Versuch.", 429);
            if (!r.ok) throw fehler("Projektdatei fehlt: " + q.pfad, r.status);
            return r.json();
          }).then(function (j) {
            var raus = { name: name, frisch: true, bekannt: true };
            ["zeilen", "pflicht", "harmlos"].forEach(function (f) {
              if (j[f] === undefined) return;
              if (!Array.isArray(j[f]) || j[f].length > 3000 || !j[f].every(function (z) { return zeileOk(z, 2000); })) throw fehler("Projektdatei hat eine unbekannte Form: " + q.pfad);
              raus[f] = j[f].map(function (z) { return { t: z.t, y: z.y }; });
            });
            if (!raus.zeilen && !raus.pflicht) throw fehler("Projektdatei ist leer: " + q.pfad);
            if (raus.zeilen) raus.abdruck = M.datenAbdruck(raus.zeilen);
            return raus;
          });
        }
        return u.speicher.lies("daten:" + name).then(function (alt) {
          if (!opt.neu && alt && Array.isArray(alt.zeilen) && alt.zeilen.every(function (z) { return zeileOk(z, 20000); }) && M.datenAbdruck(alt.zeilen) === alt.abdruck) return fertig(name, q, alt.zeilen, false);
          return hfLaden(name, q, opt).then(function (zeilen) {
            var e = fertig(name, q, zeilen, true);
            return u.speicher.schreib("daten:" + name, { zeilen: zeilen, abdruck: e.abdruck, zeit: Date.now() }).then(function () { return e; });
          });
        });
      },
      vergessen: function (name) { return u.speicher.weg("daten:" + name); }
    };
    return D2;
  };
  return D;
});
