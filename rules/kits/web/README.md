# Web starter kit: base CSS, motion, layout check, sample token files (sites, landings, shop themes, web apps)

Files to copy into the project and adapt. They carry the craft (knowledge/web-craft.md) and the motion recipes
(knowledge/web-motion.md) as working code, so the design starts from a sound base. The design itself — the concept,
the composition, the images, the copy — is still yours.

## Files
- `styles/<style>.css` — semantic tokens for one style of knowledge/web-visual-styles.md: `warm`, `drive`, `premium`,
  `tech`, `atmo`, `playful`, `natural`, `minimal`, `retro`. Colors (text pairs checked ≥ 4.5:1), fonts with Cyrillic
  and how to load them (the comment at the top), type scale, radius, depth, motion timings.
- `base.css` — reset, fluid type, container and 12-column grid, sections (`.section`, `--alt`, `--accent`), buttons
  (`.btn`, `--ghost`, `.actions`), `.link`, `.card`, `.media` (+ `--grade` color grade, `.scrim`), `.placeholder`
  (captioned, final size), `.grain`, sticky `.header`, focus and selection, reduced motion.
- `motion.css` + `motion.js` — reveal on scroll (`data-reveal`, `--i` stagger), hero headline lines (`.lines`),
  image settle (`.settle`), ambient light (`.ambient`), marquee (`.marquee__track`), cursor light (`.glow`),
  count-up (`data-count`), header state. No dependencies; everything off under reduced motion; content visible without JS.
- `page-check.js` — not for the project: the whole self-check of a page in one run (~15 s). Run it in place from the
  shared tools folder, where Playwright is installed once:
  `node <this folder>/page-check.js <url | folder | file.html> <scratch>/shots [--widths 390,1440]`. A folder or file is
  served by the script itself (no server of your own), with the project (nearest `.git` folder) as the site root; a site
  published from a subfolder (`site/`) with root paths (`/assets/…`) needs the URL of a static server on that subfolder. It measures 360–1920 px and lists what screenshots hide (texts
  wider than their column, overlaps, glued rows, short marquees, broken or blurry images), contrast, console errors of
  the page apart from other sites' widgets, failed fonts, hanging prepositions and reduced motion; it submits each form empty (an error must show, the focus
  must go to the field), opens the phone menu and tabs through the focus rings; it saves frames down
  the page at 390 and 1440. Designer, frontend and tester run it; don't write your own shots, contrast, form, menu, server
  or console scripts for what it covers. A project's `npm run check` calls it (base/tools.md «Checks»).

## How to use
1. Copy `base.css`, `motion.css`, `motion.js` into the project (Astro: `src/styles/` and `src/scripts/`, imported in the
   layout; plain HTML: `assets/`). They are craft: reset, grid, stable layout, tested animation code.
2. Tokens: write your own palette, fonts and scale for the chosen direction, in the three-layer structure the style files
   show. A style file is a sample to borrow a trait from (a type pair, a shadow, a timing), never the look itself.
3. The composition, the signature move, the images and the copy come from the concept (roles/des.md), not from the kit.
4. Keep the discipline: semantic tokens only in components, re-check contrast of the text pairs.

## Don't
- Ship a kit page unchanged or reuse one composition for every client — the kit is the craft, not the design.
- Mix two style files, or load all the font weights.
- Remove the reduced-motion guards or the `.js` reveal guard.
