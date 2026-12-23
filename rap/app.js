/* Oberfläche des Rap-Automaten. Regeln stehen in ohr.js (Klang), suche.js (Wortschatz) und gehirn.js (KI) und hirn.js (Zugang). */
{
const $ = i => document.getElementById(i), O = window.Ohr, G = window.Gehirn;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const I = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IK = { plus: I('<path d="M12 5v14M5 12h14"/>'), da: I('<path d="m5 13 4 4L19 7"/>'), weg: I('<path d="M6 6l12 12M18 6 6 18"/>'), neu: I('<path d="M20 11a8 8 0 1 0-2.3 6.7M20 5v6h-6"/>'), auf: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/>'), zu: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), back: I('<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'), blatt: I('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 14h6M12 11v6"/>') };
const lies = (k, s) => { try { const v = localStorage.getItem("rap_" + k); return v === null ? s : JSON.parse(v); } catch (e) { return s; } };
const merk = (k, v) => { try { localStorage.setItem("rap_" + k, JSON.stringify(v)); } catch (e) { } };

/* ---------- Zustand ---------- */
const S = Object.assign({ ziel: "", spanne: 0, filter: "alle", erfunden: [], zeilen: [], thema: "", n: 4, reim: "A" }, lies("stand", {}));
const P = Object.assign({ gut: [], weg: [], stil: "" }, lies("profil", {}));
let funde = null, zeig = 24, lauf = null, alt = [], texte = lies("texte", []);
const speichern = () => { merk("stand", S); };
const profil = () => { P.gut = P.gut.slice(-60); P.weg = P.weg.slice(-300); merk("profil", P); };

/* ---------- Silben zeigen ---------- */
const farbe = s => s.k === "S" ? "var(--vs)" : `var(--v${{ ai: "ei", oy: "eu" }[s.q] || (s.q === "ə" ? "s" : s.q === "ɐ" ? "a" : s.q)})`;
const punkte = (t, n) => { const l = O.silben(t); return `<span class="punkte">${l.slice(-n).map(s => `<i class="${s.k === "H" || s.k === "N" ? "st" : ""}" style="background:${farbe(s)}"></i>`).join("")}</span>`; };
/* Ein Wort in Sprechsilben teilen. Passt die Zahl nicht zur Lautschrift, zeigen wir den Klang statt falscher Trennung */
function trenne(w) {
  const z = O.zahl(w), l = w.toLowerCase(), v = /[aeiouäöüy]/, k = []; if (z < 2) return [w];
  for (let i = 0; i < l.length; i++) if (v.test(l[i])) { const p = l.substr(i, 2), d = /^(ie|ei|ai|au|eu|äu|aa|ee|oo|ey|ou)$/.test(p) && !(p === "ie" && /[tlrnd]ien?$/.test(l) && i >= l.length - 3); const io = p === "io" && /[ts]ion/.test(l.substr(i - 1, 4)); k.push([i, i + (d || io ? 2 : 1)]); if (d || io) i++; }
  if (l.endsWith("e") === false && k.length !== z) return null; if (k.length !== z) return null;
  const r = []; let a = 0;
  for (let i = 0; i < k.length - 1; i++) { const e = k[i][1], n = k[i + 1][0], m = l.slice(e, n); let c = m.length <= 1 ? e : n - (/sch[lmnrw]$/.test(m) ? 4 : /sch$/.test(m) ? 3 : /(ch|ck|ph|th|qu|st|sp|br|tr|gr|kr|dr|bl|kl|pl|gl|fl|fr|pr)$/.test(m) && !(m.length === 2 && /st|sp/.test(m)) ? 2 : 1); r.push(w.slice(a, c)); a = c; }
  r.push(w.slice(a)); return r;
}
function silbenworte(t) { let r = []; for (const w of t.trim().split(/\s+/)) { const k = trenne(w); if (!k) return null; r = r.concat(O.zahl(w) ? k : []); } return r; }
function kloetze() {
  const l = O.silben(S.ziel), box = $("kloetze"), n = Math.min(l.length, 7), ab = l.length - (S.spanne || n); let w = S.ziel ? silbenworte(S.ziel) : null; if (!w || w.length !== l.length) w = l.map(s => O.klang(s));
  box.innerHTML = l.length ? l.map((s, i) => i < l.length - 8 ? "" : `<button class="${i < ab ? "aus" : ""}" data-i="${i}" style="background:${farbe(s)};height:${{ H: 100, N: 84, U: 66, S: 52 }[s.k]}px" aria-label="Reim ab Silbe ${i + 1}: ${esc(w[i])}">${esc(w[i])}</button>`).join("") : "";
  const m = S.spanne || n; $("spanntext").textContent = !l.length ? "Tippe ein Wort ein. Jeder Vokal hat seine Farbe, hohe Klötze sind betont." : m === 1 ? "Nur die letzte Silbe reimt. Tippe weiter links für längere Reime." : `Die letzten ${m} Silben reimen. Tippe auf einen Klotz, dann beginnt der Reim dort.`;
}
$("kloetze").onclick = e => { const b = e.target.closest("button"); if (!b) return; const l = O.zahl(S.ziel); S.spanne = Math.min(7, l - +b.dataset.i); S.erfunden = []; speichern(); kloetze(); suchen(); };

/* ---------- Suche im eingebauten Wortschatz ---------- */
let arb = null, nr = 0; const warte = {};
function arbeiter() {
  try { arb = new Worker("arbeiter.js"); } catch (e) { return ersatz(); }
  arb.onerror = () => { arb = null; ersatz(); };
  arb.onmessage = e => { const d = e.data; if (d.bereit) $("wortstand").textContent = "95.000 echte Sätze, 160.000 Wörter"; else if (d.fehler) { $("wortstand").textContent = "Wortschatz fehlt"; melde("m_reim", "Der Wortschatz konnte nicht geladen werden. Lade die Seite neu.", 1); } else if (d.nr && warte[d.nr]) { warte[d.nr](d.erg); delete warte[d.nr]; } };
}
/* Ohne Hintergrund-Arbeiter: dieselbe Suche direkt in der Seite */
let ersatzP = null;
function ersatz() { ersatzP = ersatzP || new Promise((ok, nein) => { const s = document.createElement("script"); s.src = "suche.js"; s.onload = ok; s.onerror = nein; document.head.append(s); }).then(() => Promise.all(["frech", "woerter", "saetze"].map(n => fetch("daten/" + n + ".json").then(r => r.json()).then(j => window.Suche.setzen(n, j))))).then(() => { $("wortstand").textContent = "95.000 echte Sätze, 160.000 Wörter"; }, () => { $("wortstand").textContent = "Wortschatz fehlt"; }); return ersatzP; }
const frag = (ziel, spanne, max) => { const o = { ziel, spanne, max, weg: P.weg, nr: ++nr }; return arb ? new Promise(ok => { warte[o.nr] = ok; arb.postMessage(o); }) : ersatz().then(() => window.Suche ? window.Suche.suche(o) : null); };
async function suchen() {
  if (!O.zahl(S.ziel)) { funde = null; liste(); return; }
  const z = S.ziel, sp = S.spanne; melde("m_reim", "Sucht …"); const r = await frag(z, sp, 80); if (z !== S.ziel || sp !== S.spanne) return;
  funde = r; zeig = 24; if (!lauf && $("m_reim").textContent === "Sucht …") melde("m_reim", ""); liste();
}

/* ---------- Trefferliste ---------- */
const FILTER = [["alle", "Alle"], ["Erfunden", "Erfunden"], ["Wort", "Wörter"], ["Satz", "Sätze"], ["Frech", "Frech"]];
function treffer() {
  const f = funde || {}, a = { Erfunden: S.erfunden, Wort: (f.woerter || {}).liste || [], Satz: (f.saetze || {}).liste || [], Frech: (f.frech || {}).liste || [] };
  if (S.filter !== "alle") return a[S.filter] || [];
  const r = a.Erfunden.slice(), k = [a.Frech.filter(x => x.stufe < 3).concat(a.Frech.filter(x => x.stufe === 3)), a.Wort, a.Satz]; for (let i = 0; i < 80; i++) { if (k[0][i]) r.push(k[0][i]); if (k[1][2 * i]) r.push(k[1][2 * i]); if (k[2][i]) r.push(k[2][i]); if (k[1][2 * i + 1]) r.push(k[1][2 * i + 1]); } return r;
}
/* Den reimenden Schluss hervorheben: so viele Wörter von hinten, bis die Silben reichen */
function fett(t, n) { const w = t.split(" "); let i = w.length, s = 0; while (i > 0 && s < n) s += O.zahl(w[--i]); return (i ? esc(w.slice(0, i).join(" ")) + " " : "") + "<b>" + esc(w.slice(i).join(" ")) + "</b>"; }
const drin = t => S.zeilen.some(z => z.ende === t || z.t === t);
function liste() {
  const l = treffer(); $("filter").innerHTML = funde || S.erfunden.length ? FILTER.map(([k, n]) => `<button data-f="${k}" aria-pressed="${S.filter === k}">${n}</button>`).join("") : "";
  $("liste").innerHTML = l.slice(0, zeig).map((x, i) => `<div class="reim"><div><div class="t">${fett(x.t, x.n)}</div><div style="display:flex;align-items:center">${punkte(x.t, x.n)}<span class="art">${["", "sitzt", "passt", "locker"][x.stufe]}</span></div></div><button class="rund still" data-weg="${i}" aria-label="Nie wieder zeigen">${IK.weg}</button><button class="rund ${drin(x.t) ? "an" : ""}" data-nimm="${i}" aria-label="In die Strophe">${drin(x.t) ? IK.da : IK.plus}</button></div>`).join("") || (O.zahl(S.ziel) && funde ? `<div class="leer"><span class="gross">Hier ist nichts</span>${S.filter === "Erfunden" ? "Tippe oben auf „Neue Reime erfinden“." : "Tippe auf einen Klotz weiter rechts, dann wird der Reim kürzer."}</div>` : "");
  $("mehr").hidden = l.length <= zeig; $("n_strophe").textContent = "Strophe" + (S.zeilen.length ? " (" + S.zeilen.length + ")" : "");
}
$("filter").onclick = e => { const b = e.target.closest("button"); if (b) { S.filter = b.dataset.f; zeig = 24; speichern(); liste(); } };
$("mehr").onclick = () => { zeig += 40; liste(); };
$("liste").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const x = treffer()[+(b.dataset.nimm ?? b.dataset.weg)]; if (!x) return;
  if (b.dataset.weg !== undefined) { P.weg.push(x.t); P.gut = P.gut.filter(t => t !== x.t); S.erfunden = S.erfunden.filter(y => y.t !== x.t); ["woerter", "saetze", "frech"].forEach(k => { if (funde && funde[k]) funde[k].liste = funde[k].liste.filter(y => y.t !== x.t); }); profil(); speichern(); return liste(); }
  schritt(); if (drin(x.t)) { S.zeilen = S.zeilen.filter(z => z.ende !== x.t && z.t !== x.t); }
  else { if (!S.zeilen.length) S.zeilen.push(O.zahl(S.ziel) > 6 ? { t: S.ziel, fest: true } : { t: "", ende: S.ziel }); S.zeilen.push(x.art === "Satz" ? { t: x.t, fest: true } : { t: "", ende: x.t }); if (S.zeilen.length > S.n) S.n = S.zeilen.length > 8 ? 16 : 8; if (!P.gut.includes(x.t)) P.gut.push(x.t); profil(); }
  speichern(); liste(); verse();
};
$("suchform").onsubmit = e => { e.preventDefault(); const v = $("ziel").value.trim(); if (!v) return; if (v !== S.ziel) { S.ziel = v; S.spanne = 0; S.erfunden = []; } $("ziel").blur(); speichern(); kloetze(); suchen(); };
$("ziel").oninput = () => { const v = $("ziel").value.trim(); if (v !== S.ziel) { stopp(); S.ziel = v; S.spanne = 0; S.erfunden = []; kloetze(); clearTimeout(suchen.u); suchen.u = setTimeout(suchen, 550); speichern(); } };

/* ---------- Gehirn ---------- */
function melde(i, t, f) { $(i).textContent = t; $(i).className = "melde" + (f ? " f" : ""); }
function stopp() { if (lauf) { lauf.ab.abort(); } }
const grund = e => ({ kein_schluessel: OHNE, schluessel_falsch: "Der Zugang stimmt nicht mehr. Tippe oben auf „Gehirn“ und melde dich neu an.", voll: "Das kostenlose Limit ist gerade erreicht. Die eingebauten Reime gehen weiter, oder nimm unter „Strophe“ eine andere KI." }[e && e.code] || "Das Gehirn hat nicht geantwortet. Versuch es nochmal.");
const knopf = () => { $("erfinden").textContent = lauf && lauf.art === "reim" ? "Anhalten" : S.erfunden.length ? "Noch mehr erfinden" : "Neue Reime erfinden"; $("bauen").textContent = lauf && lauf.art === "strophe" ? "Anhalten" : S.zeilen.some(z => z.t && !z.fest) && !luecken() ? "Alles Offene neu schreiben" : "Strophe schreiben"; };
const OHNE = "Zum Erfinden braucht die Rap-Maschine einmal ein Gehirn. Es kostet nichts.", ohneHirn = m => { melde(m, OHNE + " ", 1); const l = document.createElement("a"); l.href = "#"; l.textContent = "Gehirn verbinden"; l.onclick = e => { e.preventDefault(); tab("hirn"); }; $(m).append(l); };
const reimO = werkzeug => { const mat = funde ? [].concat(funde.frech.liste.slice(0, 8), funde.woerter.liste.slice(0, 12), funde.saetze.liste.slice(0, 6)).map(x => x.t) : []; return { ziel: S.ziel, spanne: S.spanne, thema: S.thema, stil: P.stil, gut: P.gut, material: mat, schon: S.erfunden.map(x => x.t).concat(P.weg.slice(-30)), werkzeug }; };
const dazu = x => { if (!S.erfunden.some(y => y.t.toLowerCase() === x.t.toLowerCase()) && !P.weg.includes(x.t)) { S.erfunden.push(x); return true; } };
$("erfinden").onclick = async () => {
  if (lauf) return stopp(); if (!O.zahl(S.ziel)) { $("ziel").focus(); return melde("m_reim", "Gib zuerst ein Wort ein."); } if (!Hirn.da()) return ohneHirn("m_reim");
  const ich = lauf = { art: "reim", ab: new AbortController() }, o = reimO(true), vorher = S.erfunden.slice(), neu = []; S.erfunden = []; S.filter = "alle"; knopf(); melde("m_reim", "Das Gehirn denkt nach …"); let geprueft = 0;
  const w = G.reimWerkzeug(o, x => { if (!vorher.some(y => y.t.toLowerCase() === x.t.toLowerCase()) && !neu.some(y => y.t.toLowerCase() === x.t.toLowerCase())) neu.push(x); }), roh = w.execute;
  const zeigen = () => { S.erfunden = neu.slice().sort((a, b) => a.stufe - b.stufe || b.note - a.note).concat(vorher); liste(); };
  w.execute = e => { const r = roh(e); geprueft += (e && e.vorschlaege || []).length; if (lauf === ich) { zeigen(); melde("m_reim", `${neu.length} von ${geprueft} Einfällen klingen richtig. Das Gehirn bessert nach …`); } return r; };
  try {
    const a = await Hirn.ruf(G.reimAuftrag(o), { tools: [w], signal: ich.ab.signal });
    const j = G.json(a.text), best = []; (j && Array.isArray(j.beste) ? j.beste : []).forEach(t => { const x = G.pruefReim(o, t); if (x.stufe && !P.weg.includes(x.t) && !best.some(y => y.t === x.t) && !vorher.some(y => y.t === x.t)) best.push(x); });
    /* Die Auswahl des Gehirns zuerst, danach nur, was sauber klingt */
    const rest = neu.filter(x => x.stufe < 3 && !best.some(y => y.t.toLowerCase() === x.t.toLowerCase()));
    if (lauf === ich) { S.erfunden = best.concat(rest, vorher); melde("m_reim", best.length + rest.length ? `${best.length + rest.length} neue Reime.` : "Diesmal war nichts dabei. Versuch es nochmal oder mach den Reim kürzer.", !(best.length + rest.length)); }
  } catch (e) { if (lauf === ich) { zeigen(); melde("m_reim", ich.ab.signal.aborted ? "Angehalten." : grund(e), !ich.ab.signal.aborted); } }
  if (lauf === ich) { lauf = null; speichern(); knopf(); liste(); }
};

/* ---------- Strophe ---------- */
const text = z => z.t || "", luecken = () => S.zeilen.some(z => !z.t) || S.zeilen.length < S.n;
const schritt = () => { alt.push(JSON.stringify(S.zeilen)); if (alt.length > 40) alt.shift(); $("zurueck").disabled = false; };
$("zurueck").onclick = () => { if (!alt.length) return; S.zeilen = JSON.parse(alt.pop()); $("zurueck").disabled = !alt.length; speichern(); verse(); liste(); };
const wahl = (id, l, k) => { $(id).innerHTML = l.map(([v, n]) => `<button data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${n}</button>`).join(""); $(id).onclick = e => { const b = e.target.closest("button"); if (!b) return; S[k] = k === "n" ? +b.dataset.v : b.dataset.v; speichern(); verse(); }; };
const hoch = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; };
function fuss(i) {
  const B = G.buchstaben(S.reim, Math.max(S.n, S.zeilen.length)), z = S.zeilen[i], t = z.t || z.ende || ""; let hin = "", w = false;
  if (z.t) { const p = S.zeilen.findIndex((y, k) => k < i && B[k] === B[i] && (y.t || y.ende)); hin = O.zahl(z.t) + " Silben"; if (p >= 0) { const u = G.reimVoll(S.zeilen[p].t || S.zeilen[p].ende, z.t); w = !u.stufe; hin = u.stufe ? `${O.zahl(z.t)} Silben, Reim ${u.n}` : `${O.zahl(z.t)} Silben, reimt nicht`; } } else hin = "Anfang fehlt";
  return `<b>${B[i]}</b>${punkte(t, 5)}<span class="${w ? "warn" : ""}">${hin}</span>`;
}
function verse() {
  wahl("w_n", [[4, "4 Zeilen"], [8, "8 Zeilen"], [16, "16 Zeilen"]], "n"); wahl("w_r", [["A", "Alle Zeilen"], ["AABB", "Paare"], ["ABAB", "Im Wechsel"]], "reim");
  $("verse").innerHTML = S.zeilen.length ? S.zeilen.map((z, i) => `<div class="vers ${z.fest && z.t ? "fest" : ""}" data-i="${i}"><textarea rows="1" id="v${i}" aria-label="Zeile ${i + 1}" placeholder="${z.ende ? "Anfang schreiben oder schreiben lassen" : "Zeile schreiben"}">${esc(z.t ? z.t : z.vor || "")}</textarea>${!z.t && z.ende ? `<div class="ende">… ${esc(z.ende)}</div>` : ""}<div class="fuss"><span class="f" style="display:contents">${fuss(i)}</span><button class="rund ${z.fest && z.t ? "an" : ""}" data-a="fest" aria-label="Zeile behalten" aria-pressed="${!!(z.fest && z.t)}">${z.fest && z.t ? IK.zu : IK.auf}</button><button class="rund" data-a="neu" aria-label="Nur diese Zeile neu schreiben">${IK.neu}</button><button class="rund" data-a="weg" aria-label="Zeile löschen">${IK.weg}</button></div></div>`).join("") : `<div class="leer"><span class="gross">Noch leer</span>Sammle unter „Reime“ ein paar Reime mit dem Plus. Oder schreib nur ein Thema hin und lass dir alles schreiben.</div>`;
  $("verse").querySelectorAll("textarea").forEach(hoch); $("n_strophe").textContent = "Strophe" + (S.zeilen.length ? " (" + S.zeilen.length + ")" : ""); knopf();
}
$("verse").addEventListener("focusin", e => { if (e.target.tagName === "TEXTAREA") schritt(); });
$("verse").oninput = e => { const t = e.target, v = t.closest(".vers"), z = S.zeilen[+v.dataset.i], w = t.value.replace(/\n/g, " "); if (!z.t && z.ende) z.vor = w; else { z.t = w; z.fest = !!w.trim(); } hoch(t); v.classList.toggle("fest", !!(z.fest && z.t)); v.querySelector(".f").innerHTML = fuss(+v.dataset.i); speichern(); };
$("verse").addEventListener("focusout", e => { const v = e.target.closest && e.target.closest(".vers"); if (!v || e.target.tagName !== "TEXTAREA") return; const z = S.zeilen[+v.dataset.i]; if (z && !z.t && z.ende && z.vor && z.vor.trim()) { const vor = z.vor.trim(); z.t = vor.toLowerCase().endsWith(z.ende.toLowerCase()) ? vor : vor + " " + z.ende; z.fest = true; z.vor = ""; speichern(); const b = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("button"); if (!b) verse(); } });
$("verse").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const i = +b.closest(".vers").dataset.i, z = S.zeilen[i];
  if (b.dataset.a === "weg") { schritt(); S.zeilen.splice(i, 1); } else if (b.dataset.a === "fest") { if (!z.t) return; schritt(); z.fest = !z.fest; if (z.fest && !P.gut.includes(z.t)) { P.gut.push(z.t); profil(); } } else return schreiben(i);
  speichern(); verse(); liste();
};
$("plus").onclick = () => { schritt(); S.zeilen.push({ t: "" }); if (S.zeilen.length > S.n) S.n = S.zeilen.length > 8 ? 16 : 8; speichern(); verse(); $("v" + (S.zeilen.length - 1)).focus(); };
$("neu").onclick = () => { if (!S.zeilen.length) return; schritt(); S.zeilen = []; speichern(); verse(); liste(); melde("m_strophe", "Leere Strophe. Der Pfeil oben holt die alte zurück."); };
/* Zielsilben: Schnitt der festen Zeilen, sonst 12 */
const zielSilben = () => { const l = S.zeilen.filter(z => z.fest && z.t).map(z => O.zahl(z.t)).filter(x => x >= 6 && x <= 20); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 12; };
const strophenO = (werkzeug, nur) => { const Z = S.zeilen.map(z => Object.assign({}, z)); if (nur === undefined) while (Z.length < S.n) Z.push({ t: "" }); return { zeilen: Z, buchst: G.buchstaben(S.reim, Z.length), silben: zielSilben(), thema: S.thema, stil: P.stil, gut: P.gut, werkzeug, nur }; };
async function schreiben(nur) {
  if (lauf) return stopp(); if (!Hirn.da()) return ohneHirn("m_strophe");
  const o = strophenO(true, nur); if (nur !== undefined) o.zeilen[nur].fest = false; if (!o.zeilen.some(z => !(z.fest && z.t))) return melde("m_strophe", "Alle Zeilen sind behalten. Tippe bei einer Zeile auf das Schloss, dann darf sie neu.");
  if (!S.thema && !S.zeilen.length && S.ziel) o.zeilen[0] = { t: "", ende: S.ziel };
  const ich = lauf = { art: "strophe", ab: new AbortController() }; knopf(); melde("m_strophe", "Das Gehirn schreibt …"); const beste = {}; let runde = 0;
  const nimm = r => r.forEach(x => { if (x.gut || !beste[x.nr] || !beste[x.nr].gut) beste[x.nr] = x; });
  const w = G.strophenWerkzeug(o, r => { nimm(r); runde++; if (lauf === ich) melde("m_strophe", `Entwurf ${runde}: ${r.filter(x => x.gut).length} von ${r.length} Zeilen passen. Das Gehirn feilt …`); });
  let fehler = null;
  try { const a = await Hirn.ruf(G.strophenAuftrag(o), { tools: [w], signal: ich.ab.signal }), j = G.json(a.text); if (j && Array.isArray(j.zeilen)) { const r = G.pruefStrophe(o, j.zeilen); /* Die Schlussfassung gehört zusammen: ganz nehmen, nur Durchgefallenes ersetzen */ r.forEach(x => { if (x.gut || !beste[x.nr] || !beste[x.nr].gut) beste[x.nr] = x; }); } } catch (e) { fehler = e; }
  if (lauf !== ich) return; lauf = null; const l = Object.values(beste);
  if (l.length) uebernehmen(o, l); melde("m_strophe", ich.ab.signal.aborted ? "Angehalten." : fehler && !l.length ? grund(fehler) : l.length ? (l.every(x => x.gut) ? "Alle neuen Zeilen reimen und haben den Takt." : (k => (k === 1 ? "1 Zeile passt" : k + " Zeilen passen") + " noch nicht ganz. Der runde Pfeil schreibt eine Zeile neu.")(l.filter(x => !x.gut).length)) : "Es kam keine Zeile an. Versuch es nochmal.", !l.length && !ich.ab.signal.aborted); knopf();
}
function uebernehmen(o, l) { schritt(); const Z = o.zeilen.slice(); l.forEach(x => { const i = x.nr - 1; if (Z[i]) Z[i] = { t: x.t, ende: Z[i].ende || "", fest: false }; }); const vorher = S.zeilen; S.zeilen = Z.filter((z, i) => z.t || z.ende || i < vorher.length).map(z => ({ t: z.t, ende: z.ende || "", fest: !!z.fest, vor: z.vor || "" })); speichern(); verse(); liste(); }
$("bauen").onclick = () => schreiben();
$("thema").oninput = () => { S.thema = $("thema").value; speichern(); };

/* ---------- Kopieren, Speichern, andere KI ---------- */
const kopieren = async (t, m, ok) => { try { await navigator.clipboard.writeText(t); melde(m, ok); } catch (e) { melde(m, "Kopieren ging nicht. Halte den Text gedrückt.", 1); } };
const ganz = () => S.zeilen.map(z => z.t || (z.ende ? "… " + z.ende : "")).filter(Boolean).join("\n");
$("kopie").onclick = () => ganz() ? kopieren(ganz(), "m_strophe", "Kopiert.") : melde("m_strophe", "Die Strophe ist noch leer.");
$("k_reim").onclick = () => O.zahl(S.ziel) ? kopieren(G.reimAuftrag(reimO(false)), "m_strophe", "Auftrag kopiert. Füge ihn in der anderen KI ein.") : melde("m_strophe", "Gib zuerst unter „Reime“ ein Wort ein.");
$("k_strophe").onclick = () => kopieren(G.strophenAuftrag(strophenO(false)), "m_strophe", "Auftrag kopiert. Füge ihn in der anderen KI ein.");
$("f_reim").onclick = () => { const l = G.zeilenAus($("fremd").value).map(t => G.pruefReim(S, t)), g = l.filter(x => x.stufe); if (!l.length) return melde("m_strophe", "Füge zuerst die Antwort ein."); g.sort((a, b) => a.stufe - b.stufe).forEach(dazu); $("fremd").value = ""; speichern(); S.filter = "Erfunden"; tab("reime"); liste(); melde("m_reim", `${g.length} von ${l.length} Vorschlägen klingen richtig.`); };
$("f_strophe").onclick = () => { const l = G.zeilenAus($("fremd").value), o = strophenO(false); if (!l.length) return melde("m_strophe", "Füge zuerst die Antwort ein."); const r = G.pruefStrophe(o, l.map((t, i) => ({ nr: i + 1, text: t }))); if (r.length) uebernehmen(o, r); $("fremd").value = ""; melde("m_strophe", `${r.filter(x => x.gut).length} von ${r.length} neuen Zeilen passen.`); };
function texteZeigen() { $("texte").innerHTML = texte.length ? texte.slice().sort((a, b) => b.zeit - a.zeit).map(x => `<div class="reim"><div class="t"><b>${esc((x.zeilen[0] || "").slice(0, 60))}</b><br><small>${new Date(x.zeit).toLocaleDateString("de-DE")}, ${x.zeilen.length} Zeilen</small></div><button class="rund still" data-lw="${esc(x.id)}" aria-label="Löschen">${IK.weg}</button><button data-lo="${esc(x.id)}">Öffnen</button></div>`).join("") : `<p class="hin">Noch nichts gespeichert.</p>`; }
$("sichern").onclick = () => { const l = S.zeilen.map(z => z.t).filter(Boolean); if (!l.length) return melde("m_strophe", "Es gibt noch keine fertige Zeile."); const x = { id: "t" + Date.now(), zeit: Date.now(), thema: S.thema || "", zeilen: l }; texte.push(x); merk("texte", texte); texteZeigen(); melde("m_strophe", "Gespeichert unter „Meine Texte“."); };
let sicher = ""; $("texte").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.lo) { const x = texte.find(t => t.id === b.dataset.lo); schritt(); S.zeilen = x.zeilen.map(t => ({ t, fest: true })); S.thema = $("thema").value = x.thema || ""; S.n = x.zeilen.length > 8 ? 16 : x.zeilen.length > 4 ? 8 : 4; speichern(); verse(); liste(); scrollTo(0, 0); } else if (sicher !== b.dataset.lw) { sicher = b.dataset.lw; melde("m_strophe", "Nochmal auf das Kreuz tippen, dann ist der Text gelöscht."); b.classList.add("warn"); } else { texte = texte.filter(t => t.id !== sicher); merk("texte", texte); sicher = ""; texteZeigen(); melde("m_strophe", "Gelöscht."); } };
$("stil").value = P.stil || G.STIL; $("stil").oninput = () => { P.stil = $("stil").value.trim() === G.STIL ? "" : $("stil").value.trim(); profil(); }; $("stilneu").onclick = () => { P.stil = ""; $("stil").value = G.STIL; profil(); };

/* ---------- Analyse ---------- */
const N = window.Analyse, FARBEN = ["#ff6b57", "#5cc8ff", "#ffc53d", "#8fd14f", "#ff7fc0", "#a98bff", "#35d0ba", "#ff9a3d"]; let AN = null, coach = "";
$("atext").value = lies("atext", ""); $("atext").oninput = () => merk("atext", $("atext").value);
const bpm = () => lies("bpm", 90);
function analyseZeigen() {
  const b = AN.bericht, t = N.tempo(b.silben, bpm()); let s = 0, h = `<div class="zahlen"><div><b>${b.quote} %</b><span>reimt sich</span></div><div><b>${String(b.lang).replace(".", ",")}</b><span>Silben je Reim</span></div><div><b>${b.binnen}</b><span>Binnenreime</span></div><div><b>${b.silben}</b><span>Silben je Zeile</span></div></div>`;
  h += b.gut.map(x => `<div class="tipp gutes">${esc(x)}</div>`).join("") + b.tipps.map(x => x.z < 0 ? `<div class="tipp schlecht">${esc(x.t)}</div>` : `<button class="tipp schlecht" data-hin="${x.z}">${esc(x.t)}</button>`).join("");
  h += `<div class="takt"><span>Tempo</span><input type="range" id="bpm" min="60" max="180" step="1" value="${bpm()}" aria-label="Schläge pro Minute"><output id="bpmw">${bpm()} BPM</output></div><p class="hin" id="tempotext"></p><button id="a_coach" style="width:100%;margin-bottom:6px">Ehrliche Meinung vom Gehirn</button><div class="coach" id="coach" ${coach ? "" : "hidden"}>${esc(coach)}</div>`;
  h += AN.zeilen.map((z, i) => { const neu = i && z.s !== s; s = z.s; const hin = z.mit >= 0 ? `Reim über ${z.n} ${z.n === 1 ? "Silbe" : "Silben"}, ${["", "sitzt", "passt", "locker"][z.stufe]}` : z.hat ? "" : "reimt nicht"; return `${neu ? '<div class="absatz"></div>' : ""}<div class="az" id="az${i}"><span class="bu" style="color:${z.buchst === "–" ? "var(--leise)" : FARBEN[(z.buchst.charCodeAt(0) - 65) % 8]}">${z.buchst}</span><div><div class="tx">${z.worte.map(w => w.f ? `<mark style="--m:${FARBEN[w.f % 8]}">${esc(w.w)}</mark>` : esc(w.w)).join(" ")}</div>${punkte(z.t, 16)}<small class="${hin === "reimt nicht" ? "warn" : ""}">${z.silben} Silben${hin ? ", " + hin : ""}</small></div><button data-reim="${i}" aria-label="Reime auf diese Zeile suchen">Reime</button></div>`; }).join("");
  h += `<button id="a_nimm" style="width:100%;margin-top:14px">Als Strophe weiterschreiben</button><p class="hin" style="margin-top:10px">Bunt unterstrichen: Wörter, die mitten im Text reimen. Das Ohr rechnet nach festen Regeln und kann sich bei Slang oder Englisch verhören.</p>`;
  $("a_erg").innerHTML = h; tempoZeigen();
}
function tempoZeigen() { const t = N.tempo(AN.bericht.silben, bpm()); $("bpmw").textContent = bpm() + " BPM"; $("tempotext").textContent = `${String(t).replace(".", ",")} Silben pro Sekunde, wenn eine Zeile einen Takt füllt: ${t < 3.5 ? "ruhig, viel Luft" : t < 5.5 ? "gut zu rappen" : t < 7 ? "zügig" : t < 9 ? "schnell" : "sehr schnell, Luft holen wird knapp"}.`; }
$("a_erg").oninput = e => { if (e.target.id === "bpm") { merk("bpm", +e.target.value); tempoZeigen(); if (BEAT.an) BEAT.bpm = bpm(); } };
$("a_erg").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.hin) return $("az" + b.dataset.hin).scrollIntoView({ behavior: "smooth", block: "center" });
  if (b.dataset.reim) { const w = AN.zeilen[+b.dataset.reim].t.replace(/[.,!?;:]+$/, "").split(" "); let z = w.pop(); while (w.length && O.zahl(z) < 3) z = w.pop() + " " + z; S.ziel = z; S.spanne = Math.min(O.zahl(z), 4); S.erfunden = []; $("ziel").value = z; speichern(); kloetze(); suchen(); return tab("reime"); }
  if (b.id === "a_nimm") { const l = AN.zeilen.slice(0, 16).map(z => ({ t: z.t, fest: true })); schritt(); const m = AN.zeilen.slice(0, 4).map(z => z.buchst); S.reim = m[0] === m[1] && m[2] === m[3] && m[0] !== m[2] ? "AABB" : m[0] === m[2] && m[1] === m[3] && m[0] !== m[1] ? "ABAB" : "A"; S.zeilen = l; S.n = l.length > 8 ? 16 : l.length > 4 ? 8 : 4; speichern(); return tab("strophe"); }
  if (b.id === "a_coach") coachen(); };
$("a_los").onclick = () => { AN = N.lies($("atext").value); coach = ""; if (!AN.zeilen.length) { AN = null; $("a_erg").innerHTML = ""; return melde("m_analyse", "Füge zuerst einen Text ein.", 1); } melde("m_analyse", ""); analyseZeigen(); };
$("a_strophe").onclick = () => { if (!ganz()) return melde("m_analyse", "Deine Strophe ist noch leer.", 1); $("atext").value = ganz(); merk("atext", ganz()); $("a_los").click(); };
async function coachen() {
  if (lauf) return stopp(); if (!Hirn.da()) { ohneHirn("m_analyse"); return $("m_analyse").scrollIntoView({ block: "center" }); } const ich = lauf = { art: "coach", ab: new AbortController() }, k = $("a_coach"); k.textContent = "Anhalten"; $("coach").hidden = false; $("coach").textContent = "Das Gehirn liest …";
  try { const a = await Hirn.ruf(N.auftrag(AN.zeilen.map(z => z.t).join("\n").slice(0, 8000), AN.bericht, P.stil || G.STIL), { signal: ich.ab.signal }); coach = a.text.replace(/\*\*/g, "").trim(); } catch (e) { coach = ""; $("coach").textContent = ich.ab.signal.aborted ? "Angehalten." : grund(e); }
  lauf = null; if ($("a_coach")) { $("a_coach").textContent = "Ehrliche Meinung vom Gehirn"; if (coach) $("coach").textContent = coach; }
}

/* ---------- Beat zum Mitrappen: Bass, Snare und Hi-Hat, im Handy erzeugt ---------- */
const BEAT = { an: false, bpm: 90, ctx: null, uhr: 0, dran: 0, schritt: 0 };
function schlag(art, t) {
  const c = BEAT.ctx, g = c.createGain(); g.connect(c.destination);
  if (art === "bass") { const o = c.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); o.start(t); o.stop(t + .32); return; }
  const l = art === "snare" ? .18 : .05, b = c.createBuffer(1, c.sampleRate * l, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = "highpass"; f.frequency.value = art === "snare" ? 1200 : 7000; g.gain.setValueAtTime(art === "snare" ? .5 : .15, t); g.gain.exponentialRampToValueAtTime(.001, t + l); s.connect(f); f.connect(g); s.start(t);
}
function beat() {
  if (BEAT.an) { BEAT.an = false; clearInterval(BEAT.uhr); $("beat").textContent = "Beat"; return; }
  BEAT.ctx = BEAT.ctx || new (window.AudioContext || window.webkitAudioContext)(); BEAT.ctx.resume(); Object.assign(BEAT, { an: true, bpm: bpm(), schritt: 0, dran: BEAT.ctx.currentTime + .1 }); $("beat").textContent = "Beat aus";
  BEAT.uhr = setInterval(() => { while (BEAT.dran < BEAT.ctx.currentTime + .25) { const s = BEAT.schritt % 16; if ([0, 7, 10].includes(s)) schlag("bass", BEAT.dran); if (s === 4 || s === 12) schlag("snare", BEAT.dran); if (s % 2 === 0) schlag("hat", BEAT.dran); BEAT.dran += 60 / BEAT.bpm / 4; BEAT.schritt++; } }, 60);
}
$("beat").onclick = beat; document.addEventListener("visibilitychange", () => { if (document.hidden && BEAT.an) beat(); });

/* ---------- Gehirn verbinden ---------- */
function hirnZeigen() { const n = Hirn.name(); $("h_stand").textContent = n ? "Verbunden: " + n + "." : "Noch kein Gehirn verbunden. Suchen, Analysieren und Schreiben gehen trotzdem."; $("h_an").textContent = Hirn.andere().some(x => x.id === "openrouter") ? "OpenRouter abmelden" : "Kostenlos anmelden (OpenRouter)"; $("h_frei").textContent = Hirn.frei() ? "Dienste ohne Konto ausschalten" : "Ohne Konto benutzen"; $("h_google").value = Hirn.google(); }
$("h_auf").onclick = () => tab("hirn"); $("h_zu").onclick = () => tab("reime");
$("h_an").onclick = () => { if (Hirn.andere().some(x => x.id === "openrouter")) { Hirn.setze("fb_key_or", ""); hirnZeigen(); return melde("m_hirn", "Abgemeldet."); } Hirn.anmelden().catch(() => melde("m_hirn", "Anmelden geht nur auf der Webseite, nicht in der Datei.", 1)); };
$("h_frei").onclick = () => { Hirn.setze("rap_frei", Hirn.frei() ? "" : "ja"); hirnZeigen(); melde("m_hirn", Hirn.frei() ? "Eingeschaltet." : "Ausgeschaltet."); };
$("h_gs").onclick = () => { Hirn.setze("fb_key", $("h_google").value.trim()); hirnZeigen(); melde("m_hirn", Hirn.google() ? "Gespeichert." : "Entfernt."); };

/* ---------- Start ---------- */
function tab(n) { ["reime", "strophe", "analyse", "hirn"].forEach(k => { $("s_" + k).hidden = k !== n; if (!$("n_" + k)) return; if (k === n) $("n_" + k).setAttribute("aria-current", "page"); else $("n_" + k).removeAttribute("aria-current"); }); scrollTo(0, 0); if (n === "strophe") verse(); if (n === "hirn") hirnZeigen(); }
$("n_reime").onclick = () => tab("reime"); $("n_strophe").onclick = () => tab("strophe"); $("n_analyse").onclick = () => tab("analyse"); $("zurueck").innerHTML = IK.back; $("neu").innerHTML = IK.blatt;
if (!S.ziel) S.ziel = "Wackelkontakt"; $("ziel").value = S.ziel; $("thema").value = S.thema; arbeiter(); kloetze(); knopf(); verse(); texteZeigen(); liste(); suchen();
Hirn.zurueck().then(t => { if (t) { tab("hirn"); melde("m_hirn", t); } });
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => { });
window.RapTest = { S, P, analyse: () => AN };
}
