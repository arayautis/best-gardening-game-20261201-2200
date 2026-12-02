// Sunroot Hollow — tiny synthesized sounds. One job: every sound the game
// makes, built with WebAudio oscillators, so the game needs no audio files.
// Nothing here loads over the network; silence is the default until the
// player first interacts (browsers require a gesture to start audio).
export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  /** A short tone: frequency slides from `from` to `to` over `seconds`. */
  tone(from, to, seconds, type = 'sine', volume = 0.12) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  plant() {
    this.tone(320, 180, 0.12, 'triangle', 0.1);
  }

  water() {
    this.tone(900, 300, 0.25, 'sine', 0.08);
    setTimeout(() => this.tone(700, 240, 0.2, 'sine', 0.06), 90);
  }

  harvest() {
    this.tone(523, 523, 0.1, 'triangle', 0.12);
    setTimeout(() => this.tone(659, 659, 0.1, 'triangle', 0.12), 90);
    setTimeout(() => this.tone(784, 784, 0.18, 'triangle', 0.12), 180);
  }

  coin() {
    this.tone(988, 1319, 0.15, 'square', 0.05);
  }

  weed() {
    this.tone(200, 90, 0.15, 'sawtooth', 0.07);
  }

  error() {
    this.tone(160, 110, 0.15, 'square', 0.06);
  }

  dayEnd() {
    this.tone(392, 392, 0.12, 'triangle', 0.1);
    setTimeout(() => this.tone(330, 330, 0.12, 'triangle', 0.1), 120);
    setTimeout(() => this.tone(262, 262, 0.25, 'triangle', 0.1), 240);
  }

  /** A gentle music-box loop: one soft note every 450 ms, pentatonic. */
  startMusic() {
    if (this.musicTimer) return;
    const scale = [523, 587, 659, 784, 880, 1047];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const note = scale[this.musicStep % scale.length];
      this.musicStep += 1;
      this.tone(note, note, 0.4, 'sine', 0.03);
    }, 450);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
