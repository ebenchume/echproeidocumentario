import { DOCUMENTARY_CHAPTERS } from '../data/documentaryData';
import { getLocalizedChapterText, type LanguageCode } from '../data/i18n';
import type { DocumentaryAudioEngine } from './audioEngine';

export type NarratorVoice = 'Charon' | 'Kore';

export interface NarrationCueItem {
  chapterId: number;
  cueIndex: number;
  text: string;
}

/**
 * Fetches, caches, prefetches, and plays studio-quality documentary voice narration
 * via `/api/tts` (server-side Gemini TTS). Audio plays directly through
 * DocumentaryAudioEngine's shared Web Audio graph so music ducks smoothly and
 * exported MP4/WebM videos automatically capture the narrator's voice.
 */
export class NarrationPlayer {
  private bufferCache = new Map<string, AudioBuffer>();
  private rawCache = new Map<string, ArrayBuffer>();
  private inFlight = new Map<string, Promise<ArrayBuffer>>();
  private activeToken = 0;
  private lastPlayedKey: string | null = null;
  private statusCallback: ((state: 'idle' | 'loading' | 'speaking' | 'error', msg?: string) => void) | null = null;

  public onStatus(cb: (state: 'idle' | 'loading' | 'speaking' | 'error', msg?: string) => void): void {
    this.statusCallback = cb;
  }

  private cacheKey(lang: LanguageCode, voice: NarratorVoice, text: string): string {
    return `${lang}::${voice}::${text}`;
  }

  public async fetchRawWav(
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
  ): Promise<ArrayBuffer> {
    const key = this.cacheKey(lang, voice, text);
    const cached = this.rawCache.get(key);
    if (cached) return cached;

    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, voice }),
    })
      .then(async (res) => {
        if (!res.ok) {
          let errText = `Narration failed (${res.status})`;
          try {
            const json = (await res.json()) as { error?: string };
            if (json.error) errText = json.error;
          } catch {
            // Keep default message
          }
          throw new Error(errText);
        }
        const buf = await res.arrayBuffer();
        this.rawCache.set(key, buf);
        return buf;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, p);
    return p;
  }

  private async getDecodedBuffer(
    audioEngine: DocumentaryAudioEngine,
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
  ): Promise<AudioBuffer | null> {
    const key = this.cacheKey(lang, voice, text);
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const raw = await this.fetchRawWav(text, lang, voice);
    const decoded = await audioEngine.decodeAudio(raw);
    if (decoded) {
      this.bufferCache.set(key, decoded);
    }
    return decoded;
  }

  public getNextCue(chapterId: number, cueIndex: number, lang: LanguageCode): NarrationCueItem | null {
    const chIdx = DOCUMENTARY_CHAPTERS.findIndex((c) => c.id === chapterId);
    if (chIdx < 0) return null;
    const ch = DOCUMENTARY_CHAPTERS[chIdx];
    const loc = getLocalizedChapterText(ch.id, lang);

    if (cueIndex + 1 < loc.narration.length) {
      return { chapterId: ch.id, cueIndex: cueIndex + 1, text: loc.narration[cueIndex + 1].text };
    }
    const nextCh = DOCUMENTARY_CHAPTERS[chIdx + 1];
    if (!nextCh) return null;
    const nextLoc = getLocalizedChapterText(nextCh.id, lang);
    const firstText = nextLoc.narration[0]?.text;
    if (!firstText) return null;
    return { chapterId: nextCh.id, cueIndex: 0, text: firstText };
  }

  public prefetch(text: string, lang: LanguageCode, voice: NarratorVoice): void {
    const key = this.cacheKey(lang, voice, text);
    if (this.rawCache.has(key) || this.inFlight.has(key)) return;
    void this.fetchRawWav(text, lang, voice).catch(() => {
      // Silent prefetch miss; real errors surface when playing
    });
  }

  public prefetchOpening(lang: LanguageCode, voice: NarratorVoice): void {
    const ch1 = getLocalizedChapterText(1, lang);
    if (ch1.narration[0]) this.prefetch(ch1.narration[0].text, lang, voice);
    if (ch1.narration[1]) this.prefetch(ch1.narration[1].text, lang, voice);
    const ch2 = getLocalizedChapterText(2, lang);
    if (ch2.narration[0]) this.prefetch(ch2.narration[0].text, lang, voice);
  }

  public async playCue(
    audioEngine: DocumentaryAudioEngine,
    chapterId: number,
    cueIndex: number,
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
  ): Promise<void> {
    const cueId = `${lang}::${voice}::${chapterId}::${cueIndex}`;
    if (this.lastPlayedKey === cueId) return;
    this.lastPlayedKey = cueId;

    const myToken = ++this.activeToken;
    audioEngine.stopVoice();
    this.statusCallback?.('loading');

    // Warm up the next cue immediately while this cue loads/speaks
    const next = this.getNextCue(chapterId, cueIndex, lang);
    if (next) {
      this.prefetch(next.text, lang, voice);
    }

    try {
      const buffer = await this.getDecodedBuffer(audioEngine, text, lang, voice);
      if (myToken !== this.activeToken) return;
      if (!buffer) {
        this.statusCallback?.('error', 'Could not decode narration audio.');
        return;
      }

      this.statusCallback?.('speaking');
      audioEngine.playVoiceBuffer(buffer, () => {
        if (myToken === this.activeToken) {
          this.statusCallback?.('idle');
        }
      });
    } catch (err) {
      if (myToken !== this.activeToken) return;
      const message = err instanceof Error ? err.message : 'Unable to generate narration voice.';
      this.statusCallback?.('error', message);
    }
  }

  public resetPlayback(audioEngine: DocumentaryAudioEngine | null): void {
    this.activeToken++;
    this.lastPlayedKey = null;
    audioEngine?.stopVoice();
    this.statusCallback?.('idle');
  }

  public clearLastCue(): void {
    this.lastPlayedKey = null;
  }

  public getDecodedIfCached(text: string, lang: LanguageCode, voice: NarratorVoice): AudioBuffer | undefined {
    return this.bufferCache.get(this.cacheKey(lang, voice, text));
  }
}
