#!/usr/bin/env python3
"""
REIMWERK Cloud-Herzschlag (0 € · GitHub Actions)
Trainiert das Rapper-Kind auch dann weiter, wenn das iPhone ausgeschaltet ist.
- Liest gelernte Regeln aus `stil_playbook.json` (falls vorhanden)
- Generiert pro Lauf N Drills über kostenlose 0-€-APIs (Groq / Gemini / OpenRouter)
- 2. Durchlauf „Kritiker-Lektorat“: schärft Zweckreime und schwache Pointen nach, die Engine entscheidet danach
- Prüft jede Zeile mit derselben deutschen Vokalketten- & Regel-Engine (3.1: Anglizismen, Slang, unbetontes e)
- Speichert nur Gold-Treffer (Score >= MIN_SCORE) in `gold_bars.jsonl`
- Legt Top-Duelle in `offene_duelle.json` ab (für das 2-Minuten-A/B-Erziehen in REIMWERK_v3.0.html)
- Harter Abbruch bei HTTP 429 (kein Endlos-Retry)
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

MIN_SCORE = int(os.environ.get("REIMWERK_MIN_SCORE", "72"))
DRILLS_PER_RUN = int(os.environ.get("REIMWERK_DRILLS_PER_RUN", "6"))
DRY_RUN = os.environ.get("REIMWERK_DRY_RUN", "0") == "1"
OUT_DIR = os.environ.get("REIMWERK_OUT_DIR", "reimwerk_daten")

DRILLS = [
    "8 Bars Battle (92 BPM): Schach-Wortfeld (Scheme), mehrsilbige Reime, Pointe auf Zeile 4 und 8",
    "8 Bars Storytelling (88 BPM): Nachtschicht im Regen, konkrete Orte und Uhrzeiten statt Floskeln",
    "4 Bars Spit-Technik (90 BPM): 2 echte Teekesselchen-Reime (gleiches Wort, andere Bedeutung)",
    "8 Bars Mosaikreime (94 BPM): Langes Wort reimt auf zwei kurze über Wortgrenzen",
    "8 Bars Boom Bap (86 BPM): Asphalt, Neonlicht, leerer Bahnhof, ruhige 10-Silben-Zeilen",
    "8 Bars Doubletime-Switch (90 BPM): Zeilen 1-4 ruhig (~10 Silben), Zeilen 5-8 dicht (~18 Silben)",
    "8 Bars Callback-Aufbau (88 BPM): Zeile 8 greift das Bild aus Zeile 1 neu auf",
    "8 Bars Boxkampf-Scheme (94 BPM): Deckung, Gong, Ringrichter, K.O. auf Rap bezogen",
    "8 Bars Architektur-Scheme (90 BPM): Fundament, Gerüst, Fassade, Einsturz",
    "8 Bars Gerichts-Scheme (90 BPM): Zeuge, Urteil, Beweislast, Berufung im Battle",
    "8 Bars Seefahrt-Scheme (88 BPM): Kompass, Tiefgang, Anker, Schiffbruch",
    "8 Bars JBB-Punchline-Fokus (92 BPM): Setup auf 1-3 und 5-7, harte Pointe auf 4 und 8",
]


# ---- Deutschrap-Aussprache (REIMWERK 3.1): dieselbe Tabelle und dieselben Regeln wie in der Seite REIMWERK ----
# '@' = unbetontes e (Liebe, laufen, Bruder). Es zählt als Silbe, aber allein nicht als Reim.
AUSSPRACHE_LEXIKON = """
AI: night light fight right tight flight high fly sky guy time crime rhyme prime life knife wife vibe vibes hype type style styles smile mile while file line lines shine fine nine sign ride side wide pride slide guide nice price dice ice twice bike like likes mike mic strike drive live five hi bye cry try why dry eye eyes fire
AI,AI: highlight skyline lifestyle
AI,@: fighter fighters writer lighter cypher cyphers
AI,O: iphone
AI,E: highway nightmare
AI,I: nike
A,AI: punchline punchlines
O,AI: online offline spotlight
E,AI: deadline
I,AI: midnight design
U,AI: tonight
I,E,AI: freestyle
I,AI,E: beside
O: flow flows show shows slow low glow blow snow know go no pro bro bros hoe hoes toe dough though ghost most boat coat goat road code phone stone stoned clone tone bone drone throne home dome chrome roll soul goal hole whole old cold bold hold told sold smoke joke broke woke coke spoke hope dope rope nope close those chose call small talk walk more score door floor store core four your law raw draw saw jaw cross loss sauce cause
O,I: homie homies
A,O: alone hardcore upload
O,O: control
O,@: over rover
I,O: because roadtrip
E,O: airport
AU,O: outlaw download
AI,O,@: highscore
I: beat beats street streets sweet feet meet heat seat cheat treat team teams dream dreams stream streams scream cream beam steam mean clean queen queens green screen seen teen jeans weed speed need feed lead read seed deal deals real feel steal steel wheel heal meal peace piece beef chief thief leaf week weak freak freaks speak leak peak sneak geek cheap deep sleep keep creep jeep sheep beach teach reach speech peach each east beast least feast please cheese breeze freeze tweet sheesh gym bridge
I,I: release easy city pretty busy lyrics image whiskey
E,I: crazy lazy baby babys lady ladies fancy happy daddy handy jacky training trainiert playlist
A,I: money honey funny sunny bunny buddy lucky ugly fucking
U,I: movie movies groupie cookie rookie hoodie hoodies juicy
I,@: sneaker sneakers dealer dealen feature features
I,E: mixtape display email business
E,I,I: family
U: crew crews true blue new few you do who two too shoe shoes boo mood food good hood wood cool school pool tool fool rule rules move moves groove prove smooth booth truth youth juice loose goose boom room zoom doom soon moon spoon tune tunes loop loops hoop group soup troop blues news cruise lose dude hook hooks sure pure tour flous
U,@: loser user booster route
U,U: tourbus
U,O: rooftop
O,U,@: producer
AU: sound sounds round ground found pound bound down town crown brown clown now how wow cow loud proud crowd cloud clouds out shout doubt house mouse mouth south couch
AU,@: power tower flower shower
A,AU: around about uptown
AU,AU: downtown
E,AU: background penthouse
A,@,AU: underground
A: cut but nut shut gun guns fun run sun son one done none punk funk junk skunk club clubs pub tough rough stuff bluff love dove glove trust must dust just bust rush crush brush flush blood flood mud bud come some up cup pump jump dump bump punch blunt thug fuck
I,A: enough
A,A: above
A,@: hustle hustler struggle trouble double bubble uncle number under thunder hunter runner summer drummer rubber brother mother other cover lover
A,A,@: another
A,E: comeback update upgrade
A,@,A: uppercut
A,@,A,@: motherfucker
E: rap raps rappt track tracks back black snack hack crack cash flash trash crash smash clash splash stash fan fans gang gangs mad sad dad bag swag flag drag jam slam scam spam damn scan dance catch match scratch patch batch snatch champ snap chat wack whack thanks game fame lane chain rain pain brain train babe face place race space stage safe hate fake cake lake snake shake wave rave slave date late gate mate tape lame haze mail jay hey ey yeah air fair hair chair care share rare scare square stare where there bear wear swear
E,@: rapper rappers rappen battle battlen gangster player players hater haters maker faker gamer trainer label session action fashion passion random
E,A: gangsta
E,E: gerappt
A,E: attack
E,@,E: battlerap
U,E: unfair
E,O: dancefloor
E,O,@: gameover
O,E: okay ok
OE: girl girls world word words work bird nerd nerds burn turn learn earn first worst thirst shirt skirt dirt hurt flirt
OE,I: dirty
OE,E: birthday
OE,@: burner burger surfer server murder circle purple
OI: boy boys toy toys joy choice voice noise joint coin
E,OI: enjoy
I,OI: destroy
A,I,I,@: familie
I,I,@: linie
E,I,@: serie prämie
U,I,@: studie
A,I,@: aktie
O,I,@: folie
O,OE,I,@: komödie
A,OE,I,@: tragödie
O,E: hotel motel modern extern konzern
A,E: kamel athen
U,E: juwel
A,A,E: parallel
O,E: problem extrem bequem poem
UE,E: system
I,E: intern immens
E,E: pervers
I,E: divers
E,O,E: phänomen
"""


def _lade_lexikon(text: str) -> dict:
    lex = {}
    for z in text.splitlines():
        z = z.strip()
        if not z or ":" not in z:
            continue
        kette, woerter = z.split(":", 1)
        tk = [t for t in kette.strip().split(",") if t]
        for w in woerter.split():
            lex[w] = tk
    return lex


_LEX = _lade_lexikon(AUSSPRACHE_LEXIKON)
_DI = {"ei": "AI", "ai": "AI", "ay": "AI", "ey": "AI", "eu": "OI", "äu": "OI", "au": "AU", "ie": "I", "aa": "A", "ah": "A",
       "ee": "E", "eh": "E", "äh": "E", "oo": "O", "oh": "O", "uh": "U", "öh": "OE", "üh": "UE", "ih": "I"}
_EIN = {"a": "A", "e": "E", "ä": "E", "i": "I", "o": "O", "u": "U", "ö": "OE", "ü": "UE"}
_VOK = "aeiouäöüy"
_SCHWA_REST = {"", "n", "m", "l", "r", "s", "rn", "ln", "ns", "rs", "ls", "nd"}


def wort_vokale(w: str) -> list[str]:
    if w in _LEX:
        return list(_LEX[w])
    tk: list[str] = []
    i, n, letzt_e = 0, len(w), -1
    while i < n:
        c, c2, c3 = w[i], w[i:i + 2], w[i:i + 3]
        if c3 == "eau":
            tk.append("O"); i += 3; continue
        if c2 == "qu":
            i += 2; continue
        if c2 in _DI:
            tk.append(_DI[c2]); i += 2; continue
        if c == "y":
            vor = w[i - 1] if i > 0 else ""
            nach = w[i + 1] if i + 1 < n else ""
            if i == 0 and nach and nach in _VOK:
                i += 1; continue
            tk.append("UE" if (nach and nach not in _VOK and (vor == "" or vor not in _VOK)) else "I")
            i += 1; continue
        if c in _EIN:
            if c == "e":
                letzt_e = len(tk)
            tk.append(_EIN[c])
        i += 1
    if len(tk) >= 2 and letzt_e == len(tk) - 1:
        pos = w.rfind("e")
        rest = w[pos + 1:]
        if rest in _SCHWA_REST and not (rest == "s" and pos > 0 and w[pos - 1] == "s") and not (pos > 0 and w[pos - 1] in "eiaouäöü"):
            tk[-1] = "@"
    return tk


def extract_vowels_de(text: str) -> list[str]:
    s = text.lower().replace("ß", "ss").replace("é", "ee").replace("è", "e")
    s = re.sub(r"[^a-zäöü']", " ", s)
    s = re.sub(r"([a-zäöü])'([a-zäöü])", r"\1\2", s).replace("'", " ")
    out: list[str] = []
    for w in s.split():
        out.extend(wort_vokale(w))
    return out


def last_word(line: str) -> str:
    words = re.sub(r"[.,!?;:\"„“()\[\]—–-]+", " ", line.strip()).split()
    return words[-1].lower() if words else ""


def rhyme_info(v1: list[str], v2: list[str]) -> tuple[int, bool]:
    """Reimtiefe von hinten. E und @ gelten als gleich, zählen dann aber wie ein unbetontes e.
    Rückgabe: (Tiefe, nur_schwa). Passen nur unbetonte e, ist die Tiefe 0 und nur_schwa True."""
    n, voll, i, j = 0, 0, len(v1) - 1, len(v2) - 1
    while i >= 0 and j >= 0:
        a, b = v1[i], v2[j]
        if a == b:
            if a != "@":
                voll += 1
        elif {a, b} == {"E", "@"}:
            pass
        else:
            break
        n += 1; i -= 1; j -= 1
    return (n, False) if voll else (0, n > 0)


def rhyme_depth(v1: list[str], v2: list[str]) -> int:
    return rhyme_info(v1, v2)[0]


def _runde(x: float) -> int:
    """Rundet wie JavaScript (ab ,5 aufwärts), damit Seite und Trainer denselben Score zeigen."""
    return int((x + 0.5) // 1)


def analyze_rap(raw_text: str) -> dict:
    lines = [l.strip() for l in raw_text.splitlines() if l.strip() and not re.match(r"^\[.*\]$", l.strip())]
    if not lines:
        return {"score": 0, "avg_depth": 0.0, "multi_pct": 0, "lines": 0}

    info = []
    for l in lines:
        v = extract_vowels_de(l)
        binnen = 0
        seen = {}
        for idx in range(len(v) - 1):
            pair = f"{v[idx]}-{v[idx+1]}"
            if pair in seen and idx - seen[pair] >= 2:
                binnen += 1
            else:
                seen[pair] = idx
        info.append({"text": l, "v": v, "syl": max(1, len(v)), "lw": last_word(l), "depth": 0, "id": False, "weak": False, "binnen": binnen})

    for i in range(len(info)):
        for j in range(i + 1, min(len(info), i + 4)):
            d, nur_schwa = rhyme_info(info[i]["v"], info[j]["v"])
            weak = nur_schwa or (d == 1 and bool(re.search(r"(en|er|el|es|et|ung)$", info[i]["lw"])) and bool(re.search(r"(en|er|el|es|et|ung)$", info[j]["lw"])))
            if d >= 1 and not weak:
                if info[i]["lw"] and info[i]["lw"] == info[j]["lw"]:
                    info[i]["id"] = info[j]["id"] = True
                info[i]["depth"] = max(info[i]["depth"], d)
                info[j]["depth"] = max(info[j]["depth"], d)
            elif weak:
                info[i]["weak"] = info[j]["weak"] = True

    avg_depth = round(sum(x["depth"] for x in info) / len(info), 2)
    multi_pct = _runde(100 * sum(1 for x in info if x["depth"] >= 2 and not x["id"]) / len(info))
    binnen_sum = sum(x["binnen"] for x in info)
    jumps = sum(1 for k in range(0, len(info) - 1, 2) if abs(info[k]["syl"] - info[k + 1]["syl"]) >= 4)
    weak_cnt = sum(1 for x in info if x["weak"] and x["depth"] == 0)   # schwach zählt nur, wenn die Zeile sonst keinen echten Reim hat
    floskel_cnt = sum(1 for x in info if tabu_treffer(x["text"]))

    score = _runde(34 + min(36, avg_depth * 14) + min(14, binnen_sum * 3.5) + (10 if len(info) % 4 == 0 else 0) + (6 if multi_pct >= 50 else 0) - jumps * 4 - weak_cnt * 7 - floskel_cnt * 5)   # runden wie die Seite (ab ,5 aufwärts)
    score = max(10, min(100, score))
    return {"score": score, "avg_depth": avg_depth, "multi_pct": multi_pct, "lines": len(info), "tabus": floskel_cnt}


STANDARD_TABUS = [
    r"\b(ich bin der beste|niemand hält mich auf|ihr wisst bescheid|es ist mal wieder zeit|real talk)\b",
]
STANDARD_KRITIK = [
    "Zweckreim: Steht ein Wort nur da, weil es reimt? Ist der Satz dafür verbogen? Dann die ganze Zeile neu bauen.",
    "Wie-Vergleich: Stimmt das Bild wirklich? Ein schiefer Vergleich fliegt raus oder wird zur konkreten Szene.",
    "Floskel: Behauptung ohne Bild (der Beste, der Krasseste, keiner hält mich auf) durch etwas ersetzen, das man sehen kann.",
    "Pointe: Die letzte Zeile jedes Vierers muss etwas drehen, überraschen oder trocken abschließen.",
]
_PLAYBOOK = None


def load_playbook() -> dict:
    """Liest reimwerk_daten/stil_playbook.json. Fehlt die Datei oder ein Feld, gelten die eingebauten Regeln."""
    global _PLAYBOOK
    if _PLAYBOOK is not None:
        return _PLAYBOOK
    pb = {
        "regeln": [
            "Reime nach gesprochenen Vokalketten (Mehrsilber & Mosaikreime), keine schwachen Endsilbenreime.",
            "Konkrete Bilder und Szenen statt abstrakter Floskeln.",
            "Sauberes 4er-Takt-Raster ohne abrupte Silbensprünge.",
        ],
        "tabu_muster": list(STANDARD_TABUS),
        "kritiker": list(STANDARD_KRITIK),
        "charakter": "",
    }
    pb_path = os.path.join(OUT_DIR, "stil_playbook.json")
    if os.path.exists(pb_path):
        try:
            with open(pb_path, "r", encoding="utf-8") as f:
                roh = json.load(f)
            if isinstance(roh.get("regeln"), list) and roh["regeln"]:
                pb["regeln"] = [str(r) for r in roh["regeln"]][-8:]
            muster = [t.get("muster") for t in roh.get("tabus", []) if isinstance(t, dict) and t.get("muster")]
            if muster:
                pb["tabu_muster"] = muster
            if isinstance(roh.get("kritiker"), list) and roh["kritiker"]:
                pb["kritiker"] = [str(k) for k in roh["kritiker"]]
            if isinstance(roh.get("charakter"), str):
                pb["charakter"] = roh["charakter"]
        except Exception:
            pass
    fertig = []
    for m in pb["tabu_muster"]:
        try:
            fertig.append(re.compile(m, re.I))
        except re.error:
            continue
    pb["tabu_re"] = fertig
    _PLAYBOOK = pb
    return pb


def tabu_treffer(zeile: str) -> int:
    """Wie viele Tabu-Muster aus dem Playbook trifft diese Zeile? (Floskeln, KI-Klischees)"""
    return sum(1 for r in load_playbook()["tabu_re"] if r.search(zeile))


def load_system_prompt() -> str:
    pb = load_playbook()
    rules_txt = "\n".join(f"{i+1}. {r}" for i, r in enumerate(pb["regeln"]))
    char = f" Dein Charakter: {pb['charakter']}" if pb["charakter"] else ""
    return f"Du bist REIMWERK, ein deutschsprachiger Meister-Rapper.{char} Regeln:\n{rules_txt}\nAntworte NUR mit den Rap-Zeilen ohne Einleitung."


def kritiker_system_prompt() -> str:
    pb = load_playbook()
    punkte = "\n".join(f"- {k}" for k in pb["kritiker"])
    return (
        "Du bist der gnadenlose Lektor von REIMWERK. Du bekommst eine Vorgabe und einen Rap-Entwurf. "
        "Geh jede Zeile durch und prüfe:\n" + punkte + "\n"
        "Schreib nur die schwachen Zeilen um. Gute Zeilen bleiben Wort für Wort stehen. "
        "Behalte Zeilenzahl, Thema und die Reimklänge am Zeilenende (Vokalketten). Keine neuen Floskeln. "
        "Antworte NUR mit den fertigen Rap-Zeilen, ohne Kommentar und ohne Nummern."
    )


def saeubere_antwort(txt: str) -> str:
    zeilen = []
    for l in txt.splitlines():
        l = re.sub(r"^\s*(?:\d+[.)]|[-*•])\s*", "", l.strip()).strip()
        if l and not re.match(r"^(hier|überarbeitet|lektorat|entwurf|anmerkung|hinweis)\b.*:$", l, re.I):
            zeilen.append(l)
    return "\n".join(zeilen)


_KRITIKER_AUS = False


def kritiker_lektorat(drill: str, entwurf: str) -> tuple[str, bool]:
    """2. Durchlauf: Ein Kritiker schärft Zweckreime und schwache Pointen nach.
    Danach entscheidet die Engine: Die neue Fassung zählt nur, wenn sie gleich viele Zeilen hat,
    nicht mehr Tabus trifft und ihr Score nicht unter dem Entwurf liegt. Sonst bleibt der Entwurf.
    Rückgabe: (Text, wurde_ersetzt)."""
    global _KRITIKER_AUS
    if _KRITIKER_AUS or not entwurf.strip():
        return entwurf, False
    auftrag = f"VORGABE: {drill}\n\nENTWURF:\n{entwurf}"
    try:
        _prov, neu = call_free_swarm(auftrag, 0.4, kritiker_system_prompt())
    except RuntimeError as e:
        print(f"[LEKTORAT AUS] {e}", file=sys.stderr)
        _KRITIKER_AUS = True          # kein Nachhaken bei Limit: Rest des Laufs ohne Lektorat
        return entwurf, False
    neu = saeubere_antwort(neu)
    alt_an, neu_an = analyze_rap(entwurf), analyze_rap(neu)
    if neu and neu != entwurf.strip() and neu_an["lines"] == alt_an["lines"] and neu_an["tabus"] <= alt_an["tabus"] and neu_an["score"] >= alt_an["score"]:
        return neu, True
    return entwurf, False


def http_json(url: str, payload: dict, headers: dict) -> dict:
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 429:
            raise RuntimeError(f"429_RATE_LIMIT:{url}") from e
        raise RuntimeError(f"HTTP_{e.code}:{url}") from e


def call_free_swarm(prompt: str, temp: float, sys_prompt: str) -> tuple[str, str]:
    if DRY_RUN:
        sample = (
            "Ich komm aus der Nachtschicht,\n"
            "der Regen, er macht nichts,\n"
            "dein ganzer Plan ist nur ein Kartenhaus,\n"
            "wir bleiben ruhig und warten drauf."
        )
        return ("dry_run", sample)

    providers = []
    if os.environ.get("GROQ_API_KEY"):
        providers.append(("groq", os.environ["GROQ_API_KEY"]))
    if os.environ.get("GEMINI_API_KEY"):
        providers.append(("gemini", os.environ["GEMINI_API_KEY"]))
    if os.environ.get("OPENROUTER_API_KEY"):
        providers.append(("openrouter", os.environ["OPENROUTER_API_KEY"]))

    if not providers:
        raise RuntimeError("Kein 0-€-API-Key in GitHub Secrets (GROQ_API_KEY, GEMINI_API_KEY oder OPENROUTER_API_KEY) gesetzt.")

    last_err = None
    for name, key in providers:
        try:
            if name == "gemini":
                data = http_json(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",
                    {"system_instruction": {"parts": [{"text": sys_prompt}]}, "contents": [{"role": "user", "parts": [{"text": prompt}]}], "generationConfig": {"temperature": temp, "maxOutputTokens": 420}},
                    {"Content-Type": "application/json", "x-goog-api-key": key},
                )
                txt = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"]).strip()
                return (name, txt)
            url = "https://api.groq.com/openai/v1/chat/completions" if name == "groq" else "https://openrouter.ai/api/v1/chat/completions"
            model = "llama-3.1-8b-instant" if name == "groq" else "google/gemma-4-31b-it:free"
            data = http_json(
                url,
                {"model": model, "messages": [{"role": "system", "content": sys_prompt}, {"role": "user", "content": prompt}], "temperature": temp, "max_tokens": 420},
                {"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
            )
            return (name, data["choices"][0]["message"]["content"].strip())
        except Exception as e:
            last_err = e
            continue
    raise RuntimeError(f"Alle Provider fehlgeschlagen: {last_err}")


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    state_path = os.path.join(OUT_DIR, "herzschlag_stand.json")
    gold_path = os.path.join(OUT_DIR, "gold_bars.jsonl")
    duelle_path = os.path.join(OUT_DIR, "offene_duelle.json")

    state = {"cursor": 0, "total_gold": 0, "runs": 0}
    if os.path.exists(state_path):
        with open(state_path, "r", encoding="utf-8") as f:
            state.update(json.load(f))

    duelle = []
    if os.path.exists(duelle_path):
        with open(duelle_path, "r", encoding="utf-8") as f:
            duelle = json.load(f)

    sys_prompt = load_system_prompt()
    gold_added = 0

    for step in range(DRILLS_PER_RUN):
        drill = DRILLS[(state["cursor"] + step) % len(DRILLS)]
        try:
            prov_a, txt_a = call_free_swarm(drill, 0.65, sys_prompt)
            prov_b, txt_b = call_free_swarm(drill, 1.0, sys_prompt)
        except RuntimeError as e:
            print(f"[ABBRUCH] {e}", file=sys.stderr)
            break

        if not DRY_RUN:
            time.sleep(2)
        txt_a, lekt_a = kritiker_lektorat(drill, saeubere_antwort(txt_a))
        txt_b, lekt_b = kritiker_lektorat(drill, saeubere_antwort(txt_b))
        an_a, an_b = analyze_rap(txt_a), analyze_rap(txt_b)
        best_txt, best_an, best_prov, best_lekt = (txt_a, an_a, prov_a, lekt_a) if an_a["score"] >= an_b["score"] else (txt_b, an_b, prov_b, lekt_b)
        print(f"Drill: {drill[:48]}... | A={an_a['score']} ({prov_a}) vs B={an_b['score']} ({prov_b}) | Lektorat: A={'ja' if lekt_a else 'nein'} B={'ja' if lekt_b else 'nein'}")

        if best_an["score"] >= MIN_SCORE:
            row = {
                "messages": [{"role": "system", "content": sys_prompt}, {"role": "user", "content": drill}, {"role": "assistant", "content": best_txt}],
                "meta": {"score": best_an["score"], "avg_depth": best_an["avg_depth"], "provider": best_prov, "lektorat": best_lekt, "ts": datetime.now(timezone.utc).isoformat()},
            }
            with open(gold_path, "a", encoding="utf-8") as gf:
                gf.write(json.dumps(row, ensure_ascii=False) + "\n")
            gold_added += 1
            state["total_gold"] += 1

        if max(an_a["score"], an_b["score"]) >= MIN_SCORE - 6:
            duelle.append({"id": f"c_{int(time.time())}_{step}", "prompt": drill, "a": txt_a, "b": txt_b, "scoreA": an_a["score"], "scoreB": an_b["score"], "lektoratA": lekt_a, "lektoratB": lekt_b})

        if not DRY_RUN:
            time.sleep(3)

    state["cursor"] = (state["cursor"] + DRILLS_PER_RUN) % len(DRILLS)
    state["runs"] += 1
    state["last_run"] = datetime.now(timezone.utc).isoformat()

    with open(state_path, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
    with open(duelle_path, "w", encoding="utf-8") as f:
        json.dump(duelle[-60:], f, ensure_ascii=False, indent=2)

    print(f"FERTIG: +{gold_added} Gold-Bars | Gesamt-Gold: {state['total_gold']} | Offene Duelle: {len(duelle[-60:])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
