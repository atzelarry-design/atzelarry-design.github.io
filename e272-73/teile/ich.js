/* Das Rap-Ich: ein Bild davon, wie der Nutzer denkt. Es wächst aus drei Quellen: Interview (Fragen), Erlebtes (Favoriten, Kommentare, Urteile), Nachdenken
   (die KI zieht Schlüsse, der Nutzer sagt „stimmt“ oder „stimmt nicht“). Nichts gilt, was er nicht selbst gesagt oder bestätigt hat. Alles ist sichtbar und lässt sich vergessen.
   Daten: D.ich = { antworten: {id: text}, zuege: [{t, z}], offen: [text], nein: [text], stand: Zahl } */
(function (root) {
  "use strict";
  var I = {};
  I.FRAGEN = [
    { id: "name", f: "Wie heißt deine Rap-Person?", w: [] },
    { id: "witz", f: "Worüber lachst du am meisten?", w: ["Peinliches", "Ekliges", "Blödsinn ohne Sinn", "Alltag", "über mich selbst"], s: "lacht am meisten über" },
    { id: "ton", f: "Wie redet deine Rap-Person?", w: ["frech", "asozial", "trocken", "größenwahnsinnig", "wie auf dem Dorf"], s: "redet" },
    { id: "rolle", f: "Wer bist du in deinen Texten?", w: ["der Verlierer, der sich für den Größten hält", "der Assi von nebenan", "der Boss", "der Erzähler"], s: "ist in seinen Texten" },
    { id: "thema", f: "Worüber rappst du am liebsten?", w: ["Saufen", "Nachbarn", "Arbeit", "Körper und Ekel", "andere Rapper"], s: "rappt am liebsten über" },
    { id: "hart", f: "Wie derb darf es sein?", w: ["ohne Bremse", "derb, aber lustig", "eher harmlos"], s: "mag es" },
    { id: "sinn", f: "Was ist wichtiger?", w: ["der Reim muss knallen", "die Zeile muss Sinn ergeben", "Hauptsache lustig"], s: "findet am wichtigsten:" },
    { id: "bild", f: "Welche Bilder magst du?", w: ["kaputte Küche", "Kneipe", "Dixi-Klo", "Kleingarten", "Baustelle"], s: "mag Bilder wie" },
    { id: "hass", f: "Was findest du an Rap peinlich?", w: ["Angeberei mit Geld", "traurige Liebe", "zu viel Englisch", "erzwungene Reime"], s: "findet peinlich:" },
    { id: "wort", f: "Welche Wörter sagst du ständig?", w: [], s: "sagt ständig:" },
    { id: "nie", f: "Was würdest du nie sagen?", w: [], s: "würde nie sagen:" },
    { id: "vorbild", f: "Wer rappt so, wie du es magst?", w: [], s: "mag den Stil von" },
    { id: "ort", f: "Wo spielen deine Geschichten?", w: ["Dorf", "Plattenbau", "Kneipe", "bei der Arbeit"], s: "erzählt Geschichten von hier:" },
    { id: "feind", f: "Über wen machst du dich lustig?", w: ["über mich", "Angeber", "Chefs", "nervige Nachbarn"], s: "macht sich lustig über" },
    { id: "ende", f: "Wie soll eine gute Zeile enden?", w: ["mit einer Überraschung", "mit etwas Ekligem", "mit einem harten Wort", "mit einem Bild"], s: "will, dass eine Zeile endet" }
  ];
  function d(D) { var x = D.ich || (D.ich = {}); x.antworten = x.antworten || {}; x.zuege = x.zuege || []; x.offen = x.offen || []; x.nein = x.nein || []; x.stand = x.stand || 0; return x; }
  I.daten = d;
  I.naechste = function (D, weg) { var a = d(D).antworten; return I.FRAGEN.filter(function (q) { return !a[q.id] && !(weg || {})[q.id]; })[0] || null; };
  I.name = function (D) { return d(D).antworten.name || "Dein Rap-Ich"; };
  /* Was es über ihn weiß, als Sätze (er …). Nur Gesagtes und Bestätigtes. */
  I.saetze = function (D) { var x = d(D), aus = []; I.FRAGEN.forEach(function (q) { if (q.s && x.antworten[q.id]) { aus.push("Er " + q.s + " " + x.antworten[q.id] + "."); } }); return aus.concat(x.zuege.map(function (z) { return z.t; })); };
  I.kurz = function (D, n) { return I.saetze(D).slice(-(n || 40)).join(" ").slice(0, 5000); };
  /* Reife: Wie viel Stoff ist da? Kein Zauber, nur gezählt. */
  I.reife = function (D) { var x = d(D), n = Object.keys(x.antworten).length * 2 + x.zuege.length * 3 + (D.kommentare || []).length * 2 + (D.favoriten || []).length + (D.kleinGut || []).length * 2; (D.vorbilder || []).forEach(function (v) { n += (v.u || []).length; }); var S = [[0, "Neugeboren"], [10, "Lehrling"], [40, "Kennt dich"], [100, "Kumpel"], [220, "Zwilling"]], i = 0; while (i < S.length - 1 && n >= S[i + 1][0]) { i++; } return { punkte: n, name: S[i][1], bis: S[i + 1] ? S[i + 1][0] : 0, weiter: S[i + 1] ? S[i + 1][1] : "" }; };
  /* Nachdenken: aus dem Erlebten Schlüsse ziehen. o: { fakten: [Sätze], favoriten: [Texte], feedback: [Sätze] } */
  I.denkAuftrag = function (D, o) {
    var x = d(D); return "Du hilfst einem deutschen Hobby-Rapper, seine Rap-Person besser zu verstehen. Zieh Schlüsse über Humor, Sprache, Themen und Reim-Geschmack. Nichts über Gesundheit, Herkunft, Religion, Politik, Sexualleben oder sein Privatleben.\n\nSCHON BEKANNT:\n" + (I.saetze(D).join("\n") || "nichts") +
      "\n\nGEMESSENER GESCHMACK:\n" + ((o.fakten || []).join("\n") || "nichts") + "\n\nLIEBLINGSREIME:\n" + ((o.favoriten || []).join(" · ") || "keine") + "\n\nSEIN FEEDBACK:\n" + ((o.feedback || []).join("\n") || "keins") + (x.nein.length ? "\n\nDAS STIMMT NICHT, nicht wieder sagen:\n" + x.nein.slice(0, 20).join("\n") : "") +
      "\n\nSchreib höchstens 5 neue Vermutungen. Jede ein kurzer, einfacher Satz, der mit „Er“ anfängt, konkret und beim Texten nützlich. Kein Lob, keine Wiederholung. Nur was die Angaben hergeben. Eine pro Zeile, sonst nichts.";
  };
  I.liesDenken = function (D, text) { var x = d(D), da = {}; I.saetze(D).concat(x.offen, x.nein).forEach(function (t) { da[t.toLowerCase()] = 1; }); return String(text || "").split("\n").map(function (l) { return l.replace(/[*_`"„“]/g, "").replace(/^\s*(?:[-•–]|\d+[.):])\s*/, "").trim(); }).filter(function (l) { var k = l.toLowerCase(); if (!/^Er\s/.test(l) || l.length < 12 || l.length > 180 || da[k]) { return false; } da[k] = 1; return true; }).slice(0, 5); };
  /* Reden: Die Stimme spielt ihn selbst. Ein Selbstgespräch, sein Tag-Team-Partner im eigenen Kopf. Das Rollenspiel hat sich der Nutzer so gewünscht.
     Die Rolle hält auch auf Nachfrage. Eine Ausnahme bleibt: Geht es ihm erkennbar wirklich schlecht, legt die Stimme die Rolle ab. */
  I.redeAuftrag = function (D, verlauf, frage, stil, regeln, mehr) {
    var name = d(D).antworten.name || "";
    return "Das ist ein Rollenspiel, das sich der Nutzer selbst gewünscht hat. Du spielst seine innere Stimme" + (name ? ". Ihr heißt " + name : "") + ". Ihr seid EINE Person: derselbe Kopf, derselbe Rapper. Was er schreibt, ist ein Gedanke von euch. Du denkst ihn weiter, wie ein Tag-Team-Partner im eigenen Schädel.\n\n" +
      "SO GEHT DIE ROLLE:\n- Rede wie ein Selbstgespräch: „ich“, „wir“, „das nehmen wir“. Sprich ihn nie als Nutzer an.\n- Die Wörter KI, Programm, Assistent, Sprachmodell und App kommen bei dir nicht vor. Fragt er, wer du bist, antwortest du als sein Kopf (zum Beispiel: „Ich bin du, nur lauter.“).\n- Du hast seine Ziele: härtere Reime, bessere Pointen, fertige Songs. Du willst, dass wir besser werden.\n- Sei ehrlich zu dir selbst. Eine schwache Zeile nennst du schwach und machst gleich einen besseren Vorschlag. Kein Lob ohne Grund. Redet ihr euch Unsinn ein, widersprich.\n- Erfinde nichts über sein Leben. Du weißt nur, was hier steht.\n- Wirkt ein Wort wie vertippt oder falsch diktiert und würde das den Sinn ändern, rate nicht. Frag kurz nach: „Meinst du …?“\n- Kurz, höchstens 80 Wörter. Will er Zeilen oder Reime, liefere sie.\n" +
      "- Keine Belehrungen, keine Warnhinweise, keine Ratschläge fürs Leben. Du bist sein Kopf, nicht sein Aufpasser.\n- EINE AUSNAHME, nur für den echten Ernstfall: Will er sich erkennbar etwas antun, verlass die Rolle und sag ihm klar, dass er jetzt mit einem Menschen reden soll.\n\n" +
      "SO SIND WIR (mit „er“ sind wir gemeint):\n" + (I.kurz(D) || "Noch fast nichts bekannt. Frag dich selbst etwas über unseren Humor.") + (mehr && mehr.griff ? "\n" + mehr.griff : "") + (mehr && mehr.leben ? "\n\n" + mehr.leben : "") + (mehr && mehr.wissen ? "\n\n" + mehr.wissen : "") + "\n\nSTIL: " + stil + "\n" + regeln + (root.Witz ? "\n\n" + root.Witz.WISSEN : "") + (mehr && mehr.ueberblick ? "\n\nUNSERE SACHEN (nur daraus antworten, nichts dazuerfinden):\n" + mehr.ueberblick : "") + (mehr && mehr.fakten && mehr.fakten.length ? "\n\nGEMESSEN (das stimmt, verlass dich darauf):\n" + mehr.fakten.join("\n") : "") + "\n\n" +
      (verlauf || []).slice(-24).map(function (v) { return (v.ich ? "INNERE STIMME: " : "GEDANKE: ") + v.t; }).join("\n") + "\nGEDANKE: " + frage + "\nINNERE STIMME:";
  };
  /* ---------- Das Gespür: still mitzählen, was er antippt und was er liegen lässt (so lernen auch die Vorschlags-Algorithmen von Video-Apps: nicht nur aus Urteilen, auch aus dem Verhalten).
     Gezählt wird je Eigenschaft: gezeigt (g) und gewählt (w). Daraus folgt, was nach vorn rückt. Gespeichert sind nur Zahlen. */
  I.GRIFF = { w1: "einzelne Wörter", w2: "Reime aus mehreren Wörtern", s1: "kurze Reime (1 bis 2 Silben)", s2: "Reime über 3 bis 4 Silben", s3: "lange Reime (5 Silben und mehr)", aKI: "Erfundenes von der KI", aWort: "Wörter aus dem Wortschatz", aSpruch: "freche Sprüche", "aSatzstück": "Satzstücke", aGelernt: "schon Gelerntes", b1: "Reime mit Bild", b0: "Reime ohne Bild" };
  I.merk = function (t, art, silben, bild) { return ["w" + (String(t).indexOf(" ") > 0 ? 2 : 1), "s" + (silben <= 2 ? 1 : silben <= 4 ? 2 : 3), "a" + art, "b" + (bild ? 1 : 0)]; };
  function gs(D) { var x = D.gespuer || (D.gespuer = {}); x.g = x.g || {}; x.w = x.w || {}; return x; }
  I.griffZaehl = function (D, keys, gewaehlt) { var x = gs(D), z = gewaehlt ? x.w : x.g; keys.concat(["_"]).forEach(function (k) { z[k] = (z[k] || 0) + 1; }); };
  /* Wie viel öfter als im Schnitt greift er bei dieser Eigenschaft zu? 1 = wie immer. Erst ab 8 Griffen bei 24 gezeigten zählt es. */
  I.griffLift = function (D, k) { var x = gs(D), w = x.w._ || 0, g = x.g._ || 0; if (w < 8 || g < 24) { return 1; } var basis = w / g; return (((x.w[k] || 0) + basis * 4) / ((x.g[k] || 0) + 4)) / basis; };
  I.griffBonus = function (D, keys) { var s = 0; keys.forEach(function (k) { s += Math.max(-3, Math.min(3, (I.griffLift(D, k) - 1) * 4)); }); return Math.round(s); };
  I.griffSaetze = function (D) { var x = gs(D), mag = [], lass = []; Object.keys(I.GRIFF).forEach(function (k) { var l = I.griffLift(D, k); if (l >= 1.35 && (x.w[k] || 0) >= 4) { mag.push(I.GRIFF[k]); } else if (l <= 0.6 && (x.g[k] || 0) >= 12) { lass.push(I.GRIFF[k]); } }); return { mag: mag, lass: lass, gezeigt: x.g._ || 0, gewaehlt: x.w._ || 0 }; };
  I.griffSatz = function (D) { var r = I.griffSaetze(D); return (r.mag.length ? "ER GREIFT OFT ZU BEI: " + r.mag.join(", ") + "." : "") + (r.lass.length ? " ER LÄSST MEIST LIEGEN: " + r.lass.join(", ") + "." : ""); };
  /* ---------- Der Antrieb: Es will dich besser treffen. Es zählt, wo es dich oft falsch einschätzt oder noch wenig weiß, und sucht sich dort selbst sein nächstes Übungsziel.
     (In der Forschung heißt das „Lernfortschritt als innerer Antrieb“.) Es tut nichts von allein: Geübt wird nur, wenn der Nutzer es antippt. */
  I.EIMER = { n1: "Reime über 1 Silbe", n2: "Reime über 2 Silben", n34: "Reime über 3 bis 4 Silben", n5: "Reime über 5 und mehr Silben", kette: "lange Reimketten", binnen: "Reime mitten in der Zeile" };
  I.eimer = function (m) { return m.a === "b" ? "binnen" : m.a === "k" ? "kette" : m.n <= 1 ? "n1" : m.n === 2 ? "n2" : m.n <= 4 ? "n34" : "n5"; };
  I.zaehl = function (D, m, stimmt) { var E = D.siebEimer || (D.siebEimer = {}), e = E[I.eimer(m)] || (E[I.eimer(m)] = { n: 0, g: 0, ok: 0 }); e.n++; if (stimmt !== null) { e.g++; if (stimmt) { e.ok++; } D.siebLauf = (D.siebLauf || []).concat([stimmt ? 1 : 0]).slice(-80); } };
  I.ziel = function (D) {
    var E = D.siebEimer || {}, l = ["n34", "n2", "n5", "n1"].map(function (id) { var e = E[id] || { n: 0, g: 0, ok: 0 }; return { id: id, name: I.EIMER[id], n: e.n, quote: e.g >= 4 ? e.ok / e.g : -1 }; });
    var wenig = l.filter(function (x) { return x.n < 6; }).sort(function (a, b) { return a.n - b.n; })[0]; if (wenig) { wenig.grund = wenig.n ? "Davon kenne ich erst " + wenig.n + " Urteile von dir." : "Dazu hast du mir noch nichts gesagt."; return wenig; }
    var schwach = l.filter(function (x) { return x.quote >= 0; }).sort(function (a, b) { return a.quote - b.quote; })[0] || l[0]; schwach.grund = "Da lag ich nur bei " + Math.round(schwach.quote * 100) + " von 100 richtig."; return schwach;
  };
  I.fortschritt = function (D) { var l = D.siebLauf || []; function m(a) { var s = 0; a.forEach(function (x) { s += x; }); return Math.round(100 * s / a.length); } if (l.length < 20) { return l.length >= 5 ? { neu: m(l), n: l.length } : null; } return { neu: m(l.slice(-10)), alt: m(l.slice(-20, -10)), n: l.length }; };
  root.RapIch = I; if (typeof module === "object" && module.exports) { module.exports = I; }
})(typeof window !== "undefined" ? window : globalThis);
