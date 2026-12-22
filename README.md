# Maison Sablio

Site de **Maison Sablio** : des sites pour les commerces, avec un agent qui répond aux clients.

En ligne : https://r9mzz.github.io/sablio/ (GitHub Pages, branche `main`). Site statique, sans outil de build : on modifie les fichiers directement.

## L'idée

Toute la page est un sablier. Il se voit en entier, sur tous les écrans : le titre et le bouton sont dans l'ampoule du haut, les maquettes dans celle du bas, l'agent porte le socle. Le sable est écrit avec les questions que posent les clients. Tout est en noir et blanc : la seule couleur est la maquette qu'on regarde.

## Les règles d'interface

- Sur l'accueil, l'espace libre se partage entre le titre, le bouton, les maquettes et l'agent (`mesure()` dans `page.js`) : rien ne se touche, quelle que soit la taille d'écran.
- Sur téléphone, la page défile normalement : les maquettes se suivent sous le sablier, une par largeur d'écran, en couleur quand on les regarde. Le pouce peut partir de n'importe où, même de l'agent. Sur ordinateur, une maquette à la fois : molette, flèches, clic ou glisser.
- Le menu est petit et clair. Les croix sont petites, fines et grises, dans le coin de ce qu'elles ferment ; toucher à côté ferme aussi. Ouvrir le menu ne retourne pas le sablier.
- Espacements sur une grille de 4 px. Arrondi extérieur = arrondi intérieur + marge : 32 = 24 + 8 pour l'agent, 30 = 22 + 8 pour le menu.
- Tout ce qui se touche fait au moins 44 px, même quand le dessin est plus petit.
- Une seule action, la même partout : « demander ma maquette », vers Instagram. Elle est dans la galerie, le menu et les trois panneaux.
- Une animation peut toujours être interrompue, et disparaît si le visiteur a demandé moins de mouvement.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page et ses styles |
| `assets/revue/page.js` | La mise en page, les animations, les maquettes, la conversation, le menu |
| `assets/revue/bot.js` | Ce que l'agent comprend : les mots-clés, dans les 8 langues |
| `assets/revue/textes.js` | Tout ce que la page et l'agent disent, dans les 8 langues |
| `assets/revue/fond.js` | Le sablier en caractères (WebGL) |
| `img/v/` | Les maquettes : `l` ordinateur, `s` ordinateur en petit, `t` téléphone, `g` téléphone à écran dense |
| `mentions-legales.html`, `confidentialite.html` | Les pages légales, dans les 8 langues |

Les fichiers `test-*.html` et `essai-ascii.html` sont d'anciens essais. Ils utilisent les autres scripts du dossier `assets/`.

Après une modification d'un script, augmenter le `?v=` de son adresse en bas de `index.html`, pour que les visiteurs reçoivent la nouvelle version.

## L'agent

Il répond avec des textes écrits à l'avance, dans le navigateur : rien n'est envoyé à un serveur. Dans une maquette, il joue l'agent du commerce affiché. S'il ne comprend pas, il le dit et propose Instagram.

Pour lui apprendre un sujet : ajouter ses mots-clés dans `bot.js`, puis sa réponse dans `textes.js`, pour chaque langue. Éviter les mots trop courants comme « client » ou « où », qui attirent toutes les questions.

**La vraie IA (dossier `worker/`), pas encore branchée.** Un petit serveur Cloudflare Worker qui appelle Workers AI, gratuit dans la limite quotidienne de Cloudflare. Il ne connaît que les faits écrits dans `worker/src/index.js` (`KNOWLEDGE`), ne donne jamais de prix et n'accepte que les appels venant du site (`ALLOWED_ORIGINS` dans `worker/wrangler.toml`).

Pour la brancher : dans `worker/`, lancer `npx wrangler login` puis `npx wrangler deploy`, et mettre l'adresse obtenue dans `IA`, en haut de `assets/revue/page.js`. Il faut alors corriger la page confidentialité, qui dit que rien n'est envoyé à un serveur. Si le serveur ne répond pas, l'agent reprend ses textes.
