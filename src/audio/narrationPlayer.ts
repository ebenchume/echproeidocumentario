import { DOCUMENTARY_CHAPTERS } from '../data/documentaryData';
import { getLocalizedChapterText, type LanguageCode } from '../data/i18n';
import type { DocumentaryAudioEngine } from './audioEngine';

import { getCustomVoice } from './customVoiceStore';

export type NarratorVoice = 'Fenrir' | 'Charon' | 'Kore';

export interface NarrationCueItem {
  chapterId: number;
  cueIndex: number;
  text: string;
}

export interface PlayCueOptions {
  allowBrowserSpeech?: boolean;
}

const MALE_VOICE_HINTS = [
  'duarte',
  'antônio',
  'antonio',
  'tiago',
  'daniel',
  'felipe',
  'lucas',
  'ricardo',
  'paulo',
  'carlos',
  'jorge',
  'mateus',
  'david',
  'mark',
  'george',
  'james',
  'oliver',
  'guy',
  'male',
  'christopher',
  'eric',
];

const FEMALE_VOICE_HINTS = [
  'raquel',
  'fernanda',
  'francisca',
  'luciana',
  'joana',
  'catarina',
  'inês',
  'ines',
  'maria',
  'camila',
  'vitória',
  'vitoria',
  'leticia',
  'samantha',
  'karen',
  'moira',
  'tessa',
  'aria',
  'jenny',
  'zira',
  'female',
];

function scoreVoice(v: SpeechSynthesisVoice, lang: LanguageCode, preferred: NarratorVoice): number {
  const vl = (v.lang || '').toLowerCase();
  const vn = (v.name || '').toLowerCase();

  let score = 0;
  if (lang === 'en') {
    if (vl === 'en-za' || vl === 'en-gb') score += 46;
    else if (vl === 'en-us') score += 40;
    else if (vl.startsWith('en-')) score += 30;
    else return -1;
  } else {
    // Prioritize Mozambican Portuguese, then Lusophone African / European Portuguese, then pt-BR
    if (vl === 'pt-mz') score += 80;
    else if (vl === 'pt-ao') score += 64;
    else if (vl === 'pt-pt') score += 52;
    else if (vl === 'pt-br') score += 40;
    else if (vl.startsWith('pt')) score += 35;
    else return -1;
  }

  // Strongly favor neural / natural human voices over older robotic system voices
  if (vn.includes('natural') || vn.includes('neural') || vn.includes('online') || vn.includes('wavenet')) {
    score += 36;
  }
  if (vn.includes('enhanced') || vn.includes('premium') || vn.includes('siri')) {
    score += 24;
  }
  if (vn.includes('google') || vn.includes('microsoft') || vn.includes('apple')) {
    score += 12;
  }
  if (vn.includes('espeak') || vn.includes('compact') || vn.includes('eloquence')) {
    score -= 30;
  }

  const hints = preferred === 'Kore' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;
  if (hints.some((h) => vn.includes(h))) score += 18;

  return score;
}

function pickBestSpeechVoice(lang: LanguageCode, preferred: NarratorVoice): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v, lang, preferred);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

/**
 * Fetches, caches, prefetches, and plays documentary voice narration.
 * - Uses `/api/tts` (server-side Gemini TTS) when reachable and within quota so
 *   both live playback and exported MP4/WebM videos receive studio WAV narration.
 * - Automatically and seamlessly falls back to the browser's built-in Web Speech
 *   narrator if `/api/tts` is unavailable (e.g. HTTP 404 on static preview hosts,
 *   HTTP 429 free-tier daily quota, or HTTP 503), remembering the fallback for
 *   the session so narration flows smoothly from Chapter 1 to Chapter 7 with zero
 *   errors or jarring mid-chapter interruptions.
 */
export class NarrationPlayer {
  private bufferCache = new Map<string, AudioBuffer>();
  private customBufferCache = new Map<string, AudioBuffer>();
  private rawCache = new Map<string, ArrayBuffer>();
  private inFlight = new Map<string, Promise<ArrayBuffer>>();
  private activeToken = 0;
  private lastPlayedKey: string | null = null;
  private cloudUnavailable = false;
  private cloudProbeDone = false;
  private statusCallback:
    | ((state: 'idle' | 'loading' | 'speaking' | 'error', msg?: string) => void)
    | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Warm up voice list in Chromium/Safari
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    }
  }

  public onStatus(
    cb: (state: 'idle' | 'loading' | 'speaking' | 'error', msg?: string) => void,
  ): void {
    this.statusCallback = cb;
  }

  private cacheKey(
    lang: LanguageCode,
    voice: NarratorVoice,
    text: string,
    mode: 'documentary' | 'story' = 'documentary',
  ): string {
    return `${mode}::${lang}::${voice}::${text}`;
  }

  private async ensureCloudProbed(): Promise<boolean> {
    if (this.cloudUnavailable) return false;
    if (this.cloudProbeDone) return !this.cloudUnavailable;
    this.cloudProbeDone = true;
    try {
      const res = await fetch('/api/tts/health', { method: 'GET' });
      if (!res.ok) {
        this.cloudUnavailable = true;
        return false;
      }
      const data = (await res.json()) as { configured?: boolean; available?: boolean };
      if (!data.configured || data.available === false) {
        this.cloudUnavailable = true;
        return false;
      }
      return true;
    } catch {
      this.cloudUnavailable = true;
      return false;
    }
  }

  public async fetchRawWav(
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
    mode: 'documentary' | 'story' = 'documentary',
  ): Promise<ArrayBuffer> {
    const key = this.cacheKey(lang, voice, text, mode);
    const cached = this.rawCache.get(key);
    if (cached) return cached;

    if (this.cloudUnavailable) {
      throw new Error('CLOUD_TTS_UNAVAILABLE');
    }

    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, voice, mode }),
    })
      .then(async (res) => {
        if (!res.ok) {
          // Remember persistent unavailability (static host 404, quota 429, missing key 503)
          if (res.status === 404 || res.status === 429 || res.status === 503 || res.status === 403) {
            this.cloudUnavailable = true;
          }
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
    mode: 'documentary' | 'story' = 'documentary',
  ): Promise<AudioBuffer | null> {
    const key = this.cacheKey(lang, voice, text, mode);
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const raw = await this.fetchRawWav(text, lang, voice, mode);
    const decoded = await audioEngine.decodeAudio(raw);
    if (decoded) {
      this.bufferCache.set(key, decoded);
    }
    return decoded;
  }

  private speakWithBrowser(
    audioEngine: DocumentaryAudioEngine,
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
    token: number,
  ): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const selectedVoice = pickBestSpeechVoice(lang, voice);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = lang === 'en' ? 'en-US' : 'pt-PT';
      }

      // Natural human storytelling pace; deeper bass pitch for Fenrir male voice
      const isStory = text.length > 220 || lang === 'pt';
      utterance.rate =
        voice === 'Fenrir'
          ? lang === 'gto'
            ? 0.87
            : isStory
              ? 0.91
              : 0.9
          : lang === 'gto'
            ? 0.9
            : isStory
              ? 0.96
              : 0.95;
      utterance.pitch = voice === 'Fenrir' ? 0.84 : voice === 'Charon' ? 0.95 : 1.01;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        if (token !== this.activeToken) return;
        audioEngine.setMusicDucking(true);
        this.statusCallback?.('speaking');
      };
      utterance.onend = () => {
        if (token !== this.activeToken) return;
        audioEngine.setMusicDucking(false);
        this.statusCallback?.('idle');
      };
      utterance.onerror = () => {
        if (token !== this.activeToken) return;
        audioEngine.setMusicDucking(false);
        this.statusCallback?.('idle');
      };

      audioEngine.setMusicDucking(true);
      this.statusCallback?.('speaking');
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore resume errors on browsers that don't require it
      }
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      audioEngine.setMusicDucking(false);
      return false;
    }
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

  public prefetch(
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
    mode: 'documentary' | 'story' = 'documentary',
  ): void {
    if (this.cloudUnavailable) return;
    const key = this.cacheKey(lang, voice, text, mode);
    if (this.rawCache.has(key) || this.inFlight.has(key)) return;
    void this.fetchRawWav(text, lang, voice, mode).catch(() => {
      // Automatically switches to browser speech narrator on persistent unavailability
    });
  }

  public prefetchOpening(_lang: LanguageCode, _voice: NarratorVoice): void {
    // Only run zero-quota health check on mount; avoid burning daily free-tier TTS quota before playback.
    void this.ensureCloudProbed();
  }

  public async playCue(
    audioEngine: DocumentaryAudioEngine,
    chapterId: number,
    cueIndex: number,
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
    opts?: PlayCueOptions,
  ): Promise<void> {
    const allowBrowser = opts?.allowBrowserSpeech !== false;
    const cueId = `${lang}::${voice}::${chapterId}::${cueIndex}`;
    if (this.lastPlayedKey === cueId) return;
    this.lastPlayedKey = cueId;

    const myToken = ++this.activeToken;
    this.stopBrowserSpeech();
    audioEngine.stopVoice();

    // 1. User's own recorded or uploaded voice takes priority over AI/browser TTS
    const customCacheId = `custom::${lang}::${chapterId}::${cueIndex}`;
    let customBuffer = this.customBufferCache.get(customCacheId) ?? null;
    if (!customBuffer) {
      const rec = await getCustomVoice(lang, chapterId, cueIndex);
      if (myToken !== this.activeToken) return;
      if (rec?.blob) {
        const ab = await rec.blob.arrayBuffer();
        const decodedCustom = await audioEngine.decodeAudio(ab);
        if (myToken !== this.activeToken) return;
        if (decodedCustom) {
          this.customBufferCache.set(customCacheId, decodedCustom);
          customBuffer = decodedCustom;
        }
      }
    }
    if (customBuffer) {
      this.statusCallback?.('speaking');
      audioEngine.playVoiceBuffer(customBuffer, () => {
        if (myToken === this.activeToken) {
          this.statusCallback?.('idle');
        }
      });
      return;
    }

    // 2. If cloud TTS was already detected unavailable (404/429/503), go straight
    // to the smooth, cohesive browser narrator voice with zero delay or errors.
    if (this.cloudUnavailable) {
      if (allowBrowser) {
        const started = this.speakWithBrowser(audioEngine, text, lang, voice, myToken);
        if (!started) this.statusCallback?.('idle');
      } else {
        this.statusCallback?.('idle');
      }
      return;
    }

    this.statusCallback?.('loading');

    const cloudOk = await this.ensureCloudProbed();
    if (myToken !== this.activeToken) return;
    if (!cloudOk) {
      if (allowBrowser) {
        this.speakWithBrowser(audioEngine, text, lang, voice, myToken);
      } else {
        this.statusCallback?.('idle');
      }
      return;
    }

    const mode: 'documentary' | 'story' = chapterId >= 13 ? 'story' : 'documentary';

    // Warm up the next cue immediately while this cue loads/speaks
    const next = this.getNextCue(chapterId, cueIndex, lang);
    if (next) {
      this.prefetch(next.text, lang, voice, next.chapterId >= 13 ? 'story' : 'documentary');
    }

    try {
      const buffer = await this.getDecodedBuffer(audioEngine, text, lang, voice, mode);
      if (myToken !== this.activeToken) return;
      if (!buffer) {
        if (allowBrowser) {
          this.speakWithBrowser(audioEngine, text, lang, voice, myToken);
        } else {
          this.statusCallback?.('idle');
        }
        return;
      }

      this.statusCallback?.('speaking');
      audioEngine.playVoiceBuffer(
        buffer,
        () => {
          if (myToken === this.activeToken) {
            this.statusCallback?.('idle');
          }
        },
        { deepWarmth: voice === 'Fenrir' },
      );
    } catch {
      if (myToken !== this.activeToken) return;
      if (allowBrowser) {
        const started = this.speakWithBrowser(audioEngine, text, lang, voice, myToken);
        if (!started) {
          this.statusCallback?.('idle');
        }
      } else {
        this.statusCallback?.('idle');
      }
    }
  }

  private stopBrowserSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  public resetPlayback(audioEngine: DocumentaryAudioEngine | null): void {
    this.activeToken++;
    this.lastPlayedKey = null;
    this.stopBrowserSpeech();
    audioEngine?.stopVoice();
    this.statusCallback?.('idle');
  }

  public clearLastCue(): void {
    this.lastPlayedKey = null;
  }

  public invalidateCustomVoice(lang: LanguageCode, chapterId: number, cueIndex: number): void {
    this.customBufferCache.delete(`custom::${lang}::${chapterId}::${cueIndex}`);
    this.lastPlayedKey = null;
  }

  public getDecodedIfCached(
    text: string,
    lang: LanguageCode,
    voice: NarratorVoice,
  ): AudioBuffer | undefined {
    return this.bufferCache.get(this.cacheKey(lang, voice, text));
  }
}
