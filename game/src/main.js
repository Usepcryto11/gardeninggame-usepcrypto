// Sunpetal Acres — boot, game loop, and every click and key.
// The state lives here; render.js draws it, garden.js grows it,
// market.js prices it, audio.js plays it.

import { CROPS, CROP_BY_ID, START_COINS, TARGET_COINS, TOOLS, VIEW_H, VIEW_W, YEAR_DAYS } from './config.js';
import { cropOf, isRipe, stageName } from './crops.js';
import { Garden } from './garden.js';
import { Market, buySeed } from './market.js';
import { seasonOf, weatherFor } from './weather.js';
import { GardenAudio } from './audio.js';
import { Input, pointIn } from './input.js';
import { computeLayout, drawGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const audio = new GardenAudio();
const market = new Market();

const game = {
  time: 0,
  screen: 'title', // title | play | summary | results
  day: 0,
  coins: START_COINS,
  seeds: { radish: 3, sunpetal: 1, carrot: 2, tomato: 0, frostkale: 0, pumpkin: 0, moonmelon: 0 },
  harvest: {},
  garden: new Garden(),
  weather: weatherFor(0),
  tool: 'seeds',
  selectedSeed: 'radish',
  shopOpen: false,
  helpOpen: false,
  muted: false,
  mouse: { x: -100, y: -100, inside: false },
  hoverPlot: null,
  fx: [],
  toast: null,
  summary: null,
  results: null,
  basketValue: 0,
  stats: { planted: 0, harvested: 0, watered: 0, pests: 0, earned: 0 },
};

function freshGarden() {
  return new Garden();
}

export function newGame() {
  game.day = 0;
  game.coins = START_COINS;
  game.seeds = { radish: 3, sunpetal: 1, carrot: 2, tomato: 0, frostkale: 0, pumpkin: 0, moonmelon: 0 };
  game.harvest = {};
  game.garden = freshGarden();
  game.weather = weatherFor(0);
  game.tool = 'seeds';
  game.selectedSeed = 'radish';
  game.shopOpen = false;
  game.helpOpen = false;
  game.screen = 'play';
  game.fx = [];
  game.summary = null;
  game.results = null;
  game.stats = { planted: 0, harvested: 0, watered: 0, pests: 0, earned: 0 };
  game.toast = { text: '🌱 Plant your first seeds — click a seed packet, then a bed', until: game.time + 8000 };
  updatePrices();
  audio.dayStart();
}

function updatePrices() {
  game.basketValue = market.basketValue(game.harvest, game.day, seasonOf(game.day).id);
}

function showToast(text, ms = 3500) {
  game.toast = { text, until: game.time + ms };
}

function gradeFor(coins) {
  if (coins >= TARGET_COINS) return { grade: '🏆 MASTER GARDENER', line: 'The garden overflows — a legend of Sunpetal Acres!' };
  if (coins >= 300) return { grade: '🌻 HEAD GARDENER', line: 'A splendid year. The village talks about your beds.' };
  if (coins >= 150) return { grade: '🌱 FINE GARDENER', line: 'A solid harvest and a garden to be proud of.' };
  if (coins >= 60) return { grade: '🌿 SPROUT KEEPER', line: 'The garden grew — and so did you.' };
  return { grade: '🥀 FIRST SEASON', line: 'A humble start. The soil remembers — try again!' };
}

function endDay() {
  if (game.screen !== 'play') return;
  audio.ensure();
  const seasonId = seasonOf(game.day).id;
  const lines = game.garden.nextDay(seasonId, game.weather, Math.random);
  game.day += 1;
  if (game.day >= YEAR_DAYS) {
    game.results = {
      coins: game.coins,
      harvested: game.stats.harvested,
      planted: game.stats.planted,
      watered: game.stats.watered,
      pests: game.stats.pests,
      ...gradeFor(game.coins),
    };
    game.screen = 'results';
    audio.harvest();
    return;
  }
  game.weather = weatherFor(game.day);
  game.summary = { lines };
  game.screen = 'summary';
  updatePrices();
  audio.dayStart();
}

function sellAll() {
  const { coins, lines } = market.sellAll(game.harvest, game.day, seasonOf(game.day).id);
  if (coins === 0) {
    showToast('🧺 Your basket is empty — pick some ripe crops first');
    audio.error();
    return;
  }
  game.coins += coins;
  game.stats.earned += coins;
  game.harvest = {};
  updatePrices();
  showToast(`🪙 Sold the harvest for ${coins} coins! (${lines.join('; ')})`, 5000);
  audio.coin();
}

function useToolOnPlot(index) {
  const plot = game.garden.plotAt(index);
  if (!plot) return;
  audio.ensure();
  if (plot.pest && game.tool !== 'shovel') {
    if (game.garden.shooPest(index)) {
      game.stats.pests += 1;
      showToast('🐞 Aphids shooed! The crop can grow again.');
      audio.shoo();
      return;
    }
  }
  if (game.tool === 'seeds') {
    const crop = cropOf(game.selectedSeed);
    if ((game.seeds[game.selectedSeed] ?? 0) <= 0) {
      showToast(`No ${crop.name} seeds left — buy more in the shop [B]`);
      audio.error();
      return;
    }
    if (plot.weed) {
      showToast('Weeds! Clear the bed with the shovel first [4]');
      audio.error();
      return;
    }
    if (plot.cropId !== null) {
      showToast(`This bed already grows ${cropOf(plot.cropId).name}`);
      audio.error();
      return;
    }
    if (game.garden.plant(index, game.selectedSeed)) {
      game.seeds[game.selectedSeed] -= 1;
      game.stats.planted += 1;
      showToast(`🌱 Planted ${crop.name} — water it so it grows overnight`);
      audio.plant();
    }
  } else if (game.tool === 'can') {
    game.garden.water(index);
    game.stats.watered += 1;
    const L = computeLayout();
    const r = L.plots[index];
    game.fx.push({ type: 'drops', x: r.x + r.w / 2, y: r.y + 20, born: game.time, life: 900 });
    showToast('💧 Watered! Damp soil carries into tomorrow.');
    audio.splash();
  } else if (game.tool === 'harvest') {
    if (plot.cropId !== null && !isRipe(plot)) {
      showToast(`${cropOf(plot.cropId).name} is still ${stageName(plot.growth).toLowerCase()} — wait a day or two`);
      audio.error();
      return;
    }
    const crop = game.garden.harvest(index);
    if (crop) {
      game.harvest[crop.id] = (game.harvest[crop.id] ?? 0) + 1;
      game.stats.harvested += 1;
      const L = computeLayout();
      const r = L.plots[index];
      game.fx.push({ type: 'sparkle', x: r.x + r.w / 2, y: r.y + 30, born: game.time, life: 1000 });
      showToast(`🧺 Picked a ${crop.name}! Sell it from the basket.`);
      updatePrices();
      audio.harvest();
    }
  } else if (game.tool === 'shovel') {
    const done = game.garden.clear(index);
    if (done === 'weed') { showToast('🌿 Weeds cleared — the bed is ready to plant'); audio.shoo(); }
    else if (done === 'crop') { showToast('⛏ Dug up the crop. The bed is empty again.'); audio.shoo(); }
    else { showToast('Nothing to dig here'); audio.error(); }
  }
}

function cycleSeed(dir) {
  const owned = CROPS.filter((c) => (game.seeds[c.id] ?? 0) > 0);
  if (owned.length === 0) return;
  let i = owned.findIndex((c) => c.id === game.selectedSeed);
  i = (i + dir + owned.length) % owned.length;
  game.selectedSeed = owned[i].id;
  game.tool = 'seeds';
}

function handleClick(x, y) {
  audio.ensure();
  audio.startMusic();
  const L = computeLayout();

  if (game.shopOpen) {
    // Buy buttons: one per crop row.
    const p = L.shopPanel;
    let rowY = 230;
    for (const crop of CROPS) {
      if (pointIn(x, y, { x: p.x + 540, y: rowY + 6, w: 110, h: 32 })) {
        const left = buySeed(game.seeds, game.coins, crop.id);
        if (left !== null) {
          game.coins = left;
          showToast(`🌱 Bought 1 ${crop.name} seed for ${crop.cost} coins`);
          audio.coin();
        } else {
          showToast(`Not enough coins for ${crop.name} seeds (${crop.cost}c)`);
          audio.error();
        }
        return;
      }
      rowY += 52;
    }
    game.shopOpen = false;
    return;
  }
  if (game.helpOpen) { game.helpOpen = false; return; }

  if (game.screen === 'title') {
    if (pointIn(x, y, L.startBtn)) newGame();
    return;
  }
  if (game.screen === 'summary') {
    if (pointIn(x, y, L.summaryBtn)) {
      game.screen = 'play';
      game.summary = null;
    }
    return;
  }
  if (game.screen === 'results') {
    if (pointIn(x, y, L.resultsBtn)) newGame();
    return;
  }

  // Play screen.
  if (pointIn(x, y, L.endDayBtn)) { endDay(); return; }
  if (pointIn(x, y, L.muteBtn)) { game.muted = audio.toggleMute(); return; }
  if (pointIn(x, y, L.helpBtn)) { game.helpOpen = true; return; }
  if (pointIn(x, y, L.sellBtn)) { sellAll(); return; }
  if (pointIn(x, y, L.shopBtn)) { game.shopOpen = true; return; }
  if (pointIn(x, y, L.soundBtn)) { game.muted = audio.toggleMute(); return; }
  if (pointIn(x, y, L.restartBtn)) { newGame(); return; }
  for (const r of L.tools) {
    if (pointIn(x, y, r)) {
      game.tool = r.id;
      showToast(`Tool: ${TOOLS.find((t) => t.id === r.id).name}`);
      audio.plant();
      return;
    }
  }
  for (const r of L.seeds) {
    if (pointIn(x, y, r)) {
      const crop = CROP_BY_ID[r.id];
      if ((game.seeds[r.id] ?? 0) <= 0) {
        const left = buySeed(game.seeds, game.coins, r.id);
        if (left !== null) {
          game.coins = left;
          game.selectedSeed = r.id;
          game.tool = 'seeds';
          showToast(`🌱 Bought 1 ${crop.name} seed — now planting it`);
          audio.coin();
        } else {
          showToast(`No ${crop.name} seeds — and only ${game.coins} coins (need ${crop.cost}c)`);
          audio.error();
        }
      } else {
        game.selectedSeed = r.id;
        game.tool = 'seeds';
        showToast(`${crop.name} selected — click a bed to plant`);
      }
      return;
    }
  }
  for (const r of L.plots) {
    if (pointIn(x, y, r)) { useToolOnPlot(r.index); return; }
  }
}

function handleKey(code) {
  audio.ensure();
  if (code === 'KeyM') { game.muted = audio.toggleMute(); return; }
  if (code === 'KeyR') { newGame(); return; }
  if (code === 'Escape') {
    game.shopOpen = false;
    game.helpOpen = false;
    return;
  }
  if (game.screen === 'title' && (code === 'Enter' || code === 'Space')) { newGame(); return; }
  if (game.screen === 'summary' && (code === 'Enter' || code === 'Space')) {
    game.screen = 'play';
    game.summary = null;
    return;
  }
  if (game.screen === 'results' && (code === 'Enter' || code === 'Space')) { newGame(); return; }
  if (game.screen !== 'play') return;
  if (code === 'Enter' || code === 'Space') { endDay(); return; }
  if (code === 'KeyB') { game.shopOpen = !game.shopOpen; return; }
  if (code === 'KeyS') { sellAll(); return; }
  if (code === 'KeyQ') { cycleSeed(-1); return; }
  if (code === 'KeyW') { cycleSeed(1); return; }
  const toolIndex = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
  if (toolIndex >= 0) {
    game.tool = TOOLS[toolIndex].id;
    showToast(`Tool: ${TOOLS[toolIndex].name}`);
  }
}

input.onClick = handleClick;
input.onKey = handleKey;

let lastBird = 0;
function loop(now) {
  game.time = now;
  // The staged mouse from a ?shot= scene stays put until the player
  // really moves theirs (headless screenshots never move it).
  if (input.mouse.inside) game.mouse = input.mouse;
  const L = computeLayout();
  game.hoverPlot = null;
  if (game.screen === 'play' && game.mouse.inside) {
    for (const r of L.plots) {
      if (pointIn(game.mouse.x, game.mouse.y, r)) { game.hoverPlot = r.index; break; }
    }
  }
  if (game.screen === 'play' && now - lastBird > 9000 + Math.random() * 8000) {
    lastBird = now;
    audio.bird();
  }
  drawGame(ctx, game);
  requestAnimationFrame(loop);
}

// A staged scene for screenshots (?shot=planting etc.) skips the title.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(game, shot);
  updatePrices();
} else {
  // Demo garden behind the title card.
  applyShot(game, 'title');
  updatePrices();
}

requestAnimationFrame(loop);
