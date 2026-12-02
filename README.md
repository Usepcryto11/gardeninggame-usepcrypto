# gardeninggame-usepcrypto

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Usepcryto11/gardeninggame-usepcrypto/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Usepcryto11/gardeninggame-usepcrypto/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpetal Acres** — an original tiny gardening game. A whole year in 28 days:
plant seeds, water the beds, shoo the aphids, pick ripe crops and sell them
at the market — and turn 40 coins into a Master Gardener fortune.

## How to play

- **Click a seed packet, then a bed** — plant. **Watering can** — click a bed to water it.
- **Harvest basket** — click a ripe crop to pick it. **Shovel** — clear weeds or dig a crop up.
- **Enter** — end the day. Crops grow overnight if the soil is damp; moisture carries between days.
- **B** — seed shop, **S** — sell the whole basket, **Q/W** — change seed, **1–4** — tools.
- **M** — mute, **R** — restart, **Esc** — close a panel.

## The depth

- **7 crops** on different schedules: 1-day Radish, 2-day Sunpetal and Carrot,
  3-day Tomato and Frostkale, 4-day Pumpkin, 5-day Moonmelon.
- **Seasons matter**: a crop planted in its own season grows a day faster and sells for +50%.
- **Weather**: rain waters every bed for free, heatwaves dry the soil fast, clouds keep it damp.
- **Pests and weeds**: aphids nibble planted crops (click them away), weeds take empty beds.
- **Market**: prices wobble daily; sell in season for the best return. Reach 500 coins for Master Gardener.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network:
every file the game loads lives under `game/`, all art is drawn on canvas and all
sound is synthesized with WebAudio.

## Files

- `game/index.html` — the page, one canvas
- `game/src/config.js` — every tuning number, crop and season
- `game/src/crops.js` — growth stages, ripening, sale prices
- `game/src/garden.js` — the twelve beds: planting, watering, pests, weeds
- `game/src/weather.js` — seasons, calendar, forecast, market wobble
- `game/src/market.js` — the seed shop and selling the harvest
- `game/src/audio.js` — synthesized sound effects and the garden tune
- `game/src/input.js` — keyboard and mouse
- `game/src/render.js` — all the drawing: beds, plants, HUD, calendar, panels
- `game/src/shots.js` — staged scenes behind `?shot=title|planting|watering|harvest`
- `game/src/main.js` — boot, game loop, clicks and keys
- `screenshots/` — four real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
