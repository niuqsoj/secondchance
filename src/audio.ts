export type SfxName =
  | 'click'
  | 'select'
  | 'feed'
  | 'play'
  | 'clean'
  | 'vet'
  | 'adopt'
  | 'perfect'
  | 'decline'
  | 'coin'
  | 'dayStart'
  | 'dayEnd'
  | 'open';

interface ToneOptions {
  freq: number;
  freqEnd?: number;
  start: number;
  duration: number;
  gain: number;
  type?: OscillatorType;
  attack?: number;
}

const BPM = 74;
const BEAT_SECONDS = 60 / BPM;
const BAR_SECONDS = BEAT_SECONDS * 4;

// A gentle, looping four-chord lullaby in C major.
const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
];
const BASS: number[] = [130.81, 110.0, 87.31, 98.0];
// Sparse bell notes, as MIDI numbers paired with beat offsets.
const MELODY: Array<Array<[number, number]>> = [
  [
    [0, 72],
    [1.5, 76],
    [2.5, 79],
  ],
  [
    [0.5, 72],
    [1.5, 76],
    [3, 74],
  ],
  [
    [0, 76],
    [1, 72],
    [2.5, 81],
    [3.25, 79],
  ],
  [
    [0, 74],
    [1.5, 71],
    [2.5, 74],
  ],
  [
    [0, 79],
    [1, 76],
    [2, 72],
    [3, 76],
  ],
  [
    [0.5, 76],
    [1.5, 74],
    [2.5, 72],
  ],
  [
    [0, 69],
    [1, 72],
    [2, 76],
    [3, 79],
  ],
  [
    [0, 74],
    [1.5, 72],
    [2.5, 67],
  ],
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Tiny Web Audio engine: no audio files, just a soft procedural lullaby and
 * synthesized sound effects. Everything is optional and fails silently if the
 * browser does not allow audio.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private enabled: boolean;
  private volume: number;
  private musicTimer: number | null = null;
  private nextBarTime = 0;
  private barIndex = 0;

  constructor(settings: { sound: boolean; volume: number }) {
    this.enabled = settings.sound;
    this.volume = Math.min(1, Math.max(0, settings.volume));
  }

  private ensureContext(): boolean {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;
    const audioGlobal = window as typeof window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext ?? audioGlobal.webkitAudioContext;
    if (!Ctor) return false;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = this.enabled ? this.volume : 0;
      master.connect(ctx.destination);
      const musicBus = ctx.createGain();
      musicBus.gain.value = 0.65;
      musicBus.connect(master);
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.85;
      sfxBus.connect(master);
      this.ctx = ctx;
      this.master = master;
      this.musicBus = musicBus;
      this.sfxBus = sfxBus;
      return true;
    } catch {
      return false;
    }
  }

  private resumeContext(): void {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  /** Call from a user gesture. Creates or resumes the audio context if needed. */
  unlock(): void {
    if (!this.ensureContext()) return;
    this.resumeContext();
    if (this.enabled) this.startMusic();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!this.ctx || !this.master) {
      if (enabled) {
        if (this.ensureContext()) {
          this.resumeContext();
          this.startMusic();
        }
      }
      return;
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(enabled ? this.volume : 0, now, 0.04);
    if (enabled) {
      this.resumeContext();
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (!this.ctx || !this.master || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.volume, now, 0.03);
  }

  private startMusic(): void {
    if (!this.ctx || !this.enabled || this.musicTimer !== null) return;
    this.nextBarTime = this.ctx.currentTime + 0.12;
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 200);
    this.scheduleMusic();
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    if (this.nextBarTime < ctx.currentTime - 0.5) {
      this.nextBarTime = ctx.currentTime + 0.1;
    }
    while (this.nextBarTime < ctx.currentTime + 0.9) {
      this.scheduleBar(this.barIndex, this.nextBarTime);
      this.barIndex += 1;
      this.nextBarTime += BAR_SECONDS;
    }
  }

  private scheduleBar(bar: number, start: number): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    const chordIndex = ((bar % 8) % 4 + 4) % 4;
    const chord = CHORDS[chordIndex];

    // Warm pad.
    for (const freq of chord) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.042, start + 0.75);
      gain.gain.setValueAtTime(0.042, start + BAR_SECONDS * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + BAR_SECONDS + 0.5);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + BAR_SECONDS + 0.55);
    }

    // Soft bass root.
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.value = BASS[chordIndex];
    bassGain.gain.setValueAtTime(0.0001, start);
    bassGain.gain.exponentialRampToValueAtTime(0.07, start + 0.08);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, start + BEAT_SECONDS * 2.6);
    bass.connect(bassGain);
    bassGain.connect(bus);
    bass.start(start);
    bass.stop(start + BEAT_SECONDS * 2.8);

    // Sparse music-box notes.
    const pattern = MELODY[bar % MELODY.length];
    for (const [beat, midi] of pattern) {
      const noteStart = start + beat * BEAT_SECONDS;
      const freq = midiToFreq(midi);
      for (const [multiplier, level, type] of [
        [1, 0.08, 'sine'],
        [2, 0.018, 'triangle'],
      ] as const) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq * multiplier;
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(level, noteStart + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 1.35);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(noteStart);
        osc.stop(noteStart + 1.4);
      }
    }
  }

  private tone(options: ToneOptions): void {
    const ctx = this.ctx;
    const bus = this.sfxBus;
    if (!ctx || !bus) return;
    const attack = Math.min(options.attack ?? 0.012, options.duration * 0.5);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, options.freq), options.start);
    if (options.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.freqEnd), options.start + options.duration);
    }
    gain.gain.setValueAtTime(0.0001, options.start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, options.gain), options.start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, options.start + options.duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(options.start);
    osc.stop(options.start + options.duration + 0.04);
  }

  sfx(name: SfxName): void {
    if (!this.enabled) return;
    if (!this.ctx) return;
    try {
      this.resumeContext();
      const now = this.ctx.currentTime + 0.01;
      const tone = (opts: Omit<ToneOptions, 'start'> & { at?: number }): void => {
        this.tone({ ...opts, start: now + (opts.at ?? 0) });
      };
      switch (name) {
        case 'click':
          tone({ freq: 560, freqEnd: 470, duration: 0.055, gain: 0.035 });
          break;
        case 'select':
          tone({ freq: 470, freqEnd: 620, duration: 0.09, gain: 0.05 });
          break;
        case 'feed':
          tone({ freq: 210, freqEnd: 140, duration: 0.09, gain: 0.08, type: 'triangle' });
          tone({ at: 0.1, freq: 260, freqEnd: 180, duration: 0.1, gain: 0.055, type: 'triangle' });
          break;
        case 'play':
          tone({ freq: 430, freqEnd: 640, duration: 0.08, gain: 0.06, type: 'triangle' });
          tone({ at: 0.09, freq: 640, freqEnd: 880, duration: 0.1, gain: 0.055, type: 'triangle' });
          tone({ at: 0.2, freq: 880, freqEnd: 1120, duration: 0.08, gain: 0.04, type: 'triangle' });
          break;
        case 'clean':
          tone({ freq: 880, freqEnd: 1320, duration: 0.08, gain: 0.035 });
          tone({ at: 0.07, freq: 1175, freqEnd: 1568, duration: 0.08, gain: 0.03 });
          tone({ at: 0.15, freq: 988, freqEnd: 1480, duration: 0.1, gain: 0.03 });
          break;
        case 'vet':
          tone({ freq: 523.25, duration: 0.22, gain: 0.055, attack: 0.02 });
          tone({ at: 0.16, freq: 659.25, duration: 0.34, gain: 0.05, attack: 0.02 });
          break;
        case 'coin':
          tone({ freq: 987.77, duration: 0.14, gain: 0.045, type: 'triangle' });
          tone({ at: 0.07, freq: 1318.51, duration: 0.2, gain: 0.04, type: 'triangle' });
          break;
        case 'adopt':
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
            tone({ at: index * 0.12, freq, duration: 0.75, gain: 0.055, type: 'triangle' });
          });
          break;
        case 'perfect':
          [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, index) => {
            tone({ at: index * 0.11, freq, duration: 0.8, gain: 0.055, type: 'triangle' });
          });
          tone({ at: 0.58, freq: 1567.98, duration: 0.5, gain: 0.028 });
          tone({ at: 0.68, freq: 2093.0, duration: 0.55, gain: 0.02 });
          break;
        case 'decline':
          tone({ freq: 392.0, freqEnd: 329.63, duration: 0.3, gain: 0.045 });
          tone({ at: 0.18, freq: 329.63, freqEnd: 261.63, duration: 0.4, gain: 0.04 });
          break;
        case 'dayStart':
          tone({ freq: 523.25, duration: 0.25, gain: 0.04 });
          tone({ at: 0.14, freq: 659.25, duration: 0.25, gain: 0.04 });
          tone({ at: 0.28, freq: 783.99, duration: 0.5, gain: 0.035 });
          break;
        case 'dayEnd':
          tone({ freq: 659.25, freqEnd: 523.25, duration: 0.34, gain: 0.035 });
          tone({ at: 0.28, freq: 523.25, freqEnd: 392.0, duration: 0.5, gain: 0.032 });
          break;
        case 'open':
          tone({ freq: 392.0, freqEnd: 523.25, duration: 0.12, gain: 0.05, type: 'triangle' });
          break;
      }
    } catch {
      // Audio is a nice-to-have; never let it interrupt play.
    }
  }
}
