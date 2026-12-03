/* Protech Engineer — homepage interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var setIf = function (name, on) { $$('[data-if="' + name + '"]').forEach(function (el) { el.hidden = !on; }); };

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn');
  var menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    setIf('menuOpen', open);
    setIf('menuClosed', !open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- active section in the nav ---------- */
  if ('IntersectionObserver' in window) {
    var navLinks = $$('.links .na[href^="#"]');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.getAttribute('data-sec');
        navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-sec]').forEach(function (el) { spy.observe(el); });
  }

  /* ---------- reveal on scroll ---------- */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var root = $('.pe');
    if (!root) return;
    var els = $$('.rv, .rv2, .sc-stage, .sc-meta > *, .deck > .pr', root);
    els.forEach(function (el) { el.classList.add('rvx'); });
    root.classList.add('rv-on');
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- hero pixel field ---------- */
  var fieldPaused = false;
  var redrawField = function () {};
  (function () {
    var cv = document.getElementById('pe-field');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, lastT = 2.2;
    var mx = 0, my = 0, cmx = 0, cmy = 0;
    var COLS = 130, ROWS = 58, visible = true, t0 = performance.now();
    function draw(t) {
      lastT = t;
      cmx += (mx - cmx) * 0.05; cmy += (my - cmy) * 0.05;
      ctx.clearRect(0, 0, W, H);
      var narrow = W < 760;
      var sy0 = Math.min(window.scrollY || 0, 900);
      var cx = W * (narrow ? 0.5 : 0.66), horizon = H * (narrow ? 0.34 : 0.16) - sy0 * 0.18, f = Math.max(W, 900) * 0.4;
      for (var r = ROWS - 1; r >= 0; r--) {
        var z = 1.8 + r * 0.26;
        var fade = 1 - r / ROWS;
        for (var c = 0; c < COLS; c++) {
          var x = ((c / (COLS - 1)) - 0.5) * 16;
          var w = Math.sin(x * 0.42 + t * 0.7 + r * 0.16) * 0.55 + Math.cos(r * 0.22 - t * 0.5 + x * 0.18) * 0.45 + Math.sin((x + r * 0.4) * 0.12 - t * 0.3) * 0.25;
          var y = -1.5 + w * 0.55 + cmy * 0.25;
          var sx = cx + (x + cmx * 1.2) * f / z;
          var sy = horizon - y * f / z;
          if (sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;
          var sz = Math.max(0.9, 7 / z);
          ctx.globalAlpha = Math.min(1, fade * (0.28 + 0.8 * (w + 1.2) / 2.4));
          ctx.fillStyle = w > 0.45 ? '#7DD6E6' : (w > -0.2 ? '#5B7CFF' : '#3A4FB8');
          ctx.fillRect(sx, sy, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce || fieldPaused) draw(lastT);
    }
    redrawField = function () { draw(lastT); };
    size();
    window.addEventListener('resize', size);
    if (reduce) { draw(2.2); return; }
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    }
    (function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || fieldPaused) return;
      draw((now - t0) / 1000);
    })(performance.now());
  })();
  var pauseBtn = $('.hx-pause');
  if (pauseBtn) pauseBtn.addEventListener('click', function () {
    fieldPaused = !fieldPaused;
    setIf('fieldPaused', fieldPaused);
    setIf('fieldRunning', !fieldPaused);
    pauseBtn.setAttribute('aria-label', fieldPaused ? 'Play background animation' : 'Pause background animation');
  });

  /* ---------- value panels: pointer light + tilt ---------- */
  $$('.vp-a, .vp-b').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      if (reduce) return;
      el.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
      el.style.transform = 'perspective(1400px) rotateX(' + ((0.5 - py) * 3).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 4).toFixed(2) + 'deg) translateY(-4px)';
    });
    el.addEventListener('mouseleave', function () {
      el.style.transition = 'transform .9s cubic-bezier(.16,1,.3,1)';
      el.style.transform = '';
    });
  });

  /* ---------- end-to-end stepper ---------- */
  (function () {
    var items = $$('.chain li');
    var segs = $$('.segs i');
    var scenes = $$('.e2v .stv');
    var num = $('.e2e-n b');
    if (!items.length) return;
    var cur = 0;
    function setStep(i) {
      cur = i;
      items.forEach(function (li, k) {
        li.classList.toggle('on', k === i);
        li.classList.toggle('done', k < i);
        var b = li.querySelector('button');
        if (b) b.setAttribute('aria-current', k === i ? 'step' : 'false');
      });
      segs.forEach(function (s, k) {
        s.classList.remove('on');
        s.classList.toggle('done', k < i);
      });
      if (segs[i]) { void segs[i].offsetWidth; segs[i].classList.add('on'); }
      scenes.forEach(function (sc, k) { sc.classList.toggle('on', k === i); });
      if (num) num.textContent = '0' + (i + 1);
    }
    items.forEach(function (li, k) {
      var b = li.querySelector('button');
      if (!b) return;
      b.addEventListener('click', function () { if (cur !== k) setStep(k); });
      b.addEventListener('mouseenter', function () { if (cur !== k) setStep(k); });
    });
    segs.forEach(function (s, k) {
      var fill = s.querySelector('b');
      if (fill) fill.addEventListener('animationend', function () { if (cur === k) setStep((k + 1) % items.length); });
    });
    setStep(0);
  })();

  /* ---------- process deck ---------- */
  (function () {
    var panels = $$('.deck > .pr');
    function setProc(i) {
      panels.forEach(function (p, k) {
        var on = k === i;
        p.classList.toggle('on', on);
        var b = p.querySelector('.pr-c'), x = p.querySelector('.pr-x');
        if (b) b.setAttribute('aria-expanded', String(on));
        if (x) x.setAttribute('aria-hidden', String(!on));
      });
    }
    panels.forEach(function (p, k) {
      var b = p.querySelector('.pr-c');
      if (b) b.addEventListener('click', function () { setProc(k); });
    });
  })();

  /* ---------- testimonials ---------- */
  (function () {
    var quotes = $$('.vstage .vq');
    var avatars = $$('.vavs .vav');
    if (!quotes.length) return;
    var cur = Math.max(0, quotes.findIndex(function (q) { return q.classList.contains('on'); }));
    function setT(i) {
      cur = (i + quotes.length) % quotes.length;
      quotes.forEach(function (q, k) {
        q.classList.toggle('on', k === cur);
        q.setAttribute('aria-hidden', String(k !== cur));
      });
      avatars.forEach(function (a, k) {
        a.classList.toggle('on', k === cur);
        a.setAttribute('aria-pressed', String(k === cur));
      });
    }
    avatars.forEach(function (a, k) { a.addEventListener('click', function () { setT(k); }); });
    var nav = $$('.vnav > .ctl');
    if (nav[0]) nav[0].addEventListener('click', function () { setT(cur - 1); });
    if (nav[1]) nav[1].addEventListener('click', function () { setT(cur + 1); });
    quotes.forEach(function (q, k) {
      var bar = q.querySelector('.vprog i');
      if (bar) bar.addEventListener('animationend', function () { if (cur === k) setT(k + 1); });
    });
  })();

  /* ---------- FAQ accordion ---------- */
  (function () {
    var faqs = $$('.fr .fq');
    faqs.forEach(function (f) {
      var b = f.querySelector('.fq-b');
      if (!b) return;
      b.addEventListener('click', function () {
        var open = !f.classList.contains('on');
        faqs.forEach(function (o) {
          o.classList.remove('on');
          var ob = o.querySelector('.fq-b');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
        if (open) { f.classList.add('on'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
  })();

  /* ---------- contact form (front-end only) ---------- */
  var form = $('form.form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    if (btn && btn.firstChild && btn.firstChild.nodeType === 3) btn.firstChild.nodeValue = 'Inquiry received ';
  });
})();
