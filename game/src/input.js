// Sunroot Hollow — keyboard and mouse input. One job: turn browser events
// into game intents (tool choice, plot clicks, end day, sell, mute) and keep
// the pointer position the gardener follows.
import { GARDEN, GRID_COLS, GRID_ROWS } from './config.js';

export class GameInput {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 640, y: 380, inside: false };
    this.keys = new Set();
    this.onAction = null; // (action, detail) => void
    this.onPlot = null; // (col, row) => void
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 1280;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * 720;
      this.mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', () => {
      this.mouse.inside = false;
    });
    canvas.addEventListener('mousedown', (event) => {
      if (event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 1280;
      const y = ((event.clientY - rect.top) / rect.height) * 720;
      const plot = this.plotFromPoint(x, y);
      if (plot && this.onPlot) this.onPlot(plot.col, plot.row);
      else if (this.onAction) this.onAction('click', { x, y });
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.keys.add(event.key.toLowerCase());
      if (this.onAction) this.onAction('key', { key: event.key.toLowerCase() });
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
  }

  /** Which garden plot (if any) sits under canvas point (x, y). */
  plotFromPoint(x, y) {
    const relX = x - GARDEN.x;
    const relY = y - GARDEN.y;
    if (relX < 0 || relY < 0) return null;
    const step = GARDEN.plot + GARDEN.gap;
    const col = Math.floor(relX / step);
    const row = Math.floor(relY / step);
    if (col >= GRID_COLS || row >= GRID_ROWS) return null;
    const inX = relX - col * step;
    const inY = relY - row * step;
    if (inX > GARDEN.plot || inY > GARDEN.plot) return null;
    return { col, row };
  }

  /** Centre of a plot in canvas pixels (for the gardener to stand on). */
  plotCentre(col, row) {
    const step = GARDEN.plot + GARDEN.gap;
    return {
      x: GARDEN.x + col * step + GARDEN.plot / 2,
      y: GARDEN.y + row * step + GARDEN.plot / 2,
    };
  }
}
