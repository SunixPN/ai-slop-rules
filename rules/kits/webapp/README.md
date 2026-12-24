# Web app kit: icons and app UI components (shell, navigation, calm item card, table, badges, stats, skeleton, empty, dialog, toast)

For web apps and admin panels (Next.js, Vite, plain HTML). Builds on the web kit: take one style file from
`kits/web/styles/`, `kits/web/base.css` and `kits/web/controls.css` (+ `controls.js`) first, then `ui.css` here. Craft rules: knowledge/webapp-ui-craft.md.

## Files
- `ui.css` — `.app` shell (sidebar + topbar + content, the sidebar becomes a drawer under 900 px with `.is-nav-open`),
  `.nav-item` (`aria-current="page"` = active, `.count`), `.page-head`, `.item` (title + one row of `.facts`,
  `.item__more` on hover), `.icon-btn` + `data-tip` (tooltip), `.avatar`, `.btn--sm`, `.btn.is-loading`, `.table-wrap` + `.table` (sticky head, `.num`),
  `.badge` (`--accent`, `--ok`, `--warn`, `--danger`), `.stat`, `.skeleton`, `.empty` (+ `.empty__art` SVG),
  `<dialog class="dialog">`, `.toasts` + `.toast`, `kbd`.
- `icons.js` — 56 line icons of one grid and stroke: `<i data-icon="calendar"></i>`, or `uiIcons.svg('calendar')` in
  components. Works from a file and offline. Need more: Lucide for the whole project instead, not a mix.
- Status colors: define `--ok`, `--warn`, `--danger` in the style file when the app has statuses (fallbacks exist);
  check each as text on its tinted badge (≥ 4.5:1).

## How to use
1. The look comes from the designer's chosen direction (roles/des.md); for tools a calm base that lets the data lead,
   with the brand's character in one or two places, not a default «tech» look.
2. Next.js App Router: put the design's tokens file, `base.css` and `ui.css` in `app/styles/`, import them once in
   `app/layout.tsx`; build React components (Button, Field, Table, Badge, EmptyState, Toast) that only map props
   to these classes — no second styling system on top.
3. Every list screen has its four states designed: loading (`.skeleton` rows in the real layout), empty (`.empty`
   with a drawn illustration and the first action), error (what happened + retry), and filled with seed data.
4. Adapt density, radius and the sidebar to the product; delete what the app doesn't use.

```html
<article class="item"><h3 class="item__title"><a href="…">Поиск по названиям задач</a></h3>
  <div class="facts"><span><i data-icon="calendar"></i>27 дек</span><span><i data-icon="message"></i>2</span><span class="avatar" title="Анна">АН</span></div>
  <button class="icon-btn item__more" aria-label="Действия"><i data-icon="more"></i></button></article>
```

## Don't
- Add a fact to `.item` because the data has it (webapp-ui-craft.md «Calm»).
- Mix in a UI kit (MUI, Ant) on top of this: one system. Headless primitives (Radix) for behaviour are fine.
- Leave default browser controls (blue focus, grey selects) anywhere.
