// Gobble Dash — every sound is synthesized with WebAudio: no audio files, no copies.
// A gobble, a jump whoosh, a pickup chirp, the farmer's alarm, and a jaunty chase tune
// built from a bass line and a whistled melody, all from plain oscillators and noise.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  /** Created lazily on the first user gesture, so the browser allows audio. */
  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return false;
      this.context = new Ctor();
    } catch {
      return false;
    }
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    return this.muted;
  }

  /** A short oscillator blip with a pitch slide. */
  blip(type, fromHz, toHz, seconds, volume, when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toHz), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  /** Filtered white noise: whooshes, thuds, sizzles. */
  noise(seconds, volume, filterHz, when = 0, sweepTo = null) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const len = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterHz, t0);
    if (sweepTo !== null) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + seconds);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    source.connect(filter).connect(gain).connect(this.context.destination);
    source.start(t0);
    source.stop(t0 + seconds + 0.02);
  }

  /** The turkey's signature: three quick low clucks, rising. */
  gobble() {
    this.blip('square', 300, 210, 0.07, 0.16);
    this.blip('square', 340, 230, 0.07, 0.16, 0.09);
    this.blip('square', 390, 260, 0.09, 0.18, 0.18);
  }

  jump() {
    this.noise(0.16, 0.12, 900, 0, 2600);
  }

  dash() {
    this.noise(0.22, 0.14, 500, 0, 3200);
    this.blip('sawtooth', 180, 520, 0.18, 0.06);
  }

  slide() {
    this.noise(0.18, 0.1, 1400, 0, 500);
  }

  pickup() {
    this.blip('sine', 880, 880, 0.07, 0.14);
    this.blip('sine', 1318, 1318, 0.1, 0.14, 0.07);
  }

  nearMiss() {
    this.blip('triangle', 1200, 900, 0.08, 0.1);
  }

  hit() {
    this.noise(0.22, 0.28, 220);
    this.blip('sawtooth', 160, 55, 0.25, 0.2);
  }

  /** Two-tone alarm when Farmer Bram spots the turkey. */
  alarm() {
    for (let i = 0; i < 3; i++) {
      this.blip('square', 660, 660, 0.11, 0.14, i * 0.24);
      this.blip('square', 495, 495, 0.11, 0.14, i * 0.24 + 0.12);
    }
  }

  stageClear() {
    [523, 659, 784, 1047].forEach((hz, i) => this.blip('triangle', hz, hz, 0.16, 0.16, i * 0.11));
  }

  escapeFanfare() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((hz, i) => this.blip('triangle', hz, hz, 0.18, 0.16, i * 0.13));
    this.gobble();
  }

  caughtSting() {
    [392, 370, 349, 311].forEach((hz, i) => this.blip('sawtooth', hz, hz * 0.94, 0.22, 0.12, i * 0.16));
  }

  ovenSizzle() {
    this.noise(0.5, 0.1, 5200, 0, 3800);
  }

  click() {
    this.blip('sine', 700, 700, 0.05, 0.1);
  }

  // -- The chase tune: a bouncy bass line with a whistled melody over it. ------
  /** A minor-key barn dance: bass roots with a chirpy lead, looped by step. */
  static TUNE = {
    bpm: 132,
    bass: [110, 0, 110, 0, 131, 0, 110, 0, 98, 0, 98, 0, 147, 0, 131, 0],
    lead: [440, 523, 659, 523, 587, 659, 784, 659, 587, 523, 440, 0, 392, 440, 523, 0],
  };

  startMusic() {
    if (!this.context || this.muted || this.musicTimer) return;
    const stepSeconds = 60 / SoundBank.TUNE.bpm / 2;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const i = this.musicStep % 16;
      const bass = SoundBank.TUNE.bass[i];
      const lead = SoundBank.TUNE.lead[i];
      if (bass) this.blip('triangle', bass, bass, stepSeconds * 0.9, 0.11);
      if (lead) this.blip('sine', lead, lead, stepSeconds * 0.85, 0.07);
      this.musicStep += 1;
    }, stepSeconds * 1000);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
