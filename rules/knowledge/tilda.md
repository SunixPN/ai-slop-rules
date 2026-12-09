# Tilda: pages, Zero Block, custom code, export
applies_to: Tilda Publishing sites (Personal / Business plans)
verified: imported 2026-12-09
sources: PashaMozhet1/tilda-skills tilda-layout (facts only, no license file); RomanBotan47/tilda-connect (facts only); help-ru.tilda.cc

## How the team can work with Tilda
- Tilda has no public write API. Options, in order: (1) Tilda MCP connected by the owner with their own key (check it is available in this run's tools), (2) the team prepares exact instructions + ready code (HTML/CSS/JS for T123 «HTML-код» blocks, Zero Block settings) for the owner to paste, (3) the read-only Export API (Business plan) to pull published pages for a self-hosted copy.
- Never publish a page without the owner's request; fill title, description and OG image in page settings.

## Layout rules
- Match the mockup exactly; if a font, color (incl. stroke/fill opacity), size, line-height or letter-spacing cannot be reproduced, say so instead of approximating silently.
- One text element with inline `<span style="…">` for parts in another color/weight — don't split a text into several elements.
- Zero Block: set every breakpoint (1200, 960, 640, 480, 320) — check them all, not only desktop; autoscale on purpose, not by default; a Zero Block is changed as a whole (read → edit → write back the full JSON when working through MCP).
- Images: compress before upload (~300 KB max for big photos; TinyPNG/Squoosh), reserve size (width/height or aspect-ratio) to avoid layout shift; non-clickable photos get pointer-events off.
- Shared animations and styles go once into Site settings → «Вставка кода» → HEAD, attached through a CSS class set in Zero Block; page-unique elements are targeted by the end of their id (`[data-elem-id$="…"]`).
- Store/catalog blocks: don't animate them.
- GSAP SplitText: call `revert()` after the animation (kerning), mask by words, keep non-breaking spaces.

## Animation experiments
- On a duplicate page with its own URL, closed from indexing (page settings checkbox), published and tested there; the original stays untouched.

## Export (moving off Tilda)
- Business plan: Site settings → Export (archive with HTML/CSS/JS/images) or the Export API (`getpageslist`, `getpagefullexport`); forms and the store stop working outside Tilda — replace them with own handlers.

## Verify
- Published page on all breakpoints (headless screenshots 320/480/640/960/1200), Lighthouse (web-performance.md), forms deliver to the owner's email/CRM.

## Pitfalls
- Many heavy Zero Blocks and animation libraries make Tilda pages slow; keep JS shared and small.
- Custom code in T123 blocks breaks after Tilda updates more often than Zero Block settings.
