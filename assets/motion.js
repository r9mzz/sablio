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
