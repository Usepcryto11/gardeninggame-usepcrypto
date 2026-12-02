// Crops: what a crop is, how fast it grows, and what it is worth.
// Growth is a 0..1 progress number. A crop is ripe at 1. Each night a
// watered bed grows by 1 / effectiveDays; a crop in its bonus season
// grows a day faster, and sells for 1.5x.

import { CROP_BY_ID, WEATHERS } from './config.js';

export function cropOf(id) {
  return CROP_BY_ID[id] ?? null;
}

// Days a crop needs when planted today, in this season.
export function effectiveDays(crop, seasonId) {
  if (!crop) return 0;
  return Math.max(1, crop.days - (crop.season === seasonId ? 1 : 0));
}

// Growth stage 0..4 from progress: 0 seeds, 1 sprout, 2 seedling,
// 3 growing, 4 ripe and ready to pick.
export function growthStage(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.66) return 3;
  if (progress >= 0.36) return 2;
  if (progress > 0) return 1;
  return 0;
}

export function isRipe(plot) {
  return plot.cropId !== null && plot.growth >= 1;
}

// One night of growth. Returns a short note for the morning report.
export function growOvernight(plot, seasonId, weatherId) {
  if (plot.cropId === null || plot.pest) return null;
  const crop = cropOf(plot.cropId);
  const weather = WEATHERS[weatherId];
  if (plot.moisture <= 0) return { crop: crop.name, grew: false, why: 'thirsty' };
  const rate = (1 / effectiveDays(crop, seasonId)) * (weather?.grow ?? 1);
  const before = plot.growth;
  plot.growth = Math.min(1, plot.growth + rate);
  if (plot.growth >= 1 && before < 1) return { crop: crop.name, grew: true, ripe: true };
  return { crop: crop.name, grew: true, ripe: false };
}

// What one harvested crop sells for today: base price, a small daily
// market wobble, and +50% when the crop is in its bonus season.
export function salePrice(crop, seasonId, wobble) {
  const base = crop.sell * (0.8 + 0.4 * wobble);
  const bonus = crop.season === seasonId ? 1.5 : 1;
  return Math.max(1, Math.round(base * bonus));
}

// A plain-English stage name for the tooltip and the morning report.
export function stageName(progress) {
  return ['Seeds', 'Sprout', 'Seedling', 'Growing', 'Ripe!'][growthStage(progress)];
}
