// Sunroot Hollow — the screenshot scenes behind ?shot=cover|plant|harvest|winter.
// One job: put a real garden into a photogenic state by playing the real
// rules forward from a fresh world (planting, watering, ending days with a
// daily tend), so each screenshot is what the game genuinely looks like
// after real play. The stager tops up coins and seeds first — the same
// garden any player who earned those coins could have grown — and never
// draws anything the game itself cannot show.
import { CROP_IDS } from './config.js';
import { SCREEN_PLAY } from './world.js';

/** Give the stager a purse and a seed stock to garden with. */
function fund(world) {
  world.coins = 400;
  for (const id of CROP_IDS) world.seeds[id] = 12;
}

/** Plant `cropId` on each [col, row] in `cells`, buying seed as needed. */
function plantCells(world, cropId, cells) {
  world.selectedCrop = cropId;
  world.tool = 'seed';
  for (const [col, row] of cells) {
    if (world.seeds[cropId] <= 0) world.buySeed(cropId);
    world.plant(col, row);
  }
}

/** Weed, then water every planted plot: the daily tend before nightfall. */
function tendAll(world) {
  world.tool = 'weed';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const plot = world.plotAt(col, row);
      if (plot && (plot.weed || plot.pest) && world.energy > 8) world.weed(col, row);
    }
  }
  world.tool = 'water';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const plot = world.plotAt(col, row);
      if (plot && plot.crop && plot.moist < 0.99 && world.energy > 0) world.water(col, row);
    }
  }
}

/** Tend the garden, then end the day and accept the morning. */
function advanceDay(world) {
  tendAll(world);
  world.endDay();
  if (world.screen !== SCREEN_PLAY) world.beginDay();
}

/** Row helper: cells of one garden row. */
function rowCells(row, fromCol, toCol) {
  const cells = [];
  for (let col = fromCol; col <= toCol; col += 1) cells.push([col, row]);
  return cells;
}

/**
 * Stage the named scene on `world` and leave it on the play screen.
 * Any other name stages the cover.
 */
export function stageShot(name, world) {
  world.startGame();
  fund(world);
  if (name === 'plant') {
    // Spring Day 2: the first sprouts. Half a row of Sunpetal, a few
    // Ember Carrots, some watered, the pouch still in hand.
    plantCells(world, 'sunpetal', rowCells(0, 0, 5));
    plantCells(world, 'embercarrot', rowCells(1, 0, 3));
    world.tool = 'water';
    for (const [col, row] of [...rowCells(0, 0, 2), ...rowCells(1, 0, 1)]) world.water(col, row);
    world.endDay();
    world.beginDay();
    world.tool = 'seed';
    world.selectedCrop = 'embercarrot';
    return;
  }
  if (name === 'harvest') {
    // Autumn Day 16: festival crops everywhere. Plant in waves across the
    // first two weeks so the beds hold every stage at once, then harvest
    // a few into a full basket and leave the rest glowing READY.
    plantCells(world, 'sunpetal', rowCells(0, 0, 5));
    plantCells(world, 'embercarrot', rowCells(1, 0, 5));
    advanceDay(world); // Day 2
    plantCells(world, 'moonmelon', rowCells(2, 0, 3));
    advanceDay(world); // Day 3
    plantCells(world, 'frostberry', [...rowCells(2, 4, 5), ...rowCells(3, 0, 1)]);
    advanceDay(world); // Day 4
    plantCells(world, 'glowpumpkin', rowCells(3, 2, 4));
    for (let d = 0; d < 4; d += 1) advanceDay(world); // Day 8: summer
    plantCells(world, 'moonmelon', [[5, 3]]);
    for (let d = 0; d < 8; d += 1) advanceDay(world); // Day 16: autumn
    // Harvest a real handful into the basket; the rest stays READY.
    world.tool = 'harvest';
    for (const [col, row] of [[0, 0], [1, 0], [0, 1], [2, 1], [4, 2], [0, 3]]) {
      world.harvest(col, row);
    }
    world.tool = 'harvest';
    world.selectedCrop = 'glowpumpkin';
    return;
  }
  if (name === 'winter') {
    // Winter Day 23: Frostberries rule the cold beds, a few late
    // Glowpumpkins still glow, the basket is full from the festival.
    plantCells(world, 'frostberry', [...rowCells(0, 0, 5), ...rowCells(1, 0, 5)]);
    plantCells(world, 'embercarrot', rowCells(2, 0, 5));
    for (let d = 0; d < 6; d += 1) advanceDay(world); // Day 7
    plantCells(world, 'glowpumpkin', rowCells(3, 0, 4));
    plantCells(world, 'frostberry', rowCells(3, 5, 5));
    for (let d = 0; d < 8; d += 1) advanceDay(world); // Day 15
    plantCells(world, 'frostberry', [[5, 2]]);
    for (let d = 0; d < 8; d += 1) advanceDay(world); // Day 23: winter
    world.tool = 'harvest';
    for (const [col, row] of [[0, 0], [1, 0], [2, 0], [0, 1]]) world.harvest(col, row);
    world.tool = 'water';
    world.selectedCrop = 'frostberry';
    return;
  }
  // Cover: Summer Day 8. Five crops planted in waves through spring, so
  // the beds show seed, sprout, growing and mature side by side, the
  // gardener mid-water with the can in hand, and a basket with harvest.
  plantCells(world, 'sunpetal', rowCells(0, 0, 5));
  plantCells(world, 'embercarrot', rowCells(1, 0, 5));
  advanceDay(world); // Day 2
  plantCells(world, 'moonmelon', rowCells(2, 0, 3));
  advanceDay(world); // Day 3
  plantCells(world, 'frostberry', [...rowCells(2, 4, 5), ...rowCells(3, 0, 1)]);
  advanceDay(world); // Day 4
  plantCells(world, 'glowpumpkin', rowCells(3, 2, 4));
  for (let d = 0; d < 3; d += 1) advanceDay(world); // Day 7
  world.tool = 'harvest';
  world.harvest(0, 0);
  world.harvest(1, 0);
  world.harvest(0, 1);
  advanceDay(world); // Day 8: summer
  world.tool = 'water';
  world.selectedCrop = 'moonmelon';
  const plot = world.plotAt(2, 0);
  if (plot && plot.crop) world.water(2, 0);
}
