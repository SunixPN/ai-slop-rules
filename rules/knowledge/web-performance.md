# Web performance and Core Web Vitals
applies_to: any public web page or web app
verified: imported 2026-12-09
sources: addyosmani/web-quality-skills core-web-vitals, performance (MIT); web.dev

## Targets (p75 of real users)
| Metric | Good | Poor |
|---|---|---|
| LCP (loading) | ≤ 2.5 s | > 4 s |
| INP (interaction) | ≤ 200 ms | > 500 ms |
| CLS (layout shift) | ≤ 0.1 | > 0.25 |

Starting budget: page < 1.5 MB; JS < 300 KB compressed; CSS < 100 KB; above-fold images < 500 KB; fonts < 100 KB; third-party < 200 KB.

## Steps
1. Measure first: Lighthouse (`npx lighthouse <url> --view` or PageSpeed Insights), a DevTools performance trace for one load/interaction. Fix what the trace shows, not a checklist.
2. LCP: TTFB < 800 ms (cache, CDN); the LCP element is in the initial HTML (not rendered by JS); its image is WebP/AVIF, right-sized (`srcset`/`sizes`), `fetchpriority="high"`, never `loading="lazy"`; preload only if the trace shows late discovery; no render-blocking JS in `<head>` (`defer`); critical CSS small.
3. Fonts: `font-display: swap`, WOFF2, subset (Cyrillic + Latin only if needed), preload the 1–2 critical files, prefer one variable font.
4. CLS: width/height (or `aspect-ratio`) on every image/video/iframe; reserve space for ads, embeds, banners; no content inserted above existing content; animate only `transform`/`opacity`.
5. INP: break long tasks (> 50 ms) — yield (`await scheduler.yield()` or `setTimeout`), debounce input handlers, move heavy work to a Web Worker, avoid huge DOM (> ~1500 nodes) and layout thrashing.
6. Images: AVIF/WebP with fallback, SVG for icons/logos, lazy-load below the fold.
7. Caching: hashed static assets `Cache-Control: public, max-age=31536000, immutable`; HTML `no-cache` (revalidate); compression br/gzip on the server.
8. Third-party scripts: load after interaction or `async`; each one must earn its weight.

## Verify
- Lighthouse performance ≥ 90 on mobile for landings and sites; LCP/CLS/INP in the "good" column in the trace.
- Re-run the same measurement after each fix.

## Pitfalls
- Lab numbers (Lighthouse) differ from field data (CrUX, Search Console); report which one you measured.
- Preloading everything delays the real LCP resource.
- Lazy-loading the hero image is the most common LCP regression.
- Speculation Rules (prerender likely next pages) fire analytics early; exclude logout/checkout.
