# Motion recipes for sites and web apps (reveal, hover, hero, cursor light)
applies_to: plain HTML/CSS/JS, Astro, Next.js, WordPress/Bitrix themes; no libraries needed
verified: imported 2026-12-09
sources: Lampa MYD design system «Ember» (own: timings, cursor light, performance rules); MDN (IntersectionObserver, prefers-reduced-motion)

## Rules
- Timings by the concept: feedback 150–300 ms, reveals 500–800 ms, ambient loops 2.4–30 s. Easing tokens: `--ease: cubic-bezier(.2,.8,.2,1)`, `--ease-in-out: cubic-bezier(.65,0,.35,1)`.
- Animate only `transform` and `opacity` (and `clip-path` for reveals). Never animate `filter: blur`, `box-shadow` size on many elements, width/height/top/left.
- No SVG SMIL (`<animate>`, `<animateMotion>`): move SVG parts with CSS transform. No `backdrop-filter` on a sticky or fixed header, no big blurred glows that animate: a pre-blurred image or a radial-gradient instead. page-check reports these as heavy-motion.
- Everything inside `@media (prefers-reduced-motion: no-preference)`; with reduce the content is simply there.
- One signature moment (the hero) + consistent small motion; not a different effect per section.

## 1. Reveal on scroll (stagger)
```css
@media (prefers-reduced-motion: no-preference) {
  .js [data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity .7s var(--ease), transform .7s var(--ease); transition-delay: calc(var(--i, 0) * 90ms); }
  .js [data-reveal].is-in { opacity: 1; transform: none; }
}
```
```js
document.documentElement.classList.add('js');
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
```
Set `style="--i:1"`, `--i:2` on siblings for the stagger. The `.js` class keeps content visible when JS is off.

## 2. Hover and press (buttons, cards, links)
```css
.btn { transition: transform .18s var(--ease), background-color .18s var(--ease), box-shadow .18s var(--ease); }
.btn:hover { transform: translateY(-1px); box-shadow: var(--elev-2); }
.btn:active { transform: translateY(0) scale(.98); }
.card img { transition: transform .6s var(--ease); } .card:hover img { transform: scale(1.04); }
a.link { background: linear-gradient(currentColor 0 0) 0 100% / 0 1px no-repeat; transition: background-size .25s var(--ease); }
a.link:hover { background-size: 100% 1px; }
```
Not every card lifts: pick the hover per component type and keep it the same everywhere.

## 3. Hero signature (pick one)
- Headline lines rise in sequence: each line in `<span class="line"><span>…</span></span>`, inner span from `translateY(110%)` to 0, 90 ms apart, the outer has `overflow: hidden`.
- Image settles: `scale(1.08)` → 1 over 1.2 s on load.
- Ambient light: 1–2 large radial gradients (not `filter: blur`) slowly drifting via `transform` over 20–30 s, `will-change: transform`.
- Drive style: a marquee strip `@keyframes marquee { to { transform: translateX(-50%) } }` on a doubled row, 20–30 s linear.

## 4. Cursor light (the Ember effect, for tech/atmospheric styles)
```js
document.querySelectorAll('.glow').forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); }));
```
```css
.glow { position: relative; } .glow::before { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .3s;
  background: radial-gradient(150px circle at var(--mx) var(--my), color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%); }
.glow:hover::before { opacity: 1; }
```
Throttle with `requestAnimationFrame` when many elements listen.

## 5. Small life
- Numbers count up when revealed (prices, stats) over 800 ms; sticky header gains a hairline and background after 8 px of scroll; anchor links scroll smoothly (`scroll-behavior: smooth` inside the no-preference media query).

## Verify
- Record or step through: reveal fires once, nothing jumps (layout stays), 60 fps in DevTools Performance; with «reduce motion» on, everything is visible and still.

## Pitfalls
- Content hidden until JS runs = blank page for crawlers and slow phones: always the `.js` guard.
- Reveal on elements above the fold delays the first paint feel: the hero uses its own load animation, not the observer.
- Hover effects don't exist on touch: the information never depends on hover.
