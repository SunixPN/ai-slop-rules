# Craft: what makes a web UI look finished and expensive
applies_to: any web UI once the direction is chosen (roles/des.md); tokens, type, space, depth, details — techniques, not a style
verified: imported 2026-12-09
sources: Lampa design system «Ember» (own, docs/DESIGN-SYSTEM.md: tokens, glows, motion, layout stability); MDN (clamp, color-mix)

## Rules
1. **Tokens in three layers**: primitives (`--brand-500`, `--sand-100`) → semantic (`--bg`, `--bg-2`, `--text`, `--text-2`, `--text-3`, `--line`, `--accent`, `--accent-ink`, `--accent2`, `--shadow`, `--elev-1..3`) → scales (type, space, radius, motion). Components use semantic tokens only; a new color first becomes a token.
2. **Two accents at most.** The accent marks the one main action per screen; the second accent is light or highlight. Neutrals are tinted towards the accent hue (never pure grey `#888`).
3. **Type scale**: ratio 1.2–1.333; display `clamp(40px, 6vw, 88px)`; body 16–18 px (17–18 at 1440 — small body text on a big screen is the most common «cheap» tell); line length 60–75ch; headings line-height 1.05–1.15 (Cyrillic caps: ≥ 1.0 — the tails of Д, Ц, Щ and the breve of Й touch the next line below that; check on the screenshot), body 1.5–1.65; Russian typography: «», —, non-breaking spaces after one- and two-letter words (`В&nbsp;состоянии`). **A display size must fit its column at every width**: the column stops at the container, `vw` doesn't — cap the clamp so the longest word fits at 1920 and at 360 (or size in `cqi` of the column).
4. **Space**: a 4/8 px step; sections `padding-block: clamp(64px, 10vw, 160px)`; container 1200–1320 px with side padding `clamp(16px, 5vw, 64px)`. At 1440 nothing floats: the hero fills 80–100vh, blocks use the grid (12 columns), empty areas are intentional, not leftovers. The last row of a section keeps the section's padding to the next block (a hero's bottom row glued to a marquee is the classic miss).
5. **Depth**: 2–3 elevation levels. Shadows are tinted with the background hue and pressed to the element: `0 10px 30px -12px color-mix(in oklab, var(--accent) 25%, transparent)`, blur ≤ 28 px, negative spread. Glows are compact: dots `0 0 8px` the color at 60 %. No pure-black shadows, no big grey blur.
6. **Radius** from the style, one scale (`--r-sm`, `--r`, `--r-lg`), consistent everywhere; pills only for tags and dots.
7. **Lines**: 1 px hairlines in `--line` (low contrast), a stronger `--line-2` for active; borders separate, they don't decorate.
8. **No hand-drawn complex objects**: models draw cars, people and machinery in SVG as clip-art — photos for real things, code only for abstract shapes, patterns, icons. **Images unify**: one crop ratio family, one color grade (a 8–15 % overlay of the brand tint or the same filter on all), rounded with the style's radius, never stretched; captions small in `--text-3`.
9. **Details that read as care**: visible focus in the style's own way (buttons and links: a ring; fields: the field itself changes, a line runs, a plate clears, an edge or label takes the accent; never a ring around an outline); `::selection` in the accent; custom scrollbar on app-like UIs; favicon and social image in the style; one icon set (Lucide, 1.5–2 px stroke); buttons with a pressed state; consistent quote marks and number formatting (`1 200 ₽`).
10. **Stability**: reserve image sizes (`width`/`height` or `aspect-ratio`), skeletons for loading, fixed widths for changing labels; nothing jumps (see web-performance.md, layout shift).
11. **Light and dark** when the style allows: the same semantic tokens switched under `[data-theme]` and `prefers-color-scheme`; text colors on a light background a step darker than the same accent used as light.

12. **Form controls**: `kits/web/controls.css` + `controls.js` give the select list, calendar, time, file, checkbox, radio and switch with keyboard and phones handled; restyle them for the concept. The list and the calendar share the field's radius, line and accent.

## Self-review checklist (page-check frames at 360, 390, 768, 1440 and 1920 px)
- Hierarchy: in 3 seconds, what is it and what do I press? One focal point per screen.
- Proportions at 1440: body text ≥ 17 px, no lonely small blocks in big empty fields, the grid is visible.
- Rhythm: sections alternate (background, layout, density); one strong accent block; a closing call to action.
- Consistency: one radius scale, one shadow family, one icon set, one image grade.
- Style: would a stranger name the style and the business from the screenshot without reading? Anything from the «generated look» list (web-design-direction.md)?
- Polish: hover and pressed states exist, focus is visible, nothing default-blue, no broken quotes or orphans in headings.

## Pitfalls
- Everything outlined: a box in a box in a box (section, card, pill). One level gets a border or a tint, the inside is held by space.
- Many small font sizes (11, 12, 13, 14 on one page) read as clutter: 4–5 steps total.
- A mosaic grid with mixed spans can leave holes at some column counts, even with `grid-auto-flow: dense`: set the spans per breakpoint so the rows fill, and check every width for empty cells and a ragged bottom edge.
- Short pages (404, thank-you) on a tall screen leave a band under the footer: make `body` a `min-height: 100dvh` flex column with `main { flex: 1 }`.
- An empty form status (live region) in a grid with `gap` still takes a row under the button: keep it in the DOM but out of the flow while empty (`.status:empty { position: absolute; }`).
- Glows and shadows creep: if it wants «more life», add motion, not bigger shadows.
- Copying the Lampa look itself is not the goal: take its discipline (tokens, compact depth, fast feedback, slow ambient), not its colors.
