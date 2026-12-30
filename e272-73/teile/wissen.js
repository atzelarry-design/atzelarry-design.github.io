/* Rap-Wissen: der eingebaute Experte. Fachwörter für Reim, Reimschema, Flow, Aufbau und Pointe, jedes in einfachen Worten mit einem selbst erfundenen Beispiel.
   Die App erkennt vieles davon im Text (W.blick), erklärt es auf Antippen und gibt es der Rap-Person im Gespräch mit, damit sie wie ein Experte redet.
   Die Reimschemata und Reimarten stammen aus der allgemeinen Verslehre, die Rap-Begriffe aus dem üblichen Sprachgebrauch. Eigenes Wissen (zum Beispiel eine Recherche)
   lässt sich einfügen: Zeilen der Form „BEGRIFF | AUCH GENANNT | BEREICH | EINFACH ERKLÄRT | WORAN MAN ES ERKENNT | BEISPIEL | FEHLER | QUELLE“ werden zu neuen Einträgen.
   e: t = am Text erkennbar, o = nur mit Ton (Beat, Stimme). */
(function (root) {
  "use strict";
  var W = {}, M = root.Methode, O = root.Ohr;
  function E(id, b, name, auch, kurz, bsp, e, fehler) { return { id: id, b: b, name: name, auch: auch ? auch.split("|") : [], kurz: kurz, bsp: bsp || "", e: e || "t", fehler: fehler || "" }; }
  W.BEREICHE = ["Reim", "Reimschema", "Flow", "Aufbau", "Pointe"];
  W.LEXIKON = [
    E("endreim", "Reim", "Endreim", "", "Der Reim steht am Ende der Zeile. Das ist der Normalfall.", "… am Gartenzaun / … harter Clown"),
    E("reiner", "Reim", "Reiner Reim", "sauberer Reim|Vollreim", "Ab dem letzten betonten Vokal klingt alles gleich, auch die Mitlaute.", "Haus / Maus"),
    E("assonanz", "Reim", "Assonanz", "Vokalreim|Halbreim|unreiner Reim", "Nur die Vokale stimmen überein, die Mitlaute nicht. Im Rap ist das der häufigste Reim.", "Nudelsalat / Kugel am Start"),
    E("einsilbig", "Reim", "Einsilbiger Reim", "stumpfer Reim|männlicher Reim", "Nur die letzte Silbe reimt. Geht schnell, wirkt aber oft billig.", "Bier / hier", "t", "Zu viele davon klingen nach Kinderreim."),
    E("doppelreim", "Reim", "Doppelreim", "zweisilbiger Reim", "Zwei Silben hintereinander reimen sich. Im Rap heißt oft schon das Doppelreim.", "Hosen / Rosen"),
    E("multi", "Reim", "Mehrsilbiger Reim", "Multi|Mehrfachreim|Multisyllabic", "Drei oder mehr Silben reimen sich am Stück. Das gilt im Rap als Können.", "Kartoffelsalat / Pantoffel am Start"),
    E("spaltreim", "Reim", "Gespaltener Reim", "Mosaikreim", "Ein langes Wort reimt sich auf mehrere kurze Wörter.", "Nudelsalat / Pudel parat"),
    E("binnenreim", "Reim", "Binnenreim", "Inreim", "Ein Reim mitten in der Zeile, nicht am Ende.", "Ich steh im Regen und kann mich kaum bewegen"),
    E("anfangsreim", "Reim", "Anfangsreim", "", "Die ersten Wörter zweier Zeilen reimen sich.", "Morgen kommt der Bus / Sorgen sind kein Muss"),
    E("reimkette", "Reim", "Reimkette", "", "Viele Zeilen hintereinander auf denselben Klang.", "Gartenzaun / harter Clown / warten kaum / Tannenbaum"),
    E("identisch", "Reim", "Identischer Reim", "", "Dasselbe Wort steht zweimal am Zeilenende. Das zählt nicht als Reim.", "… im Hosenstall / … im Hosenstall", "t", "Wirkt faul. Besser ein anderes Wort mit gleichem Klang."),
    E("zweckreim", "Reim", "Zweckreim", "Notreim|Reimzwang", "Ein Wort steht nur da, weil es sich reimt. Der Satz wird dadurch schief oder sinnlos.", "", "o", "Erst der Sinn, dann der Reim. Sonst hört man den Zwang."),
    E("alliteration", "Reim", "Alliteration", "Stabreim", "Mehrere Wörter fangen mit demselben Laut an.", "Kalter Kaffee im Kiosk"),
    E("homophon", "Reim", "Gleichklang", "Homophon", "Zwei Wörter klingen gleich, heißen aber Verschiedenes. Daraus werden Wortspiele.", "mehr / Meer"),
    E("paarreim", "Reimschema", "Paarreim", "AABB", "Immer zwei Zeilen hintereinander reimen sich.", "A A B B"),
    E("kreuzreim", "Reimschema", "Kreuzreim", "ABAB|Wechselreim", "Zeile 1 reimt auf 3, Zeile 2 auf 4.", "A B A B"),
    E("umarmend", "Reimschema", "Umarmender Reim", "ABBA", "Zeile 1 und 4 reimen sich und nehmen 2 und 3 in die Mitte.", "A B B A"),
    E("haufenreim", "Reimschema", "Haufenreim", "AAAA", "Drei oder mehr Zeilen hintereinander reimen auf denselben Klang.", "A A A A"),
    E("halbkreuz", "Reimschema", "Halber Kreuzreim", "XAXA|ABCB", "Nur jede zweite Zeile reimt. Die Zeilen dazwischen bleiben frei.", "– A – A"),
    E("schweifreim", "Reimschema", "Schweifreim", "AABCCB", "Zwei Paare, und die dritte und sechste Zeile reimen sich.", "A A B C C B"),
    E("waise", "Reimschema", "Waise", "reimlose Zeile", "Eine Zeile, die sich auf nichts reimt.", "", "t", "Eine Waise mitten im Part fällt auf. Am Ende eines Parts kann sie Absicht sein."),
    E("flow", "Flow", "Flow", "", "Wie die Silben auf dem Beat sitzen: Tempo, Betonung und Pausen zusammen.", "", "o"),
    E("takt", "Flow", "Takt", "Bar", "Ein Takt hat vier Schläge. Eine Rap-Zeile ist meist genau einen Takt lang.", "", "o"),
    E("bpm", "Flow", "Tempo", "BPM", "Wie schnell der Beat ist, gezählt in Schlägen pro Minute.", "90 BPM ist ruhig, 140 BPM ist schnell", "o"),
    E("silbendichte", "Flow", "Silbendichte", "Silben pro Takt", "Wie viele Silben in eine Zeile gepackt sind. Gleich viele Silben je Zeile lassen sich leichter rappen.", "10 bis 12 Silben je Zeile sind üblich"),
    E("doubletime", "Flow", "Doubletime", "", "Doppelt so schnell rappen, wie der Beat vorgibt. Dann passen etwa doppelt so viele Silben in den Takt.", "", "o"),
    E("triolen", "Flow", "Triolen-Flow", "Triplet-Flow", "Drei Silben auf einen Schlag statt zwei oder vier. Klingt rollend.", "", "o"),
    E("onbeat", "Flow", "Auf dem Schlag", "Onbeat", "Die betonten Silben liegen genau auf den Schlägen des Beats.", "", "o"),
    E("offbeat", "Flow", "Neben dem Schlag", "Offbeat", "Betonte Silben liegen zwischen den Schlägen. Als Absicht gut, aus Versehen klingt es daneben.", "", "o"),
    E("laidback", "Flow", "Laid-back", "", "Ein kleines Stück hinter dem Beat rappen. Klingt entspannt.", "", "o"),
    E("stakkato", "Flow", "Stakkato", "", "Abgehackt rappen: Jede Silbe wird einzeln und hart betont.", "", "o"),
    E("pause", "Flow", "Pause", "Zäsur", "Eine Lücke im Takt. Vor einer Pointe lässt sie das letzte Wort härter wirken.", "", "o"),
    E("betonung", "Flow", "Betonung", "", "Welche Silbe laut ist. Reimsilben sollten betont sein und auf einem Schlag liegen.", "NU-del-sa-LAT"),
    E("pattern", "Flow", "Flow-Muster", "Pattern", "Ein Rhythmus, der sich über mehrere Zeilen wiederholt. Wechselt man ihn, wacht der Hörer auf.", "", "o"),
    E("delivery", "Flow", "Vortrag", "Delivery", "Wie man es rüberbringt: Stimme, Druck, Deutlichkeit.", "", "o"),
    E("part", "Aufbau", "Part", "Strophe|Verse", "Ein Abschnitt mit Rap-Zeilen zwischen den Refrains.", ""),
    E("sechzehner", "Aufbau", "Sechzehner", "16er|16 Bars", "Ein Part mit 16 Takten, also meist 16 Zeilen. Die übliche Länge.", ""),
    E("achter", "Aufbau", "Achter", "8er|8 Bars", "Ein halber Part mit 8 Zeilen.", ""),
    E("hook", "Aufbau", "Hook", "Refrain", "Der Teil, der sich wiederholt und im Ohr bleibt. Meist 4 oder 8 Zeilen.", ""),
    E("bridge", "Aufbau", "Bridge", "", "Ein kurzer Teil, der anders klingt als Part und Hook. Bringt Abwechslung vor der letzten Hook.", "", "o"),
    E("intro", "Aufbau", "Intro und Outro", "", "Der Einstieg vor dem ersten Part und der Ausklang am Ende.", "", "o"),
    E("adlibs", "Aufbau", "Adlibs", "", "Kurze Zwischenrufe hinter den Zeilen.", "… am Start (ja!)", "o"),
    E("line", "Aufbau", "Line", "Zeile|Bar", "Eine Zeile Text. Eine Line füllt meist einen Takt.", ""),
    E("battlerap", "Aufbau", "Battle-Rap", "", "Texte gegen einen Gegner. Es zählen Punchlines, Reimtechnik und Vortrag.", ""),
    E("representer", "Aufbau", "Representer", "", "Ein Text, in dem man sich selbst groß macht.", ""),
    E("storytelling", "Aufbau", "Storytelling", "", "Ein Text, der eine Geschichte von Anfang bis Ende erzählt.", ""),
    E("punchline", "Pointe", "Punchline", "Pointe", "Eine Zeile, die sitzt: ein Witz, ein Bild oder ein Schlag gegen den Gegner. Das wichtige Wort steht am Ende.", "", "t", "Wenn man sie erklären muss, zündet sie nicht."),
    E("setup", "Pointe", "Setup", "Vorlage", "Die Zeile davor. Sie baut eine Erwartung auf, die Punchline bricht sie.", ""),
    E("vergleich", "Pointe", "Wie-Vergleich", "Vergleich", "Etwas wird mit „wie“ neben ein Bild gestellt, mit dem keiner rechnet.", "Dein Flow ist wie ein Rentner auf Glatteis"),
    E("metapher", "Pointe", "Metapher", "", "Ein Bild ohne „wie“: Man sagt das eine und meint das andere.", "Mein Konto ist eine Wüste"),
    E("hyperbel", "Pointe", "Übertreibung", "Hyperbel", "Maßlos übertreiben, am besten mit einem genauen Detail.", "Ich warte seit drei Eiszeiten auf den Bus"),
    E("wortspiel", "Pointe", "Wortspiel", "Doppeldeutigkeit|Doppelsinn", "Ein Wort, das zwei Sachen heißt, und beide passen in die Zeile.", "Ich sitz auf der Bank, aber mein Geld liegt da nicht"),
    E("fallhoehe", "Pointe", "Fallhöhe", "", "Großes Getue trifft auf kleinen Alltag. Je tiefer der Fall, desto komischer.", "Ich bin der Boss, doch zahl mit Pfandbon"),
    E("selbstironie", "Pointe", "Selbstironie", "", "Sich selbst kleiner machen, als der Gegner es erwartet.", ""),
    E("callback", "Pointe", "Rückgriff", "Callback", "Etwas von früher im Text taucht später wieder auf und bekommt eine neue Bedeutung.", ""),
    E("namedropping", "Pointe", "Namedropping", "", "Bekannte Namen oder Marken nennen, damit das Bild sofort im Kopf ist.", "", "t", "Zu viele Namen ersetzen keine Idee.")
  ];
  var IDX = {}; W.LEXIKON.forEach(function (x) { IDX[x.id] = x; });
  /* Alles, was die App weiß: Eingebautes plus Eingefügtes (D.lexikon) */
  /* Zusatzwissen aus einer Recherche (teile/daten/fach.json): { lexikon: [...], wissen: [...] }. Wird beim Start geladen, steht nicht im Speicher des Nutzers. */
  W.EXTRA = { lexikon: [], wissen: [] };
  function fremd(x, id, eigen) { return { id: id, b: x.b, name: x.name, auch: x.auch || [], kurz: x.kurz, bsp: x.bsp || "", e: x.e || "t", fehler: x.fehler || "", quelle: x.quelle || "", eigen: !!eigen, recherche: !eigen }; }
  W.alle = function (D) { return W.LEXIKON.concat((W.EXTRA.lexikon || []).filter(function (x) { return !IDX[String(x.name).toLowerCase()]; }).map(function (x, i) { return fremd(x, "x" + i, false); }), ((D && D.lexikon) || []).map(function (x, i) { return { id: "e" + i, b: x.b, name: x.name, auch: x.auch || [], kurz: x.kurz, bsp: x.bsp || "", e: x.e || "t", fehler: x.fehler || "", quelle: x.quelle || "", eigen: true }; })); };
  W.eintrag = function (D, id) { return IDX[id] || W.alle(D).filter(function (x) { return x.id === id; })[0] || null; };
  /* Welche Fachwörter kommen in einem Satz vor? Längste Namen zuerst, damit „Halber Kreuzreim“ vor „Kreuzreim“ gefunden wird. */
  W.finde = function (D, text) {
    var t = " " + String(text || "").toLowerCase().replace(/[^a-zäöüß0-9\- ]+/g, " ") + " ", aus = [], da = {};
    W.alle(D).map(function (x) { return [x.name].concat(x.auch).map(function (n) { return { n: n.toLowerCase(), x: x }; }); }).reduce(function (a, b) { return a.concat(b); }, []).sort(function (a, b) { return b.n.length - a.n.length; }).forEach(function (p) {
      if (p.n.length < 4 || da[p.x.id]) { return; } var i = t.indexOf(p.n); if (i >= 0 && /[^a-zäöüß]/.test(t.charAt(i - 1)) && /^(?:e|en|s|es|n)?[^a-zäöüß]/.test(t.slice(i + p.n.length))) { da[p.x.id] = 1; aus.push(p.x); t = t.slice(0, i) + new Array(p.n.length + 1).join(" ") + t.slice(i + p.n.length); }
    }); return aus;
  };
  W.satz = function (x) { return x.name + (x.auch.length ? " (auch: " + x.auch.join(", ") + ")" : "") + ": " + x.kurz + (x.bsp ? " Beispiel: " + x.bsp + "." : "") + (x.fehler ? " Typischer Fehler: " + x.fehler : ""); };
  /* Für das Gespräch: Sie ist die Expertin. Alle Namen als Liste, dazu die Einträge, um die es gerade geht, und passende eigene Notizen. */
  W.auftrag = function (D, text) {
    var hit = W.finde(D, text).slice(0, 5), not = W.passend(D, text, 3), reg = W.passend({ wissen: W.EXTRA.wissen }, text, 2).map(function (x) { x = x.replace(/\s*\[[^\]]*\]?$/, ""); if (x.length <= 420) { return x; } var k = x.slice(0, 420), e = Math.max(k.lastIndexOf(". "), k.lastIndexOf("; "), k.lastIndexOf(", ")); return (e > 150 ? k.slice(0, e) : k.replace(/\s+\S*$/, "")) + " …"; });
    return "DEIN FACHWISSEN (du bist auch die Expertin für Rap-Technik):\nDu kennst diese Fachwörter: " + W.alle(D).filter(function (x) { return !x.recherche; }).map(function (x) { return x.name; }).join(", ") + ".\nEr kennt sie nicht. Benutzt du eins, erklär es beim ersten Mal in einem einfachen Satz. Erfinde keine Fachwörter und keine Regeln." +
      (hit.length ? "\n\nDARUM GEHT ES GERADE (so stimmt es):\n" + hit.map(W.satz).join("\n") : "") + (not.length ? "\n\nAUS SEINEN EINGEFÜGTEN NOTIZEN:\n" + not.join("\n") : "") + (reg.length ? "\n\nREGELN AUS DER RECHERCHE (nicht nachgeprüft, als Hinweis):\n" + reg.join("\n") : "");
  };
  /* Antwort ohne KI auf „Was ist ein …?“ */
  W.antwort = function (D, text) { var h = W.finde(D, text); if (!h.length || !/was (?:ist|hei[sß]t|bedeutet|sind)|erkl[äa]r|unterschied|wie geht|wozu|\?/i.test(text)) { return ""; } return h.slice(0, 2).map(function (x) { return W.satz(x) + (x.e === "o" ? " Das hört man nur mit Beat, am Text allein sehe ich es nicht." : ""); }).join("\n"); };
  /* Eigene Notizen (D.wissen: [Absätze]): die Absätze, die am besten zur Frage passen */
  W.passend = function (D, text, n) {
    var w = M.norm(text).split(" ").filter(function (x) { return x.length > 3; }); if (!w.length) { return []; }
    return ((D && D.wissen) || []).map(function (a) { var k = " " + M.norm(a) + " ", p = 0; w.forEach(function (x) { if (k.indexOf(" " + x) >= 0) { p++; } }); return { a: a, p: p }; }).filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p; }).slice(0, n || 3).map(function (x) { return x.a.slice(0, 500); });
  };
  /* Eingefügtes Wissen einlesen. Zeilen mit sieben oder acht Feldern werden Einträge, „WENN … DANN …“ und andere Absätze werden Notizen. { eintraege, notizen } */
  W.lies = function (D, text) {
    var neuE = 0, neuN = 0; D.lexikon = D.lexikon || []; D.wissen = D.wissen || [];
    String(text || "").replace(/\r/g, "").split(/\n+/).forEach(function (l) {
      l = l.replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, "$1").replace(/\\+/g, "").replace(/^[\s*\-•\d.)#]+/, "").replace(/\*+/g, "").trim(); l = l.replace(/^[|\s]+|[|\s]+$/g, ""); if (l.length < 12 || !/[A-Za-zÄÖÜäöü]{3}/.test(l)) { return; } var f = l.split("|").map(function (x) { return x.trim(); });
      if (f.length >= 6 && (/^BEGRIFF$/i.test(f[0]) || /^[-: ]+$/.test(f[0]))) { return; }   /* Kopfzeile und Trennlinie einer Tabelle */
      if (f.length >= 6 && f[0].length >= 2 && f[0].length <= 60 && f[3] && f[3].length >= 8) {
        var b = W.BEREICHE.filter(function (x) { return f[2].toLowerCase().indexOf(x.toLowerCase()) >= 0; })[0] || "Reim", name = f[0].replace(/^["„]|["“]$/g, ""); if (IDX[name.toLowerCase()] || W.alle(D).some(function (x) { return x.name.toLowerCase() === name.toLowerCase(); })) { return; }
        D.lexikon.push({ name: name, auch: f[1] && !/^(?:-|–|keine?)$/i.test(f[1]) ? f[1].split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5) : [], b: b, kurz: f[3].slice(0, 300), e: /(?:^|[^a-zäöüß])(?:ton|beat|h[öo]r[a-zäöü]*)(?![a-zäöüß])/i.test(f[4] || "") && !/text/i.test(f[4] || "") ? "o" : "t", bsp: (f[5] || "").slice(0, 160), fehler: (f[6] || "").slice(0, 200), quelle: (f[7] || "").slice(0, 200) }); neuE++;
      } else { l = l.replace(/\s*\|\s*/g, " · "); if (D.wissen.indexOf(l.slice(0, 600)) < 0) { D.wissen.push(l.slice(0, 600)); neuN++; } }
    });
    if (D.lexikon.length > 300) { D.lexikon.length = 300; } if (D.wissen.length > 400) { D.wissen = D.wissen.slice(-400); } return { eintraege: neuE, notizen: neuN };
  };
  /* ---------- Fachblick: Was davon steckt im Text? Z = Zeilen aus der Analyse (t, s, silben, n, mit, stufe, buchst, binnen). Zurück: [{ id, zahl, satz }] */
  function endung(t) { var w = M.norm(t).split(" ").pop() || "", m = /[aeiouäöüy]+[^aeiouäöüy]*$/.exec(w); return m ? m[0] : w; }
  W.schema = function (b) {
    var s = b.join(""); if (/^(.)\1\1\1?$/.test(s) && s[0] !== "–") { return "haufenreim"; } if (b.length < 4) { return b.length >= 2 && b[0] === b[1] && b[0] !== "–" ? "paarreim" : ""; }
    var a = b[0], c = b[1], d = b[2], e = b[3]; if (a !== "–" && a === c && d === e && d !== "–" && a !== d) { return "paarreim"; } if (a !== "–" && a === d && c === e && c !== "–" && a !== c) { return "kreuzreim"; } if (a !== "–" && a === e && c === d && c !== "–" && a !== c) { return "umarmend"; } if (c !== "–" && c === e && (a === "–" || d === "–" || a !== d)) { return "halbkreuz"; } return "";
  };
  /* Neun Regeln, die sich am Text messen lassen. Z = Zeilen aus der Analyse. [{ id, t }] */
  W.regeln = function (Z) {
    var aus = [], n = Z.length, st = {}, reime = 0, eins = 0, binnen = 0, i; if (n < 4) { return aus; }
    function nr(l) { return (l.length === 1 ? "Zeile " : "Zeilen ") + l.slice(0, 4).join(", ") + (l.length > 4 ? " und weitere" : ""); }
    function sag(id, t) { aus.push({ id: id, t: t }); }
    var voll = [], fuell = [], gleich = [], hohl = [], stolper = [];
    Z.forEach(function (x, k) {
      var w = M.norm(x.t).split(" "), l = w[w.length - 1], v = x.mit >= 0 ? Z[x.mit] : null; (st[x.s] = st[x.s] || []).push(x);
      if (x.silben > 16) { voll.push(k + 1); } if (/^(?:ja|halt|eben|irgendwie|sozusagen|quasi|und so|einfach so)$/.test(l) || /(?:^| )und so$/.test(w.join(" "))) { fuell.push(k + 1); }
      if (k && l && l === M.norm(Z[k - 1].t).split(" ").pop() && Z[k - 1].s === x.s && M.norm(x.t) !== M.norm(Z[k - 1].t)) { gleich.push(k + 1); }
      if (/(?:^| )ich bin (?:der beste|die beste|der krasseste|krass|real|der king|der coolste|unbesiegbar)(?: |$)|niemand h(?:ä|ae)lt mich auf|keiner kann mich stoppen/.test(w.join(" "))) { hohl.push(k + 1); }
      if (v && v.s === x.s && Math.abs(v.silben - x.silben) > 3) { stolper.push((x.silben > v.silben ? k : x.mit) + 1); }
      if (x.mit >= 0 && x.n) { reime++; if (x.n === 1) { eins++; } } binnen += x.binnen || 0;
    });
    if (voll.length) { sag("voll", nr(voll) + ": mehr als 16 Silben. So viel passt nicht in einen Takt. Kürzen oder auf zwei Zeilen verteilen."); }
    if (stolper.length) { sag("stolper", nr(stolper.filter(function (x, k) { return stolper.indexOf(x) === k; })) + ": viel länger als die Zeile, auf die sie reimt. Das kann stolpern. Streich Füllwörter."); }
    if (gleich.length) { sag("gleich", nr(gleich) + ": endet auf dasselbe Wort wie die Zeile davor. Das zählt nur, wenn das Wort etwas anderes bedeutet."); }
    if (fuell.length) { sag("fuell", nr(fuell) + ": endet auf ein Füllwort. Das Zeilenende ist der stärkste Platz. Setz dort ein Wort mit Bild hin."); }
    if (hohl.length) { sag("hohl", nr(hohl) + ": eine leere Behauptung. Zeig es lieber mit einem Ort, einem Ding oder einer Szene."); }
    if (reime >= 4 && eins / reime > 0.7) { sag("einsilbig", eins + " von " + reime + " Reimen gehen nur über eine Silbe. Probier Reime über zwei oder mehr Silben."); }
    Object.keys(st).forEach(function (k) {
      var l = st[k], paar = 0, lang = 0, atem = false; if (l.length >= 6 && l.length % 4) { sag("zahl", "Ein Teil hat " + l.length + " Zeilen. Beats laufen meist in Vierer-Blöcken. Besser passen " + (l.length - l.length % 4) + " oder " + (l.length + 4 - l.length % 4) + "."); }
      for (i = 0; i + 1 < l.length; i += 2) { if (l[i].buchst !== "–" && l[i].buchst === l[i + 1].buchst) { paar++; } } if (l.length > 8 && paar === Math.floor(l.length / 2) && !binnen) { sag("paarreim", "Mehr als acht Zeilen nur im Paarreim. Bau einen Reim mitten in der Zeile ein, oder reim mal über Kreuz."); }
      l.forEach(function (x) { if (x.silben >= 13 && !/[,;:.!?–-]/.test(x.t)) { lang++; if (lang >= 4) { atem = true; } } else { lang = 0; } }); if (atem) { sag("atem", "Vier lange Zeilen ohne Pause hintereinander. Plan eine Stelle zum Luftholen ein."); }
    });
    return aus.filter(function (x, k) { return aus.map(function (y) { return y.id; }).indexOf(x.id) === k; });
  };
  W.blick = function (Z) {
    var z = {}, aus = [], st = {}, i; function plus(id, n) { z[id] = (z[id] || 0) + (n || 1); }
    Z.forEach(function (x, k) {
      (st[x.s] = st[x.s] || []).push(x);
      if (x.mit >= 0 && x.n) {
        var p = Z[x.mit], wa = M.norm(x.t).split(" ").pop(), wb = M.norm(p.t).split(" ").pop();
        if (wa === wb) { plus("identisch"); } else { plus(x.n >= 3 ? "multi" : x.n === 2 ? "doppelreim" : "einsilbig"); plus(endung(x.t) === endung(p.t) ? "reiner" : "assonanz"); if (x.n >= 2 && M.teile(x.t, x.n).ende.split(" ").length !== M.teile(p.t, x.n).ende.split(" ").length) { plus("spaltreim"); } }
      } else if (x.buchst === "–") { plus("waise"); }
      if (x.binnen) { plus("binnenreim", x.binnen); }
      var a = {}; x.t.split(/\s+/).forEach(function (w) { var c = w.charAt(0).toLowerCase(); if (w.length > 3 && /[a-zäöü]/.test(c)) { a[c] = (a[c] || 0) + 1; } }); if (Object.keys(a).some(function (c) { return a[c] >= 3; })) { plus("alliteration"); }
      if (k && Z[k - 1].s === x.s && Z[k - 1].t.split(" ")[0] && O.zahl(Z[k - 1].t.split(" ")[0]) >= 2 && M.reimtN(Z[k - 1].t.split(" ")[0], x.t.split(" ")[0]) >= 2) { plus("anfangsreim"); }
    });
    Object.keys(st).forEach(function (s) {
      var l = st[s], b = l.map(function (x) { return x.buchst || "–"; }), lauf = 1;
      for (i = 0; i + 3 < b.length || (i === 0 && b.length >= 2 && b.length < 4); i += 4) { var id = W.schema(b.slice(i, i + 4)); if (id) { plus(id); } }
      for (i = 1; i < b.length; i++) { if (b[i] !== "–" && b[i] === b[i - 1]) { lauf++; if (lauf === 5) { plus("reimkette"); } } else { lauf = 1; } }
      if (l.length === 16) { plus("sechzehner"); } else if (l.length === 8) { plus("achter"); }
    });
    /* Hook: ein Abschnitt, der sich wörtlich wiederholt */
    var text = {}; Object.keys(st).forEach(function (s) { var k = st[s].map(function (x) { return M.norm(x.t); }).join("|"); text[k] = (text[k] || 0) + 1; }); if (Object.keys(text).some(function (k) { return text[k] >= 2 && k.split("|").length >= 2; })) { plus("hook"); }
    /* Silbendichte: gleichmäßig oder wechselnd */
    var n = Z.length, mittel = 0, streu = 0; Z.forEach(function (x) { mittel += x.silben; }); mittel = n ? mittel / n : 0; Z.forEach(function (x) { streu += Math.abs(x.silben - mittel); }); streu = n ? streu / n : 0;
    W.LEXIKON.forEach(function (x) { if (z[x.id]) { aus.push({ id: x.id, zahl: z[x.id], name: x.name }); } });
    if (n >= 4) { aus.push({ id: "silbendichte", zahl: 0, name: "Silbendichte", satz: "Im Schnitt " + String(Math.round(mittel * 10) / 10).replace(".", ",") + " Silben je Zeile. " + (streu <= 1.2 ? "Die Zeilen sind gleich lang. Das lässt sich gut rappen." : "Die Zeilen sind sehr verschieden lang. Auf dem Beat kann das holpern.") }); }
    return aus;
  };
  /* Für ein einzelnes Reimpaar (Reim-Check): welche Fachwörter treffen zu? */
  W.paar = function (a, b) {
    var v = M.vergleich(a, b), aus = []; if (!v.stufe) { return aus; } if (M.norm(a).split(" ").pop() === M.norm(b).split(" ").pop()) { return ["identisch"]; }
    aus.push(v.n >= 3 ? "multi" : v.n === 2 ? "doppelreim" : "einsilbig"); aus.push(endung(a) === endung(b) ? "reiner" : "assonanz"); if (v.n >= 2 && M.teile(a, v.n).ende.split(" ").length !== M.teile(b, v.n).ende.split(" ").length) { aus.push("spaltreim"); } return aus;
  };
  root.Wissen = W; if (typeof module === "object" && module.exports) { module.exports = W; }
})(typeof window !== "undefined" ? window : globalThis);
