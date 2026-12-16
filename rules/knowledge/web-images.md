# Real photos when the client gave none: free-licensed stock, prepared for the web
applies_to: landing pages, sites, shop themes, app previews; any project without the client's own photos
verified: imported 2026-12-09
sources: Openverse API docs (api.openverse.org, no key for anonymous use); Unsplash License and Pexels License pages; MDN (responsive images)

## Steps
1. List the image slots from the design: hero, atmosphere, products, team-free scenes. For each, 2–3 search words in English («coffee shop interior warm», «latte art top view», «student laptop cafe»).
2. Search, free-licensed only:
   - Openverse (CC and public domain, no key): `https://api.openverse.org/v1/images/?q=<words>&license_type=commercial&page_size=20` — JSON with `url`, `license`, `creator`, `foreign_landing_url`. Prefer `cc0`, `pdm`, `by`; `by-sa` only with the same license noted.
   - Unsplash (Unsplash License: free commercial use, no attribution required): search `https://unsplash.com/s/photos/<words>`, open a photo, download its file (`https://unsplash.com/photos/<id>/download?force=true`).
   - Pexels (Pexels License, the same terms): `https://www.pexels.com/search/<words>/`, file `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&w=2000`.
3. Choose like an art director: one light and color mood for the whole set; the subject's real world (a Kazan student café is not a Paris bistro); no watermarks, logos, readable foreign signs or recognisable brands; people only from behind or at a distance unless the page needs faces; enough empty area where text will sit. Open every downloaded file and check that what it shows matches the slot: a source title, file name or caption proves nothing. Look over the whole frame at its final crop and size, background included, for licence plates, logos, signs and faces before you report it clean.
   - Downloads (Node `fetch` or curl): a per-file timeout (~30 s), at most one retry after a pause of a few seconds, and a User-Agent naming the client (Wikimedia refuses requests without one). A 429 «too many requests», a 403 or a stall: switch to another source or another candidate right away; never `sleep` a minute and try again. Download candidates' small previews (Openverse `thumbnail`, Unsplash `w=400`), choose from one contact sheet per slot set, then fetch only the chosen originals.
4. Prepare (in the project's scratch folder; `sharp` in the shared tools folder, base/tools.md): crop to the design's ratios; hero 2000–2400 px wide, others 1200–1600; WebP or AVIF at quality 70–80 plus a JPEG fallback when needed; under ~300 KB each (hero ≤ 400 KB). Node: `sharp` (`sharp(in).resize(2000).webp({ quality: 75 }).toFile(out)`); Astro: put them in `src/assets` and use `<Image>` / `<Picture>`, it does the sizes.
5. Mark up: `width`/`height` (or `aspect-ratio`), `srcset` + `sizes`, `loading="lazy"` and `decoding="async"` below the fold, `fetchpriority="high"` on the hero; meaningful `alt` in Russian (empty `alt=""` for pure decoration).
6. Credits: every photo's source URL, author and license in project memory (`images:`) and in `CREDITS.md` of the project; attribution on the page when the license requires it (CC BY: «Фото: <автор>, CC BY» in the footer or a caption).
7. Unify (web-craft.md rule 8): the same color grade on all photos, the style's radius, one ratio family.

## Fallback
- Nothing fits after two searches per slot: a drawn illustration in the style, or a captioned placeholder in the final size (roles/des.md). Never an empty gap, never an off-topic photo.
- No network or a source is blocked: illustrations, and «нужны фото» in the report for Lowie.
- A chosen original won't download after the retry: take the next candidate or the larger preview when it covers the slot's size; a slot is never worth minutes of waiting.

## Verify
- The screenshots at 360 and 1440 show the photos sharp, correctly cropped, with text readable over them (add a scrim gradient when not).
- `CREDITS.md` lists every file in the images folder; the page weight stays reasonable (web-performance.md).

## Pitfalls
- Hotlinking stock URLs in the page: download and ship the files instead (links break, and some sources forbid it).
- AI-generated or «editorial use only» images: not for commercial sites.
- Very recognisable stock (the most popular shots) looks cheap: skip the first results.
