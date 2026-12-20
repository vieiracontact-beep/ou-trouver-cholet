"""Construit data/commerces.js à partir de l'export OpenStreetMap (et des adresses retrouvées).

Usage : python3 outils/construire_donnees.py osm.json [adresses.json] [sirene.json]

- osm.json      : export OpenStreetMap (commerces de Cholet)
- adresses.json : adresses retrouvées pour les commerces OSM sans adresse
- sirene.json   : établissements actifs du répertoire SIRENE (INSEE, Licence Ouverte),
                  ajoutés quand ils ne sont pas déjà dans OpenStreetMap
"""
import json
import math
import re
import sys
import unicodedata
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


# Code d'activité (NAF) -> type de commerce
NAF = {
    "47.11B": "shop=convenience", "47.11C": "shop=convenience", "47.11D": "shop=supermarket", "47.11E": "shop=general",
    "47.11F": "shop=supermarket", "47.19A": "shop=general", "47.19B": "shop=variety_store", "47.21Z": "shop=greengrocer",
    "47.22Z": "shop=butcher", "47.23Z": "shop=seafood", "47.24Z": "shop=bakery", "10.71C": "shop=bakery", "10.71D": "shop=pastry",
    "10.13B": "shop=butcher", "47.25Z": "shop=alcohol", "47.26Z": "shop=tobacco", "47.29Z": "shop=deli", "47.30Z": "amenity=fuel",
    "47.41Z": "shop=computer", "47.42Z": "shop=mobile_phone", "47.43Z": "shop=electronics", "47.51Z": "shop=fabric",
    "47.52A": "shop=hardware", "47.52B": "shop=doityourself", "47.53Z": "shop=flooring", "47.54Z": "shop=appliance",
    "47.59A": "shop=furniture", "47.59B": "shop=interior_decoration", "47.61Z": "shop=books", "47.62Z": "shop=newsagent",
    "47.63Z": "shop=music", "47.64Z": "shop=sports", "47.65Z": "shop=toys", "47.71Z": "shop=clothes", "47.72A": "shop=shoes",
    "47.72B": "shop=leather", "47.73Z": "amenity=pharmacy", "47.74Z": "shop=medical_supply", "47.75Z": "shop=cosmetics",
    "47.76Z": "shop=florist", "47.77Z": "shop=jewelry", "47.78A": "shop=optician", "47.78C": "shop=gift", "47.79Z": "shop=second_hand",
    "45.11Z": "shop=car", "45.20A": "shop=car_repair", "45.20B": "shop=car_repair", "45.32Z": "shop=car_parts", "45.40Z": "shop=motorcycle",
    "95.23Z": "craft=shoemaker", "95.25Z": "shop=watches", "95.12Z": "craft=electronics_repair", "95.11Z": "craft=electronics_repair",
    "95.21Z": "craft=electronics_repair", "95.22Z": "shop=repair", "95.29Z": "shop=repair", "96.01B": "shop=dry_cleaning",
    "96.02A": "shop=hairdresser", "96.02B": "shop=beauty", "96.03Z": "shop=funeral_directors", "74.20Z": "craft=photographer",
    "79.11Z": "shop=travel_agency", "77.29Z": "shop=rental", "77.32Z": "shop=tool_hire",
}
PETITS = {"de", "du", "des", "la", "le", "les", "et", "a", "à", "au", "aux", "en", "sur", "d", "l"}
EXCLUS = re.compile(r"\b(SCI|HOLDING|SOCIETE CIVILE|SARL FAMILIALE|GIE|ASSOCIATION)\b")


def sans_accents(t):
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")


def compact(nom):
    return re.sub(r"[^a-z0-9]", "", sans_accents(nom.lower()))


def jetons(nom):
    t = re.sub(r"[^a-z0-9 ]", " ", sans_accents(nom.lower()))
    vides = {"sarl", "sas", "sasu", "eurl", "sa", "snc", "et", "de", "du", "la", "le", "les", "des", "cholet", "magasin", "l", "d"}
    return {m for m in t.split() if m not in vides and len(m) > 1}


def joli(nom):
    nom = re.sub(r"\s*\(.*?\)\s*", " ", nom).strip()
    nom = re.sub(r"^(SARL|SAS|SASU|EURL|SA|SNC)\s+", "", nom, flags=re.I)
    nom = re.sub(r"\s+(SARL|SAS|SASU|EURL|SA|SNC)$", "", nom, flags=re.I)
    if nom.upper() != nom:
        return nom.strip()
    mots = []
    for i, m in enumerate(nom.lower().split()):
        if i and m in PETITS:
            mots.append(m)
        elif "'" in m:
            a, b = m.split("'", 1)
            mots.append(a + "'" + b.capitalize() if len(a) == 1 else m.capitalize())
        else:
            mots.append("-".join(x.capitalize() for x in m.split("-")))
    return " ".join(mots)


def adresse_sirene(a):
    a = re.sub(r"\s+49\d{3}\s+CHOLET.*$", "", a or "").strip()
    return joli(a) if a else ""


def distance_m(a, b):
    r = 6371000
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def type_sirene(naf, nom):
    k = NAF.get(naf)
    n = sans_accents(nom.lower())
    if naf == "47.76Z":
        if re.search(r"zoo|animal|animaux|aquarium", n):
            return "shop=pet"
        if re.search(r"jardi|gamm vert|truffaut|villaverde|pepinier|jardinerie", n):
            return "shop=garden_centre"
    for motif, cle in ((r"piscine|\bspa\b|jacuzzi", "shop=swimming_pool"), (r"audition|auditif|audio ?prothes", "shop=hearing_aids"),
                       (r"cuisine", "shop=kitchen"), (r"literie|matelas", "shop=bed"), (r"optique|opticien|lunett", "shop=optician"),
                       (r"pneu", "shop=car_repair"), (r"cheminee|poele|chauffage", "shop=fireplace")):
        if re.search(motif, n) and k not in ("shop=car", "shop=motorcycle"):
            return cle
    if re.search(r"\bphoto", n) and k in ("shop=gift", "shop=electronics", "shop=interior_decoration"):
        return "shop=photo"
    if naf == "47.75Z" and re.search(r"parfum", n):
        return "shop=perfumery"
    if naf == "47.24Z" and re.search(r"chocolat", n):
        return "shop=chocolate"
    if naf == "47.29Z" and re.search(r"fromage|cremerie", n):
        return "shop=cheese"
    if naf == "47.25Z" and re.search(r"vin|cave|caviste", n):
        return "shop=wine"
    return k


def ajouter_sirene(sortie, sirene):
    osm = [(c, jetons(c["n"]), (c["lat"], c["lon"])) for c in sortie]
    ajoutes = []
    for e in sirene:
        if not e.get("lat") or not e.get("lon") or math.isnan(e["lat"]):
            continue
        nom_brut = e.get("ens") or e.get("nomco") or ""
        if not nom_brut:
            if e.get("nj") == "1000":  # entrepreneur individuel sans enseigne : on n'affiche pas un nom de personne
                continue
            nom_brut = e.get("ul") or ""
        if not nom_brut or EXCLUS.search(nom_brut.upper()):
            continue
        nom = joli(nom_brut)
        k = type_sirene(e["naf"], nom)
        if not k:
            continue
        pos = (e["lat"], e["lon"])
        j = jetons(nom)
        doublon = False
        for c, jc, pc in osm + [(a, jetons(a["n"]), (a["lat"], a["lon"])) for a in ajoutes]:
            d = distance_m(pos, pc)
            if d > 1500:
                continue
            commun = len(j & jc) / max(1, min(len(j), len(jc))) if j and jc else 0
            meme_nom = compact(nom) == compact(c["n"]) or (j and j == jc)
            if (d < 250 and commun >= 0.5) or (d < 30 and c["k"] == k) or (meme_nom and d < 1500):
                doublon = True
                break
        if doublon:
            continue
        c = {"id": "s" + e["siret"], "n": nom, "k": k, "lat": round(e["lat"], 6), "lon": round(e["lon"], 6),
             "cp": "49300", "ville": "Cholet", "src": "sirene"}
        adr = adresse_sirene(e.get("adr"))
        if adr:
            c["adr"] = adr
        ajoutes.append(c)
    sortie.extend(ajoutes)
    return len(ajoutes)


FAUX_POSITIFS = {"n432165008", "w164519488", "w517913497"}  # homonymes trouvés par erreur au registre


def verifier_existence(sortie):
    """Ne garde que les commerces dont l'existence est confirmée par une source officielle :
    registre INSEE (établissement actif), BODACC (pas de liquidation/radiation), sante.fr ou site de l'enseigne.
    Les autres sont écartés et listés dans outils/sources/a-confirmer.csv."""
    src = RACINE / "outils" / "sources"
    lire = lambda nom: json.loads((src / nom).read_text(encoding="utf-8")) if (src / nom).exists() else None
    passe1, passe2, manuel = lire("cholet-verif.json"), lire("verif-passe2.json"), lire("verification-manuelle.json")
    bodacc = lire("bodacc.json") or {}
    if not (passe1 and passe2 and manuel):
        return sortie
    non_trouves = set(passe2["N"]) | set(passe2["F"])
    ok_site, ok_reg, ok_sante = set(manuel["ok_site_officiel"]), set(manuel["ok_registre"]), set(manuel["ok_sante_fr"])
    siren_de = {}
    for i, r in passe1.items():
        if r["t"] == "s":
            siren_de[i] = i[1:10]
        else:
            actifs = [p for p in r["proches"] if p["etat"] == "A"]
            if actifs:
                siren_de[i] = actifs[0]["siret"][:9]
    gardes, ecartes, fermes = [], [], []
    for c in sortie:
        i = c["id"]
        if i in manuel["ferme"]:
            fermes.append((c, manuel["ferme"][i]))
            continue
        siren = siren_de.get(i)
        if siren and siren in bodacc:
            fermes.append((c, "procédure collective / radiation au BODACC : " + bodacc[siren]))
            continue
        if i in ok_sante or c["k"] == "amenity=pharmacy":
            c["v"] = "sante"
        elif i in ok_site:
            c["v"] = "site"
        elif i[0] == "s" or i in siren_de or i in ok_reg or (i in passe1 and i not in non_trouves and i not in FAUX_POSITIFS):
            c["v"] = "insee"
        elif c.get("src") == "sante":
            c["v"] = "sante"
        else:
            ecartes.append(c)
            continue
        if i in manuel.get("renommer", {}):
            c["n"] = manuel["renommer"][i]
        gardes.append(c)
    for a in manuel.get("ajouter", []):
        a = dict(a); a["v"] = a.get("src", "sante"); gardes.append(a)
    lignes = ["statut;nom;type;adresse;raison"]
    lignes += [f"ferme;{c['n']};{c['k']};{c.get('adr','')};{r}" for c, r in fermes]
    lignes += [f"a confirmer;{c['n']};{c['k']};{c.get('adr','')};aucune source officielle trouvée" for c in ecartes]
    (src / "a-confirmer.csv").write_text("\n".join(lignes) + "\n", encoding="utf-8")
    print(f"Vérification : {len(gardes)} confirmés, {len(fermes)} fermés retirés, {len(ecartes)} non confirmés mis de côté")
    return gardes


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

    # Doublons dans OpenStreetMap (même nom à moins de 300 m) : on garde la fiche la plus complète
    def score(c):
        return (2 if c.get("oh") else 0) + (1 if c.get("tel") else 0) + (0.5 if c.get("web") else 0) + (0.2 if c.get("adr", "")[:1].isdigit() else 0)
    gardes = []
    for c in sorted(sortie, key=score, reverse=True):
        if any(compact(c["n"]) == compact(g["n"]) and distance_m((c["lat"], c["lon"]), (g["lat"], g["lon"])) < 300 for g in gardes):
            continue
        gardes.append(c)
    sortie[:] = gardes

    nb_sirene = 0
    if len(sys.argv) > 3 and Path(sys.argv[3]).exists():
        nb_sirene = ajouter_sirene(sortie, json.loads(Path(sys.argv[3]).read_text(encoding="utf-8"))["items"])

    # Compléments vérifiés à la main (sante.fr, sites officiels des enseignes et des commerces) :
    # ne remplissent que les champs vides.
    nb_compl = 0
    fichier_compl = RACINE / "outils" / "sources" / "complements.json"
    if fichier_compl.exists():
        compl = json.loads(fichier_compl.read_text(encoding="utf-8"))
        par_id = {c["id"]: c for c in sortie}
        for ident, champs in compl.items():
            c = par_id.get(ident)
            if not c:
                continue
            for cle in ("oh", "tel", "web"):
                if champs.get(cle) and not c.get(cle):
                    c[cle] = tel_fr(champs[cle]) if cle == "tel" else champs[cle]
                    nb_compl += 1
    print(f"{nb_compl} champs complétés depuis complements.json")

    sortie[:] = verifier_existence(sortie)

    sortie.sort(key=lambda c: c["n"].lower())
    js =("/* Commerces de Cholet — © les contributeurs d'OpenStreetMap, licence ODbL (openstreetmap.org/copyright),\n"
          "   complétés par le répertoire SIRENE de l'INSEE (Licence Ouverte Etalab).\n"
          f"   Généré par outils/construire_donnees.py — {len(sortie)} commerces. */\n"
          "window.COMMERCES = " + json.dumps(sortie, ensure_ascii=False, separators=(",", ":")) + ";\n")
    (RACINE / "data" / "commerces.js").write_text(js, encoding="utf-8")
    sans_adr = sum(1 for c in sortie if "adr" not in c)
    print(f"{len(sortie)} commerces écrits ({nb_sirene} ajoutés depuis SIRENE), {sans_adr} sans adresse")


if __name__ == "__main__":
    main()
