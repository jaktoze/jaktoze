"""Složí výsledky porovnání do testy/testy.json pro stránku Test modelů."""
import json, pathlib
K = pathlib.Path(__file__).resolve().parent.parent; T = json.load(open(K / "vyroba/test.json")); N = json.load(open(K / "vyroba/nastaveni.json"))["sady"]; ven, ceka = [], []
for s in T["poradi"]:
    f = K / f"testy/{s}/vysledek.json"
    ven.append(json.load(open(f))) if f.exists() else ceka.append(N[s]["nazev"])
(K / "testy").mkdir(exist_ok=True); json.dump({"tema": T["tema"]["tema"].split(".")[0] + ".", "testy": ven, "ceka": ceka}, open(K / "testy/testy.json", "w"), ensure_ascii=False, indent=1)
