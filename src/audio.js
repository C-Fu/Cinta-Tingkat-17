/**
 * Procedural Web Audio SFX, Ambience & Optional Speech Synthesis
 * No external audio files required — 100% self-contained in the browser.
 */

export class EpisodeAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambienceGain = null;
    this.enabled = true;
    this.voiceEnabled = false;
    this.triggered = new Set();
    this.lastTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.72 : 0;
      this.master.connect(this.ctx.destination);
      this._startAmbience();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _startAmbience() {
    // Gentle filtered brown/pink urban dusk breeze
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.09;

    noise.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.master);
    noise.start();
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(on ? 0.72 : 0, this.ctx.currentTime, 0.05);
    }
    if (!on && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  setVoiceEnabled(on) {
    this.voiceEnabled = on;
    if (!on && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  resetTriggers(currentTime = 0) {
    this.triggered.clear();
    this.lastTime = currentTime;
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  update(t, isPlaying, activeLine) {
    if (!isPlaying || !this.enabled || !this.ctx || this.ctx.state !== 'running') {
      this.lastTime = t;
      return;
    }

    // If user jumped backwards or skipped ahead, clear triggers cleanly
    if (t < this.lastTime || t - this.lastTime > 1.5) {
      this.resetTriggers(t);
    }

    const fireOnce = (id, cueTime, fn) => {
      if (!this.triggered.has(id) && this.lastTime < cueTime && t >= cueTime) {
        this.triggered.add(id);
        fn();
      }
    };

    // Shot 01 — Door 17-09 swings open loudly
    fireOnce('door_open', 1.65, () => this.playDoorSlam(0.75, 115));

    // Shot 03 — Cardboard box lowered onto beige tile floor
    fireOnce('box_thud', 9.0, () => this.playThud(0.45, 95));

    // Shot 07 — Hakim slams door 17-09 firmly
    fireOnce('door_slam', 26.85, () => this.playDoorSlam(0.95, 86));

    // Shot 08 — Warm plucked rom-com transition chord
    fireOnce('transition_chord', 30.1, () => this.playChord([293.66, 369.99, 440, 554.37], 0.14, 1.8));

    // Shot 10 — Phone buzzing on desk
    fireOnce('phone_ring_1', 41.3, () => this.playPhoneBuzz());
    fireOnce('phone_ring_2', 42.9, () => this.playPhoneBuzz());

    // Shot 11 — Muffled murmur behind wall
    fireOnce('muffled_voice', 46.0, () => this.playMuffledMurmur());

    // Shot 12 — Tense low dramatic note
    fireOnce('cliff_chord', 50.2, () => this.playChord([146.83, 174.61, 220, 261.63], 0.16, 3.8));

    // Shot 13 — Heartbeat thump!
    fireOnce('heartbeat_1', 55.25, () => this.playHeartbeat());
    fireOnce('heartbeat_2', 56.15, () => this.playHeartbeat());

    // Shot 14 — Lingering bittersweet ending chord
    fireOnce('end_card_chord', 58.05, () => this.playChord([220, 261.63, 329.63, 392.0], 0.18, 2.2));

    // Optional Bahasa Melayu Web Speech voice
    if (this.voiceEnabled && activeLine && activeLine.speaker !== 'SFX') {
      const lineId = `line_${activeLine.start}`;
      if (!this.triggered.has(lineId)) {
        this.triggered.add(lineId);
        this._speakLine(activeLine);
      }
    }

    this.lastTime = t;
  }

  _speakLine(line) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = line.bm.replace(/[“”"…()]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'ms-MY';
    const isFemale = line.speaker.includes('FARAH');
    const isChild = line.speaker.includes('DANISH');
    utter.pitch = isChild ? 1.45 : isFemale ? 1.15 : 0.85;
    utter.rate = isChild ? 1.05 : 1.0;
    utter.volume = 0.85;
    window.speechSynthesis.speak(utter);
  }

  playDoorSlam(volume = 0.8, freq = 95) {
    const now = this.ctx.currentTime;
    // Low wooden thump
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    gain.gain.setValueAtTime(volume * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);

    // Metallic grille rattle burst
    const len = Math.floor(this.ctx.sampleRate * 0.18);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 2.0;
    const nGain = this.ctx.createGain();
    nGain.gain.value = volume * 0.35;
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.master);
    noise.start(now);
  }

  playThud(volume = 0.5, freq = 100) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    gain.gain.setValueAtTime(volume * 0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playPhoneBuzz() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 172;
    lfo.frequency.value = 22;
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    gain.gain.setValueAtTime(0.14, now);
    lfoGain.connect(gain.gain);
    gain.gain.setValueAtTime(0.001, now + 0.65);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 460;

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.7);
    lfo.stop(now + 0.7);
  }

  playMuffledMurmur() {
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const start = now + i * 0.36;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110 + (i % 2) * 18, start);
      osc.frequency.linearRampToValueAtTime(98, start + 0.24);
      lp.type = 'lowpass';
      lp.frequency.value = 270;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.3);
    }
  }

  playHeartbeat() {
    const now = this.ctx.currentTime;
    [0, 0.24].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 56, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.16);
      gain.gain.setValueAtTime(idx === 0 ? 0.52 : 0.36, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  playChord(freqs, volume = 0.12, duration = 2.0) {
    const now = this.ctx.currentTime;
    freqs.forEach((f, idx) => {
      const start = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(volume / freqs.length, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }
}
