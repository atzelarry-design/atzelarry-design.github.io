/* flinkbot/turbo-kern.js — Clean-Room-Upgrade für FLINK-BOT (0 €, keine Fremdbibliotheken)
 * Enthält: 1) Ruckelfreies Block-Streaming, 2) Prefix-Cache-stabilen Kontextbau,
 *          3) Deterministisches ACE-Playbook, 4) IndexedDB-Speicher mit Fallback.
 */
(function (root) {
  "use strict";

  /* ===== 1. Ruckelfreies 60/120fps Block-Streaming (ersetzt outerHTML-Abriss) ===== */
  var rafId = 0;
  var pendingPatch = null;

  function patchKnoten(zielEl, htmlNeu) {
    var tmp = document.createElement("div");
    tmp.innerHTML = htmlNeu;
    var neu = Array.prototype.slice.call(tmp.childNodes);
    var alt = zielEl.childNodes;
    for (var i = 0; i < neu.length; i++) {
      if (i >= alt.length) {
        zielEl.appendChild(neu[i]);
      } else if (!alt[i].isEqualNode(neu[i])) {
        zielEl.replaceChild(neu[i], alt[i]);
      }
    }
    while (zielEl.childNodes.length > neu.length) {
      zielEl.removeChild(zielEl.lastChild);
    }
  }

  function streamPatch(blaseEl, htmlNeu, scrollEl) {
    if (!blaseEl) return;
    pendingPatch = { el: blaseEl, html: htmlNeu, scroll: scrollEl };
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      var job = pendingPatch;
      pendingPatch = null;
      if (!job || !job.el) return;
      var sc = job.scroll;
      var warUnten = sc ? (sc.scrollHeight - sc.scrollTop - sc.clientHeight < 90) : false;
      patchKnoten(job.el, job.html);
      if (sc && warUnten) sc.scrollTop = sc.scrollHeight;
    });
  }

  /* ===== 2. Prefix-Cache-stabiler Kontextbau & sanfte Kompaktierung ===== */
  function kuerzenSatz(text, max) {
    var s = String(text || "").replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    var schnitt = s.slice(0, max);
    var punkt = Math.max(schnitt.lastIndexOf(". "), schnitt.lastIndexOf("? "), schnitt.lastIndexOf("! "));
    return (punkt > max * 0.55 ? schnitt.slice(0, punkt + 1) : schnitt) + " […]";
  }

  function kontext(opt) {
    opt = opt || {};
    var basisSystem = String(opt.systemStatisch || "").trim();
    var playbookText = acePrompt(opt.playbook || [], opt.maxRegeln || 25);
    var merk = String(opt.merk || "").trim();

    /* Stabiler System-Block: ändert sich nur bei neuem Playbook/Merktext -> Prefix-Cache-Treffer */
    var systemStabil = [
      basisSystem,
      merk ? "DAUERHAFT ÜBER DEN NUTZER:\n" + merk : "",
      playbookText ? "BEWÄHRTE REGELN (ACE-PLAYBOOK):\n" + playbookText : ""
    ].filter(Boolean).join("\n\n");

    var msgs = (opt.verlauf || []).filter(function (m) { return m && !m.f && m.t; });
    var behalt = opt.behaltNeu || 10;
    var aeltere = msgs.length > behalt ? msgs.slice(0, msgs.length - behalt) : [];
    var neuere = msgs.slice(-behalt);

    var komprimiert = "";
    if (aeltere.length) {
      komprimiert = "KOMPAKTER GESPRÄCHSFADEN (ältere Züge):\n" + aeltere.slice(-12).map(function (m) {
        return "- " + (m.r === "user" ? "Nutzer" : "FLINK-BOT") + ": " + kuerzenSatz(m.t, 180);
      }).join("\n");
    }

    var zusatz = [
      "Heute ist der " + new Date().toLocaleDateString("de-DE") + ".",
      komprimiert,
      opt.lern ? String(opt.lern).trim() : "",
      opt.erinnerung ? String(opt.erinnerung).trim() : "",
      opt.skill ? "AKTIVER MODUS:\n" + String(opt.skill).trim() : ""
    ].filter(Boolean).join("\n\n");

    var contents = neuere.map(function (m) {
      return { role: m.r === "user" ? "user" : "model", parts: [{ text: String(m.t) }] };
    });

    /* Dynamischen Kontext erst an die letzte Nutzer-Nachricht anhängen, nie in den System-Prompt */
    if (zusatz && contents.length) {
      for (var i = contents.length - 1; i >= 0; i--) {
        if (contents[i].role === "user") {
          contents[i].parts[0].text = "[KONTEXT FÜR DIESE ANTWORT]\n" + zusatz + "\n[/KONTEXT]\n\n" + contents[i].parts[0].text;
          break;
        }
      }
    }

    return { system: systemStabil, contents: contents, gekuerzt: aeltere.length };
  }

  /* ===== 3. Deterministisches ACE-Playbook (kein LLM-Neuschrieb, kein Kontext-Kollaps) ===== */
  function worte(s) {
    var m = String(s || "").toLowerCase().match(/[a-zäöüß0-9]{3,}/g) || [];
    var set = {};
    for (var i = 0; i < m.length; i++) set[m[i]] = 1;
    return set;
  }

  function jaccard(a, b) {
    var wa = worte(a), wb = worte(b), schnitt = 0, verein = 0, k;
    for (k in wa) { verein++; if (wb[k]) schnitt++; }
    for (k in wb) { if (!wa[k]) verein++; }
    return verein ? schnitt / verein : 0;
  }

  function aceMerge(playbook, kandidaten, opt) {
    opt = opt || {};
    var schwelle = opt.schwelle || 0.62;
    var maxRegeln = opt.maxRegeln || 40;
    var liste = (playbook || []).map(function (r) { return Object.assign({}, r); });
    var jetzt = Date.now();

    (kandidaten || []).forEach(function (k) {
      var text = String(k && k.text || k || "").trim().slice(0, 260);
      if (text.length < 12) return;
      var treffer = null;
      for (var i = 0; i < liste.length; i++) {
        if (jaccard(liste[i].text, text) >= schwelle) { treffer = liste[i]; break; }
      }
      if (treffer) {
        treffer.gut = (treffer.gut || 1) + 1;
        treffer.zeit = jetzt;
      } else {
        liste.push({
          id: "R" + String(liste.length + 1).padStart(3, "0") + "_" + (jetzt % 10000),
          text: text,
          bereich: (k && k.bereich) || "allgemein",
          gut: 1,
          schlecht: 0,
          zeit: jetzt
        });
      }
    });

    /* Schädliche Regeln entfernen und auf maxRegeln begrenzen */
    liste = liste.filter(function (r) { return !((r.schlecht || 0) >= 3 && r.schlecht > (r.gut || 0)); });
    if (liste.length > maxRegeln) {
      liste.sort(function (a, b) {
        var sa = (a.gut || 0) - (a.schlecht || 0) * 1.5;
        var sb = (b.gut || 0) - (b.schlecht || 0) * 1.5;
        return sb - sa || (b.zeit || 0) - (a.zeit || 0);
      });
      liste = liste.slice(0, maxRegeln);
    }
    /* Stabile Sortierung nach ID erhält den Prefix-Cache */
    liste.sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
    return liste;
  }

  function aceWerten(playbook, ids, positiv) {
    var map = {};
    (ids || []).forEach(function (id) { map[id] = 1; });
    return (playbook || []).map(function (r) {
      if (!map[r.id]) return r;
      var neu = Object.assign({}, r);
      if (positiv) neu.gut = (neu.gut || 0) + 1;
      else neu.schlecht = (neu.schlecht || 0) + 1;
      return neu;
    });
  }

  function acePrompt(playbook, maxRegeln) {
    var aktiv = (playbook || []).filter(function (r) { return (r.gut || 0) >= (r.schlecht || 0); });
    if (!aktiv.length) return "";
    return aktiv.slice(0, maxRegeln || 25).map(function (r) {
      return "[" + r.id + "] " + r.text;
    }).join("\n");
  }

  /* ===== 4. IndexedDB-Speicher (sprengt die 5-MB-localStorage-Grenze) ===== */
  var DB_NAME = "flinkbot_db_v1", STORE = "kv", dbPromise = null;

  function oeffneDb() {
    if (dbPromise) return dbPromise;
    if (!root.indexedDB) return Promise.reject(new Error("kein IndexedDB"));
    dbPromise = new Promise(function (ok, nein) {
      var req = root.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = function () { ok(req.result); };
      req.onerror = function () { dbPromise = null; nein(req.error); };
    });
    return dbPromise;
  }

  var speicher = {
    lies: function (key, std) {
      return oeffneDb().then(function (db) {
        return new Promise(function (ok, nein) {
          var tx = db.transaction(STORE, "readonly");
          var r = tx.objectStore(STORE).get(key);
          r.onsuccess = function () { ok(r.result === undefined ? std : r.result); };
          r.onerror = function () { nein(r.error); };
        });
      }).catch(function () {
        try { var v = localStorage.getItem(key); return v === null ? std : JSON.parse(v); } catch (e) { return std; }
      });
    },
    schreib: function (key, val) {
      return oeffneDb().then(function (db) {
        return new Promise(function (ok, nein) {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).put(val, key);
          tx.oncomplete = function () { ok(true); };
          tx.onerror = function () { nein(tx.error); };
        });
      }).catch(function () {
        try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
      });
    },
    weg: function (key) {
      return oeffneDb().then(function (db) {
        return new Promise(function (ok, nein) {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).delete(key);
          tx.oncomplete = function () { ok(true); };
          tx.onerror = function () { nein(tx.error); };
        });
      }).catch(function () {
        try { localStorage.removeItem(key); return true; } catch (e) { return false; }
      });
    }
  };

  root.FBTurbo = {
    streamPatch: streamPatch,
    kontext: kontext,
    aceMerge: aceMerge,
    aceWerten: aceWerten,
    acePrompt: acePrompt,
    speicher: speicher
  };
})(typeof window !== "undefined" ? window : globalThis);
