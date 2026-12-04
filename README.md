# Farlight Survey — chart the Kestrel Reach

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/cryptokom-tech/farlight-survey/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/cryptokom-tech/farlight-survey/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game for the [make.fun best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200).
You are the survey ship *Meridian*, sent to chart the twelve worlds of the
Kestrel Reach. Near worlds pay little science; the far rim pays richly — and
every leg burns fuel you cannot replace. Scan to identify worlds, survey them
for the ledger, salvage derelicts when the tanks run low, and mind the solar
storm lanes. Reach 120 science and dock at Port Meridian before day 30.

## Play

Serve `game/` with any static file server and open it in a desktop browser:

```
node serve.ts
```

then open http://localhost:8080. The game runs fully offline from static
files, played with keyboard and mouse.

- Thrust: WASD or arrow keys (the ship drifts — plan your burns). Boost: Shift.
- Scan pulse: Space (identifies worlds and derelicts in range).
- Survey / salvage / dock: hold E near a site.
- Plot a course: click a world to see its distance and fuel estimate.
- New chart: R.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`. Locally:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and `src/` modules
  split by job (config, rng, worlds, ship, scan, events, render, hud, input,
  audio, main, shots).
- `screenshots/` — four renders of the game itself.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `main.ts` — the hand-in program. `serve.ts` — a local static server.
