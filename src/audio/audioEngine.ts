/**
 * Procedural Web Audio soundtrack & coastal ambience engine:
 * - Warm Indian Ocean surf (filtered brown/pink noise modulated by swell LFO)
 * - Occasional distant coastal seabird calls
 * - Inspirational African orchestral string pad evolving across chapters
 * - Traditional Mozambican timbila/marimba pentatonic harmonic motifs
 * - Soft earthy hand-drum pulse entering during settled historical eras
 * - Dedicated voice narration bus with automatic music ducking
 * - Master MediaStream output capturing BOTH music and narrator voice for video export
 */

const PENTATONIC_D = [
  146.83, // D3
  164.81, // E3
  185.0, // F#3
  220.0, // A3
  246.94, // B3
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  440.0, // A4
  493.88, // B4
  587.33, // D5
];

const CHAPTER_CHORDS: Record<number, number[]> = {
  1: [73.42, 110.0, 146.83, 220.0], // open ancient D fifths
  2: [73.42, 110.0, 164.81, 246.94], // coastal open sus2
  3: [98.0, 146.83, 185.0, 293.66], // warm G major/D grounded
  4: [146.83, 185.0, 220.0, 293.66], // bright Bitonga & timbila D major
  5: [110.0, 164.81, 220.0, 329.63], // soaring A5 trade winds
  6: [123.47, 185.0, 220.0, 293.66], // reflective B minor 7
  7: [98.0, 146.83, 196.0, 293.66], // misty dawn Maxixe Velha G
  8: [110.0, 146.83, 220.0, 329.63], // lively crossing A sus4
  9: [146.83, 185.0, 220.0, 369.99], // uplifting 1975 independence D maj7
  10: [98.0, 146.83, 220.0, 369.99], // rising transformative EN1 swell
  11: [146.83, 185.0, 220.0, 293.66], // warm golden Marginal D major
  12: [146.83, 220.0, 293.66, 369.99], // radiant soaring future finale
};

export class DocumentaryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;
  private oceanGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private currentVoiceSource: AudioBufferSourceNode | null = null;
  private stepTimer: number | null = null;
  private birdTimer: number | null = null;
  private stepCount = 0;
  private currentChapter = 7;
  private volume = 0.72;
  private muted = false;
  private started = false;
  private musicDucked = false;

  public start(): void {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);

    if (typeof this.ctx.createMediaStreamDestination === 'function') {
      this.destNode = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.destNode);
    }

    // Separate music & voice buses so music ducks cleanly beneath narration
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicDucked ? 0.34 : 1.0;
    this.musicGain.connect(this.masterGain);

    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = 1.25;
    this.voiceGain.connect(this.masterGain);

    this.setupOceanAmbience();
    this.setupOrchestralPad();
    this.startRhythmLoop();
    this.scheduleNextBird();
    this.started = true;
  }

  private setupOceanAmbience(): void {
    if (!this.ctx || !this.musicGain) return;
    const len = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    // Gentle wave swell LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = 0.22;

    source.connect(filter);
    filter.connect(this.oceanGain);
    this.oceanGain.connect(this.musicGain);
    source.start();
  }

  private setupOrchestralPad(): void {
    if (!this.ctx || !this.musicGain) return;
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 620;
    this.padFilter.Q.value = 1.1;

    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.12;

    const freqs = CHAPTER_CHORDS[this.currentChapter] || CHAPTER_CHORDS[7];
    this.padOscs = freqs.map((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4.5;
      const og = this.ctx!.createGain();
      og.gain.value = idx === 0 ? 0.34 : 0.16;
      osc.connect(og);
      og.connect(this.padFilter!);
      osc.start();
      return osc;
    });

    this.padFilter.connect(this.padGain);
    this.padGain.connect(this.musicGain);
  }

  private playTimbilaNote(freq: number, velocity = 0.12): void {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    // Woody resonator overtone
    const harm = this.ctx.createOscillator();
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2.0, t);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(velocity, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.92);

    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.001, t);
    hg.gain.exponentialRampToValueAtTime(velocity * 0.25, t + 0.008);
    hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);

    osc.connect(g);
    harm.connect(hg);
    hg.connect(g);
    g.connect(this.musicGain);

    osc.start(t);
    harm.start(t);
    osc.stop(t + 1.0);
    harm.stop(t + 0.3);
  }

  private playSoftDrum(low = true): void {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(low ? 115 : 178, t);
    osc.frequency.exponentialRampToValueAtTime(low ? 48 : 88, t + 0.18);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(low ? 0.16 : 0.075, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  private startRhythmLoop(): void {
    const motif = [0, 2, 4, 5, 4, 2, 7, 5, 3, 5, 6, 8, 7, 5, 4, 2];
    this.stepTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
      const idx = this.stepCount % motif.length;
      const ch = this.currentChapter;

      // Sparse ancient resonance in Ch.1-2, fuller Mozambican timbila groove in Ch.3-12
      if (ch <= 2) {
        if (idx % 4 === 0) {
          this.playTimbilaNote(PENTATONIC_D[motif[idx] % 6], 0.075);
        }
      } else {
        if (idx % 2 === 0 || ((ch === 4 || ch >= 9) && idx % 3 === 0)) {
          const noteIdx = (motif[idx] + (ch >= 11 ? 2 : 0)) % PENTATONIC_D.length;
          this.playTimbilaNote(PENTATONIC_D[noteIdx], ch >= 9 || ch === 4 ? 0.11 : 0.09);
        }
        // Subtle earthy hand-drum rhythm from Bantu era onward
        if (idx % 4 === 0) {
          this.playSoftDrum(true);
        } else if (idx % 4 === 2 && ch >= 3) {
          this.playSoftDrum(false);
        }
      }
      this.stepCount++;
    }, 440);
  }

  private scheduleNextBird(): void {
    const delay = 4800 + Math.random() * 6800;
    this.birdTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && !this.muted && this.musicGain) {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const base = 1850 + Math.random() * 650;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.24, t + 0.14);
        osc.frequency.exponentialRampToValueAtTime(base * 0.88, t + 0.34);

        g.gain.setValueAtTime(0.0005, t);
        g.gain.exponentialRampToValueAtTime(0.022, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.38);

        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.42);
      }
      this.scheduleNextBird();
    }, delay);
  }

  public setMusicDucking(ducked: boolean): void {
    this.musicDucked = ducked;
    if (this.musicGain && this.ctx) {
      const target = ducked ? 0.34 : 1.0;
      const tc = ducked ? 0.18 : 0.6;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, tc);
    }
  }

  public async decodeAudio(data: ArrayBuffer): Promise<AudioBuffer | null> {
    if (!this.ctx) {
      this.start();
    }
    if (!this.ctx) return null;
    try {
      return await this.ctx.decodeAudioData(data.slice(0));
    } catch {
      return null;
    }
  }

  public playVoiceBuffer(buffer: AudioBuffer, onEnded?: () => void): void {
    if (!this.ctx) this.start();
    if (!this.ctx || !this.voiceGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.stopVoice();

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.voiceGain);
    this.currentVoiceSource = source;
    this.setMusicDucking(true);

    source.onended = () => {
      if (this.currentVoiceSource === source) {
        this.currentVoiceSource = null;
        this.setMusicDucking(false);
        onEnded?.();
      }
    };

    try {
      source.start(0);
    } catch {
      this.currentVoiceSource = null;
      this.setMusicDucking(false);
    }
  }

  public stopVoice(): void {
    if (this.currentVoiceSource) {
      const src = this.currentVoiceSource;
      this.currentVoiceSource = null;
      src.onended = null;
      try {
        src.stop();
      } catch {
        // Already stopped
      }
    }
    this.setMusicDucking(false);
  }

  public isVoicePlaying(): boolean {
    return this.currentVoiceSource !== null;
  }

  public setChapter(chapterId: number): void {
    if (chapterId === this.currentChapter) return;
    this.currentChapter = chapterId;
    if (!this.ctx || !this.padFilter) return;
    const t = this.ctx.currentTime;
    const freqs = CHAPTER_CHORDS[chapterId] || CHAPTER_CHORDS[7];
    this.padOscs.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(freqs[i % freqs.length], t, 1.15);
    });
    const brightness =
      chapterId >= 11 ? 1020 : chapterId >= 9 ? 900 : chapterId === 4 || chapterId === 5 ? 780 : 600;
    this.padFilter.frequency.setTargetAtTime(brightness, t, 1.2);
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public pause(): void {
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public resume(): void {
    if (!this.started) {
      this.start();
      return;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public getAudioStream(): MediaStream | null {
    return this.destNode?.stream ?? null;
  }

  public dispose(): void {
    this.stopVoice();
    if (this.stepTimer !== null) clearInterval(this.stepTimer);
    if (this.birdTimer !== null) clearTimeout(this.birdTimer);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.destNode = null;
  }
}
