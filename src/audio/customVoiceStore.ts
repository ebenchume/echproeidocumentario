import type { LanguageCode } from '../data/i18n';

export interface CustomVoiceRecord {
  key: string;
  lang: LanguageCode;
  chapterId: number;
  cueIndex: number;
  mimeType: string;
  durationSec: number;
  fileName?: string;
  updatedAt: number;
  blob: Blob;
}

const DB_NAME = 'maxixe-custom-voices';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

export function buildVoiceKey(lang: LanguageCode, chapterId: number, cueIndex: number): string {
  return `${lang}::${chapterId}::${cueIndex}`;
}

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open voice database'));
  });
}

export async function saveCustomVoice(record: Omit<CustomVoiceRecord, 'key' | 'updatedAt'>): Promise<CustomVoiceRecord> {
  const db = await openVoiceDb();
  const full: CustomVoiceRecord = {
    ...record,
    key: buildVoiceKey(record.lang, record.chapterId, record.cueIndex),
    updatedAt: Date.now(),
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(full);
    tx.oncomplete = () => {
      db.close();
      resolve(full);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save recording'));
    };
  });
}

export async function getCustomVoice(
  lang: LanguageCode,
  chapterId: number,
  cueIndex: number,
): Promise<CustomVoiceRecord | null> {
  try {
    const db = await openVoiceDb();
    const key = buildVoiceKey(lang, chapterId, cueIndex);
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as CustomVoiceRecord | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteCustomVoice(
  lang: LanguageCode,
  chapterId: number,
  cueIndex: number,
): Promise<void> {
  const db = await openVoiceDb();
  const key = buildVoiceKey(lang, chapterId, cueIndex);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete recording'));
    };
  });
}

export async function listCustomVoiceKeys(lang?: LanguageCode): Promise<Set<string>> {
  try {
    const db = await openVoiceDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => {
        db.close();
        const keys = (req.result as string[]) ?? [];
        const filtered = lang ? keys.filter((k) => k.startsWith(`${lang}::`)) : keys;
        resolve(new Set(filtered));
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return new Set();
  }
}

export async function countAllCustomVoices(): Promise<number> {
  try {
    const db = await openVoiceDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => {
        db.close();
        resolve(Number(req.result) || 0);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return 0;
  }
}

export function measureAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(blob);
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    const cleanup = () => {
      audio.src = '';
      URL.revokeObjectURL(url);
    };
    audio.onloadedmetadata = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      cleanup();
      resolve(dur);
    };
    audio.onerror = () => {
      cleanup();
      resolve(0);
    };
    audio.src = url;
  });
}
