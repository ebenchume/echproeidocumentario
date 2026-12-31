import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type AllowedLang = 'pt' | 'en' | 'gto';
type AllowedVoice = 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
type NarrationMode = 'documentary' | 'story';

const ALLOWED_LANGS = new Set<AllowedLang>(['pt', 'en', 'gto']);
const ALLOWED_VOICES = new Set<AllowedVoice>(['Charon', 'Kore', 'Fenrir', 'Zephyr']);

const LANGUAGE_BCP47: Record<AllowedLang, string> = {
  pt: 'pt-PT',
  en: 'en-US',
  gto: 'pt-PT',
};

const NARRATION_STYLE: Record<NarrationMode, Record<AllowedLang, string>> = {
  documentary: {
    pt: 'Authentic Mozambican Portuguese accent (Maputo and Inhambane coastal Portuguese). Realistic, warm, deeply human documentary storyteller—never robotic, never stiff or mechanical. Clear open vowels, gentle melodic southern Mozambican cadence, natural subtle breathing, dignified emotional warmth, and unhurried cinematic pauses.',
    en: 'Warm, natural Mozambican-accented English documentary storyteller. Deeply human, resonant, calm, and unhurried cinematic pacing with gentle emotional warmth and natural breathing—never robotic.',
    gto: 'Authentic Mozambican storyteller from Inhambane Province speaking Gitonga (Bantu language of Maxixe) with warm open vowels, gentle natural rhythm, human breathing, and respectful calm dignity—never robotic.',
  },
  story: {
    pt: 'Authentic Mozambican Portuguese accent (Inhambane / Maxixe coastal voice). Intimate, heartfelt, deeply human first-person storyteller recounting a real lived memory around the hearth at night. Realistic vocal texture, soft natural breaths, subtle emotion, vulnerability, and conversational warmth—never robotic or announcer-like.',
    en: 'Warm, intimate Mozambican storyteller recounting a deeply personal lived memory in first person at night. Soft natural breathing, genuine emotion, and calm conversational warmth—never robotic.',
    gto: 'Authentic warm Mozambican storyteller from Maxixe recounting a deeply personal memory in first person. Natural breathing, gentle rhythm, heartfelt emotional warmth—never robotic.',
  },
};

// Bounded in-memory + persistent tmp disk WAV cache so replays, seeks, and video exports
// serve the exact realistic Mozambican narration instantly with zero extra quota spend.
const MAX_CACHE_ENTRIES = 160;
const ttsCache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'maxixe-tts-cache-v2');
let quotaCooldownUntil = 0;

try {
  fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
} catch {
  // Ignore if tmp dir cannot be created
}

function getDiskCachePath(key: string): string {
  const hash = crypto.createHash('sha256').update(key).digest('hex');
  return path.join(DISK_CACHE_DIR, `${hash}.wav`);
}

function readCachedWav(key: string): Buffer | null {
  const mem = ttsCache.get(key);
  if (mem) return mem;
  try {
    const filePath = getDiskCachePath(key);
    if (fs.existsSync(filePath)) {
      const wav = fs.readFileSync(filePath);
      if (wav.length > 44) {
        setCacheEntry(key, wav, false);
        return wav;
      }
    }
  } catch {
    // Ignore read errors
  }
  return null;
}

function parseRetryAfterMs(msg: string): number {
  const match = msg.match(/retry in\s+(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?/i);
  if (match) {
    const h = Number(match[1] || 0);
    const m = Number(match[2] || 0);
    const s = Number(match[3] || 0);
    const totalMs = (h * 3600 + m * 60 + s) * 1000;
    if (totalMs > 0) return totalMs;
  }
  return 15 * 60 * 1000; // Default 15 min cooldown on rate limit
}

function setCacheEntry(key: string, wav: Buffer, persist = true): void {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  }
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, wav);
  if (persist) {
    try {
      fs.writeFileSync(getDiskCachePath(key), wav);
    } catch {
      // Non-fatal disk cache write failure
    }
  }
}

function buildVoiceStyle(mode: NarrationMode, lang: AllowedLang, voice: AllowedVoice): string {
  const base = NARRATION_STYLE[mode][lang];
  if (voice === 'Fenrir') {
    return `Deep, resonant, low-pitched bass-baritone male voice with rich chest resonance, calm cinematic gravitas, and warm human breath. ${base}`;
  }
  if (voice === 'Charon') {
    return `Warm, steady mid-baritone male narrator voice. ${base}`;
  }
  return base;
}

async function synthesizeWithExpressiveModel(
  text: string,
  lang: AllowedLang,
  voice: AllowedVoice,
  mode: NarrationMode,
): Promise<Buffer> {
  const style = buildVoiceStyle(mode, lang, voice);
  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            speaker: 'Narrador',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: {
        speakers: [
          {
            speaker: 'Narrador',
            voice,
          },
        ],
      },
    },
    store: false,
  });

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error('Expressive TTS model returned no audio data.');
  }
  return Buffer.from(base64Audio, 'base64');
}

async function synthesizeWithLiteModel(
  text: string,
  lang: AllowedLang,
  voice: AllowedVoice,
  mode: NarrationMode,
): Promise<Buffer> {
  const style = buildVoiceStyle(mode, lang, voice);
  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: LANGUAGE_BCP47[lang],
          voice,
        },
      ],
    },
    store: false,
  });

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error('TTS model returned no audio data.');
  }
  return Buffer.from(base64Audio, 'base64');
}

async function synthesizeSpeechWav(
  text: string,
  lang: AllowedLang,
  voice: AllowedVoice,
  mode: NarrationMode,
): Promise<Buffer> {
  // Primary: flagship expressive gemini-3.8-flash-tts for realistic non-robotic Mozambican voice
  let lastError: unknown;
  try {
    return await synthesizeWithExpressiveModel(text, lang, voice, mode);
  } catch (err) {
    lastError = err;
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[/api/tts] Primary expressive TTS fallback to flash-lite:', msg);
  }

  // Fallback: gemini-3.8-flash-lite-tts with the same Mozambican voice direction
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await synthesizeWithLiteModel(text, lang, voice, mode);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isQuota = msg.includes('429') || msg.toLowerCase().includes('resource_exhausted');
      if (isQuota) {
        quotaCooldownUntil = Date.now() + parseRetryAfterMs(msg);
        break;
      }
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('UNAVAILABLE');
      if (attempt === 0 && isTransient) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }
  throw lastError;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/tts/health', (_req, res) => {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    const remainingMs = Math.max(0, quotaCooldownUntil - Date.now());
    res.json({
      ok: true,
      configured,
      available: configured && remainingMs === 0,
      retryAfterSec: Math.ceil(remainingMs / 1000),
    });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      if (Date.now() < quotaCooldownUntil) {
        res.status(429).json({
          error: 'TTS daily free-tier quota cooldown active.',
          fallback: 'browser',
        });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawLang = typeof req.body?.lang === 'string' ? req.body.lang : 'pt';
      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Charon';
      const rawMode = req.body?.mode === 'story' ? 'story' : 'documentary';

      if (!rawText || rawText.length > 1200) {
        res.status(400).json({ error: 'Invalid narration text length.' });
        return;
      }
      if (!ALLOWED_LANGS.has(rawLang as AllowedLang)) {
        res.status(400).json({ error: 'Unsupported narration language.' });
        return;
      }
      if (!ALLOWED_VOICES.has(rawVoice as AllowedVoice)) {
        res.status(400).json({ error: 'Unsupported narrator voice.' });
        return;
      }

      const lang = rawLang as AllowedLang;
      const voice = rawVoice as AllowedVoice;
      const mode: NarrationMode = rawMode;
      const cacheKey = `${mode}::${lang}::${voice}::${rawText}`;

      const cached = readCachedWav(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('X-TTS-Cache', 'HIT');
        res.send(cached);
        return;
      }

      let pending = inFlight.get(cacheKey);
      if (!pending) {
        pending = synthesizeSpeechWav(rawText, lang, voice, mode).finally(() => {
          inFlight.delete(cacheKey);
        });
        inFlight.set(cacheKey, pending);
      }

      const wav = await pending;
      setCacheEntry(cacheKey, wav);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.send(wav);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to synthesize narration audio.';
      const lower = message.toLowerCase();
      const isQuota = lower.includes('429') || lower.includes('resource_exhausted');
      if (isQuota) {
        quotaCooldownUntil = Math.max(quotaCooldownUntil, Date.now() + parseRetryAfterMs(message));
        console.warn('[/api/tts] Free-tier quota reached; switching clients to browser narrator until cooldown expires.');
      } else {
        console.error('[/api/tts] Error:', message);
      }
      const status = isQuota
        ? 429
        : lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')
          ? 403
          : 502;
      res.status(status).json({ error: message, fallback: isQuota ? 'browser' : undefined });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maxixe documentary server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
