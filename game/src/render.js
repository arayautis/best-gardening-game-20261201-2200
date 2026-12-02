// Sunroot Hollow — everything the player sees. One job: draw the garden,
// the gardener with the tool in hand, the seed and harvest inventory and
// the season calendar, on one 1280x720 canvas, with code-drawn art only.
import {
  CROPS, CROP_IDS, GARDEN, GOAL_COINS, GOAL_DAY, GRID_COLS, GRID_ROWS,
  SEASONS, TOOLS, TOOL_IDS, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { SCREEN_DAY, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

// Clickable HUD rectangles, shared with main.js hit-testing.
export const HUD = {
  endDay: { x: 1150, y: 632, w: 110, h: 68 },
  sell: { x: 1030, y: 632, w: 110, h: 68 },
  tools: { x: 640, y: 632, w: 380, h: 68 },
  seeds: { x: 20, y: 632, w: 600, h: 68 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.92)', stroke = '#5b7a4a') {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

/** Draw one crop plant at (cx, baseY) with `scale`, at growth stage 0..3. */
export function drawPlant(ctx, cropId, stage, cx, baseY, scale, time) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.lineWidth = 3;
  ctx.strokeStyle = crop.stem;
  if (stage === 0) {
    // A seed mound with two first leaves.
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.ellipse(-5, -4, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5, -4, 5, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    // Sprout: a stem with young leaves.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(2, -12, 0, -20);
    ctx.stroke();
    ctx.fillStyle = '#7ec850';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 7, -12, 8, 4, side * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, -22, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    // Growing: full leaves, first hint of the crop's colour.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -18, 0, -30);
    ctx.stroke();
    ctx.fillStyle = '#5da244';
    for (let i = 0; i < 4; i += 1) {
      const a = -Math.PI / 2 + (i - 1.5) * 0.55;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 12, -16 + Math.sin(a) * 10, 10, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(0, -32, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mature: each crop unmistakable at a glance.
    if (cropId === 'sunpetal') {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(3, -20, 0, -34);
      ctx.stroke();
      ctx.fillStyle = '#5da244';
      ctx.beginPath();
      ctx.ellipse(-9, -14, 10, 5, -0.6, 0, Math.PI * 2);
      ctx.ellipse(9, -18, 10, 5, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13, -36 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#b26a00';
      ctx.beginPath();
      ctx.arc(0, -36, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'embercarrot') {
      ctx.fillStyle = '#5da244';
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i - 2) * 0.35;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 8, -14 + Math.sin(a) * 12, 9, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.lineTo(8, -6);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d35400';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.moveTo(-2, 5);
      ctx.lineTo(2, 5);
      ctx.stroke();
    } else if (cropId === 'moonmelon') {
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-14, -10, -18, -26);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14, -8, 20, -22);
      ctx.stroke();
      ctx.fillStyle = '#5da244';
      ctx.beginPath();
      ctx.ellipse(-16, -12, 9, 5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(16, -10, 9, 5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(2, -14, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4c9a4c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, -14, 10, 0.3, Math.PI - 0.3);
      ctx.stroke();
    } else if (cropId === 'frostberry') {
      ctx.fillStyle = '#3a6ea5';
      ctx.beginPath();
      ctx.arc(-10, -18, 12, 0, Math.PI * 2);
      ctx.arc(10, -20, 12, 0, Math.PI * 2);
      ctx.arc(0, -28, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      const bob = Math.sin(time * 2) * 1;
      for (const [bx, by] of [[-10, -18], [10, -22], [0, -30], [-4, -12], [8, -12]]) {
        ctx.beginPath();
        ctx.arc(bx, by + bob, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-11, -20, 1.5, 0, Math.PI * 2);
      ctx.arc(9, -24, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // glowpumpkin: a big ribbed pumpkin, glowing faintly.
      ctx.fillStyle = 'rgba(255, 190, 60, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -12, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(0, -10, 20, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d35400';
      ctx.lineWidth = 2;
      for (const off of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.ellipse(off, -10, 6, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(4, -32, 8, -30);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The gardener, standing at (x, y), holding the selected tool. */
function drawGardener(ctx, world, x, y, time) {
  const bob = Math.sin(time * 3) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(1.2, 1.2);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f5e6c8';
  roundRect(ctx, -13, -8, 26, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#4c9a4c';
  roundRect(ctx, -11, 2, 22, 20, 6);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(0, -24, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -25, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2e1e';
  ctx.beginPath();
  ctx.arc(-4, -18, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -18, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2e1e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -14, 4, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Arm + the tool in hand (drawn big: the watering can must read at a glance).
  const tool = world.tool;
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(24, 4);
  ctx.stroke();
  if (tool === 'water') {
    // Blue watering can with spout, handle and falling drops.
    ctx.fillStyle = '#3d8bfd';
    roundRect(ctx, 18, -8, 26, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#2b6fd6';
    ctx.beginPath();
    ctx.moveTo(44, -2);
    ctx.lineTo(58, 8);
    ctx.lineTo(56, 13);
    ctx.lineTo(44, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2b6fd6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(18, 1, 7, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#7ec8ff';
    for (let i = 0; i < 3; i += 1) {
      const dy = ((time * 60 + i * 9) % 26);
      ctx.beginPath();
      ctx.arc(58 + i * 3, 14 + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'seed') {
    ctx.fillStyle = '#c98f4e';
    roundRect(ctx, 20, -6, 22, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(22, -6, 18, 4);
    ctx.fillStyle = '#ffd93b';
    for (const [sx, sy] of [[26, 2], [32, 6], [36, 1]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#a4713b';
    ctx.beginPath();
    ctx.moveTo(20, -2);
    ctx.lineTo(42, -2);
    ctx.lineTo(38, 16);
    ctx.lineTo(24, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.arc(28, -4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ee081';
    ctx.beginPath();
    ctx.arc(36, -3, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Weeding fork.
    ctx.strokeStyle = '#8a8f98';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 10);
    ctx.lineTo(38, -14);
    ctx.moveTo(30, 10);
    ctx.lineTo(44, -12);
    ctx.moveTo(36, 10);
    ctx.lineTo(50, -10);
    ctx.stroke();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, 12);
    ctx.lineTo(34, 12);
    ctx.stroke();
  }
  ctx.restore();
}

/** The 4-season calendar: 4 rows x 7 days, today ringed, seasons labelled. */
function drawCalendar(ctx, world) {
  const x0 = 1000;
  const y0 = 76;
  const cell = 17;
  const labelW = 62;
  panel(ctx, x0 - 8, y0 - 8, 288, 118, 'rgba(255,255,255,0.92)');
  text(ctx, 'SEASON CALENDAR', x0, y0 + 4, 11, '#5b7a4a', 'left');
  const today = world.day;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const y = y0 + 12 + s * 20;
    const season = SEASONS[s];
    text(ctx, season.name, x0, y + 12, 11, '#3a2e1e', 'left');
    for (let d = 1; d <= 7; d += 1) {
      const dayNum = s * 7 + d;
      const cx = x0 + labelW + (d - 1) * (cell + 3);
      ctx.fillStyle = dayNum < today ? '#c9d6c0' : dayNum === today ? '#ffd93b' : '#eef3e6';
      roundRect(ctx, cx, y, cell, cell, 4);
      ctx.fill();
      ctx.lineWidth = dayNum === today ? 2.5 : 1;
      ctx.strokeStyle = dayNum === today ? '#b26a00' : '#9db38a';
      ctx.stroke();
      text(ctx, String(d), cx + cell / 2, y + 12.5, 10, '#3a2e1e', 'center');
      if (dayNum === GOAL_DAY) {
        text(ctx, '★', cx + cell / 2, y - 1, 9, '#d35400', 'center');
      }
    }
  }
  const season = world.season().season;
  text(ctx, `${season.name} bonus: ${season.bonus}`, x0, y0 + 104, 11, '#7a5a00', 'left');
}

function drawTopBar(ctx, world) {
  panel(ctx, 12, 10, 1256, 56, 'rgba(255,255,255,0.94)');
  text(ctx, '☀ SUNROOT HOLLOW', 28, 46, 26, '#2e7d32');
  const s = world.season();
  text(ctx, `Day ${world.day} · ${s.season.name} · ${world.weather[0].toUpperCase() + world.weather.slice(1)}`, 330, 45, 18, '#3a2e1e');
  text(ctx, `🪙 ${world.coins}c`, 640, 46, 20, '#b26a00');
  text(ctx, `⚡ ${world.energy}/${30}`, 760, 46, 20, '#2b6fd6');
  const goal = Math.min(GOAL_COINS, world.coins + world.basketValue());
  text(ctx, `Festival goal ${goal}/${GOAL_COINS}c by Day ${GOAL_DAY}`, 850, 30, 13, '#7a5a00', 'left');
  // Goal progress bar.
  ctx.fillStyle = '#e0e8d8';
  roundRect(ctx, 850, 38, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#4c9a4c';
  roundRect(ctx, 850, 38, Math.max(4, (150 * goal) / GOAL_COINS), 10, 5);
  ctx.fill();
  const bonus = Math.round(world.beeBonus() * 100);
  if (bonus > 0) text(ctx, `🐝 Bee bonus +${bonus}%`, 850, 62, 12, '#b26a00', 'left');
  // Left column under the bar: hint + message.
  text(ctx, '1-4 tools · Click a plot · B buy seed · S sell · Enter end day · M mute', 28, 92, 13, '#5b7a4a', 'left');
  if (world.message && world.messageTimer > 0) {
    text(ctx, world.message, 28, 116, 14, '#2e7d32', 'left');
  }
}

function drawBeds(ctx, world, time, hover) {
  const step = GARDEN.plot + GARDEN.gap;
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const x = GARDEN.x + col * step;
      const y = GARDEN.y + row * step;
      const plot = world.plotAt(col, row);
      const hovered = hover && hover.col === col && hover.row === row;
      // Soil: dark and damp when wet, pale and cracked when dry.
      const moist = plot.moist;
      ctx.fillStyle = moist > 0.6 ? '#5d3f27' : moist > 0.3 ? '#7a5233' : '#9c7248';
      roundRect(ctx, x, y, GARDEN.plot, GARDEN.plot, 12);
      ctx.fill();
      ctx.lineWidth = hovered ? 4 : 2;
      ctx.strokeStyle = hovered ? '#ffd93b' : '#4a3220';
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 2; f += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 10, y + (f * GARDEN.plot) / 3);
        ctx.lineTo(x + GARDEN.plot - 10, y + (f * GARDEN.plot) / 3);
        ctx.stroke();
      }
      if (plot.crop) {
        drawPlant(ctx, plot.crop, plot.stage, x + GARDEN.plot / 2, y + GARDEN.plot - 14, 1.05, time);
        if (plot.progress >= 1) {
          // Ready to harvest: golden glow + sparkle.
          ctx.fillStyle = 'rgba(255, 217, 59, 0.25)';
          ctx.beginPath();
          ctx.arc(x + GARDEN.plot / 2, y + GARDEN.plot / 2 - 6, 34, 0, Math.PI * 2);
          ctx.fill();
          const tw = Math.sin(time * 4 + col) > 0;
          if (tw) {
            ctx.fillStyle = '#fff3b0';
            ctx.beginPath();
            ctx.arc(x + 18, y + 18, 3, 0, Math.PI * 2);
            ctx.arc(x + GARDEN.plot - 18, y + 26, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
          text(ctx, 'READY!', x + GARDEN.plot / 2, y + 16, 11, '#fff3b0', 'center');
        } else {
          // Growth pips under the plant.
          for (let p = 0; p < 4; p += 1) {
            ctx.fillStyle = p <= plot.stage ? '#7ec850' : 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.arc(x + 30 + p * 12, y + GARDEN.plot - 8, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (plot.weed) {
        ctx.strokeStyle = '#2f7d32';
        ctx.lineWidth = 3;
        for (const [wx, wy, a] of [[14, 16, -0.5], [22, 14, 0], [30, 17, 0.5]]) {
          ctx.beginPath();
          ctx.moveTo(x + wx, y + wy + 10);
          ctx.quadraticCurveTo(x + wx + a * 8, y + wy - 4, x + wx + a * 14, y + wy - 12);
          ctx.stroke();
        }
        text(ctx, 'weed!', x + 8, y + 40, 10, '#e8f5d8', 'left');
      }
      if (plot.pest) {
        ctx.fillStyle = '#7b1fa2';
        for (const [px, py] of [[16, 30], [24, 36], [20, 44]]) {
          ctx.beginPath();
          ctx.arc(x + px, y + py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        text(ctx, 'aphids!', x + GARDEN.plot - 8, y + GARDEN.plot - 8, 10, '#f3e5f5', 'right');
      }
      if (plot.justWatered > 0) {
        ctx.fillStyle = `rgba(126, 200, 255, ${0.7 * plot.justWatered})`;
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(x + 20 + i * 18, y + 24 + ((i * 7) % 12), 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function drawBottomBar(ctx, world) {
  panel(ctx, 12, 624, 1256, 84, 'rgba(255,255,255,0.94)');
  // Seed inventory: one slot per crop, with count and price.
  text(ctx, 'SEEDS', 28, 646, 11, '#5b7a4a', 'left');
  CROP_IDS.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 20 + i * 118;
    const y = 652;
    const selected = world.selectedCrop === id;
    ctx.fillStyle = selected ? '#fff3b0' : '#eef3e6';
    roundRect(ctx, x, y, 110, 48, 8);
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? '#b26a00' : '#9db38a';
    ctx.stroke();
    drawPlant(ctx, id, 3, x + 22, y + 40, 0.5, 0);
    text(ctx, crop.name, x + 40, y + 18, 11, '#3a2e1e', 'left');
    text(ctx, `x${world.seeds[id]} · ${crop.seedPrice}c`, x + 40, y + 36, 11, world.seeds[id] > 0 ? '#2e7d32' : '#b3261e', 'left');
    if (!world.inSeason(id)) text(ctx, 'off-season', x + 40, y + 47, 9, '#8a8f98', 'left');
    else text(ctx, 'in season ✓', x + 40, y + 47, 9, '#2e7d32', 'left');
  });
  // Harvest basket.
  const bx = 620;
  panel(ctx, bx, 652, 150, 48, '#fff8e1', '#b26a00');
  text(ctx, `🧺 BASKET x${world.basketCount()}`, bx + 8, 672, 13, '#7a5a00', 'left');
  text(ctx, `worth ${world.basketValue()}c — press S`, bx + 8, 690, 11, '#7a5a00', 'left');
  // Tool buttons.
  TOOL_IDS.forEach((id, i) => {
    const tool = TOOLS[id];
    const x = 790 + i * 62;
    const y = 652;
    const selected = world.tool === id;
    ctx.fillStyle = selected ? '#c8e6c9' : '#eef3e6';
    roundRect(ctx, x, y, 56, 48, 8);
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? '#2e7d32' : '#9db38a';
    ctx.stroke();
    const icon = { seed: '🌱', water: '💧', harvest: '🧺', weed: '🌿' }[id];
    text(ctx, icon, x + 28, y + 24, 20, '#3a2e1e', 'center');
    text(ctx, tool.key, x + 28, y + 42, 10, '#5b7a4a', 'center');
  });
  // Sell + End Day buttons.
  ctx.fillStyle = '#ffb300';
  roundRect(ctx, HUD.sell.x, HUD.sell.y, HUD.sell.w, HUD.sell.h, 10);
  ctx.fill();
  text(ctx, 'SELL', HUD.sell.x + 55, HUD.sell.y + 30, 16, '#3a2e1e', 'center');
  text(ctx, '(S)', HUD.sell.x + 55, HUD.sell.y + 50, 11, '#3a2e1e', 'center');
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, HUD.endDay.x, HUD.endDay.y, HUD.endDay.w, HUD.endDay.h, 10);
  ctx.fill();
  text(ctx, 'END DAY', HUD.endDay.x + 55, HUD.endDay.y + 30, 15, '#ffffff', 'center');
  text(ctx, '(Enter)', HUD.endDay.x + 55, HUD.endDay.y + 50, 11, '#e8f5e9', 'center');
}

function drawBackground(ctx, world, time) {
  const season = world.season().season;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(0.55, season.sky[1]);
  grad.addColorStop(0.56, '#a8d08a');
  grad.addColorStop(1, '#7fae62');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Sun or moon.
  ctx.fillStyle = world.weather === 'rainy' ? '#cfd8dc' : '#ffd93b';
  ctx.beginPath();
  ctx.arc(1120, 60, 30, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 8 + i * 420) % 1500) - 120;
    const cy = 40 + i * 28;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 6, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills + fence behind the beds.
  ctx.fillStyle = '#8fbf6f';
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.quadraticCurveTo(320, 150, 640, 185);
  ctx.quadraticCurveTo(960, 215, 1280, 175);
  ctx.lineTo(1280, 210);
  ctx.lineTo(0, 210);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 168);
  ctx.lineTo(1280, 168);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  for (let x = 40; x < 1280; x += 90) {
    ctx.fillRect(x, 150, 8, 36);
  }
  // A pond, a scarecrow and a wildflower patch fill the lawn beside the beds.
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath();
  ctx.ellipse(1060, 480, 110, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8dcf0';
  ctx.beginPath();
  ctx.ellipse(1030, 468, 55, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b7a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(1060, 480, 110, 55, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8f5d8';
  for (const [fx, fy] of [[1000, 440], [1120, 510], [1080, 430]]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, 12, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Scarecrow: straw hat, patched coat, outstretched arms.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(830, 250);
  ctx.lineTo(830, 330);
  ctx.moveTo(790, 275);
  ctx.lineTo(870, 275);
  ctx.stroke();
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.arc(830, 238, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(830, 230, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a6a8a';
  roundRect(ctx, 808, 252, 44, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd93b';
  ctx.fillRect(818, 262, 10, 10);
  ctx.fillRect(834, 278, 10, 10);
  // Wildflowers along the lawn's edge.
  for (let i = 0; i < 8; i += 1) {
    const fx = 720 + i * 62;
    const fy = 600 + (i % 2) * 10;
    ctx.strokeStyle = '#3e8e41';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - 14);
    ctx.stroke();
    ctx.fillStyle = ['#ff8fb3', '#ffd93b', '#ffffff'][i % 3];
    ctx.beginPath();
    ctx.arc(fx, fy - 17, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bees.
  for (const bee of world.bees) {
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath();
    ctx.arc(bee.x, bee.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2e1e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bee.x - 2, bee.y - 3);
    ctx.lineTo(bee.x - 2, bee.y + 3);
    ctx.moveTo(bee.x + 2, bee.y - 3);
    ctx.lineTo(bee.x + 2, bee.y + 3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(bee.x - 3, bee.y - 5, 4, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain.
  if (world.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120, 160, 220, 0.6)';
    ctx.lineWidth = 2;
    for (const drop of world.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + 12);
      ctx.stroke();
    }
  }
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 290, 130, 700, 430, 'rgba(255,251,235,0.97)');
  text(ctx, '☀ SUNROOT HOLLOW', 640, 205, 44, '#2e7d32', 'center');
  text(ctx, 'A little garden, four seasons, one harvest festival.', 640, 245, 18, '#5b7a4a', 'center');
  text(ctx, 'Plant seeds, water the soil, pull the weeds,', 640, 300, 17, '#3a2e1e', 'center');
  text(ctx, 'harvest at the right moment — and earn 600 coins', 640, 326, 17, '#3a2e1e', 'center');
  text(ctx, 'before the festival on Day 28.', 640, 352, 17, '#3a2e1e', 'center');
  text(ctx, '🌱 1 Seed Pouch    💧 2 Watering Can', 640, 400, 16, '#3a2e1e', 'center');
  text(ctx, '🧺 3 Harvest Basket    🌿 4 Weeding Fork', 640, 428, 16, '#3a2e1e', 'center');
  text(ctx, 'Mouse or WASD to move · Click a plot to use a tool', 640, 462, 15, '#5b7a4a', 'center');
  text(ctx, 'B buy seed · S sell basket · Enter end the day', 640, 488, 15, '#5b7a4a', 'center');
  const pulse = 0.7 + Math.sin(time * 3) * 0.3;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('— Click or press Enter to start —', 640, 532);
}

function drawDaySummary(ctx, world) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const r = world.dayReport;
  panel(ctx, 390, 170, 500, 330, 'rgba(255,251,235,0.97)');
  text(ctx, `Day ${r.day} — ${r.season}`, 640, 225, 30, '#2e7d32', 'center');
  text(ctx, `Weather today: ${r.weather}`, 640, 265, 17, '#3a2e1e', 'center');
  text(ctx, `${r.grown} crop${r.grown === 1 ? '' : 's'} grew a stage overnight`, 640, 300, 17, '#3a2e1e', 'center');
  text(ctx, `${r.weeds} new weed${r.weeds === 1 ? '' : 's'} sprouted — pull them!`, 640, 330, 17, '#3a2e1e', 'center');
  text(ctx, `Basket holds ${r.basket} harvest · Coins: ${world.coins}c`, 640, 360, 17, '#3a2e1e', 'center');
  if (r.weather === 'rainy') text(ctx, '☔ Rain watered every plot for free!', 640, 390, 16, '#2b6fd6', 'center');
  const pulse = 0.7 + Math.sin(Date.now() / 300) * 0.3;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('— Press Enter to start the new day —', 640, 460);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 340, 130, 600, 420, 'rgba(255,251,235,0.97)');
  if (world.won) {
    text(ctx, '🏆 FESTIVAL CHAMPION!', 640, 200, 34, '#b26a00', 'center');
    text(ctx, 'The Hollow blooms — and the festival is yours.', 640, 240, 17, '#3a2e1e', 'center');
  } else {
    text(ctx, '🌾 THE FESTIVAL HAS PASSED', 640, 200, 30, '#7a5a00', 'center');
    text(ctx, `You needed ${GOAL_COINS}c — the garden gave ${world.coins + world.basketValue()}c.`, 640, 240, 17, '#3a2e1e', 'center');
  }
  text(ctx, `Coins earned: ${world.coinsEarned}c`, 640, 300, 18, '#3a2e1e', 'center');
  text(ctx, `Planted: ${world.plantedTotal}   Harvested: ${world.harvestedTotal}`, 640, 334, 18, '#3a2e1e', 'center');
  text(ctx, `Final coins: ${world.coins}c (+ ${world.basketValue()}c in basket)`, 640, 368, 18, '#3a2e1e', 'center');
  const pulse = 0.7 + Math.sin(Date.now() / 300) * 0.3;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('— Press R to plant a new garden —', 640, 500);
}

/** Draw the whole game for the current world state. */
export function drawGame(ctx, world, input, time) {
  drawBackground(ctx, world, time);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  const hover = world.screen === SCREEN_PLAY ? input.plotFromPoint(input.mouse.x, input.mouse.y) : null;
  drawBeds(ctx, world, time, hover);
  // The gardener follows the mouse and holds the selected tool. Over a
  // bed they stand at its front edge, so the tool stays in clear view.
  if (world.screen === SCREEN_PLAY && input.mouse.inside) {
    let gx = Math.max(90, Math.min(1190, input.mouse.x));
    let gy = Math.max(210, Math.min(600, input.mouse.y));
    if (hover) {
      const centre = input.plotCentre(hover.col, hover.row);
      gx = centre.x;
      gy = centre.y + GARDEN.plot / 2 + 14;
    }
    drawGardener(ctx, world, gx, gy, time);
  } else if (world.screen === SCREEN_PLAY) {
    drawGardener(ctx, world, 640, 300, time);
  }
  drawBottomBar(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world, time);
  else if (world.screen === SCREEN_DAY) drawDaySummary(ctx, world);
  else if (world.screen === SCREEN_OVER) drawGameOver(ctx, world);
}
