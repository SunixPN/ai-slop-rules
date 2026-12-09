# Browser game engines: Phaser 4 (Arcade physics), PixiJS 8, three.js — structure, checks, common breakages
applies_to: browser games with Vite + TypeScript; Phaser 4.2 for new projects (3.90 kept when a project is pinned to 3.x), PixiJS 8, three.js r18x
verified: imported 2026-12-09
sources: gamedev-skills/awesome-gamedev-agent-skills phaser-core, phaser-arcade-physics, pixijs-rendering, threejs-scene-setup (Apache-2.0, © Abhishek Barali and contributors; restated); phaser.io, pixijs.com, threejs.org docs

## Choose
- Phaser 4: most 2D games (scenes, loader, tweens, particles, Arcade physics, tilemaps, sound). PixiJS 8: a renderer only — custom 2D toys, many sprites, UI-heavy games. three.js: 3D in the browser. Plain canvas: tiny games.
- Read the installed major first (`package.json`, lockfile): Phaser 3 vs 4 and Pixi 7 vs 8 differ in rendering and boot; a v3/v7 snippet can run and still look wrong.

## Phaser 4
1. Rules out of scenes: score, turns, inventory, AI in plain modules without a Phaser import — they run under `node --test`; a restart is just new state.
2. One `Phaser.Game` from a config: `type: Phaser.AUTO`, size, `scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }`, `scene: [Boot, Play, Hud]` (later = drawn on top). Expose `window.game` for checks.
3. One `Scene` per screen: reset run state in `init(data)`, queue assets in `preload()`, build in `create()`, step in `update(time, delta)` (delta in ms).
4. Screen verbs: `scene.start` (replace), `launch` (parallel, e.g. HUD), `run` (wake/resume/start), `switch` (sleep this, start target), `pause` (keep drawing — modal menus), `sleep`.
5. Shared data through `this.registry` (`changedata-<key>` events) — remove listeners on `shutdown`, or they stack on every restart. Text-heavy menus and settings as HTML over the canvas (`dom: { createContainer: true }` + `parent`).
6. Arcade physics: `physics: { default: 'arcade', arcade: { gravity: { y: 600 }, debug: true } }` while building (debug off for release). Bodies via `this.physics.add.sprite` / `staticGroup`; move by velocity, never by writing x/y; `collider` (separates) vs `overlap` (reports: pickups, hurtboxes), each registered once in `create`; groups + pools (`maxSize`) for bullets.

## PixiJS 8
- `const app = new Application(); await app.init({...})` (no options in the constructor), then append `app.canvas`. `await Assets.load(...)` before building. One `Container` per layer (world, effects, HUD). Logic in one ticker callback scaled by `ticker.deltaMS / 1000`. Input per object: `eventMode = 'static'`. `destroy()` and `Assets.unload()` on screen changes.

## three.js
- Bundler or an import map for `three` and `three/addons/`. Prove the pipeline with `MeshNormalMaterial` before lights; loop via `renderer.setAnimationLoop` with a clamped delta; on resize update `camera.aspect`, `updateProjectionMatrix()`, renderer size; cap `setPixelRatio(Math.min(devicePixelRatio, 2))`. Models as glTF/GLB (Draco/KTX2 when large).

## Verify
- `npm run build` (or `tsc --noEmit`), `node --test` for the rules modules.
- Headless smoke check with Playwright (helpers in the temp tools folder, base/tools.md): open the dev URL, wait for `window.game?.isRunning`, wait ~1.5 s, read the running scenes and the renderer, fail on any `pageerror` or console error, save a screenshot; for physics read `player.body.onFloor()` and that the body count stays flat while firing (pool works). With `debug: true` the screenshot shows hitboxes on the art.

## Pitfalls
- Sprite ignores physics → made with `this.add.sprite`; use `this.physics.add.sprite` / `physics.add.existing`.
- `onFloor()` always false → no collider with the ground, or landing on a dynamic body: make platforms static / `setImmovable(true)`.
- Moved a static body, it collides at the old place → `body.updateFromGameObject()` / `refreshBody()`.
- Fast bullets pass through thin walls (no swept collision) → thicker bodies, `setMaxVelocity`, or a higher `arcade.fps`.
- Pixi: blank canvas → `init()` not awaited; `NaN` movement → the ticker callback gets the Ticker, use `ticker.deltaMS`; clicks do nothing → `eventMode` still passive.
- three.js: black canvas without errors → camera inside the object or a lit material with no lights; stretched after resize → aspect not updated; hot phones → pixel ratio 2+ uncapped.
