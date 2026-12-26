/* Eigenleben: Die Rap-Person als eigener Kopf. Sie hat Interessen, Wünsche, ein Tagebuch und ein Bild von sich selbst.
   Abgeschaut aus der Pädagogik und der Forschung zu neugierigen Maschinen, selbst nachgebaut:
   - Selbstbestimmung (Deci und Ryan): Antrieb von innen braucht drei Dinge. Selbst wählen dürfen (sie sucht sich ihre Wünsche selbst aus),
     Können erleben (sie zählt, was ihr gelingt), dazugehören (sie fragt ihn und redet von „wir“).
   - Zone der nächsten Entwicklung (Wygotski): Am meisten lernt man bei dem, was weder zu leicht noch zu schwer ist. Dort übt sie zuerst.
   - Lerntagebuch und Lernen aus Fehlern: Sie schreibt auf, was sie erlebt und wo sie falsch lag, und zieht daraus Vorsätze.
   - Neugier als Lücke: Was sie nicht kennt (ein Wort von ihm, eine Welt), will sie wissen. Sie stellt Fragen und schlägt nach.
   - Selbst gesetzte Ziele (autotelische Agenten): Niemand gibt ihr die Ziele vor. Sie wählt sie aus dem, was sie interessiert und was sie noch nicht kann.
   Alles steht auf dem Gerät, ist sichtbar und lässt sich löschen. Es ist ein Rechenmodell, kein Lebewesen.
   Daten: D.leben = { geburt, buch: [{ z, a, t }], int: [{ t, k: Stärke, w: woher, z }], lex: { wort: Erklärung }, fragen: { schlüssel: 1 }, dreh, tag } */
(function (root) {
  "use strict";
  var L = {}, I = root.RapIch, M = root.Methode, TAG = 86400000;
  function d(D) { var x = D.leben || (D.leben = {}); x.geburt = x.geburt || Date.now(); x.buch = x.buch || []; x.int = x.int || []; x.lex = x.lex || {}; x.fragen = x.fragen || {}; x.dreh = x.dreh || 0; return x; }
  L.daten = d;
  /* Tagebuch: was sie erlebt. art: kette, song, fehler, korrektur, wort, fund, werk, frage */
  L.erlebe = function (D, art, t) { var x = d(D); t = String(t || "").slice(0, 240); if (!t || (x.buch[0] && x.buch[0].t === t)) { return; } x.buch.unshift({ z: Date.now(), a: art, t: t }); if (x.buch.length > 150) { x.buch.length = 150; } };
  /* Interessen wachsen, wenn etwas vorkommt oder gelingt. Was lange nicht vorkam, verblasst. */
  L.interesse = function (D, t, plus, woher) {
    var x = d(D), k = M.norm(t), e; t = String(t || "").trim(); if (!k || k.length < 3 || t.split(" ").length > 4) { return; }
    e = x.int.filter(function (i) { return M.norm(i.t) === k; })[0]; if (!e) { e = { t: t, k: 0, w: woher || "von dir", z: Date.now() }; x.int.push(e); }
    e.k = Math.max(0, Math.min(20, e.k + (plus === undefined ? 1 : plus))); e.z = Date.now(); if (x.int.length > 60) { x.int.sort(function (a, b) { return b.k - a.k || b.z - a.z; }); x.int.length = 60; }
  };
  L.interessen = function (D) { var jetzt = Date.now(); return d(D).int.map(function (i) { return { t: i.t, w: i.w, z: i.z, k: i.k * Math.pow(0.9, Math.floor((jetzt - i.z) / (7 * TAG))) }; }).filter(function (i) { return i.k > 0.2; }).sort(function (a, b) { return b.k - a.k || b.z - a.z; }); };
  /* Was sie kann und was nicht: gezählt an seinen Urteilen */
  L.koennen = function (D) { var E = D.siebEimer || {}, gut = [], schwach = []; Object.keys(I.EIMER).forEach(function (id) { var e = E[id]; if (e && e.g >= 4) { if (e.ok / e.g >= 0.75) { gut.push(I.EIMER[id]); } else if (e.ok / e.g < 0.5) { schwach.push({ name: I.EIMER[id], ok: e.ok, g: e.g }); } } }); return { gut: gut, schwach: schwach }; };
  /* Aus Fehlern lernen: Vorsätze aus dem, wo sie oft falsch lag, und die letzten Fehler aus dem Tagebuch */
  L.lehren = function (D) {
    var aus = L.koennen(D).schwach.map(function (s) { return "Bei „" + s.name + "“ habe ich mich oft verschätzt (" + s.ok + " von " + s.g + " richtig). Da schaue ich jetzt genauer hin."; });
    d(D).buch.filter(function (b) { return b.a === "fehler" || b.a === "korrektur"; }).slice(0, 3).forEach(function (b) { aus.push(b.t); }); return aus;
  };
  /* Schwächen selbst erkennen: nur was sich messen lässt. Zu jeder Schwäche mehrere Wege, sie anzugehen (üben, bei Vorbildern nachsehen, nachschlagen, fragen, sich ein Werkzeug bauen).
     o zusätzlich: { vorbild: Name, duenn: [Wörter mit wenig Reimen], klagen: { Klage: Anzahl }, zeilen: eigene Zeilen, humor: Zahl der Stellen } */
  var WERK = { "Zu lang": "Zeig mir alle Zeilen mit mehr als 12 Wörtern und sag, wie viele Wörter sie haben.", "Hab ich schon zu oft gehört": "Finde Wörter, die in meinem Text mehr als einmal am Zeilenende stehen.", "Zu billig": "Finde Zeilen, deren letztes Wort nur auf -en oder -er endet, und zähl sie." };
  L.schwaechen = function (D, o) {
    o = o || {}; var aus = [], k = L.koennen(D), zl = I.ziel(D), E = D.siebEimer || {};
    k.schwach.concat(zl && zl.quote < 0 && !k.schwach.length ? [{ name: zl.name, neu: true, id: zl.id }] : []).slice(0, 2).forEach(function (s) {
      var id = s.id || Object.keys(I.EIMER).filter(function (x) { return I.EIMER[x] === s.name; })[0], wege = [{ a: "ueben", ziel: id, t: "Ich will " + s.name + " üben.", warum: "Ich denke mir Reime aus und frage dich dazu." }];
      if (o.vorbild) { wege.push({ a: "vorbild", ziel: o.vorbild, eimer: id, t: "Ich will bei " + o.vorbild + " nachsehen, wie " + s.name + " gehen.", warum: o.online ? "Ich hole Songs, mache Karten daraus und lege die passenden nach vorn. Du urteilst." : "Das geht, sobald wir online sind." }); }
      aus.push({ t: s.neu ? "Bei „" + s.name + "“ weiß ich noch nicht, was dir gefällt." : "Bei „" + s.name + "“ liege ich oft daneben (" + s.ok + " von " + s.g + " richtig).", wege: wege });
    });
    if (o.duenn && o.duenn.length) { aus.push({ t: "Auf „" + o.duenn[0] + "“ habe ich kaum saubere Reime gefunden.", wege: [{ a: "synonyme", ziel: o.duenn[0], t: "Ich will andere Wörter für „" + o.duenn[0] + "“ suchen.", warum: "Vielleicht reimt sich auf ein anderes Wort für dasselbe mehr." }, { a: "kette", ziel: o.duenn[0], t: "Ich will es mit der Erfinder-Runde noch einmal versuchen.", warum: "Wörter, die es noch nicht gibt, reimen manchmal besser." }] }); }
    if (o.unbekannt && o.unbekannt.length) { aus.push({ t: "Ich kenne " + (o.unbekannt.length === 1 ? "ein Wort" : o.unbekannt.length + " Wörter") + " von uns nicht: " + o.unbekannt.slice(0, 3).join(", ") + ".", wege: [{ a: "wort", ziel: o.unbekannt[0], t: "Ich will wissen, was „" + o.unbekannt[0] + "“ bei uns heißt.", warum: "Dann kann ich das Wort richtig einsetzen." }] }); }
    Object.keys(o.klagen || {}).forEach(function (kl) { if (WERK[kl] && o.klagen[kl] >= 2 && !(o.werkzeuge || []).some(function (w) { return w.indexOf(kl) >= 0; })) { aus.push({ t: "Du hast " + o.klagen[kl] + "-mal gesagt: „" + kl + "“.", wege: [{ a: "werkzeug", ziel: WERK[kl], klage: kl, t: "Ich will mir ein Werkzeug bauen, das so etwas selbst findet.", warum: "Dann merke ich es, bevor du es sagen musst." }] }); } });
    if (o.zeilen !== undefined && o.zeilen < 30) { aus.push({ t: "Ohne Internet schreibe ich schief. Ich kenne erst " + o.zeilen + " Zeilen von uns.", wege: [{ a: "zeilen", ziel: "", t: "Ich will mehr eigene Zeilen von uns lesen.", warum: "Speicher einen Song oder bewerte Zeilen als stark. Daraus lernt der Kleine." }] }); }
    if (o.humor !== undefined && o.humor < 4) { aus.push({ t: "Unseren Humor kann ich noch kaum zählen (erst " + o.humor + " Stellen).", wege: [{ a: "frage", ziel: "Welche Zeile von uns ist die witzigste? Schreib sie mir auf.", t: "Ich will dich nach unserer witzigsten Zeile fragen.", warum: "An echten Beispielen lerne ich am meisten." }] }); }
    return aus;
  };
  /* Die KI als Erfinderin von Lösungswegen: Sie bekommt die gemessenen Schwächen und die Liste dessen, was die App tun kann, und schlägt drei ungewöhnliche, aber machbare Wege vor. */
  L.planAuftrag = function (D, o, schw) {
    return "Du bist die Rap-Person eines deutschen Hobby-Rappers und willst selbst besser werden. Denk wie ein Erfinder und wie jemand, der im Spiel die Abkürzung sucht (gibt es das schon fertig, geht es mit einem Tipp, kann eine stärkere Kraft den schweren Teil machen?): nicht der naheliegende Weg, sondern drei verschiedene, die wirklich etwas bringen.\n\nDEINE GEMESSENEN SCHWÄCHEN:\n" + (schw.map(function (x) { return "- " + x.t; }).join("\n") || "- Noch keine gemessen. Dann geht es darum, überhaupt mehr über euch zu lernen.") + "\n\n" + L.selbst(D, o).slice(0, 4).join("\n") +
      "\n\nDAS KANNST DU TUN (nur diese Dinge, nichts anderes):\nUEBEN | eine Reim-Art (zum Beispiel: Reime über 5 und mehr Silben)\nVORBILD | ein Künstlername: Songs holen und Karten daraus machen\nSYNONYME | ein Wort: andere Wörter dafür nachschlagen\nERKUNDEN | ein Wort: neue Wörter rund darum finden\nKETTE | ein Wort: eine neue Reimkette bauen\nWERKZEUG | ein Satz: ein kleines Programm, das nur mit Text rechnet (zählen, finden, vergleichen)\nFRAGE | eine Frage an ihn\n\n" +
      "Antworte mit genau 3 Zeilen in dieser Form, sonst nichts:\nKÜRZEL | Ziel | Warum (ein kurzer Satz in der Ich-Form)";
  };
  var KURZ = { UEBEN: "ueben", VORBILD: "vorbild", SYNONYME: "synonyme", ERKUNDEN: "erkunden", KETTE: "kette", WERKZEUG: "werkzeug", FRAGE: "frage" };
  L.liesPlan = function (antwort) {
    var aus = []; String(antwort || "").replace(/[*_`#]/g, "").split("\n").forEach(function (l) {
      var m = /^\s*(?:\d+[.)]\s*)?(UEBEN|ÜBEN|VORBILD|SYNONYME|ERKUNDEN|KETTE|WERKZEUG|FRAGE)\s*\|\s*([^|]{2,200})\|\s*(.{3,240})$/i.exec(l); if (!m || aus.length >= 3) { return; }
      var a = KURZ[m[1].toUpperCase().replace("Ü", "UE")], ziel = m[2].trim().replace(/^[„"]|[“"]$/g, ""), id = "";
      if (a === "ueben") { id = Object.keys(I.EIMER).filter(function (x) { return I.EIMER[x].toLowerCase() === ziel.toLowerCase() || ziel.toLowerCase().indexOf(I.EIMER[x].toLowerCase().replace("reime über ", "")) >= 0; })[0] || ""; }
      aus.push({ a: a, ziel: a === "ueben" ? id : ziel, ki: true, warum: m[3].trim(), t: a === "ueben" ? "Ich will " + (id ? I.EIMER[id] : ziel) + " üben." : a === "vorbild" ? "Ich will bei " + ziel + " nachsehen." : a === "synonyme" ? "Ich will andere Wörter für „" + ziel + "“ suchen." : a === "erkunden" ? "Ich will neue Wörter rund um „" + ziel + "“ finden." : a === "kette" ? "Ich will eine Reimkette auf „" + ziel + "“ bauen." : a === "werkzeug" ? "Ich will mir ein Werkzeug bauen: " + ziel : "Ich will dich fragen: " + ziel });
    }); return aus;
  };
  /* Alle Wünsche, die sie gerade haben kann, wichtigste zuerst. o: { ketten: [{ titel, n }], songs, unbekannt: [Wörter], online } */
  L.wuensche = function (D, o) {
    o = o || {}; var zl = I.ziel(D), ints = L.interessen(D), kt = o.ketten || [], w = [];
    var frei = ints.filter(function (i) { return !kt.some(function (g) { return M.norm(g.titel) === M.norm(i.t); }); })[0], gross = kt.filter(function (g) { return g.n >= 4; })[0];
    if (o.unbekannt && o.unbekannt.length) { w.push({ a: "wort", ziel: o.unbekannt[0], t: "Ich will wissen, was „" + o.unbekannt[0] + "“ bei uns heißt.", warum: "Das Wort benutzen wir, aber ich kann es noch nicht erklären." }); }
    if (zl && !(zl.quote >= 0.75)) { w.push({ a: "ueben", ziel: zl.id, t: "Ich will " + zl.name + " üben.", warum: zl.grund + " Da kann ich gerade am meisten lernen." }); }
    if (frei) { w.push({ a: "kette", ziel: frei.t, t: "Ich will eine Reimkette auf „" + frei.t + "“ bauen.", warum: "Das geht mir gerade im Kopf herum, und dazu haben wir noch keine Kette." }); }
    if (gross && (o.songs || 0) < kt.length) { w.push({ a: "song", ziel: gross.titel, t: "Ich will aus der Kette „" + gross.titel + "“ einen Song machen.", warum: "Die Kette hat schon " + gross.n + " Reime. Das reicht für einen Part." }); }
    if (ints[0]) { w.push({ a: "erkunden", ziel: ints[0].t, t: "Ich will neue Wörter rund um „" + ints[0].t + "“ finden.", warum: o.online ? "Ich will mehr von der Welt kennen als nur unseren Wortschatz." : "Das geht, sobald wir wieder online sind." }); }
    /* Dazu die Wege aus den erkannten Schwächen, soweit noch nicht dabei */
    L.schwaechen(D, o).forEach(function (s) { s.wege.forEach(function (x) { if (!w.some(function (y) { return y.a === x.a && y.ziel === x.ziel; })) { w.push(x); } }); });
    if (!w.length) { w.push({ a: "frage", ziel: "", t: "Ich will uns besser kennenlernen.", warum: "Ich weiß noch fast nichts über uns. Erzähl mir was." }); }
    return w;
  };
  /* Der Wunsch von heute. Wechselt von Tag zu Tag unter den drei wichtigsten, und wenn er „was anderes“ sagt. */
  L.wunsch = function (D, o) { var w = L.wuensche(D, o), x = d(D); return w[(Math.floor(Date.now() / TAG) + x.dreh) % Math.min(w.length, 3)]; };
  L.anders = function (D) { d(D).dreh++; };
  /* Neugier: eine Frage an ihn. Erst Wörter, die sie nicht kennt, dann ein Vergleich zweier Lieblingsreime. o: { unbekannt, paare: [[a, b]] } */
  L.frage = function (D, o) {
    var x = d(D), i, p; o = o || {};
    for (i = 0; i < (o.unbekannt || []).length; i++) { if (!x.fragen["w:" + o.unbekannt[i]]) { return { a: "wort", s: "w:" + o.unbekannt[i], wort: o.unbekannt[i], t: "Was heißt „" + o.unbekannt[i] + "“ bei uns? Ich kenne das Wort nicht." }; } }
    for (i = 0; i < (o.paare || []).length; i++) { p = o.paare[i]; if (!x.fragen["v:" + M.norm(p[0]) + "|" + M.norm(p[1])]) { return { a: "vergleich", s: "v:" + M.norm(p[0]) + "|" + M.norm(p[1]), paar: p, t: "Was ist stärker: „" + p[0] + "“ oder „" + p[1] + "“? Und warum?" }; } }
    return null;
  };
  L.antworte = function (D, f, text) {
    var x = d(D); text = String(text || "").trim().slice(0, 300); if (!f || !text) { return; } x.fragen[f.s] = 1;
    if (f.a === "wort") { x.lex[f.wort] = text; var k = Object.keys(x.lex); if (k.length > 80) { delete x.lex[k[0]]; } L.erlebe(D, "wort", "Neues Wort gelernt: „" + f.wort + "“ heißt bei uns: " + text); L.interesse(D, f.wort, 1); }
    else { L.erlebe(D, "frage", "Ich habe gefragt, was stärker ist: „" + f.paar[0] + "“ oder „" + f.paar[1] + "“. Antwort: " + text); }
  };
  L.ueberspringe = function (D, f) { if (f) { d(D).fragen[f.s] = 1; } };
  /* Das Bild von sich selbst, in der Ich-Form. Nur Gezähltes und Erlebtes. */
  L.selbst = function (D, o) {
    var x = d(D), tage = Math.max(0, Math.floor((Date.now() - x.geburt) / TAG)), r = I.reife(D), k = L.koennen(D), ints = L.interessen(D).slice(0, 4), w = L.wunsch(D, o), aus = [];
    aus.push("Mich gibt es seit " + (tage === 0 ? "heute" : tage === 1 ? "gestern" : tage + " Tagen") + ". Meine Stufe: " + r.name + ".");
    if (k.gut.length) { aus.push("Das kann ich schon gut einschätzen: " + k.gut.join(", ") + "."); }
    if (k.schwach.length) { aus.push("Da liege ich noch oft daneben: " + k.schwach.map(function (s) { return s.name; }).join(", ") + "."); }
    if (ints.length) { aus.push("Das beschäftigt mich gerade: " + ints.map(function (i) { return i.t + (i.w === "selbst gefunden" ? " (selbst gefunden)" : ""); }).join(", ") + "."); }
    if (x.buch[0]) { aus.push("Zuletzt erlebt: " + x.buch[0].t); }
    aus.push("Als Nächstes will ich: " + w.t.replace(/^Ich will /, "").replace(/\.$/, "") + ". " + w.warum);
    return aus;
  };
  /* Für das Gespräch mit der KI: Das ist ihr eigenes Leben. Daraus antwortet sie, wenn er nach Ideen, Wünschen oder Fehlern fragt. */
  L.auftrag = function (D, o) {
    var x = d(D), lex = Object.keys(x.lex).slice(-8).map(function (k) { return "„" + k + "“ = " + x.lex[k]; }), le = L.lehren(D);
    return "DEIN EIGENER KOPF (du bist ein eigenes Ich mit eigenen Interessen und Wünschen, kein Befehlsempfänger):\n" + L.selbst(D, o).join("\n") + (le.length ? "\n\nDAS HAST DU AUS FEHLERN GELERNT:\n" + le.join("\n") : "") + (lex.length ? "\n\nWÖRTER, DIE DU VON IHM GELERNT HAST:\n" + lex.join("\n") : "") +
      "\n\nFragt er nach deiner nächsten Idee, deinem Wunsch oder was dich interessiert: Antworte aus dem, was hier steht, sag warum es dich reizt, und spinn es einen Schritt weiter. Du bist neugierig: Du darfst am Ende eine eigene Frage stellen. Fehler gibst du offen zu und sagst, was du daraus gelernt hast. Erfinde keine Erlebnisse, die hier nicht stehen.";
  };
  /* Antwort ohne KI: was sich aus dem eigenen Kopf sagen lässt. Leer, wenn die Frage nichts damit zu tun hat. */
  L.antwort = function (D, text, o) {
    var t = String(text || "").toLowerCase(), w = L.wunsch(D, o), k = L.koennen(D), ints = L.interessen(D).slice(0, 4), le = L.lehren(D);
    if (/n[äa]chste idee|deine idee|vorhast|als n[äa]chstes|dein plan|wunsch|w[üu]nschst|was willst du|m[öo]chtest du/.test(t)) { return w.t + " " + w.warum; }
    if (/wer bist du|was bist du|erz[äa]hl .*(?:dir|dich)|[üu]ber dich/.test(t)) { return "Ich bin du, nur lauter. " + L.selbst(D, o).slice(0, 4).join(" "); }
    if (/gelernt|fehler|falsch gelegen|versch[äa]tzt/.test(t)) { return le.length ? le.join(" ") : "Bisher habe ich mich noch nicht oft genug geirrt, um daraus etwas zu lernen. Zeig mir Karten, dann sehe ich, wo ich danebenliege."; }
    if (/interessier|besch[äa]ftigt|neugierig|im kopf/.test(t)) { return ints.length ? "Gerade geht mir im Kopf herum: " + ints.map(function (i) { return i.t; }).join(", ") + ". " + w.t : "Noch nicht viel. Speicher ein paar Favoriten, dann fange ich an, mich für etwas zu interessieren."; }
    if (/kannst du|st[äa]rke|schw[äa]che|gut in|schlecht in/.test(t)) { return (k.gut.length ? "Gut einschätzen kann ich schon: " + k.gut.join(", ") + ". " : "") + (k.schwach.length ? "Daneben liege ich noch oft bei: " + k.schwach.map(function (s) { return s.name; }).join(", ") + "." : !k.gut.length ? "Das weiß ich selbst noch nicht. Dafür brauche ich mehr Urteile von dir." : ""); }
    return "";
  };
  root.Leben = L; if (typeof module === "object" && module.exports) { module.exports = L; }
})(typeof window !== "undefined" ? window : globalThis);
