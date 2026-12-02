// Sunroot Hollow — the game's entry point. One job: own the canvas, the
// frame loop and the wiring between input, world, audio and render —
// including the ?shot= scenes, which stage a real garden and then signal
// the screenshot driver that the frame is ready.
import { CROP_IDS, TOOLS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { GardenWorld, SCREEN_DAY, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { GameInput } from './input.js';
import { drawGame, HUD } from './render.js';
import { GardenAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new GardenWorld(20261201);
const input = new GameInput(canvas);
const audio = new GardenAudio();
window.__sunroot = { world, input };

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(shotName, world);
  world.screen = SCREEN_PLAY;
}

let time = 0;
let last = performance.now();

/** Is canvas point (x, y) inside rect `r`? */
function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function selectSeedSlot(x, y) {
  for (let i = 0; i < CROP_IDS.length; i += 1) {
    const r = { x: 20 + i * 118, y: 652, w: 110, h: 48 };
    if (inside(x, y, r)) {
      world.selectedCrop = CROP_IDS[i];
      world.tool = 'seed';
      return true;
    }
  }
  return false;
}

function selectToolButton(x, y) {
  const ids = ['seed', 'water', 'harvest', 'weed'];
  for (let i = 0; i < ids.length; i += 1) {
    const r = { x: 790 + i * 62, y: 652, w: 56, h: 48 };
    if (inside(x, y, r)) {
      world.tool = ids[i];
      return true;
    }
  }
  return false;
}

function playSoundFor(result) {
  if (result === 'planted') audio.plant();
  else if (result === 'watered') audio.water();
  else if (result === 'harvested') audio.harvest();
  else if (result === 'weeded') audio.weed();
  else if (result === 'tired' || result === 'no seeds' || result === 'not ready') audio.error();
}

input.onPlot = (col, row) => {
  audio.ensure();
  if (world.screen !== SCREEN_PLAY) return;
  playSoundFor(world.useTool(col, row));
};

input.onAction = (kind, detail) => {
  audio.ensure();
  if (kind === 'click') {
    const { x, y } = detail;
    if (world.screen === SCREEN_TITLE) {
      world.startGame();
      audio.startMusic();
      return;
    }
    if (world.screen === SCREEN_DAY) {
      world.beginDay();
      return;
    }
    if (world.screen === SCREEN_OVER) return;
    if (selectSeedSlot(x, y)) return;
    if (selectToolButton(x, y)) return;
    if (inside(x, y, HUD.sell)) {
      if (world.sellBasket() > 0) audio.coin();
      return;
    }
    if (inside(x, y, HUD.endDay)) {
      world.endDay();
      audio.dayEnd();
    }
    return;
  }
  const key = detail.key;
  if (key === 'm') {
    audio.toggleMute();
    return;
  }
  if (world.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) {
    world.startGame();
    audio.startMusic();
    return;
  }
  if (world.screen === SCREEN_DAY && key === 'enter') {
    world.beginDay();
    return;
  }
  if (world.screen === SCREEN_OVER && key === 'r') {
    world.startGame();
    return;
  }
  if (world.screen !== SCREEN_PLAY) return;
  if (key === '1' || key === '2' || key === '3' || key === '4') {
    world.tool = ['seed', 'water', 'harvest', 'weed'][Number(key) - 1];
    return;
  }
  if (key === 'q' || key === 'e') {
    const i = CROP_IDS.indexOf(world.selectedCrop);
    const next = (i + (key === 'e' ? 1 : CROP_IDS.length - 1)) % CROP_IDS.length;
    world.selectedCrop = CROP_IDS[next];
    world.tool = 'seed';
    return;
  }
  if (key === 'b') {
    if (world.buySeed(world.selectedCrop)) audio.coin();
    else audio.error();
    return;
  }
  if (key === 's') {
    if (world.sellBasket() > 0) audio.coin();
    return;
  }
  if (key === 'enter') {
    world.endDay();
    audio.dayEnd();
    return;
  }
  // Arrow keys / WASD move the gardener's cursor (keyboard play).
  const step = 24;
  if (key === 'arrowleft' || key === 'a') input.mouse.x = Math.max(60, input.mouse.x - step);
  else if (key === 'arrowright' || key === 'd') input.mouse.x = Math.min(1220, input.mouse.x + step);
  else if (key === 'arrowup' || key === 'w') input.mouse.y = Math.max(200, input.mouse.y - step);
  else if (key === 'arrowdown' || key === 's') input.mouse.y = Math.min(610, input.mouse.y + step);
  else if (key === ' ') {
    const plot = input.plotFromPoint(input.mouse.x, input.mouse.y);
    if (plot) playSoundFor(world.useTool(plot.col, plot.row));
  }
  input.mouse.inside = true;
};

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  time += dt;
  world.tick(dt);
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawGame(ctx, world, input, time);
  if (shotName && !window.__shotReady) {
    // Let the staged garden settle one frame, then tell the driver.
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
