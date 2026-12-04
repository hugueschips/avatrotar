#!/usr/bin/env python3
"""Découpe un personnage sur une photo difficile, en gardant ses vraies couleurs.

À utiliser quand l'Atelier ou decouper_dessin.py se trompent : ombre de la main sur la feuille,
plusieurs personnages sur la même feuille, ou feutre gris qui devient noir.
Le personnage est retrouvé grâce à son contour noir : tout ce qu'on peut atteindre depuis le bord
de la photo sans traverser un trait est du fond.

    python3 outils/isoler_dessin.py photo.jpg nulos-face 650 1000
    python3 outils/isoler_dessin.py photo.jpg nulos-cote 1300 1000

X et Y : un point au milieu du personnage, en pixels de la photo (redressée).
Produit dessins/decoupes/<nom>.webp, un aperçu dans outils/captures/, et le texte base64
à coller dans js/dessins.js. Pense à copier la photo d'origine dans dessins/originaux/.

Il faut : pip install pillow numpy scipy
"""
import argparse, base64, pathlib, sys
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as ndi

RACINE = pathlib.Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("photo"); ap.add_argument("nom"); ap.add_argument("x", type=int); ap.add_argument("y", type=int)
    ap.add_argument("--hauteur", type=int, default=500, help="hauteur de l'image découpée, en pixels")
    ap.add_argument("--trait", type=int, default=85, help="luminosité max d'un trait noir (monter si le contour est pâle)")
    a = ap.parse_args()

    im = np.asarray(ImageOps.exif_transpose(Image.open(a.photo)).convert("RGB")).astype(np.float32)
    L = im @ np.array([.299, .587, .114], np.float32)
    mx, mn = im.max(2), im.min(2); sat = (mx - mn) / np.maximum(mx, 1)

    # 1. traits noirs + zones coloriées = barrières ; le reste relié au bord = fond (papier, ombre, table)
    barriere = ndi.binary_dilation((L < a.trait) | ((sat > .22) & (L < 205)), iterations=2)
    lab, _ = ndi.label(~barriere)
    bord = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bord = bord[bord > 0]
    fond = np.isin(lab, bord)
    morceaux, _ = ndi.label(~fond)
    k = morceaux[a.y, a.x]
    if k == 0:
        sys.exit("Le point (x, y) tombe sur le fond : choisis un point bien au milieu du personnage.")
    piece = morceaux == k
    if piece[0].any() or piece[-1].any() or piece[:, 0].any() or piece[:, -1].any():
        sys.exit("Ce morceau touche le bord de la photo : c'est du fond (table, bord de feuille). Choisis un point au milieu du personnage.")
    m = ndi.binary_dilation(ndi.binary_fill_holes(piece), iterations=3)
    m = ndi.binary_opening(m, iterations=2)

    # 2. lumière du papier (ombre comprise) pour remettre les couleurs d'aplomb
    papier = (fond & (L > 150) & (sat < .15)).astype(np.float32)
    S = 160; w = ndi.gaussian_filter(papier, S)
    lum = np.stack([ndi.gaussian_filter(im[..., c] * papier, S) / np.maximum(w, 1e-9) for c in range(3)], 2)
    cv = np.clip(im * 235 / np.maximum(lum, 120), 0, 255)
    g = cv.mean(2, keepdims=True); cv = np.clip(g + (cv - g) * 1.25, 0, 255); cv = np.clip((cv - 18) * 1.12, 0, 255)

    # 3. recadrer, contour foncé façon figurine en carton, réduire
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 3, ys.min() - 3, ys.max() + 3
    x0, y0 = max(0, x0), max(0, y0)
    mm = m[y0:y1 + 1, x0:x1 + 1]; rgb = cv[y0:y1 + 1, x0:x1 + 1].copy()
    rgb[mm & ~ndi.binary_erosion(mm, iterations=5)] = 45
    img = Image.fromarray(np.dstack([rgb, mm * 255]).astype(np.uint8), "RGBA")
    sc = a.hauteur / img.height; img = img.resize((round(img.width * sc), a.hauteur), Image.LANCZOS)
    px = np.asarray(img).copy(); px[..., 3] = np.where(px[..., 3] > 127, 255, 0); img = Image.fromarray(px, "RGBA")

    sortie = RACINE / "dessins/decoupes" / f"{a.nom}.webp"; sortie.parent.mkdir(parents=True, exist_ok=True)
    img.save(sortie, "WEBP", quality=90)
    cap = RACINE / "outils/captures"; cap.mkdir(parents=True, exist_ok=True)
    apercu = Image.new("RGB", img.size, "#69bd47"); apercu.paste(img, (0, 0), img); apercu.save(cap / f"{a.nom}-apercu.png")
    (cap / f"{a.nom}.webp.txt").write_text("data:image/webp;base64," + base64.b64encode(sortie.read_bytes()).decode())
    print(f"{sortie.relative_to(RACINE)}  {img.width}×{img.height}  (aperçu : outils/captures/{a.nom}-apercu.png ; base64 : outils/captures/{a.nom}.webp.txt)")


if __name__ == "__main__":
    main()
