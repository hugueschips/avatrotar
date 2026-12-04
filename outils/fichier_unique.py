#!/usr/bin/env python3
"""Fabrique une version « un seul fichier » du jeu à partir du dépôt.

Le fichier produit contient tout : styles, dessins, moteur 3D (Three.js) et jeu.
On peut l'ouvrir d'un double-clic, l'envoyer par mail ou le publier comme page web.

    python3 outils/fichier_unique.py                 # -> Les-Gribouilleurs.html (moteur 3D inclus, marche hors ligne)
    python3 outils/fichier_unique.py --cdn           # moteur 3D chargé depuis internet (fichier plus léger)
    python3 outils/fichier_unique.py -o jeu.html     # autre nom de sortie
"""
import argparse, pathlib, re, sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"


def lire(chemin):
    return (RACINE / chemin).read_text(encoding="utf-8")


def script_sur(code):
    # un "</script" dans le code fermerait la balise trop tôt
    return code.replace("</script", "<\\/script")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-o", "--sortie", default=str(RACINE / "Les-Gribouilleurs.html"))
    ap.add_argument("--cdn", action="store_true", help="charger Three.js depuis internet au lieu de l'inclure")
    a = ap.parse_args()

    html = lire("index.html")
    css = lire("css/style.css")
    dessins = lire("js/dessins.js")
    jeu = lire("js/jeu.js")

    # 1. la feuille de style
    html, n = re.subn(r'<link rel="stylesheet" href="css/style.css">', lambda m: "<style>\n" + css + "\n</style>", html)
    if n != 1:
        sys.exit("index.html : lien vers css/style.css introuvable")

    # 2. les scripts (moteur 3D + secours internet + dessins + jeu)
    debut = html.find('<script src="lib/three.min.js"></script>')
    fin_marqueur = '<script src="js/jeu.js"></script>'
    fin = html.find(fin_marqueur)
    if debut < 0 or fin < 0:
        sys.exit("index.html : balises <script> attendues introuvables")
    fin += len(fin_marqueur)
    if a.cdn:
        moteur = f'<script src="{CDN}"></script>'
    else:
        moteur = "<script>\n" + script_sur(lire("lib/three.min.js")) + "\n</script>"
    blocs = [moteur, "<script>\n" + script_sur(dessins) + "\n</script>", "<script>\n" + script_sur(jeu) + "\n</script>"]
    html = html[:debut] + "\n".join(blocs) + html[fin:]

    sortie = pathlib.Path(a.sortie)
    sortie.write_text(html, encoding="utf-8")
    print(f"{sortie}  ({sortie.stat().st_size / 1e6:.1f} Mo)")


if __name__ == "__main__":
    main()
