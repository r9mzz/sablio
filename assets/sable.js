/* Sablio — la tempête de sable.

   Trois choses tournent ici :
   1. des grains réels sur un canvas fixe derrière toute la page ;
   2. trois dunes de lumière qui traversent lentement, décalées dans le temps ;
   3. une traînée claire qui suit le curseur.

   Le canvas ne dessine que les grains. Les dunes et la traînée sont des
   éléments CSS que ce script déplace par `transform` : c'est le compositeur
   qui travaille, pas le processeur.

   Le bouclage est invisible parce que chaque dune naît et meurt à zéro
   d'intensité (enveloppe en sinus) : rien ne saute d'un bord à l'autre. */
(function () {
  'use strict';

  var toile = document.querySelector('.tempete');
  if (!toile || !toile.getContext) return;

  var ctx = toile.getContext('2d', { alpha: true });
  var racine = document.documentElement;
  var discret = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Les tons du sable, relevés sur la photo du sablier. Les foncés reviennent
     deux fois : sur un papier clair, le doré pâle disparaît. */
  var TONS = [
    [232, 194, 106],
    [192, 138, 46],
    [192, 138, 46],
    [122, 79, 24],
    [122, 79, 24],
    [92, 58, 18]
  ];

  /* Les dunes. `phase` les décale dans le cycle pour qu'il y en ait toujours
     une en vue, `hauteur` les étage, `large` les étire — une dune est bien
     plus large que haute, sinon elle passe comme un éclair. */
  var DUNES = [
    { phase: 0.00, hauteur: 0.20, large: 1.15, ampleur: 1.00, lenteur: 1.00 },
    { phase: 0.38, hauteur: 0.52, large: 0.86, ampleur: 0.74, lenteur: 1.37 },
    { phase: 0.71, hauteur: 0.33, large: 1.02, ampleur: 0.58, lenteur: 0.82 }
  ];
  var CYCLE = 30000;

  var L = 0, H = 0, dpr = 1;
  var grains = [];
  var debut = performance.now();
  var image = 0;

  /* Le curseur. `tx`/`ty` suivent la souris avec du retard : c'est ce retard
     qui fait la traînée. */
  var souris = { x: -9999, y: -9999, tx: -9999, ty: -9999, actif: false };
  var RAYON = 190;

  window.addEventListener('pointermove', function (e) {
    souris.x = e.clientX;
    souris.y = e.clientY;
    if (!souris.actif) { souris.tx = souris.x; souris.ty = souris.y; }
    souris.actif = true;
  }, { passive: true });

  window.addEventListener('pointerleave', function () { souris.actif = false; }, { passive: true });

  /* Les grains changent d'opacité à chaque image. Les dessiner un par un
     demandait deux changements d'état par grain. On les range donc dans des
     seaux (teinte × niveau d'opacité) : une couleur posée par seau. */
  var NIVEAUX = 8;
  var palette = [];
  var seaux = [];

  for (var t0 = 0; t0 < TONS.length; t0++) {
    palette[t0] = [];
    seaux[t0] = [];
    for (var n0 = 0; n0 < NIVEAUX; n0++) {
      palette[t0][n0] = 'rgba(' + TONS[t0][0] + ',' + TONS[t0][1] + ',' + TONS[t0][2] + ','
        + ((n0 + 1) / NIVEAUX).toFixed(3) + ')';
      seaux[t0][n0] = [];
    }
  }

  function hasard(a, b) { return a + Math.random() * (b - a); }

  function semer() {
    var nombre = Math.min(1300, Math.round((L * H) / 1700));
    grains = [];
    for (var i = 0; i < nombre; i++) {
      var g = {
        x: Math.random() * L,
        y: Math.random() * H,
        r: hasard(0.5, 2.1),
        masse: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        teinte: (Math.random() * TONS.length) | 0,
        alpha: hasard(0.3, 0.85),
        /* Décalage laissé par le curseur, qui se résorbe tout seul. */
        ex: 0,
        ey: 0
      };
      g.masse = 0.35 + g.r / 2.4;
      g.vy = 4 + g.r * 9;
      grains.push(g);
    }
  }

  function dimensionner() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    L = toile.clientWidth;
    H = toile.clientHeight;
    toile.width = Math.round(L * dpr);
    toile.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    semer();
  }

  /* Position et intensité d'une dune, à l'instant t. */
  var dunesX = [0, 0, 0];
  var dunesForce = [0, 0, 0];

  function placerDunes(t) {
    for (var i = 0; i < DUNES.length; i++) {
      var d = DUNES[i];
      var p = ((t / (CYCLE * d.lenteur)) + d.phase) % 1;

      /* Elle entre franchement hors cadre et en ressort de même, donc on ne
         la voit jamais apparaître ni disparaître sur place. */
      dunesX[i] = (-0.35 + p * 1.7) * L;

      /* Enveloppe : zéro aux deux bouts, pleine au milieu. C'est elle qui
         supprime le saut au rebouclage. */
      dunesForce[i] = Math.sin(Math.PI * p) * d.ampleur;
    }
  }

  function dessiner(maintenant) {
    var t = maintenant - debut;
    placerDunes(t);

    /* Le curseur, rattrapé avec juste ce qu'il faut de retard. À 0,12 la tache
       claire se faisait distancer et paraissait décrochée ; à 0,34 elle colle
       au curseur tout en gardant une traîne. */
    if (souris.actif) {
      souris.tx += (souris.x - souris.tx) * 0.34;
      souris.ty += (souris.y - souris.ty) * 0.34;
    }

    ctx.clearRect(0, 0, L, H);

    for (var i = 0; i < grains.length; i++) {
      var g = grains[i];

      /* Le souffle du grain, c'est la dune la plus proche. Large, pour que la
         tempête ne soit pas une bande étroite au milieu d'un écran vide. */
      var souffle = 0;
      for (var k = 0; k < DUNES.length; k++) {
        if (dunesForce[k] <= 0) continue;
        var dd = Math.abs(g.x - dunesX[k]) / (DUNES[k].large * 980);
        if (dd >= 1) continue;
        var s = (1 - dd) * (1 - dd) * dunesForce[k];
        if (s > souffle) souffle = s;
      }

      var vent = 22 * Math.sin(t * 0.00031 + g.y * 0.0026) + 11 * Math.sin(t * 0.00071 + 2.1);
      g.x += (vent * (1 + souffle * 2.6) / g.masse) * 0.016;
      g.y += (g.vy * (0.22 + souffle * 0.9)) * 0.016;
      g.x += Math.sin(t * 0.0011 + g.phase) * 0.12;

      /* Le creux sous le curseur. Le décalage est mémorisé puis se résorbe :
         le sable reste écarté un instant après le passage, au lieu de revenir
         d'un coup dès que la souris s'éloigne. */
      if (souris.actif) {
        var dx = (g.x + g.ex) - souris.x;
        var dy = (g.y + g.ey) - souris.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < RAYON * RAYON && d2 > 1) {
          var dist = Math.sqrt(d2);
          var force = 1 - dist / RAYON;
          force = force * force * 62 / g.masse;
          g.ex += (dx / dist) * force * 0.06;
          g.ey += (dy / dist) * force * 0.06;
        }
      }
      g.ex *= 0.94;
      g.ey *= 0.94;

      if (g.y - g.r > H) { g.y = -g.r; g.x = Math.random() * L; g.ex = 0; g.ey = 0; }
      if (g.x - g.r > L) g.x = -g.r;
      if (g.x + g.r < 0) g.x = L + g.r;

      var a = g.alpha * (0.78 + souffle * 0.5);
      if (a < 0.035) continue;
      if (a > 1) a = 1;

      var niveau = (a * NIVEAUX - 0.5) | 0;
      if (niveau < 0) niveau = 0;
      seaux[g.teinte][niveau].push(g);
    }

    /* Un carré plutôt qu'un disque : à deux pixels l'œil ne fait pas la
       différence, et `fillRect` coûte une fraction d'un tracé d'arc. */
    for (var tt = 0; tt < seaux.length; tt++) {
      for (var nn = 0; nn < NIVEAUX; nn++) {
        var seau = seaux[tt][nn];
        if (!seau.length) continue;
        ctx.fillStyle = palette[tt][nn];
        for (var j = 0; j < seau.length; j++) {
          var s2 = seau[j];
          ctx.fillRect(s2.x + s2.ex, s2.y + s2.ey, s2.r, s2.r);
        }
        seau.length = 0;
      }
    }

    publier(t);
    image = requestAnimationFrame(dessiner);
  }

  function publier(t) {
    for (var i = 0; i < DUNES.length; i++) {
      var x = dunesX[i];
      var y = DUNES[i].hauteur * H;

      /* La souris écarte aussi les dunes : elles fuient le curseur, plus
         mollement que les grains puisqu'elles sont immenses. */
      if (souris.actif) {
        var dx = x - souris.x;
        var dy = y - souris.y;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 620) {
          var p = (1 - dist / 620) * 90;
          x += (dx / dist) * p;
          y += (dy / dist) * p;
        }
      }

      var n = i + 1;
      racine.style.setProperty('--n' + n + 'x', Math.round(x) + 'px');
      racine.style.setProperty('--n' + n + 'y', Math.round(y) + 'px');
      racine.style.setProperty('--n' + n + 'o', dunesForce[i].toFixed(3));
    }

    if (souris.actif) {
      racine.style.setProperty('--tx', Math.round(souris.tx) + 'px');
      racine.style.setProperty('--ty', Math.round(souris.ty) + 'px');
      racine.style.setProperty('--to', '1');
    } else {
      racine.style.setProperty('--to', '0');
    }

    /* La teinte du moment, que le mot fort des titres suit. Elle monte avec
       la dune la plus forte : le mot s'éclaire quand la tempête passe. */
    var force = Math.max(dunesForce[0], dunesForce[1], dunesForce[2]);
    var chaleur = 0.5 + 0.5 * Math.sin(t * 0.00062) * 0.6 + force * 0.3;
    if (chaleur > 1) chaleur = 1;
    racine.style.setProperty('--sable-vif',
      'rgb(' + Math.round(110 + chaleur * 112) + ','
             + Math.round(70 + chaleur * 102) + ','
             + Math.round(20 + chaleur * 66) + ')');
  }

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
    placerDunes(0);
    dessiner(performance.now());
    arreter();
    return;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) arreter(); else demarrer();
  });

  demarrer();
})();
