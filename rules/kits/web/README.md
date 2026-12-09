# Web starter kit: tokens for 9 styles, base CSS, motion (sites, landings, shop themes, web apps)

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

## How to use
1. Pick the style by the client's words or the business (web-visual-styles.md); write the concept sentence.
2. Copy `styles/<style>.css`, `base.css`, `motion.css`, `motion.js` into the project (Astro: `src/styles/` and
   `src/scripts/`, imported in the layout; plain HTML: `assets/`). Load the fonts as the style file says.
3. Put the client's colors in: their main color → `--accent` (check `--accent-ink` on it), a second → `--accent2`;
   tint `--bg*` / `--line*` towards the accent hue; re-check contrast of the text pairs.
4. Make it this client's: the composition comes from the concept (an asymmetric hero, a menu as cards, a map as the
   hero…), not from a template; change radii, spacing or the type scale when the concept asks. Delete what you don't use.
5. Keep the discipline: semantic tokens only in components, two accents, 4–5 font sizes, one shadow family.

## Don't
- Ship a kit page unchanged or reuse one composition for every client — the kit is the craft, not the design.
- Mix two style files, or load all the font weights.
- Remove the reduced-motion guards or the `.js` reveal guard.
