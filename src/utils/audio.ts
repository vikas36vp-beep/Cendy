class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public unlock() {
    this.ensureContext();
    if (this.musicEnabled && !this.musicInterval) {
      this.startMusic();
    }
  }

  public playTone(
    freq: number,
    duration = 0.1,
    type: OscillatorType = 'sine',
    volume = 0.06,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Ignore audio failures on locked browsers
    }
  }

  public playSelect() {
    this.playTone(640, 0.06, 'sine', 0.045);
  }

  public playBoosterToggle() {
    this.playTone(720, 0.07, 'triangle', 0.05);
    this.playTone(960, 0.09, 'sine', 0.045, 0.04);
  }

  public playLevelStart() {
    const flourish = [523.25, 659.25, 783.99];
    flourish.forEach((f, idx) => {
      this.playTone(f, 0.14, 'triangle', 0.055, idx * 0.065);
    });
  }

  public playSwap() {
    this.playTone(440, 0.07, 'triangle', 0.04);
    this.playTone(580, 0.07, 'triangle', 0.04, 0.04);
  }

  public playInvalid() {
    this.playTone(210, 0.11, 'sawtooth', 0.035);
    this.playTone(165, 0.14, 'sawtooth', 0.03, 0.07);
  }

  public playMatch(comboStep = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const base = scale[Math.min(comboStep, scale.length - 1)];
    this.playTone(base, 0.14, 'triangle', 0.065);
    this.playTone(base * 1.25, 0.14, 'sine', 0.045, 0.045);
  }

  public playBlast() {
    this.playTone(190, 0.22, 'triangle', 0.09);
    this.playTone(120, 0.28, 'sine', 0.09, 0.03);
    this.playTone(740, 0.16, 'sine', 0.05, 0.06);
  }

  public playHammer() {
    this.playTone(320, 0.09, 'square', 0.04);
    this.playTone(180, 0.14, 'triangle', 0.07, 0.03);
  }

  public playIceCrack() {
    this.playTone(1180, 0.06, 'triangle', 0.05);
    this.playTone(1480, 0.08, 'sine', 0.045, 0.03);
  }

  public playTick() {
    this.playTone(880, 0.03, 'triangle', 0.03);
  }

  public playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.22, 'triangle', 0.07, idx * 0.09);
    });
  }

  public playWinStars(stars: number) {
    this.playWin();
    const starNotes = [1046.5, 1318.51, 1567.98];
    for (let i = 0; i < Math.min(3, stars); i++) {
      this.playTone(starNotes[i], 0.2, 'sine', 0.06, 0.38 + i * 0.18);
    }
  }

  public playLose() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.2, 'sine', 0.055, idx * 0.1);
    });
  }

  public startMusic() {
    if (!this.musicEnabled || this.musicInterval !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.musicGain.gain.linearRampToValueAtTime(0.026, ctx.currentTime + 0.6);
      this.musicGain.connect(ctx.destination);

      // Warm marimba lead + gentle bass root cycle
      const lead = [
        392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0,
        329.63, 392.0, 493.88, 523.25, 493.88, 440.0, 392.0, 329.63,
      ];
      const bass = [196.0, 196.0, 164.81, 164.81, 174.61, 174.61, 146.83, 196.0];

      this.musicInterval = window.setInterval(() => {
        if (!this.musicEnabled || !this.ctx || !this.musicGain) return;
        if (this.ctx.state === 'suspended') return;
        const step = this.noteIndex++;
        const freq = lead[step % lead.length];
        const now = this.ctx.currentTime;

        // Lead marimba voice
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.65, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        osc.connect(env);
        env.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.54);

        // Warm harmonic bass pad every 2 steps
        if (step % 2 === 0) {
          const bassFreq = bass[Math.floor(step / 2) % bass.length];
          const bOsc = this.ctx.createOscillator();
          const bEnv = this.ctx.createGain();
          bOsc.type = 'triangle';
          bOsc.frequency.setValueAtTime(bassFreq, now);
          bEnv.gain.setValueAtTime(0.0001, now);
          bEnv.gain.linearRampToValueAtTime(0.32, now + 0.08);
          bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
          bOsc.connect(bEnv);
          bEnv.connect(this.musicGain);
          bOsc.start(now);
          bOsc.stop(now + 1.0);
        }
      }, 500);
    } catch {
      // Ignore
    }
  }

  public stopMusic() {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicGain && this.ctx) {
      try {
        this.musicGain.disconnect();
      } catch {
        // Ignore
      }
      this.musicGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
