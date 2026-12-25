# Avatrotar — Les Gribouilleurs

Un jeu de tir 3D (gentil) où les personnages, les méchants et plusieurs armes sont **les dessins des enfants**, découpés comme des figurines en carton.

## Jouer

- Ouvrir `index.html` dans **Chrome** : ça marche hors ligne, Three.js est inclus dans `lib/`.
- Ou, depuis le dossier : `make run` l'ouvre directement en plein écran dans **Brave Browser** (fenêtre à part, Ctrl+Cmd+F pour sortir du plein écran, Cmd+Q pour quitter) (`make run-force` : pareil mais sans aucune limite de temps, `make run-unique` pour le fichier unique, `make build` pour le reconstruire, `make test` pour les tests).
- Manette Bluetooth (testé pour la Retro Fighters Brawler64) : menu **Régler la manette** la première fois (il demande aussi B, R pour la vue, L pour changer d'arme et les 4 boutons C).
- Pas de compilation, pas de serveur : c'est du HTML/JS simple.

## Commandes

| Action | Manette | Clavier / souris |
|---|---|---|
| Avancer, reculer, tourner | stick | ZQSD ou flèches (souris pour tourner après un clic sur le jeu) |
| Sauter, voler en jetpack (maintenu) | A | Espace |
| Tirer (et les missiles) | Z / gâchette | F ou clic gauche |
| Changer d'arme | L | Tab, clic droit ou molette |
| Vue 1re / 3e personne (à pied et dans les véhicules) | R | R ou V |
| En 1re personne : lever / baisser la tête | C haut / C bas | souris (capturée) |
| Pas de côté (1re et 3e personne) | C gauche / C droite | A/D (souris capturée) |
| Prendre une arme (elle va dans l'arsenal, on garde celle en main), un jetpack | on passe dessus | on passe dessus |
| Monter / descendre d'un véhicule (en vol : parachute) | B | E |
| Avion : moteur | A (maintenu) | Espace |
| Avion : monter / descendre | stick haut / stick bas (assiette) | flèche haut / bas |
| Hélicoptère : monter / descendre | A ou C haut / C bas | Espace / Maj |
| Pause | Start | P ou Échap |
| Couper les bruits d'ambiance | — | M |

Pas de bouton Recharger : on recharge tout seul quand le chargeur est vide.

La manette **vibre** (réglage Oui / Non dans le menu) : à chaque tir, plus fort pour les grosses armes (roquettes, Lance-qui-pète, tomates, canon du char), quand on se fait toucher, pendant une grande chute, à l'atterrissage et tant que le jetpack souffle. À deux, chacun sent ses propres coups sur sa manette.

Dans les menus, le stick déplace le cadre bleu et A valide.

## Ce qu'il y a dedans

- **Modes** : 1 joueur, 3 joueurs en écran coupé en 3 (deux en haut, un grand en bas qui change de joueur à chaque vague ; une manette chacun), 4 joueurs en écran coupé en 4 (une manette chacun), ou 2 joueurs en écran coupé (1re manette en haut, 2e manette en bas ; sans 2e manette, le joueur 2 prend le clavier + la souris).
- **Difficulté** : Facile, Normal, Invincible (munitions illimitées). Vague de départ réglable de 1 à 20.
- **Mondes** : jungle amazonienne avec base militaire cachée, désert (plus grand), banquise (neige, lac gelé qui glisse, grotte et tunnels de glace, tremplins). Tous les mondes sont **sans bord** : on ressort de l'autre côté, la carte paraît infinie.
- **Véhicules** : chars d'assaut, 4x4, motoneiges et hélicoptères à missiles. Les méchants peuvent les voler : 3 touches pour les faire descendre.
- **Avions** : A = moteur, le stick règle l'assiette (haut : on monte, bas : on descend). **Hélicoptère** : A ou C haut monte, C bas descend. B = sauter en parachute.
- **Armes** : Pisto-prout, Sabre laser, Calfitteuse ultime, Lance-qui-pète, **Pistolet explosif** (il lance des bombes atomiques : une des armes les plus fortes, avec un champignon atomique), **Pisto-Noël** (il tire des Pères Noël, des boules, des sapins, des guirlandes et des étoiles ; ce qu'il touche devient une chose de Noël), Balles explosives, Mitrailleuse laser, Bombe à trou noir (aspire les méchants trop proches ; un joueur aspiré est recraché au départ), et d'autres.
- **Maisons et immeubles de la ville** : on entre par la porte. Dans les maisons : lit (on rebondit dessus), canapé, télé. Dans le hall des immeubles : un **ascenseur** (rond bleu au milieu) ; on reste dessus une seconde pour monter sur le toit, et pareil sur le toit pour redescendre.
- **Règle à deux** : tirer sur son copain le rapetisse pendant 5 secondes.

## Ajouter un dessin

- **Pour essayer** : menu **Atelier des dessins** dans le jeu. Le dessin reste dans le navigateur de cet ordinateur.
- **Pour de bon** :
  0. Le plus simple : `python3 outils/decouper_dessin.py photo.jpg nom` fait la découpe et range les fichiers.
  1. Mettre la photo dans `dessins/originaux/`.
  2. Ajouter l'image découpée (WebP en base64) comme nouvelle ligne de `js/dessins.js`.
  3. Déclarer le personnage dans la liste `const DEF=[` de `js/jeu.js`.

## Organisation des fichiers

```
index.html              page du jeu
css/style.css           apparence des menus et de l'affichage
js/jeu.js               tout le jeu : moteur, mondes, armes, méchants, véhicules
js/dessins.js           les dessins découpés, une ligne par dessin
lib/three.min.js        Three.js r128 (licence MIT, voir lib/THREE-LICENSE.txt)
dessins/originaux/      photos d'origine des dessins des enfants
dessins/decoupes/       les mêmes dessins découpés, en fichiers WebP
outils/                 fichier unique, tests automatiques, découpe de dessins
REPRISE.md              note pour reprendre le projet (autre compte, autre ordinateur)
```

Pour fabriquer la version « un seul fichier » (hors ligne, à envoyer ou publier) : `python3 outils/fichier_unique.py`.
Pour vérifier que rien n'est cassé : `python3 outils/tester.py`.
Modes 2, 3 et 4 joueurs : `python3 outils/tester_manettes.py` (manettes simulées). Vibrations : `python3 outils/tester_vibrations.py`. Détails dans `REPRISE.md`.

## À savoir

- Les dessins des enfants sont dans le dépôt : gardez-le **privé** si vous ne voulez pas les publier.
- `js/jeu.js` contient quelques raccourcis de test (`window.__grib`, `window.__gribTP`…). Ils ne gênent pas le jeu.
