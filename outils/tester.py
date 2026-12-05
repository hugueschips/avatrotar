#!/usr/bin/env python3
"""Vérifie que le jeu démarre dans chaque monde, sans erreur, et prend une capture d'écran.

    python3 outils/tester.py                  # captures dans outils/captures/
    python3 outils/tester.py --page Les-Gribouilleurs.html   # tester la version « un seul fichier »

Sert à vérifier vite qu'une modification n'a rien cassé. Sur un ordinateur sans carte
graphique (ou dans un serveur), le jeu tourne lentement : c'est normal.
"""
import argparse, asyncio, pathlib, sys
from playwright.async_api import async_playwright
from navigateur import ouvrir, RACINE

MONDES = ["jungle", "desert", "snow", "ville", "mer"]


async def main(page):
    dossier = RACINE / "outils" / "captures"
    dossier.mkdir(exist_ok=True)
    ok = True
    async with async_playwright() as p:
        for monde in MONDES:
            nav, pg, err = await ouvrir(p, page=page)
            await pg.click(f"[data-world={monde}]")
            await pg.click("[data-diff=invincible]")
            await pg.click("#bPlay")
            await pg.wait_for_timeout(2500)
            # quelques tirs pour réveiller armes, sons et particules
            await pg.keyboard.down("KeyF"); await pg.wait_for_timeout(800); await pg.keyboard.up("KeyF")
            await pg.keyboard.down("KeyW"); await pg.wait_for_timeout(800); await pg.keyboard.up("KeyW")
            etat = await pg.evaluate("window.__grib()")
            vehicules = await pg.evaluate("window.__veh ? window.__veh().length : '?'")
            img = dossier / f"{monde}.png"
            await pg.screenshot(path=str(img))
            statut = "OK" if not err and etat["state"] == "play" else "PROBLÈME"
            ok = ok and statut == "OK"
            print(f"{monde:7}  {statut}  état={etat['state']}  vague={etat['wave']}  véhicules={vehicules}  capture={img.name}")
            for e in err:
                print("   erreur :", e)
            await nav.close()
    return ok


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--page", default="index.html")
    sys.exit(0 if asyncio.run(main(ap.parse_args().page)) else 1)
