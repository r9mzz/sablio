/* Sablio — la tempête de sable.
   Un canvas fixe derrière toute la page. Des grains réels, poussés par un
   vent qui traverse l'écran par rafales : c'est ce qu'aucune animation CSS ne
   sait faire, parce qu'il faut des centaines d'objets indépendants.

   Le canvas publie aussi deux variables que la feuille de style consomme :
   --vent (0 à 100, la position de la rafale) et --sable-vif (la teinte du
   moment). C'est par là que le mot du titre suit le mouvement. */
(function () {
  'use strict';

  var toile = document.querySelector('.tempete');
  if (!toile || !toile.getContext) return;

  var ctx = toile.getContext('2d', { alpha: true });
  var racine = document.documentElement;
  var discret = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Les tons du sable, repris de la photo du sablier. Les foncés reviennent
     deux fois : sur un fond de papier clair, le doré pâle disparaît — c'est
     le bronze et le brun qui donnent des grains qu'on voit vraiment. */
  var TONS = [
    [232, 194, 106],
    [192, 138, 46],
    [192, 138, 46],
    [122, 79, 24],
    [122, 79, 24],
    [92, 58, 18]
  ];

  var L = 0, H = 0, dpr = 1;
  var grains = [];
  var debut = performance.now();

  /* La souris écarte le sable : les grains proches sont repoussés, puis
     reviennent d'eux-mêmes quand le curseur s'éloigne. */
  var souris = { x: -9999, y: -9999, actif: false };
  var RAYON = 130;

  window.addEventListener('pointermove', function (e) {
    souris.x = e.clientX;
    souris.y = e.clientY;
    souris.actif = true;
  }, { passive: true });

  window.addEventListener('pointerleave', function () { souris.actif = false; }, { passive: true });

  /* Chaque grain change d'opacité à chaque image. Les dessiner un par un
     demandait deux changements d'état par grain — 2 600 par image, et la page
     tombait à 27 images par seconde. On les range donc dans des seaux
     (teinte × niveau d'opacité) : une seule couleur posée par seau, soit une
     cinquantaine de changements d'état au lieu de milliers. */
  var NIVEAUX = 8;
  var palette = [];
  var seaux = [];

  function preparerSeaux() {
    palette = [];
    seaux = [];
    for (var t = 0; t < TONS.length; t++) {
      palette[t] = [];
      seaux[t] = [];
      for (var n = 0; n < NIVEAUX; n++) {
        var a = (n + 1) / NIVEAUX;
        palette[t][n] = 'rgba(' + TONS[t][0] + ',' + TONS[t][1] + ',' + TONS[t][2] + ',' + a.toFixed(3) + ')';
        seaux[t][n] = [];
      }
    }
  }
  preparerSeaux();

  function hasard(a, b) { return a + Math.random() * (b - a); }

  function semer() {
    /* Densité proportionnelle à la surface, plafonnée pour rester fluide sur
       un téléphone. */
    var nombre = Math.min(1300, Math.round((L * H) / 1700));
    grains = [];
    for (var i = 0; i < nombre; i++) {
      var iTon = (Math.random() * TONS.length) | 0;
      grains.push({
        x: Math.random() * L,
        y: Math.random() * H,
        r: hasard(0.5, 2.1),
        /* Les gros grains sont plus lourds : ils tombent plus vite et le vent
           les emporte moins. C'est ce décalage qui donne la profondeur. */
        masse: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        teinte: iTon,
        alpha: hasard(0.3, 0.85)
      });
      var g = grains[i];
      g.masse = 0.35 + g.r / 2.4;
      g.vy = 4 + g.r * 9;
    }
  }

  function dimensionner() {
    /* 1,5 suffit pour des grains de 1 à 2 px, et divise par deux le nombre de
       pixels à remplir par rapport à un écran à 2×. */
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    L = toile.clientWidth;
    H = toile.clientHeight;
    toile.width = Math.round(L * dpr);
    toile.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    semer();
  }

  /* La rafale : un front qui traverse l'écran de gauche à droite, encore et
     encore, et dont l'intensité enfle puis retombe. */
  function front(t) {
    var cycle = 7600;
    return ((t % cycle) / cycle) * (L + 900) - 450;
  }

  function vent(t, y) {
    return 26 * Math.sin(t * 0.00042 + y * 0.0032)
         + 14 * Math.sin(t * 0.00097 + 2.1);
  }

  function dessiner(maintenant) {
    var t = maintenant - debut;
    var fx = front(t);

    ctx.clearRect(0, 0, L, H);

    /* La nappe chaude qui accompagne la rafale n'est pas dessinée ici : elle
       est en CSS, déplacée par --vent. Un dégradé radial plein écran redessiné
       soixante fois par seconde faisait tomber la page à 32 images. */

    for (var i = 0; i < grains.length; i++) {
      var g = grains[i];

      /* Proximité du front : les grains qu'il traverse sont plus visibles et
         filent plus vite. Ailleurs, ils ne font que flotter. */
      /* Le souffle porte loin : réglé trop serré, la tempête n'était visible
         que sur une bande et le reste de l'écran paraissait vide. */
      var d = Math.abs(g.x - fx);
      var souffle = Math.max(0, 1 - d / 1100);
      souffle *= souffle;

      var poussee = vent(t, g.y) * (1 + souffle * 3.2) / g.masse;

      g.x += poussee * 0.016;
      g.y += (g.vy * (0.25 + souffle * 1.1)) * 0.016;
      g.x += Math.sin(t * 0.0012 + g.phase) * 0.14;

      /* Le creux sous le curseur. La poussée décroît avec le carré de la
         distance, donc le bord reste doux et le centre franc. */
      if (souris.actif) {
        var dx = g.x - souris.x;
        var dy = g.y - souris.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < RAYON * RAYON && d2 > 0.5) {
          var dist = Math.sqrt(d2);
          var force = (1 - dist / RAYON);
          force = force * force * 26 / g.masse;
          g.x += (dx / dist) * force;
          g.y += (dy / dist) * force;
        }
      }

      if (g.y - g.r > H) { g.y = -g.r; g.x = Math.random() * L; }
      if (g.x - g.r > L) g.x = -g.r;
      if (g.x + g.r < 0) g.x = L + g.r;

      /* Le plancher est haut : hors rafale, les grains doivent rester
         nettement visibles, sinon on ne comprend pas que c'est du sable. */
      var a = g.alpha * (0.78 + souffle * 0.5);
      if (a < 0.035) continue;
      if (a > 1) a = 1;

      var niveau = (a * NIVEAUX - 0.5) | 0;
      if (niveau < 0) niveau = 0;
      seaux[g.teinte][niveau].push(g);
    }

    /* Un carré plutôt qu'un disque : à deux pixels l'œil ne fait pas la
       différence, et `fillRect` coûte une fraction d'un tracé d'arc. */
    for (var t = 0; t < seaux.length; t++) {
      for (var n = 0; n < NIVEAUX; n++) {
        var seau = seaux[t][n];
        if (!seau.length) continue;
        ctx.fillStyle = palette[t][n];
        for (var k = 0; k < seau.length; k++) {
          var s = seau[k];
          ctx.fillRect(s.x, s.y, s.r, s.r);
        }
        seau.length = 0;
      }
    }

    /* Ce que la feuille de style va suivre. */
    var position = Math.max(0, Math.min(100, (fx / Math.max(L, 1)) * 100));
    racine.style.setProperty('--vent', position.toFixed(1));

    /* L'écart entre les deux bouts est large à dessein : resserré, la dérive
       du mot fort passait inaperçue. Il va du brun profond à l'or clair. */
    var chaleur = 0.5 + 0.5 * Math.sin(t * 0.00082);
    var r = Math.round(110 + chaleur * 112);
    var v = Math.round(70 + chaleur * 102);
    var b = Math.round(20 + chaleur * 66);
    racine.style.setProperty('--sable-vif', 'rgb(' + r + ',' + v + ',' + b + ')');

    image = requestAnimationFrame(dessiner);
  }

  var image = 0;

  function demarrer() {
    if (image) return;
    debut = performance.now() - 1;
    image = requestAnimationFrame(dessiner);
  }
  function arreter() {
    if (!image) return;
    cancelAnimationFrame(image);
    image = 0;
  }

  dimensionner();

  var minuteur;
  window.addEventListener('resize', function () {
    clearTimeout(minuteur);
    minuteur = setTimeout(dimensionner, 180);
  });

  if (discret) {
    dessiner(performance.now());
    arreter();
    return;
  }

  /* Rien ne tourne quand l'onglet est en arrière-plan. */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) arreter(); else demarrer();
  });

  demarrer();
})();
