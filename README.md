# Sablio

Site vitrine de **Sablio**, studio d'agents ia pour les commerces et les indépendants.

Un site statique, sans outil de build. Version « épurée » du 2026-12-06 (l'ancienne version est sur la branche `sauvegarde-avant-2026-12-06`).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page entière : structure, styles, parallaxe souris, grains de sable, filet de sable du sablier, apparitions |
| `img/dunes.webp` | Le tableau des dunes au sablier, image de l'accueil |
| `assets/verre-liquide.js`, `assets/liquid-glass.js` | Le verre liquide discret des pastilles (Chrome, Edge, Samsung Internet) |
| `assets/assistant.js` | Le moteur du widget, repris tel quel de Mon Site Studio |
| `assets/assistant-sablio.js` | Tout ce que l'agent dit et sait, et son parcours |

Tout bouton marqué `data-agent` ouvre l'agent. Ajouter `#serif` à l'adresse affiche les titres en Cormorant Garamond pour comparer les polices.

## L'agent

Le moteur vient de Mon Site Studio et n'a pas été modifié : il est piloté entièrement par la configuration. Seul `assistant-sablio.js` est propre à Sablio — thème clair, parcours Sablio, et une base de connaissances.

Il répond de deux façons :

1. **Le parcours guidé** — activité, ville, ce qui est déjà en ligne, ce qui prend du temps, prénom, contact. À la fin, le message part sur Instagram, prêt à coller. Rien n'est envoyé sans le visiteur.
2. **Les questions libres** — le visiteur écrit ce qu'il veut. L'agent cherche dans `SAVOIR` (quinze sujets : l'agent, les prix, les délais, les maquettes, la propriété, les erreurs, les rendez-vous, Instagram, un site existant, les photos, le suivi, les références, les métiers, la zone, les données) et répond avec les mots du site.

**S'il ne trouve pas, il le dit.** Il ne devine jamais : il annonce qu'il transmet la question telle quelle. C'est la même règle que celle qu'on vend aux clients.

**La vraie IA (dossier `worker/`).** Les questions libres passent d'abord par un petit serveur Cloudflare Worker qui appelle Workers AI (Llama 3.3 70B, puis Llama 3.1 8B en secours), gratuit dans la limite quotidienne de Cloudflare. Il ne connaît que les faits écrits dans `worker/src/index.js` (`KNOWLEDGE`), ne donne jamais de prix, répond dans la langue du visiteur et garde les six derniers échanges. Il n'accepte que les appels venant du site (`ALLOWED_ORIGINS`) et limite chaque visiteur à 8 questions par minute.

Si le serveur ne répond pas, ou tant que `AGENT_URL` est vide dans `assistant-sablio.js`, l'agent retombe sur la base `SAVOIR`, sans IA.

Mettre en ligne : créer un compte Cloudflare (gratuit), puis dans `worker/` : `npx wrangler login` et `npx wrangler deploy`. Pour l’accueil, mettre l’adresse dans `IA` en haut de `assets/accueil.js` (source : Downloads/sablio-accueils). Copier l'adresse obtenue (`https://sablio-agent.<compte>.workers.dev`) dans `AGENT_URL`. Si le site change de domaine, l'ajouter à `ALLOWED_ORIGINS` dans `worker/wrangler.toml`.

Pour enrichir les réponses : ajouter une entrée dans `SAVOIR`, avec ses mots-clés. Éviter les mots trop courants comme « client » ou « où », qui attirent à eux toutes les questions.

