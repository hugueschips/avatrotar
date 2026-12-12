#!/usr/bin/env python3
"""Vérifie les modes 2 et 4 joueurs avec plusieurs manettes (manettes simulées).

    python3 outils/tester_manettes.py

La 1re manette doit faire bouger le joueur 1 seulement, la 2e manette le joueur 2 seulement,
le clavier doit encore marcher pour le joueur 2, et Start sur la 2e manette doit mettre en pause.
"""
import asyncio, sys
from playwright.async_api import async_playwright
from navigateur import ouvrir, RACINE

FAUSSES = """(()=>{const mk=i=>({index:i,id:'Manette test '+(i+1),connected:true,mapping:'standard',timestamp:0,
 axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
 window.__pads=[mk(0),mk(1),mk(2),mk(3)];navigator.getGamepads=()=>window.__pads})()"""


async def main(page):
    ok = True
    def verif(nom, cond):
        nonlocal ok
        ok = ok and cond
        print(("OK        " if cond else "PROBLÈME  ") + nom)

    async with async_playwright() as p:
        nav, pg, err = await ouvrir(p, page=page)
        await pg.evaluate(FAUSSES)
        await pg.click("[data-mode='2']")
        await pg.click("[data-diff=invincible]")
        await pg.click("#bPlay")
        await pg.wait_for_timeout(2000)
        pos = "window.__ev('players.map(P=>[+P.pos.x.toFixed(2),+P.pos.z.toFixed(2)])')"
        dist = lambda a, b: ((a[0]-b[0])**2 + (a[1]-b[1])**2) ** .5

        verif("2 joueurs en jeu", await pg.evaluate("window.__ev('players.length')") == 2)
        verif("étiquette « 2e manette » pour le joueur 2",
              "2e manette" in await pg.evaluate("document.querySelector('#hud2 .tag')?.textContent || window.__ev('huds[1].tag.textContent')"))

        # 1re manette : stick vers le haut
        a = await pg.evaluate(pos)
        await pg.evaluate("window.__pads[0].axes[1]=-1")
        await pg.wait_for_timeout(1200)
        await pg.evaluate("window.__pads[0].axes[1]=0")
        b = await pg.evaluate(pos)
        verif(f"1re manette bouge le joueur 1 ({dist(a[0], b[0]):.1f} m)", dist(a[0], b[0]) > .5)
        verif(f"1re manette ne bouge pas le joueur 2 ({dist(a[1], b[1]):.1f} m)", dist(a[1], b[1]) < .2)

        # 2e manette
        a = b
        await pg.evaluate("window.__pads[1].axes[1]=-1")
        await pg.wait_for_timeout(1200)
        await pg.evaluate("window.__pads[1].axes[1]=0")
        b = await pg.evaluate(pos)
        verif(f"2e manette bouge le joueur 2 ({dist(a[1], b[1]):.1f} m)", dist(a[1], b[1]) > .5)
        verif(f"2e manette ne bouge pas le joueur 1 ({dist(a[0], b[0]):.1f} m)", dist(a[0], b[0]) < .2)

        # clavier pour le joueur 2
        a = b
        await pg.keyboard.down("KeyW"); await pg.wait_for_timeout(1200); await pg.keyboard.up("KeyW")
        b = await pg.evaluate(pos)
        verif(f"clavier bouge le joueur 2 ({dist(a[1], b[1]):.1f} m)", dist(a[1], b[1]) > .5)
        verif(f"clavier ne bouge pas le joueur 1 ({dist(a[0], b[0]):.1f} m)", dist(a[0], b[0]) < .2)

        # Start sur la 2e manette : pause
        await pg.evaluate("window.__pads[1].buttons[9]={pressed:true,value:1}")
        await pg.wait_for_timeout(400)
        await pg.evaluate("window.__pads[1].buttons[9]={pressed:false,value:0}")
        verif("Start de la 2e manette met en pause", (await pg.evaluate("window.__grib()"))["state"] == "pause")

        # dans la pause, la 2e manette peut reprendre (bouton A sur « Reprendre »)
        await pg.wait_for_timeout(300)
        await pg.evaluate("window.__pads[1].buttons[0]={pressed:true,value:1}")
        await pg.wait_for_timeout(300)
        await pg.evaluate("window.__pads[1].buttons[0]={pressed:false,value:0}")
        await pg.wait_for_timeout(300)
        verif("A de la 2e manette reprend la partie", (await pg.evaluate("window.__grib()"))["state"] == "play")

        for e in err:
            print("   erreur :", e)
        ok = ok and not err
        await nav.close()

        # ---- mode 4 joueurs ----
        nav, pg, err = await ouvrir(p, page=page)
        await pg.evaluate(FAUSSES)
        await pg.click("[data-mode='4']")
        await pg.click("[data-diff=invincible]")
        await pg.click("#bPlay")
        await pg.wait_for_timeout(2000)
        verif("4 joueurs en jeu", await pg.evaluate("window.__ev('players.length')") == 4)
        verif("écran en 4 (4 affichages visibles)",
              await pg.evaluate("[1,2,3,4].every(i=>getComputedStyle(document.getElementById('hud'+i)).display!=='none')"))
        for k in range(4):
            a = await pg.evaluate(pos)
            await pg.evaluate(f"window.__pads[{k}].axes[1]=-1")
            await pg.wait_for_timeout(1200)
            await pg.evaluate(f"window.__pads[{k}].axes[1]=0")
            b = await pg.evaluate(pos)
            autres = max(dist(a[j], b[j]) for j in range(4) if j != k)
            verif(f"manette {k+1} bouge le joueur {k+1} ({dist(a[k], b[k]):.1f} m), pas les autres ({autres:.1f} m)",
                  dist(a[k], b[k]) > .5 and autres < .2)
        await pg.screenshot(path=str(RACINE / "outils" / "captures" / "4-joueurs.png"))
        for e in err:
            print("   erreur :", e)
        ok = ok and not err
        await nav.close()
    return ok


if __name__ == "__main__":
    page = sys.argv[sys.argv.index("--page") + 1] if "--page" in sys.argv else "index.html"
    sys.exit(0 if asyncio.run(main(page)) else 1)
