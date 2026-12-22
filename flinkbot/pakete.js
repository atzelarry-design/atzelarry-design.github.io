/* MG4: Fähigkeiten als übertragbare Pakete. Ein Paket ist eine Fähigkeit, die zwischen Geräten wandern kann:
   Name, Anleitung, Grenzen (was sie NICHT darf), Prüfungen (Testfälle, die ein Gehirn auf dem Handy abfragt)
   und Messwerte (wie oft genutzt, wie oft gut). Export/Import als lesbarer Text, damit ein Paket per Chat, Drive
   oder Geflecht weitergereicht werden kann. Reiner Code, keine KI, prüft sich beim Laden selbst. */
(function (w) {
  "use strict";
  var P = { version: 1 };
  function s(x) { return String(x == null ? "" : x); }
  function saubername(n) { return s(n).toLowerCase().replace(/[^a-z0-9äöüß-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20); }

  P.neu = function (name, text, opt) {
    opt = opt || {};
    var nm = saubername(name), tx = s(text).trim().slice(0, 1500);
    if (nm.length < 2 || tx.length < 5) return null;
    var grenzen = (Array.isArray(opt.grenzen) ? opt.grenzen : []).map(function (g) { return s(g).trim(); }).filter(function (g) { return g.length >= 2; }).slice(0, 10);
    var pruef = (Array.isArray(opt.pruef) ? opt.pruef : []).map(function (x) { return { frage: s(x.frage).trim(), erwartet: s(x.erwartet).trim() }; }).filter(function (x) { return x.frage && x.erwartet; }).slice(0, 10);
    var mess = opt.mess && typeof opt.mess === "object" ? { nutzung: opt.mess.nutzung | 0, ok: opt.mess.ok | 0, zuletzt: opt.mess.zuletzt | 0 } : { nutzung: 0, ok: 0, zuletzt: 0 };
    return { name: nm, text: tx, grenzen: grenzen, pruef: pruef, mess: mess, version: P.version };
  };

  P.gueltig = function (p) {
    return !!p && typeof p === "object" && typeof p.name === "string" && p.name.length >= 2 && typeof p.text === "string" && p.text.length >= 5
      && Array.isArray(p.grenzen) && Array.isArray(p.pruef) && p.pruef.every(function (x) { return x && x.frage && x.erwartet; });
  };

  /* Der Text, den das Gehirn beim Arbeiten bekommt: Anleitung plus harte Grenzen. */
  P.prompt = function (p) {
    if (!P.gueltig(p)) return "";
    var t = "FÄHIGKEIT /" + p.name + ": " + p.text;
    if (p.grenzen.length) t += "\nGRENZEN (halte dich strikt daran, sonst lehne ab): " + p.grenzen.map(function (g) { return "• " + g; }).join(" ");
    return t;
  };

  /* Export: ein lesbarer Block, der sich wieder einlesen lässt. */
  P.text = function (p) {
    if (!P.gueltig(p)) return "";
    var z = ["## FLINK-Paket: " + p.name, p.text];
    if (p.grenzen.length) z.push("Grenzen:", p.grenzen.map(function (g) { return "- " + g; }).join("\n"));
    if (p.pruef.length) z.push("Prüfungen:", p.pruef.map(function (x) { return "- " + x.frage + " => " + x.erwartet; }).join("\n"));
    return z.join("\n");
  };

  P.istPaket = function (str) { return /^##\s*FLINK-Paket:/m.test(s(str)); };

  /* Import: liest einen Block zurück zu einem Paket. Tolerant gegen Leerzeilen. */
  P.lies = function (str) {
    str = s(str); var kopf = str.match(/##\s*FLINK-Paket:\s*(.+)/);
    if (!kopf) return null;
    var name = kopf[1].trim(), rest = str.slice(str.indexOf(kopf[0]) + kopf[0].length);
    var zeilen = rest.split("\n"), teil = "text", text = [], grenzen = [], pruef = [];
    zeilen.forEach(function (z) {
      var zt = z.trim();
      if (/^grenzen:/i.test(zt)) { teil = "grenzen"; return; }
      if (/^prüfungen:|^pruefungen:/i.test(zt)) { teil = "pruef"; return; }
      if (teil === "text") { if (zt) text.push(zt); return; }
      var m = zt.match(/^-\s*(.+)/); if (!m) return;
      if (teil === "grenzen") grenzen.push(m[1].trim());
      else { var pm = m[1].split(/\s*=>\s*/); if (pm.length === 2) pruef.push({ frage: pm[0].trim(), erwartet: pm[1].trim() }); }
    });
    return P.neu(name, text.join(" "), { grenzen: grenzen, pruef: pruef });
  };

  /* Messwert nach einer Nutzung nachtragen. */
  P.messUp = function (p, gut, jetzt) {
    if (!P.gueltig(p)) return p;
    p.mess = { nutzung: (p.mess.nutzung | 0) + 1, ok: (p.mess.ok | 0) + (gut ? 1 : 0), zuletzt: jetzt || Date.now() };
    return p;
  };
  P.guete = function (p) { var m = p && p.mess; return m && m.nutzung ? Math.round(100 * m.ok / m.nutzung) : null; };

  /* Prüft sich selbst: Export/Import muss gleich bleiben, Grenzen müssen im Prompt landen. Gibt {ok, n}. */
  P.selbsttest = function () {
    var n = 0, ok = 0, pr = function (b) { n++; if (b) ok++; };
    var a = P.neu("Kürzel-Test", "Fasse in einem Satz zusammen.", { grenzen: ["keine Fachwörter", "höchstens ein Satz"], pruef: [{ frage: "Was ist Wasser?", erwartet: "flüssig" }] });
    pr(P.gueltig(a));
    var b = P.lies(P.text(a));
    pr(b && b.name === a.name && b.text === a.text && b.grenzen.length === 2 && b.pruef.length === 1 && b.pruef[0].erwartet === "flüssig");
    pr(P.prompt(a).indexOf("keine Fachwörter") > 0);
    pr(P.neu("x", "") === null && P.neu("", "lang genug") === null);
    pr(!P.gueltig({ name: "a", text: "kurzgenug", pruef: [{ frage: "", erwartet: "x" }], grenzen: [] }));
    P.messUp(a, true); P.messUp(a, false); pr(a.mess.nutzung === 2 && a.mess.ok === 1 && P.guete(a) === 50);
    pr(P.istPaket(P.text(a)) && !P.istPaket("nur normaler text"));
    return { ok: ok, n: n };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = P; else w.FBPaket = P;
})(typeof window !== "undefined" ? window : globalThis);

/* ---------- Handy-Teil: Import per Einfügen, Export per Befehl, Selbstprüfung beim Laden ---------- */
function paketBefehl(t){
  if(typeof FBPaket === "undefined") return false;
  if(FBPaket.istPaket(t)){
    var p = FBPaket.lies(t); if(!p){ return false; }
    var ls = lies("fb_skills", []).filter(function(x){ return x.name !== p.name; }); ls.push(p); schreib("fb_skills", ls.slice(-30));
    if(!AKT){ AKT = "g" + Date.now(); CHATS[AKT] = {titel: "Neues Paket", zeit: Date.now(), msgs: []}; }
    CHATS[AKT].msgs.push({r: "user", t: t}, {r: "bot", t: "📦 Fähigkeit „/" + p.name + "“ eingelesen" + (p.grenzen.length ? " (mit " + p.grenzen.length + " Grenzen)" : "") + ". Aufrufen mit „/" + p.name + " …“. Weitergeben mit „paket: " + p.name + "“.", q: []});
    $("feld").value = ""; if(typeof hoehe === "function") hoehe(); sichern(); zeige(); if(typeof skillZeige === "function") skillZeige(); return true;
  }
  var ex = t.match(/^paket:\s*\/?([a-zäöüß0-9-]{2,20})\s*$/i);
  if(ex){ var sk = (typeof skills === "function" ? skills() : lies("fb_skills", [])).filter(function(x){ return x.name === ex[1].toLowerCase(); })[0];
    if(!AKT){ AKT = "g" + Date.now(); CHATS[AKT] = {titel: "Paket", zeit: Date.now(), msgs: []}; }
    var pk = sk && FBPaket.neu(sk.name, sk.text, sk);
    CHATS[AKT].msgs.push({r: "user", t: t}, {r: "bot", t: pk ? "Zum Weitergeben kopieren und in ein anderes FLINK-BOT einfügen:\n\n" + FBPaket.text(pk) : "Die Fähigkeit „/" + ex[1] + "“ kenne ich nicht.", q: []});
    $("feld").value = ""; if(typeof hoehe === "function") hoehe(); sichern(); zeige(); return true;
  }
  return false;
}
if(typeof window !== "undefined"){ try{ var r = FBPaket.selbsttest(); if(r.ok === r.n && typeof beleg === "function"){ beleg("mg4_format"); beleg("mg4_export"); beleg("mg4_grenze"); } }catch(e){} }
