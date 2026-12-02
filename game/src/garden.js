// The garden: twelve beds in three rows, and everything that happens
// to them — planting, watering, pests, weeds, and the night's growth.
// Soil moisture carries between days: a bed watered today is still
// damp tomorrow, and a dry bed stalls its crop.

import { PLOT_COUNT, WEATHERS } from './config.js';
import { cropOf, growOvernight, isRipe } from './crops.js';

export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 30, pest: false, weed: false };
}

export class Garden {
  constructor() {
    this.plots = Array.from({ length: PLOT_COUNT }, () => emptyPlot());
  }

  plotAt(index) {
    return this.plots[index] ?? null;
  }

  plant(index, cropId) {
    const plot = this.plotAt(index);
    if (!plot || plot.cropId !== null || plot.weed) return false;
    plot.cropId = cropId;
    plot.growth = 0;
    plot.pest = false;
    return true;
  }

  water(index) {
    const plot = this.plotAt(index);
    if (!plot) return false;
    plot.moisture = Math.min(100, plot.moisture + 55);
    return true;
  }

  harvest(index) {
    const plot = this.plotAt(index);
    if (!plot || !isRipe(plot)) return null;
    const crop = cropOf(plot.cropId);
    plot.cropId = null;
    plot.growth = 0;
    plot.pest = false;
    return crop;
  }

  clear(index) {
    const plot = this.plotAt(index);
    if (!plot) return false;
    if (plot.weed) { plot.weed = false; return 'weed'; }
    if (plot.cropId !== null) { plot.cropId = null; plot.growth = 0; plot.pest = false; return 'crop'; }
    return false;
  }

  shooPest(index) {
    const plot = this.plotAt(index);
    if (!plot || !plot.pest) return false;
    plot.pest = false;
    return true;
  }

  // A new day: weather dries or soaks the soil, crops grow overnight,
  // and a pest or a weed may move in. Returns the morning report lines.
  nextDay(seasonId, weatherId, rng) {
    const weather = WEATHERS[weatherId];
    const report = [];
    for (const plot of this.plots) {
      if (weatherId === 'rain') plot.moisture = 100;
      else plot.moisture = Math.max(0, plot.moisture - weather.dry);
      const note = growOvernight(plot, seasonId, weatherId);
      if (note?.ripe) report.push(`${note.crop} is ripe and ready to pick!`);
      else if (note && !note.grew) report.push(`${note.crop} stayed thirsty all night.`);
    }
    // Pests love a crowded garden; weeds love an empty bed.
    const planted = this.plots.filter((p) => p.cropId !== null && !p.pest);
    if (planted.length >= 3 && rng() < 0.45) {
      const victim = planted[Math.floor(rng() * planted.length)];
      victim.pest = true;
      report.push(`Aphids are nibbling the ${cropOf(victim.cropId).name}! Click them to shoo.`);
    }
    const empty = this.plots.filter((p) => p.cropId === null && !p.weed);
    if (empty.length >= 2 && rng() < 0.5) {
      empty[Math.floor(rng() * empty.length)].weed = true;
      report.push('Weeds sprouted in an empty bed. Clear them with the shovel.');
    }
    return report;
  }

  ripeCount() {
    return this.plots.filter((p) => isRipe(p)).length;
  }

  plantedCount() {
    return this.plots.filter((p) => p.cropId !== null).length;
  }
}
