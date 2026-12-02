# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/arayautis/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/arayautis/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunroot Hollow** is a complete gardening game: 24 beds, five original crops (Sunpetal, Ember Carrot, Moonmelon, Frostberry, Glowpumpkin), four seasons with a 28-day calendar, weather that waters or dries the soil, weeds and aphids to clear, bees that lift your prices, and a harvest festival on Day 28 — earn 600 coins before it. Plant with the seed pouch, water with the can, harvest into the basket, sell when the price is right. Every crop pays off on a different schedule, and every season rewards a different crop, so what you plant now is a real choice.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — every file the game loads lives under `game/`.

## How to play

- **Mouse / WASD / Arrow keys** — move the gardener (the watering can stays in hand)
- **Click a plot** — use the selected tool on it
- **1 / 2 / 3 / 4** — Seed Pouch, Watering Can, Harvest Basket, Weeding Fork
- **Q / E** — cycle seed crop · **B** — buy a seed of the selected crop
- **S** — sell the whole harvest basket (bee bonus included)
- **Enter** — end the day (crops grow overnight if the soil is wet) · **R** — restart after the festival · **M** — mute

Water carries between days: wet soil grows crops, dry soil stalls them. In-season crops grow twice as fast; out-of-season ones crawl. Rain waters every plot for free. Mature Sunpetals draw bees — each one adds 5% to every sale, up to 25%.

All art is drawn in code (canvas) and all sound is synthesized with WebAudio — no borrowed assets.

---

Entered on [make.fun](https://make.fun/?ref=jm3nw0tn&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards
