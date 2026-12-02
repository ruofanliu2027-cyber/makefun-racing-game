// All sound is synthesised with WebAudio: an engine hum whose pitch follows
// the car's speed, plus short beeps for the countdown, coins and crashes.
// Nothing is loaded, so the game stays fully offline. Browsers only allow
// audio after a gesture, so the engine starts lazily on the first key/click.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
  }

  /** Create the context and the looping engine hum. Safe to call repeatedly. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 420;
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineOsc.connect(this.engineFilter).connect(this.engineGain).connect(this.ctx.destination);
    this.engineOsc.start();
  }

  /** Feed the engine hum: speedRatio 0..1, running says the race is live. */
  engine(speedRatio, running) {
    if (!this.ctx || !this.engineOsc) return;
    const t = this.ctx.currentTime;
    const target = this.muted || !running ? 0 : 0.05 + speedRatio * 0.05;
    this.engineGain.gain.setTargetAtTime(target, t, 0.08);
    this.engineOsc.frequency.setTargetAtTime(55 + speedRatio * 165, t, 0.06);
    this.engineFilter.frequency.setTargetAtTime(380 + speedRatio * 900, t, 0.06);
  }

  /** One short tone. kind picks the shape: beep, coin (two notes), go (long). */
  blip(freq, seconds, type = 'square', volume = 0.12, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  countdown(final) {
    if (final) {
      this.blip(880, 0.34, 'square', 0.14);
    } else {
      this.blip(440, 0.14, 'square', 0.12);
    }
  }

  coin() {
    this.blip(1180, 0.07, 'square', 0.1);
    this.blip(1560, 0.12, 'square', 0.1, 0.07);
  }

  lap() {
    this.blip(660, 0.1, 'triangle', 0.14);
    this.blip(990, 0.16, 'triangle', 0.14, 0.1);
  }

  /** A dull noise burst for bodywork meeting bodywork (or the scenery). */
  crash() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.18);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.22;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.engine(0, false);
    return this.muted;
  }
}
