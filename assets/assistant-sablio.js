/* Agent Sablio — contenu et parcours.
   Le moteur (assistant.js) n'est pas modifié : tout ce que dit l'agent est écrit ici.

   Deux façons de lui parler :
   1. le parcours guidé, qui prépare une demande complète ;
   2. les questions libres : le visiteur écrit ce qu'il veut, l'agent cherche la
      réponse dans la base ci-dessous (SAVOIR) et, s'il ne trouve pas, il le dit
      et propose de transmettre. Il n'invente jamais.

   Les questions libres passent d'abord par la vraie IA (le serveur du dossier worker/,
   adresse dans AGENT_URL). Si elle ne répond pas, ou tant qu'AGENT_URL est vide,
   l'agent retombe sur la base SAVOIR ci-dessous, qui tourne dans le navigateur. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Ce que l'agent sait
     ------------------------------------------------------------------ */

  /* Traductions es / de / it : clé = la phrase anglaise. */
  var L = window.LANG || 'en';
  var TR = {
    'A website with an agent inside': ['Una web con un agente dentro', 'Eine Website mit Agent', 'Un sito con un agente dentro'],
    'An agent on my current website': ['Un agente en mi web actual', 'Ein Agent auf meiner jetzigen Website', 'Un agente sul mio sito attuale'],
    'I am not sure yet': ['Aún no lo sé', 'Ich weiß es noch nicht', 'Non lo so ancora'],
    'Hello 👋 I am Sablio’s agent — the same kind we set up for our clients.\n\nAsk me anything, or let me prepare your request in two minutes.':
      ['Hola 👋 Soy el agente de Sablio — el mismo tipo que instalamos para nuestros clientes.\n\nPregúntame lo que quieras, o deja que prepare tu solicitud en dos minutos.',
       'Hallo 👋 Ich bin der Agent von Sablio — genau so einer, wie wir ihn für unsere Kunden einrichten.\n\nFragen Sie mich etwas, oder ich bereite Ihre Anfrage in zwei Minuten vor.',
       'Ciao 👋 Sono l’agente di Sablio — lo stesso tipo che installiamo per i nostri clienti.\n\nChiedimi quello che vuoi, oppure preparo la tua richiesta in due minuti.'],
    'Where shall we start?': ['¿Por dónde empezamos?', 'Womit fangen wir an?', 'Da dove iniziamo?'],
    'I have a question': ['Tengo una pregunta', 'Ich habe eine Frage', 'Ho una domanda'],
    'Talk about my project': ['Hablar de mi proyecto', 'Über mein Projekt sprechen', 'Parlare del mio progetto'],
    'The free mockups': ['Las maquetas gratuitas', 'Die kostenlosen Entwürfe', 'I mockup gratuiti'],
    'Go ahead, write it however it comes.': ['Adelante, escríbela como te salga.', 'Schreiben Sie sie einfach, wie sie Ihnen einfällt.', 'Vai, scrivila come ti viene.'],
    'E.g. can it handle bookings?': ['Ej.: ¿puede gestionar reservas?', 'Z. B.: Kann er Buchungen annehmen?', 'Es.: può gestire le prenotazioni?'],
    'A few more words, so I understand.': ['Unas palabras más, para que lo entienda.', 'Ein paar Worte mehr, damit ich es verstehe.', 'Qualche parola in più, così capisco.'],
    'Another question': ['Otra pregunta', 'Noch eine Frage', 'Un’altra domanda'],
    'All good, thanks': ['Todo bien, gracias', 'Alles klar, danke', 'A posto, grazie'],
    'My pleasure. Come back anytime, or message us on Instagram: @maisonsablio': ['Un placer. Vuelve cuando quieras, o escríbenos en Instagram: @maisonsablio', 'Gern geschehen. Kommen Sie jederzeit wieder, oder schreiben Sie uns auf Instagram: @maisonsablio', 'Con piacere. Torna quando vuoi, oppure scrivici su Instagram: @maisonsablio'],
    'What is it for?': ['¿Para qué es?', 'Wofür ist es?', 'Per cosa ti serve?'],
    'What is your business, and in which city?': ['¿Cuál es tu negocio y en qué ciudad?', 'Was ist Ihr Geschäft, und in welcher Stadt?', 'Qual è la tua attività, e in quale città?'],
    'E.g. bakery in Manchester': ['Ej.: pastelería en Valencia', 'Z. B.: Bäckerei in Hamburg', 'Es.: pasticceria a Torino'],
    'A few words is enough.': ['Con unas palabras basta.', 'Ein paar Worte reichen.', 'Bastano poche parole.'],
    'Do you already have something online?': ['¿Ya tienes algo en internet?', 'Haben Sie schon etwas online?', 'Hai già qualcosa online?'],
    'A website': ['Una web', 'Eine Website', 'Un sito'],
    'Only Instagram': ['Solo Instagram', 'Nur Instagram', 'Solo Instagram'],
    'Nothing at all': ['Nada de nada', 'Gar nichts', 'Niente di niente'],
    'And what takes up most of your time today?': ['¿Y qué es lo que más tiempo te quita hoy?', 'Und was kostet Sie heute die meiste Zeit?', 'E cosa ti porta via più tempo oggi?'],
    'Answering the same questions': ['Responder a las mismas preguntas', 'Immer dieselben Fragen beantworten', 'Rispondere alle stesse domande'],
    'Scheduling appointments': ['Organizar las citas', 'Termine vereinbaren', 'Fissare gli appuntamenti'],
    'Quotes': ['Los presupuestos', 'Angebote', 'I preventivi'],
    'Nothing specific': ['Nada en concreto', 'Nichts Bestimmtes', 'Niente di preciso'],
    'Very clear. Here is what happens next: you receive several homepages, free and with no price attached. You keep one, and we only talk money after that.':
      ['Muy claro. Esto es lo que pasa ahora: recibes varias páginas de inicio, gratis y sin precio. Te quedas con una, y solo hablamos de dinero después.',
       'Sehr klar. So geht es weiter: Sie erhalten mehrere Startseiten, kostenlos und ohne Preis. Sie behalten eine, und über Geld sprechen wir erst danach.',
       'Chiarissimo. Ecco cosa succede ora: ricevi diverse home page, gratis e senza prezzo. Ne tieni una, e di soldi parliamo solo dopo.'],
    'What name should I put?': ['¿A qué nombre?', 'Auf welchen Namen?', 'A che nome?'],
    'Your first name': ['Tu nombre', 'Ihr Vorname', 'Il tuo nome'],
    'Just your first name.': ['Solo tu nombre.', 'Einfach Ihr Vorname.', 'Solo il tuo nome.'],
    'And a phone number or Instagram account so we can reply?': ['¿Y un teléfono o una cuenta de Instagram para responderte?', 'Und eine Telefonnummer oder ein Instagram-Konto für unsere Antwort?', 'E un numero o un account Instagram per risponderti?'],
    '+44 7700 900123 or @myaccount': ['+34 600 000 000 o @micuenta', '+49 151 00000000 oder @meinkonto', '+39 333 000 0000 o @mioaccount'],
    'Only used to reply to your request.': ['Solo se usa para responder a tu solicitud.', 'Wird nur verwendet, um Ihre Anfrage zu beantworten.', 'Usato solo per rispondere alla tua richiesta.'],
    'A phone number, or your Instagram @.': ['Un número de teléfono, o tu @ de Instagram.', 'Eine Telefonnummer oder Ihr Instagram-@.', 'Un numero di telefono, o il tuo @ Instagram.'],
    'Website with agent': ['Web con agente', 'Website mit Agent', 'Sito con agente'],
    'Agent on existing site': ['Agente en web existente', 'Agent auf bestehender Website', 'Agente su sito esistente'],
    'To be defined': ['Por definir', 'Noch offen', 'Da definire'],
    'sablio’s agent · replies right away': ['el agente de sablio · responde al momento', 'der agent von sablio · antwortet sofort', 'l’agente di sablio · risponde subito'],
    'Send': ['Enviar', 'Senden', 'Invia'],
    'Please answer.': ['Responde, por favor.', 'Bitte antworten Sie.', 'Rispondi, per favore.'],
    'Start over': ['Empezar de nuevo', 'Neu beginnen', 'Ricomincia'],
    'Open the assistant': ['Abrir el asistente', 'Assistenten öffnen', 'Apri l’assistente'],
    'Close': ['Cerrar', 'Schließen', 'Chiudi'],
    'a question?': ['¿una pregunta?', 'eine frage?', 'una domanda?'],
    'Send on Instagram': ['Enviar por Instagram', 'Auf Instagram senden', 'Invia su Instagram'],
    'The Instagram button copies your message: just paste it and send.': ['El botón de Instagram copia tu mensaje: solo tienes que pegarlo y enviarlo.', 'Der Instagram-Knopf kopiert Ihre Nachricht: einfach einfügen und senden.', 'Il pulsante Instagram copia il tuo messaggio: basta incollarlo e inviarlo.'],
    'Question': ['Pregunta', 'Frage', 'Domanda'],
    'Got it, {{prenom}}, thank you.': ['Anotado, {{prenom}}, gracias.', 'Notiert, {{prenom}}, danke.', 'Ricevuto, {{prenom}}, grazie.'],
    ' You will receive your free mockups: you decide after seeing them.': [' Recibirás tus maquetas gratuitas: decides después de verlas.', ' Sie erhalten Ihre kostenlosen Entwürfe: Sie entscheiden, nachdem Sie sie gesehen haben.', ' Riceverai i tuoi mockup gratuiti: decidi dopo averli visti.'],
    ' We will first show you an agent running with your business, before any decision.': [' Primero te enseñaremos un agente funcionando con tu negocio, antes de decidir nada.', ' Wir zeigen Ihnen zuerst einen Agenten, der mit Ihrem Geschäft läuft, vor jeder Entscheidung.', ' Prima ti mostreremo un agente che funziona con la tua attività, prima di qualsiasi decisione.'],
    '\n\nTo get it to us right away, send it: the message is ready.': ['\n\nPara que nos llegue enseguida, envíalo: el mensaje ya está listo.', '\n\nDamit sie sofort bei uns ankommt, senden Sie sie: Die Nachricht ist schon fertig.', '\n\nPer farcela arrivare subito, inviala: il messaggio è già pronto.'],
    'HANDOFF': ['Hola, he rellenado el agente de vuestra web.\n\nNombre: {{prenom}}\nNegocio: {{activite}}\nNecesidad: {{besoin_nom}}\nYa en internet: {{existant}}\nLo que quita tiempo: {{charge}}\nContacto: {{contact}}',
      'Hallo, ich habe den Agenten auf Ihrer Website ausgefüllt.\n\nName: {{prenom}}\nGeschäft: {{activite}}\nBedarf: {{besoin_nom}}\nSchon online: {{existant}}\nWas Zeit kostet: {{charge}}\nKontakt: {{contact}}',
      'Ciao, ho compilato l’agente sul vostro sito.\n\nNome: {{prenom}}\nAttività: {{activite}}\nEsigenza: {{besoin_nom}}\nGià online: {{existant}}\nCosa porta via tempo: {{charge}}\nContatto: {{contact}}']
  };
  var IDX = { es: 0, de: 1, it: 2 }[L];
  var EN = L !== 'fr';
  function t(fr, en) {
    if (!EN) return fr;
    var row = IDX !== undefined && TR[en];
    return row ? row[IDX] : en;
  }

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
        + 'Vous nous trouvez d’ailleurs là-bas : @maisonsablio'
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
      reponse: 'The agent can also reply in your Instagram and WhatsApp messages, not only on your website. You can find us there too: @maisonsablio' },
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

  /* Base en espagnol, allemand et italien (mêmes réponses que l'anglais). */
  var SAVOIR_L = {
    es: [
      { sujet: 'agent', mots: ['agente', 'agentes', 'chatbot', 'bot', 'ia', 'inteligencia artificial', 'robot', 'asistente', 'automatico', 'autonomo'],
        reponse: 'Un agente es una web que responde. Informa a tus clientes, ordena sus solicitudes y reserva citas en tu agenda, a cualquier hora.\n\nTrabaja con TU información: tus productos, tus horarios, tus precios. Lo que no sabe, no se lo inventa: te lo pasa a ti.' },
      { sujet: 'prix', mots: ['precio', 'precios', 'cuesta', 'coste', 'cuanto', 'presupuesto', 'caro', 'euros', 'pagar', 'tarifa'],
        reponse: 'Es a presupuesto, y no es una forma de esquivar: el precio depende de lo que haya que hacer, y prefiero no lanzarte una cifra al azar.\n\nLo que sí te digo: las primeras maquetas son gratis y sin compromiso. Las ves primero, el presupuesto llega después de hablar.' },
      { sujet: 'maquettes', mots: ['maqueta', 'maquetas', 'ejemplo', 'ejemplos', 'diseno', 'propuesta', 'ver'],
        reponse: 'Recibes varias páginas de inicio realmente distintas, hechas para tu negocio. Gratis, sin precio, modificables. Te quedas con una, sin compromiso con las demás.' },
      { sujet: 'delai', mots: ['plazo', 'tiempo', 'cuando', 'cuanto tarda', 'rapido', 'semana', 'semanas', 'tarda'],
        reponse: 'Normalmente unas dos semanas entre el primer contacto y la puesta en línea, y luego un mes de ajustes incluido: un agente mejora con clientes reales.' },
      { sujet: 'propriete', mots: ['propietario', 'propiedad', 'acceso', 'dominio', 'irme', 'cancelar', 'dejar', 'mio'],
        reponse: 'Todo está a tu nombre desde el primer día: la web, el dominio, los accesos y el historial de conversaciones. Si te vas, te lo llevas.' },
      { sujet: 'erreurs', mots: ['error', 'errores', 'inventa', 'equivoca', 'fiable', 'confianza', 'control', 'peligroso', 'riesgo', 'mentira'],
        reponse: 'Es lo primero que configuramos. El agente solo trabaja con la información que le das. Fuera de eso no adivina: dice que pasará la pregunta, y lo hace.\n\nTambién le enseñamos lo que no puede prometer.' },
      { sujet: 'rendezvous', mots: ['cita', 'citas', 'agenda', 'reserva', 'reservas', 'reservar', 'calendario', 'hueco', 'disponibilidad'],
        reponse: 'Sí. El agente puede ofrecer tus huecos libres, apartar una fecha y enviarte la solicitud ya rellenada. Se conecta a la agenda que ya usas.' },
      { sujet: 'instagram', mots: ['instagram', 'insta', 'dm', 'mensajes', 'redes', 'facebook', 'whatsapp'],
        reponse: 'El agente también puede responder en tus mensajes de Instagram y WhatsApp, no solo en tu web. Allí también nos encuentras: @maisonsablio' },
      { sujet: 'site-existant', mots: ['ya tengo', 'mi web', 'mi pagina', 'rehacer', 'rediseno', 'anadir', 'wordpress', 'wix', 'shopify'],
        reponse: 'Si te gusta tu web, no la tocamos y solo añadimos el agente. Si hay que rehacerla, empezamos con maquetas nuevas.' },
      { sujet: 'langues', mots: ['idioma', 'idiomas', 'ingles', 'espanol', 'frances', 'aleman', 'italiano', 'traducir', 'internacional', 'pais'],
        reponse: 'Sí, trabajamos a nivel internacional. Tu web y tu agente pueden hablar varios idiomas, y el agente responde a cada cliente en el suyo.' },
      { sujet: 'photos', mots: ['foto', 'fotos', 'imagen', 'imagenes', 'logo', 'texto', 'textos', 'contenido'],
        reponse: 'Partimos de lo que tienes: tus fotos de Instagram suelen bastar. ¿Sin logo, sin textos? Nos encargamos.' },
      { sujet: 'zone', mots: ['ciudad', 'donde', 'ubicacion', 'reunion', 'distancia', 'remoto'],
        reponse: 'Todo se hace a distancia, por mensaje. Funciona estés donde estés.' },
      { sujet: 'donnees', mots: ['datos', 'rgpd', 'privacidad', 'seguridad', 'guardan', 'venden', 'confidencial'],
        reponse: 'Las conversaciones son tuyas y tienes acceso a ellas. Solo recogemos lo necesario para responderte, y no se vende nada.' }
    ],
    de: [
      { sujet: 'agent', mots: ['agent', 'agenten', 'chatbot', 'bot', 'ki', 'kunstliche intelligenz', 'roboter', 'assistent', 'automatisch', 'autonom'],
        reponse: 'Ein Agent ist eine Website, die antwortet. Er informiert Ihre Kunden, sortiert ihre Anfragen und trägt Termine in Ihren Kalender ein, zu jeder Uhrzeit.\n\nEr arbeitet mit IHREN Informationen: Ihren Produkten, Öffnungszeiten, Preisen. Was er nicht weiß, erfindet er nicht — er leitet es an Sie weiter.' },
      { sujet: 'prix', mots: ['preis', 'preise', 'kosten', 'kostet', 'wie viel', 'budget', 'teuer', 'euro', 'angebot', 'bezahlen'],
        reponse: 'Es gibt ein individuelles Angebot, und das ist keine Ausrede: Der Preis hängt davon ab, was zu tun ist, und ich möchte Ihnen keine Zahl ins Blaue nennen.\n\nWas ich sagen kann: Die ersten Entwürfe sind kostenlos und unverbindlich. Sie sehen sie zuerst, das Angebot kommt nach unserem Gespräch.' },
      { sujet: 'maquettes', mots: ['entwurf', 'entwurfe', 'mockup', 'beispiel', 'beispiele', 'design', 'vorschlag', 'sehen'],
        reponse: 'Sie erhalten mehrere wirklich unterschiedliche Startseiten, gemacht für Ihr Geschäft. Kostenlos, ohne Preis, anpassbar. Sie behalten eine, die anderen verpflichten zu nichts.' },
      { sujet: 'delai', mots: ['dauer', 'dauert', 'zeit', 'wann', 'wie lange', 'schnell', 'woche', 'wochen', 'frist'],
        reponse: 'Meist etwa zwei Wochen zwischen dem ersten Austausch und dem Start, danach ein Monat Feinschliff inklusive — ein Agent wird mit echten Kunden besser.' },
      { sujet: 'propriete', mots: ['eigentumer', 'eigentum', 'gehort', 'zugang', 'domain', 'kundigen', 'verlassen', 'aufhoren'],
        reponse: 'Alles läuft vom ersten Tag an auf Ihren Namen: die Website, die Domain, die Zugänge und der Gesprächsverlauf. Wenn Sie gehen, nehmen Sie alles mit.' },
      { sujet: 'erreurs', mots: ['fehler', 'falsch', 'erfindet', 'unsinn', 'zuverlassig', 'vertrauen', 'kontrolle', 'gefahrlich', 'risiko', 'luge'],
        reponse: 'Das richten wir als Erstes ein. Der Agent arbeitet nur mit den Informationen, die Sie ihm geben. Darüber hinaus rät er nicht: Er sagt, dass er die Frage weiterleitet, und tut es.\n\nWir bringen ihm auch bei, was er nicht versprechen darf.' },
      { sujet: 'rendezvous', mots: ['termin', 'termine', 'kalender', 'buchung', 'buchen', 'reservierung', 'reservieren', 'verfugbarkeit'],
        reponse: 'Ja. Der Agent kann Ihre freien Termine anbieten, ein Datum vormerken und Ihnen die fertig ausgefüllte Anfrage schicken. Er verbindet sich mit dem Kalender, den Sie schon nutzen.' },
      { sujet: 'instagram', mots: ['instagram', 'insta', 'dm', 'nachrichten', 'social', 'facebook', 'whatsapp'],
        reponse: 'Der Agent kann auch in Ihren Instagram- und WhatsApp-Nachrichten antworten, nicht nur auf Ihrer Website. Dort finden Sie auch uns: @maisonsablio' },
      { sujet: 'site-existant', mots: ['habe schon', 'meine website', 'meine seite', 'neu machen', 'redesign', 'hinzufugen', 'wordpress', 'wix', 'shopify'],
        reponse: 'Wenn Ihnen Ihre Website gefällt, lassen wir sie, wie sie ist, und fügen nur den Agenten hinzu. Muss sie neu, starten wir mit frischen Entwürfen.' },
      { sujet: 'langues', mots: ['sprache', 'sprachen', 'englisch', 'deutsch', 'franzosisch', 'spanisch', 'italienisch', 'ubersetzen', 'international', 'land'],
        reponse: 'Ja, wir arbeiten international. Ihre Website und Ihr Agent können mehrere Sprachen sprechen, und der Agent antwortet jedem Kunden in seiner.' },
      { sujet: 'photos', mots: ['foto', 'fotos', 'bild', 'bilder', 'logo', 'text', 'texte', 'inhalt'],
        reponse: 'Wir starten mit dem, was Sie haben — Ihre Instagram-Fotos reichen meistens. Kein Logo, keine Texte? Darum kümmern wir uns.' },
      { sujet: 'zone', mots: ['stadt', 'wo', 'standort', 'treffen', 'entfernung', 'vor ort'],
        reponse: 'Alles läuft aus der Ferne, per Nachricht. Es funktioniert, wo auch immer Sie sind.' },
      { sujet: 'donnees', mots: ['daten', 'dsgvo', 'datenschutz', 'sicherheit', 'gespeichert', 'verkauft', 'vertraulich'],
        reponse: 'Die Gespräche gehören Ihnen und Sie haben Zugriff darauf. Wir erfassen nur, was nötig ist, um Ihnen zu antworten, und nichts wird verkauft.' }
    ],
    it: [
      { sujet: 'agent', mots: ['agente', 'agenti', 'chatbot', 'bot', 'ia', 'intelligenza artificiale', 'robot', 'assistente', 'automatico', 'autonomo'],
        reponse: 'Un agente è un sito che risponde. Informa i tuoi clienti, ordina le richieste e fissa gli appuntamenti nella tua agenda, a qualsiasi ora.\n\nLavora sulle TUE informazioni: i tuoi prodotti, i tuoi orari, i tuoi prezzi. Quello che non sa, non se lo inventa: lo passa a te.' },
      { sujet: 'prix', mots: ['prezzo', 'prezzi', 'costa', 'costo', 'quanto', 'budget', 'caro', 'euro', 'preventivo', 'pagare'],
        reponse: 'È su preventivo, e non è un modo per svicolare: il prezzo dipende da cosa c’è da fare, e preferisco non darti una cifra a caso.\n\nQuello che posso dirti: i primi mockup sono gratuiti e senza impegno. Li vedi prima, il preventivo arriva dopo averne parlato.' },
      { sujet: 'maquettes', mots: ['mockup', 'bozza', 'bozze', 'esempio', 'esempi', 'design', 'proposta', 'vedere'],
        reponse: 'Ricevi diverse home page davvero diverse, fatte per la tua attività. Gratuite, senza prezzo, modificabili. Ne tieni una, nessun impegno per le altre.' },
      { sujet: 'delai', mots: ['tempi', 'tempo', 'quando', 'quanto ci vuole', 'veloce', 'settimana', 'settimane', 'scadenza'],
        reponse: 'Di solito circa due settimane tra il primo scambio e la messa online, poi un mese di ritocchi incluso: un agente migliora con clienti veri.' },
      { sujet: 'propriete', mots: ['proprietario', 'proprieta', 'mio', 'accesso', 'dominio', 'disdire', 'lasciare', 'andarmene'],
        reponse: 'Tutto è a tuo nome dal primo giorno: il sito, il dominio, gli accessi e lo storico delle conversazioni. Se te ne vai, lo porti con te.' },
      { sujet: 'erreurs', mots: ['errore', 'errori', 'sbaglia', 'inventa', 'affidabile', 'fiducia', 'controllo', 'pericoloso', 'rischio', 'bugia'],
        reponse: 'È la prima cosa che impostiamo. L’agente lavora solo con le informazioni che gli dai. Oltre quelle non tira a indovinare: dice che passerà la domanda, e lo fa.\n\nGli insegniamo anche cosa non può promettere.' },
      { sujet: 'rendezvous', mots: ['appuntamento', 'appuntamenti', 'agenda', 'prenotazione', 'prenotazioni', 'prenotare', 'calendario', 'disponibilita'],
        reponse: 'Sì. L’agente può proporre i tuoi orari liberi, bloccare una data e mandarti la richiesta già compilata. Si collega al calendario che usi già.' },
      { sujet: 'instagram', mots: ['instagram', 'insta', 'dm', 'messaggi', 'social', 'facebook', 'whatsapp'],
        reponse: 'L’agente può rispondere anche nei tuoi messaggi Instagram e WhatsApp, non solo sul sito. Ci trovi anche lì: @maisonsablio' },
      { sujet: 'site-existant', mots: ['ho gia', 'il mio sito', 'rifare', 'restyling', 'aggiungere', 'wordpress', 'wix', 'shopify'],
        reponse: 'Se il tuo sito ti piace, non lo tocchiamo e aggiungiamo solo l’agente. Se va rifatto, partiamo da mockup nuovi.' },
      { sujet: 'langues', mots: ['lingua', 'lingue', 'inglese', 'italiano', 'francese', 'spagnolo', 'tedesco', 'tradurre', 'internazionale', 'paese'],
        reponse: 'Sì, lavoriamo a livello internazionale. Il tuo sito e il tuo agente possono parlare più lingue, e l’agente risponde a ogni cliente nella sua.' },
      { sujet: 'photos', mots: ['foto', 'immagine', 'immagini', 'logo', 'testo', 'testi', 'contenuti'],
        reponse: 'Partiamo da quello che hai: le tue foto Instagram di solito bastano. Niente logo, niente testi? Ce ne occupiamo noi.' },
      { sujet: 'zone', mots: ['citta', 'dove', 'zona', 'incontro', 'distanza'],
        reponse: 'Tutto avviene a distanza, via messaggio. Funziona ovunque tu sia.' },
      { sujet: 'donnees', mots: ['dati', 'gdpr', 'privacy', 'sicurezza', 'conservati', 'venduti', 'riservato'],
        reponse: 'Le conversazioni restano tue e puoi accedervi. Raccogliamo solo ciò che serve per risponderti, e niente viene venduto.' }
    ]
  };
  var JNSP_L = {
    es: 'Prefiero no inventarme nada: no tengo esa respuesta a mano.\n\nLa paso tal cual y tendrás una respuesta de verdad, más honesta que una suposición.',
    de: 'Ich erfinde lieber nichts: Diese Antwort habe ich gerade nicht parat.\n\nIch leite die Frage so weiter, und Sie bekommen eine echte Antwort — ehrlicher als eine Vermutung.',
    it: 'Preferisco non inventare: non ho questa risposta sotto mano.\n\nLa giro così com’è e avrai una risposta vera, più onesta di un’ipotesi.'
  };
  if (SAVOIR_L[L]) { SAVOIR = SAVOIR_L[L]; JE_NE_SAIS_PAS = JNSP_L[L]; }

  /* ------------------------------------------------------------------
     2. Trouver la bonne réponse à une question libre
     ------------------------------------------------------------------ */

  function sansAccents(s) {
    return String(s).toLowerCase()
      .replace(/[àâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[îï]/g, 'i')
      .replace(/[ôöóò]/g, 'o').replace(/[ùûüú]/g, 'u').replace(/ç/g, 'c')
      .replace(/[áã]/g, 'a').replace(/[íì]/g, 'i').replace(/ñ/g, 'n').replace(/ß/g, 'ss')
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

  /* La vraie IA. Adresse du serveur une fois déployé (npx wrangler deploy dans worker/),
     par exemple 'https://sablio-agent.<compte>.workers.dev'. Vide = base SAVOIR seule. */
  var AGENT_URL = window.SABLIO_AGENT_URL || '';
  var echanges = [];

  function repondreIA(question) {
    if (!AGENT_URL || !window.fetch) return repondre(question);
    var ctrl = window.AbortController ? new AbortController() : null;
    var minuteur = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
    return fetch(AGENT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question, lang: L, history: echanges.slice(-6) }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        clearTimeout(minuteur);
        var rep = d && d.answer ? d.answer : repondre(question);
        echanges.push({ role: 'user', content: question }, { role: 'assistant', content: rep });
        return rep;
      })
      .catch(function () { clearTimeout(minuteur); return repondre(question); });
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
      say: function (a) { return repondreIA(a.question); },
      choices: [
        { label: t('Une autre question', 'Another question'), value: 'autre', next: 'question' },
        { label: t('Parler de mon projet', 'Talk about my project'), value: 'projet', next: 'besoin', main: true },
        { label: t('C’est bon, merci', 'All good, thanks'), value: 'fin', next: 'au_revoir' }
      ]
    },
    {
      id: 'au_revoir', type: 'message',
      say: t('Avec plaisir. Revenez quand vous voulez, ou écrivez-nous sur Instagram : @maisonsablio', 'My pleasure. Come back anytime, or message us on Instagram: @maisonsablio'),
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
      var t2 = t('C’est noté, {{prenom}}, merci.', 'Got it, {{prenom}}, thank you.');
      if (a.besoin === 'site' || a.besoin === 'flou') {
        t2 += t(' Vous recevrez vos quatre maquettes gratuites : vous déciderez après les avoir vues.', ' You will receive your free mockups: you decide after seeing them.');
      } else if (a.besoin === 'agent') {
        t2 += t(' On vous montrera d’abord un agent qui tourne avec votre activité, avant toute décision.', ' We will first show you an agent running with your business, before any decision.');
      }
      return t2 + t('\n\nPour que la demande arrive tout de suite, envoyez-la : le message est déjà prêt.', '\n\nTo get it to us right away, send it: the message is ready.');
    },

    /* Rien ne part sans le visiteur : il garde la main jusqu'au bout. */
    handoff: [
      {
        kind: 'instagram',
        label: t('Envoyer sur Instagram', 'Send on Instagram'),
        url: 'https://ig.me/m/maisonsablio',
        message: (IDX !== undefined) ? TR.HANDOFF[IDX] : EN ? 'Hello, I filled in the agent on your website.\n\n'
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
