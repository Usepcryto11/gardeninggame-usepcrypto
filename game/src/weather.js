// Seasons and weather: a 28-day year, seven days a season, with a
// three-day forecast on the calendar strip. Weather is drawn from a
// seeded roll per day, so a day's forecast never changes mid-day.

import { DAYS_PER_SEASON, SEASONS, WEATHERS, YEAR_DAYS } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seasonOf(day) {
  return SEASONS[Math.floor(day / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return (day % DAYS_PER_SEASON) + 1;
}

export function isLastDay(day) {
  return day >= YEAR_DAYS - 1;
}

// The weather for a given day: mostly sun, sometimes cloud or rain,
// rarely a heatwave. Winter never gets a heatwave; rain is rarer in
// summer, commoner in spring.
export function weatherFor(day) {
  const rng = mulberry32(0x9e3779b9 + day * 7919);
  const season = seasonOf(day).id;
  const roll = rng();
  if (season === 'winter') {
    if (roll < 0.45) return 'sunny';
    if (roll < 0.75) return 'cloudy';
    return 'rain';
  }
  if (season === 'summer') {
    if (roll < 0.55) return 'sunny';
    if (roll < 0.7) return 'cloudy';
    if (roll < 0.9) return 'heatwave';
    return 'rain';
  }
  if (roll < 0.5) return 'sunny';
  if (roll < 0.72) return 'cloudy';
  if (roll < 0.92) return 'rain';
  return 'heatwave';
}

export function weatherName(id) {
  return WEATHERS[id]?.name ?? id;
}

export function weatherIcon(id) {
  return WEATHERS[id]?.icon ?? '?';
}

// Forecast for the next three days after `day`, for the calendar strip.
export function forecastFrom(day) {
  const out = [];
  for (let i = 1; i <= 3; i++) {
    const d = day + i;
    if (d >= YEAR_DAYS) break;
    out.push({ day: d, weather: weatherFor(d) });
  }
  return out;
}

// The market wobble for a day: 0..1, seeded, so prices are stable
// within a day and drift day to day.
export function marketWobble(day) {
  return mulberry32(0x51ed + day * 104729)();
}
