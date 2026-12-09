# Technical and on-page SEO for a site
applies_to: landings, sites, shops (any stack; CMS specifics in their own files)
verified: imported 2026-12-09
sources: addyosmani/web-quality-skills seo (MIT); WesleySmits/agent-skills seo-metadata (facts only); Google Search Central; Yandex Webmaster docs

## Steps
1. Crawl and index: `robots.txt` at the root (block admin/private paths, never CSS/JS needed for rendering, add `Sitemap: https://<domain>/sitemap.xml`); XML sitemap with canonical, indexable URLs only (≤ 50 000 URLs / 50 MB per file, sitemap index above that, real `lastmod`).
2. One URL per page: HTTPS, lowercase, hyphens, short; 301 from http→https and from www/non-www to one host; `<link rel="canonical">` on every page; no duplicate pages through parameters.
3. Each page: unique `<title>` (≈ 50–60 chars, topic first, brand when useful), unique meta description (≈ 150–160 chars, matches the page), one descriptive main heading and a logical h2/h3 tree, descriptive link text.
4. Social: Open Graph (`og:title`, `og:description`, `og:image` 1200×630, `og:url`, `og:type`) and Twitter card tags.
5. Structured data (JSON-LD in `<script type="application/ld+json">`): `Organization` / `LocalBusiness` (address, hours, phone — for a café or shop), `Product` + `Offer` for shops, `BreadcrumbList`, `FAQPage` only for real FAQs, `Article` for posts. Validate before shipping.
6. Images: descriptive file names, alt text, WebP/AVIF, sizes; lazy below the fold.
7. Speed and mobile are ranking inputs: see web-performance.md; viewport meta, readable fonts (≥ 16 px body), tap targets.
8. Multilingual: `hreflang` for every language version + `x-default`; `lang` attribute.
9. Russia: register in Yandex Webmaster and Google Search Console (the owner does it; the site only needs the verification meta tag or file); Yandex reads the same sitemap/robots; regional sites — region in Yandex Webmaster.
10. AI crawlers are separate user agents (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Google-Extended`); block or allow on purpose. `llms.txt` is optional.

## Verify
- Lighthouse SEO ≥ 90; every page has title, description, canonical, one main heading.
- `https://<domain>/robots.txt` and `/sitemap.xml` open; Google Rich Results Test / Schema validator pass for JSON-LD.
- `curl -I http://<domain>` → 301 to the https canonical host.

## Pitfalls
- A staging `Disallow: /` or `noindex` left on production — check before launch.
- JS-only rendered content and links may be indexed late; render key content in HTML (SSR/SSG for SPAs).
- Never promise rankings; indexation results show up only after the search engines recrawl.
