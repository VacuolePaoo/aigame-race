// Synthesized motor, tyre noise and a small original four-channel synth score.
class Soundscape {
  constructor(options) {
    this.options = options;
    this.onRoad = false;
    this.hidden = false;
  }
  unlock() {
    if (!window.AudioContext) return;
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      const volume = (dest, n = 0) => {
        const v = ctx.createGain();
        v.gain.value = n;
        v.connect(dest);
        return v;
      };
      this.master = volume(ctx.destination);
      this.sfx = volume(this.master);
      this.music = volume(this.master);
      this.backing = volume(this.music);
      this.motor = volume(this.sfx);
      this.air = volume(this.sfx);
      this.skid = volume(this.sfx);
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 670;
      low.Q.value = 1.45;
      low.connect(this.motor);
      this.notes = ['sawtooth', 'triangle', 'sawtooth'].map((type, i) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.connect(volume(low, [0.47, 0.59, 0.27][i]));
        o.start();
        return o;
      });
      this.buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = this.buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      this.hiss(this.air, 440);
      this.hiss(this.skid, 1790);
      this.next = ctx.currentTime;
      this.n = 0;
      this.levels();
      setInterval(() => this.sequence(), 80);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  levels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime,
      o = this.options;
    this.master.gain.setTargetAtTime(o.sound && !this.hidden ? 0.82 : 0, t, 0.025);
    this.sfx.gain.setTargetAtTime(o.effects * 0.01, t, 0.025);
    this.music.gain.setTargetAtTime(o.music * 0.01, t, 0.025);
    this.backing.gain.setTargetAtTime(
      this.finishBus ? 0 : this.onRoad ? 0.84 : 0.69,
      t,
      this.finishBus ? 0.018 : 0.14
    );
  }
  hiss(dest, freq, start = null, duration = 0, gain = 0.2) {
    const c = this.ctx,
      filter = c.createBiquadFilter(),
      source = c.createBufferSource();
    source.buffer = this.buffer;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.86;
    filter.frequency.value = freq;
    source.connect(filter);
    if (start == null) {
      filter.connect(dest);
      source.start();
    } else {
      const env = c.createGain();
      env.gain.setValueAtTime(gain, start);
      env.gain.exponentialRampToValueAtTime(0.001, start + duration);
      filter.connect(env);
      env.connect(dest);
      source.start(start);
      source.stop(start + duration + 0.04);
    }
  }
  tone(freq, start, len, volume, type = 'sine', dest = this.sfx, end = freq, attack = 0.008) {
    const c = this.ctx,
      o = c.createOscillator(),
      e = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.frequency.exponentialRampToValueAtTime(end, start + len);
    e.gain.setValueAtTime(0.00001, start);
    e.gain.linearRampToValueAtTime(volume, start + attack);
    e.gain.exponentialRampToValueAtTime(0.0001, start + len);
    o.connect(e);
    e.connect(dest);
    o.start(start);
    o.stop(start + len + 0.025);
  }
  cue(name) {
    if (!this.ctx || !this.options.sound) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'tap':
        this.tone(520, t, 0.075, 0.095, 'triangle', this.sfx, 890);
        break;
      case 'tick':
        this.tone(503, t, 0.19, 0.24);
        break;
      case 'go':
        this.tone(1006, t, 0.52, 0.28);
        this.tone(1509, t, 0.47, 0.1);
        break;
      case 'boost':
        this.hiss(this.sfx, 1180, t, 1.18, 0.55);
        this.tone(115, t, 0.64, 0.09, 'triangle', this.sfx, 980);
        break;
      case 'pass':
        this.tone(622, t, 0.11, 0.08);
        this.tone(932, t + 0.07, 0.18, 0.08);
        break;
      case 'blast':
        this.tone(141, t, 0.71, 0.69, 'sine', this.sfx, 31);
        this.hiss(this.sfx, 219, t, 0.88, 0.98);
        this.hiss(this.sfx, 1403, t + 0.045, 0.52, 0.59);
        this.hiss(this.sfx, 485, t + 0.19, 1.05, 0.34);
        break;
      case 'hit':
        this.tone(125, t, 0.27, 0.37, 'triangle', this.sfx, 27);
        this.hiss(this.sfx, 350, t, 0.36, 0.91);
        this.hiss(this.sfx, 2300, t, 0.13, 0.38);
        break;
    }
  }
  // Two bars of original synth-rock. Schedule the entire phrase on the audio
  // clock so a dropped WebGL frame cannot interrupt the drums or lead.
  startFinish(duration) {
    const ctx = this.ctx;
    if (!ctx || !this.options.music) return;
    this.endFinish();
    const bus = (this.finishBus = ctx.createGain());
    bus.connect(this.music);
    this.levels();
    const start = ctx.currentTime,
      beat = duration / 8;
    const synth = ctx.createBiquadFilter();
    synth.type = 'lowpass';
    synth.frequency.value = 3300;
    synth.connect(bus);
    const play = (key, at, span, gain, type = 'sawtooth', detune = 0) => {
      const voice = ctx.createOscillator(),
        amp = ctx.createGain();
      voice.type = type;
      voice.frequency.value = 440 * 2 ** ((key - 69) / 12);
      voice.detune.value = detune;
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(gain, at + 0.009);
      amp.gain.linearRampToValueAtTime(gain * 0.65, at + span * 0.71);
      amp.gain.linearRampToValueAtTime(0, at + span);
      voice.connect(amp).connect(synth);
      voice.start(at);
      voice.stop(at + span);
    };
    // D minor → B♭ → C → D. The last two beats resolve on a ringing fifth.
    const roots = [38, 34, 36, 38];
    const lead = [69, 72, 74, 77, 74, 72, 70, 74, 76, 79, 84, 79, 81];
    for (let i = 0; i < 16; i++) {
      const at = start + (i * beat) / 2,
        root = roots[i >> 2];
      const accent = i % 4 === 0;
      if (i % 2 === 0 || i === 7 || i === 11) this.tone(158, at, 0.32, 0.58, 'sine', bus, 42, 0.003);
      if (i % 4 === 2 || i === 7) {
        this.tone(236, at, 0.19, 0.21, 'triangle', bus, 135);
        this.hiss(bus, 2100, at, 0.27, 0.38);
      }
      this.hiss(bus, 7900, at, accent ? 0.48 : 0.103, accent ? 0.26 : 0.13);
      play(root + (i % 4 === 3 ? 12 : 0), at + 0.016, beat * 0.44, 0.31, 'triangle');
      if (accent) {
        const span = beat * (i === 12 ? 1.94 : 1.36);
        play(root + 12, at, span, 0.121);
        play(root + 19, at, span, 0.085, 'sawtooth', -7);
      }
      if (i < lead.length) {
        const span = beat * (i === 12 ? 1.94 : 0.425);
        play(lead[i], at, span, 0.114);
        play(lead[i] - 12, at, span, 0.116, 'square', 6);
      }
    }
    // Snare pickup into the overhead shot; cymbal on the final crossing.
    this.hiss(bus, 2550, start + beat * 3.75, 0.14, 0.35);
    this.hiss(bus, 5550, start + beat * 6, beat * 1.95, 0.41);
  }
  endFinish() {
    if (!this.finishBus) return;
    // Fade the entire bus, including notes scheduled ahead of a skip.
    this.finishBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
    this.finishBus = null;
    this.levels();
  }
  drive(player, throttle) {
    if (!this.ctx) return;
    const c = this.ctx,
      t = c.currentTime,
      p = player;
    if (!!p !== this.onRoad) {
      this.onRoad = !!p;
      this.levels();
    }
    const set = (n, value) => n.setTargetAtTime(value, t, 0.058);
    set(this.motor.gain, p ? (throttle ? 0.21 : 0.137) : 0);
    set(this.skid.gain, p ? p.drift * 0.105 + (p.off && p.v > 7 ? 0.12 : 0) : 0);
    set(this.air.gain, p ? p.v * 0.0019 + (p.boost ? 0.145 : 0) : 0);
    if (!p) return;
    const gear = p.gear - 1;
    const f = 32 + p.rpm * 0.0148 + gear * 1.33 + (throttle ? 6 : 0) - (p.shift > 0 ? 10 : 0);
    for (let i = 0; i < 3; i++) set(this.notes[i].frequency, f * [0.51, 1, 1.991][i]);
  }
  sequence() {
    const ctx = this.ctx,
      t = ctx.currentTime;
    if (this.finishBus || this.hidden || this.options.music === 0 || !this.options.sound || ctx.state !== 'running')
      return;
    if (this.next < t) this.next = t + 0.02;
    const step = 60 / 116 / 2;
    const hz = (k) => 440 * 2 ** ((k - 69) / 12);
    const chords = [
      [38, 53, 57, 60, 65],
      [34, 50, 53, 57, 62],
      [41, 53, 57, 60, 67],
      [36, 52, 55, 60, 64],
    ];
    while (this.next < t + 0.22) {
      const n = this.n++,
        at = this.next,
        b = n % 8,
        bar = Math.floor(n / 8),
        chord = chords[bar % 4];
      const note = (key, len, amp, delay = 0, wave = 'triangle', attack = 0.01) =>
        this.tone(hz(key), at + delay, len, amp, wave, this.backing, hz(key), attack);
      if (b === 0 || b === 4) for (let i = 1; i < 5; i++) note(chord[i], 1.84, 0.067, i * 0.015, 'triangle', 0.16);
      if (b !== 3 && b !== 6) note(chord[0] + (b === 5 ? 12 : 0), 0.38, 0.31);
      const arp = [2, 3, 4, 3, 2, 1, 3, 4][(n + (bar % 3)) % 8];
      if (n % 16 !== 7 && bar % 8 !== 7) note(chord[arp] + 12, 0.43, b % 2 ? 0.08 : 0.052);
      if (bar % 8 >= 4) {
        const lead = [69, 72, 74, 76, 77, 76, 72, 67, 69, 72, 76, 81, 79, 76, 72, 67];
        if (b % 2 === 0) {
          const key = lead[Math.floor(n / 2) % 16];
          note(key, 0.86, 0.105, 0.006, 'sine', 0.03);
          note(key, 0.9, 0.041, 0.33, 'sine', 0.05);
        }
      }
      if (b % 2 === 0) this.tone(127, at, 0.3, 0.47, 'sine', this.backing, 39);
      if (b % 4 === 2) this.hiss(this.backing, 1840, at, 0.28, 0.24);
      if (b % 2 === 1) this.hiss(this.backing, 8200, at, 0.118, 0.114);
      this.next += step;
    }
  }
}
