/* TARAMAX – hoert ganz im Handy zu. Whisper base (OpenAI, Apache-2.0/MIT) in klein von Hugging Face, Transformers.js 4.3.2 (Apache-2.0).
   Die Bibliothek wird einmal geladen und an ihrem Fingerabdruck geprueft, das Modell ist auf eine feste Fassung genagelt. */
const BIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js", ABDRUCK = "8b5a3171f8876bab2b1820a7d65eb87628e3d30bb5ea85b9dd398e76eb34decb";
const MODELL = "onnx-community/whisper-base", FASSUNG = "27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c";
let ohr = null;
const bib = async () => { const sp = await caches.open("tmzwei-ohr"); let a = await sp.match(BIB); const neu = !a; if (neu) { a = await fetch(BIB); if (!a.ok) throw new Error("Bibliothek nicht erreichbar"); } const roh = await a.arrayBuffer(), h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", roh))).map((x) => x.toString(16).padStart(2, "0")).join(""); if (h !== ABDRUCK) { await sp.delete(BIB); throw new Error("Bibliothek ist verändert, wird nicht benutzt"); } if (neu) await sp.put(BIB, new Response(roh.slice(0), { headers: { "content-type": "text/javascript" } })); return import(URL.createObjectURL(new Blob([roh], { type: "text/javascript" }))); };
const lade = (nr) => ohr = ohr || (async () => { const g = {}; let z = 0; const T = await bib();
  /* Die Bibliothek holt die grossen Modell-Dateien sonst vom Zweig "main" (23.12.2026 im Netzprotokoll gesehen), trotz Angabe der Fassung.
     Darum steht die feste Fassung hier direkt in der Adresse: Es kommt immer genau dieser Stand, auch wenn sich das Modell bei Hugging Face aendert. */
  try { T.env.remotePathTemplate = "{model}/resolve/" + FASSUNG + "/"; } catch (e) {}
  return T.pipeline("automatic-speech-recognition", MODELL, { revision: FASSUNG, dtype: "q8", device: "wasm", progress_callback: (p) => { if (p.status !== "progress" || !p.total) return; g[p.file] = [p.loaded, p.total]; if (Date.now() - z < 400) return; z = Date.now(); let a = 0, b = 0; Object.values(g).forEach((x) => { a += x[0]; b += x[1]; }); postMessage({ nr, mb: Math.round(a / 1e6), von: Math.round(b / 1e6) }); } }); })().catch((e) => { ohr = null; throw e; });
let reihe = Promise.resolve();
onmessage = (e) => { const { nr, ton } = e.data; reihe = reihe.then(async () => { const o = await lade(nr); const r = await o(ton, { language: "german", task: "transcribe", chunk_length_s: 30, stride_length_s: 4 }); return r.text; }).then((r) => postMessage({ nr, r }), (f) => postMessage({ nr, f: String(f && f.message || f).slice(0, 200) })); };
