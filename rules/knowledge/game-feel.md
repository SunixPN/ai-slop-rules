# Game feel and look for small browser games: art direction in code, juice, sound, difficulty, screens
applies_to: small 2D browser games (Phaser 3, plain canvas, PixiJS); original games in a known genre
verified: imported 2026-12-09
sources: common game design practice (juice, game feel, difficulty curves — restated); Phaser 3 docs (tweens, particles, cameras, sound); Web Audio API (MDN)

## Art direction (decide first, write it in memory `design:`)
- One look, chosen from the client's words or the genre: flat geometric (clean shapes, 3–5 colors), pixel art (one pixel grid, e.g. 16 px, nearest-neighbour scaling), hand-drawn (SVG with uneven strokes), neon on dark (glow via additive blend, not blur). Palette of 4–6 colors: background, 2 for the player and friends, 1–2 for danger, 1 for rewards.
- Readability first: the player, dangers and rewards differ by shape and color at a glance; the background is calmer than the playfield.
- Art made by the team in code or SVG (no ripped sprites); an original title and characters.

## Juice (every player action answers)
- Input → feedback in the same frame: sound + a small visual (squash and stretch 5–10 %, a flash, a few particles).
- Hits and rewards: screen shake 2–6 px for 100–200 ms (only for big moments), hit-stop 40–80 ms, number pop-ups that float and fade, particles in the reward color.
- Movement: easing on everything (Phaser tweens `Sine`/`Back`/`Cubic`), never linear UI; camera follow with a little lerp.
- Keep it in moderation: if everything shakes, nothing matters; an option to reduce effects (and `prefers-reduced-motion` honoured for shake and flashes).

## Sound
- Short synthesized effects (Web Audio oscillators and noise, or jsfxr-style generated) for jump, hit, pickup, lose, UI click; one looping music track free-licensed with the source noted; master volume, separate music and sound toggles, remembered.
- Audio starts after the first user gesture (browser rule).

## Difficulty and session
- The first 30 seconds teach by playing (no wall of text): one mechanic at a time, a safe place to try it.
- Difficulty ramps in small steps (speed, density, new enemy types) with short breathers; a session of 1–5 minutes for casual games; the best score saved locally and shown on game over.

## Screens
- Title: the game's name in a display face, art, «Играть», settings (sound, music, effects); pause on Esc / tab hidden; game over with the score, the best, «Ещё раз» in one tap/key; all screens in the same style as the game.
- Controls shown once (keyboard and touch); touch controls big and placed for thumbs; works in portrait and landscape or says which.

## Verify
- 60 fps on a normal laptop and a mid phone (Performance panel); no console errors; playable start to finish with keyboard and touch; sound toggles work and are remembered.
- Record a short clip or a sequence of screenshots for the report: title, play, a hit, game over.

## Pitfalls
- Programmer art with default fonts and colors; effects that hide the playfield; difficulty spikes; audio that starts loud.
- `filter: blur` or large canvases re-rendered every frame on phones: draw glows with additive sprites.
