/* Vorarbeiter (7.2): Was kommt zuerst? Immer das, was am meisten anderes freischaltet und am wenigsten kostet. Was nichts voneinander braucht, läuft gleichzeitig.
   Zeiten werden gemessen und gemerkt, darum wird die Reihenfolge von Mal zu Mal besser. */
(function (w) {
  "use strict";
  var F = {};
  /* w Nutzen, a Anfragen an Gehirne, s Sekunden (Schätzung, bis gemessen), b braucht vorher, rev Stand der Abteilung: nur wenn er steigt, wird neu geprüft */
  F.A = {
    gehirne: { w: 9, a: 4, s: 15, b: [], rev: 2, allein: 1, tage: 1 },
    netz: { w: 6, a: 0, s: 4, b: [], rev: 1 }, lesen: { w: 2, a: 0, s: 8, b: [], rev: 1 },
    beleg: { w: 5, a: 1, s: 12, b: ["gehirne"], rev: 2 }, such: { w: 6, a: 4, s: 35, b: ["gehirne", "beleg", "netz"], rev: 2 },
    google: { w: 2, a: 1, s: 6, b: [], rev: 1 }, augen: { w: 3, a: 1, s: 10, b: ["gehirne"], rev: 1 }, stimme: { w: 2, a: 1, s: 8, b: [], rev: 1 }, zuhoeren: { w: 2, a: 1, s: 8, b: ["stimme"], rev: 1 },
    code: { w: 5, a: 4, s: 45, b: ["gehirne"], rev: 1 }, mathe: { w: 4, a: 4, s: 40, b: ["gehirne"], rev: 2 }, daten: { w: 2, a: 1, s: 12, b: ["gehirne"], rev: 1 },
    idee: { w: 4, a: 4, s: 40, b: ["gehirne"], rev: 1 }, lernen: { w: 2, a: 2, s: 30, b: ["gehirne"], rev: 1 }, kette: { w: 2, a: 6, s: 50, b: ["such"], rev: 2 },
    ziel: { w: 5, a: 7, s: 90, b: ["such", "mathe"], rev: 2, allein: 1 }, app: { w: 3, a: 8, s: 150, b: ["code"], rev: 1 }, forscher: { w: 4, a: 25, s: 420, b: ["such", "beleg"], rev: 3, allein: 1 }, bau: { w: 7, a: 7, s: 120, b: ["gehirne", "netz", "code"], rev: 1 }, alltag: { w: 14, a: 10, s: 200, b: ["gehirne", "such", "code"], rev: 1, allein: 1 }
  };
  F.von = function (id) { return F.A[id] || { w: 1, a: 1, s: 20, b: [], rev: 1 }; };
  /* Eigener Nutzen plus halber Nutzen von allem, was darauf wartet */
  F.nutzen = function (id, offen, tief) { return F.von(id).w + ((tief || 0) > 4 ? 0 : offen.reduce(function (s, x) { return s + (x !== id && F.von(x).b.indexOf(id) >= 0 ? 0.5 * F.nutzen(x, offen, (tief || 0) + 1) : 0); }, 0)); };
  /* lage.oft: wie oft die Abteilung im Alltag gebraucht wurde, lage.pech: Fehlversuche. Viel Gebrauchtes lohnt sich mehr, Aussichtsloses weniger */
  F.wert = function (id, offen, zeit, lage) { var x = F.von(id), s = (zeit || {})[id] || x.s, l = lage || {}; return F.nutzen(id, offen) * (1 + 0.3 * Math.log(1 + ((l.oft || {})[id] || 0)) / Math.LN2) * Math.pow(0.6, (l.pech || {})[id] || 0) / (0.15 + s / 60 + x.a * 0.3); };
  F.ART = { rechnen: "mathe", recherche: "such", suche: "such", programm: "code", app: "app", kette: "kette", ziel: "ziel", idee: "idee", ideen: "idee" };
  F.oft = function (art) { var o = {}; Object.keys(art || {}).forEach(function (k) { var i = F.ART[k]; if (i) o[i] = (o[i] || 0) + art[k]; }); return o; };
  /* offen: noch zu tun; schlecht: gescheitert; platz: so viele Anfragen passen gleichzeitig. ergibt die nächste Gruppe */
  F.naechste = function (offen, schlecht, zeit, platz, max, lage) {
    var l = offen.filter(function (id) { return !F.von(id).b.some(function (b) { return offen.indexOf(b) >= 0; }); }).map(function (id) { return { id: id, p: F.wert(id, offen, zeit, lage) * (F.von(id).b.some(function (b) { return (schlecht || []).indexOf(b) >= 0; }) ? 0.1 : 1) }; }).sort(function (a, b) { return b.p - a.p || (a.id < b.id ? -1 : 1); });
    if (!l.length) return offen.slice(0, 1); if (F.von(l[0].id).allein) return [l[0].id];
    var aus = [], n = 0; l.forEach(function (x) { var y = F.von(x.id); if (y.allein || aus.length >= (max || 5) || (aus.length && n + y.a > platz)) return; aus.push(x.id); n += y.a; }); return aus;
  };
  F.merke = function (zeit, id, s) { var z = Object.assign({}, zeit); z[id] = Math.round((z[id] ? z[id] * 0.6 + s * 0.4 : s) * 10) / 10; return z; };
  /* Muss eine Abteilung geprüft werden? Bestandenes gilt weiter, auch über Versionen, bis sich an ihr etwas ändert */
  F.faellig = function (id, e, jetzt) { var x = F.von(id); if (!e) return true; if ((e.rev || 1) !== x.rev) return true; if (e.ok) return jetzt - e.z > (x.tage || 7) * 864e5; return (e.n || 0) < 2 && jetzt - e.z > 20 * 60000; };
  F.nurVoll = function (t) { return /\b429\b|limit|kein Gehirn frei|voll\b|quota|Pause/i.test(String(t || "")); };
  if (typeof module !== "undefined" && module.exports) { module.exports = F; return; } w.FBFolge = F;
})(typeof window !== "undefined" ? window : this);
