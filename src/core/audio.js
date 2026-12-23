// Tiny synthesized sound effects (WebAudio). No audio files, no external assets.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.master = null;
  }

  /** Must be called from a user gesture (browser autoplay rules). */
  unlock() {
    if (this.ctx || !this.enabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
  }

  tone(freq, start, dur, type = 'sine', gain = 1) {
    if (!this.ctx || !this.enabled) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  play(name) {
    if (!this.enabled) return;
    if (!this.ctx) return;
    switch (name) {
      case 'tap': this.tone(620, 0, 0.06, 'triangle', 0.5); break;
      case 'place': this.tone(330, 0, 0.09, 'square', 0.4); this.tone(495, 0.07, 0.12, 'square', 0.4); break;
      case 'cash': this.tone(880, 0, 0.09, 'triangle', 0.8); this.tone(1320, 0.07, 0.14, 'triangle', 0.7); break;
      case 'xp': this.tone(660, 0, 0.08, 'sine', 0.6); this.tone(990, 0.06, 0.1, 'sine', 0.5); break;
      case 'donut': this.tone(700, 0, 0.1, 'sine', 0.7); this.tone(1050, 0.08, 0.1, 'sine', 0.7); this.tone(1400, 0.16, 0.18, 'sine', 0.7); break;
      case 'error': this.tone(180, 0, 0.14, 'sawtooth', 0.4); this.tone(140, 0.1, 0.16, 'sawtooth', 0.4); break;
      case 'quest': this.tone(523, 0, 0.12, 'triangle', 0.6); this.tone(659, 0.1, 0.12, 'triangle', 0.6); this.tone(784, 0.2, 0.2, 'triangle', 0.7); break;
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * 0.09, 0.22, 'triangle', 0.7)); break;
      case 'build': this.tone(300, 0, 0.08, 'square', 0.35); this.tone(400, 0.06, 0.08, 'square', 0.35); this.tone(520, 0.12, 0.14, 'square', 0.4); break;
      default: break;
    }
  }
}
