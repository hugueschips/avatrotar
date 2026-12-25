#!/usr/bin/env python3
"""Vérifie les modes 2, 3 et 4 joueurs avec plusieurs manettes (manettes simulées).

    python3 outils/tester_manettes.py

La 1re manette doit faire bouger le joueur 1 seulement, la 2e manette le joueur 2 seulement,
le clavier doit encore marcher pour le joueur 2, et Start sur la 2e manette doit mettre en pause.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
from navigateur import ouvrir, MIDI, RACINE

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

        # ---- mode 3 joueurs ----
        nav, pg, err = await ouvrir(p, page=page)
        await pg.evaluate(FAUSSES.replace(",mk(3)]", "]"))
        ev = lambda c: pg.evaluate("c=>window.__ev(c)", c)
        await pg.click("[data-mode='3']")
        verif("menu : 3 choix de héros", await pg.evaluate("['p2box','p3box','p4box'].map(i=>document.getElementById(i).hidden).join()") == "false,false,true")
        await pg.click("[data-diff=invincible]")
        await pg.click("#bPlay")
        await pg.wait_for_timeout(2000)
        verif("3 joueurs en jeu, 3 héros différents", await ev("players.length+'/'+new Set([heroId,hero2Id,hero3Id]).size") == "3/3")
        RECT = "[1,2,3].map(i=>{const r=document.getElementById('hud'+i).getBoundingClientRect();return[r.left/innerWidth,r.top/innerHeight,r.width/innerWidth,r.height/innerHeight].map(v=>+v.toFixed(2)).join(' ')})"
        HG, HD, BAS = "0 0 0.5 0.5", "0.5 0 0.5 0.5", "0 0.5 1 0.5"
        verif("écran en 3 : J1 et J2 en haut, J3 en bas", await pg.evaluate(RECT) == [HG, HD, BAS])
        verif("4e affichage caché", await pg.evaluate("getComputedStyle(document.getElementById('hud4')).display") == "none")

        async def pousse(k):
            a = await pg.evaluate(pos)
            await pg.evaluate(f"window.__pads[{k}].axes[1]=-1")
            await pg.wait_for_timeout(1200)
            await pg.evaluate(f"window.__pads[{k}].axes[1]=0")
            b = await pg.evaluate(pos)
            return [dist(x, y) for x, y in zip(a, b)]

        for k in range(3):
            d = await pousse(k)
            verif(f"manette {k+1} bouge le joueur {k+1} ({d[k]:.1f} m) et lui seul", d[k] > .5 and max(d[j] for j in range(3) if j != k) < .2)
        await pg.screenshot(path=str(RACINE / "outils" / "captures" / "3-joueurs.png"))

        # la 2e manette s'éteint : la 3e reste au joueur 3 ; rallumée, elle revient au joueur 2
        await pg.evaluate("window.__m2=window.__pads[1];window.__pads[1]=null")
        await pg.wait_for_timeout(300)
        d = await pousse(2)
        verif("2e manette éteinte : la 3e reste au joueur 3", d[2] > .5 and d[1] < .2)
        await pg.evaluate("window.__pads[1]=window.__m2")
        await pg.wait_for_timeout(300)
        d = await pousse(1)
        verif("2e manette rallumée : elle revient au joueur 2", d[1] > .5 and max(d[0], d[2]) < .2)

        # le grand écran tourne à chaque vague : J1, puis J2, puis J3
        for attendu in ([BAS, HD, HG], [HD, BAS, HG], [HD, HG, BAS]):
            await ev("nextWave()")
            verif("vague suivante : grand écran au joueur " + str(attendu.index(BAS) + 1), await pg.evaluate(RECT) == attendu)

        # temps : pas de « tour de ton frère » ; pause de 1 minute après 10 minutes
        await ev("playT=TEMPS.tourMinutes*60+1;0")
        await pg.wait_for_timeout(300)
        verif("pas d'écran « Au tour de ton frère »", (await pg.evaluate("window.__grib()"))["state"] == "play")
        await ev("CH.jeu=TEMPS.jeuMinutes*60-.1;0")
        await pg.wait_for_timeout(700)
        r = await ev("({s:state,t:(CH.fin-Date.now())/1000})")
        verif(f"pause obligatoire de 1 minute ({r['t']:.0f} s)", r["s"] == "rest" and 50 < r["t"] <= 60)
        for e in err:
            print("   erreur :", e)
        ok = ok and not err
        await nav.close()

        # ---- mode forcé (make run-force) : aucune limite, même à 23 h avec une pause en cours ----
        nav = await p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        pg = await nav.new_page()
        err = []
        pg.on("pageerror", lambda e: err.append(str(e)))
        await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
        await pg.add_init_script(MIDI.replace("12,0,0,0", "23,0,0,0"))
        url = (RACINE / page).as_uri()
        await pg.goto(url)
        await pg.wait_for_timeout(1200)
        verif("lancement normal à 23 h : éteint", (await pg.evaluate("window.__grib()"))["state"] == "night")
        await pg.evaluate("localStorage.setItem('grib.chrono',JSON.stringify({jeu:600,vu:Date.now(),fin:Date.now()+3e5,tour:0}))")
        garde = await pg.evaluate("localStorage.getItem('grib.chrono')")
        await pg.goto(url + "?force")
        await pg.wait_for_timeout(1200)
        await pg.click("[data-mode='1']")
        await pg.click("#bPlay")
        await pg.wait_for_timeout(500)
        await pg.evaluate("window.__ev('CH.jeu=TEMPS.jeuMinutes*60+5;playT=TEMPS.tourMinutes*60+5;0')")
        await pg.wait_for_timeout(2500)
        verif("mode forcé à 23 h : on joue, sans pause ni tour de rôle", (await pg.evaluate("window.__grib()"))["state"] == "play")
        verif("mode forcé : la pause enregistrée n'est pas touchée", await pg.evaluate("localStorage.getItem('grib.chrono')") == garde)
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
