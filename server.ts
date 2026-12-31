import 'dotenv/config';
import express from 'express';
import fs from 'fs';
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

const ALLOWED_LANGS = new Set<AllowedLang>(['pt', 'en', 'gto']);
const ALLOWED_VOICES = new Set<AllowedVoice>(['Charon', 'Kore', 'Fenrir', 'Zephyr']);

const LANGUAGE_BCP47: Record<AllowedLang, string> = {
  pt: 'pt-PT',
  en: 'en-US',
  gto: 'pt-PT',
};

const NARRATION_STYLE: Record<AllowedLang, string> = {
  pt: 'Warm, deep, dignified National Geographic documentary narrator speaking clear Mozambican/European Portuguese. Calm, reverent, unhurried cinematic storytelling with gentle warmth and natural pauses.',
  en: 'Warm, deep, dignified National Geographic documentary narrator. Calm, reverent, unhurried cinematic storytelling with resonant clear diction and natural pauses.',
  gto: 'Warm, respectful, dignified African documentary narrator gently reading Gitonga (Bantu language of Inhambane, Mozambique). Speak each syllable clearly and warmly at a calm, unhurried cinematic pace.',
};

// Bounded in-memory WAV cache so replays, seeks, and video exports stay instant.
const MAX_CACHE_ENTRIES = 120;
const ttsCache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();
let quotaCooldownUntil = 0;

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

function setCacheEntry(key: string, wav: Buffer): void {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  }
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, wav);
}

async function synthesizeSpeechWav(
  text: string,
  lang: AllowedLang,
  voice: AllowedVoice,
): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: NARRATION_STYLE[lang],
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

      if (!rawText || rawText.length > 500) {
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
      const cacheKey = `${lang}::${voice}::${rawText}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('X-TTS-Cache', 'HIT');
        res.send(cached);
        return;
      }

      let pending = inFlight.get(cacheKey);
      if (!pending) {
        pending = synthesizeSpeechWav(rawText, lang, voice).finally(() => {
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
