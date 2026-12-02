# Sablio

Site vitrine de **Sablio**, studio de sites web agentiques pour les commerces et les indépendants.

Un site statique, sans dépendance ni outil de build : deux fichiers suffisent.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page entière, structure et contenu |
| `styles.css` | Toute la mise en forme, y compris le sablier animé |
| `assets/sable.js` | La tempête de sable : canvas, grains, rafale |
| `assets/motion.js` | Le menu plein écran et les apparitions au défilement |
| `assets/assistant.js` | Le moteur du widget, repris tel quel de Mon Site Studio |
| `assets/assistant-sablio.js` | Tout ce que l'agent dit et sait, et son parcours |

## L'agent

Le moteur vient de Mon Site Studio et n'a pas été modifié : il est piloté entièrement par la configuration. Seul `assistant-sablio.js` est propre à Sablio — thème clair, parcours Sablio, et une base de connaissances.

Il répond de deux façons :

1. **Le parcours guidé** — activité, ville, ce qui est déjà en ligne, ce qui prend du temps, prénom, contact. À la fin, le message part sur Instagram, prêt à coller. Rien n'est envoyé sans le visiteur.
2. **Les questions libres** — le visiteur écrit ce qu'il veut. L'agent cherche dans `SAVOIR` (quinze sujets : l'agent, les prix, les délais, les maquettes, la propriété, les erreurs, les rendez-vous, Instagram, un site existant, les photos, le suivi, les références, les métiers, la zone, les données) et répond avec les mots du site.

**S'il ne trouve pas, il le dit.** Il ne devine jamais : il annonce qu'il transmet la question telle quelle. C'est la même règle que celle qu'on vend aux clients.

Aucune clé API, aucun appel réseau, rien à héberger : tout tourne dans le navigateur. Pour passer plus tard à de vraies réponses génératives, il faudra un petit service côté serveur (Cloudflare Worker ou fonction Vercel) qui garde la clé cachée — impossible à faire proprement sur une page statique, où la clé serait lisible par tout le monde.

Pour enrichir les réponses : ajouter une entrée dans `SAVOIR`, avec ses mots-clés. Éviter les mots trop courants comme « client » ou « où », qui attirent à eux toutes les questions.

## L'identité

Toute la palette est **relevée au compte-gouttes sur `img/sablier.jpg`**, la photo du sablier. Le fond de la page est celui du fond de la photo, et les trois étages du sable sont ceux de l'objet. C'est pour cela que l'image se pose dans la page sans découpe ni détourage.

| Rôle | Valeur | Relevé sur |
|---|---|---|
| Papier | `#ECE6DA` | le fond de la photo |
| Encre | `#1A1713` | — |
| Gris | `#6B6256` | — |
| Sable, surface | `#E8C26A` | le cône de la chambre haute, remonté en luminosité |
| Sable, cœur | `#C08A2E` | le monticule du bas, remonté en luminosité |
| Sable, fond | `#7A4F18` | la base du monticule, remontée en luminosité |
| Laiton | `#946D38` | la monture basse |
| Accent texte | `#6E5026` | — |

Les boutons sont noirs. La couleur ne sert qu'au sable, à la lueur derrière les titres et à un mot par grand titre.

### Typographie

**Une seule famille : Schibsted Grotesk.** Ce qui fait le haut de gamme n'est pas un caractère exotique — un serif à fort contraste a été essayé et jugé bizarre — mais la retenue : graisse 500, très grande taille, interlettrage resserré à −4,2 %, et beaucoup de vide autour.

**L'accent des titres est un aplat de couleur, jamais un dégradé** (`#8A5C1C`). Un dégradé appliqué au texte via `background-clip: text` partait en rouge sombre illisible dès qu'un navigateur forçait son mode sombre : le texte n'a alors plus de couleur propre, il est rempli par une image de fond, et l'inversion la massacre. Un aplat survit à n'importe quelle inversion.

## Les deux sabliers

Il y en a deux, et chacun fait ce que l'autre ne sait pas faire.

1. **Le dessin est le logo**, en haut à gauche du bandeau, et c'est aussi lui qui ouvre la page en grand dans le hero. Le sable descend d'une chambre à l'autre sur huit secondes, les trois étages de teinte dérivent sur 4, 5 et 6 secondes — trois durées qui ne se resynchronisent jamais — puis le verre bascule avec sa propre courbe d'accélération et ça recommence. Le favicon, `img/marque.svg`, est le même dessin figé : vectoriel, donc net à toutes les tailles.
2. **La photo sert de vitrine**, pas de logo : `img/sablier.jpg` part en `og:image` quand on colle le lien, et `img/marque-180.png` sert d'icône iOS, la seule taille où un recadrage photo tienne encore.

### La tempête de sable (`assets/sable.js`)

Le CSS ne sait pas faire du sable. Après trois tentatives — niveau qui monte, verre qui se retourne, grains en SVG — la conclusion est nette : il faut des centaines d'objets indépendants, donc un canvas.

`.tempete` est un canvas **fixe derrière toute la page**, donc le sable accompagne la lecture d'un bout à l'autre du site. Jusqu'à 1 300 grains, chacun avec sa taille, sa masse, sa teinte et son opacité. Les gros tombent plus vite et le vent les emporte moins : c'est ce décalage qui donne la profondeur.

### Les dunes

Trois dunes de lumière traversent lentement, décalées dans le cycle pour qu'il y en ait toujours une en vue. Chacune **naît et meurt à zéro d'intensité** (enveloppe en sinus) : c'est ce qui supprime le saut qu'on voyait avant, quand la rafale arrivait à droite et resurgissait d'un coup à gauche. Elles sont bien plus larges que hautes — une dune, pas un éclair — et le cycle est passé de 7,6 à 30 secondes.

Elles sont en CSS, déplacées par `transform` depuis `--n1x`, `--n2x`, `--n3x` : le compositeur travaille, pas le processeur. Les grains sont plus denses et plus vifs sous la dune la plus proche.

**Il n'y a plus aucune lueur fixe.** Il en restait une, ancrée en haut du hero, qui ne bougeait pas pendant que les dunes passaient dessous.

Le canvas publie deux variables que la feuille de style consomme :

| Variable | Ce qu'elle porte | Qui la suit |
|---|---|---|
| `--vent` | la position de la rafale, de 0 à 100 | `.halo-vent`, par `transform` |
| `--sable-vif` | la teinte du moment | le mot fort des titres (`h1 em`) |

C'est par là que **le mot « dormez » suit la tempête** : sa couleur est celle que le canvas vient de publier. Un aplat, pas un dégradé — voir le piège du mode sombre forcé plus bas.

Quatre choix de performance, à ne pas défaire :

- Les grains sont des `fillRect`, pas des arcs. À deux pixels l'œil ne voit pas la différence, et un tracé d'arc coûte bien plus cher.
- Ils sont rangés par **seaux de teinte × opacité** (6 × 8). Dessinés un par un, c'étaient deux changements d'état par grain, soit 2 600 par image.
- La nappe chaude est en CSS (`.halo-vent`), déplacée par `transform`. Un dégradé radial plein écran redessiné à chaque image coûtait très cher pour un résultat identique.
- `devicePixelRatio` plafonné à 1,5, et rien ne tourne quand l'onglet est en arrière-plan.

Les tons foncés reviennent deux fois dans la palette : sur un papier clair, le doré pâle disparaît.

### Le sablier

Il ne vit plus que dans le bandeau, **en haut à gauche**, et il y est figé. À 23 px, un grain qui tombe n'est qu'un point sale ; le mouvement du sable, c'est la tempête qui le porte.

### Le menu

Deux traits qui se croisent en X, puis un panneau **plein écran** avec la page floutée derrière (`backdrop-filter`) et les liens qui montent en cascade. Il ne paraît que sous 560 px.

Trois pièges résolus au passage, à ne pas réintroduire :

- Masquer seulement les liens laissait `.navigation` comme élément flex vide, et le burger passait à la ligne. C'est la **navigation entière** qu'on masque.
- Le bandeau porte `z-index: 90`, au-dessus du panneau : sans ça le burger passe dessous et on ne peut plus refermer ce qu'on vient d'ouvrir.
- **Pas de verrou de défilement sur `body`.** Le passer en `overflow: hidden` en fait un conteneur de défilement dimensionné par la vague de 190 vw, et le bandeau centré par `margin: 0 auto` se décalait de 146 px hors écran. Le panneau couvre tout, il n'y a rien à verrouiller.

### Ce que l'agent sait faire, et ne sait pas faire

**Il ne se laisse pas interrompre en cours de conversation.** Il la mène jusqu'au bout, puis transmet la demande déjà remplie ; c'est le commerçant qui rappelle ensuite. On peut l'éteindre, pas prendre sa place en direct.

Le site a un temps affirmé le contraire — « vous reprenez la main quand vous voulez, l'agent se tait » — dans la FAQ **et** dans la base de l'agent. C'était faux et c'est corrigé aux deux endroits. Toute promesse ajoutée ici doit être vérifiable.

### Le sable dans l'interface

Le sable ne reste pas en fond, il se retrouve dans les gestes :

- **Les boutons se remplissent par le bas.** Le haut du dégradé s'efface, donc la crête n'est pas une ligne nette qui remonte mais un tas qui s'amoncelle, et la courbe part vite puis se pose.
- **Les cartes de prestation prennent le sable au survol** : un voile doré monte, le filet passe à l'or, le titre se réchauffe.
- **Le mot fort des titres dérive** du brun profond à l'or clair, au rythme publié par le canvas.
- **La souris creuse le sable** : chaque grain garde en mémoire son écart (`ex`, `ey`), qui se résorbe à 6 % par image. Le creux reste donc ouvert un instant après le passage, au lieu de se refermer d'un coup. Le curseur repousse aussi les dunes, plus mollement, et traîne derrière lui une tache claire qui le suit avec du retard — c'est ce retard qui fait la traîne.
- **Les étapes de la méthode** portent un grand chiffre de sable, et leur filet se remplit d'or au survol.

### La mise en page

- Le bandeau est **pleine largeur**, pas dans la colonne : sur un grand écran le logo se retrouvait à 360 px du bord.
- **Le hero suit la composition de monsite.studio** : bloc calé à gauche avec une vraie marge (80 px sur grand écran, pas collé au bord), **centré en hauteur**, et tenu dans la moitié de la largeur — 40 % en pratique, donc 860 px de vide à droite. Titre, filet, sous-titre, puis deux actions : une pilule pleine et un lien souligné.

  Trois états ont été essayés avant celui-ci : centré (page de téléphone agrandie), collé au bord gauche (sans air), et un quadrillage de trois sur trois dont le bloc occupait la rangée basse (trop bas, et trois rangées égales imposaient 1 400 px de hauteur à la grille). Celui-ci est le bon.
- Dans la conversation, **le client écrit en blanc et l'agent dans le sable**. Les deux teintes d'avant étaient trop proches : on ne voyait plus qui parlait.
- **Aucun filet entre les sections.** C'est le vide qui les sépare ; les traits gris en travers revenaient à souligner chaque respiration.

### Les apparitions

Les titres et les blocs montent de 18 px en entrant dans l'écran, via un `IntersectionObserver`. La liste des blocs concernés est dans `motion.js`, pas en attributs dans le HTML.

Le masquage est conditionné à `html.anime`, posé par un script en ligne **avant le premier rendu** : sans JavaScript rien n'est masqué, et avec JavaScript il n'y a pas de clignotement.

### La vague

La nappe chaude ne fait pas que respirer : son dégradé **glisse latéralement** sur un cycle de cinq secondes (`@keyframes vague`), exactement le cycle de `teinte-coeur`. La couleur du fond ondule donc au même rythme que celle du sable dans le verre — c'est la même vague qui traverse les deux.

Deux contraintes qui expliquent le code : la nappe fait `190vw` de large pour que les extrémités transparentes du dégradé restent hors champ pendant qu'il glisse, et c'est `overflow-x: clip` sur `html` qui retient ce débordement — `hidden` créerait un conteneur de défilement.

Tout le mouvement est en CSS, dans `styles.css` (`@keyframes retourner`, `vider`, `remplir`, `teinte-surface`, `teinte-coeur`, `teinte-fond`, `couler`, `tomber`, `respire`).

## Trois pièges déjà rencontrés

- **La feuille de style en cache.** GitHub Pages sert `styles.css` avec `max-age=600` : après une mise en ligne, le navigateur prend le nouveau HTML mais garde l'ancienne CSS pendant dix minutes. Résultat vu en vrai : la police d'avant, l'accordéon affiché avec les triangles bruts du navigateur, le menu sans hiérarchie — et trois reproches sur un travail qui était déjà corrigé. D'où le `?v=4` sur `styles.css` et les deux scripts. **À incrémenter à chaque modification.**

- **Le mode sombre forcé.** Chrome sur Android assombrit d'office les pages qui ne déclarent rien : le papier devenait noir et le titre en dégradé virait au rouge illisible. Corrigé par `color-scheme: light` sur `:root` et `<meta name="color-scheme" content="light">`. Ne pas les retirer.
- **Un élément positionné remis dans le flux.** La règle d'empilement `body > .menu-mobile { position: relative }` l'emportait sur `.menu-mobile { position: fixed }` : le panneau reprenait sa place dans le flux et enfonçait le hero de 584 px sur téléphone. N'ajouter à cette règle que des blocs du flux — `header`, `main`, `footer`.
- **La lueur tranchée.** Un `overflow: hidden` sur `.hero` coupait la nappe au ras du bandeau et laissait une ligne horizontale en travers de l'écran. Elle doit pouvoir remonter derrière le bandeau ; c'est `overflow-x` sur `body` qui retient le débordement latéral.

L'animation s'arrête d'elle-même si le visiteur a demandé moins de mouvement dans son système (`prefers-reduced-motion`).

## À compléter avant la mise en ligne

Ces marques sont volontairement laissées dans le fichier :

*(Plus de prix sur le site : les trois prestations sont « sur devis » et « sur demande ». L'agent répond la même chose.)*

- `[TON EMAIL]` — l'adresse de contact, section finale
- `[TA VILLE]` — le pied de page
- Les deux vignettes « Sous accord de confidentialité » attendent de vraies captures
- Le logo définitif remplacera le sablier CSS quand il sera dessiné

Et **deux promesses à valider**, écrites sur le site et dans l'agent : « en ligne en deux semaines » et « trente jours de réglages inclus ». Elles sont tenables mais elles n'ont pas été décidées — à confirmer ou à corriger avant de démarcher.

## Mettre en ligne avec GitHub Pages

1. Dans le dépôt : **Settings → Pages**
2. *Source* : `Deploy from a branch`, branche `main`, dossier `/ (root)`
3. Le site sort sur `https://r9mzz.github.io/sablio/`

Pages demande un dépôt public, sauf compte Pro. Pour brancher `sablio.com` ensuite, ajouter un fichier `CNAME` contenant le domaine, et faire pointer le DNS vers GitHub.

## Vérifications faites

- Lisible à 375 px de large
- Aucune dépendance JavaScript
- Contrastes de texte conformes sur le fond clair
- Le mouvement respecte `prefers-reduced-motion`
