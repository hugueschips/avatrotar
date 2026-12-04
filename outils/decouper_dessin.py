#!/usr/bin/env python3
"""Découpe la photo d'un dessin d'enfant (fond retiré, couleurs ravivées), comme l'Atelier du jeu.

    python3 outils/decouper_dessin.py photo.jpg nouveau-mechant
    python3 outils/decouper_dessin.py photo.jpg nouveau-mechant --seuil 70

Produit :
  dessins/originaux/<nom>.jpg     la photo d'origine (redressée)
  dessins/decoupes/<nom>.webp     le dessin découpé
  outils/captures/<nom>-apercu.png   aperçu sur fond vert, pour vérifier la découpe

Puis affiche la ligne à coller dans js/dessins.js (window.KID).
Pour en faire un personnage, ajoute-le dans la liste DEF de js/jeu.js, par exemple :
  {id:'k11',name:'Nouveau méchant',role:'villain',src:KID.v9},
(role : 'hero' ou 'villain' ; back:true si l'enfant l'a dessiné de dos.)

Seuil (15 à 160, 60 par défaut, comme le curseur de l'Atelier) : plus bas = garde les traits pâles
(mais aussi les taches du fond) ; plus haut = nettoie plus, au risque d'effacer des traits clairs.
Si la photo a des ombres ou un fond gris, recadre-la serrée avant (ou recommence avec un autre seuil).
"""
import argparse, asyncio, base64, io, pathlib, shutil, sys
from playwright.async_api import async_playwright
from navigateur import ouvrir, RACINE


def photo_redressee(chemin):
    """Applique l'orientation EXIF des photos de téléphone (sinon le dessin peut sortir couché)."""
    try:
        from PIL import Image, ImageOps
    except ImportError:
        return chemin.read_bytes()
    im = ImageOps.exif_transpose(Image.open(chemin)).convert("RGB")
    out = io.BytesIO(); im.save(out, "JPEG", quality=92)
    return out.getvalue()


async def main(a):
    photo = pathlib.Path(a.photo)
    data = photo_redressee(photo)
    src = "data:image/jpeg;base64," + base64.b64encode(data).decode()
    async with async_playwright() as p:
        nav, pg, err = await ouvrir(p)
        res = await pg.evaluate("""async([src,seuil])=>{
            const im=new Image();im.src=src;await im.decode();
            const c=window.__gribProcess(im,seuil);if(!c)return null;
            const v=document.createElement('canvas');v.width=c.width;v.height=c.height;
            const g=v.getContext('2d');g.fillStyle='#69bd47';g.fillRect(0,0,v.width,v.height);g.drawImage(c,0,0);
            return [c.toDataURL('image/webp',.9),v.toDataURL('image/png'),c.width,c.height]}""", [src, a.seuil])
        await nav.close()
    if not res:
        sys.exit("Rien trouvé sur la photo : essaie un autre --seuil, ou recadre la photo.")
    webp, apercu, w, h = res
    (RACINE / "dessins/originaux").mkdir(parents=True, exist_ok=True)
    (RACINE / "dessins/decoupes").mkdir(parents=True, exist_ok=True)
    (RACINE / "outils/captures").mkdir(parents=True, exist_ok=True)
    (RACINE / f"dessins/originaux/{a.nom}.jpg").write_bytes(data)
    (RACINE / f"dessins/decoupes/{a.nom}.webp").write_bytes(base64.b64decode(webp.split(",")[1]))
    (RACINE / f"outils/captures/{a.nom}-apercu.png").write_bytes(base64.b64decode(apercu.split(",")[1]))
    print(f"Découpé : {w}×{h} px  ->  dessins/decoupes/{a.nom}.webp  (aperçu : outils/captures/{a.nom}-apercu.png)")
    print("\nLigne à ajouter dans js/dessins.js (choisis une clé libre, ex. v9) :\n")
    print(f'  "v9": "{webp[:60]}…",   (texte complet dans outils/captures/{a.nom}.webp.txt)')
    (RACINE / f"outils/captures/{a.nom}.webp.txt").write_text(webp)
    if err:
        print("\nErreurs dans la page :", err)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("photo")
    ap.add_argument("nom", help="nom de fichier sans accents ni espaces, ex. nouveau-mechant")
    ap.add_argument("--seuil", type=int, default=60)
    asyncio.run(main(ap.parse_args()))
