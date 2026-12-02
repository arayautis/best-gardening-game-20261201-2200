// Sunroot Hollow — the garden's rules and state. One job: everything that
// can happen in the garden (plant, water, harvest, weed, weather, days,
// seasons, coins) lives here, with no drawing and no input, so the
// screenshot stager can play the real rules forward and get a real garden.
import {
  CROPS, CROP_IDS, DAYS_PER_SEASON, ENERGY_PER_DAY, GOAL_COINS, GOAL_DAY,
  GRID_COLS, GRID_ROWS, PLOT_COUNT, SEASONS, START_COINS, START_SEEDS,
  WEATHER_IDS, BEE_BONUS_PER_FLOWER, MAX_BEE_BONUS,
} from './config.js';
import { makeRng, pick, intBetween } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DAY = 'day';
export const SCREEN_OVER = 'over';

/** A fresh empty plot of soil. */
export function blankPlot() {
  return { crop: null, progress: 0, stage: 0, moist: 0.4, weed: false, pest: false, justWatered: 0 };
}

/** The season (0..3) and day-in-season (1..7) for absolute day `day` (1-based). */
export function seasonOf(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return { index, season: SEASONS[index], dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

/** Growth stage (0 seed, 1 sprout, 2 growing, 3 mature) from progress 0..1. */
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

export class GardenWorld {
  constructor(seed = 20261201) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.screen = SCREEN_TITLE;
    this.day = 1;
    this.coins = START_COINS;
    this.energy = ENERGY_PER_DAY;
    this.seeds = { ...START_SEEDS };
    this.basket = {}; // crop id -> harvested count waiting to sell
    for (const id of CROP_IDS) this.basket[id] = 0;
    this.plots = [];
    for (let i = 0; i < PLOT_COUNT; i += 1) this.plots.push(blankPlot());
    this.tool = 'water';
    this.selectedCrop = 'sunpetal';
    this.weather = 'sunny';
    this.harvestedTotal = 0;
    this.plantedTotal = 0;
    this.coinsEarned = 0;
    this.best = 0;
    this.message = '';
    this.messageTimer = 0;
    this.dayReport = null; // { grown, harvested, weeds, weather, sold }
    this.won = false;
    this.bees = []; // cosmetic pollinators, spawned on sunny days
    this.rainDrops = [];
    this.rollWeather();
    this.spawnBees();
  }

  reset(seed = 20261201) {
    const fresh = new GardenWorld(seed);
    Object.assign(this, fresh);
  }

  /** Start a fresh game from the title screen. */
  startGame() {
    this.reset(this.seed);
    this.screen = SCREEN_PLAY;
    this.message = 'Spring Day 1 — plant something!';
    this.messageTimer = 4;
  }

  season() {
    return seasonOf(this.day);
  }

  seasonName() {
    return this.season().season.name;
  }

  /** Is `cropId` in season on the current day? */
  inSeason(cropId) {
    return CROPS[cropId].seasons.includes(this.season().season.id);
  }

  /** Mature Sunpetals on the field: each one draws bees and lifts prices. */
  beeBonus() {
    let flowers = 0;
    for (const p of this.plots) {
      if (p.crop === 'sunpetal' && p.progress >= 1) flowers += 1;
    }
    return Math.min(MAX_BEE_BONUS, flowers * BEE_BONUS_PER_FLOWER);
  }

  plotAt(col, row) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.plots[row * GRID_COLS + col];
  }

  plotIndex(col, row) {
    return row * GRID_COLS + col;
  }

  rollWeather() {
    this.weather = pick(this.rng, WEATHER_IDS);
    if (this.weather === 'rainy') {
      for (const p of this.plots) p.moist = 1;
    }
    this.rainDrops = [];
    for (let i = 0; i < 40; i += 1) {
      this.rainDrops.push({ x: this.rng() * 1280, y: this.rng() * 720, s: 4 + this.rng() * 5 });
    }
  }

  spawnBees() {
    this.bees = [];
    const n = this.weather === 'sunny' ? 5 : this.weather === 'breezy' ? 3 : 1;
    for (let i = 0; i < n; i += 1) {
      this.bees.push({
        x: 200 + this.rng() * 900, y: 220 + this.rng() * 300,
        phase: this.rng() * Math.PI * 2, speed: 0.5 + this.rng() * 0.7,
      });
    }
  }

  canAfford(cost) {
    return this.coins >= cost;
  }

  /** Buy one seed of the selected crop. Returns true on success. */
  buySeed(cropId) {
    const crop = CROPS[cropId];
    if (!crop || this.coins < crop.seedPrice) return false;
    this.coins -= crop.seedPrice;
    this.seeds[cropId] += 1;
    this.message = `Bought 1 ${crop.name} seed (-${crop.seedPrice}c)`;
    this.messageTimer = 2.5;
    return true;
  }

  /** Spend energy; false when the gardener is exhausted. */
  spendEnergy(cost) {
    if (this.energy < cost) {
      this.message = 'Out of energy — end the day to rest!';
      this.messageTimer = 2.5;
      return false;
    }
    this.energy -= cost;
    return true;
  }

  /** Plant the selected crop on a plot. Returns a short result string. */
  plant(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot) return 'no plot';
    if (plot.crop) return 'already planted';
    if (this.seeds[this.selectedCrop] <= 0) return 'no seeds';
    if (!this.spendEnergy(1)) return 'tired';
    plot.crop = this.selectedCrop;
    plot.progress = 0;
    plot.stage = 0;
    plot.moist = Math.max(plot.moist, 0.5);
    this.seeds[this.selectedCrop] -= 1;
    this.plantedTotal += 1;
    this.message = `${CROPS[this.selectedCrop].name} planted${this.inSeason(this.selectedCrop) ? ' — in season!' : ' (out of season: grows slowly)'}`;
    this.messageTimer = 2.5;
    return 'planted';
  }

  /** Water a plot: soil stays wet into the next day. */
  water(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot) return 'no plot';
    if (plot.moist >= 0.99) return 'already wet';
    if (!this.spendEnergy(1)) return 'tired';
    plot.moist = 1;
    plot.justWatered = 1;
    this.message = 'Watered — the soil drinks it in';
    this.messageTimer = 1.5;
    return 'watered';
  }

  /** Harvest a mature crop into the basket. */
  harvest(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot) return 'no plot';
    if (!plot.crop || plot.progress < 1) return 'not ready';
    if (!this.spendEnergy(1)) return 'tired';
    this.basket[plot.crop] += 1;
    this.harvestedTotal += 1;
    const name = CROPS[plot.crop].name;
    plot.crop = null;
    plot.progress = 0;
    plot.stage = 0;
    plot.moist = 0.4;
    this.message = `Harvested ${name} into the basket — press S to sell`;
    this.messageTimer = 2.5;
    return 'harvested';
  }

  /** Pull a weed (or clear aphids) off a plot. */
  weed(col, row) {
    const plot = this.plotAt(col, row);
    if (!plot) return 'no plot';
    if (!plot.weed && !plot.pest) return 'nothing to weed';
    if (!this.spendEnergy(1)) return 'tired';
    const hadPest = plot.pest;
    plot.weed = false;
    plot.pest = false;
    this.message = hadPest ? 'Aphids cleared — the plant can breathe' : 'Weed pulled!';
    this.messageTimer = 2;
    return 'weeded';
  }

  /** Apply the current tool to a plot. */
  useTool(col, row) {
    if (this.screen !== SCREEN_PLAY) return 'not playing';
    if (this.tool === 'seed') return this.plant(col, row);
    if (this.tool === 'water') return this.water(col, row);
    if (this.tool === 'harvest') return this.harvest(col, row);
    return this.weed(col, row);
  }

  /** Sell everything in the basket, with the bee bonus applied. */
  sellBasket() {
    let total = 0;
    let count = 0;
    const bonus = this.beeBonus();
    for (const id of CROP_IDS) {
      const n = this.basket[id];
      if (n > 0) {
        total += Math.round(n * CROPS[id].sellPrice * (1 + bonus));
        count += n;
        this.basket[id] = 0;
      }
    }
    if (count === 0) {
      this.message = 'Basket is empty — harvest something first';
      this.messageTimer = 2;
      return 0;
    }
    this.coins += total;
    this.coinsEarned += total;
    this.message = `Sold ${count} harvest for ${total}c${bonus > 0 ? ` (bee bonus +${Math.round(bonus * 100)}%!)` : ''}`;
    this.messageTimer = 3;
    return total;
  }

  basketCount() {
    return CROP_IDS.reduce((sum, id) => sum + this.basket[id], 0);
  }

  /** Grow every watered crop one step, dry the soil, sprout weeds, end the day. */
  endDay() {
    if (this.screen !== SCREEN_PLAY) return null;
    let grown = 0;
    let weeds = 0;
    const dryRate = this.weather === 'sunny' ? 0.7 : this.weather === 'rainy' ? 0 : 0.5;
    for (const plot of this.plots) {
      if (plot.crop && plot.moist > 0.3 && !plot.weed) {
        const rate = this.inSeason(plot.crop) ? 1 / CROPS[plot.crop].growDays : 0.5 / CROPS[plot.crop].growDays;
        const before = plot.stage;
        plot.progress = Math.min(1, plot.progress + rate);
        plot.stage = stageOf(plot.progress);
        if (plot.stage > before) grown += 1;
      }
      plot.moist = Math.max(0, plot.moist - dryRate);
      plot.justWatered = 0;
      // A weed may sprout overnight on an empty or planted plot.
      if (!plot.weed && this.rng() < 0.12) {
        plot.weed = true;
        weeds += 1;
      }
      // Aphids may settle on a growing crop.
      if (plot.crop && plot.progress > 0 && plot.progress < 1 && !plot.pest && this.rng() < 0.08) {
        plot.pest = true;
      }
    }
    this.day += 1;
    this.energy = ENERGY_PER_DAY;
    this.rollWeather();
    this.spawnBees();
    this.dayReport = {
      grown, weeds, weather: this.weather, day: this.day,
      season: this.season().season.name, basket: this.basketCount(),
    };
    if (this.day > GOAL_DAY) {
      this.won = this.coins + this.basketValue() >= GOAL_COINS;
      this.best = Math.max(this.best, this.coins);
      this.screen = SCREEN_OVER;
      return this.dayReport;
    }
    this.screen = SCREEN_DAY;
    return this.dayReport;
  }

  /** What the basket would sell for right now (bee bonus included). */
  basketValue() {
    const bonus = this.beeBonus();
    return CROP_IDS.reduce((sum, id) => sum + Math.round(this.basket[id] * CROPS[id].sellPrice * (1 + bonus)), 0);
  }

  /** From the day-summary screen, start the new day. */
  beginDay() {
    if (this.screen === SCREEN_DAY) this.screen = SCREEN_PLAY;
  }

  /** Advance a small amount of real time (droplets fade, bees drift). */
  tick(dt) {
    if (this.messageTimer > 0) this.messageTimer -= dt;
    for (const plot of this.plots) {
      if (plot.justWatered > 0) plot.justWatered = Math.max(0, plot.justWatered - dt * 2);
    }
    for (const bee of this.bees) {
      bee.phase += dt * bee.speed;
      bee.x += Math.cos(bee.phase) * 22 * dt;
      bee.y += Math.sin(bee.phase * 1.3) * 14 * dt;
    }
    if (this.weather === 'rainy') {
      for (const drop of this.rainDrops) {
        drop.y += drop.s * 60 * dt;
        if (drop.y > 720) {
          drop.y = -10;
          drop.x = this.rng() * 1280;
        }
      }
    }
  }
}
