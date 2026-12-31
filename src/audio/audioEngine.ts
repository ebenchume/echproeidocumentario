/**
 * Dedicated documentary voice narration audio engine.
 * All background music and ambient sound synthesis have been removed so the
 * narrator voice plays cleanly and clearly during live playback and video export.
 */

export class DocumentaryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;
  private currentVoiceSource: AudioBufferSourceNode | null = null;
  private volume = 0.9;
  private muted = false;
  private started = false;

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

    // Dedicated voice narration bus routed straight to master output
    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = 1.35;
    this.voiceGain.connect(this.masterGain);

    this.started = true;
  }

  // Kept as a no-op for caller compatibility now that background music is removed
  public setMusicDucking(_ducked: boolean): void {
    // No background music to duck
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

  public playVoiceBuffer(
    buffer: AudioBuffer,
    onEnded?: () => void,
    options?: { deepWarmth?: boolean },
  ): void {
    if (!this.ctx) this.start();
    if (!this.ctx || !this.voiceGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.stopVoice();

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    if (options?.deepWarmth) {
      const lowShelf = this.ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 140;
      lowShelf.gain.value = 4.2;

      const gentleCut = this.ctx.createBiquadFilter();
      gentleCut.type = 'peaking';
      gentleCut.frequency.value = 3400;
      gentleCut.Q.value = 1.0;
      gentleCut.gain.value = -1.5;

      source.connect(lowShelf);
      lowShelf.connect(gentleCut);
      gentleCut.connect(this.voiceGain);
    } else {
      source.connect(this.voiceGain);
    }

    this.currentVoiceSource = source;

    source.onended = () => {
      if (this.currentVoiceSource === source) {
        this.currentVoiceSource = null;
        onEnded?.();
      }
    };

    try {
      source.start(0);
    } catch {
      this.currentVoiceSource = null;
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
  }

  public isVoicePlaying(): boolean {
    return this.currentVoiceSource !== null;
  }

  // Kept as a no-op for caller compatibility now that chapter music is removed
  public setChapter(_chapterId: number): void {
    // No background music per chapter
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
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.destNode = null;
  }
}
