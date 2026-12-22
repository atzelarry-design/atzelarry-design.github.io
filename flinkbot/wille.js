/* Eigener Antrieb (Atze, 22.12.: „Verleih unserer KI einen eigenen Willen“).
   Wenn FLINK-BOT nichts zu tun hat, sucht er sich SELBST die nächste nützliche Aufgabe — statt nur zu warten.
   Übertragen aus der Forschung (Photoshop-Methode):
   - DeepMind „Intelligent AI Delegation“: dem Besten vertrauen -> wählt die Fähigkeit mit der höchsten Güte.
   - AOrchestra „Sub-Agent on demand“: fehlt ein Fachgehirn, baut es sich eines als Paket (MG4).
   Harte Grenzen: nur Suchen, Üben, Prüfen, Bauen im Projekt. NIE senden, posten, zahlen, löschen, keine Cloud-Dauerläufe.
   Reiner Code, keine KI, entscheidet nach fester Rangfolge, nie zufällig. */
(function (w) {
  "use strict";
  var W = { version: 1 };
  /* Erlaubte Arten für selbst gestellte Aufgaben. Alles mit Nebenwirkung ist absichtlich nicht dabei. */
  W.ERLAUBT = ["bauen", "ueben", "forschen", "pruefen"];

  function s(x) { return String(x == null ? "" : x); }

  /* stand = {baubar:[{id,name}], schwach:[{thema,ok}], luecken:[Text], laeuft:bool, offeneAuftraege:Zahl}
     Gibt die selbst gewählte nächste Aufgabe {art, auftrag, text, grund} oder null. */
  W.naechstes = function (stand) {
    stand = stand || {};
    if (stand.laeuft) return null;                       /* läuft schon etwas: nicht dazwischenfunken */
    if ((stand.offeneAuftraege | 0) > 0) return null;    /* es warten noch Aufträge von außen: die zuerst */

    /* 1. Etwas Baubares aus dem Plan, das noch fehlt -> bauen (höchster Wert, bringt den Plan voran). */
    var b = (Array.isArray(stand.baubar) ? stand.baubar : []).filter(function (x) { return x && x.id && x.name; })[0];
    if (b) return { art: "bauen", auftrag: "bau", text: s(b.name), grund: "Plan-Schritt " + b.id + " fehlt noch", ziel: b.id };

    /* 2. Eine schwache Stelle in der Messlatte -> Übungsmaterial dazu suchen (lernen, wo es hakt). */
    var schwach = (Array.isArray(stand.schwach) ? stand.schwach : []).slice().sort(function (a, b2) { return (a.ok | 0) - (b2.ok | 0); })[0];
    if (schwach && schwach.thema) return { art: "ueben", auftrag: "Testfragen", text: "Schreibe 5 kurze Prüffragen mit Lösung zu „" + s(schwach.thema) + "“. Format je Zeile: Frage | Lösung.", grund: "schwächste Stelle: " + s(schwach.thema), ziel: "" };

    /* 3. Eine offene Wissenslücke -> gezielt recherchieren. */
    var l = (Array.isArray(stand.luecken) ? stand.luecken : []).filter(Boolean)[0];
    if (l) return { art: "forschen", auftrag: "suche", text: s(l).slice(0, 200), grund: "offene Wissenslücke", ziel: "" };

    /* Nichts Nützliches zu tun: ehrlich nichts erfinden. */
    return null;
  };

  /* Vertrauen (DeepMind): aus mehreren Fähigkeiten die mit der besten gemessenen Güte, erst ab genug Nutzung. */
  W.besteFaehigkeit = function (pakete, mindest) {
    mindest = mindest == null ? 3 : mindest;
    var gut = (Array.isArray(pakete) ? pakete : []).filter(function (p) { return p && p.mess && (p.mess.nutzung | 0) >= mindest && p.mess.ok != null; });
    if (!gut.length) return null;
    gut.sort(function (a, b) { return (b.mess.ok / b.mess.nutzung) - (a.mess.ok / a.mess.nutzung); });
    return gut[0];
  };

  /* Sicherheitsnetz: eine selbst gestellte Aufgabe darf nur erlaubte Arten haben und nichts mit Nebenwirkung verlangen. */
  W.sicher = function (auf) {
    if (!auf || W.ERLAUBT.indexOf(auf.art) < 0) return false;
    return !/\b(send|sende|senden|poste|posten|veröffentlich|zahl|zahle|überweis|kauf|kaufe|lösch|lösche|teile .* mit|mail|schicke)\b/i.test(s(auf.text));
  };

  W.selbsttest = function () {
    var n = 0, ok = 0, pr = function (b) { n++; if (b) ok++; };
    pr(W.naechstes({ baubar: [{ id: "X1", name: "Werkzeug" }] }).art === "bauen");
    pr(W.naechstes({ laeuft: true, baubar: [{ id: "X1", name: "Y" }] }) === null);
    pr(W.naechstes({ offeneAuftraege: 2, baubar: [{ id: "X1", name: "Y" }] }) === null);
    pr(W.naechstes({ schwach: [{ thema: "Prozent", ok: 3 }, { thema: "Datum", ok: 1 }] }).grund.indexOf("Datum") > 0);
    pr(W.naechstes({ luecken: ["Wärmepumpe Wirkungsgrad"] }).auftrag === "suche");
    pr(W.naechstes({}) === null);
    pr(W.besteFaehigkeit([{ mess: { nutzung: 4, ok: 2 } }, { mess: { nutzung: 5, ok: 5 } }]).mess.ok === 5);
    pr(W.besteFaehigkeit([{ mess: { nutzung: 1, ok: 1 } }]) === null);
    pr(W.sicher({ art: "forschen", text: "Suche Wärmepumpen" }) === true);
    pr(W.sicher({ art: "forschen", text: "Sende eine Mail an alle" }) === false);
    pr(W.sicher({ art: "senden", text: "harmlos" }) === false);
    return { ok: ok, n: n };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = W; else w.FBWille = W;
})(typeof window !== "undefined" ? window : globalThis);
