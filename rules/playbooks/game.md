# Playbook: simple game

## Sprint plan
- Prove the core verb, then add feedback, progression and device checks.

## Architecture rules
- Browser game: TypeScript + Vite + Phaser 4, pinned to `phaser@~4.2` until the project passes the 4.3 checklist below (game-web-engines.md; a project pinned to Phaser 3 stays on it; plain canvas for very small games, three.js for 3D). Light Unity only when the user asks for 3D or Unity.
- Art drawn in code or as SVG / pixel art made by the team; sounds generated or free-licensed with the source noted.
- Original game: same genre or mechanics as a known game is fine; the user's own design always wins.
- Separate boot, menu, gameplay and results. Put portal ads, saves and lifecycle behind an adapter.

## What it contains
- Title screen, the core loop, score or progress, pause, game over with restart.
- Feel: responsive controls (keyboard + touch), juice (small screen shake, particles, sounds) in moderation, difficulty that ramps.
- Saves best score locally.

## Bar by default
- [game-core] Sprint 1 proves the core verb (game-production.md); genre numbers from game-genres.md; art direction, juice and sound by game-feel.md. A title screen with the game's name and art, sound and music toggles, a short tutorial in the first level.
- [game-feel] Juice on every player action (sound, particles or a small shake), a satisfying game-over screen with the best score.

## Phaser 4.3 upgrade checklist
- Compare against a recording of the pinned version. Recheck Matter bounce, settling, compound inertia and gravity scaling.
- Retune camera follow at 60 Hz and compare at 120 Hz. Check timers and movement with `fps.limit`.
- Review Timeline completion handlers and replace `TweenChain.remove(tween)` with `removeTween(tween)`. Check consumers of unsigned packed colors.
- Compare Graphics and Shapes screenshots before and after the SDF change. Check joins and pixel-art edges. Set the loader retry budget explicitly and test final error timing.

## Phaser 4.3 mobile web and performance
- Use `Phaser.AUTO` and exercise Canvas fallback. Test touch coordinates on rotated canvases before dropping custom remapping. Handle orientation-lock failure with a rotate hint.
- Show reconnect progress during retries, cancel abandoned loads and pause audio on blur or hide. Test both orientations and a network interruption on a real device. Yandex Games iframe behavior is [unverified].
- Profile frame time on target hardware. Benchmark pooled Arcade bodies and group collisions with the dynamic tree. Compare collision order for deterministic replays. Budget particle effects against the measured frame time.

## Pitfalls
- Profile on target hardware and compare timing across refresh rates.

## Done Criteria
- Playable start to finish at phone and desktop sizes; 60 fps on a normal laptop; no console errors.
- Verify saves after reload and pause/resume on visibility changes.
- Acceptance: local preview link (and a public one if hosting was given).

## Assumptions to state (silent mode)
Controls, art style, length of a session.
