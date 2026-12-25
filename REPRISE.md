# Avatrotar — note de reprise

Ce fichier sert à reprendre le projet ailleurs : sur un autre compte Claude, un autre ordinateur, ou avec un autre développeur.
Il dit ce qu'est le jeu, comment le code est rangé, et ce qui ne suit pas tout seul quand on change de compte.

*État au 5 décembre 2026 : cinq mondes (jungle, désert, banquise, ville, bataille navale), 1 ou 2 joueurs, 10 méchants dessinés.*

---

## 1. Changer de compte Claude en 5 étapes

1. **Dézipper** l'archive. Le dossier `avatrotar/` est le dépôt git complet, avec tout son historique. Il est déjà relié à GitHub (`git@github.com:hugueschips/avatrotar.git`).
2. **Envoyer le dernier ajout sur GitHub** (il ajoute les outils et cette note) : `cd avatrotar && git push`.
   Ton ancien dossier `~/Workspace/Kids/avatrotar` peut ensuite faire `git pull`. Tu peux aussi le remplacer par celui-ci.
3. **Dans le nouveau compte Claude** : crée un Projet « Avatrotar » et ajoute ce fichier `REPRISE.md` à ses connaissances.
   Si tu veux que Claude lise le code sans dossier relié, ajoute aussi `js/jeu.js`.
4. **Relie le code** : dans l'app Claude pour ordinateur, choisis « Ajouter un dossier » et prends le dossier `avatrotar`. Sinon, connecte GitHub dans les réglages du nouveau compte.
5. **Recopie tes préférences** (Réglages → instructions pour Claude). Elles appartiennent au compte et ne suivent pas.
   Puis colle le message de départ de la section 9.

**Ce qui ne suit pas d'un compte à l'autre :**
- l'historique des conversations ;
- la mémoire de Claude ;
- la page publiée sur claude.ai (pour en avoir une nouvelle, demande de publier `Les-Gribouilleurs.html`) ;
- les réglages enregistrés dans le navigateur (voir section 7).

---

## 2. Le jeu en bref

**« Les Gribouilleurs »** est un jeu de tir en 3D, à la troisième personne. Les personnages, les méchants et certaines armes sont **les dessins des enfants**, découpés et transformés en figurines de carton.
Il se joue dans un navigateur (Chrome ou Safari) sur Mac, avec une manette Bluetooth **Retro Fighters Brawler64** (style N64) ou au clavier et à la souris.

- **Jouer** : ouvrir `index.html` (dossier complet), ou `Les-Gribouilleurs.html` (un seul fichier qui marche hors ligne).
- **Modes** : 1 joueur, 3 joueurs (deux écrans en haut, un grand en bas ; le grand change de joueur à chaque vague : `places`, `tournerPlaces`, angle de vue `FOV_LARGE` ; classe CSS `trio`), 4 joueurs (écran en 4 : J1 en haut à gauche, J2 en haut à droite, J3 en bas à gauche, J4 en bas à droite, une manette chacun, caméras `cams`, affichages `hud1` à `hud4`), ou 2 joueurs en écran coupé à l'horizontale (en haut la 1re manette, en bas la 2e manette ; s'il n'y a qu'une manette, le joueur 2 joue au clavier et à la souris), en coopération. Les deux manettes partagent le même réglage ; les menus répondent aux deux. Chaque joueur garde sa manette toute la partie, même si une autre s'éteint (`padsJoueurs`, `padDe`). Code : `getPads`, `readPad`, entrées `inPad` (joueur 1), `inP2` (2e manette + clavier), `inPads` (menus).
  Tirer sur son copain le fait rapetisser pendant 5 s. Tirer sur les méchants **ne fait plus grandir** : c'est retiré à la demande.
- **Difficulté** : Facile, Normal, Invincible (aucun dégât, munitions illimitées).
- **Mondes** :
  - jungle amazonienne avec une base militaire cachée (tour de guet, bunkers, chars), **sans bord** : la forêt remplit un carreau de 144 m qui se répète (on y entre, on ressort de l'autre côté) ;
  - désert, plus grand, avec des 4x4 pour les courses-poursuites, **sans bord** (carreau de 220 m : dunes, mesas où l'on peut se poser, rochers, petites oasis) ;
  - banquise : lac gelé qui glisse, grotte et tunnels de glace, tremplins, motoneiges, hélicoptères, **sans bord** (carreau de 210 m : montagnes, congères, forêt de sapins) ;
  - ville : **sans bord** (8 x 8 pâtés qui se répètent : on ressort de l'autre côté, impression d'infini), rues, immeubles à étages ouverts (escalier intérieur jusqu'au toit, héliport sur la tour de 5 étages), **parkings à rampes** où l'on monte en véhicule jusqu'au toit, tremplins dans les rues, parcs, maisons **où l'on entre par la porte** (meublées, lit qui fait rebondir), immeubles avec **hall et ascenseur jusqu'au toit** (`liftStep`, `W4.lifts` ; la caméra reste dans la pièce : `W4.rooms`), piste d'aviation, chars, 4x4, quads, hélicoptères, bombardiers ;
  - bataille navale : **rien que de l'eau, sans bord** (on ressort de l'autre côté), vagues et mouettes. On part sur le pont de **notre porte-avions** (avions de chasse, hélicoptères, 4 lance-missiles, rampes pour remonter depuis l'eau) ; à côté, nos **croiseurs** et **sous-marins**. Au loin, le **porte-avions ennemi** (pont noir à tête de mort) et sa flotte. Tombé à l'eau, on **nage** (plus lentement) ; les méchants nagent aussi, montent par les rampes, et certains arrivent directement en hélicoptère, en avion de chasse, en croiseur ou en sous-marin. Un engin ennemi dont on fait sauter le pilote reste sur place : on peut le récupérer.
- **Vague de départ** au choix sur l'écran d'accueil.
- **Véhicules** : char d'assaut, 4x4, quad, motoneige, hélicoptère à missiles, bombardier (il faut rouler pour décoller ; Tir lâche des bombes),
  avion de chasse (rouler pour décoller, missiles à tête chercheuse), croiseur (tourelle qui vise toute seule, missiles ; Saut = corne de brume), sous-marin (**C bas (Maj) plonge, A ou C haut remonte**, Tir = torpilles ; sous l'eau, les méchants ne peuvent pas le toucher), lance-missiles fixe (on tourne pour viser).
  Avions (bombardier, avion de chasse) : **A = moteur, stick haut / bas = assiette** (on monte ou on descend selon le nez). Hélicoptère : **A ou C haut monte, C bas (Maj) descend** ; en vol, B (E) saute en parachute. Les véhicules au sol suivent les rampes et les étages.
- **Vibrations de la manette** (menu : Vibrations Oui / Non) : tirs (force réglée arme par arme dans `VIBW`, dans `js/jeu.js`), tirs des véhicules, coup reçu (plus fort au KO), chute, atterrissage (selon la hauteur), jetpack allumé. Elles s'arrêtent dès qu'on quitte la partie (pause, menu). À deux, chaque joueur sent ses coups sur sa propre manette. Marche dans Chrome et Brave (API Gamepad `vibrationActuator`), si la manette a des moteurs et que le navigateur sait les piloter.
- **Grenades** : chaque joueur en a 3 au départ (on en ramasse d'autres) ; lancées en cloche, elles rebondissent, clignotent puis explosent.
  Les méchants peuvent les voler. 3 touches sur le voleur le font sortir (en parachute s'il est dans un hélicoptère).
- **Jetpack** : on le ramasse, puis on maintient Saut pour voler. **Illimité** : plus de carburant qui se vide, et on peut monter très haut (120 m).
- **Avions de chasse sur toutes les cartes** : 2 par monde (jungle, désert, banquise, ville ; la bataille navale en avait déjà). B pour monter, A moteur, stick pour l'assiette.
- **Vue à la 1re personne** façon GoldenEye : touches R ou V, ou R sur la manette (à pied et dans les véhicules) ; en 1re personne, C haut / C bas lèvent ou baissent la tête.
- **Règles de temps** (réglables en haut de la partie « temps » de `js/jeu.js`, constante `TEMPS`) :
  - un **chrono** en bas à gauche, toujours affiché, compte le temps de jeu (il passe au rouge pendant la dernière minute) ;
  - après **10 minutes de jeu, pause obligatoire de 10 minutes** (`jeuMinutes`, `pauseMinutes` ; `sansPause` : dates AAAA-MM-JJ où elle est retirée pour la journée) : écran avec compte à rebours, rien d'autre n'est possible ; elle tient même si on recharge la page. S'arrêter 10 minutes de soi-même (menu, jeu fermé) compte aussi comme une pause : le chrono repart de zéro. **À 3 joueurs, la pause ne dure que 1 minute** (`pauseMinutes3`) ;
  - toutes les 5 minutes, écran « Au tour de ton frère » : **pause de 60 secondes avec décompte** (`tourPauseSecondes`), puis bouton OK ; la pause tient aussi après un rechargement. Pas à 3 joueurs : tout le monde joue déjà ;
  - le jeu s'éteint à 20 h et se rallume à 7 h ; exception possible pour un soir précis avec `sansExtinction` (dates AAAA-MM-JJ) : ce soir-là le jeu reste allumé jusqu'à minuit ;
  - un **code secret** (`CODE_NUIT`), à taper au clavier sur l'écran « Bonne nuit », rouvre le jeu jusqu'à 7 h ; les pauses de jeu restent actives ;
  - **mode forcé** : `make run-force` (ou `?force` au bout de l'adresse, constante `FORCE`) enlève toutes ces limites, pour cette fenêtre seulement ; le chrono enregistré n'y touche pas ;
  - prévenu pendant les 2 dernières minutes, compte à rebours pendant les 30 dernières secondes.
- **Atelier des dessins** : prendre en photo un nouveau dessin, régler la découpe, en faire un héros ou un méchant (voir section 7 pour une limite).
- **Régler la manette** : un écran demande d'appuyer sur chaque bouton, l'un après l'autre : stick, A (saut, jetpack, moteur de l'avion), Z (tir et missiles), B (entrer / sortir d'un véhicule), R (vue), L (changer d'arme), C haut, C bas, C gauche, C droite, Start. Plus de bouton Recharger (automatique). Les 4 boutons C sont des actions à part (`cup`, `cdown`, `cleft`, `cright`) : C haut / C bas = lever / baisser la tête en 1re personne, monter / descendre en hélicoptère et en sous-marin, C gauche / C droite = pas chassés.

### Personnages

| Nom | Rôle | Clé dans `dessins.js` | Fichier |
|---|---|---|---|
| Le Héros | héros | `hero` | le-heros |
| Tinchibald (dessiné de dos) | héros | `h2` | tinchibald |
| Zigotoman | héros | `h3` | zigotoman |
| Le Méchant Piquant | méchant | `villain` | le-mechant-piquant |
| Dents-de-Scie | méchant | `v3` | dents-de-scie |
| Grand Zigoto | méchant | `v4` | grand-zigoto |
| Carrétoman | méchant | `v5` | carretoman |
| Tête de pois | méchant | `v6` | tete-de-pois |
| Crayontoman | méchant | `v7` | crayontoman |
| Superman-labar (tire du chewing-gum qui colle aux cheveux et ralentit) | méchant | `v8` | superman-labar |
| Nulos (vue de face **et** de côté ; touché, il se met en boule et roule, puis explose au premier obstacle) | méchant | `v9` + `v9s` | nulos |
| Le Méchant Sap (tire de la neige qui fait glisser 5 s, comme sur le lac gelé ; **seuls le Lance-flamme et la Bombe à trou noir le battent**, les autres armes et les véhicules ne lui font rien) | méchant | `v10` | le-mechant-sap |

Il n'y a **que** les méchants dessinés par les enfants. Les méchants génériques ont été retirés à la demande.

### Armes (dessins des enfants en gras)

**Pisto-prout** (asphyxie avec un nuage de gaz), **Sabre laser** (coupe tout), **Lance-qui-pète** (tire des cacas, avec le bruit qui va avec), **Calfitteuse ultime** (mitraillette), **Lance-flamme** (flammes en continu jusqu'à 1 m devant soi, beaucoup de dégâts ; les flammes traversent les méchants), **Bombe à trou noir** (on la lance comme une grenade ; un trou noir s'ouvre 5 secondes avec un bruit de grand souffle qui aspire : les méchants trop proches sont avalés, et un joueur aspiré est recraché au départ du monde, sans perdre de cœur), **Pisto-Noël** (`noel`, découpe `dessins/decoupes/pisto-noel.webp`, bonnet de Père Noël colorié en rouge : tire au hasard des Pères Noël, des boules, des sapins, des guirlandes ou des étoiles, avec un bruit de clochettes et des confettis de Noël ; ce qu'il touche sur la carte devient une chose de Noël : un objet pas trop grand (caisse, baril, tente…) est remplacé à sa taille par un cadeau, un sapin, un Père Noël ou une boule, et sur le sol ou un mur un sapin, un Père Noël ou un cadeau pousse à l'endroit touché ; les 80 dernières restent, `noelize`). **Pistolet explosif** (`pexp`, découpe `dessins/decoupes/pistolet-explosif.webp`) : il lance une bombe atomique (`nukeMesh`) qui fait une énorme explosion avec un champignon atomique (`nukeBoom`, `updateNukes`) ; 1 bombe par chargeur, une des armes les plus fortes. Test : `window.__gribArme('pexp', 4)` donne l'arme et place 4 méchants devant.
Aussi : balles explosives (chaque explosion fait un bruit de pet différent), mitrailleuse laser, pistolet à bulles, mitraillette à eau, canon à confettis, lance-tomates.

### Commandes

| Action | Clavier / souris | Manette |
|---|---|---|
| Avancer, reculer, tourner | flèches, ou touches W A S D en position QWERTY (Z Q S D sur un AZERTY) ; souris pour viser une fois la souris capturée (A/D font alors des pas de côté) | stick analogique |
| Sauter / jetpack / monter (hélicoptère) / moteur de l'avion | Espace | A |
| Tirer | F, J, clic gauche | gâchette (réglable) |
| Changer d'arme | Tab, C, clic droit | L |
| Avion : monter / descendre (assiette) | flèche haut / bas | stick haut / bas |
| Hélicoptère : monter / descendre | Espace / Maj | A ou C haut / C bas |
| 1re personne : lever / baisser la tête | souris | C haut / C bas |
| Pas de côté | A/D (souris capturée) | C gauche / C droite |
| Prendre une arme (elle va dans l'arsenal, on garde celle en main), un jetpack | on passe dessus | on passe dessus |
| Monter dans un véhicule / en sortir (en vol : parachute) | E | B |
| Vue 1re / 3e personne (à pied et dans les véhicules) | R, V | R |
| Recharger | automatique (plus de bouton) | — |
| Pause | Échap, P | Start |
| Couper le son | M | — |

Les boutons « réglables » dépendent de la manette : l'écran « Régler la manette » les enregistre.

---

## 3. Comment le code est rangé

Il n'y a aucune étape de construction : du HTML, du CSS et du JavaScript ouverts directement par le navigateur.

```
index.html            les écrans (accueil, pause, Atelier, réglage manette, tour de rôle, nuit) et les zones d'affichage du jeu
css/style.css         l'apparence des écrans et de l'affichage
js/dessins.js         window.KID : les dessins découpés (WebP en base64), une ligne par dessin
js/jeu.js             TOUT le jeu (environ 170 ko, un seul bloc { ... })
lib/three.min.js      moteur 3D Three.js r128 (copie locale ; secours internet si absent)
dessins/originaux/    photos d'origine des dessins
dessins/decoupes/     dessins découpés (mêmes images que dans js/dessins.js)
outils/               fichier unique, tests, découpe de dessins (section 6)
```

### Plan de `js/jeu.js`, dans l'ordre

- **Outils** : `store` (localStorage), `clamp`, `rnd`, `pickOne`, `mk` (canvas).
- **Sons**, tous synthétisés avec Web Audio (aucun fichier son) :
  - `fart` (pets, 10 variantes), `bigBoom`, `whoosh`, `bang`, `beep`, `clank`, `honk` ;
  - moteur des véhicules : `engineStart`, `engineSet`, `engineStop` ;
  - ambiances : jungle et vent.
- **Commandes** :
  - `KB` (touches) et `DEFMAP` / `padMap` (manette) ;
  - entrées `inKB`, `inPad`, `inAll`, avec `held` et `pressed` pour chaque action ;
  - écran de réglage manette (`remapTick`) ;
  - navigation des menus à la manette (`padNav`).
- **Figurines en carton** :
  - `processPhoto(img, seuil)` : découpe d'une photo (fond retiré, couleurs ravivées) ;
  - `buildFigure` / `figData` : planches de carton face et dos, tranche, ombre ;
  - liste des personnages : tableau `DEF` (id, nom, rôle, `src: KID.xxx`, `back` si dessiné de dos, `side: KID.xxx` pour une vue de profil, pouvoirs `gum` et `roll`) ;
  - Nulos : `rollBot` (touché → il roule), `rollStep` (il roule), `nulosBoom` (il explose ; les autres Nulos pris dans l'explosion explosent à leur tour).
- **Armes** : tableau `WD` (cadence, chargeur, dégâts, vitesse, gravité, explosion…).
- **Décor** :
  - textures dessinées par le code (`ctex`, `texRep`) ;
  - `addBox(x, z, w, d, h, type)` pose un objet avec sa collision ;
  - éléments répétés regroupés pour la vitesse (`PARTS`, `put`, `buildInstances`).
- **Mondes** :
  - objets `W1` (jungle), `W2` (désert), `W3` (banquise), `W5` (bataille navale, `buildSea()` : eau = grand plan qui suit le joueur, `carrier()` fabrique un porte-avions avec ses rampes et ses engins, `W5.ramps` guide les méchants qui nagent, `seaVehSpawn` fait arriver des méchants dans la flotte ennemie (engins marqués `foe`), `updateSeaFx` anime vagues/radars/mouettes, `seaView` passe en brouillard bleu quand la caméra est sous l'eau ; nage : `P.swim` / `b.swim`) et `W4` (ville, `buildCity()` ; `etages()` fabrique un immeuble à étages avec escalier, `garage()` un parking à rampes, `wedge()` une rampe ; monde cyclique : `WRAP`, `wrapP`, `wrapD`, et `wrapView` qui pose chaque pâté à la copie la plus proche du joueur avant l'affichage), avec leur taille, leurs points de départ, d'apparition et de ramassage ;
  - `buildDesert()` et `buildSnow()` construisent les deux derniers ;
  - `setWorld(nom)` change de monde, avec le ciel et la lumière de `W_CFG`.
- **Véhicules** :
  - `addVehicle` et ses variantes `addTank`, `addJeep`, `addQuad`, `addSnowmobile`, `addHeli`, `addBomber`, `addJet`, `addCruiser`, `addSub`, `addLanceur` (champ `kind` : `tank`, `jeep`, `quad`, `snow`, `heli`, `bomber`, `jet`, `cruiser`, `sub`, `lanceur` ; `AIR(kind)` = engin volant, `NAV(kind)` = navire ou lance-missiles) ;
  - conduite par le joueur : `driveTank`, qui passe la main à `driveHeli` (hélicoptère, bombardier, avion de chasse) et à `driveNav` (croiseur, sous-marin, lance-missiles) ; tirs : `heliFire`, `navMissile`, `torpedo` ;
  - conduite par les méchants : `botDriveTank`, `botDriveJeep` (sert aussi pour la motoneige), `botDriveHeli`, `botDriveBomber`, `botDriveJet`, `botDriveNav` ;
  - `enterTank` / `exitTank` pour le joueur, `boardTank` / `ejectBot` pour les méchants ;
  - `tankBotHit` compte les 3 touches qui font sortir le voleur.
- **Joueurs** :
  - tableau `players` ;
  - pendant la mise à jour de chaque joueur, les globales `player` et `input` pointent sur lui (astuce du mode 2 joueurs) ;
  - `newPlayer`, `updatePlayer`, `hurtPlayer`, `shrink` ; `grow` est désactivée.
- **Méchants** :
  - `spawnBot`, `updateBot`, `botShoot`, `damageBot` ;
  - `b.tanker` : ce méchant cherche un véhicule à voler ; il contourne les murs s'il bloque.
- **Tirs** : tableau `shots` et `updateShots` (roquettes, missiles à tête chercheuse, gaz, laser, chewing-gum…), `explode`.
- **Caméra et rendu** :
  - `camGoal` et `updateCamera` ;
  - écran coupé avec deux caméras ;
  - vue 1re personne : `toggleView`, `eyePos`, arme en main dans une scène à part (`vmScene`, `renderVM`).
- **Temps** : `TEMPS`, `curfewTick`, `goNight`, `nightTry` (code secret), chrono `CH` / `chronoTick` / `goRest`, états `turn`, `rest` (pause obligatoire) et `night`.
- **États** : `setState('menu' | 'play' | 'pause' | 'over' | 'turn' | 'rest' | 'night' | 'atelier' | 'remap')`, `startGame`, boucle `frame`.
- **Crochets de test** (sans effet en jeu), dans la console du navigateur :
  - `__grib()` : état, vague, méchants ;
  - `__gribTP(x, z, cap)` : téléporter le joueur ;
  - `__veh()` : véhicules ;
  - `__vehTP` : téléporter le véhicule du joueur ;
  - `__ft()` : tous les méchants deviennent voleurs ;
  - `__boardHeli()` : un méchant monte dans un hélicoptère ;
  - `__spawn('Nulos')` : faire apparaître un méchant précis ; `__sap(d)` : vie des Méchants Sap (et les place à d m devant), temps de glisse du joueur ; `__nulos()` : où sont les Nulos et s'ils roulent ;
  - `__para()` : parachutes ;
  - `__bt()`, `__tk()`, `__py()` : méchants, véhicules, joueurs ;
  - `__gribProcess` : la découpe de photo ;
  - `__chrono()` : temps joué, fin de la pause obligatoire ;
  - `__ev('code')` : exécuter du code à l'intérieur du jeu (pour les tests).

---

## 4. Règles de travail sur ce projet

- **`js/jeu.js` est l'unique source du jeu.** Après une modification, reconstruire le fichier unique avec `python3 outils/fichier_unique.py`, puis tester avec `python3 outils/tester.py`.
- **Garder Three.js r128.** Le code utilise des API de cette version (par exemple `THREE.sRGBEncoding`). Ne pas passer à une version plus récente sans tout revérifier.
- **Interface en français.** On respecte **à la lettre** les noms donnés par les enfants (Calfitteuse, Lance-qui-pète, Superman-labar…).
- **Tests et couvre-feu** : le jeu s'éteint entre 20 h et 7 h. Les outils de test font croire au navigateur qu'il est midi. Sans ça, on teste un écran noir.
- **Sur un serveur sans carte graphique**, le jeu tourne à environ 10 images par seconde : c'est normal, la vraie vitesse se juge sur le Mac.
- **Le dépôt GitHub est public**, et il contient les dessins et les photos des enfants. À passer en privé si ça te gêne (Settings → General → Danger Zone sur GitHub).

---

## 5. Ajouter un dessin pour de bon

1. Photographie le dessin à plat, bien éclairé, cadré serré.
2. `python3 outils/decouper_dessin.py photo.jpg nom-du-perso` (regarde l'aperçu dans `outils/captures/`, et change `--seuil` si besoin).
3. Ajoute la ligne affichée dans `js/dessins.js` avec une clé libre (`v9`, `h4`…).
4. Ajoute le personnage dans la liste `DEF` de `js/jeu.js` : `{id:'k12',name:'Son nom',role:'villain',src:KID.v10}` (`role` : `hero` ou `villain` ; ajoute `back:true` s'il est dessiné de dos).
   Si l'enfant a aussi dessiné le personnage **de profil**, découpe ce 2e dessin et ajoute `side:KID.v10s` : le jeu croise les deux planches de carton (comme Nulos).
5. Pour un pouvoir spécial (comme le chewing-gum de Superman-labar), il faut un peu de code : demander à Claude.

**Photo difficile** (ombre de la main, deux personnages proches, feutre gris qui devient noir) : c'est ce qui est arrivé avec Nulos.
La solution : isoler chaque personnage grâce à son contour noir, puis le découper sans changer ses couleurs, avec
`python3 outils/isoler_dessin.py photo.jpg nom X Y` (X, Y : un point au milieu du personnage, en pixels de la photo).

---

## 6. Les outils (`outils/`)

Installation, une seule fois : `pip install playwright pillow && playwright install chromium`.

| Commande | Ce qu'elle fait |
|---|---|
| `make run` | ouvre `index.html` en plein écran dans Brave Browser (fenêtre à part, profil dans `~/.gribouilleurs-brave`) (`make run-force` : sans limite de temps ; `make run-unique` : le fichier unique ; `make build`, `make test` : raccourcis des deux lignes suivantes) |
| `python3 outils/fichier_unique.py` | fabrique `Les-Gribouilleurs.html` (tout-en-un, hors ligne) ; `--cdn` pour un fichier plus léger qui charge le moteur 3D depuis internet |
| `python3 outils/tester.py` | lance chaque monde (dont `mer`, la bataille navale) dans un Chrome invisible, signale les erreurs, prend des captures dans `outils/captures/` |
| `python3 outils/tester_vibrations.py` | vérifie les vibrations avec de fausses manettes (tirs, coups, chute, atterrissage, jetpack, 2 joueurs) |
| `python3 outils/decouper_dessin.py photo.jpg nom` | découpe un dessin comme l'Atelier, et l'enregistre dans `dessins/` |
| `python3 outils/isoler_dessin.py photo.jpg nom X Y` | pour les photos difficiles (ombre, plusieurs personnages, feutre gris) : isole le personnage par son contour et garde ses couleurs (il faut aussi `pip install numpy scipy`) |

Pour utiliser le Chrome déjà installé sur le Mac au lieu de celui de Playwright :
`export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.

---

## 7. Ce qui est rangé dans le navigateur (et pas dans le dépôt)

Le jeu enregistre des choses dans le navigateur (`localStorage`, clés `grib.*`) :
- les **personnages ajoutés avec l'Atelier** (`grib.chars`) ;
- le **réglage de la manette** (`grib.map`) ;
- le **chrono** et la fin de la pause obligatoire (`grib.chrono`) ;
- les derniers choix : héros, mode, difficulté, vague, monde.

Ces réglages dépendent du navigateur **et** de l'adresse du jeu. Ouvrir le jeu ailleurs, dans un autre navigateur, ou depuis une nouvelle page publiée = **Atelier vide et derniers choix perdus**.

**La manette, elle, suit partout** : son réglage est inscrit dans `js/jeu.js` (constante `MAISON`, juste au-dessus de `DEFMAP`). Pour le changer : « Régler la manette », puis « Copier le réglage », et coller le code dans `MAISON` (ou le donner à Claude). Un réglage fait dans un navigateur reste prioritaire dans ce navigateur ; « Réglages d'usine » revient au réglage `MAISON`.

Un dessin qui doit rester se met dans le dépôt (section 5).

---

## 8. Décisions prises et idées en attente

**Décidé avec les enfants :**
- le lance-roquettes est remplacé par le Lance-qui-pète ;
- on ne grandit plus en touchant les méchants ;
- seulement les méchants dessinés par les enfants ;
- les méchants peuvent conduire, et 3 touches les font sortir.

**Laissé de côté :**
- version télé pour la Freebox (Android TV) : refusée pour l'instant ;
- vrai bruit de la Calfitteuse enregistré par les enfants (pour l'instant c'est un son synthétisé) ;
- planche d'autocollants BÉPO à imprimer (sans rapport avec le jeu).

**Pistes possibles :**
- des boss ;
- les vrais bruits des enfants enregistrés au micro ;
- une version télé.

---

## 9. Message de départ pour un nouveau compte Claude

> Je reprends un jeu vidéo fait avec mes enfants : « Les Gribouilleurs » (dépôt GitHub hugueschips/avatrotar). Lis REPRISE.md : tout y est expliqué (règles du jeu, plan du code, règles de travail, outils). Le code est dans le dossier relié (ou sur GitHub). À chaque modification : change js/jeu.js, reconstruis le fichier unique avec outils/fichier_unique.py, teste avec outils/tester.py, publie Les-Gribouilleurs.html comme page, et prépare un commit. On joue sur Mac avec une manette Retro Fighters Brawler64. Prochaine demande : …

### Mondes sans bord (tous les mondes)

Chaque monde est un carreau (`W.arena` = demi-largeur, `W.wrap:true`) qui se répète : `wrapP` fait ressortir de l'autre côté, `wrapD` mesure les distances par le plus court chemin.
À l'affichage, `wrapView` pose chaque objet fixe (`W.stat`, fait par `wrapStat`) à sa copie la plus proche du joueur ; le sol et les chemins suivent le joueur (`follow`).
Les arbres, rochers, plantes instanciés sont rangés par case (`INST_CELL`) pour être posés et cachés hors écran case par case.
La caméra ne voit pas plus loin que le brouillard (`far` = 1,2 × `ff` de `W_CFG`) : c'est ce qui garde le mode 4 joueurs fluide. Pas d'obstacle sur le raccord du carreau.
