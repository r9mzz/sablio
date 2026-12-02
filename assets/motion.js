/* Sablio — menu et apparitions.
   Sans dépendance. Le script commence par marquer <html class="anime"> :
   toute la mise en scène est conditionnée à cette classe, donc si le script
   ne s'exécute pas, la page reste entièrement lisible et navigable. */
(function () {
  'use strict';

  var racine = document.documentElement;
  racine.classList.add('anime');

  var discret = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Le menu ---------------- */

  var burger = document.querySelector('.burger');
  var panneau = document.querySelector('.menu-mobile');

  if (burger && panneau) {
    panneau.removeAttribute('hidden');

    var ouvrir = function (ouvert) {
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
      panneau.classList.toggle('ouvert', ouvert);
    };

    burger.addEventListener('click', function () {
      ouvrir(burger.getAttribute('aria-expanded') !== 'true');
    });

    /* Un lien touché ferme le menu : on veut voir la section, pas le panneau. */
    panneau.addEventListener('click', function (e) {
      if (e.target.closest('a')) ouvrir(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        ouvrir(false);
        burger.focus();
      }
    });

    /* Repasser en grand écran pendant que le menu est ouvert le laisserait
       suspendu au-dessus de la page. */
    window.matchMedia('(min-width: 561px)').addEventListener('change', function (m) {
      if (m.matches) ouvrir(false);
    });
  }

  /* ---------------- L'amorce de l'agent ----------------
     Le lanceur seul se confond avec un bouton de cookies. Une phrase posée
     au-dessus, quelques secondes après l'arrivée, dit ce qu'il fait. */

  function amorcer() {
    if (document.querySelector('.msb-panel.msb-open')) return;
    if (document.querySelector('.agent-amorce')) return;

    var bulle = document.createElement('div');
    bulle.className = 'agent-amorce';
    bulle.innerHTML = '<strong>Une question sur votre site ?</strong>'
      + '<span>Posez-la-moi en toutes lettres, je réponds tout de suite.</span>'
      + '<button type="button" aria-label="Fermer">×</button>';
    document.body.appendChild(bulle);

    requestAnimationFrame(function () { bulle.classList.add('visible'); });

    var fermer = function () {
      bulle.classList.remove('visible');
      setTimeout(function () { bulle.remove(); }, 600);
    };

    bulle.querySelector('button').addEventListener('click', function (e) {
      e.stopPropagation();
      fermer();
    });

    /* Cliquer la bulle ouvre l'agent, comme le lanceur. */
    bulle.addEventListener('click', function () {
      if (window.__msb) window.__msb.open();
      fermer();
    });

    /* Et elle s'efface dès que l'agent s'ouvre par ailleurs. */
    var lanceur = document.querySelector('.msb-launcher');
    if (lanceur) lanceur.addEventListener('click', fermer);

    /* Elle ne s'installe pas à demeure : passé douze secondes, elle s'efface
       et laisse le lanceur seul. */
    setTimeout(fermer, 12000);
  }

  /* Sur téléphone, la bulle se poserait pile sur le bouton du hero. On attend
     donc que le visiteur ait commencé à descendre. */
  if (window.matchMedia('(max-width: 560px)').matches) {
    var guetteur = function () {
      if (window.scrollY > 320) {
        window.removeEventListener('scroll', guetteur);
        amorcer();
      }
    };
    window.addEventListener('scroll', guetteur, { passive: true });
  } else {
    setTimeout(amorcer, 5200);
  }

  /* ---------------- Les apparitions ---------------- */

  /* Les blocs qui montent à l'entrée dans l'écran. La liste est ici et non en
     attributs dans le HTML, pour qu'on puisse la changer d'un seul endroit. */
  var aReveler = document.querySelectorAll(
    '.section > .oeil, .section > h2, .demo, .galerie, .etapes, .offres, .faq, .section > .mention, .final-contenu > *'
  );

  if (discret || !('IntersectionObserver' in window)) {
    for (var i = 0; i < aReveler.length; i++) aReveler[i].classList.add('vu');
    return;
  }

  var observateur = new IntersectionObserver(function (entrees) {
    for (var j = 0; j < entrees.length; j++) {
      if (entrees[j].isIntersecting) {
        entrees[j].target.classList.add('vu');
        observateur.unobserve(entrees[j].target);
      }
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

  for (var k = 0; k < aReveler.length; k++) observateur.observe(aReveler[k]);
})();
