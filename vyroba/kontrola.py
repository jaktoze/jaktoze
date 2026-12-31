"""Automaticka kontrola lekce: python3 kontrola.py id"""
import json, re, sys
import os, pathlib
TEXT = "--text" in sys.argv  # jen text, obrázky ještě nejsou
D = f"{os.environ.get('JAKTOZE') or pathlib.Path(__file__).resolve().parent}/lekce/{sys.argv[1]}/"
L = json.load(open(D + "lekce.json", encoding="utf-8")); E = []
if not TEXT and not os.path.exists(D + "scena.js") and not ({"scena","kresba"} & set(L["nakres"])): E.append("chybí scéna")
def err(m): E.append(m)
def slov(s): return len(s.split())
def texty(o, cesta=""):
    if isinstance(o, dict):
        if "cs" in o or "en" in o:
            for j in ("cs", "en"):
                if not str(o.get(j, "")).strip(): err(f"{cesta}: chybí {j}")
                else: yield cesta, j, o[j]
        else:
            for k, v in o.items(): yield from texty(v, f"{cesta}.{k}")
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from texty(v, f"{cesta}[{i}]")
for k in "id barvy datum obor titul uvod stitky zahada kratce nakres text priklad pohled hloubka otazky badej dal fakta".split():
    if k not in L: err(f"chybí část {k}")
ST = ["historie"] + re.findall(r"'([^']+)':'#", re.search(r"'slavné omyly a objevy':'#\w+',(.*?)\}", open(pathlib.Path(D).resolve().parents[1] / "index.html", encoding="utf-8").read())[1])
if "hloubka" in L:
    if not 4 <= len(L["hloubka"]) <= 7: err("hloubka: 4 až 7 částí")
    if sum("nacrt" in o for o in L["hloubka"]) < 3: err("hloubka: chybí náčrtky, mají být aspoň 3 (vyroba/pomucky/nacrty.py)")
    if not any(o.get("nevi") for o in L["hloubka"]): err("hloubka: žádná část není označená nevi (co se neví)")
    if len(L.get("hcisla", [])) != 4: err("hcisla: mají být 4 čísla")
    if not 3 <= len(L.get("pojmy", [])) <= 5: err("pojmy: 3 až 5 pojmů")
    for i, o in enumerate(L["hloubka"]):
        if not re.fullmatch(r"k[0-5]|t\d|p|j", o.get("kam", "")) or o["kam"][0] == "t" and int(o["kam"][1:]) >= len(L["text"]): err(f"hloubka {i+1}: chybí kam (k0 až k5, t0…, p, j), viz vyroba/pomucky/kam.py")
        n = sum(len(p["cs"].split()) for p in o["p"])
        if not 15 <= n <= 75: err(f"hloubka {i+1}: {n} slov, má být 15 až 75")
        if not o.get("zdroj") and "výpočet" not in " ".join(p["cs"] for p in o["p"]) and not re.search(r"krychle|výpoč", " ".join(p["cs"] for p in o["p"]).lower()): err(f"hloubka {i+1}: chybí zdroj")
if "stitky" in L:
    s = [x.get("cs") for x in L["stitky"]]
    if not 1 <= len(s) <= 2 or len(set(s)) != len(s): err("stitky: jeden nebo dva různé")
    for x in s:
        if x not in ST: err(f"stitky: „{x}“ není v seznamu: {', '.join(ST)}")
        if x == L["obor"]["cs"]: err("stitky: opakuje obor")
if E: print("\n".join(E)); sys.exit(1)
VATA = {"cs": r"zajímavé je|fascinuj|pojďme|představme si|v této lekci|jak uvidíš|důležité je si uvědomit|neuvěřiteln|překvapiv|možná tě|klíčov|není to jen|háček|zkrátka|jednoduše řečeno|stojí za to",
        "en": r"\bfascinat|let's|in this lesson|as you'll see|it's important to (note|understand)|incredibl|surprising|\bcrucial|delve|it's not just|here's the (thing|catch)|simply put|in other words|worth noting"}
for c, j, t in texty(L):
    if c.startswith(".fakta"): continue
    m = re.search(VATA[j], t, re.I)
    if m: err(f"{c} {j}: vata „{m.group(0)}“")
    if re.search(r"[—–]", re.sub(r"\d\s?[–—]\s?\d", "", t)): err(f"{c} {j}: pomlčka")
z = L["zahada"]
if len(z["moznosti"]) != 6: err("záhada: má být 6 možností")
if any("proc" not in m for m in z["moznosti"][1:]): err("záhada: chybí proc")
if not z.get("odpoved"): err("záhada: chybí odpoved")
for j, mx in (("cs", 20), ("en", 25)):
    if slov(z["otazka"][j]) > mx: err(f"záhada {j}: otázka má {slov(z['otazka'][j])} slov, nejvýš {mx}")
    for m in z["moznosti"]:
        if slov(m["t"][j]) > (8 if j == "cs" else 10): err(f"záhada {j}: dlouhá možnost „{m['t'][j]}“")
    if slov(L["titul"][j]) > (6 if j == "cs" else 8): err(f"titul {j}: moc dlouhý, nejvýš 6 slov česky a 8 anglicky")
    if slov(L["uvod"][j]) > (45 if j == "cs" else 55): err(f"uvod {j}: moc dlouhý")
if len(L["kratce"]) != 3: err("kratce: mají být 3 věty")
if not 2 <= len(L["text"]) <= 4: err("text: 2 až 4 oddíly")
for i, x in enumerate(L["kratce"]):
    if slov(x["cs"]) > 18 or slov(x["en"]) > 24: err(f"kratce {i+1}: nejvýš 18 slov česky, 24 anglicky")
for j in ("cs", "en"):
    n = sum(slov(p[j]) for o in L["text"] for p in o["p"]); print(f"text {j}: {n} slov")
    m = (110, 300) if j == 'cs' else (130, 400)
    if not m[0] <= n <= m[1]: err(f"text {j}: {n} slov, má být {m[0]} až {m[1]}")
    n = sum(slov(p[j]) for p in L["priklad"]["p"]); print(f"příklad {j}: {n} slov")
    if not 35 <= n <= (110 if j == 'cs' else 140): err(f"příklad {j}: {n} slov, má být 35 až 110 česky, 35 až 140 anglicky")
    n = sum(slov(p[j]) for p in L["pohled"])
    if not (40 if j == "cs" else 45) <= n <= (75 if j == "cs" else 95): err(f"jiný pohled {j}: {n} slov, má být 40 až 75 česky, 45 až 95 anglicky")
    if slov(L.get("pohledH", {}).get(j, "")) not in range(3, 11): err(f"jiný pohled {j}: chybí otázka pohledH (3 až 10 slov)")
    for i, o in enumerate(L["otazky"]):
        d = [len(a[j]) for a in o["a"]]
        if d[0] > 1.4 * max(d[1:]): err(f"otázka {i+1} {j}: správná odpověď je nápadně nejdelší")
    d = [len(m["t"][j]) for m in z["moznosti"]]
    if d[0] > 1.4 * max(d[1:]): err(f"záhada {j}: správná odpověď je nápadně nejdelší")
if len(L["otazky"]) != 5 or any(len(o["a"]) != 3 for o in L["otazky"]): err("otázky: 5 otázek po 3 možnostech")
# věty musí být krátké, aby lekci zvládl i jedenáctiletý
for j, prum, nej in (("cs", 11, 20), ("en", 14, 26)):
    vse = []
    for cast in ([x["popis"] for x in L["nakres"]["kroky"]], L["kratce"], [p for o in L["text"] for p in o["p"]], L["priklad"]["p"], L["pohled"], [q["proc"] for q in L["otazky"]], [m["proc"] for m in z["moznosti"][1:]], z.get("napovedy", []), [z["odpoved"]]):
        for p in cast:
            for v in re.split(r"(?<=[.!?:])\s+(?=[„“\"A-ZÁ-Ž0-9])", p[j]):
                vse.append(slov(v))
                if slov(v) > nej: err(f"dlouhá věta {j} ({slov(v)} slov, nejvýš {nej}): {v[:70]}")
    if sum(vse) / len(vse) > prum: err(f"věty {j}: v průměru {sum(vse)/len(vse):.1f} slova, nejvýš {prum}")
B = L["badej"]
if not B.get("zkus"): err("bádej dál: chybí pokus")
if len(B.get("postup", [])) != 3: err("bádej dál: pokus má mít v „postup“ přesně 3 kroky")
if not TEXT and len(B.get("kresba", {}).get("kroky", [])) != 3: err("bádej dál: pokus má mít „kresba“ se 3 kroky")
for x in B.get("postup", []):
    for j in ("cs", "en"):
        if slov(x[j]) > 18: err(f"bádej dál: krok pokusu {j} přes 18 slov: {x[j][:50]}")
if len(B.get("ptej", [])) != 3 or any(not {"q", "hledej"} <= set(x) for x in B["ptej"]): err("bádej dál: 3 otázky s dotazem do vyhledávače")
if len(B.get("temata", [])) != 3 or any(not {"t", "proc", "hledej"} <= set(x) for x in B["temata"]): err("bádej dál: 3 blízká témata")
Vj = [v.get("jazyk") for v in L["dal"]["videa"]]
if not 1 <= sum(j != "cs" for j in Vj) <= 2: err("dal: mají být 1 až 2 videa pro anglickou verzi")
if Vj.count("cs") > 2: err("dal: nejvýš 2 česká videa")
if not Vj.count("cs"): print("pozor: chybí české video (jazyk cs), česká verze ukáže anglická")
if not 3 <= len(L["dal"]["cteni"]) <= 5: err("dal: 3 až 5 článků")
for d in L["dal"]["videa"] + L["dal"]["cteni"]:
    if not d["url"].startswith("https://"): err(f"dal: adresa bez https {d['url']}")
for f in L["fakta"]:
    if not (f["zdroj"].startswith("http") or f["zdroj"].startswith("vypocet")): err(f"fakt bez zdroje: {f['tvrzeni'][:50]}")
for f in L["fakta"]:
    if f["zdroj"].startswith("http") and not f.get("citace"): err(f"fakt bez citace: {f['tvrzeni'][:50]}")
    if slov(f.get("citace", "")) > 14: err(f"citace přes 14 slov: {f['citace'][:50]}")
for c in ("pozadi", "pozadi2", "akcent"):
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", L["barvy"].get(c, "")): err(f"barvy: {c}")
def jas(h): return sum(w * ((int(h[i:i+2], 16) / 255) ** 2.2) for w, i in ((.2126, 1), (.7152, 3), (.0722, 5)))
if not E:
    if jas(L["barvy"]["pozadi"]) > .03: err("barvy: pozadí je moc světlé, má být velmi tmavé")
    if not jas(L["barvy"]["pozadi"]) < jas(L["barvy"]["pozadi2"]) < .16: err("barvy: pozadi2 má být světlejší než pozadi, ale pořád tmavší střední tón")
    if jas(L["barvy"]["akcent"]) < .3: err("barvy: akcent je moc tmavý")
K = L["nakres"]["kroky"]
if not 5 <= len(K) <= 6: err("nákres: 5 nebo 6 kroků")
for i, x in enumerate(K, 1):
    for j in ("cs", "en"):
        n = slov(x["popis"][j])
        if not 20 <= n <= (60 if j == 'cs' else 80): err(f"krok {i} {j}: popis má {n} slov, má být 20 až 60 česky, 20 až 80 anglicky")
        if slov(x["lenoch"][j]) > 14: err(f"krok {i} {j}: líná věta má {slov(x['lenoch'][j])} slov, nejvýš 14")
import slova
E += slova.projdi(sys.argv[1])
print("\n".join(dict.fromkeys(E)) or "V POŘÁDKU"); sys.exit(bool(E))
