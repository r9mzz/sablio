# Sablio

Site vitrine de **Sablio**, studio de sites web agentiques pour les commerces et les indépendants.

Un site statique, sans dépendance ni outil de build : deux fichiers suffisent.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page entière, structure et contenu |
| `styles.css` | Toute la mise en forme, y compris le sablier animé |

## L'identité

- **Fond** blanc chaud `#F7F5F1`, **encre** `#141210`, **gris** `#6E675E`
- **Une seule couleur : le sable.** Doré clair `#EFD08A` en surface, or `#C99A2E`, bronze `#8A6212` en profondeur. Pour le texte, `#7E5E12`, qui passe les contrastes sur le fond clair.
- Les boutons sont noirs. La couleur ne sert qu'au sable du logo, à la lueur derrière les titres et à un mot par grand titre.
- **Une seule famille** : Schibsted Grotesk, en 800 pour les titres et 500 pour le reste.

## Le logo

Le sablier coule en continu : le sable descend d'une chambre à l'autre sur huit secondes, sa teinte dérive du doré au bronze, puis le sablier se retourne et recommence. Tout est en CSS, dans `styles.css` (`@keyframes retourner`, `vider`, `remplir`, `teinte-surface`, `teinte-fond`, `couler`).

L'animation s'arrête d'elle-même si le visiteur a demandé moins de mouvement dans son système (`prefers-reduced-motion`).

## À compléter avant la mise en ligne

Ces marques sont volontairement laissées dans le fichier :

- `[PRIX]` — les trois tarifs, section Tarifs
- `[TON EMAIL]` — l'adresse de contact, section finale
- `[TA VILLE]` — le pied de page
- Les deux vignettes « Sous accord de confidentialité » attendent de vraies captures
- Le logo définitif remplacera le sablier CSS quand il sera dessiné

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
