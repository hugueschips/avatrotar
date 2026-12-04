"""Petit utilitaire commun : ouvrir le jeu dans un Chrome sans fenêtre (Playwright).

Installation, une seule fois :
    pip install playwright pillow
    playwright install chromium

Si tu préfères utiliser le Chrome déjà installé, indique son chemin :
    export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"""
import os, pathlib

RACINE = pathlib.Path(__file__).resolve().parent.parent

# Le jeu s'éteint de 20 h à 7 h (couvre-feu). Pour tester à toute heure, on fait croire au jeu qu'il est midi.
MIDI = ("(()=>{const RD=Date,g=new RD();g.setHours(12,0,0,0);const o=g-RD.now();"
        "class FD extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+o)}"
        "static now(){return RD.now()+o}}window.Date=FD})()")


async def ouvrir(p, largeur=1000, hauteur=620, page="index.html"):
    """Renvoie (navigateur, page, erreurs) avec le jeu chargé."""
    args = ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--allow-file-access-from-files"]
    exe = os.environ.get("CHROME")
    nav = await p.chromium.launch(executable_path=exe, args=args) if exe else await p.chromium.launch(args=args)
    pg = await nav.new_page(viewport={"width": largeur, "height": hauteur})
    erreurs = []
    pg.on("pageerror", lambda e: erreurs.append(str(e)))
    # la police Google n'est pas indispensable : on la coupe pour ne pas dépendre d'internet
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.add_init_script(MIDI)
    await pg.goto((RACINE / page).as_uri())
    await pg.wait_for_timeout(1500)
    return nav, pg, erreurs
