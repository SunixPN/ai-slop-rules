# Game feel and look for small browser games: art direction, juice with numbers, sound mix, game UI
applies_to: small 2D/3D browser games (Phaser 4, PixiJS, three.js, canvas); original games in a known genre
verified: imported 2026-12-09
sources: gamedev-skills/awesome-gamedev-agent-skills game-feel, audio-design, game-ui-ux, create-game-assets (Apache-2.0, © Abhishek Barali and contributors; restated); Web Audio API (MDN); own practice

## Art direction (decide first, write it in memory `design:`)
- One look from the client's words or the genre: flat geometric (3–5 colors), pixel art (one grid, e.g. 16 px, nearest-neighbour, integer scaling only), hand-drawn SVG, neon on dark (additive blend, not blur). Palette roles: background, player and friends, danger, reward.
- Name the visual system in concrete properties (shapes, silhouettes, value contrast, outline, detail density, motion character) — never «in the style of <artist>». Approve one hero asset at real game scale on a gameplay background, then make the rest as a family (same palette, view, proportions, outline).
- Readability first: player, dangers and rewards differ by shape and color at a glance; the background is calmer than the playfield. Art made by the team (code, SVG) or licensed with the source noted (game-production.md).

## Juice: one `feedback(tier, pos)` call per event
| Tier | Shake trauma | Hit-stop | Particles | Extra | Events |
|---|---|---|---|---|---|
| small | 0.1–0.2 | — | 0–4 | tick sound | step, coin, UI hover |
| medium | 0.3–0.5 | 40–60 ms | 6–12 | flash | hit, landing, pickup |
| large | 0.7–1.0 | 100–150 ms | 20–40 | flash, zoom, number | crit, boss hit, death |
- Hook juice to events (`hit`, `landed`, `died`), never poll. Start with 2–3 channels (sound, particles, shake), add until it reads; shake and hit-stop only for impacts.
- Shake: offset = max · trauma² · noise (not a new random offset every frame — it buzzes); trauma decays over real time; shake the camera, never the body.
- Hit-stop scales time, not the simulation; only the newest stop restores time (two hits 30 ms apart); skip it during an active stop; UI tweens and shake decay use real time.
- Ease everything that moves: overshoot (`Back`) for pops, ease-out to settle, ease-in only for anticipation; kill the previous tween on the same property; every effect ends exactly at its rest value.
- Settings: shake 0–100 %, reduce flashing, reduce camera motion; `prefers-reduced-motion` sets them low by default.

## Sound
- Buses: Music (+ a duck bus), SFX, Ambience, UI, Voice — every sound goes to one; sliders set bus gain, never per-clip volumes. Slider → gain: square the 0..1 value (perceived loudness), mute at 0.
- Headroom: peaks ≤ −1 dBTP; about −18 LUFS for phones and browsers. Duck music under voice or big impacts (release 300–500 ms), on the duck bus so the player's slider survives.
- Kill the «machine gun» repeat: 3–5 takes per frequent sound, never the same twice in a row, pitch ±5 %, volume ±2 dB. Short effects can be synthesized (Web Audio oscillators and noise); music free-licensed with the source noted.
- Audio starts after the first user gesture; music and sound toggles remembered.

## Game UI
- Screens as a stack (title → play → pause → settings → confirm): only the top takes input, closing gives focus back.
- Layout with anchors and containers, one scaling policy (reference 1920×1080 that fits); critical HUD inside the safe area on phones; pixel-art UI only at integer scale.
- Every menu works with keyboard (and gamepad if supported): one control focused on open, a focus style distinct from hover, focus trapped inside modals.
- HUD from events (`score-changed`), with the initial value set on connect. Text readable on a phone (≥ 16 px CSS, ≥ 26 px at 1080p on a TV).
- Title: name in a display face, art, «Играть», settings; pause on Esc and on tab hidden; game over with score, best, «Ещё раз» in one tap/key.

## Verify
- 60 fps on a normal laptop and a mid phone; no console errors; playable start to finish with keyboard and touch; toggles remembered.
- Fire an event twice 30 ms apart: time scale back to 1 after the longer stop, trauma reaches 0, scales back at rest. Screenshots or a clip of title, play, a hit, game over in the report.

## Pitfalls
- Programmer art with default fonts; effects that hide the playfield; over-juiced routine actions (nausea, real impacts drown).
- `filter: blur` or huge canvases redrawn every frame on phones: glows with additive sprites.
