[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aurahyper0-bit/makefun-pnc-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aurahyper0-bit/makefun-pnc-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Pasar Pagi Lombok

A hidden-object point-and-click game set in a traditional Lombok morning market. Ibu Ratna
is cooking for the family feast (selamatan) this afternoon, and five items on her shopping
list are still missing. Find them across three painted scenes — the vegetable market, the
fabric shop, and the beach coffee stall — by clicking the things that look usable, talking
to the vendors, and watching out for playful decoys.

## How to play

- **Click** anything that glows: a pulsing gold ring marks every usable hotspot.
- **Collect** the five list items: Cabai Merah and Mangga Harum Manis in the market, Kain
  Tenun Sasak in the fabric shop, Kopi Lombok and Kelapa Muda at the beach stall.
- **Talk** to the vendors — Ibu Sari, Pak Budi and Kakek Dayat — for hints about where the
  items are hiding.
- **Move** between scenes with the arrows at the sides of the screen (or the Left/Right
  arrow keys). Space or Enter starts the game; Escape returns to the title screen.
- **Win** by finding all five items before the feast. Your fastest time is remembered, so
  a replay is a race against your own best.

The game is plain HTML, CSS and canvas JavaScript with no libraries and no network
requests: every pixel is drawn by the code itself, and it runs offline from its own files.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop browser:

```sh
python3 -m http.server 8080 --directory game
```

`main.ts` (Node 22+) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=f1prcb7t&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
