/* Agent Sablio — contenu et parcours.
   Le moteur (assistant.js) n'est pas modifié : tout ce que dit l'agent est écrit ici.

   Deux façons de lui parler :
   1. le parcours guidé, qui prépare une demande complète ;
   2. les questions libres : le visiteur écrit ce qu'il veut, l'agent cherche la
      réponse dans la base ci-dessous (SAVOIR) et, s'il ne trouve pas, il le dit
      et propose de transmettre. Il n'invente jamais.

   Aucune clé API, aucun appel réseau : tout tourne dans le navigateur. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Ce que l'agent sait
     ------------------------------------------------------------------ */

  var SAVOIR = [
    {
      sujet: 'agent',
      mots: ['agent', 'agentique', 'chatbot', 'bot', 'ia', 'intelligence artificielle', 'robot', 'assistant', 'automatique'],
      reponse: 'Un site agentique, c’est un site qui répond. L’agent renseigne vos clients, '
        + 'qualifie les demandes et pose les rendez-vous dans votre agenda, à toute heure.\n\n'
        + 'Il travaille sur VOS informations : vos produits, vos horaires, vos prix. '
        + 'Ce qu’il ignore, il ne l’invente pas — il vous le transmet.'
    },
    {
      sujet: 'prix',
      mots: ['prix', 'tarif', 'coute', 'cout', 'combien', 'budget', 'cher', 'euro', 'devis', 'payer'],
      reponse: 'C’est sur devis, et ce n’est pas une façon d’esquiver : le prix dépend de ce qu’il y a à faire, '
        + 'et je préfère ne pas vous lancer un chiffre au hasard.\n\n'
        + 'Ce que je peux vous dire : les quatre maquettes sont gratuites et sans engagement. '
        + 'Vous les voyez d’abord, le devis vient après, une fois qu’on s’est parlé.'
    },
    {
      sujet: 'maquettes',
      mots: ['maquette', 'maquettes', 'exemple', 'apercu', 'voir', 'proposition', 'quatre', '4'],
      reponse: 'Vous recevez quatre pages d’accueil vraiment différentes, faites pour votre commerce. '
        + 'Gratuites, sans prix, modifiables. Vous en gardez une, et on ne discute pas des trois autres.'
    },
    {
      sujet: 'delai',
      mots: ['delai', 'delais', 'temps', 'quand', 'combien de temps', 'rapide', 'semaine', 'duree', 'long'],
      reponse: 'Comptez environ deux semaines entre le premier échange et la mise en ligne, '
        + 'puis trente jours de réglages inclus — parce qu’un agent se corrige avec de vrais clients.'
    },
    {
      sujet: 'propriete',
      mots: ['proprietaire', 'propriete', 'appartient', 'acces', 'domaine', 'nom de domaine', 'garde', 'partir', 'resilier', 'quitter'],
      reponse: 'Tout est à votre nom dès le premier jour : le site, le nom de domaine, les accès '
        + 'et l’historique des conversations. Si vous partez, vous partez avec.'
    },
    {
      sujet: 'erreurs',
      mots: ['erreur', 'faux', 'invente', 'importe quoi', 'betise', 'raconte', 'fiable', 'confiance', 'controle', 'dangereux', 'risque', 'robot', 'se trompe', 'hallucine', 'mensonge'],
      reponse: 'C’est la première chose qu’on règle. L’agent ne travaille que sur les informations '
        + 'que vous lui donnez. En dehors de ce périmètre, il ne devine pas : il dit qu’il transmet, et il transmet.\n\n'
        + 'On lui apprend aussi ce qu’il n’a pas le droit de promettre.'
    },
    {
      sujet: 'reprendre',
      mots: ['reprendre', 'main', 'moi meme', 'moi-meme', 'repondre moi', 'desactiver', 'couper', 'arreter', 'controle'],
      reponse: 'L’agent mène la conversation jusqu’au bout, puis vous transmet la demande déjà remplie — '
        + 'c’est vous qui rappelez le client ensuite.\n\n'
        + 'Vous ne prenez pas sa place en cours de route, mais vous pouvez l’éteindre quand vous voulez : '
        + 'le site continue de tourner sans lui.'
    },
    {
      sujet: 'rendezvous',
      mots: ['rendez', 'rdv', 'agenda', 'calendrier', 'reservation', 'reserver', 'creneau', 'booking', 'planning', 'disponibilite'],
      reponse: 'Oui. L’agent peut proposer vos créneaux libres, bloquer une date et vous envoyer la demande '
        + 'déjà remplie. Il se branche sur l’agenda que vous utilisez déjà.'
    },
    {
      sujet: 'instagram',
      mots: ['instagram', 'insta', 'dm', 'message', 'reseaux', 'facebook', 'whatsapp'],
      reponse: 'L’agent peut aussi répondre dans vos messages Instagram, pas seulement sur le site. '
        + 'Vous nous trouvez d’ailleurs là-bas : @sablio.fr'
    },
    {
      sujet: 'site-existant',
      mots: ['deja un site', 'site actuel', 'mon site', 'refaire', 'renovation', 'greffer', 'ajouter', 'wordpress', 'wix', 'shopify'],
      reponse: 'Si votre site vous plaît, on n’y touche pas : on y greffe l’agent seul. '
        + 'S’il est à refaire, on repart des quatre maquettes.'
    },
    {
      sujet: 'photos',
      mots: ['photo', 'photos', 'image', 'logo', 'texte', 'contenu', 'redaction', 'ecrire'],
      reponse: 'On part de ce que vous avez, vos photos Instagram suffisent la plupart du temps. '
        + 'Pas de logo, pas de textes ? On s’en occupe.'
    },
    {
      sujet: 'suivi',
      mots: ['suivi', 'modification', 'modifications', 'modifier', 'changer', 'mise a jour', 'maintenance', 'abonnement', 'mensuel', 'par mois'],
      reponse: 'Il y a un suivi mensuel, facultatif : les conversations relues, l’agent corrigé, '
        + 'et le site qui bouge avec vous. Sans lui, le site reste le vôtre et continue de tourner.'
    },
    {
      sujet: 'references',
      mots: ['reference', 'references', 'travaux', 'realisation', 'realisations', 'portfolio', 'deja fait', 'exemple de site', 'temoignage', 'avis'],
      reponse: 'La référence que je peux nommer, c’est Sweet Délices, une pâtisserie : site et prise de commandes. '
        + 'Les autres sont sous accord de confidentialité, mais je peux vous les montrer de vive voix.'
    },
    {
      sujet: 'metier',
      mots: ['metier', 'commerce', 'restaurant', 'coiffeur', 'garage', 'artisan', 'traiteur', 'patisserie', 'salon', 'independant', 'auto entrepreneur'],
      reponse: 'On travaille avec des commerces et des indépendants : restauration, artisanat, beauté, auto, événementiel. '
        + 'Dites-moi votre activité, je vous dis tout de suite si ça colle.'
    },
    {
      sujet: 'zone',
      mots: ['ville', 'region', 'distance', 'deplacer', 'deplacement', 'rencontrer', 'physique', 'france', 'secteur', 'a distance'],
      reponse: 'Tout se fait à distance, par téléphone et par message — ça marche partout en France. '
        + 'Pas besoin de se déplacer pour avoir un bon site.'
    },
    {
      sujet: 'donnees',
      mots: ['donnee', 'donnees', 'rgpd', 'confidentiel', 'confidentialite', 'securite', 'stocke', 'privacy', 'revendu'],
      reponse: 'Les conversations restent les vôtres et vous y avez accès. '
        + 'On ne collecte que ce qui sert à vous répondre, et rien n’est revendu.'
    }
  ];

  var JE_NE_SAIS_PAS = 'Là, je préfère ne pas inventer : je n’ai pas la réponse sous la main.\n\n'
    + 'Je la transmets telle quelle et vous aurez une réponse de vive voix — c’est plus honnête qu’une approximation.';

  /* ------------------------------------------------------------------
     2. Trouver la bonne réponse à une question libre
     ------------------------------------------------------------------ */

  function sansAccents(s) {
    return String(s).toLowerCase()
      .replace(/[àâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[îï]/g, 'i')
      .replace(/[ôö]/g, 'o').replace(/[ùûü]/g, 'u').replace(/ç/g, 'c')
      .replace(/[’']/g, ' ')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function repondre(question) {
    var q = ' ' + sansAccents(question) + ' ';
    var meilleur = null;
    var meilleurScore = 0;

    for (var i = 0; i < SAVOIR.length; i++) {
      var score = 0;
      var mots = SAVOIR[i].mots;
      for (var j = 0; j < mots.length; j++) {
        var m = sansAccents(mots[j]);
        if (q.indexOf(' ' + m) !== -1) score += m.length > 4 ? 2 : 1;
      }
      if (score > meilleurScore) { meilleurScore = score; meilleur = SAVOIR[i]; }
    }

    if (!meilleur || meilleurScore < 2) return JE_NE_SAIS_PAS;
    return meilleur.reponse;
  }

  /* ------------------------------------------------------------------
     3. Le parcours
     ------------------------------------------------------------------ */

  var besoins = [
    { label: 'Un site avec un agent dedans', value: 'site' },
    { label: 'Un agent sur mon site actuel', value: 'agent' },
    { label: 'Je ne sais pas encore', value: 'flou' }
  ];

  var steps = [
    {
      id: 'accueil', type: 'message',
      say: 'Bonjour 👋 Je suis l’agent de Sablio — le même genre que celui qu’on installe chez vous.\n\n'
        + 'Posez-moi vos questions, ou laissez-moi préparer votre demande en deux minutes.',
      next: 'depart'
    },
    {
      id: 'depart', key: 'depart', type: 'choices',
      say: 'Par quoi on commence ?',
      choices: [
        { label: 'J’ai une question', value: 'question', next: 'question', main: true },
        { label: 'Parler de mon projet', value: 'projet', next: 'besoin' },
        { label: 'Voir les quatre maquettes', value: 'maquettes', next: 'besoin' }
      ]
    },

    /* ---- Questions libres ---- */
    {
      id: 'question', key: 'question', type: 'text',
      say: 'Allez-y, écrivez-la comme elle vient.',
      placeholder: 'Ex. : est-ce qu’il gère les réservations ?',
      validate: function (v) {
        return sansAccents(v).length < 4 ? 'Quelques mots de plus, pour que je comprenne.' : null;
      },
      next: 'reponse'
    },
    {
      id: 'reponse', key: 'apres_reponse', type: 'choices',
      say: function (a) { return repondre(a.question); },
      choices: [
        { label: 'Une autre question', value: 'autre', next: 'question' },
        { label: 'Parler de mon projet', value: 'projet', next: 'besoin', main: true },
        { label: 'C’est bon, merci', value: 'fin', next: 'au_revoir' }
      ]
    },
    {
      id: 'au_revoir', type: 'message',
      say: 'Avec plaisir. Revenez quand vous voulez, ou écrivez-nous sur Instagram : @sablio.fr',
      next: null
    },

    /* ---- Qualification ---- */
    {
      id: 'besoin', key: 'besoin', type: 'choices',
      say: 'C’est pour quoi ?',
      choices: besoins,
      next: 'activite'
    },
    {
      id: 'activite', key: 'activite', type: 'text',
      say: 'Quelle est votre activité, et dans quelle ville ?',
      placeholder: 'Ex. : pâtisserie à Melun',
      validate: function (v) { return v.length < 3 ? 'En quelques mots, ça suffit.' : null; },
      next: 'existant'
    },
    {
      id: 'existant', key: 'existant', type: 'choices',
      say: 'Avez-vous déjà quelque chose en ligne ?',
      choices: [
        { label: 'Un site', value: 'un site' },
        { label: 'Seulement Instagram', value: 'Instagram seulement' },
        { label: 'Rien du tout', value: 'rien' }
      ],
      next: 'charge'
    },
    {
      id: 'charge', key: 'charge', type: 'choices',
      say: 'Et qu’est-ce qui vous prend le plus de temps aujourd’hui ?',
      choices: [
        { label: 'Répondre aux mêmes questions', value: 'questions répétitives' },
        { label: 'Caler les rendez-vous', value: 'prise de rendez-vous' },
        { label: 'Les devis', value: 'devis' },
        { label: 'Rien de précis', value: 'rien de précis' }
      ],
      next: 'maquettes_gratuites'
    },
    {
      id: 'maquettes_gratuites', type: 'message',
      say: 'Très clair. Voilà ce qui se passe ensuite : vous recevez quatre pages d’accueil, '
        + 'gratuites et sans prix. Vous en gardez une, et on parle d’argent seulement après.',
      next: 'prenom'
    },
    {
      id: 'prenom', key: 'prenom', type: 'text',
      say: 'À quel nom ?',
      placeholder: 'Votre prénom',
      validate: function (v) { return v.length < 2 ? 'Votre prénom, simplement.' : null; },
      next: 'contact'
    },
    {
      id: 'contact', key: 'contact', type: 'tel',
      say: 'Et un numéro ou un compte Instagram pour vous répondre ?',
      placeholder: '06 12 34 56 78 ou @moncompte',
      note: 'Utilisé uniquement pour répondre à votre demande.',
      validate: function (v) {
        var tel = v.replace(/[\s.\-()]/g, '');
        if (/^@?[A-Za-z0-9._]{3,30}$/.test(v) && !/^\+?\d+$/.test(tel)) return null;
        if (/^(\+33|0)\d{9}$/.test(tel)) return null;
        if (/^\+\d{9,14}$/.test(tel)) return null;
        return 'Un numéro de téléphone, ou votre @ Instagram.';
      },
      next: null
    }
  ];

  var NOMS = {
    site: 'Site avec agent',
    agent: 'Agent sur site existant',
    flou: 'À définir'
  };

  /* ------------------------------------------------------------------
     4. Mise en route
     ------------------------------------------------------------------ */

  window.Assistant.init({
    name: 'Sablio',
    monogram: 'S',
    monogramDot: true,
    tagline: 'Agent · répond tout de suite',
    launcher: 'Une question ?',
    delay: 480,

    theme: {
      font: '"Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
      accent: '#8A6212',
      onAccent: '#FFFBF2',
      bg: '#FFFFFF',
      fg: '#141210',
      muted: '#6E675E',
      line: 'rgba(20,18,16,.14)',
      soft: 'rgba(20,18,16,.05)',
      glass: 'rgba(255,255,255,.92)',
      glassLight: 'rgba(255,255,255,.78)'
    },

    steps: steps,

    closing: function (a) {
      var t = 'C’est noté, {{prenom}}, merci.';
      if (a.besoin === 'site' || a.besoin === 'flou') {
        t += ' Vous recevrez vos quatre maquettes gratuites : vous déciderez après les avoir vues.';
      } else if (a.besoin === 'agent') {
        t += ' On vous montrera d’abord un agent qui tourne avec votre activité, avant toute décision.';
      }
      return t + '\n\nPour que la demande arrive tout de suite, envoyez-la : le message est déjà prêt.';
    },

    /* Rien ne part sans le visiteur : il garde la main jusqu'au bout. */
    handoff: [
      {
        kind: 'instagram',
        label: 'Envoyer sur Instagram',
        url: 'https://ig.me/m/sablio.fr',
        message: 'Bonjour, j’ai rempli l’agent sur votre site.\n\n'
          + 'Prénom : {{prenom}}\nActivité : {{activite}}\nBesoin : {{besoin_nom}}\n'
          + 'Déjà en ligne : {{existant}}\nCe qui prend du temps : {{charge}}\nContact : {{contact}}',
        note: 'Le bouton Instagram copie votre message : il ne reste qu’à le coller et l’envoyer.'
      }
    ],

    onLead: function (lead) {
      lead.reponses.besoin_nom = NOMS[lead.reponses.besoin] || lead.reponses.besoin || 'Question';
    }
  });

  /* Les boutons « Parler à l'agent » de la page ouvrent le même panneau. */
  document.addEventListener('click', function (e) {
    var cible = e.target.closest ? e.target.closest('[data-agent]') : null;
    if (!cible) return;
    e.preventDefault();
    if (window.__msb) window.__msb.open();
  });
})();
