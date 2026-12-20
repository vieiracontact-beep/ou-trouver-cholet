"""Construit data/commerces.js à partir de l'export OpenStreetMap (et des adresses retrouvées).

Usage : python3 outils/construire_donnees.py chemin/cholet-commerces-osm.json [chemin/cholet-adresses.json]
"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent


def tel_fr(t):
    if not t:
        return ""
    t = t.split(";")[0].strip()
    chiffres = re.sub(r"[^\d+]", "", t)
    if chiffres.startswith("+33"):
        chiffres = "0" + chiffres[3:]
    if chiffres.startswith("0033"):
        chiffres = "0" + chiffres[4:]
    if len(chiffres) == 10 and chiffres.startswith("0"):
        return " ".join(chiffres[i:i + 2] for i in range(0, 10, 2))
    return t


def site(w):
    if not w:
        return ""
    w = w.split(";")[0].strip()
    if not re.match(r"^https?://", w):
        w = "https://" + w
    return w


def main():
    brut = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    adresses = {}
    if len(sys.argv) > 2 and Path(sys.argv[2]).exists():
        adresses = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))

    sortie = []
    vus = set()
    for x in brut["items"]:
        if x["k"] in ("shop=vacant",) or not x.get("lat"):
            continue
        cle = (x["n"].strip().lower(), round(x["lat"], 4), round(x["lon"], 4))
        if cle in vus:
            continue
        vus.add(cle)
        rue, num, cp, ville = x.get("s", ""), x.get("h", ""), x.get("pc", ""), x.get("ci", "")
        if not rue and x["id"] in adresses:
            a = adresses[x["id"]]
            rue, num = a.get("s", ""), a.get("h", "")
            cp, ville = cp or a.get("pc", ""), ville or a.get("ci", "")
        rue = rue.replace("’", "'")
        c = {
            "id": x["id"],
            "n": x["n"].strip(),
            "k": x["k"],
            "lat": round(x["lat"], 6),
            "lon": round(x["lon"], 6),
        }
        if rue:
            c["adr"] = (num + " " + rue).strip()
        c["cp"] = cp or "49300"
        c["ville"] = ville or "Cholet"
        for src, dst, f in (("oh", "oh", None), ("b", "b", None)):
            if x.get(src):
                c[dst] = x[src]
        tel = tel_fr(x.get("ph") or x.get("ph2"))
        if tel:
            c["tel"] = tel
        web = site(x.get("w") or x.get("w2") or x.get("fb"))
        if web:
            c["web"] = web
        sortie.append(c)

    sortie.sort(key=lambda c: c["n"].lower())
    js = ("/* Commerces de Cholet — © les contributeurs d'OpenStreetMap, licence ODbL (openstreetmap.org/copyright).\n"
          f"   Généré par outils/construire_donnees.py — {len(sortie)} commerces. */\n"
          "window.COMMERCES = " + json.dumps(sortie, ensure_ascii=False, separators=(",", ":")) + ";\n")
    (RACINE / "data" / "commerces.js").write_text(js, encoding="utf-8")
    sans_adr = sum(1 for c in sortie if "adr" not in c)
    print(f"{len(sortie)} commerces écrits, {sans_adr} sans adresse")


if __name__ == "__main__":
    main()
