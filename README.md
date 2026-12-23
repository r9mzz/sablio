# Maison Sablio

Site de **Maison Sablio** : des sites pour les commerces, avec un agent qui répond aux clients.

En ligne : https://r9mzz.github.io/sablio/ (GitHub Pages, branche `main`). Site statique, sans outil de build : on modifie les fichiers directement.

## L'idée

Une page claire, en noir et blanc, qui tient sur un seul écran : le titre, les maquettes, l'agent. La seule couleur est la maquette qu'on regarde.

L'agent, c'est le sablier. Il est posé dans son bloc, en verre, avec du sable noir. La démonstration est une conversation : la question d'un client arrive à droite (« un client »), le sablier se retourne et le sable coule, trois points, puis la réponse à gauche (`raconte()` et `echange()` dans `page.js`). Le logo tourne avec lui. Toucher le sablier lance la question suivante. La démonstration s'arrête dès que le visiteur parle à l'agent, ou après dix questions.

Sur téléphone, les maquettes sont dans des téléphones. Toucher un téléphone l'ouvre : la page prend tout l'écran, l'agent reste en bas à droite.

## Les règles d'interface

- Sur l'accueil, l'espace libre se partage entre le titre, le bouton, les maquettes et l'agent (`mesure()` dans `page.js`) : rien ne se touche, quelle que soit la taille d'écran.
- Rien ne défile. Sur téléphone, le doigt fait tourner les maquettes : la carte suit le doigt pixel pour pixel, dans son sens, d'où qu'il parte, et un petit coup suffit. Toucher la carte l'agrandit en plein écran ; glisser vers le bas ou toucher la croix la referme. Sur ordinateur, une maquette à la fois : molette, flèches, clic ou glisser.
- En plein écran, la maquette est une vraie page (`sites.js`), à la taille du téléphone. Elle part exactement de l'image du téléphone et grandit sans coupure (`enGrand()` et `taille()`). Un bouton passe au format ordinateur : l'image se couche, on tourne le téléphone pour la regarder. Si l'écran tourne aussi, elle prend tout l'écran.
- Le menu est petit et clair. Les croix sont petites, fines et grises, dans le coin de ce qu'elles ferment ; toucher à côté ferme aussi. Ouvrir le menu ne retourne pas le sablier.
- Les textes des maquettes restent fins : un titre d'environ 34 px, un seul bouton principal, une photo choisie pour le format en hauteur.
- Espacements sur une grille de 4 px. Arrondi extérieur = arrondi intérieur + marge : 32 = 24 + 8 pour l'agent, 30 = 22 + 8 pour le menu.
- Tout ce qui se touche fait au moins 44 px, même quand le dessin est plus petit.
- Une seule action, la même partout : « demander ma maquette », vers Instagram. Elle est sous chaque maquette, dans le menu et dans les trois panneaux.
- Une animation peut toujours être interrompue, et disparaît si le visiteur a demandé moins de mouvement.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page et ses styles |
| `assets/revue/page.js` | La mise en page, les gestes, les animations, la conversation, le menu |
| `assets/revue/sites.js` | Les maquettes du téléphone : une vraie page par commerce |
| `assets/revue/bot.js` | Ce que l'agent comprend : les mots-clés, dans les 8 langues |
| `assets/revue/textes.js` | Tout ce que la page et l'agent disent, dans les 8 langues |
| `assets/revue/sablier.js` | Le sablier en verre : dessin (WebGL), sable qui coule, retournement |
| `img/v/` | Les maquettes : `l` ordinateur, `s` ordinateur en petit, `t` téléphone (des captures des pages de `sites.js`), `h` les photos en hauteur de ces pages. `partage.jpg` est l'image montrée quand on envoie le lien |
| `mentions-legales.html`, `confidentialite.html` | Les pages légales, dans les 8 langues |

Ajouter une maquette : une ligne dans `M` (`page.js`), sa page dans `sites.js`, ses images dans `l`, `s`, `t` et `h`. Si une page de `sites.js` change, refaire sa capture dans `t`, sinon le téléphone et la page ne se ressemblent plus.

Les pages test ont été supprimées ; elles restent dans l'historique (commit `eb7e7b3`), avec l'ancien accueil. Seule la page glyphe est gardée : `test-glyphe.html` et sa version blanche. Une adresse qui n'existe plus ramène à l'accueil (`404.html`). Les images `img/dunes.webp`, `img/horloges.webp`, `img/c-*.webp` et `img/m/` viennent de ces essais : le site ne s'en sert plus, elles sont gardées au cas où.

Après une modification d'un script, augmenter le `?v=` de son adresse en bas de `index.html`, pour que les visiteurs reçoivent la nouvelle version.

## L'agent

Il répond avec des textes écrits à l'avance, dans le navigateur : rien n'est envoyé à un serveur. Dans une maquette, il joue l'agent du commerce affiché. S'il ne comprend pas, il le dit et propose Instagram.

Pour lui apprendre un sujet : ajouter ses mots-clés dans `bot.js`, puis sa réponse dans `textes.js`, pour chaque langue. Éviter les mots trop courants comme « client » ou « où », qui attirent toutes les questions.

**La vraie IA (dossier `worker/`), pas encore branchée.** Un petit serveur Cloudflare Worker qui appelle Workers AI, gratuit dans la limite quotidienne de Cloudflare. Il ne connaît que les faits écrits dans `worker/src/index.js` (`KNOWLEDGE`), ne donne jamais de prix et n'accepte que les appels venant du site (`ALLOWED_ORIGINS` dans `worker/wrangler.toml`).

Pour la brancher : dans `worker/`, lancer `npx wrangler login` puis `npx wrangler deploy`, et mettre l'adresse obtenue dans `IA`, en haut de `assets/revue/page.js`. Il faut alors corriger la page confidentialité, qui dit que rien n'est envoyé à un serveur. Si le serveur ne répond pas, l'agent reprend ses textes.
