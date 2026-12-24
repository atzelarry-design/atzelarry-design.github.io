
/* TARAMAX – Quellen aus offenen Datenbanken (ohne Konto, ohne Schluessel).
   Crossref (Aufsaetze, Buchkapitel, Buecher mit DOI), doi.org (alle DOI-Vergabestellen),
   Open Library und Google Books (Buecher per ISBN), Wikipedia (nur als Einstieg, nicht zitierfaehig).
   Einfaches JavaScript; alle Netzzugriffe laufen ueber HWQ.api.fetch (fuer Tests austauschbar). */
var HWQ = (function () {
  "use strict";
  var api = { fetch: null, crossref: "https://api.crossref.org", doiorg: "https://doi.org", openlibrary: "https://openlibrary.org",
    googlebooks: "https://www.googleapis.com/books/v1", wikipedia: "https://de.wikipedia.org", heute: null };

  function fehler(code, text) { var e = new Error(text); e.code = code; return e; }
  function heute() {
    if (api.heute) { return api.heute; }
    var d = new Date(); function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }
  function einmal(url, opts) {
    var f = api.fetch || (typeof fetch !== "undefined" ? fetch : null);
    if (!f) { return Promise.reject(fehler("kein_netz", "Dieser Browser kann keine Internetabfragen senden.")); }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { ctrl.abort(); } }, (opts && opts.timeout) || 15000);
    var init = { method: "GET", headers: (opts && opts.headers) || {} };
    if (ctrl) { init.signal = ctrl.signal; }
    return f(url, init).then(function (r) {
      clearTimeout(timer);
      if (r.status === 404) { throw fehler("nicht_gefunden", "nicht gefunden"); }
      if (r.status === 429) {
        var w = parseInt(r.headers && r.headers.get && r.headers.get("retry-after"), 10) || 0;
        return (r.text ? r.text().then(null, function () { return ""; }) : Promise.resolve("")).then(function (t) {
          /* OpenAlex gibt jedem Anschluss ohne Konto nur ein kleines Tagesguthaben (seit Februar 2026). Ist es leer, hilft Warten nicht. */
          if (/daily_budget|daily budget|daily limit/i.test(String(t))) { throw fehler("tageslimit", "Diese Datenbank hat für heute genug Anfragen von deinem Anschluss bekommen. Morgen geht es wieder."); }
          var e = fehler("limit", "Der Dienst bremst gerade (zu viele Anfragen). Versuch es in einer Minute noch einmal."); e.warte = w; throw e;
        });
      }
      if (!r.ok) { throw fehler("http", "Der Dienst antwortet mit Fehler " + r.status + "."); }
      return r.json();
    }, function () {
      clearTimeout(timer);
      throw fehler("netz", "Keine Verbindung zur Datenbank. Bist du online?");
    });
  }
  /* Mehrere Leute im selben WLAN zählen bei den Datenbanken als ein Anschluss. Crossref erlaubt ohne Anmeldung eine Suche pro Sekunde
     und nur eine zur selben Zeit (seit Juli 2026). Darum stehen Suchen dort an, und wer gebremst wird, wartet kurz und fragt noch einmal. */
  var reihe = Promise.resolve(), zuletzt = 0;
  function anstehen(tun) {
    var lauf = reihe.then(function () { var rest = 1100 - (Date.now() - zuletzt); return rest > 0 ? new Promise(function (ok) { setTimeout(ok, rest); }) : null; }).then(function () { zuletzt = Date.now(); return tun(); });
    reihe = lauf.then(function () {}, function () {}); return lauf;
  }
  function holen(url, opts) {
    var echt = !api.fetch, cr = echt && url.indexOf(api.crossref + "/works?") === 0, n = 0;
    function los() { return cr ? anstehen(function () { return einmal(url, opts); }) : einmal(url, opts); }
    return (function versuch() {
      var t0 = Date.now();
      return los().then(null, function (e) {
        /* Bremst Crossref, fehlt der Antwort die Erlaubnis für Browser. Dann sieht es aus wie „kein Netz“, kommt aber sofort. Auch das ist ein Bremsen. */
        var gebremst = e.code === "limit" || cr && e.code === "netz" && Date.now() - t0 < 4000 && !(typeof navigator !== "undefined" && navigator.onLine === false);
        if (!gebremst || !echt || n >= 2) { throw e; } n++;
        return new Promise(function (ok) { setTimeout(ok, Math.max(1200, Math.min(6000, (e.warte || 0) * 1000 || 1500 * n))); }).then(versuch);
      });
    })();
  }

  // ------------------------------------------------------------------ Hilfen
  function sauber(s) {
    return String(s === undefined || s === null ? "" : s).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function erstes(x) { return Object.prototype.toString.call(x) === "[object Array]" ? (x.length ? x[0] : "") : (x || ""); }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss")
      .replace(/[àáâãå]/g, "a").replace(/[èéêë]/g, "e").replace(/[ìíîï]/g, "i").replace(/[òóôõø]/g, "o").replace(/[ùúû]/g, "u")
      .replace(/ç/g, "c").replace(/ñ/g, "n").replace(/[^a-z0-9]+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function worte(s) { var n = norm(s); return n ? n.split(" ") : []; }
  function nachname(a) { return String(a || "").split(",")[0].replace(/^\s+|\s+$/g, ""); }

  function doiAusText(t) {
    var m = /10\.\d{4,9}\/[^\s"<>]+/.exec(String(t || ""));
    if (!m) { return ""; }
    return m[0].replace(/[.,;:)\]]+$/, "");
  }
  function isbnGueltig(roh) {
    var s = String(roh).replace(/[^0-9Xx]/g, "").toUpperCase(), i, sum = 0;
    if (s.length === 10) {
      for (i = 0; i < 10; i++) { var c = s.charAt(i) === "X" ? 10 : parseInt(s.charAt(i), 10); if (isNaN(c) || (c === 10 && i !== 9)) { return ""; } sum += c * (10 - i); }
      return sum % 11 === 0 ? s : "";
    }
    if (s.length === 13 && /^\d+$/.test(s)) {
      for (i = 0; i < 13; i++) { sum += parseInt(s.charAt(i), 10) * (i % 2 ? 3 : 1); }
      return sum % 10 === 0 ? s : "";
    }
    return "";
  }
  function isbnAusText(t) {
    var re = /(?:97[89][\s-]?)?\d{1,5}[\s-]?\d{1,7}[\s-]?\d{1,7}[\s-]?[\dXx]/g, m, s = String(t || "");
    while ((m = re.exec(s))) { var ok = isbnGueltig(m[0]); if (ok) { return ok; } }
    return "";
  }
  function erkenne(eingabe) {
    var doi = doiAusText(eingabe); if (doi) { return { art: "doi", wert: doi }; }
    var isbn = isbnAusText(eingabe); if (isbn) { return { art: "isbn", wert: isbn }; }
    return { art: "text", wert: String(eingabe || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "") };
  }

  // ------------------------------------------------------------------ Datensatz -> Quelle (Format der Zitierhilfe)
  var TYPEN = { "journal-article": "zeitschrift", "article-journal": "zeitschrift", "article": "zeitschrift",
    "book-chapter": "kapitel", "book-section": "kapitel", "book-part": "kapitel", "chapter": "kapitel", "proceedings-article": "kapitel",
    "paper-conference": "kapitel", "reference-entry": "kapitel", "book": "buch", "monograph": "buch", "edited-book": "buch", "reference-book": "buch",
    "report": "buch", "dissertation": "buch", "thesis": "buch", "posted-content": "zeitschrift" };
  function namen(liste) {
    var out = [], inst = "", i;
    for (i = 0; i < (liste || []).length; i++) {
      var a = liste[i];
      if (a.family) { out.push(sauber(a.family) + (a.given ? ", " + sauber(a.given) : "")); }
      else if (a.name || a.literal) { if (!inst) { inst = sauber(a.name || a.literal); } }
    }
    return { personen: out, institution: inst };
  }
  function jahrAus(it) {
    var felder = ["issued", "published", "published-print", "published-online", "created"], i;
    for (i = 0; i < felder.length; i++) {
      var d = it[felder[i]];
      if (d && d["date-parts"] && d["date-parts"][0] && d["date-parts"][0][0]) { return String(d["date-parts"][0][0]); }
    }
    return "";
  }
  /* Macht aus einem Crossref- oder CSL-Datensatz eine Quelle. Nichts wird ergaenzt, was der Datensatz nicht enthaelt. */
  function ausCrossref(it, dienst) {
    var typRoh = it.type || "", typ = TYPEN[typRoh] || (erstes(it["container-title"]) ? "zeitschrift" : "buch");
    var au = namen(it.author), hrsg = namen(it.editor), titel = sauber(erstes(it.title)), unter = sauber(erstes(it.subtitle));
    if (!unter && titel.indexOf(": ") > 0) { var k = titel.indexOf(": "); unter = titel.slice(k + 2); titel = titel.slice(0, k); }
    var q = { typ: typ, typRoh: typRoh, autoren: au.personen, institution: au.institution, jahr: jahrAus(it), titel: titel, untertitel: unter,
      zeitschrift: "", sammelband: "", herausgeber: [], jahrgang: sauber(it.volume), heft: sauber(it.issue),
      seiten: sauber(it.page || it["article-number"]), doi: String(it.DOI || "").toLowerCase(), verlag: sauber(it.publisher),
      ort: sauber(it["publisher-location"]), isbn: erstes(it.ISBN), url: it.URL || (it.DOI ? "https://doi.org/" + it.DOI : ""),
      kurzfassung: sauber(it.abstract).replace(/^(abstract|zusammenfassung)[:.\s]+/i, ""), score: it.score || 0,
      hinweise: [], geprueft: { dienst: dienst || "Crossref", datum: heute() } };
    var behaelter = sauber(erstes(it["container-title"]));
    if (typ === "zeitschrift") { q.zeitschrift = behaelter; }
    if (typ === "kapitel") { q.sammelband = behaelter; q.herausgeber = hrsg.personen; if (!hrsg.personen.length) { q.hinweise.push("Herausgeber*innen des Bandes fehlen im Datensatz – im Buch nachsehen."); } }
    if (typ === "buch" && !q.autoren.length && hrsg.personen.length) { q.autoren = hrsg.personen; q.hinweise.push("Herausgeberwerk: hinter den Namen „(Hrsg.)“ ergänzen."); }
    if (typ !== "zeitschrift" && !q.ort) { q.hinweise.push("Der Verlagsort fehlt im Datensatz – im Buch nachsehen."); }
    if (!q.jahr) { q.hinweise.push("Das Erscheinungsjahr fehlt im Datensatz."); }
    if (!TYPEN[typRoh] && typRoh) { q.hinweise.push("Ungewöhnliche Quellenart („" + typRoh + "“) – Angabe von Hand prüfen."); }
    return q;
  }

  // ------------------------------------------------------------------ Abfragen
  var FELDER = "DOI,type,title,subtitle,author,editor,issued,container-title,volume,issue,page,article-number,publisher,publisher-location,abstract,URL,score,ISBN";
  var ARTEN = "type:journal-article,type:book-chapter,type:book,type:monograph,type:edited-book,type:proceedings-article,type:report,type:dissertation";
  function crossrefListe(param, wert, n, thema) {
    var url = api.crossref + "/works?" + param + "=" + encodeURIComponent(wert) + "&rows=" + (n || 5);
    var voll = url + "&select=" + FELDER + (thema ? "&filter=" + ARTEN : "");
    function lies(j) { var out = [], items = (j.message && j.message.items) || []; for (var i = 0; i < items.length; i++) { out.push(ausCrossref(items[i])); } return out; }
    return holen(voll).then(lies, function (e) {
      if (e.code !== "http") { throw e; }
      return holen(url).then(lies);            // falls der Dienst die Feldauswahl ablehnt: ohne sie noch einmal
    });
  }
  /* Sucht eine bestimmte Literaturangabe (Titel, Namen, Jahr). */
  function crossrefAngabe(text, n) { return crossrefListe("query.bibliographic", String(text).slice(0, 300), n || 3, false); }
  /* Sucht Literatur zu einem Thema. */
  function crossrefThema(suche, n) { return crossrefListe("query", String(suche).slice(0, 200), n || 6, true); }
  function doiSuche(doi) {
    return holen(api.crossref + "/works/" + encodeURIComponent(doi)).then(function (j) { return ausCrossref(j.message); }, function (e) {
      if (e.code !== "nicht_gefunden") { throw e; }
      // nicht bei Crossref: bei doi.org nachfragen (DataCite, mEDRA und andere Vergabestellen)
      return holen(api.doiorg + "/" + encodeURI(doi), { headers: { Accept: "application/vnd.citationstyles.csl+json" } })
        .then(function (csl) { return ausCrossref(csl, "doi.org"); });
    });
  }
  function isbnSuche(isbn) {
    return holen(api.openlibrary + "/api/books?bibkeys=ISBN:" + isbn + "&format=json&jscmd=data").then(function (j) {
      var d = j["ISBN:" + isbn];
      if (!d) { throw fehler("nicht_gefunden", "nicht gefunden"); }
      var au = [], i;
      for (i = 0; i < (d.authors || []).length; i++) { au.push(nameDrehen(d.authors[i].name)); }
      var jahr = /(1[5-9]|20)\d{2}/.exec(d.publish_date || "");
      return { typ: "buch", typRoh: "book", autoren: au, institution: "", jahr: jahr ? jahr[0] : "", titel: sauber(d.title), untertitel: sauber(d.subtitle),
        zeitschrift: "", sammelband: "", herausgeber: [], jahrgang: "", heft: "", seiten: "", doi: "", isbn: isbn,
        verlag: d.publishers && d.publishers[0] ? sauber(d.publishers[0].name) : "", ort: d.publish_places && d.publish_places[0] ? sauber(d.publish_places[0].name) : "",
        url: d.url || "", kurzfassung: "", score: 0, hinweise: ["Namen stammen aus Open Library – Schreibweise und Reihenfolge am Buch prüfen."],
        geprueft: { dienst: "Open Library", datum: heute() } };
    }).then(null, function (e) {
      if (e.code !== "nicht_gefunden") { throw e; }
      return holen(api.googlebooks + "/volumes?q=isbn:" + isbn).then(function (j) {
        var v = j.items && j.items[0] && j.items[0].volumeInfo;
        if (!v) { throw fehler("nicht_gefunden", "nicht gefunden"); }
        var au = [], i; for (i = 0; i < (v.authors || []).length; i++) { au.push(nameDrehen(v.authors[i])); }
        var jahr = /(1[5-9]|20)\d{2}/.exec(v.publishedDate || "");
        return { typ: "buch", typRoh: "book", autoren: au, institution: "", jahr: jahr ? jahr[0] : "", titel: sauber(v.title), untertitel: sauber(v.subtitle),
          zeitschrift: "", sammelband: "", herausgeber: [], jahrgang: "", heft: "", seiten: "", doi: "", isbn: isbn, verlag: sauber(v.publisher), ort: "",
          url: v.infoLink || "", kurzfassung: "", score: 0,
          hinweise: ["Der Verlagsort fehlt im Datensatz – im Buch nachsehen.", "Namen stammen aus Google Books – Schreibweise am Buch prüfen."],
          geprueft: { dienst: "Google Books", datum: heute() } };
      });
    });
  }
  function nameDrehen(n) {     // "Umberto Eco" -> "Eco, Umberto"
    n = sauber(n); if (n.indexOf(",") !== -1) { return n; }
    var t = n.split(" "); if (t.length < 2) { return n; }
    return t[t.length - 1] + ", " + t.slice(0, -1).join(" ");
  }
  /* Wikipedia: nur Einstieg zum Verstehen, keine zitierfaehige Quelle. */
  function wikipedia(begriff) {
    var url = api.wikipedia + "/w/api.php?action=query&generator=search&gsrsearch=" + encodeURIComponent(begriff) +
      "&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exchars=900&format=json&origin=*";
    return holen(url).then(function (j) {
      var seiten = j.query && j.query.pages, k;
      for (k in (seiten || {})) { if (seiten[k].extract) { return { titel: seiten[k].title, text: sauber(seiten[k].extract), url: api.wikipedia + "/wiki/" + encodeURIComponent(seiten[k].title.replace(/ /g, "_")) }; } }
      throw fehler("nicht_gefunden", "nicht gefunden");
    });
  }

  // ------------------------------------------------------------------ Vergleich: Angabe gegen Datensatz
  function vergleich(text, q) {
    var tw = worte(text), set = {}, i, titelWorte = worte(q.titel + " " + (q.untertitel || "")), lang = [], da = 0;
    for (i = 0; i < tw.length; i++) { set[tw[i]] = true; }
    for (i = 0; i < titelWorte.length; i++) { if (titelWorte[i].length >= 4) { lang.push(titelWorte[i]); } }
    if (lang.length < 3) { lang = titelWorte; }
    for (i = 0; i < lang.length; i++) { if (set[lang[i]]) { da++; } }
    var anteil = lang.length ? da / lang.length : 0;
    var jahre = String(text).match(/\b(1[5-9]|20)\d{2}\b/g) || [], jahrOk = !q.jahr || jahre.indexOf(String(q.jahr)) !== -1;
    var erster = q.autoren && q.autoren.length ? worte(nachname(q.autoren[0])) : worte(q.institution), autorOk = !erster.length;
    for (i = 0; i < erster.length; i++) { if (erster[i].length > 1 && set[erster[i]]) { autorOk = true; } }
    var ab = [];
    if (!jahrOk) { ab.push("Jahr: in deiner Angabe " + (jahre.length ? jahre.join("/") : "keines") + ", in der Datenbank " + q.jahr); }
    if (!autorOk) { ab.push("Erste*r Autor*in laut Datenbank: " + (q.autoren[0] || q.institution)); }
    if (anteil < 0.8) { ab.push("Titel laut Datenbank: „" + q.titel + (q.untertitel ? ". " + q.untertitel : "") + "“"); }
    var status = (anteil >= 0.8 && autorOk && jahrOk) ? "ok" : ((anteil >= 0.6 && (autorOk || jahrOk)) ? "warn" : "fail");
    return { status: status, anteil: anteil, jahrOk: jahrOk, autorOk: autorOk, abweichungen: ab };
  }
  /* Prueft EINE Literaturangabe. Ergebnis: status ok | warn | fail | offen (nicht pruefbar), mit Begruendung. */
  function pruefeEintrag(text) {
    var e = erkenne(text);
    function ergebnis(status, weg, q, meldung, ab) { return { eintrag: text, status: status, weg: weg, treffer: q || null, meldung: meldung, abweichungen: ab || [] }; }
    if (e.art === "doi") {
      return doiSuche(e.wert).then(function (q) {
        var v = vergleich(text, q);
        var ohneDoi = text.replace(e.wert, "").replace(/https?:\/\/(?:dx\.)?doi\.org\/?/i, "").replace(/\bdoi\b:?/i, "");
        if (worte(ohneDoi).length < 3) { return ergebnis("ok", "DOI", q, "Die DOI gibt es. Sie gehört zu diesem Titel.", []); }
        if (v.anteil < 0.5) { return ergebnis("warn", "DOI", q, "Die DOI gibt es, sie gehört aber zu einem anderen Titel.", v.abweichungen); }
        return ergebnis(v.status === "fail" ? "warn" : v.status, "DOI", q, v.status === "ok" ? "DOI und Angaben stimmen überein." : "Die DOI stimmt, aber einzelne Angaben weichen ab.", v.abweichungen);
      }, function (err) {
        if (err.code === "nicht_gefunden") { return ergebnis("fail", "DOI", null, "Diese DOI gibt es nicht (weder bei Crossref noch bei doi.org). Tippfehler – oder die Quelle ist erfunden."); }
        return ergebnis("offen", "DOI", null, err.message);
      });
    }
    if (e.art === "isbn") {
      return isbnSuche(e.wert).then(function (q) {
        var v = vergleich(text, q);
        return ergebnis(v.status === "fail" ? "warn" : v.status, "ISBN", q, v.status === "ok" ? "ISBN und Angaben stimmen überein." : "Die ISBN gehört zu diesem Buch – vergleiche die Angaben.", v.abweichungen);
      }, function (err) {
        if (err.code === "nicht_gefunden") { return ergebnis("offen", "ISBN", null, "Die ISBN ist formal gültig, steht aber nicht in Open Library oder Google Books. Im Bibliothekskatalog prüfen."); }
        return ergebnis("offen", "ISBN", null, err.message);
      });
    }
    return crossrefAngabe(e.wert, 3).then(function (liste) {
      var best = null, bv = null, i;
      for (i = 0; i < liste.length; i++) { var v = vergleich(text, liste[i]); if (!bv || v.anteil > bv.anteil) { best = liste[i]; bv = v; } }
      if (best && bv.status === "ok") { return ergebnis("ok", "Titelsuche", best, "In Crossref gefunden; Titel, Jahr und Name stimmen überein.", []); }
      if (best && bv.status === "warn") { return ergebnis("warn", "Titelsuche", best, "Etwas Ähnliches gefunden – vergleiche die Angaben.", bv.abweichungen); }
      return ergebnis("offen", "Titelsuche", null, "In Crossref nicht gefunden. Das heißt nicht, dass es die Quelle nicht gibt: Bücher, Berichte und Webseiten fehlen dort oft. Bitte selbst prüfen (Bibliothekskatalog, Verlag, Originalseite).");
    }, function (err) { return ergebnis("offen", "Titelsuche", null, err.message); });
  }
  /* Teilt eine eingefuegte Literaturliste in Eintraege. Leerzeilen trennen immer; sonst beginnt ein neuer Eintrag dort,
     wo eine Zeile wie ein Eintragsanfang aussieht ("Name, V.", "Institution (2016)", "Vorname Name: Titel"). */
  function eintragsAnfang(z) {
    z = z.replace(/^\s*(?:[-•*]|\[\d+\]|\d+[.)])\s*/, "");
    if (/^In:/.test(z)) { return false; }
    return /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüßéè'\-]+(?: [a-z]+){0,2}, [A-ZÄÖÜ]/.test(z) || /^[^()]{3,70}\((?:1[5-9]|20)\d{2}[a-z]?\)/.test(z) ||
      /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüßéè'\-.]+(?: [A-Za-zÄÖÜäöüßéè'\-.]+){0,3}: /.test(z);
  }
  function listeTeilen(text) {
    var zeilen = String(text || "").replace(/\r/g, "").split("\n"), out = [], akt = "", leer = true, irgendein = false, i;
    for (i = 0; i < zeilen.length; i++) { if (eintragsAnfang(zeilen[i])) { irgendein = true; } }
    function ablegen() {
      var t = akt.replace(/\s+/g, " ").replace(/^\s*(?:[-•*]|\[\d+\]|\d+[.)])\s*/, "").replace(/^\s+|\s+$/g, "");
      if (t.length >= 12) { out.push(t); }
      akt = "";
    }
    for (i = 0; i < zeilen.length; i++) {
      var z = zeilen[i];
      if (!/\S/.test(z)) { ablegen(); leer = true; continue; }
      if (leer || !irgendein || eintragsAnfang(z)) { ablegen(); akt = z; } else { akt += " " + z; }
      leer = false;
    }
    ablegen();
    return out;
  }
  function listePruefen(text, fortschritt) {
    var teile = listeTeilen(text).slice(0, 40), out = [], i = 0;
    return new Promise(function (fertig) {
      function weiter() {
        if (i >= teile.length) { fertig(out); return; }
        pruefeEintrag(teile[i]).then(function (r) { out.push(r); i++; if (fortschritt) { fortschritt(i, teile.length); } setTimeout(weiter, 120); });
      }
      weiter();
    });
  }

  // ------------------------------------------------------------------ Recherche zu einem Thema
  var STOPP = " der die das ein eine einen einem einer und oder aber wie was wer wo warum wieso weshalb welche welcher welches ist sind war waren wird werden kann können soll sollen muss müssen " +
    "hat haben gibt es zu zum zur in im an am auf aus bei mit von vom für über unter nach vor durch gegen ohne um als auch noch nur nicht kein keine sich ich du er sie wir ihr mein dein " +
    "man dass ob wenn dann denn sehr mehr viel viele wenig gut besser eigentlich überhaupt bitte erkläre erklär mir mal genau the a an of and or to in on for with is are what how why does do " +
    "ab so da ja je wo es er zu um ob am an im in du mit bei darf dürfen eine einen richtig heißt bedeutet ";
  function suchbegriffe(frage) {
    var w = String(frage || "").toLowerCase().replace(/[^a-zäöüß0-9\- ]+/g, " ").split(/\s+/), out = [], i;
    for (i = 0; i < w.length; i++) { if (w[i].length > 1 && STOPP.indexOf(" " + w[i] + " ") === -1 && out.indexOf(w[i]) === -1) { out.push(w[i]); } }
    return out.slice(0, 8).join(" ");
  }
  /* Fuehrt mehrere Suchen aus, entfernt Doppelte und ordnet: Relevanz, mit Kurzfassung zuerst. */
  /* Zweite Datenbank: OpenAlex (frei). Findet auch, was Crossref nicht hat, und kennt frei lesbare Fassungen. Faellt sie aus, bleibt Crossref. */
  function ausOpenAlex(it) {
    var b = it.biblio || {}, o = ((it.primary_location || {}).source || {}), doi = String(it.doi || "").replace(/^https?:\/\/doi\.org\//i, "").toLowerCase(), wort = [], k, i, inv = it.abstract_inverted_index || {}, frei = (it.open_access || {}).oa_url || "";
    for (k in inv) { for (i = 0; i < inv[k].length; i++) { wort[inv[k][i]] = k; } }
    var typ = it.type === "book" ? "buch" : it.type === "book-chapter" ? "kapitel" : "zeitschrift", t = sauber(it.title), u = "", d = t.indexOf(": "); if (d > 0) { u = t.slice(d + 2); t = t.slice(0, d); }
    var q = { typ: typ, typRoh: it.type || "", autoren: (it.authorships || []).slice(0, 12).map(function (a) { return nameDrehen(sauber((a.author || {}).display_name)); }).filter(Boolean), institution: "", jahr: it.publication_year || "", titel: t, untertitel: u, zeitschrift: typ === "zeitschrift" ? sauber(o.display_name) : "", sammelband: typ === "kapitel" ? sauber(o.display_name) : "", herausgeber: [], jahrgang: sauber(b.volume), heft: sauber(b.issue), seiten: b.first_page ? b.first_page + (b.last_page && b.last_page !== b.first_page ? "-" + b.last_page : "") : "", doi: doi, verlag: "", ort: "", isbn: "", url: it.doi || it.id || "", zitiert: it.cited_by_count || 0, kurzfassung: sauber(wort.join(" ")).slice(0, 4000), score: 0, zugang: it.open_access && it.open_access.is_oa !== undefined ? (it.open_access.is_oa ? "frei" : "kosten") : "", frei: /^https:/.test(frei) ? frei : it.open_access && it.open_access.is_oa && doi ? "https://doi.org/" + doi : "", hinweise: [], geprueft: { dienst: "OpenAlex", datum: heute() } };
    if (!doi) { q.hinweise.push("Ohne DOI – Angaben im Original nachsehen."); } if (typ !== "zeitschrift") { q.hinweise.push("Verlag und Ort fehlen im Datensatz – im Buch nachsehen."); } return q;
  }
  var OA_FELD = "&select=id,doi,title,type,cited_by_count,publication_year,authorships,biblio,primary_location,open_access,abstract_inverted_index";
  /* Kostet das Geld? OpenAlex weiss zu fast jeder DOI, ob es eine kostenlose Fassung gibt. Ergaenzt auch fehlende Kurzfassungen. */
  function zugangPruefen(l) {
    l = l.filter(function (q) { return q.doi && !/[|,]/.test(q.doi); }).slice(0, 40); if (!l.length) { return Promise.resolve(l); }
    return holen("https://api.openalex.org/works?per-page=50" + OA_FELD + "&filter=doi:" + encodeURIComponent(l.map(function (q) { return q.doi; }).join("|"))).then(function (j) {
      var da = {}; (j.results || []).map(ausOpenAlex).forEach(function (x) { if (x.doi) { da[x.doi] = x; } });
      l.forEach(function (q) { var x = da[String(q.doi).toLowerCase()]; if (!x) { return; } q.zugang = x.zugang; if (x.frei) { q.frei = x.frei; } if (!q.kurzfassung) { q.kurzfassung = x.kurzfassung; } }); return l;
    });
  }
  function openAlex(suche, n, nurFrei) { return holen("https://api.openalex.org/works?per-page=" + (n || 6) + OA_FELD + (nurFrei ? "&filter=is_oa:true" : "") + "&search=" + encodeURIComponent(String(suche).slice(0, 200))).then(function (j) { return (j.results || []).map(ausOpenAlex); }); }
  /* o.frei = nur, was man kostenlos ganz lesen kann. Ohne Angabe gilt die Einstellung der Person (api.nurFrei). */
  function recherche(suchen, n, o) {
    var nurFrei = o && o.frei !== undefined ? !!o.frei : !!(api.nurFrei && api.nurFrei());
    var alle = [], gesehen = {}, i = 0, fehlerText = "", crGut = 0, oaVoll = false;
    /* Treffer aus OpenAlex einsortieren: Bekanntes ergaenzen (freier Volltext, Kurzfassung), Neues aufnehmen */
    function ausOpenAlex(l) {
      l.forEach(function (q, k) { var key = q.doi || norm(q.titel), da = null; if (!q.titel) { return; } if (gesehen[key]) { alle.forEach(function (x) { if ((x.doi || norm(x.titel)) === key) { da = x; } }); if (da && q.frei) { da.frei = q.frei; } if (da && q.zugang) { da.zugang = q.zugang; } if (da && !da.kurzfassung) { da.kurzfassung = q.kurzfassung; } if (da) { da.rang += 0.3; } return; } gesehen[key] = true; q.rang = 0.75 - k * 0.06 + (q.kurzfassung ? 0.2 : 0) + (q.autoren.length ? 0 : -0.4); alle.push(q); });
    }
    return new Promise(function (fertig, abbruch) {
      function ende() {
        if (!alle.length && fehlerText) { abbruch(fehler("netz", fehlerText)); return; }
        var ohne = alle.filter(function (q) { return q.doi && !q.zugang; });
        (ohne.length && !oaVoll ? zugangPruefen(ohne).then(null, function (e) { if (e.code === "tageslimit") { oaVoll = true; } if (!fehlerText) { fehlerText = e.message; } }) : Promise.resolve()).then(function () {
          if (nurFrei) { var vorher = alle.length; alle = alle.filter(function (q) { return q.zugang === "frei"; }); if (!alle.length && vorher && (fehlerText || oaVoll)) { abbruch(oaVoll ? fehler("tageslimit", "Was kostenlos lesbar ist, kann ich heute nicht mehr prüfen: Die Datenbank dafür hat für deinen Anschluss ihr Tageslimit erreicht. Tippe auf „Alle Quellen“ oder versuch es morgen.") : fehler("netz", "Ob etwas kostenlos ist, kann ich gerade nicht prüfen. Versuch es gleich noch einmal.")); return; } }
          var titel = {}; alle.sort(function (a, b) { return b.rang - a.rang; }); fertig(alle.filter(function (q) { var k = norm(q.titel) + "|" + nachname(q.autoren[0]); if (titel[k]) { return false; } titel[k] = 1; return true; }).slice(0, n || 8));          // dieselbe Arbeit in zwei Auflagen nur einmal
        });
      }
      function weiter() {
        if (i >= suchen.length) {
          /* OpenAlex wird immer gefragt. Hat Crossref gar nicht geantwortet (23.12.2026 erlebt: Crossref langsam, OpenAlex schnell),
             traegt OpenAlex die Suche allein, dann mit allen Suchworten. Frueher brach die ganze Suche ab. */
          var worte = crGut && !nurFrei ? suchen.slice(0, 2) : suchen.slice(0, 3), j = 0, oaGut = 0;
          (function naechstes() {
            if (j >= worte.length) { ende(); return; }
            openAlex(worte[j], nurFrei ? 12 : crGut ? 6 : 8, nurFrei).then(function (l) { oaGut++; ausOpenAlex(l); }, function (e) { if (e.code === "tageslimit") { oaVoll = true; j = worte.length; } if (!fehlerText) { fehlerText = e.message; } if (!oaGut) { j = worte.length; } }).then(function () { j++; setTimeout(naechstes, 120); });
          })();
          return;
        }
        crossrefThema(suchen[i], 6).then(function (liste) {
          crGut++;
          var top = liste.length ? (liste[0].score || 1) : 1;
          for (var k = 0; k < liste.length; k++) {
            var q = liste[k], key = q.doi || norm(q.titel);
            if (!q.titel || gesehen[key]) { continue; }
            gesehen[key] = true;
            q.rang = (q.score || 0) / top + (q.kurzfassung ? 0.25 : 0) + (q.autoren.length ? 0.05 : -0.3) - k * 0.01;
            alle.push(q);
          }
        }, function (e) { fehlerText = e.message; if (!crGut) { i = suchen.length; } })      // antwortet Crossref schon beim ersten Mal nicht, nicht bei jedem Suchwort wieder warten
          .then(function () { i++; setTimeout(weiter, 120); });
      }
      weiter();
    });
  }
  function kurzAutoren(q) {
    var n = [], i; for (i = 0; i < q.autoren.length; i++) { n.push(nachname(q.autoren[i])); }
    if (!n.length) { return q.institution || "o. V."; }
    return n.length > 3 ? n[0] + " et al." : n.join(", ");
  }
  /* Baut die Liste GEPRUEFTE TREFFER fuer die KI. budget = Zeichen fuer alle Kurzfassungen zusammen. */
  function trefferBlock(treffer, budget) {
    var je = Math.max(160, Math.floor((budget || 6000) / Math.max(1, treffer.length))), L = [], i;
    for (i = 0; i < treffer.length; i++) {
      var q = treffer[i], ort = q.zeitschrift || q.sammelband || q.verlag;
      L.push("[" + (i + 1) + "] " + kurzAutoren(q) + " (" + (q.jahr || "o. J.") + "): " + q.titel + (q.untertitel ? ". " + q.untertitel : "") + "." + (ort ? " In: " + ort + "." : "") +
        (q.kurzfassung ? " Kurzfassung: " + q.kurzfassung.slice(0, je) + (q.kurzfassung.length > je ? " …" : "") : " (keine Kurzfassung vorhanden – nur der Titel ist bekannt)"));
    }
    return "GEPRÜFTE TREFFER (heute in der Literaturdatenbank Crossref gefunden):\n" + L.join("\n");
  }

  // ------------------------------------------------------------------ Selbstpruefung einer KI-Antwort
  var KEIN_NAME = " januar februar märz april mai juni juli august september oktober november dezember jahr jahre jahren seit ab bis im in stand ende anfang mitte von nach vor zwischen um für bereits erst etwa rund ca circa " +
    "sommer winter herbst frühjahr frühling quartal semester wintersemester sommersemester studie studien bericht quelle treffer abbildung tabelle kapitel seite band heft auflage version stufe ";
  /* Alle im Text genannten Quellen der Form „Müller 2019“, „(vgl. Müller & Kaya 2019“ oder „Müller et al.“ – ohne Monats- und Füllwörter. */
  function autorJahr(text, bekannte, max) {
    var t = String(text || ""), aus = [], m;
    var reN = /\(\s*(?:vgl\.\s*)?([A-ZÄÖÜ][A-Za-zäöüßé\-]+)(?:\s+(?:et al\.|u\.\s?a\.|und|&)(?:\s+[A-ZÄÖÜ][A-Za-zäöüßé\-]+)?)?,?\s+((?:19|20)\d{2})|([A-ZÄÖÜ][A-Za-zäöüßé\-]+)(?:\s+et al\.)?\s+\(((?:19|20)\d{2})\)|([A-ZÄÖÜ][A-Za-zäöüßé\-]+)\s+et al\./g;
    while ((m = reN.exec(t))) {
      var name = m[1] || m[3] || m[5], jahr = m[2] || m[4] || "";
      if (KEIN_NAME.indexOf(" " + name.toLowerCase() + " ") !== -1 || (bekannte && bekannte[norm(name)])) { continue; }
      var eintrag = name + (jahr ? " " + jahr : " et al.");
      if (aus.indexOf(eintrag) === -1 && aus.length < (max || 6)) { aus.push(eintrag); }
    }
    return aus;
  }
  function doisAusText(t) {
    var re = /10\.\d{4,9}\/[^\s"<>]+/g, aus = [], m;
    while ((m = re.exec(String(t || "")))) { var d = m[0].replace(/[.,;:)\]]+$/, "").toLowerCase(); if (aus.indexOf(d) === -1) { aus.push(d); } }
    return aus;
  }
  /* Grosser Rat: Welche Quellen nennen mehrere Antworten, welche nur eine? Was nur eine KI nennt, ist am ehesten erfunden. */
  function nennungen(antworten) {
    var q = {}, d = {}, i, k, liste;
    for (i = 0; i < antworten.length; i++) {
      liste = autorJahr(antworten[i].text, null, 20);
      for (k = 0; k < liste.length; k++) {
        var key = norm(liste[k].replace(/ et al\.$/, ""));
        if (!q[key]) { q[key] = { name: liste[k], von: [] }; }
        if (q[key].von.indexOf(i) === -1) { q[key].von.push(i); }
      }
      liste = doisAusText(antworten[i].text);
      for (k = 0; k < liste.length; k++) { if (!d[liste[k]]) { d[liste[k]] = { doi: liste[k], von: [] }; } if (d[liste[k]].von.indexOf(i) === -1) { d[liste[k]].von.push(i); } }
    }
    function alsListe(o) { var a = [], x; for (x in o) { a.push(o[x]); } a.sort(function (x1, x2) { return x2.von.length - x1.von.length; }); return a; }
    var quellen = alsListe(q), dois = alsListe(d);
    return { quellen: quellen, dois: dois, mehrfach: quellen.filter(function (x) { return x.von.length > 1; }).length, einzeln: quellen.filter(function (x) { return x.von.length === 1; }).length };
  }
  function belegPruefung(antwort, treffer) {
    var t = String(antwort || ""), n = treffer.length, zitiert = {}, ungueltig = {}, m, i;
    var reZ = /\[(\d+(?:\s*[,;–-]\s*\d+)*)\]/g;
    while ((m = reZ.exec(t))) {
      var teile = m[1].split(/\s*[,;]\s*/);
      for (i = 0; i < teile.length; i++) {
        var b = /^(\d+)\s*[–-]\s*(\d+)$/.exec(teile[i]), von = b ? +b[1] : +teile[i], bis = b ? +b[2] : +teile[i];
        for (var k = von; k <= bis && k - von < 30; k++) { if (k >= 1 && k <= n) { zitiert[k] = true; } else { ungueltig[k] = true; } }
      }
    }
    var saetze = t.match(/[^.!?\n]+[.!?]*(?:\s*\[[^\]]+\])*[.!?]?/g) || [], belegt = 0, sach = 0, zahlOhne = [];
    for (i = 0; i < saetze.length; i++) {
      var s = saetze[i].replace(/^\s+|\s+$/g, "");
      if (s.length < 25) { continue; }
      sach++;
      var hat = /\[\d/.test(s);
      if (hat) { belegt++; }
      var ohneMarken = s.replace(/\[[^\]]*\]/g, " ").replace(/^\s*\d+[.)]\s/, " ");
      if (!hat && /\d/.test(ohneMarken) && zahlOhne.length < 4) { zahlOhne.push(s.length > 140 ? s.slice(0, 140) + " …" : s); }
    }
    var bekannte = {}; for (i = 0; i < n; i++) { for (var a = 0; a < treffer[i].autoren.length; a++) { bekannte[norm(nachname(treffer[i].autoren[a]))] = true; } if (treffer[i].institution) { bekannte[norm(treffer[i].institution)] = true; } }
    var fremd = autorJahr(t, bekannte, 6);
    var z = [], u = [], key; for (key in zitiert) { z.push(+key); } for (key in ungueltig) { u.push(+key); }
    z.sort(function (x, y) { return x - y; }); u.sort(function (x, y) { return x - y; });
    return { zitiert: z, ungueltig: u, zahlOhneBeleg: zahlOhne, fremdeQuellen: fremd, saetze: sach, belegt: belegt,
      ok: z.length > 0 && !u.length && !fremd.length && !zahlOhne.length };
  }

  return { api: api, erkenne: erkenne, doiAusText: doiAusText, isbnAusText: isbnAusText, ausCrossref: ausCrossref, crossrefAngabe: crossrefAngabe,
    crossrefThema: crossrefThema, doiSuche: doiSuche, isbnSuche: isbnSuche, wikipedia: wikipedia, vergleich: vergleich, pruefeEintrag: pruefeEintrag,
    listeTeilen: listeTeilen, listePruefen: listePruefen, suchbegriffe: suchbegriffe, recherche: recherche, zugangPruefen: zugangPruefen, trefferBlock: trefferBlock,
    belegPruefung: belegPruefung, autorJahr: autorJahr, doisAusText: doisAusText, nennungen: nennungen, kurzAutoren: kurzAutoren, sauber: sauber, norm: norm };
})();
if (typeof module !== "undefined") { module.exports = HWQ; }

