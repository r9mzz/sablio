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

  var EN = window.LANG && window.LANG !== 'fr';
  function t(fr, en) { return EN ? en : fr; }

  if (!EN) {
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

  }
  if (EN) {
  var SAVOIR = [
    { sujet: 'agent', mots: ['agent', 'agents', 'chatbot', 'bot', 'ai', 'artificial', 'robot', 'assistant', 'automatic', 'autonomous'],
      reponse: 'An agent is a website that answers back. It informs your clients, sorts their requests and books appointments in your calendar, at any hour.\n\n'
        + 'It works on YOUR information: your products, your hours, your prices. What it does not know, it does not make up — it passes it on to you.' },
    { sujet: 'prix', mots: ['price', 'prices', 'cost', 'costs', 'how much', 'budget', 'expensive', 'quote', 'pay', 'pricing'],
      reponse: 'It is a custom quote, and that is not a way to dodge: the price depends on what there is to do, and I would rather not throw a random number at you.\n\n'
        + 'What I can tell you: the first mockups are free and with no commitment. You see them first, the quote comes after we have talked.' },
    { sujet: 'maquettes', mots: ['mockup', 'mockups', 'example', 'examples', 'preview', 'design', 'proposal', 'see'],
      reponse: 'You get several homepages that are genuinely different, made for your business. Free, no price attached, editable. You keep one, no hard feelings about the others.' },
    { sujet: 'delai', mots: ['time', 'when', 'how long', 'fast', 'quick', 'week', 'weeks', 'delay', 'deadline'],
      reponse: 'Usually about two weeks between our first exchange and going live, then a month of fine-tuning included — an agent gets better with real clients.' },
    { sujet: 'propriete', mots: ['own', 'owner', 'ownership', 'access', 'domain', 'leave', 'cancel', 'quit', 'mine'],
      reponse: 'Everything is in your name from day one: the website, the domain, the access and the conversation history. If you leave, you leave with it.' },
    { sujet: 'erreurs', mots: ['mistake', 'wrong', 'invent', 'nonsense', 'reliable', 'trust', 'control', 'dangerous', 'risk', 'hallucinate', 'lie'],
      reponse: 'That is the first thing we set up. The agent only works with the information you give it. Outside of that, it does not guess: it says it will pass the question on, and it does.\n\n'
        + 'We also teach it what it is not allowed to promise.' },
    { sujet: 'rendezvous', mots: ['appointment', 'appointments', 'calendar', 'booking', 'book', 'reservation', 'slot', 'schedule', 'availability'],
      reponse: 'Yes. The agent can offer your free slots, hold a date and send you the request already filled in. It connects to the calendar you already use.' },
    { sujet: 'instagram', mots: ['instagram', 'insta', 'dm', 'dms', 'message', 'social', 'facebook', 'whatsapp'],
      reponse: 'The agent can also reply in your Instagram and WhatsApp messages, not only on your website. You can find us there too: @sablio.fr' },
    { sujet: 'site-existant', mots: ['already have', 'current site', 'my website', 'my site', 'redo', 'redesign', 'add', 'wordpress', 'wix', 'shopify', 'squarespace'],
      reponse: 'If you like your website, we leave it alone and simply add the agent. If it needs redoing, we start from fresh mockups.' },
    { sujet: 'langues', mots: ['language', 'languages', 'english', 'french', 'spanish', 'german', 'italian', 'translate', 'international', 'country'],
      reponse: 'Yes, we work internationally. Your website and your agent can speak several languages, and the agent answers each client in their own.' },
    { sujet: 'photos', mots: ['photo', 'photos', 'picture', 'image', 'logo', 'text', 'content', 'copy', 'writing'],
      reponse: 'We start from what you have — your Instagram photos are usually enough. No logo, no copy? We take care of it.' },
    { sujet: 'zone', mots: ['city', 'where', 'location', 'meet', 'remote', 'distance', 'travel'],
      reponse: 'Everything happens remotely, by message. It works wherever you are.' },
    { sujet: 'donnees', mots: ['data', 'gdpr', 'privacy', 'private', 'security', 'stored', 'sold', 'confidential'],
      reponse: 'Conversations stay yours and you have access to them. We only collect what is needed to answer you, and nothing is sold.' }
  ];

  var JE_NE_SAIS_PAS = 'I would rather not make something up: I do not have that answer at hand.\n\n'
    + 'I will pass it on as it is and you will get a real answer — more honest than a guess.';

  }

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
    { label: t('Un site avec un agent dedans', 'A website with an agent inside'), value: 'site' },
    { label: t('Un agent sur mon site actuel', 'An agent on my current website'), value: 'agent' },
    { label: t('Je ne sais pas encore', 'I am not sure yet'), value: 'flou' }
  ];

  var steps = [
    {
      id: 'accueil', type: 'message',
      say: t('Bonjour 👋 Je suis l’agent de Sablio — le même genre que celui qu’on installe chez vous.\n\n'
        + 'Posez-moi vos questions, ou laissez-moi préparer votre demande en deux minutes.', 'Hello 👋 I am Sablio’s agent — the same kind we set up for our clients.\n\n'
        + 'Ask me anything, or let me prepare your request in two minutes.'),
      next: 'depart'
    },
    {
      id: 'depart', key: 'depart', type: 'choices',
      say: t('Par quoi on commence ?', 'Where shall we start?'),
      choices: [
        { label: t('J’ai une question', 'I have a question'), value: 'question', next: 'question', main: true },
        { label: t('Parler de mon projet', 'Talk about my project'), value: 'projet', next: 'besoin' },
        { label: t('Les maquettes gratuites', 'The free mockups'), value: 'maquettes', next: 'besoin' }
      ]
    },

    /* ---- Questions libres ---- */
    {
      id: 'question', key: 'question', type: 'text',
      say: t('Allez-y, écrivez-la comme elle vient.', 'Go ahead, write it however it comes.'),
      placeholder: t('Ex. : est-ce qu’il gère les réservations ?', 'E.g. can it handle bookings?'),
      validate: function (v) {
        return sansAccents(v).length < 4 ? t('Quelques mots de plus, pour que je comprenne.', 'A few more words, so I understand.') : null;
      },
      next: 'reponse'
    },
    {
      id: 'reponse', key: 'apres_reponse', type: 'choices',
      say: function (a) { return repondre(a.question); },
      choices: [
        { label: t('Une autre question', 'Another question'), value: 'autre', next: 'question' },
        { label: t('Parler de mon projet', 'Talk about my project'), value: 'projet', next: 'besoin', main: true },
        { label: t('C’est bon, merci', 'All good, thanks'), value: 'fin', next: 'au_revoir' }
      ]
    },
    {
      id: 'au_revoir', type: 'message',
      say: t('Avec plaisir. Revenez quand vous voulez, ou écrivez-nous sur Instagram : @sablio.fr', 'My pleasure. Come back anytime, or message us on Instagram: @sablio.fr'),
      next: null
    },

    /* ---- Qualification ---- */
    {
      id: 'besoin', key: 'besoin', type: 'choices',
      say: t('C’est pour quoi ?', 'What is it for?'),
      choices: besoins,
      next: 'activite'
    },
    {
      id: 'activite', key: 'activite', type: 'text',
      say: t('Quelle est votre activité, et dans quelle ville ?', 'What is your business, and in which city?'),
      placeholder: t('Ex. : pâtisserie à Melun', 'E.g. bakery in Manchester'),
      validate: function (v) { return v.length < 3 ? t('En quelques mots, ça suffit.', 'A few words is enough.') : null; },
      next: 'existant'
    },
    {
      id: 'existant', key: 'existant', type: 'choices',
      say: t('Avez-vous déjà quelque chose en ligne ?', 'Do you already have something online?'),
      choices: [
        { label: t('Un site', 'A website'), value: 'un site' },
        { label: t('Seulement Instagram', 'Only Instagram'), value: 'Instagram seulement' },
        { label: t('Rien du tout', 'Nothing at all'), value: 'rien' }
      ],
      next: 'charge'
    },
    {
      id: 'charge', key: 'charge', type: 'choices',
      say: t('Et qu’est-ce qui vous prend le plus de temps aujourd’hui ?', 'And what takes up most of your time today?'),
      choices: [
        { label: t('Répondre aux mêmes questions', 'Answering the same questions'), value: 'questions répétitives' },
        { label: t('Caler les rendez-vous', 'Scheduling appointments'), value: 'prise de rendez-vous' },
        { label: t('Les devis', 'Quotes'), value: 'devis' },
        { label: t('Rien de précis', 'Nothing specific'), value: 'rien de précis' }
      ],
      next: 'maquettes_gratuites'
    },
    {
      id: 'maquettes_gratuites', type: 'message',
      say: t('Très clair. Voilà ce qui se passe ensuite : vous recevez quatre pages d’accueil, '
        + 'gratuites et sans prix. Vous en gardez une, et on parle d’argent seulement après.', 'Very clear. Here is what happens next: you receive several homepages, '
        + 'free and with no price attached. You keep one, and we only talk money after that.'),
      next: 'prenom'
    },
    {
      id: 'prenom', key: 'prenom', type: 'text',
      say: t('À quel nom ?', 'What name should I put?'),
      placeholder: t('Votre prénom', 'Your first name'),
      validate: function (v) { return v.length < 2 ? t('Votre prénom, simplement.', 'Just your first name.') : null; },
      next: 'contact'
    },
    {
      id: 'contact', key: 'contact', type: 'tel',
      say: t('Et un numéro ou un compte Instagram pour vous répondre ?', 'And a phone number or Instagram account so we can reply?'),
      placeholder: t('06 12 34 56 78 ou @moncompte', '+44 7700 900123 or @myaccount'),
      note: t('Utilisé uniquement pour répondre à votre demande.', 'Only used to reply to your request.'),
      validate: function (v) {
        var tel = v.replace(/[\s.\-()]/g, '');
        if (/^@?[A-Za-z0-9._]{3,30}$/.test(v) && !/^\+?\d+$/.test(tel)) return null;
        if (/^(\+33|0)\d{9}$/.test(tel)) return null;
        if (/^\+\d{9,14}$/.test(tel)) return null;
        return t('Un numéro de téléphone, ou votre @ Instagram.', 'A phone number, or your Instagram @.');
      },
      next: null
    }
  ];

  var NOMS = {
    site: t('Site avec agent', 'Website with agent'),
    agent: t('Agent sur site existant', 'Agent on existing site'),
    flou: t('À définir', 'To be defined')
  };

  /* ------------------------------------------------------------------
     4. Mise en route
     ------------------------------------------------------------------ */

  window.Assistant.init({
    name: 'Sablio',
    monogram: 'S',
    monogramDot: true,
    tagline: t('l’agent de sablio · répond tout de suite', 'sablio’s agent · replies right away'),
    sendLabel: t('Envoyer', 'Send'), emptyLabel: t('Merci de répondre.', 'Please answer.'), restartLabel: t('Recommencer', 'Start over'), openLabel: t('Ouvrir l’assistant', 'Open the assistant'), closeLabel: t('Fermer', 'Close'),
    launcher: t('une question ?', 'a question?'),
    delay: 480,

    theme: {
      font: '"Inter", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      accent: '#1b1712',
      onAccent: '#ffffff',
      bg: '#ffffff',
      fg: '#1b1712',
      muted: 'rgba(27,23,18,.55)',
      line: 'rgba(27,23,18,.1)',
      soft: '#ffffff',
      glass: '#ffffff',
      glassLight: '#ffffff'
    },

    steps: steps,

    closing: function (a) {
      var t = EN ? 'Got it, {{prenom}}, thank you.' : 'C’est noté, {{prenom}}, merci.';
      if (a.besoin === 'site' || a.besoin === 'flou') {
        t += EN ? ' You will receive your free mockups: you decide after seeing them.' : ' Vous recevrez vos quatre maquettes gratuites : vous déciderez après les avoir vues.';
      } else if (a.besoin === 'agent') {
        t += EN ? ' We will first show you an agent running with your business, before any decision.' : ' On vous montrera d’abord un agent qui tourne avec votre activité, avant toute décision.';
      }
      return t + (EN ? '\n\nTo get it to us right away, send it: the message is ready.' : '\n\nPour que la demande arrive tout de suite, envoyez-la : le message est déjà prêt.');
    },

    /* Rien ne part sans le visiteur : il garde la main jusqu'au bout. */
    handoff: [
      {
        kind: 'instagram',
        label: t('Envoyer sur Instagram', 'Send on Instagram'),
        url: 'https://ig.me/m/sablio.fr',
        message: EN ? 'Hello, I filled in the agent on your website.\n\n'
          + 'Name: {{prenom}}\nBusiness: {{activite}}\nNeed: {{besoin_nom}}\n'
          + 'Already online: {{existant}}\nWhat takes time: {{charge}}\nContact: {{contact}}' : 'Bonjour, j’ai rempli l’agent sur votre site.\n\n'
          + 'Prénom : {{prenom}}\nActivité : {{activite}}\nBesoin : {{besoin_nom}}\n'
          + 'Déjà en ligne : {{existant}}\nCe qui prend du temps : {{charge}}\nContact : {{contact}}',
        note: t('Le bouton Instagram copie votre message : il ne reste qu’à le coller et l’envoyer.', 'The Instagram button copies your message: just paste it and send.')
      }
    ],

    onLead: function (lead) {
      lead.reponses.besoin_nom = NOMS[lead.reponses.besoin] || lead.reponses.besoin || t('Question', 'Question');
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
