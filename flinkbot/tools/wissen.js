/* Baut wissen.json, den öffentlichen GitHub-Knoten des Geflechts, aus Übergabe und Lehren. Nur, was ohnehin öffentlich im Repo steht. Start: node flinkbot/tools/wissen.js */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), G = require("../geflecht.js"), L = require("../lehren.js"), Z = Date.UTC(2026, 11, 22);
const u = fs.readFileSync(path.join(D, "uebergabe.js"), "utf8"), z = (u.match(/^ {2}"([^"]{20,})"/gm) || []).map(x => x.trim().slice(1, -1));
const l = z.map(t => G.neu("FLINK-BOT Projekt: " + t, "Übergabe", Z)).concat(L.ALLE.map(x => G.neu("Lehre: " + x.r, "Lehren", Z))).filter(Boolean);
fs.writeFileSync(path.join(D, "wissen.json"), JSON.stringify(G.mische([l]).leben)); console.log(l.length + " Sätze");
