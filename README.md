# Maison Sablio

Site de **Maison Sablio** : des sites pour les commerces, avec un agent qui répond aux clients.

En ligne : https://r9mzz.github.io/sablio/ (GitHub Pages, branche `main`). Site statique, sans outil de build : on modifie les fichiers directement.

## L'idée

Une page claire, en noir et blanc, qui tient sur un seul écran : le titre, les maquettes, l'agent. La seule couleur est la maquette qu'on regarde. Le vide prend la plus grande part : quand on hésite, on fait plus petit.

L'agent, c'est le sablier. Il est posé dans son bloc, en verre, avec du sable noir. La démonstration est une conversation : la question d'un client arrive à droite (« un client »), le sablier se retourne et le sable coule, trois points, puis la réponse à gauche (`raconte()` et `echange()` dans `page.js`). Le logo tourne avec lui. Toucher le sablier lance la question suivante. La démonstration s'arrête dès que le visiteur parle à l'agent, ou après dix questions.

Une maquette s'ouvre toujours en format ordinateur ; un bouton la montre en téléphone, c'est la même carte qui se resserre. « Toutes les maquettes » les présente d'un coup d'œil, avec une dernière place libre : « et la vôtre ? ».

## Les règles d'interface

- `mesure()`, dans `page.js`, décide de toutes les tailles. Sur l'accueil, l'espace libre se partage entre le titre, le bouton, les maquettes et l'agent : rien ne se touche, quelle que soit la taille d'écran. Repères sur un téléphone de 384 px : marge 20, titre 27, texte 15, boutons dessinés sur 40, maquette de l'accueil 220 de large.
- Rien ne défile, sauf la vue d'ensemble, qu'on ouvre avec son bouton ou depuis le menu. Sur téléphone, le doigt fait tourner les maquettes : la carte suit le doigt pixel pour pixel, dans son sens, d'où qu'il parte, et un petit coup suffit. Toucher la carte l'agrandit ; la retoucher, glisser vers le bas ou toucher la croix la repose. Sur ordinateur, une maquette à la fois : molette, flèches, clic ou glisser.
- En grand sur téléphone : en format ordinateur, l'image se couche et remplit l'écran, on tourne le téléphone pour la regarder ; en format téléphone, c'est une vraie page (`sites.js`) à la taille de l'écran, qui part exactement de l'image et grandit sans coupure (`enGrand()` et `taille()`).
- Le bouton retour du téléphone ne ferme qu'un étage à la fois : la maquette en grand, la vue d'ensemble, puis la galerie. Il ne quitte jamais le site.
- La conversation prend juste la place de ce qui s'est dit. Elle ne couvre ni le titre ni la maquette ; ce qu'elle toucherait s'efface.
- Le menu est petit et clair. Les croix sont petites, fines et grises, dans le coin de ce qu'elles ferment ; toucher à côté ferme aussi. Ouvrir le menu ne retourne pas le sablier.
- Les textes des maquettes restent fins : un titre d'environ 34 px, un seul bouton principal, une photo choisie pour le format en hauteur.
- Espacements sur une grille de 4 px. Arrondi extérieur = arrondi intérieur + marge : 30 = 22 + 8 pour l'agent, 28 = 22 + 6 pour le menu du téléphone.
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
