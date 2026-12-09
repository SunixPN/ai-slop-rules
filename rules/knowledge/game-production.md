# Making a game as a project: prototype the verb, one-page design doc, levels, saves, assets, itch.io
applies_to: small original games (browser first); the tech lead's plan and the executors' tasks
verified: imported 2026-12-09
sources: gamedev-skills/awesome-gamedev-agent-skills prototype-fast, game-docs, level-design, save-systems, create-game-assets, itch-publish (Apache-2.0, © Abhishek Barali and contributors; restated); itch.io butler docs

## Prototype the core verb first
- Sprint 1 answers one question («is jumping between moving platforms fun?»): a short brief with the question and a kill criterion, greybox everything except the verb (boxes, default font), a debug HUD with the values being judged, then the user plays it. Keep → the real build starts clean; kill → say why. No menus, saves or art before the verb is fun.

## Design doc: one page
- `GDD.md`: pitch in one line, the core loop, controls, the art direction (game-feel.md), the genre numbers (game-genres.md), the session length, what is out of scope. Assumptions marked. A feature gets its own design note only when it is designed; no 20-file documentation before code.

## Levels
- Measure metrics from the game's constants (jump reach, speed), not from memory; write the room graph (exits, what each needs and grants); lay the critical path, then the main route, then optional paths.
- Pace in a sawtooth with a rest before each spike; teach one thing at a time in a safe place, then test it, then combine. Greybox and check reachability in a test before dressing; re-check after any geometry change.

## Saves (browser)
- Save data, not objects: ids, numbers, flags, the RNG seed; JSON with an integer `version` from the first release; `localStorage` for small saves, IndexedDB for large.
- Write safely (keep the previous save as a backup key), load defensively (parse in try/catch, refuse newer versions, migrate older ones step by step), autosave at safe points (level change, checkpoint), throttled.

## Assets
- A short art direction brief and an asset list (name, size, frames, pivot, source, license, status) in memory before producing art; greybox placeholders marked as such.
- Make related assets as a family; normalize (crop, size, anchor, name, compress, alpha) and check a contact sheet and the running game at native resolution. Tilesets: test a repeated 3×3 for seams. UI icons as SVG, text in code.
- Provenance: every file's source, license or «drawn by the team» in `CREDITS.md`. Free-licensed packs (e.g. CC0) with the link; nothing ripped from existing games.

## Publish on itch.io (when the user wants it)
- The page must exist first (the user creates it: Dashboard → Create new project; kind HTML for browser games). Build a portable folder (`index.html` at the root, relative paths, no installer, not pre-zipped).
- `butler push <dir> <user>/<game>:html5 --userversion <version>` (`--dry-run` first, no login needed); `butler login` is the user's step (it opens a browser; it is an access, ask at the moment). On the page: «This file will be played in the browser», viewport size, fullscreen button, mobile-friendly flag.

## Verify
- The prototype question answered in writing; levels reachable in tests; a save → reload → continue round trip; `CREDITS.md` covers every asset; the itch page plays in a fresh browser.

## Pitfalls
- Polishing before the verb is fun; building inventory, saves and settings instead of the mechanic; the prototype quietly becoming the product.
- Saves of engine objects or scene paths break on the next update; in-place writes corrupt on a crash.
