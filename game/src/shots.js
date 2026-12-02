// Staged scenes for screenshots: ?shot=title|planting|watering|harvest
// sets the garden up the way a real player would leave it, so the
// screenshots are true renders of the game at its best — beds with
// crops at several stages of growth, the watering can in hand, the
// seed and harvest inventory, and the season calendar on screen.

import { CROPS } from './config.js';

function stagePlot(garden, index, cropId, growth, moisture) {
  const plot = garden.plotAt(index);
  plot.cropId = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.pest = false;
  plot.weed = false;
}

export function applyShot(game, name) {
  const g = game.garden;
  if (name === 'title') {
    // A lush demo garden behind the title card.
    game.screen = 'title';
    stagePlot(g, 0, 'sunpetal', 1, 80);
    stagePlot(g, 1, 'radish', 1, 80);
    stagePlot(g, 2, 'carrot', 0.5, 60);
    stagePlot(g, 3, 'tomato', 0.7, 60);
    stagePlot(g, 4, 'pumpkin', 0.4, 70);
    stagePlot(g, 5, 'sunpetal', 1, 80);
    stagePlot(g, 6, 'moonmelon', 0.55, 60);
    stagePlot(g, 7, 'frostkale', 0.8, 60);
    stagePlot(g, 8, 'carrot', 1, 80);
    stagePlot(g, 9, 'tomato', 1, 80);
    stagePlot(g, 10, 'radish', 0.3, 50);
    stagePlot(g, 11, 'sunpetal', 0.75, 70);
    game.day = 2;
    game.weather = 'sunny';
    return;
  }

  game.screen = 'play';
  if (name === 'planting') {
    game.day = 3;
    game.weather = 'sunny';
    game.coins = 86;
    game.tool = 'can';
    game.selectedSeed = 'tomato';
    game.seeds = { radish: 4, sunpetal: 3, carrot: 2, tomato: 2, frostkale: 1, pumpkin: 1, moonmelon: 0 };
    game.harvest = { radish: 3, carrot: 2 };
    stagePlot(g, 0, 'radish', 1, 40);
    stagePlot(g, 1, 'sunpetal', 0.15, 55);
    stagePlot(g, 2, 'carrot', 0.5, 70);
    stagePlot(g, 3, 'tomato', 0.8, 65);
    stagePlot(g, 4, 'pumpkin', 0.35, 45);
    stagePlot(g, 5, 'sunpetal', 1, 30);
    stagePlot(g, 6, 'moonmelon', 0.6, 60);
    stagePlot(g, 7, 'frostkale', 0.45, 50);
    stagePlot(g, 8, 'carrot', 1, 35);
    stagePlot(g, 9, 'tomato', 0.2, 75);
    stagePlot(g, 10, 'radish', 0.65, 55);
    stagePlot(g, 11, 'sunpetal', 0.9, 40);
    g.plotAt(10).weed = true;
    // The watering can in hand, over a thirsty bed, mid-splash.
    game.mouse = { x: 700, y: 330, inside: true };
    game.fx.push({ type: 'drops', x: 700, y: 330, born: game.time, life: 900 });
    game.toast = { text: '💧 Watered the Moonmelon bed — soil is damp for tomorrow too', until: game.time + 60000 };
    return;
  }

  if (name === 'watering') {
    game.day = 5;
    game.weather = 'cloudy';
    game.coins = 64;
    game.tool = 'can';
    game.selectedSeed = 'carrot';
    game.seeds = { radish: 2, sunpetal: 2, carrot: 3, tomato: 1, frostkale: 1, pumpkin: 1, moonmelon: 1 };
    game.harvest = { sunpetal: 2, radish: 1 };
    stagePlot(g, 0, 'carrot', 0.4, 100);
    stagePlot(g, 1, 'sunpetal', 0.7, 100);
    stagePlot(g, 2, 'tomato', 0.55, 100);
    stagePlot(g, 3, 'pumpkin', 0.25, 90);
    stagePlot(g, 4, 'radish', 1, 100);
    stagePlot(g, 5, 'moonmelon', 0.3, 85);
    stagePlot(g, 6, 'frostkale', 0.6, 95);
    stagePlot(g, 7, 'carrot', 0.85, 100);
    stagePlot(g, 8, 'tomato', 1, 100);
    stagePlot(g, 9, 'sunpetal', 0.1, 90);
    stagePlot(g, 10, 'radish', 0.5, 95);
    stagePlot(g, 11, 'pumpkin', 0.65, 90);
    g.plotAt(6).pest = true;
    game.mouse = { x: 793, y: 373, inside: true };
    game.fx.push({ type: 'drops', x: 793, y: 373, born: game.time, life: 900 });
    game.toast = { text: '☁ Cloudy day — soil stays damp. Aphids on the Frostkale!', until: game.time + 60000 };
    return;
  }

  if (name === 'harvest') {
    game.day = 10;
    game.weather = 'sunny';
    game.coins = 214;
    game.tool = 'harvest';
    game.selectedSeed = 'pumpkin';
    game.seeds = { radish: 5, sunpetal: 2, carrot: 3, tomato: 2, frostkale: 2, pumpkin: 1, moonmelon: 1 };
    game.harvest = { radish: 6, carrot: 4, tomato: 3, sunpetal: 2 };
    stagePlot(g, 0, 'pumpkin', 1, 50);
    stagePlot(g, 1, 'tomato', 1, 45);
    stagePlot(g, 2, 'sunpetal', 1, 40);
    stagePlot(g, 3, 'carrot', 1, 55);
    stagePlot(g, 4, 'moonmelon', 0.85, 60);
    stagePlot(g, 5, 'radish', 1, 35);
    stagePlot(g, 6, 'frostkale', 0.7, 50);
    stagePlot(g, 7, 'pumpkin', 0.6, 65);
    stagePlot(g, 8, 'tomato', 0.45, 70);
    stagePlot(g, 9, 'carrot', 0.3, 60);
    stagePlot(g, 10, 'sunpetal', 0.2, 75);
    stagePlot(g, 11, 'radish', 0.75, 50);
    game.mouse = { x: 240, y: 210, inside: true };
    game.fx.push({ type: 'sparkle', x: 240, y: 200, born: game.time, life: 1200 });
    game.toast = { text: '🧺 Five crops are ripe! Click them with the basket to pick.', until: game.time + 60000 };
    return;
  }

  // Unknown shot name: plain title.
  game.screen = 'title';
}

export const SHOT_NAMES = ['title', 'planting', 'watering', 'harvest'];
export { CROPS };
