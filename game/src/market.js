// The market: seed prices, the seed shop, and selling the harvest.
// Prices wobble a little each day; a crop sold in its bonus season
// earns half as much again. Coins are the score.

import { CROPS } from './config.js';
import { salePrice } from './crops.js';
import { marketWobble } from './weather.js';

export class Market {
  // Today's sale price for each crop, in coins.
  pricesFor(day, seasonId) {
    const wobble = marketWobble(day);
    return Object.fromEntries(
      CROPS.map((c) => [c.id, salePrice(c, seasonId, wobble)]),
    );
  }

  // Sell everything in the harvest basket. Returns { coins, lines }.
  sellAll(harvest, day, seasonId) {
    const prices = this.pricesFor(day, seasonId);
    let coins = 0;
    const lines = [];
    for (const crop of CROPS) {
      const count = harvest[crop.id] ?? 0;
      if (count <= 0) continue;
      const earned = count * prices[crop.id];
      coins += earned;
      lines.push(`${count}× ${crop.name} → ${earned} coins`);
    }
    return { coins, lines };
  }

  // What the basket is worth right now, before selling.
  basketValue(harvest, day, seasonId) {
    const prices = this.pricesFor(day, seasonId);
    return CROPS.reduce((sum, c) => sum + (harvest[c.id] ?? 0) * prices[c.id], 0);
  }
}

// The seed shop: buying a seed packet costs its seed price.
export function buySeed(seeds, coins, cropId) {
  const crop = CROPS.find((c) => c.id === cropId);
  if (!crop || coins < crop.cost) return null;
  seeds[cropId] = (seeds[cropId] ?? 0) + 1;
  return coins - crop.cost;
}
