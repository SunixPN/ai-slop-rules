# Playbook: simple game

## Stack
- Browser game: TypeScript + Vite + Phaser 4 (game-web-engines.md; a project pinned to Phaser 3 stays on it; plain canvas for very small games, three.js for 3D). Light Unity only when the user asks for 3D or Unity.
- Art drawn in code or as SVG / pixel art made by the team; sounds generated or free-licensed with the source noted.
- Original game: same genre or mechanics as a known game is fine; the user's own design always wins.

## What it contains
- Title screen, the core loop, score or progress, pause, game over with restart.
- Feel: responsive controls (keyboard + touch), juice (small screen shake, particles, sounds) in moderation, difficulty that ramps.
- Saves best score locally.

## Bar by default
- Sprint 1 proves the core verb (game-production.md); genre numbers from game-genres.md; art direction, juice and sound by game-feel.md. A title screen with the game's name and art, sound and music toggles, a short tutorial in the first level.
- Juice on every player action (sound, particles or a small shake), a satisfying game-over screen with the best score.

## Done when
- Playable start to finish at phone and desktop sizes; 60 fps on a normal laptop; no console errors.
- Acceptance: local preview link (and a public one if hosting was given).

## Assumptions to state (silent mode)
Controls, art style, length of a session.
