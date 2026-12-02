// Sunroot Hollow — the garden's constants: its crops, seasons, tools and
// economy. One job: every number the rules use lives here, so tuning the
// game means editing this file and no other.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;

// Beds on screen: the garden plot grid, in canvas pixels.
export const GARDEN = { x: 60, y: 190, plot: 96, gap: 14 };

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, sky: ['#bfe8ff', '#dff5d8'], leaf: '#7ec850', bonus: 'Sunpetal +1 growth' },
  { id: 'summer', name: 'Summer', days: 7, sky: ['#8fd4ff', '#fff3b0'], leaf: '#4da34d', bonus: 'Moonmelon +1 growth' },
  { id: 'autumn', name: 'Autumn', days: 7, sky: ['#ffd9a0', '#ffe9c9'], leaf: '#d98a3d', bonus: 'Glowpumpkin +1 growth' },
  { id: 'winter', name: 'Winter', days: 7, sky: ['#cfe0f2', '#eef4fb'], leaf: '#7fa8c9', bonus: 'Frostberry +1 growth' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const GOAL_DAY = 28; // End of Winter: the harvest festival judges the garden after a full year.
export const GOAL_COINS = 600;

export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', seedPrice: 4, sellPrice: 9, growDays: 2,
    seasons: ['spring', 'summer'], color: '#ffd93b', stem: '#3e8e41',
    blurb: 'Fast yellow bloom. Bees love it.',
  },
  embercarrot: {
    id: 'embercarrot', name: 'Ember Carrot', seedPrice: 6, sellPrice: 15, growDays: 3,
    seasons: ['spring', 'autumn'], color: '#ff7b2f', stem: '#4c9a4c',
    blurb: 'Sweet orange root, steady earner.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', seedPrice: 12, sellPrice: 32, growDays: 4,
    seasons: ['summer'], color: '#7ee081', stem: '#2f7d32',
    blurb: 'Slow summer giant. Worth the wait.',
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', seedPrice: 8, sellPrice: 20, growDays: 3,
    seasons: ['autumn', 'winter'], color: '#6db7ff', stem: '#3a6ea5',
    blurb: 'Blue berries that love the cold.',
  },
  glowpumpkin: {
    id: 'glowpumpkin', name: 'Glowpumpkin', seedPrice: 15, sellPrice: 45, growDays: 5,
    seasons: ['autumn'], color: '#ff9f1c', stem: '#2e7d32',
    blurb: 'The festival prize. Plant early!',
  },
};
export const CROP_IDS = ['sunpetal', 'embercarrot', 'moonmelon', 'frostberry', 'glowpumpkin'];

export const TOOLS = {
  seed: { id: 'seed', name: 'Seed Pouch', key: '1', energy: 1 },
  water: { id: 'water', name: 'Watering Can', key: '2', energy: 1 },
  harvest: { id: 'harvest', name: 'Harvest Basket', key: '3', energy: 1 },
  weed: { id: 'weed', name: 'Weeding Fork', key: '4', energy: 1 },
};
export const TOOL_IDS = ['seed', 'water', 'harvest', 'weed'];

export const ENERGY_PER_DAY = 30;
export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 3, embercarrot: 2, moonmelon: 1, frostberry: 0, glowpumpkin: 0 };

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny', dry: 0.7 },
  cloudy: { id: 'cloudy', name: 'Cloudy', dry: 0.5 },
  rainy: { id: 'rainy', name: 'Rainy', dry: 0 },
  breezy: { id: 'breezy', name: 'Breezy', dry: 0.6 },
};
export const WEATHER_IDS = ['sunny', 'cloudy', 'rainy', 'breezy'];

export const BEE_BONUS_PER_FLOWER = 0.05; // +5% sell price per mature Sunpetal, max +25%.
export const MAX_BEE_BONUS = 0.25;
