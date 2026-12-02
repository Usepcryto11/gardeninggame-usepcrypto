// Sound: every effect and the little garden tune are synthesized
// with WebAudio. No audio files, no network — just oscillators and
// filtered noise. The context starts on the first click or keypress.

const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 pentatonic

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
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    else this.startMusic();
    return this.muted;
  }

  tone(freq, seconds, type = 'sine', gain = 0.12, when = 0) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  }

  // A soft splash: filtered noise falling in pitch.
  splash() {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const dur = 0.35;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + dur);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.18, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start();
  }

  plant() { this.tone(392, 0.18, 'triangle', 0.14); this.tone(523.25, 0.22, 'triangle', 0.1, 0.07); }
  harvest() { this.tone(659.25, 0.15, 'sine', 0.14); this.tone(880, 0.2, 'sine', 0.12, 0.08); this.tone(1046.5, 0.25, 'sine', 0.1, 0.16); }
  coin() { this.tone(1318.5, 0.12, 'square', 0.05); this.tone(1567.98, 0.2, 'square', 0.045, 0.07); }
  error() { this.tone(196, 0.18, 'sawtooth', 0.06); }
  shoo() { this.tone(740, 0.08, 'triangle', 0.1); this.tone(988, 0.1, 'triangle', 0.08, 0.06); }
  dayStart() { this.tone(523.25, 0.2, 'triangle', 0.1); this.tone(659.25, 0.2, 'triangle', 0.1, 0.1); this.tone(783.99, 0.3, 'triangle', 0.1, 0.2); }
  bird() {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const base = 2200 + Math.random() * 1200;
    this.tone(base, 0.09, 'sine', 0.035);
    this.tone(base * 1.2, 0.09, 'sine', 0.03, 0.11);
  }

  // A slow pentatonic music-box loop, one note every half second.
  startMusic() {
    if (this.musicTimer || this.muted) return;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
      const note = NOTES[pattern[this.musicStep % pattern.length]];
      this.tone(note, 0.5, 'sine', 0.045);
      if (this.musicStep % 8 === 4) this.tone(note / 2, 0.9, 'triangle', 0.04);
      this.musicStep++;
    }, 480);
  }

  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
}
