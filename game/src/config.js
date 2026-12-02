// Sunpetal Acres — every tuning number, colour and crop in one place.
// A 28-day gardening year: four seasons of seven days. Crops planted in
// their own season grow a day faster and sell for half as much again.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const PLOTS_PER_ROW = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOTS_PER_ROW * PLOT_ROWS;

export const START_COINS = 40;
export const YEAR_DAYS = 28;
export const DAYS_PER_SEASON = 7;
export const TARGET_COINS = 500;

export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: ['#bfe8ff', '#e8f7d8'], grass: '#7ec850', grassDark: '#63a83e', leaf: '#5da83a', bonus: 'Spring crops grow faster & sell +50%' },
  { id: 'summer', name: 'Summer', sky: ['#8fd4ff', '#fff3b0'], grass: '#69b84a', grassDark: '#529c38', leaf: '#3f8f2e', bonus: 'Summer crops grow faster & sell +50%' },
  { id: 'autumn', name: 'Autumn', sky: ['#ffd9a0', '#ffeecf'], grass: '#a8a04a', grassDark: '#8a8340', leaf: '#c47a2e', bonus: 'Autumn crops grow faster & sell +50%' },
  { id: 'winter', name: 'Winter', sky: ['#cfe4f5', '#eef6fb'], grass: '#9db98a', grassDark: '#7fa06e', leaf: '#4f7d8a', bonus: 'Winter crops grow faster & sell +50%' },
];

// id, name, colour of the plant, colour of the fruit/flower, days to grow,
// seed cost, base sale price, bonus season, blurb.
export const CROPS = [
  { id: 'radish', name: 'Radish', plant: '#3f9e4d', fruit: '#e14b5a', days: 1, cost: 3, sell: 6, season: 'spring', blurb: 'Fast cash. Ready tomorrow.' },
  { id: 'sunpetal', name: 'Sunpetal', plant: '#4d9e57', fruit: '#ffd23e', days: 2, cost: 4, sell: 10, season: 'spring', blurb: 'Our garden flower. Bees love it.' },
  { id: 'carrot', name: 'Carrot', plant: '#2f8f3e', fruit: '#ff8c2e', days: 2, cost: 5, sell: 12, season: 'summer', blurb: 'Sweet and steady.' },
  { id: 'tomato', name: 'Tomato', plant: '#357f35', fruit: '#e5322d', days: 3, cost: 8, sell: 19, season: 'summer', blurb: 'Thirsty, but worth it.' },
  { id: 'frostkale', name: 'Frostkale', plant: '#3e8f7a', fruit: '#4fd8c0', days: 3, cost: 9, sell: 21, season: 'winter', blurb: 'Laughs at the cold.' },
  { id: 'pumpkin', name: 'Pumpkin', plant: '#2e7d32', fruit: '#ff7a1a', days: 4, cost: 12, sell: 32, season: 'autumn', blurb: 'Big, slow, glorious.' },
  { id: 'moonmelon', name: 'Moonmelon', plant: '#5a4f9e', fruit: '#b388ff', days: 5, cost: 15, sell: 45, season: 'summer', blurb: 'Rare. Glows at dusk.' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: '☀', dry: 25, grow: 1.0, blurb: 'A bright day. Soil dries a little.' },
  cloudy: { name: 'Cloudy', icon: '☁', dry: 15, grow: 1.0, blurb: 'Soft light. Soil stays damp.' },
  rain: { name: 'Rainy', icon: '☂', dry: -100, grow: 1.0, blurb: 'Rain waters every bed for free!' },
  heatwave: { name: 'Heatwave', icon: '♨', dry: 45, grow: 1.15, blurb: 'Scorching! Soil dries fast, crops rush.' },
};

export const TOOLS = [
  { id: 'seeds', name: 'Seeds', key: '1', hint: 'Click a bed to plant the selected seed' },
  { id: 'can', name: 'Watering Can', key: '2', hint: 'Click a bed to water it' },
  { id: 'harvest', name: 'Harvest Basket', key: '3', hint: 'Click a ripe crop to pick it' },
  { id: 'shovel', name: 'Shovel', key: '4', hint: 'Click a bed to clear weeds or dig up a crop' },
];

export const PALETTE = {
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilWet: '#4a2f1a',
  soilRow: '#7d5a38',
  wood: '#8a5a33',
  woodDark: '#6e4525',
  cream: '#fff8e7',
  ink: '#2c2118',
  panel: '#fff3d6',
  panelEdge: '#d9b878',
  gold: '#ffb703',
  red: '#d64541',
  green: '#3f9e4d',
};
