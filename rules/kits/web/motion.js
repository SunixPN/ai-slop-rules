// Lampa MYD web kit — motion (knowledge/web-motion.md). Plain JS, no dependencies; load with `defer` or as a module.
// Reveal on scroll, sticky header state, cursor light, count-up numbers. Does nothing harmful without CSS.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveal: [data-reveal] (or the class .reveal, for CMS editors) gets .is-in once, when 10% above the bottom edge
  const els = document.querySelectorAll('[data-reveal], .reveal');
  if (still || !('IntersectionObserver' in window)) els.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => io.observe(el));
  }

  // sticky header: .header.is-scrolled after 8px
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // cursor light on .glow (one rAF per frame)
  if (!still && matchMedia('(hover: hover)').matches) {
    let frame = 0, ev = null;
    document.addEventListener('pointermove', e => {
      ev = e; if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0; const el = ev.target.closest?.('.glow'); if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${ev.clientX - r.left}px`); el.style.setProperty('--my', `${ev.clientY - r.top}px`);
      });
    }, { passive: true });
  }

  // count-up: <span data-count="1200">1200</span> (the real number stays in the HTML for no-JS and crawlers)
  const fmt = new Intl.NumberFormat('ru-RU');
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = Number(el.dataset.count); if (still || !Number.isFinite(to)) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), dur = 800;
      const tick = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = fmt.format(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    io.observe(el);
  });
})();
