/* Assistant de demandes — moteur de widget, sans dépendance, sans clé API.
   Usage : <script src="assistant.js"></script><script src="config-xxx.js"></script>
   Le flux est entièrement décrit par la config, donc un client = un fichier de config. */
(function () {
  'use strict';

  /* Style Mon Site Studio : fond sombre, violet, verre dépoli (le verre liquide est posé par verre-liquide.js).
     Toutes les couleurs viennent du thème de la config (variables --msb-*). */
  var CSS = [
    '.msb-launcher{position:fixed;bottom:22px;right:22px;z-index:90;display:flex;align-items:center;gap:10px;',
    'padding:14px 20px 14px 16px;border:1px solid var(--msb-line);border-radius:999px;cursor:pointer;',
    'font:600 15px/1 var(--msb-font);letter-spacing:-.01em;color:var(--msb-fg);background:var(--msb-glass);',
    '-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);',
    'box-shadow:0 10px 34px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);',
    'transition:transform .5s var(--msb-ease),border-color .3s,opacity .3s}',
    '.msb-launcher:hover{transform:translateY(-3px);border-color:var(--msb-accent)}',
    '.msb-launcher[hidden]{display:none}',
    '.msb-launcher.verre-liquide{background:var(--msb-glass-light)}',
    '.msb-dot{position:relative;width:9px;height:9px;border-radius:50%;background:var(--msb-accent);flex:0 0 auto}',
    '.msb-dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid var(--msb-accent);',
    'opacity:0;animation:msb-ping 2.4s var(--msb-ease) infinite}',
    '@keyframes msb-ping{0%{opacity:.7;transform:scale(.6)}80%,100%{opacity:0;transform:scale(1.6)}}',
    '.msb-panel{position:fixed;bottom:22px;right:22px;z-index:91;width:390px;max-width:calc(100vw - 32px);',
    'height:600px;max-height:calc(100vh - 44px);display:flex;flex-direction:column;overflow:hidden;',
    'border-radius:26px;background:var(--msb-glass);color:var(--msb-fg);font:15px/1.5 var(--msb-font);',
    '-webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);',
    'border:1px solid var(--msb-line);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.07);',
    'opacity:0;transform:translateY(16px) scale(.97);transform-origin:bottom right;pointer-events:none;',
    'transition:opacity .35s var(--msb-ease),transform .5s var(--msb-ease)}',
    '.msb-panel.verre-liquide{background:var(--msb-glass-light)}',
    '.msb-panel.msb-open{opacity:1;transform:none;pointer-events:auto}',
    '.msb-head{display:flex;align-items:center;gap:12px;padding:16px 16px 14px 18px;border-bottom:1px solid var(--msb-line);flex:0 0 auto}',
    '.msb-avatar{position:relative;width:38px;height:38px;border-radius:50%;background:var(--msb-soft);color:var(--msb-fg);',
    'border:1px solid var(--msb-line);display:grid;place-items:center;font:800 17px/1 var(--msb-font);letter-spacing:-.04em;flex:0 0 auto}',
    '.msb-avatar b{color:var(--msb-accent)}',
    '.msb-avatar::after{content:"";position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;',
    'background:#5EE3A1;border:2px solid #1B1A21}',
    '.msb-title{font-weight:700;font-size:15.5px;letter-spacing:-.02em}',
    '.msb-sub{font-size:12.5px;color:var(--msb-muted)}',
    '.msb-x{margin-left:auto;width:34px;height:34px;border:1px solid var(--msb-line);background:transparent;color:var(--msb-muted);',
    'cursor:pointer;font-size:20px;line-height:1;border-radius:50%;display:grid;place-items:center;transition:all .25s}',
    '.msb-x:hover{color:var(--msb-fg);border-color:var(--msb-fg)}',
    '.msb-log{position:relative;flex:1 1 auto;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;',
    'scrollbar-width:thin;scrollbar-color:var(--msb-line) transparent;overscroll-behavior:contain}',
    '.msb-row{display:flex;animation:msb-in .45s var(--msb-ease) both}',
    '@keyframes msb-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.msb-row.me{justify-content:flex-end}',
    '.msb-bub{max-width:86%;padding:11px 15px;border-radius:20px;background:var(--msb-soft);border:1px solid var(--msb-line);',
    'border-bottom-left-radius:6px;white-space:pre-wrap;word-break:break-word}',
    '.msb-row.me .msb-bub{background:var(--msb-accent);color:var(--msb-on-accent);border-color:transparent;font-weight:500;',
    'border-bottom-left-radius:20px;border-bottom-right-radius:6px}',
    '.msb-typing{display:flex;gap:4px;padding:12px 4px}',
    '.msb-typing i{width:7px;height:7px;border-radius:50%;background:var(--msb-muted);animation:msb-b 1.1s infinite}',
    '.msb-typing i:nth-child(2){animation-delay:.15s}.msb-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes msb-b{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}',
    '.msb-foot{flex:0 0 auto;border-top:1px solid var(--msb-line);padding:12px 14px 14px}',
    '.msb-foot:empty{display:none}',
    '.msb-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.msb-chip{padding:10px 15px;border:1px solid var(--msb-line);border-radius:999px;background:rgba(255,255,255,.04);',
    'color:var(--msb-fg);font:500 14px/1.2 var(--msb-font);cursor:pointer;text-align:left;transition:all .25s var(--msb-ease)}',
    '.msb-chip:hover{border-color:var(--msb-accent);color:var(--msb-accent);background:rgba(185,168,255,.08)}',
    '.msb-chip.main{background:var(--msb-fg);color:var(--msb-bg);border-color:transparent;font-weight:600}',
    '.msb-chip.main:hover{background:var(--msb-accent);color:var(--msb-on-accent)}',
    '.msb-form{display:flex;gap:8px}',
    '.msb-in{flex:1;padding:12px 16px;border:1px solid var(--msb-line);border-radius:999px;background:rgba(255,255,255,.04);',
    'color:var(--msb-fg);font:15px var(--msb-font);min-width:0}',
    '.msb-in::placeholder{color:var(--msb-muted)}',
    '.msb-in:focus{outline:none;border-color:var(--msb-accent)}',
    '.msb-send{border:0;border-radius:999px;background:var(--msb-fg);color:var(--msb-bg);',
    'padding:0 18px;font:600 15px var(--msb-font);cursor:pointer;transition:background .25s}',
    '.msb-send:hover{background:var(--msb-accent);color:var(--msb-on-accent)}',
    '.msb-note{font-size:12px;color:var(--msb-muted);margin-top:9px;text-align:center}',
    '.msb-err{color:#FF8A8A;font-size:12.5px;margin-top:8px;padding-left:6px}',
    /* Téléphone : au-dessus de la barre d'onglets du site, et plein écran une fois ouvert */
    '@media (max-width:760px){.msb-launcher{bottom:calc(var(--tab,0px) + var(--safe,0px) + 14px);right:14px;padding:12px 16px 12px 14px;font-size:14px}}',
    '@media (max-width:520px){.msb-panel{inset:0;width:auto;height:auto;max-width:none;max-height:none;border-radius:0;border:0;',
    'padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);z-index:120;',
    'background:var(--msb-bg)}.msb-panel.verre-liquide{background:var(--msb-bg)}',
    '.msb-in{font-size:16px}}',
    '@media (prefers-reduced-motion:reduce){.msb-row,.msb-dot::after{animation:none}}'
  ].join('');

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  /* Remplace {{cle}} par la réponse correspondante. */
  function fill(tpl, answers) {
    return String(tpl).replace(/\{\{(\w+)\}\}/g, function (_, k) {
      var v = answers[k];
      return v == null || v === '' ? '—' : v;
    });
  }

  function Assistant(cfg) {
    this.cfg = cfg;
    this.answers = {};
    this.history = [];
    this.build();
    this.go(cfg.start || cfg.steps[0].id);
  }

  Assistant.prototype.build = function () {
    var self = this, c = this.cfg, t = c.theme || {};
    var style = el('style');
    style.textContent =
      ':root{--msb-font:' + (t.font || 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif') + ';' +
      '--msb-accent:' + (t.accent || '#111827') + ';--msb-on-accent:' + (t.onAccent || '#ffffff') + ';' +
      '--msb-bg:' + (t.bg || '#ffffff') + ';--msb-fg:' + (t.fg || '#111827') + ';' +
      '--msb-muted:' + (t.muted || '#6b7280') + ';--msb-line:' + (t.line || '#e5e7eb') + ';' +
      '--msb-soft:' + (t.soft || '#f3f4f6') + ';' +
      '--msb-glass:' + (t.glass || t.bg || '#ffffff') + ';--msb-glass-light:' + (t.glassLight || t.glass || t.bg || '#ffffff') + ';' +
      '--msb-ease:cubic-bezier(.22,1,.36,1)}' + CSS;
    document.head.appendChild(style);

    this.launcher = el('button', 'msb-launcher');
    this.launcher.appendChild(el('span', 'msb-dot'));
    this.launcher.appendChild(el('span', null, c.launcher || 'Une question ?'));
    this.launcher.setAttribute('aria-label', c.openLabel || 'Ouvrir l’assistant');

    this.panel = el('div', 'msb-panel');
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', c.name || 'Assistant');

    var head = el('div', 'msb-head');
    var av = el('div', 'msb-avatar'), mono = el('span', null, c.monogram || (c.name || 'A').trim().charAt(0).toUpperCase());
    if (c.monogramDot) mono.appendChild(el('b', null, '.'));
    av.appendChild(mono);
    head.appendChild(av);
    var wrap = el('div');
    wrap.appendChild(el('div', 'msb-title', c.name || 'Assistant'));
    wrap.appendChild(el('div', 'msb-sub', c.tagline || 'Réponse immédiate'));
    head.appendChild(wrap);
    var x = el('button', 'msb-x', '×');
    x.setAttribute('aria-label', c.closeLabel || 'Fermer');
    head.appendChild(x);

    this.log = el('div', 'msb-log');
    this.log.setAttribute('aria-live', 'polite');
    this.foot = el('div', 'msb-foot');
    this.panel.appendChild(head);
    this.panel.appendChild(this.log);
    this.panel.appendChild(this.foot);
    document.body.appendChild(this.launcher);
    document.body.appendChild(this.panel);

    this.launcher.onclick = function () { self.open(); };
    x.onclick = function () { self.close(); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && self.panel.classList.contains('msb-open')) self.close();
    });
    /* Tout bouton de la page avec data-assistant ouvre l'assistant */
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-assistant]');
      if (t) { e.preventDefault(); self.open(); }
    });
    if (c.autoOpen) setTimeout(function () { self.open(); }, c.autoOpen);
  };

  Assistant.prototype.open = function () {
    this.panel.classList.add('msb-open');
    this.launcher.hidden = true;
    var f = this.panel.querySelector('.msb-in');
    if (f && window.innerWidth > 520) f.focus();
  };

  Assistant.prototype.close = function () {
    this.panel.classList.remove('msb-open');
    this.launcher.hidden = false;
  };

  Assistant.prototype.say = function (text, mine) {
    var row = el('div', 'msb-row' + (mine ? ' me' : ''));
    /* Typographie française : espace insécable avant : ; ? ! */
    row.appendChild(el('div', 'msb-bub', mine ? text : String(text).replace(/ ([:;?!»])/g, '\u00a0$1')));
    this.log.appendChild(row);
    this.lastBot = mine ? null : row;
    this.follow();
    this.history.push({ from: mine ? 'visiteur' : 'bot', text: text });
  };

  /* Fait défiler la conversation. Un long message du bot reste lisible depuis son début. */
  Assistant.prototype.follow = function () {
    var log = this.log, r = this.lastBot;
    if (r && r.parentNode && r.offsetHeight > log.clientHeight * 0.55) log.scrollTop = r.offsetTop - 14;
    else log.scrollTop = log.scrollHeight;
  };

  /* Affiche les points de saisie puis exécute fn. Donne un rythme humain. */
  Assistant.prototype.pause = function (fn) {
    var self = this, t = el('div', 'msb-typing');
    t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i'));
    this.log.appendChild(t);
    this.log.scrollTop = this.log.scrollHeight;
    setTimeout(function () { t.remove(); fn(); }, self.cfg.delay || 420);
  };

  Assistant.prototype.step = function (id) {
    for (var i = 0; i < this.cfg.steps.length; i++) {
      if (this.cfg.steps[i].id === id) return this.cfg.steps[i];
    }
    return null;
  };

  /* Détermine l'étape suivante : `next` peut être un id ou une fonction. */
  Assistant.prototype.advance = function (step) {
    var n = typeof step.next === 'function' ? step.next(this.answers) : step.next;
    if (n) this.go(n); else this.finish();
  };

  Assistant.prototype.go = function (id) {
    var self = this, step = this.step(id);
    if (!step) return this.finish();
    this.current = step;
    this.foot.textContent = '';
    this.pause(function () {
      var q = typeof step.say === 'function' ? step.say(self.answers) : step.say;
      function suite(texte) {
        if (texte) self.say(fill(texte, self.answers));
        if (step.type === 'message') return self.advance(step);
        self.render(step);
      }
      /* Réponse qui arrive plus tard (vraie IA) : les points de saisie restent pendant l'attente. */
      if (q && typeof q.then === 'function') {
        var t = el('div', 'msb-typing');
        t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i'));
        self.log.appendChild(t);
        self.log.scrollTop = self.log.scrollHeight;
        q.then(function (texte) { t.remove(); suite(texte); });
        return;
      }
      suite(q);
    });
  };

  Assistant.prototype.render = function (step) {
    var self = this;
    this.foot.textContent = '';

    if (step.type === 'choices') {
      var chips = el('div', 'msb-chips');
      step.choices.forEach(function (ch) {
        var label = typeof ch === 'string' ? ch : ch.label;
        var value = typeof ch === 'string' ? ch : (ch.value != null ? ch.value : ch.label);
        var b = el('button', 'msb-chip' + (ch.main ? ' main' : ''), label);
        b.onclick = function () {
          self.answers[step.key || step.id] = value;
          self.say(label, true);
          self.foot.textContent = '';
          if (ch.next) self.go(ch.next); else self.advance(step);
        };
        chips.appendChild(b);
      });
      this.foot.appendChild(chips);
      this.follow();
      return;
    }

    var form = el('form', 'msb-form');
    var input = el('input', 'msb-in');
    input.type = step.type === 'tel' ? 'tel'
      : step.type === 'date' ? 'date'
      : step.type === 'email' ? 'email' : 'text';
    input.placeholder = step.placeholder || 'Votre réponse…';
    if (step.type === 'date') input.min = new Date().toISOString().slice(0, 10);
    var send = el('button', 'msb-send', step.type === 'date' ? 'OK' : (self.cfg.sendLabel || 'Envoyer'));
    form.appendChild(input);
    form.appendChild(send);
    this.foot.appendChild(form);
    if (step.note) this.foot.appendChild(el('div', 'msb-note', step.note));
    this.follow();

    form.onsubmit = function (e) {
      e.preventDefault();
      var v = input.value.trim();
      var bad = step.validate ? step.validate(v) : (v ? null : (self.cfg.emptyLabel || 'Merci de répondre.'));
      var old = self.foot.querySelector('.msb-err');
      if (old) old.remove();
      if (bad) { self.foot.appendChild(el('div', 'msb-err', bad)); return; }
      self.answers[step.key || step.id] = v;
      self.say(v, true);
      self.foot.textContent = '';
      self.advance(step);
    };
    if (window.innerWidth > 520) input.focus();
  };

  Assistant.prototype.finish = function () {
    var self = this, c = this.cfg;
    var lead = {
      recu_le: new Date().toISOString(),
      page: location.href,
      reponses: this.answers,
      conversation: this.history
    };
    try {
      var all = JSON.parse(localStorage.getItem('msb_leads') || '[]');
      all.push(lead);
      localStorage.setItem('msb_leads', JSON.stringify(all));
    } catch (e) { /* navigation privée : on continue sans stocker */ }

    if (typeof c.onLead === 'function') {
      try { c.onLead(lead); } catch (e) { console.error(e); }
    }
    console.info('[assistant] demande enregistrée', lead);

    this.pause(function () {
      var end = typeof c.closing === 'function' ? c.closing(self.answers) : c.closing;
      self.say(fill(end || 'Merci, votre demande est bien notée.', self.answers));
      self.foot.textContent = '';
      var list = !c.handoff ? [] : (Array.isArray(c.handoff) ? c.handoff : [c.handoff]);
      var chips = el('div', 'msb-chips');
      list.forEach(function (h, i) {
        var b = el('button', 'msb-chip' + (i === 0 ? ' main' : ''), h.label);
        b.onclick = function () {
          var body = fill(h.message, self.answers);
          if (h.kind === 'mail') {
            location.href = 'mailto:' + h.to +
              '?subject=' + encodeURIComponent(fill(h.subject || 'Demande', self.answers)) +
              '&body=' + encodeURIComponent(body);
          } else {
            try { if (navigator.clipboard) navigator.clipboard.writeText(body); } catch (e) {}
            window.open(h.url, '_blank', 'noopener');
          }
        };
        chips.appendChild(b);
      });
      var again = el('button', 'msb-chip', c.restartLabel || 'Recommencer');
      again.onclick = function () { self.restart(); };
      chips.appendChild(again);
      self.foot.appendChild(chips);
      var note = list.length && list[0].note;
      if (note) self.foot.appendChild(el('div', 'msb-note', note));
      self.follow();
    });
  };

  Assistant.prototype.restart = function () {
    this.answers = {};
    this.history = [];
    this.log.textContent = '';
    this.go(this.cfg.start || this.cfg.steps[0].id);
  };

  window.Assistant = {
    init: function (cfg) {
      function start() { window.__msb = new Assistant(cfg); }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
    },
    /* Récupère les demandes stockées sur ce navigateur (debug / export). */
    leads: function () {
      try { return JSON.parse(localStorage.getItem('msb_leads') || '[]'); } catch (e) { return []; }
    }
  };
})();

