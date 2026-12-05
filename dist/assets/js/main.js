/* Imperial Environmental Services — Design 2 · shared behaviour
   Plain script (no modules) so the site runs from file://. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap;
  var hasGSAP = !!G;
  var ST = window.ScrollTrigger;
  var Split = window.SplitText;

  if (hasGSAP) {
    if (ST) G.registerPlugin(ST);
    if (Split) G.registerPlugin(Split);
  }
  if (!hasGSAP) { root.classList.remove('motion'); }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var headerH = function () {
    return parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 80;
  };

  /* ------------------------------------------------------------------
     Ready queue: page entrance animations start once everything is wired up
     ------------------------------------------------------------------ */
  var readyFns = [], isReady = false;
  function onReady(fn) { if (isReady) fn(0); else readyFns.push(fn); }
  function fireReady(delay) {
    if (isReady) return;
    isReady = true;
    readyFns.forEach(function (fn) { fn(delay || 0); });
    readyFns = [];
  }
  function fontsReady(cb) {
    var done = false, go = function () { if (!done) { done = true; cb(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1200);
  }

  /* ------------------------------------------------------------------
     Smooth scroll (Lenis)
     ------------------------------------------------------------------ */
  var lenis = null;
  if (!reduce && window.Lenis && hasGSAP) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    if (ST) lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
    window.imperialLenis = lenis;
  }
  function scrollToEl(el, immediate) {
    if (!el) return;
    var bar = document.querySelector('.svc-toc');   // services page: the sticky contents bar sits under the header
    var off = -(headerH() + 24 + (bar ? bar.offsetHeight : 0));
    if (lenis) lenis.scrollTo(el, { offset: off, immediate: !!immediate, duration: 1.5 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset + off, behavior: (immediate || reduce) ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------
     Header: solid on scroll, tucks away on scroll down
     ------------------------------------------------------------------ */
  var header = $('.header');
  if (header) {
    var lastY = window.pageYOffset, ticking = false;
    var onScroll = function () {
      var y = window.pageYOffset;
      header.classList.toggle('is-scrolled', y > 12);
      if (!root.classList.contains('menu-open')) {
        if (y > 480 && y > lastY + 2) header.classList.add('is-hidden');
        else if (y < lastY - 2 || y <= 480) header.classList.remove('is-hidden');
      }
      root.classList.toggle('header-hidden', header.classList.contains('is-hidden'));
      lastY = y; ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------
     Regulatory Resources: the search bar gets its hairline only while pinned
     ------------------------------------------------------------------ */
  (function () {
    var tools = $('.lib-tools');
    if (!tools) return;
    var queued = false;
    var check = function () {
      queued = false;
      var stuck = getComputedStyle(tools).position === 'sticky' && tools.getBoundingClientRect().top <= headerH();
      tools.classList.toggle('is-stuck', stuck);
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(check); } }, { passive: true });
    window.addEventListener('resize', check);
    check();
  })();

  /* ------------------------------------------------------------------
     Back to top: glass disc, bottom right, on every page
     ------------------------------------------------------------------ */
  (function () {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
    document.body.appendChild(btn);
    var queued = false;
    var show = function () {
      queued = false;
      var on = window.pageYOffset > Math.max(600, window.innerHeight * .9);
      btn.classList.toggle('is-on', on);
      btn.tabIndex = on ? 0 : -1;
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(show); } }, { passive: true });
    show();
    btn.addEventListener('click', function () {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  })();

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var menuBtn = $('.menu-btn'), mnav = $('.mnav');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    if (mnav) mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { header && header.classList.remove('is-hidden'); lenis && lenis.stop(); }
    else { lenis && lenis.start(); }
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1060) setMenu(false); });
  }

  /* ------------------------------------------------------------------
     The mark drawing itself in (contact success state)
     ------------------------------------------------------------------ */
  function markParts(svg) {
    return {
      outer: [$('.im-blade--outer-l', svg), $('.im-blade--outer-r', svg)],
      inner: [$('.im-blade--inner-l', svg), $('.im-blade--inner-r', svg)],
      drop: $('.im-drop', svg)
    };
  }
  // Blades rise in mirrored pairs, outer then inner; the drop settles last.
  function drawMark(tl, svg, at, speed) {
    var p = markParts(svg), s = speed || 1;
    tl.fromTo(p.outer, { y: 260, scaleY: .55, opacity: 0, transformOrigin: '50% 100%' },
      { y: 0, scaleY: 1, opacity: 1, duration: 1.15 * s, ease: 'expo.out' }, at)
      .fromTo(p.inner, { y: 220, scaleY: .55, opacity: 0, transformOrigin: '50% 100%' },
        { y: 0, scaleY: 1, opacity: 1, duration: 1.15 * s, ease: 'expo.out' }, at + .16 * s)
      .fromTo(p.drop, { y: -150, scale: .55, opacity: 0, transformOrigin: '50% 100%' },
        { y: 0, scale: 1, opacity: 1, duration: 1.2 * s, ease: 'expo.out' }, at + .55 * s);
    return tl;
  }

  /* ------------------------------------------------------------------
     In-page anchors scroll smoothly; links to other pages navigate normally
     ------------------------------------------------------------------ */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    var file = href.split('#')[0], hash = href.split('#')[1];
    var here = location.pathname.split('/').pop() || 'index.html';
    if (!hash || (file && file !== here)) return;
    var t = document.getElementById(hash);
    if (!t) return;
    e.preventDefault();
    if (root.classList.contains('menu-open')) setMenu(false);
    scrollToEl(t);
    history.replaceState(null, '', '#' + hash);
  });

  /* ------------------------------------------------------------------
     Split headings (line-masked reveals)
     ------------------------------------------------------------------ */
  function splitReveal(el, delay) {
    if (!el) return;
    if (!hasGSAP || !Split || reduce) { el.style.visibility = 'visible'; return; }
    var played = false;
    Split.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit: function (self) {
        el.style.visibility = 'visible';
        if (played) return;
        played = true;
        // Each line rises out of a clipping box. A clip has a hard edge, which shows as a straight cut
        // through the letters mid-rise, so while the lines move the boxes get a soft, feathered bottom
        // edge (CSS .is-revealing) that relaxes back to nothing as the lines settle, and the lines fade
        // in as they rise.
        var d = delay || 0, n = self.lines.length;
        el.classList.add('is-revealing');
        G.fromTo(el, { '--reveal-fade': '0.9em' }, {
          '--reveal-fade': '0em', duration: .65, delay: d + .3 + (n - 1) * .11, ease: 'power2.inOut',
          onComplete: function () { el.classList.remove('is-revealing'); el.style.removeProperty('--reveal-fade'); }
        });
        G.from(self.lines, { opacity: 0, duration: .6, stagger: .11, ease: 'power2.out', delay: d });
        return G.from(self.lines, { yPercent: 135, duration: 1.45, stagger: .11, ease: 'expo.out', delay: d });
      }
    });
  }

  function fadeIn(els, delay, stagger) {
    if (!els || !els.length) return;
    if (!hasGSAP || reduce) return;
    G.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: delay || 0, stagger: stagger || .08, clearProps: 'transform' });
  }

  /* ------------------------------------------------------------------
     HOME · "the air clears"
     ------------------------------------------------------------------ */
  function initHero() {
    var hero = $('.hero');
    if (!hero) return;
    var frame = $('.hero__frame', hero), img = $('.hero__img', hero), haze = $('.hero__haze', hero), canvas = $('.hero__dust', hero);
    var title = $('.hero__title', hero);
    var state = { haze: 1, lift: 0 };

    if (!hasGSAP || reduce) {
      if (title) title.style.visibility = 'visible';
      hero.classList.add('is-clear');
      return;
    }
    // hide pre-split, revealed by splitReveal
    G.set([$('.hero__eyebrow', hero), $('.hero__lead', hero), $('.hero__ctas', hero), $('.hero__meta', hero)], { opacity: 0 });

    var dust = canvas ? dustField(canvas, state) : null;

    onReady(function () {
      fontsReady(function () {
        splitReveal(title, .1);
        fadeIn([$('.hero__eyebrow', hero)], 0);
        fadeIn([$('.hero__lead', hero), $('.hero__ctas', hero)], .55, .1);
        fadeIn([$('.hero__meta', hero)], 1.1);
      });
      // The air clears once the photo is properly in view (on phones that is after a short scroll),
      // then the caption confirms the clearance.
      var cleared = false;
      var clearAir = function () {
        if (cleared) return;
        cleared = true;
        G.timeline({ delay: .35, onComplete: function () { hero.classList.add('is-clear'); } })
          .to(img, { filter: 'blur(0px) saturate(1) brightness(1)', scale: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
          .to(haze, { opacity: 0, duration: 2.1, ease: 'power2.inOut' }, .1)
          .to(state, { haze: 0, duration: 2.4, ease: 'power2.inOut' }, 0)
          .to(state, { lift: 1, duration: 1.6, ease: 'power2.in' }, .2);
      };
      if (ST) ST.create({ trigger: frame, start: 'bottom 96%', once: true, onEnter: clearAir });
      else clearAir();
    });

    if (ST) {
      G.to(frame, {
        yPercent: -6, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    if (dust && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? dust.play() : dust.pause(); }).observe(canvas);
    }
  }

  // Dust motes caught in a shaft of sunlight. While the air clears they lift up and out;
  // a few stay, drifting slowly in the light.
  function dustField(canvas, state) {
    var ctx = canvas.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, motes = [], raf = 0, running = false;
    // the shaft runs from the window (upper left) down across the floor
    var beam = function () { return { x1: W * .12, y1: -H * .05, x2: W * .78, y2: H * 1.05, w: Math.max(W, H) * .2 }; };
    function size() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(W * H / 1500, 120, 380));
      motes = [];
      for (var i = 0; i < n; i++) motes.push(mote(true));
    }
    function mote(any) {
      return {
        x: Math.random() * W, y: any ? Math.random() * H : H + 4,
        r: Math.random() < .16 ? 1.5 + Math.random() * 2 : .5 + Math.random() * 1.1,
        vx: (Math.random() - .4) * .16, vy: -(.05 + Math.random() * .2),
        a: .35 + Math.random() * .65, tw: Math.random() * Math.PI * 2, keep: Math.random() < .14,
        out: Math.random() < .5 ? -1 : 1
      };
    }
    function inBeam(m, b) {
      var dx = b.x2 - b.x1, dy = b.y2 - b.y1, len = Math.sqrt(dx * dx + dy * dy);
      var d = Math.abs(dy * m.x - dx * m.y + b.x2 * b.y1 - b.y2 * b.x1) / len;
      return Math.max(0, 1 - d / b.w);
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      var h = state.haze, lift = state.lift, b = beam();
      // soft shaft of light, strongest while the air is hazy
      var g = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
      g.addColorStop(0, 'rgba(255,240,205,' + (.34 * h + .05).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,240,205,0)');
      var nx = (b.y2 - b.y1), ny = -(b.x2 - b.x1), nl = Math.sqrt(nx * nx + ny * ny), ox = nx / nl * b.w, oy = ny / nl * b.w;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(b.x1 - ox * .5, b.y1 - oy * .5); ctx.lineTo(b.x1 + ox * .5, b.y1 + oy * .5);
      ctx.lineTo(b.x2 + ox * 1.4, b.y2 + oy * 1.4); ctx.lineTo(b.x2 - ox * 1.4, b.y2 - oy * 1.4);
      ctx.closePath(); ctx.fill();
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.tw += .02;
        var speed = .5 + h * .8;
        m.x += m.vx * speed + Math.sin(m.tw * .7) * .06 + (m.keep ? 0 : m.out * lift * 1.6);
        m.y += m.vy * speed - (m.keep ? 0 : lift * 3.2);
        if (m.y < -6 || m.x < -6 || m.x > W + 6) {
          // once cleared, only the lingering motes come back
          if (h < .4 && !m.keep) { m.dead = true; continue; }
          var k = m.keep; motes[i] = mote(false); motes[i].keep = k; continue;
        }
        if (m.dead) continue;
        var light = inBeam(m, b);
        var vis = m.keep ? (.4 + .6 * h) : h;
        var alpha = m.a * vis * (.55 + .45 * Math.sin(m.tw)) * (.45 + .9 * light);
        if (alpha <= .01) continue;
        if (m.r > 1.4) {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(255,244,220,' + (alpha * .18).toFixed(3) + ')';
          ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,250,238,' + Math.min(1, alpha).toFixed(3) + ')';
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', function () { size(); });
    return {
      play: function () { if (!running) { running = true; raf = requestAnimationFrame(frame); } },
      pause: function () { running = false; cancelAnimationFrame(raf); }
    };
  }

  /* ------------------------------------------------------------------
     HOME · services index with floating preview
     ------------------------------------------------------------------ */
  function initServiceIndex() {
    var idx = $('.svc-index');
    if (!idx) return;
    var rows = $$('.svc-row', idx);

    if (!fine) {
      rows.forEach(function (row) {
        var link = $('.svc-row__link', row);
        link.addEventListener('click', function (e) {
          if (row.classList.contains('is-open')) return;
          e.preventDefault();
          e.stopPropagation();
          rows.forEach(function (r) { r.classList.remove('is-open'); $('.svc-row__link', r).setAttribute('aria-expanded', 'false'); });
          row.classList.add('is-open');
          link.setAttribute('aria-expanded', 'true');
        });
      });
      return;
    }
    var pv = $('.svc-preview');
    if (!pv || !hasGSAP || reduce) return;
    var imgs = $$('img', pv), current = -1, shown = false, lastX = 0;
    var xTo = G.quickTo(pv, 'x', { duration: .75, ease: 'power3' });
    var yTo = G.quickTo(pv, 'y', { duration: .75, ease: 'power3' });
    var rTo = G.quickTo(pv, 'rotation', { duration: 1, ease: 'power3' });

    idx.addEventListener('pointermove', function (e) {
      if (!shown) { G.set(pv, { x: e.clientX, y: e.clientY }); }
      xTo(e.clientX); yTo(e.clientY);
      rTo(clamp((e.clientX - lastX) * .35, -7, 7));
      lastX = e.clientX;
    });
    rows.forEach(function (row, i) {
      row.addEventListener('pointerenter', function (e) {
        if (!shown) {
          shown = true;
          G.set(pv, { x: e.clientX, y: e.clientY });
          G.to(pv, { autoAlpha: 1, scale: 1, duration: .7, ease: 'expo.out', overwrite: 'auto' });
        }
        swap(i);
      });
    });
    idx.addEventListener('pointerleave', function () {
      shown = false;
      G.to(pv, { autoAlpha: 0, scale: .86, rotation: 0, duration: .5, ease: 'power3.out', overwrite: 'auto' });
    });
    function swap(i) {
      if (i === current) return;
      var prev = imgs[current], next = imgs[i];
      imgs.forEach(function (im) { im.classList.remove('is-leaving'); });
      if (prev) { prev.classList.remove('is-active'); prev.classList.add('is-leaving'); }
      next.classList.add('is-active');
      G.fromTo(next, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: .9, ease: 'expo.out', overwrite: true });
      current = i;
    }
  }

  /* ------------------------------------------------------------------
     HOME · process as stacked sticky cards
     ------------------------------------------------------------------ */
  function initProcessStack() {
    var cards = $$('.pcard');
    if (!cards.length || !hasGSAP || !ST || reduce) return;
    cards.forEach(function (c, i) {
      if (i === cards.length - 1) return;
      var next = cards[i + 1];
      var st = { trigger: next, start: 'top bottom', end: function () { return 'top ' + (headerH() + 40 + (i + 1) * 16) + 'px'; }, scrub: true };
      G.to(c, { scale: .94, ease: 'none', scrollTrigger: st });
      G.to($('.pcard__shade', c), { opacity: .55, ease: 'none', scrollTrigger: { trigger: next, start: st.start, end: st.end, scrub: true } });
    });
  }

  /* ------------------------------------------------------------------
     Before / after slider (mouse, touch, keyboard)
     ------------------------------------------------------------------ */
  function initCompare() {
    $$('.ba').forEach(function (ba) {
      var knob = $('.ba__knob', ba), tagB = $('.ba__tag--before', ba), tagA = $('.ba__tag--after', ba);
      var s = { p: 50 }, drag = false;
      function render() {
        ba.style.setProperty('--pos', s.p + '%');
        var v = Math.round(s.p);
        knob.setAttribute('aria-valuenow', v);
        knob.setAttribute('aria-valuetext', v + '% showing before');
        if (tagB) tagB.style.opacity = s.p < 14 ? 0 : 1;
        if (tagA) tagA.style.opacity = s.p > 86 ? 0 : 1;
      }
      function setP(p, animate) {
        p = clamp(p, 0, 100);
        if (animate && hasGSAP && !reduce) G.to(s, { p: p, duration: .7, ease: 'expo.out', onUpdate: render, overwrite: true });
        else { if (hasGSAP) G.killTweensOf(s); s.p = p; render(); }
      }
      function fromEvent(e) { var r = ba.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
      ba.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        drag = true; ba.classList.add('is-dragging');
        try { ba.setPointerCapture(e.pointerId); } catch (err) {}
        setP(fromEvent(e), e.target !== knob && !knob.contains(e.target));
      });
      ba.addEventListener('pointermove', function (e) { if (drag) setP(fromEvent(e)); });
      var end = function () { drag = false; ba.classList.remove('is-dragging'); };
      ba.addEventListener('pointerup', end);
      ba.addEventListener('pointercancel', end);
      knob.addEventListener('keydown', function (e) {
        var k = e.key, step = e.shiftKey ? 10 : 4;
        if (k === 'ArrowLeft' || k === 'ArrowDown') { setP(s.p - step, true); e.preventDefault(); }
        else if (k === 'ArrowRight' || k === 'ArrowUp') { setP(s.p + step, true); e.preventDefault(); }
        else if (k === 'PageDown') { setP(s.p - 20, true); e.preventDefault(); }
        else if (k === 'PageUp') { setP(s.p + 20, true); e.preventDefault(); }
        else if (k === 'Home') { setP(0, true); e.preventDefault(); }
        else if (k === 'End') { setP(100, true); e.preventDefault(); }
      });
      render();
      // A gentle hint the first time it comes into view.
      if (hasGSAP && ST && !reduce) {
        ST.create({
          trigger: ba, start: 'top 72%', once: true,
          onEnter: function () {
            if (drag) return;
            G.timeline({ onUpdate: render })
              .to(s, { p: 68, duration: 1.1, ease: 'power3.inOut' })
              .to(s, { p: 36, duration: 1.1, ease: 'power3.inOut' })
              .to(s, { p: 50, duration: .9, ease: 'power3.out' });
          }
        });
      }
    });
  }

  /* ------------------------------------------------------------------
     Count-ups
     ------------------------------------------------------------------ */
  function initCounts() {
    var els = $$('[data-count]');
    if (!els.length || !hasGSAP || !ST || reduce) return;
    els.forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')), o = { v: 0 };
      var fmt = function (v) { return Math.round(v).toLocaleString('en-US'); };
      el.textContent = fmt(0);
      ST.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: function () { G.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(o.v); } }); }
      });
    });
  }

  /* ------------------------------------------------------------------
     Parallax inside rounded frames
     ------------------------------------------------------------------ */
  function initParallax() {
    if (!hasGSAP || !ST || reduce) return;
    $$('.frame--parallax').forEach(function (f) {
      var img = $('img', f);
      if (!img) return;
      G.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ------------------------------------------------------------------
     Micro: magnetic buttons, "View" cursor
     ------------------------------------------------------------------ */
  function initMagnetic() {
    if (!fine || !hasGSAP || reduce) return;
    $$('[data-magnetic]').forEach(function (b) {
      var xTo = G.quickTo(b, 'x', { duration: .6, ease: 'power3' }), yTo = G.quickTo(b, 'y', { duration: .6, ease: 'power3' });
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .22);
        yTo((e.clientY - r.top - r.height / 2) * .32);
      });
      b.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }
  function initCursor() {
    if (!fine || !hasGSAP || reduce) return;
    var targets = $$('[data-cursor]');
    if (!targets.length) return;
    var c = document.createElement('div');
    c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var xTo = G.quickTo(c, 'x', { duration: .45, ease: 'power3' }), yTo = G.quickTo(c, 'y', { duration: .45, ease: 'power3' });
    var placed = false;
    window.addEventListener('pointermove', function (e) {
      if (!placed) { G.set(c, { x: e.clientX, y: e.clientY }); placed = true; }
      xTo(e.clientX); yTo(e.clientY);
    }, { passive: true });
    targets.forEach(function (t) {
      t.addEventListener('pointerenter', function () { c.textContent = t.getAttribute('data-cursor') || 'View'; c.classList.add('is-on'); });
      t.addEventListener('pointerleave', function () { c.classList.remove('is-on'); });
    });
  }

  /* ------------------------------------------------------------------
     SERVICES · framed image grows to full-bleed
     ------------------------------------------------------------------ */
  function initExpand() {
    var ex = $('.expand');
    if (!ex) return;
    if (!hasGSAP || !ST || reduce) { root.classList.add('no-motion'); return; }
    var fr = $('.expand__frame', ex), img = $('img', fr), cap = $('.expand__cap', ex), shade = $('.expand__shade', ex);
    var tl = G.timeline({ scrollTrigger: { trigger: ex, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
    tl.fromTo(fr, { clipPath: function () { return 'inset(16% ' + gutterPx() + 'px 16% ' + gutterPx() + 'px round 24px)'; } },
      { clipPath: 'inset(0% 0px 0% 0px round 0px)', ease: 'none', duration: 1 }, 0)
      .fromTo(img, { scale: 1.14 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 1, ease: 'none', duration: .35 }, .4)
      // caption: ink below the frame, then re-appears in bone once the image is under it
      .fromTo(cap, { opacity: 1 }, { opacity: 0, ease: 'none', duration: .1 }, .28)
      .fromTo(cap, { color: '#121614' }, { color: '#ECEAE3', ease: 'none', duration: .01 }, .5)
      .fromTo(cap, { opacity: 0 }, { opacity: 1, ease: 'none', duration: .14, immediateRender: false }, .74);
  }
  function gutterPx() {
    var w = window.innerWidth;
    return Math.round(clamp(w * .052, 20, 104));
  }

  /* ------------------------------------------------------------------
     POWER WASHING · the wash pass: a dull film over the hero photo is cleared
     in one diagonal pass once the photo is in view
     ------------------------------------------------------------------ */
  function initWash() {
    var hero = $('.pwhero');
    if (!hero) return;
    var veil = $('.pwhero__veil', hero), frame = $('.pwhero__frame', hero);
    if (!veil || !hasGSAP || reduce) { hero.classList.add('is-clean'); return; }
    onReady(function () {
      var done = false;
      var wash = function () {
        if (done) return;
        done = true;
        G.fromTo(veil, { '--wash': '-16%' }, {
          '--wash': '116%', duration: 2.3, ease: 'power2.inOut', delay: .9,
          onComplete: function () { hero.classList.add('is-clean'); }
        });
      };
      if (ST) ST.create({ trigger: frame, start: 'top 70%', once: true, onEnter: wash });
      else wash();
    });
    if (ST) {
      G.to(frame, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* SERVICES · table of contents follows the reader */
  function initToc() {
    var toc = $('.svc-toc');
    if (!toc || !('IntersectionObserver' in window)) return;
    var links = $$('a', toc), map = {}, row = $('.svc-toc__inner', toc);
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    // one pill that slides from link to link (the links themselves only change colour)
    var pill = null, current = null;
    if (row) {
      pill = document.createElement('span');
      pill.className = 'svc-toc__pill';
      pill.setAttribute('aria-hidden', 'true');
      row.insertBefore(pill, row.firstChild);
      toc.classList.add('has-pill');
    }
    function place(l, jump) {
      if (!pill || !l) return;
      if (jump) pill.style.transition = 'none';
      pill.style.width = l.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + l.offsetLeft + 'px)';
      if (jump) { void pill.offsetWidth; pill.style.transition = ''; }
      pill.classList.add('is-on');
    }
    // label widths change when the web font arrives or the window is resized
    var replace = function () { place(current, true); };
    window.addEventListener('resize', replace);
    fontsReady(replace);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          var l = map[en.target.id];
          if (!l) return;
          l.classList.add('is-active');
          place(l, !current);   // the first time it simply appears; after that it slides
          current = l;
          // on phones the row scrolls sideways: keep the current link in view
          if (row && row.scrollWidth > row.clientWidth) {
            row.scrollTo({ left: l.offsetLeft - (row.clientWidth - l.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
          }
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.svc[id], #process, #faq').forEach(function (s) { io.observe(s); });
  }

  /* FAQ accordion */
  function initFaq() {
    $$('.faq__item').forEach(function (item) {
      var q = $('.faq__q', item);
      q.addEventListener('click', function () {
        var open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open);
        q.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (ST) setTimeout(function () { ST.refresh(); }, 650);
      });
    });
  }

  /* ------------------------------------------------------------------
     REGULATORY · live search + category filter
     ------------------------------------------------------------------ */
  function initLibrary() {
    var lib = $('[data-lib]');
    if (!lib) return;
    var input = $('#lib-search'), clearBtn = $('.search__clear'), search = $('.search');
    var chips = $$('[data-filter]'), countEl = $('[data-lib-count]'), empty = $('.lib-empty'), emptyQ = $('[data-empty-q]');
    var refs = $$('.ref', lib), cats = $$('.lib-cat', lib);
    var cat = 'all';
    var motion = hasGSAP && !reduce;
    var assemble = null;
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    refs.forEach(function (r) {
      var t = $('.ref__title', r);
      r._title = t.textContent;
      var where = $('.ref__where', r), cat = r.closest('.lib-cat');
      r._hay = [r._title, $('.ref__meta', r).textContent, where ? where.textContent : '', cat ? $('.h2', cat).textContent : '', r.getAttribute('data-keywords') || ''].join(' ').toLowerCase();
    });
    // match at the start of words, so "epa" finds the EPA and not "dEPArtment"
    var wordStart = function (q) { return new RegExp('(^|[^a-z0-9])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); };

    // Rows and categories fold shut or open (height, gap and opacity together),
    // so everything below glides up or down instead of jumping. Typing mid-animation reverses
    // from wherever each piece currently is.
    var PROPS = 'height,opacity,marginTop,overflow';
    var refreshT;
    var refreshSoon = function () { clearTimeout(refreshT); refreshT = setTimeout(function () { if (ST) ST.refresh(); }, 80); };
    var px = function (el, p) { return parseFloat(getComputedStyle(el)[p]) || 0; };
    function syncKids(el) { $$('.ref', el).forEach(function (k) { k.hidden = k._on === false; }); }
    function setOn(el, on, animate) {
      if (el._on === on) return;
      el._on = on;
      if (!animate) {
        if (motion) G.killTweensOf(el);
        el.hidden = !on;
        if (motion) G.set(el, { clearProps: PROPS });
        if (on) syncKids(el);
        return;
      }
      G.killTweensOf(el);
      if (on) {
        var from = el.hidden ? { height: 0, opacity: 0, marginTop: 0 }
                             : { height: el.getBoundingClientRect().height, opacity: px(el, 'opacity'), marginTop: px(el, 'marginTop') };
        el.hidden = false;
        syncKids(el);
        G.set(el, { clearProps: PROPS });
        var to = { height: el.getBoundingClientRect().height, opacity: 1, marginTop: px(el, 'marginTop') };
        from.overflow = 'hidden';
        G.fromTo(el, from, Object.assign(to, { duration: .6, ease: 'power3.inOut', clearProps: PROPS, onComplete: refreshSoon }));
      } else {
        G.set(el, { overflow: 'hidden' });
        G.to(el, { height: 0, opacity: 0, marginTop: 0, duration: .5, ease: 'power3.inOut',
          onComplete: function () { el.hidden = true; G.set(el, { clearProps: PROPS }); syncKids(el); refreshSoon(); } });
      }
    }

    function apply(animate) {
      animate = animate && motion;
      if (assemble && animate) assemble.progress(1);
      var q = input.value.trim().toLowerCase();
      var re = q ? wordStart(q) : null;
      search.classList.toggle('has-value', !!q);
      var shown = 0;
      var perCat = {};
      chips.forEach(function (ch) { perCat[ch.getAttribute('data-filter')] = 0; });
      var want = new Map();
      refs.forEach(function (r) {
        var textOk = !q || re.test(r._hay);
        if (textOk) { perCat.all++; perCat[r.getAttribute('data-cat')]++; }
        var ok = textOk && (cat === 'all' || r.getAttribute('data-cat') === cat);
        want.set(r, ok);
        var t = $('.ref__title', r);
        if (q && ok) {
          var m = re.exec(r._title), i = m ? m.index + m[1].length : -1;
          t.innerHTML = i > -1 ? esc(r._title.slice(0, i)) + '<mark>' + esc(r._title.slice(i, i + q.length)) + '</mark>' + esc(r._title.slice(i + q.length)) : esc(r._title);
        } else t.textContent = r._title;
        if (ok) shown++;
      });
      cats.forEach(function (c) { want.set(c, $$('.ref', c).some(function (r) { return want.get(r); })); });

      // Animate only the outermost piece that changes: a whole category folds as one,
      // rather than each of its rows folding separately inside it.
      var steady = function (el) { return el && el._on !== false && want.get(el); };
      refs.forEach(function (r) {
        if (steady(r.closest('.lib-cat'))) setOn(r, want.get(r), animate);
        else r._on = want.get(r);
      });
      cats.forEach(function (c) { setOn(c, want.get(c), animate); });

      chips.forEach(function (ch) { var n = $('.chip__count', ch); if (n) n.textContent = perCat[ch.getAttribute('data-filter')]; });
      if (countEl) countEl.textContent = shown + (shown === 1 ? ' link' : ' links');
      if (empty) {
        var wasHidden = empty.hidden;
        empty.hidden = shown > 0;
        if (emptyQ) emptyQ.textContent = input.value.trim();
        if (animate && wasHidden && !empty.hidden) G.fromTo(empty, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7, delay: .25, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
      if (!animate) refreshSoon();
    }
    // if the reader has scrolled into the list, bring its top back into view for a new filter
    function toTop() { if (lib.getBoundingClientRect().top < headerH()) scrollToEl(lib); }
    input.addEventListener('input', function () { apply(true); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; apply(true); } });
    clearBtn.addEventListener('click', function () { input.value = ''; apply(true); input.focus(); });
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        if (ch.getAttribute('data-filter') === cat) return;
        cat = ch.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === ch ? 'true' : 'false'); });
        toTop();
        apply(true);
      });
    });
    apply(false);
    // signature: the index assembles itself, row by row (category headings included)
    if (motion) {
      var rows = $$('.lib-cat__head > *, .ref', lib);
      // the rule above each list arrives with its rows, not before them
      var lists = $$('.lib-list', lib);
      G.set(rows, { opacity: 0, y: 14 });
      G.set(lists, { borderTopColor: 'rgba(18, 22, 20, 0)' });
      onReady(function () {
        assemble = G.timeline({ delay: .75 })
          .to(rows, { opacity: 1, y: 0, duration: 1, stagger: .04, ease: 'expo.out', clearProps: 'transform,opacity' }, 0)
          .to(lists, { borderTopColor: 'rgba(18, 22, 20, 1)', duration: 1, stagger: .16, ease: 'power2.out', clearProps: 'borderTopColor' }, 0);
      });
    }
  }

  /* ------------------------------------------------------------------
     ABOUT · portrait unveil + motto read-through
     ------------------------------------------------------------------ */
  function initAbout() {
    var portrait = $('.profile__portrait .frame');
    if (portrait && hasGSAP && !reduce) {
      var img = $('img', portrait);
      G.set(portrait, { clipPath: 'inset(100% 0% 0% 0% round 24px)' });
      onReady(function () {
        G.to(portrait, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.7, ease: 'expo.inOut', delay: .1 });
        G.fromTo(img, { scale: 1.32 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: .25 });
      });
    }
    var motto = $('.motto');
    if (motto && hasGSAP && ST && !reduce) {
      var words = motto.textContent.trim().split(/\s+/);
      motto.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
      G.fromTo($$('.w', motto), { opacity: .16 }, {
        opacity: 1, stagger: .12, ease: 'none',
        scrollTrigger: { trigger: motto, start: 'top 82%', end: 'bottom 45%', scrub: true }
      });
    }
  }

  /* ------------------------------------------------------------------
     CONTACT · form, files, success, map
     ------------------------------------------------------------------ */
  function initContact() {
    var form = $('#inspection-form');
    if (!form) return;
    var success = $('.success'), btn = $('[type="submit"]', form);

    // arriving from a service page (contact.html?service=power-washing) ticks that service
    var want = (location.search.match(/[?&]service=([^&#]+)/) || [])[1];
    if (want) {
      try { want = decodeURIComponent(want).toLowerCase(); } catch (err) { want = ''; }
      $$('input[name="service"]', form).forEach(function (c) {
        if (c.value.toLowerCase().replace(/\s+/g, '-') === want) c.checked = true;
      });
    }

    // Formspree endpoint comes from the form's action. While it still holds the placeholder ID the
    // form runs in demo mode: it validates and shows the thank-you screen but sends nothing.
    var endpoint = form.getAttribute('action') || '';
    var live = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint) && endpoint.indexOf('YOUR_FORM_ID') < 0;
    if (!live) console.warn('Contact form is in demo mode: set the Formspree form ID in contact.html to make it send.');
    var formError = $('.form-error', form);

    function fieldErr(input, msg) {
      var f = input.closest('.field');
      var err = f && $('.field__err', f);
      if (f) f.classList.toggle('is-invalid', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
      return !msg;
    }
    function groupErr(name, msg) {
      var el = $('[data-err="' + name + '"]', form);
      if (el) el.textContent = msg || '';
      return !msg;
    }
    function validate() {
      var ok = true, first = null;
      var name = $('#f-name'), email = $('#f-email'), phone = $('#f-phone');
      var check = function (cond, input, msg) { var good = fieldErr(input, cond ? '' : msg); if (!good) { ok = false; first = first || input; } };
      check(name.value.trim().length > 1, name, 'Add name');
      check(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()), email, email.value.trim() ? 'Add a valid email' : 'Add email');
      check(phone.value.replace(/\D/g, '').length >= 10, phone, phone.value.trim() ? 'Add a valid phone number' : 'Add phone number');
      if (!$('input[name="property"]:checked', form)) { ok = false; groupErr('property', 'Add property type'); first = first || $('input[name="property"]', form); } else groupErr('property', '');
      if (!$('input[name="service"]:checked', form)) { ok = false; groupErr('service', 'Add a service'); first = first || $('input[name="service"]', form); } else groupErr('service', '');
      return { ok: ok, first: first };
    }
    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') fieldErr(el, '');
        if (el.type === 'radio' || el.type === 'checkbox') groupErr(el.name, '');
      });
      el.addEventListener('change', function () { if (el.type === 'radio' || el.type === 'checkbox') groupErr(el.name, ''); });
    });

    // single-choice chips (property type, timeline): clicking the chosen one again clears it.
    // A radio only knows it was already on before the click, so note that on press / Space.
    $$('input[type="radio"]', form).forEach(function (r) {
      var was = false;
      var label = r.closest('label');
      if (label) label.addEventListener('pointerdown', function () { was = r.checked; });
      r.addEventListener('keydown', function (e) { if (e.key === ' ') was = r.checked; });
      r.addEventListener('click', function () {
        if (was) { r.checked = false; r.dispatchEvent(new Event('change', { bubbles: true })); }
        was = false;
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = validate();
      if (!v.ok) { if (v.first) { v.first.focus({ preventScroll: true }); scrollToEl(v.first.closest('.field, .fset') || v.first); } return; }
      btn.classList.add('is-loading'); btn.disabled = true;
      if (formError) formError.hidden = true;

      var name = $('#f-name').value.trim();
      var services = $$('input[name="service"]:checked', form).map(function (c) { return c.value; });
      var tl = $('[name="timeline"]:checked', form);
      var done = function (ok) {
        btn.classList.remove('is-loading'); btn.disabled = false;
        if (!ok) {
          if (formError) { formError.hidden = false; scrollToEl(formError); }
          return;
        }
        $('[data-s-name]', success).textContent = name.split(/\s+/)[0];
        $('[data-s-phone]', success).textContent = $('#f-phone').value.trim();
        $('[data-s-email]', success).textContent = $('#f-email').value.trim();
        $('[data-s-services]', success).textContent = services.join(', ');
        $('[data-s-when]', success).textContent = tl ? tl.value : 'Not specified';
        showSuccess();
      };

      if (!live) { setTimeout(function () { done(true); }, 1100); return; }

      // one readable "services" line instead of a repeated field per ticked box
      var data = new FormData(form);
      data.delete('service');
      data.set('services', services.join(', '));
      if (!tl) data.set('timeline', 'Not specified');
      data.set('_subject', 'Inspection request: ' + name + (services.length ? ' (' + services.join(', ') + ')' : ''));

      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : 0;
      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(timer); done(r.ok); })
        .catch(function () { clearTimeout(timer); done(false); });
    });

    function showSuccess() {
      success.classList.add('is-on');
      success.setAttribute('aria-hidden', 'false');
      var h = $('.h2', success);
      if (hasGSAP && !reduce) {
        var tl = G.timeline();
        tl.fromTo(success, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power2.out' });
        drawMark(tl, $('.success__mark', success), .15, .9);
        tl.fromTo($$('.success > *:not(.success__mark)', success), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, stagger: .08, ease: 'expo.out' }, .5);
      }
      setTimeout(function () { h && h.focus({ preventScroll: true }); }, 50);
      scrollToEl($('.form-card'));
    }
    var again = $('[data-reset]');
    if (again) again.addEventListener('click', function () {
      form.reset();
      if (formError) formError.hidden = true;
      $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
      success.classList.remove('is-on');
      success.setAttribute('aria-hidden', 'true');
      if (hasGSAP) G.set(success, { clearProps: 'opacity' });
      $('#f-name').focus();
    });

    // service-area map: chips and counties highlight each other
    var map = $('.map');
    if (map) {
      var chips = $$('.areas [data-area]');
      var hot = function (area, on) {
        $$('[data-area="' + area + '"], [data-label="' + area + '"]', map).concat(chips.filter(function (c) { return c.getAttribute('data-area') === area; }))
          .forEach(function (el) { el.classList.toggle('is-hot', on); });
      };
      chips.concat($$('.map__area', map)).forEach(function (el) {
        var area = el.getAttribute('data-area');
        el.addEventListener('pointerenter', function () { hot(area, true); });
        el.addEventListener('pointerleave', function () { hot(area, false); });
      });
      // the service area fills in, borough by borough, when the map comes into view
      if (hasGSAP && ST && !reduce) {
        var areas = $$('.map__area', map), pin = $('.map__pin', map);
        G.set(areas, { fillOpacity: 0 });
        G.set(pin, { scale: 0, transformOrigin: '50% 50%' });
        ST.create({
          trigger: map, start: 'top 82%', once: true,
          onEnter: function () {
            G.to(areas, { fillOpacity: .17, duration: 1.2, stagger: .06, ease: 'power2.out', clearProps: 'fillOpacity' });
            G.to(pin, { scale: 1, duration: 1, ease: 'expo.out', delay: .5 });
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------
     Inner page titles
     ------------------------------------------------------------------ */
  function initPageHead() {
    var t = $('[data-split]');
    if (!t) return;
    if (!hasGSAP || !Split || reduce) { t.style.visibility = 'visible'; return; }
    var bits = $$('[data-fade]');
    G.set(bits, { opacity: 0 });
    onReady(function () {
      fontsReady(function () {
        splitReveal(t, .05);
        fadeIn(bits, .45, .1);
      });
    });
  }

  /* ------------------------------------------------------------------
     Content entrance (every page)
     [data-enter]        the block rises in
     [data-enter="kids"] its children rise in one after another
     [data-enter="fade"] opacity only, for blocks that already move on scroll
     What is on screen at load follows the page title in; the rest rises as it is scrolled to.
     ------------------------------------------------------------------ */
  function initEnter() {
    var items = $$('[data-enter]').map(function (el) {
      var kind = el.getAttribute('data-enter') || 'rise';
      return { el: el, kind: kind, targets: kind === 'kids' ? $$(':scope > *', el) : [el] };
    });
    if (!items.length || !hasGSAP || reduce) return;
    items.forEach(function (it) {
      G.set(it.targets, it.kind === 'fade' ? { opacity: 0 } : { opacity: 0, y: it.kind === 'kids' ? 28 : 36 });
      it.el.classList.add('is-in'); // inline styles take over from the CSS pre-hide
    });
    var play = function (it, delay) {
      return G.to(it.targets, { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', delay: delay || 0,
        stagger: it.kind === 'kids' ? .08 : 0, clearProps: 'transform,opacity' });
    };
    onReady(function () {
      fontsReady(function () {
        var vh = window.innerHeight, step = 0, last = null;
        items.forEach(function (it) {
          if (it.el.getBoundingClientRect().top < vh * .96) { last = play(it, .6 + step * .12); step++; }
          else if (ST) ST.create({ trigger: it.el, start: 'top 90%', once: true, onEnter: function () { play(it); } });
          else G.set(it.targets, { clearProps: 'transform,opacity' });
        });
        // scroll triggers inside these blocks were measured while they sat a little low;
        // re-measure once they have settled. (Blocks whose trigger must fire on load, like the
        // home hero photo, use data-enter="fade" so they never move.)
        if (last && ST) last.eventCallback('onComplete', function () { ST.refresh(); });
      });
    });
  }

  /* ------------------------------------------------------------------
     Lightbox: links marked data-lightbox="group" open full-size in a viewer
     (arrows, swipe, Esc). Without JS they simply open the image.
     ------------------------------------------------------------------ */
  function initLightbox() {
    var links = $$('a[data-lightbox]');
    if (!links.length || typeof HTMLDialogElement === 'undefined') return;
    var anim = hasGSAP && !reduce;
    var arrow = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML =
      '<div class="lightbox__bg"></div>' +
      '<div class="lightbox__stage"><div class="lightbox__track"></div></div>' +
      '<div class="lightbox__bar"><p class="lightbox__cap"></p><p class="lightbox__count" aria-live="polite"></p></div>' +
      '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous photo">' + arrow + '</button>' +
      '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next photo">' + arrow + '</button>' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>';
    document.body.appendChild(dlg);
    var bg = $('.lightbox__bg', dlg), stage = $('.lightbox__stage', dlg), track = $('.lightbox__track', dlg);
    var cap = $('.lightbox__cap', dlg), count = $('.lightbox__count', dlg);
    var prevBtn = $('.lightbox__prev', dlg), nextBtn = $('.lightbox__next', dlg), closeBtn = $('.lightbox__close', dlg);
    var chrome = [$('.lightbox__bar', dlg), prevBtn, nextBtn, closeBtn];
    var slides = [], at = 0, x = 0, closing = false, drag = null, moved = false;

    // one slide per photo in the group; each starts on the (already loaded) thumbnail
    // and swaps to the full-size file once it arrives
    function build(link) {
      var name = link.getAttribute('data-lightbox');
      var group = links.filter(function (l) { return l.getAttribute('data-lightbox') === name; });
      at = group.indexOf(link);
      track.innerHTML = '';
      slides = group.map(function (a, i) {
        var thumb = $('img', a), fig = a.closest('figure'), fc = fig && $('figcaption', fig);
        var el = document.createElement('div');
        el.className = 'lightbox__slide' + (i === at ? ' is-current' : '');
        var im = document.createElement('img');
        im.className = 'lightbox__img';
        im.alt = thumb ? thumb.alt : '';
        im.draggable = false;
        im.src = thumb ? (thumb.currentSrc || thumb.src) : a.href;
        el.appendChild(im);
        track.appendChild(el);
        var full = a.getAttribute('href'), pre = new Image();
        pre.onload = function () { im.src = full; };
        pre.src = full;
        el.addEventListener('click', function () { if (!moved && i !== at) go(i); });
        var ar = thumb ? (+thumb.getAttribute('width') / +thumb.getAttribute('height')) || (thumb.naturalWidth / thumb.naturalHeight) : 0;
        return { el: el, img: im, link: a, cap: fc ? fc.textContent : '', ar: ar || 1.5 };
      });
      prevBtn.hidden = nextBtn.hidden = slides.length < 2;
    }

    // size every slide to fit the screen, leaving room for the neighbours to peek in
    function layout() {
      var W = stage.clientWidth, H = track.clientHeight, small = W <= 760;
      var gap = small ? 12 : 28, maxW = W * (small ? .8 : .72), left = 0;
      track.style.gap = gap + 'px';
      slides.forEach(function (s) {
        s.h = Math.min(H, maxW / s.ar);
        s.w = s.h * s.ar;
        s.left = left;
        s.el.style.width = s.w + 'px';
        s.el.style.height = s.h + 'px';
        left += s.w + gap;
      });
    }
    function targetX(i) { var s = slides[i]; return stage.clientWidth / 2 - (s.left + s.w / 2); }
    function setX(v, dur) {
      x = v;
      if (anim && dur) G.to(track, { x: v, duration: dur, ease: 'expo.out', overwrite: true });
      else if (hasGSAP) G.set(track, { x: v, overwrite: true });
      else track.style.transform = 'translateX(' + v + 'px)';
    }
    function go(i, dur) {
      at = clamp(i, 0, slides.length - 1);
      slides.forEach(function (s, k) {
        s.el.classList.toggle('is-current', k === at);
        s.el.setAttribute('aria-hidden', k === at ? 'false' : 'true');
      });
      cap.textContent = slides[at].cap;
      count.textContent = (at + 1) + ' / ' + slides.length;
      prevBtn.disabled = at === 0;
      nextBtn.disabled = at === slides.length - 1;
      setX(targetX(at), dur === undefined ? .45 : dur);
    }

    // opening: the backdrop fades up and the photo settles in (quick, like a camera roll)
    function open(link) {
      closing = false;
      build(link);
      root.classList.add('lightbox-open');
      if (lenis) lenis.stop();
      dlg.showModal();
      layout();
      go(at, 0);
      if (!anim) return;
      var s = slides[at];
      // start states are set synchronously, so the first painted frame is already faded out
      G.set([bg].concat(chrome), { opacity: 0 });
      G.set(s.img, { opacity: 0, scale: .98 });
      G.to(bg, { opacity: 1, duration: .3, ease: 'power2.out' });
      G.to(chrome, { opacity: 1, duration: .3, delay: .1, ease: 'power2.out' });
      G.to(s.img, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out', clearProps: 'transform,opacity' });
      // neighbours fade in as whole slides (photo and its dimming veil together)
      var others = slides.filter(function (o) { return o !== s; }).map(function (o) { return o.el; });
      G.set(others, { opacity: 0 });
      G.to(others, { opacity: 1, duration: .35, delay: .05, ease: 'power2.out', clearProps: 'opacity' });
    }

    // closing: the same, quickly in reverse
    function close() {
      if (closing || !dlg.open) return;
      closing = true;
      drag = null;
      if (!anim) { finish(); return; }
      var s = slides[at];
      // whole slides, so each side photo's dimming veil fades with it
      var others = slides.filter(function (o) { return o !== s; }).map(function (o) { return o.el; });
      G.killTweensOf([bg, s.img].concat(chrome, others));
      G.timeline({ onComplete: finish })
        .to(chrome.concat(others), { opacity: 0, duration: .15, ease: 'power2.out' }, 0)
        .to(s.img, { opacity: 0, scale: .98, duration: .22, ease: 'power2.in' }, 0)
        .to(bg, { opacity: 0, duration: .25, ease: 'power2.in' }, .03);
    }

    // tidy up straight away (also runs if the browser closes the dialog itself)
    function finish() {
      if (dlg.open) dlg.close();
      closing = false;
      drag = null;
      root.classList.remove('lightbox-open');
      if (lenis) lenis.start();
      if (hasGSAP) { G.killTweensOf(track); G.set([bg].concat(chrome), { clearProps: 'opacity' }); }
      track.innerHTML = '';
      slides = [];
    }
    dlg.addEventListener('close', function () { if (!dlg.open && slides.length) finish(); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); }); // Esc

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(a);
      });
    });
    prevBtn.addEventListener('click', function () { go(at - 1); });
    nextBtn.addEventListener('click', function () { go(at + 1); });
    closeBtn.addEventListener('click', close);
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(at - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(at + 1); e.preventDefault(); }
    });
    // a click on the dark area (not a photo, not a drag) closes
    dlg.addEventListener('click', function (e) {
      if (moved) return;
      var t = e.target;
      if (t === dlg || t === bg || t === stage || t === track || t.classList.contains('lightbox__bar')) close();
    });
    window.addEventListener('resize', function () { if (dlg.open && !closing) { layout(); go(at, 0); } });

    // drag / swipe: the strip follows the pointer, then settles on the nearest photo
    stage.addEventListener('pointerdown', function (e) {
      if ((e.pointerType === 'mouse' && e.button !== 0) || closing || !slides.length) return;
      if (hasGSAP) { G.killTweensOf(track); x = G.getProperty(track, 'x'); }
      var now = performance.now();
      drag = { id: e.pointerId, sx: e.clientX, x0: x, lx: e.clientX, lt: now, v: 0 };
      moved = false;
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx;
      if (!moved) {
        if (Math.abs(dx) < 6) return;
        moved = true;
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
      var max = targetX(0), min = targetX(slides.length - 1), v = drag.x0 + dx;
      if (v > max) v = max + (v - max) * .3;       // rubber-band past the first photo
      else if (v < min) v = min + (v - min) * .3;  // and past the last
      var now = performance.now();
      drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt);
      drag.lx = e.clientX; drag.lt = now;
      setX(v, 0);
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      stage.classList.remove('is-dragging');
      if (!moved) return;
      var dx = e.clientX - d.sx, W = stage.clientWidth, i = at;
      if (dx < -W * .08 || d.v < -.45) i = at + 1;
      else if (dx > W * .08 || d.v > .45) i = at - 1;
      go(i);
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
  }

  /* ------------------------------------------------------------------
     Photo rails (narrow screens): arrow buttons on the strip, shown only
     when there is more to see in that direction
     ------------------------------------------------------------------ */
  function initRails() {
    $$('.jobs__rail').forEach(function (rail) {
      var strip = $('.jobs__strip', rail), prev = $('.jobs__nav--prev', rail), next = $('.jobs__nav--next', rail);
      if (!strip || !prev || !next) return;
      var items = $$('.jobs__item', strip);
      function set(btn, on) { btn.classList.toggle('is-on', on); btn.tabIndex = on ? 0 : -1; }
      function update() {
        var scrollable = strip.scrollWidth - strip.clientWidth > 2;
        set(prev, scrollable && strip.scrollLeft > 4);
        set(next, scrollable && strip.scrollLeft < strip.scrollWidth - strip.clientWidth - 4);
      }
      // step to the next photo whose start is past (or before) the current scroll position
      function step(dir) {
        var pad = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0, base = strip.getBoundingClientRect().left + pad;
        var target = null;
        items.forEach(function (it) {
          var off = it.getBoundingClientRect().left - base;
          if (dir > 0 && off > 4 && target === null) target = off;
          if (dir < 0 && off < -4) target = off;
        });
        if (target === null) target = dir > 0 ? strip.scrollWidth : -strip.scrollWidth;
        strip.scrollBy({ left: target, behavior: reduce ? 'auto' : 'smooth' });
      }
      prev.addEventListener('click', function () { step(-1); });
      next.addEventListener('click', function () { step(1); });
      strip.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      window.addEventListener('load', update);
      update();
    });
  }

  /* ------------------------------------------------------------------
     Hash on arrival (e.g. services.html#mold)
     ------------------------------------------------------------------ */
  function initHash() {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (!t) return;
    onReady(function () { setTimeout(function () { if (ST) ST.refresh(); scrollToEl(t, true); }, 30); });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  initHero();
  initServiceIndex();
  initProcessStack();
  initCompare();
  initCounts();
  initParallax();
  initMagnetic();
  initCursor();
  initExpand();
  initWash();
  initToc();
  initFaq();
  initLightbox();
  initRails();
  initLibrary();
  initAbout();
  initContact();
  initPageHead();
  initEnter();
  initHash();

  var y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  fireReady(0);
  window.addEventListener('load', function () { if (ST) ST.refresh(); });

  /* ------------------------------------------------------------------
     Rotation (iPad / iPhone Safari)
     Safari keeps the previous zoom after a rotation and reports the new size late, so
     the page could stay laid out and scaled for the old orientation. Once the rotation
     has settled: snap the zoom back to 1, then re-measure everything sized in JS.
     ------------------------------------------------------------------ */
  (function () {
    var vp = $('meta[name="viewport"]');
    var base = vp ? vp.getAttribute('content') : '';
    var lastW = window.innerWidth, lastH = window.innerHeight, timer = 0;
    function resetZoom() {
      if (!vp) return;
      // briefly capping the scale forces Safari back to 100%; restoring it keeps pinch-zoom
      vp.setAttribute('content', base + ', maximum-scale=1');
      setTimeout(function () { vp.setAttribute('content', base); }, 300);
    }
    function settle() {
      lastW = window.innerWidth; lastH = window.innerHeight;
      resetZoom();
      window.dispatchEvent(new Event('resize')); // canvas, menu, split lines re-measure
      if (lenis) lenis.resize();
      if (ST) ST.refresh();
    }
    function onRotate() {
      clearTimeout(timer);
      // poll until the reported size stops changing (Safari can take a few hundred ms)
      var tries = 0, pw = -1, ph = -1;
      (function check() {
        var w = window.innerWidth, h = window.innerHeight;
        if ((w === pw && h === ph) || ++tries > 12) return settle();
        pw = w; ph = h;
        timer = setTimeout(check, 120);
      })();
    }
    window.addEventListener('orientationchange', onRotate);
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', onRotate);
    // fallback for browsers without orientation events: an orientation flip seen via resize
    window.addEventListener('resize', function (e) {
      if (!e.isTrusted) return;
      var w = window.innerWidth, h = window.innerHeight;
      if ((w > h) !== (lastW > lastH) && w !== lastW) onRotate();
    });
  })();
})();
