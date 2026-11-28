# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/farah2222/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/farah2222/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A [make.fun](https://make.fun/bounty/turkey-run-game-01) entry for **turkey-run-game-01** — *Make the best turkey escape game*.

Thanksgiving is coming. Farmer Bram has the oven on and the carving knife out.
You are Tilly, the turkey. Run 1500 metres from the farmyard, through the barn,
across the kitchen — and into the woods.

## How to play

| Key | Action |
| --- | --- |
| `SPACE` / `↑` / `W` (or click) | Jump — hold for a higher jump |
| `↓` / `S` | Slide under beams and knives · hold near a haystack to **hide** |
| `SHIFT` / `X` | Gobble-dash — a burst of speed |
| `P` | Pause · `M` mute · `R` run again |

- **Jump** the fences, hay bales, crates, pitchforks, puddles, rolling pins and pots.
- **Slide** under the low beams and the flying carving knives.
- **Hide** in a haystack while Farmer Bram searches — slip out too soon and he spots you.
- **Dash** to open the gap, grab corn (+25, and Bram falls a little behind), and chain near misses (+15).
- **Dodge the oven**: its flame breathes — jump it while the fire is low.
- Three hearts, and Bram is always behind you: stumble and he closes in. Reach 1500m and you are free.

## The farmer

Farmer Bram **chases** (the gap behind you is always on the HUD), **searches**
(a haystack hide makes him pace and sniff, `?` over his head), and **corners**
you with ambushes — he leaps out of the barn door ahead, so jump him or dash
through. Leave a hide too soon and the `SPOTTED!` alarm costs you dearly.

## Stages

1. **The Farmyard** (0–500m) — fences, hay bales, puddles, corn, haystacks.
2. **The Barn** (500–1000m) — crates, pitchforks, low beams, ambushes.
3. **The Kitchen** (1000–1500m) — flaming ovens, flying carving knives, rolling pins, pots.

Each stage is faster and denser than the last. Your best score and distance are
kept between runs, so there is always a reason to run again.

## Sound

All sound is synthesized live with WebAudio — gobbles, jump whooshes, pickup
chirps, the spotted alarm, stage fanfares and a bouncy chase tune. No audio
files, no copied music.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with
no network request. Screenshots live in `screenshots/` (title, farmyard chase,
kitchen, escaped), staged from the game's own code with `?shot=`.

## Layout

- `game/index.html` + `game/style.css` — the page
- `game/src/config.js` — tuning: stages, obstacles, the farmer
- `game/src/world.js` — the simulation: turkey, farmer AI, spawning, collisions
- `game/src/render.js` — all the art, drawn on canvas: turkey, farmer, farm, barn, kitchen, HUD, screens
- `game/src/audio.js` — synthesized sound and the chase tune
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — the frame loop and screen flow
- `main.ts` — the make.fun hand-in program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. An original game — drawn, coded and scored by its maker.
