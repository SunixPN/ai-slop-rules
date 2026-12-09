# Genre starting numbers: platformer, puzzle, roguelike, tower defense, card game, RPG, visual novel
applies_to: original games in these genres, any engine (numbers in tiles and seconds survive a change of engine)
verified: imported 2026-12-09
sources: gamedev-skills/awesome-gamedev-agent-skills platformer, puzzle, roguelike, tower-defense, card-game, rpg, visual-novel (Apache-2.0, © Abhishek Barali and contributors; restated, published game numbers cited there)

## Common
- Rules as plain data and functions, tested without the engine; one seed for all randomness (sub-seeds per floor/purpose) so bugs replay. Change one knob at a time and play again. Ask which known game the feel should resemble when unsure.

## Platformer (jump feel)
- Start: full jump 3.5 tiles (2–5), time to apex 0.35 s (0.25–0.45), tap hop 30 % of full, fall gravity 1.8× rise, terminal fall 18–25 tiles/s (under half a tile per tick), apex hang = half gravity while held near the top.
- Grace: coyote 0.1 s, jump buffer 0.1–0.15 s, counted in whole fixed ticks; ceiling corner correction up to half a tile; ground acceleration to top speed in 0.05–0.1 s, air control 0.65× ground; wall-jump steering lock 0.15 s.
- Order: buffer → coyote → variable height → apex hang → fall cap → corner correction, on a fixed tick. Levels sized to the measured reach: critical-path platforms half a tile below the apex, gaps a tile shorter than the reach.
- «Floaty» usually = long apex hang, low terminal speed or long time to apex.

## Puzzle
- Board as data; resolve rules in a loop until stable (cascades); undo from day one (snapshot before every move); a solver early (BFS/A*) to prove solvability and measure difficulty; one new mechanic at a time.
- Match-3: 8×8 or 9×9, 5–6 colours; 4 in a line → line clear, L/T of 5 → bomb, 5 in a line → colour bomb; decide specials before clearing. 2048-style: spawn 2 (90 %) or 4 (10 %). Sliding 15-puzzle: check inversion parity (half of shuffles are unsolvable).

## Roguelike
- Run state (wiped on death) vs profile state (kept). 3–4 acts with a boss or gate each. Turn speeds 50/100/200, actions cost 100 energy; FOV 6–9 tiles; ~5 % out-of-depth spawns; no monster within 6–8 tiles of the start. Meta-progression as new options before flat stat boosts; a stacking difficulty ladder after the first win.

## Tower defense
- Towers, enemies and waves as data; enemy HP per wave ×1.12–1.18; wave 1 beatable with starting gold at about 0.5–0.7 pressure; leaks cost lives and the bounty; sell refund 50–80 %; targeting per tower (first, last, strongest, weakest, closest); a next-wave preview and an early-call bonus.

## Card game
- Write the frame first (deck, hand, draw, resource, end of turn). Deckbuilder reference: 10-card starter, draw 5, 3 energy, discard the hand; after each fight offer 3 cards, pick 1 or skip. Every card instance has a unique id and lives in exactly one zone. Price cards against one resource budget; every added card dilutes the deck (cycle time = deck / draw per turn).

## RPG
- Pacing targets first (level cap, hours to cap). Damage vs defense as `dmg × K / (K + def)` (K = defense that halves damage); variance ±10 %; crit 5 % × 1.5–2; percentage resists capped (e.g. 75 %); type multipliers 0.5 / 1 / 2. Stats = base + modifier stack; XP table from expected minutes per level (or cubic total XP). A balance script prints one row per level.

## Visual novel
- Route map before writing; ~200–250 words per minute of reading. Text speed fast or instant with a slider; skip only read text; auto-forward scaled by line length; backlog 100–200 lines; many save slots with thumbnail and chapter, autosave before choices; saves resume the exact line with all flags; stable line ids so updates don't break saves.

## Verify
- The genre's numbers written in memory `design:`; tests for the rules (jump apex within 5 %, cascades stable, solver finds every level, curve check for waves, balance table for RPG).
