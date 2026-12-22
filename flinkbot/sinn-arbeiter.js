/* Eigener Arbeiter für die fertigen Teile von Hugging Face. Läuft neben der Oberfläche, darum ruckelt nichts. Modelle sind auf feste Fassungen genagelt. */
/* Bibliothek Transformers.js 4.3.2 (Apache-2.0): einmal vom Verteiler laden, Fingerabdruck prüfen, danach aus dem eigenen Speicher */
const BIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js", ABDRUCK = "8b5a3171f8876bab2b1820a7d65eb87628e3d30bb5ea85b9dd398e76eb34decb";
let bib = null;
const motor = () => bib = bib || (async () => { const sp = await caches.open("fb-teile"); let a = await sp.match(BIB); const neu = !a; if (neu) { a = await fetch(BIB); if (!a.ok) throw new Error("Bibliothek nicht erreichbar: " + a.status); } const roh = await a.arrayBuffer(), h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", roh))).map((x) => x.toString(16).padStart(2, "0")).join(""); if (h !== ABDRUCK) { await sp.delete(BIB); throw new Error("Bibliothek ist verändert, wird nicht benutzt"); } if (neu) await sp.put(BIB, new Response(roh, { headers: { "Content-Type": "text/javascript" } })); const m = await import(URL.createObjectURL(new Blob([roh], { type: "text/javascript" }))); m.env.allowLocalModels = false; m.env.cacheKey = "fb-teile"; try { m.env.backends.onnx.wasm.numThreads = 1; } catch (e) {} return m; })().catch((e) => { bib = null; throw e; });
const T = {
  sinn: { id: "Mozilla/moz-embeddings-de-en", rev: "6fcc011271123ba4db6f3897821702145998799c", dtype: "q8" }
}, da = {};
const melde = (nr) => { const g = {}; let z = 0; return (p) => { if (p.status !== "progress" || !p.total) return; g[p.file] = [p.loaded, p.total]; if (Date.now() - z < 400) return; z = Date.now(); let a = 0, b = 0; Object.values(g).forEach((x) => { a += x[0]; b += x[1]; }); postMessage({ nr, mb: Math.round(a / 1e6), von: Math.round(b / 1e6) }); }; };
const lade = (k, nr) => da[k] = da[k] || (async () => { const t = T[k], o = { revision: t.rev, dtype: t.dtype, device: "wasm", progress_callback: melde(nr) }; return (await motor()).pipeline("feature-extraction", t.id, o); })().catch((e) => { delete da[k]; throw e; });
const A = {
  lade: async (d, nr) => { await lade(d.k, nr); return true; },
  aus: async (d) => { const x = da[d.k]; delete da[d.k]; if (x) await (await x).dispose(); return true; },
  /* Sinn: Text zu 256 Zahlen, Deutsch und Englisch im selben Raum. Fragen brauchen das Vorwort */
  sinn: async (d, nr) => { const e = await lade("sinn", nr), aus = []; for (const t of d.texte) aus.push(Array.from((await e([(d.frage ? "query: " : "") + t], { pooling: "mean", normalize: true })).data)); return aus; }
};
let reihe = Promise.resolve();
onmessage = (e) => { const { nr, art, d } = e.data; reihe = reihe.then(() => A[art](d || {}, nr)).then((r) => postMessage({ nr, r }), (f) => postMessage({ nr, f: String(f && f.message || f).slice(0, 300) })); };
postMessage({ bereit: 1 });
