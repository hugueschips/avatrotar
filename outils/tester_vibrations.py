#!/usr/bin/env python3
"""Vérifie les vibrations de la manette avec une fausse manette (aucune vraie manette n'est nécessaire).

    python3 outils/tester_vibrations.py

La fausse manette note chaque vibration demandée : on vérifie qu'il y en a pour les tirs
(plus fortes pour les grosses armes), les coups reçus, la chute, l'atterrissage et le jetpack.
"""
import asyncio, sys
from playwright.async_api import async_playwright
from navigateur import ouvrir

# deux fausses manettes ; la 2e n'est branchée que si window.__deux est vrai
FAUSSE_MANETTE = """(()=>{window.__vib=[];window.__vibReset=0;window.__deux=false;
const btn=()=>({pressed:false,touched:false,value:0});
const mk=i=>({id:'Fausse manette '+(i+1)+' (XInput STANDARD GAMEPAD)',index:i,connected:true,mapping:'standard',timestamp:0,
 axes:[0,0,0,0],buttons:Array.from({length:17},btn),
 vibrationActuator:{effects:['dual-rumble','trigger-rumble'],type:'dual-rumble',
  playEffect(t,p){window.__vib.push({pad:i,t:performance.now(),s:p.strongMagnitude,w:p.weakMagnitude,ms:p.duration});return Promise.resolve('complete')},
  reset(){window.__vibReset++;return Promise.resolve('complete')}}});
const pads=[mk(0),mk(1)];
navigator.getGamepads=()=>[pads[0],window.__deux?pads[1]:null,null,null];})()"""


async def main():
    ok = True

    def verif(nom, cond, detail=""):
        nonlocal ok
        ok = ok and cond
        print(f"{'OK      ' if cond else 'PROBLÈME'}  {nom}  {detail}")

    async with async_playwright() as p:
        nav, pg, err = await ouvrir(p)
        await pg.add_init_script(FAUSSE_MANETTE)
        await pg.reload()
        await pg.wait_for_timeout(1500)
        ev = lambda c: pg.evaluate(f"window.__ev({c!r})")
        vide = lambda: pg.evaluate("window.__vib.length=0")
        log = lambda: pg.evaluate("window.__vib")

        await pg.click("[data-vib='1']")
        verif("essai depuis le menu (Vibrations : Oui)", len(await log()) == 1)

        await pg.click("[data-world=jungle]"); await pg.click("[data-diff=normal]"); await pg.click("#bPlay")
        await pg.wait_for_timeout(2500)
        await ev("for(const b of bots)b.dead=true;bots.length=0;spawnQ=0;players[0].inv0=0")

        # tirs : petite arme puis grosse arme
        async def tir(arme):
            await ev(f"const P=players[0];if(!P.inv.includes('{arme}'))P.inv.push('{arme}');P.cur='{arme}';P.ammo['{arme}']={{mag:9,res:9}};P.fireT=0;P.reloadT=0")
            await pg.wait_for_timeout(400); await vide()
            await pg.keyboard.down("KeyF"); await pg.wait_for_timeout(150); await pg.keyboard.up("KeyF")
            await pg.wait_for_timeout(300)
            v = await log()
            return max((max(e["s"], e["w"]) for e in v), default=0)
        petit, gros = await tir("prout"), await tir("roquettes")
        verif("tir au Pisto-prout", petit > 0, f"force {petit:.2f}")
        verif("tir au Lance-roquettes, plus fort", gros > petit, f"force {gros:.2f}")

        # coup reçu
        await pg.wait_for_timeout(300); await vide()
        await ev("players[0].inv0=0;hurtPlayer(players[0])")
        v = await log()
        verif("on se fait tirer dessus", any(e["s"] >= .8 for e in v), f"{v[-1] if v else ''}")

        # chute puis atterrissage
        await pg.wait_for_timeout(500); await ev("players[0].inv0=99"); await vide()
        await ev("const P=players[0];P.pos.y=14;P.vy=0;P.onGround=false")
        for _ in range(60):  # sans carte graphique le jeu est lent : on attend qu'il touche le sol
            await pg.wait_for_timeout(250)
            if await ev("players[0].onGround"):
                break
        await pg.wait_for_timeout(300)
        v = await log()
        chute = [e for e in v if e["s"] == 0 and e["w"] > 0]
        choc = [e for e in v if e["s"] >= .5]
        verif("pendant la chute", len(chute) >= 2, f"{len(chute)} vibrations légères")
        verif("à l'atterrissage", len(choc) >= 1, f"{choc[-1] if choc else ''}")

        # jetpack
        await ev("giveJetpack(players[0])"); await pg.wait_for_timeout(800); await vide()
        await pg.keyboard.down("Space"); await pg.wait_for_timeout(1200); await pg.keyboard.up("Space")
        v = await log()
        verif("jetpack allumé", len([e for e in v if abs(e["w"] - .38) < .01]) >= 3, f"{len(v)} vibrations")

        # pause : tout s'arrête
        r0 = await pg.evaluate("window.__vibReset")
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        verif("pause : vibration coupée", await pg.evaluate("window.__vibReset") > r0)
        await ev("setState('play')")

        # vibrations désactivées
        await ev("vibOn=false;players[0].inv0=0"); await vide()
        await ev("hurtPlayer(players[0])")
        verif("Vibrations : Non", len(await log()) == 0)

        # 2 joueurs, 2 manettes : chacun sent ses propres coups
        await ev("vibOn=true;window.__deux=true;mode=2;setState('menu')"); await pg.wait_for_timeout(500)
        await pg.click("#bPlay"); await pg.wait_for_timeout(2500)
        await ev("for(const b of bots)b.dead=true;bots.length=0;spawnQ=0"); await pg.wait_for_timeout(1500); await vide()
        await ev("players[1].inv0=0;hurtPlayer(players[1])")
        v = await log()
        verif("2 joueurs : coup sur le joueur 2 -> 2e manette seulement", len(v) >= 1 and all(e["pad"] == 1 for e in v), f"{v}")
        await vide(); await ev("players[0].inv0=0;hurtPlayer(players[0])")
        v = await log()
        verif("2 joueurs : coup sur le joueur 1 -> 1re manette seulement", len(v) >= 1 and all(e["pad"] == 0 for e in v), f"{v}")

        for e in err:
            print("   erreur :", e)
        ok = ok and not err
        await nav.close()
    print("Tout est bon." if ok else "Il y a un problème.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    asyncio.run(main())
