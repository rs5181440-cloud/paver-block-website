/* Scroll-driven motion. Everything degrades to the static page when the
   visitor prefers reduced motion or this file fails to load. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    setAutoPlaying(false);
    setSlider(50);
    return;
  }

  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (t) => t * t * (3 - 2 * t);

  // ---------- Entrances ----------
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      e.target.classList.add('in');
      if (e.target.matches('.price-amount')) countUp(e.target.querySelector('.num'));
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  function splitTitles() {
    $$('.section .display-title').forEach((t) => {
      if (!t.querySelector('.ln')) {
        t.innerHTML = t.innerHTML.split(/<br\s*\/?>/i)
          .map((l) => `<span class="ln"><span class="ln-i">${l}</span></span>`).join('');
      }
      if (!t.classList.contains('split')) { t.classList.add('split'); seen.observe(t); }
    });
  }
  splitTitles();
  // app.js rewrites translated titles on toggle; its listeners run before these.
  ['langToggle', 'mobileLangToggle'].forEach((id) =>
    document.getElementById(id)?.addEventListener('click', splitTitles));

  function rise(selector, step = 90) {
    $$(selector).forEach((el) => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d', `${i * step}ms`);
      el.classList.add('rise');
      seen.observe(el);
    });
  }
  rise('.proc-card', 130);
  rise('.faq-item', 80);
  rise('.price-list li', 80);
  rise('.location-grid > *', 130);
  rise('.s3d-shell > *', 130);
  rise('.footer-inner > *', 100);

  $$('.proc-icon').forEach((el, i) => {
    $$('svg *', el).forEach((s) => s.setAttribute('pathLength', '1'));
    el.style.setProperty('--d', `${i * 130}ms`);
    el.classList.add('draw');
    seen.observe(el);
  });

  function countUp(el) {
    const final = el.textContent;
    const t0 = performance.now();
    (function tick(now) {
      const k = easeOut(clamp((now - t0) / 1100));
      el.textContent = k < 1 ? final.replace(/\d+/g, (n) => Math.round(n * k)) : final;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  $$('.price-amount').forEach((el) => seen.observe(el));

  // Rolling total in the calculator (called from updateSummary in app.js)
  let shown = null, totalRaf = 0;
  window.rollTotal = function (el, total) {
    cancelAnimationFrame(totalRaf);
    const from = shown === null ? total : shown;
    const t0 = performance.now();
    (function tick(now) {
      const k = easeOut(clamp((now - t0) / 550));
      shown = Math.round(from + (total - from) * k);
      el.textContent = `₹${shown.toLocaleString('en-IN')}`;
      if (k < 1 && from !== total) totalRaf = requestAnimationFrame(tick);
    })(from === total ? t0 + 550 : t0);
  };
  updateSummary();

  // ---------- Shape stack ----------
  const stack = document.getElementById('showroomStack');
  const stackMQ = matchMedia('(min-width: 1025px) and (min-height: 700px)');
  let cards = [];
  function indexCards() {
    cards = [...stack.children].map((el, i) => {
      el.style.setProperty('--i', i);
      return { el, img: el.querySelector('.shape-media img') };
    });
  }
  new MutationObserver(() => { indexCards(); schedule(); }).observe(stack, { childList: true });
  indexCards();
  $$('.filter-tab').forEach((t) => t.addEventListener('click', () => {
    stack.classList.add('swap');
    setTimeout(() => stack.classList.remove('swap'), 1300);
  }));
  // Keyboard users: bring a card back out from under the pile when it gets focus.
  stack.addEventListener('focusin', (e) => {
    if (!stackMQ.matches || !e.target.matches(':focus-visible')) return;
    const i = cards.findIndex((c) => c.el.contains(e.target));
    const next = cards[i + 1]?.el;
    if (!next || next.offsetTop - cards[i].el.offsetTop >= cards[i].el.offsetHeight) return;
    let y = stack.getBoundingClientRect().top + scrollY - 90;
    for (let k = 0; k < i; k++) y += cards[k].el.offsetHeight + 22;
    scrollTo({ top: y, behavior: 'instant' });
  });

  function updateStack(vh) {
    const r = stack.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const piled = stackMQ.matches;
    cards.forEach(({ el, img }, i) => {
      const next = cards[i + 1]?.el;
      const c = piled && next ? clamp(1 - (next.offsetTop - el.offsetTop) / el.offsetHeight) : 0;
      el.style.scale = c ? 1 - c * 0.05 : '';
      el.style.setProperty('--cover', (c * 0.6).toFixed(3));
      const b = el.getBoundingClientRect();
      img?.style.setProperty('--py', `${(clamp((b.top + b.height / 2) / vh, 0, 1) - 0.5) * 8}%`);
    });
  }

  // ---------- Large media that opens up as it arrives ----------
  const growers = $$('.aerial-map-wrap, .look-photo-box');
  const stage = document.getElementById('compareStage');
  const hero = document.getElementById('transform');

  // ---------- Nav highlighting ----------
  const links = $$('.nav-links a').map((a) => ({ a, sec: document.querySelector(a.hash) })).filter((l) => l.sec);

  // ---------- Laying scene: blocks fly in and become the finished driveway ----------
  const scene = document.getElementById('layScene');
  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const photo = scene.querySelector('.lay-photo');
  const steps = $$('.lay-step', scene);
  scene.classList.add('is-live');
  steps.forEach((s) => { s.style.visibility = 'visible'; });

  const COLORS = [['#a94c33', '#6b2d1e'], ['#c2ad8a', '#7d6e55'], ['#3b3f47', '#1f2227']];
  let W = 0, H = 0, R = 0, tiles = [], blocks = [], full = null, shownP = -1;

  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  function hex(c, x, y, r) {
    c.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    c.closePath();
  }

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.0);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    // Mobile address bars resize the viewport constantly; ignore no-op rebuilds.
    if (!w || (w === W && h === H && (full || !photo.naturalWidth))) return;
    W = canvas.width = w; H = canvas.height = h;
    R = Math.sqrt((W * H) / 200);
    const S = R * 2.5;

    blocks = COLORS.map(([top, side]) => {
      const c = make(S, S), g = c.getContext('2d');
      g.fillStyle = side; hex(g, S / 2, S / 2 + R * 0.2, R * 0.97); g.fill();
      g.fillStyle = top; hex(g, S / 2, S / 2, R * 0.97); g.fill();
      const l = g.createLinearGradient(0, 0, S, S);
      l.addColorStop(0, 'rgba(255,240,220,.28)'); l.addColorStop(0.6, 'rgba(0,0,0,.12)');
      g.fillStyle = l; g.fill();
      g.strokeStyle = 'rgba(255,240,220,.2)'; g.lineWidth = R * 0.03; hex(g, S / 2, S / 2, R * 0.86); g.stroke();
      return c;
    });

    full = null;
    if (photo.complete && photo.naturalWidth) {
      full = make(W, H);
      const s = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
      const pw = photo.naturalWidth * s, ph = photo.naturalHeight * s;
      full.getContext('2d').drawImage(photo, (W - pw) / 2, (H - ph) / 2, pw, ph);
    }

    // Deterministic noise so blocks keep their paths across resizes
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    tiles = [];
    const dx = Math.sqrt(3) * R, dy = 1.5 * R;
    for (let row = 0; row * dy < H + R; row++) {
      for (let col = 0; col * dx < W + dx; col++) {
        const x = col * dx + (row % 2 ? dx / 2 : 0), y = row * dy;
        const ang = Math.atan2(y - H / 2, x - W / 2) + (rnd() - 0.5) * 1.3;
        const dist = Math.max(W, H) * (0.08 + rnd() * 0.5);
        let tex = null;
        if (full) {
          tex = make(R * 2.04, R * 2.04);
          const g = tex.getContext('2d');
          hex(g, R * 1.02, R * 1.02, R * 1.01); g.clip();
          g.drawImage(full, R * 1.02 - x, R * 1.02 - y);
        }
        tiles.push({
          x, y, tex,
          ox: Math.cos(ang) * dist, oy: Math.sin(ang) * dist - H * 0.15,
          rot: (rnd() - 0.5) * 5, big: 0.3 + rnd() * rnd() * 2.2,
          // Laid from the near edge toward the house, like a real crew works
          at: (1 - y / H) * 0.42 + rnd() * 0.16,
          img: blocks[(col + (row % 2) + row) % 3],
        });
      }
    }
    // Large blocks are nearest the viewer, so draw them last
    tiles.sort((a, b) => a.big - b.big);
    shownP = -1;
  }

  function draw(p) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    const lay = clamp((p - 0.04) / 0.74);
    const done = full ? clamp((p - 0.76) / 0.08) : 0;
    if (done < 1) {
      for (const t of tiles) {
        const k = clamp((lay - t.at) / 0.42);
        const e = smooth(k), far = 1 - e;
        const s = 1 + (t.big - 1) * far;
        const drift = far * p * 0.35;
        const x = t.x + t.ox * (far - drift), y = t.y + t.oy * (far - drift);
        const pad = R * 1.3 * s;
        if (x < -pad || y < -pad || x > W + pad || y > H + pad) continue;
        const a = t.rot * far, c = Math.cos(a) * s, n = Math.sin(a) * s;
        ctx.setTransform(c, n, -n, c, x, y);
        const skin = t.tex ? clamp((k - 0.72) / 0.28) : 0;
        if (skin < 1) { ctx.globalAlpha = 1; ctx.drawImage(t.img, -R * 1.25, -R * 1.25); }
        if (skin > 0) { ctx.globalAlpha = skin; ctx.drawImage(t.tex, -R * 1.02, -R * 1.02); }
      }
    }
    if (done > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = done;
      ctx.drawImage(full, 0, 0);
    }
  }

  // [fade-in start, fade-in end, fade-out start, fade-out end]
  const CUES = [[-1, -0.5, 0.24, 0.32], [0.34, 0.42, 0.6, 0.68], [0.76, 0.86, 2, 3]];
  function caption(p) {
    steps.forEach((s, i) => {
      const [a, b, c, d] = CUES[i];
      const on = clamp((p - a) / (b - a)), off = clamp((p - c) / (d - c));
      s.style.opacity = on * (1 - off);
      s.style.transform = `translateY(${(1 - easeOut(on)) * 60 - off * 60}px)`;
    });
  }

  let near = false, current = 0;
  if (!photo.complete) photo.addEventListener('load', () => { if (near) { build(); schedule(); } });
  new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) { photo.loading = 'eager'; build(); schedule(); }
  }, { rootMargin: '100% 0px' }).observe(scene);

  // Returns true while the scene is still easing toward the scroll position
  function updateScene(vh) {
    if (!near || !W) return false;
    const r = scene.getBoundingClientRect();
    const target = clamp(-r.top / (r.height - vh));
    const visible = r.top < vh && r.bottom > 0;
    current = visible ? current + (target - current) * 0.24 : target;
    if (Math.abs(target - current) < 0.0012) current = target;
    if (current !== shownP) { shownP = current; draw(current); caption(current); }
    return current !== target;
  }

  // ---------- One frame loop for everything above; sleeps when idle ----------
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function frame() {
    queued = false;
    const vh = innerHeight;

    const out = clamp(scrollY / hero.offsetHeight);
    if (out < 1) {
      stage.style.scale = out ? 1 - out * 0.1 : '';
      stage.style.opacity = 1 - out * 0.55;
    }
    growers.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top > -vh * 2 && top < vh * 1.2) el.style.scale = 0.86 + 0.14 * easeOut(clamp((vh - top) / (vh * 0.75)));
    });
    updateStack(vh);

    let active = null;
    links.forEach((l) => { if (l.sec.getBoundingClientRect().top < vh * 0.4) active = l; });
    links.forEach((l) => l.a.classList.toggle('is-active', l === active));

    if (updateScene(vh)) schedule();
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { if (near) build(); schedule(); });
  schedule();

  // ---------- Magnetic primary buttons ----------
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.glow-cta:not(.full)').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
})();
