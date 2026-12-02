# RAINROOT — The Living Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/agungtriyonode/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/agungtriyonode/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A gardening strategy game on a dry terraced slope. Plant vegetables, pour
water, and let the soil itself move the water for you — fourteen days,
two seasons, one small garden that remembers yesterday.

## The signature: ROOTFLOW

Every plot is linked to its neighbours by soil channels. Water a plot past
its hold line and the excess **seeps downhill along the channels** to the
plots below and beside it. Where you pour decides what the whole terrace
drinks. And the soil remembers: moisture and fertility left at nightfall
are still there at dawn.

- A thirsty lettuce row uphill is a plumbing problem, not a watering problem.
- Soil left wet overnight is tomorrow's head start.
- A crop left dry at nightfall wilts; two thirsty nights and it withers.

## The crops

- **Radish** — 2 days, drinks little, quick coins.
- **Lettuce** — 3 days, drinks deep, wants the wet end of a channel.
- **Tomato** — 4 days, the long game, the best payoff.

Harvest a crop that never went thirsty for a **PERFECT** bonus (+50%).
Fallow soil slowly recovers fertility; worked soil tires.

## How to play

- **Click a seed card**, then click an empty plot to plant.
- **W / Water tool**, then click a plot to pour (4 cans a day).
- **Click a ripe plant** (gold **!**) to harvest it.
- **Enter / END DAY** — night falls: crops drink, the sun takes its share,
  ROOTFLOW evens the terrace out, and the calendar turns.
- Days 5–6 bring a dry spell; on **day 8 summer begins** and the soil
  dries faster. Rain, when it comes, soaks everything.
- **R** new season · **M** mute.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Plain static files under `game/` — no build step, no network, original
canvas art and WebAudio sound. `node main.ts` packages the entry
(`game/` + `screenshots/` + `dossier.json`) into `/output`.
