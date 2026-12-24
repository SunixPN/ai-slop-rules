# Web starter kit: photos.js (stock search and WebP), CSS, motion, form controls (select list, calendar, time, file), page-check.js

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
- `controls.css` + `controls.js` — form fields closed and open: select, date with a calendar, time, file, checkbox, radio, switch.
- `page-check.js` opens lists and calendars, checks layout, images, fonts, contrast, console, reduced motion, heavy motion (SMIL, animated filters or layout properties, sticky backdrop-filter), empty forms, menu and focus.

## Controls
```html
<html lang="ru" data-fields="line">  <!-- box | line | fill | soft | inside: where to start, then make it yours -->
<link rel="stylesheet" href="controls.css">  <!-- after base.css -->   <script defer src="controls.js"></script>
<div class="field"><label for="svc">Услуга</label><select class="input" id="svc" name="svc" required>
  <option value="" disabled selected hidden>Выберите услугу</option><option value="cut" data-hint="1 200 ₽">Стрижка</option></select></div>
<input class="input" type="date" id="in" min="2026-12-24" data-to="#out" data-busy="2026-12-31">  <input class="input" type="date" id="out" data-from="#in">
<input class="input" type="time" min="10:00" max="19:00" data-step="30" data-busy="12:00">  <input class="input" type="file" accept="image/*">
<label class="check"><input type="checkbox"> Согласен</label>  <label class="check"><input type="checkbox" role="switch"> Напоминать</label>
```
- The real `<select>` / `<input>` stays in the form and holds the value: submit, `change`, validity, `.value`, a page-check flow's `select` and `fill` work as usual. Its classes (and `aria-invalid`, `disabled`) go to the visible field, so style by class, not by tag.
- Fields added later: `uiControls.init(root)`. A script set `.value` itself: `uiControls.refresh(root)`. React: `init` in an effect on the form, `refresh` after state changes, `destroy` on unmount. `data-native` keeps the browser's control, `data-native="touch"` only on phones.
- Make it yours: tokens `--ctl-*`, icons `--ctl-i-*`, classes `.ctl-list__item`, `.ctl-cal__cell`, `.ctl-cal__title`. A field style is a start for the concept, not a choice from a menu: change the shape, the selected day, the way focus arrives.

## Page check
Run in place from shared tools (playwright-core + Chromium, Chrome or Edge). Use a fresh output per run.
Local files and folders get an HTTP server automatically. The nearest folder with `.git` is the default root. Use `--root <folder>` to serve a subfolder as `/` so paths like `/assets/…` work. The target must be inside that folder. For a project command, run from the project directory.
Windows paths accept `C:\site`, `C:/site` and `/c/site`.

```sh
node <kit>/page-check.js <url|folder|file.html> <out> [--widths 390,1440] [--no-shots]
node <kit>/page-check.js site out --pages index.html,privacy.html,404.html --flow booking.json
node <kit>/page-check.js site recheck --root site --pages privacy.html --widths 390
node <kit>/page-check.js --serve "npm run dev" --url http://localhost:5173/ out
```

Up to six lists and calendars are opened at 390 and 1440: look at `<width>-open-<n>.png`. `control` = it does not open, goes off screen, is covered or ignores Esc. `native-control` = the browser draws the open part; design it, or explain why it stays (an existing project's own field).
Empty forms are submitted at 390 and 1440 when selected (otherwise the first phone and desktop widths available). Check that errors fit and focus moves to the invalid field.
Use `--pages all` for every HTML file directly in a folder. URLs resolve relative to the target.
Inspect `<out>/<page>/<width>-<n>.png` (frames down the page at 390 and 1440). `--no-shots` skips automatic frames.
Read the final line and `page-check.json`. Exit 0 means clean, 1 findings, 2 startup or tool failure.
Check page-check's status before another command. In Bash use `set -o pipefail` before piping to `tail`
or capture `${PIPESTATUS[0]}` immediately. In PowerShell save `$LASTEXITCODE` directly after Node, before tail.

A flow runs once at the first width. Start with `open` and repeat it for other pages. Example `booking.json`

```json
[
  {"action":"open","url":"index.html"},
  {"action":"click","text":"Monday"},
  {"action":"select","selector":"#time","value":"10:00"},
  {"action":"fill","selector":"#name","value":"Alex"},
  {"action":"fill","selector":"#phone","value":"2025550142"},
  {"action":"click","role":"button","name":"Book"},
  {"action":"wait","selector":"#success"},
  {"action":"expect","text":"Booking confirmed","noConsoleErrors":true},
  {"action":"shot"}
]
```

Use `selector`, `text` or `role` with optional `name` for clicks and visibility checks.
Also supported are `{"action":"press","key":"Enter"}` and `{"action":"expect","url":"thanks.html"}`.
Explicit shots and failed steps save PNGs in `<out>/_flow` even with `--no-shots`.

## Photos (preparation only)
Use photos.js instead of writing scripts. Run from shared tools with sharp installed there for image processing.
Keep sheet.jpg and candidates.json in a named project scratch subfolder. Before searching, reuse suitable licensed assets, credits and any existing sheet. Batch distinct queries in one search and all picks with fallback IDs in one prepare. After two unproductive searches change art direction within the chosen concept or request essential real photos. Never fill a rejected design.
Use absolute paths. Keep the tool, input JSON and search directory outside the site.

1. Save queries.json as `["coffee roaster","espresso ceramic cup"]`.
2. `node <kit>/photos.js search <empty-scratch-dir> <queries.json> [count]` (1–6 per query, default 4).
   Pexels and Pixabay use optional SLOP_PEXELS_KEY and SLOP_PIXABAY_KEY. Commons and Openverse need no key.
   Skip challenges. For a manually downloaded free Unsplash photo, include an object in the query list:
   `{"file":"C:/images/cup.jpg","author":"Name","page":"https://unsplash.com/photos/ID"}`. No Plus content.
3. Inspect sheet.jpg and candidates.json (knowledge/web-images.md). Save picks.json, for example
   `[{"id":1,"name":"hero","ratio":1.6,"position":"north"}]`. Ratio = width / height (default 1.5).
   Position: centre (default), north, south, east, west or attention. Use unique lowercase slugs.
4. `node <kit>/photos.js prepare <same-scratch-dir> <picks.json> <new-output-dir>` downloads only the selected
   originals. Inspect both WebP sizes (800 and 1600 px, each below 250 KB) and SOURCES.md before shipping.
   Add `"alternatives":[3,4]` to a pick for up to two reviewed backups if a download fails or the actual image
   is too small or too heavy. Check the printed ID. Existing files are never replaced.

## Drawn pictures
When the app drew a series for your task (its result names the folder): look at every picture, then
`node <kit>/photos.js fit <folder> <picks.json> <output>` with picks like
`[{"file":"hero.png","name":"hero","ratio":1.6,"position":"north"}]` (ratio optional: the picture's own).
It writes `<name>-800.webp` and the largest width the picture gives (printed; at most 1600, never enlarged), each below
250 KB, and DRAWN.md. Put the printed widths into srcset. No credit is needed on the site.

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
