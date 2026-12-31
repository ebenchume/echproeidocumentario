import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Mic,
  Play,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DOCUMENTARY_CHAPTERS, formatTimecode } from '../data/documentaryData';
import {
  getLocalizedChapterText,
  UI_STRINGS,
  type LanguageCode,
} from '../data/i18n';
import {
  buildVoiceKey,
  deleteCustomVoice,
  getCustomVoice,
  listCustomVoiceKeys,
  measureAudioDuration,
  saveCustomVoice,
  type CustomVoiceRecord,
} from '../audio/customVoiceStore';

interface VoiceRecorderModalProps {
  open: boolean;
  language: LanguageCode;
  initialChapterId: number;
  initialCueIndex: number;
  onVoiceUpdated: (lang: LanguageCode, chapterId: number, cueIndex: number) => void;
  onJumpToCue: (seconds: number) => void;
  onClose: () => void;
}

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported?.(mime)) return mime;
  }
  return '';
}

function extForMime(mime: string, fallbackName?: string): string {
  if (fallbackName && fallbackName.includes('.')) {
    return fallbackName.split('.').pop() || 'webm';
  }
  if (mime.includes('mp4') || mime.includes('m4a')) return 'm4a';
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  if (mime.includes('wav')) return 'wav';
  if (mime.includes('ogg')) return 'ogg';
  return 'webm';
}

export function VoiceRecorderModal({
  open,
  language,
  initialChapterId,
  initialCueIndex,
  onVoiceUpdated,
  onJumpToCue,
  onClose,
}: VoiceRecorderModalProps) {
  const t = UI_STRINGS[language];
  const [chapterId, setChapterId] = useState(initialChapterId || 13);
  const [cueIndex, setCueIndex] = useState(Math.max(0, initialCueIndex));
  const [savedKeys, setSavedKeys] = useState<Set<string>>(() => new Set());
  const [activeRecord, setActiveRecord] = useState<CustomVoiceRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [inputLevel, setInputLevel] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (open) {
      setChapterId(initialChapterId || 1);
      setCueIndex(Math.max(0, initialCueIndex));
      setNotice(null);
      setErrorMsg(null);
    }
  }, [initialChapterId, initialCueIndex, open]);

  const activeChapter = useMemo(
    () => DOCUMENTARY_CHAPTERS.find((c) => c.id === chapterId) ?? DOCUMENTARY_CHAPTERS[0],
    [chapterId],
  );
  const activeChapterText = useMemo(
    () => getLocalizedChapterText(activeChapter.id, language),
    [activeChapter.id, language],
  );
  const safeCueIndex = Math.min(cueIndex, Math.max(0, activeChapterText.narration.length - 1));
  const activeCueText = activeChapterText.narration[safeCueIndex]?.text ?? '';

  const refreshSavedKeys = useCallback(async () => {
    const keys = await listCustomVoiceKeys(language);
    setSavedKeys(keys);
  }, [language]);

  const stopRecordingHardware = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (meterRafRef.current !== null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    setInputLevel(0);
    setIsRecording(false);
  }, []);

  useEffect(() => {
    if (!open) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      stopRecordingHardware();
      return;
    }
    void refreshSavedKeys();
  }, [open, refreshSavedKeys, stopRecordingHardware]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setNotice(null);
    setErrorMsg(null);
    void getCustomVoice(language, activeChapter.id, safeCueIndex).then((rec) => {
      if (cancelled) return;
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
      setActiveRecord(rec);
      if (rec?.blob) {
        const url = URL.createObjectURL(rec.blob);
        previewUrlRef.current = url;
        setPreviewUrl(url);
      } else {
        setPreviewUrl(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeChapter.id, language, open, safeCueIndex]);

  useEffect(() => {
    return () => {
      stopRecordingHardware();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, [stopRecordingHardware]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isRecording) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isRecording, onClose, open]);

  const persistBlob = useCallback(
    async (blob: Blob, durationHint: number, fileName?: string) => {
      try {
        const measured = durationHint > 0 ? durationHint : await measureAudioDuration(blob);
        const rec = await saveCustomVoice({
          lang: language,
          chapterId: activeChapter.id,
          cueIndex: safeCueIndex,
          mimeType: blob.type || 'audio/webm',
          durationSec: measured,
          fileName,
          blob,
        });
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }
        const url = URL.createObjectURL(rec.blob);
        previewUrlRef.current = url;
        setActiveRecord(rec);
        setPreviewUrl(url);
        await refreshSavedKeys();
        onVoiceUpdated(language, activeChapter.id, safeCueIndex);
        setNotice(t.savedRecordingNotice);
        setErrorMsg(null);
      } catch {
        setErrorMsg(t.micErrorLabel);
      }
    },
    [activeChapter.id, language, onVoiceUpdated, refreshSavedKeys, safeCueIndex, t.micErrorLabel, t.savedRecordingNotice],
  );

  const handleStartRecording = useCallback(async () => {
    setErrorMsg(null);
    setNotice(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg(t.micErrorLabel);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      const startedAt = Date.now();
      setRecordSeconds(0);
      setIsRecording(true);

      // Live microphone input level meter
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tickMeter = () => {
          analyser.getByteTimeDomainData(data);
          let peak = 0;
          for (let i = 0; i < data.length; i++) {
            const dev = Math.abs(data[i] - 128) / 128;
            if (dev > peak) peak = dev;
          }
          setInputLevel(Math.min(1, peak * 2.4));
          meterRafRef.current = requestAnimationFrame(tickMeter);
        };
        meterRafRef.current = requestAnimationFrame(tickMeter);
      }

      timerRef.current = window.setInterval(() => {
        setRecordSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }, 250);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const finalDuration = Math.max(0.5, (Date.now() - startedAt) / 1000);
        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];
        stopRecordingHardware();
        if (blob.size > 100) {
          void persistBlob(blob, finalDuration);
        }
      };

      recorder.start(200);
    } catch {
      stopRecordingHardware();
      setErrorMsg(t.micErrorLabel);
    }
  }, [persistBlob, stopRecordingHardware, t.micErrorLabel]);

  const handleStopRecording = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      stopRecordingHardware();
    }
  }, [stopRecordingHardware]);

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(file.name)) {
        setErrorMsg(t.micErrorLabel);
        return;
      }
      await persistBlob(file, 0, file.name);
    },
    [persistBlob, t.micErrorLabel],
  );

  const handleDelete = useCallback(async () => {
    await deleteCustomVoice(language, activeChapter.id, safeCueIndex);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setActiveRecord(null);
    setPreviewUrl(null);
    setNotice(null);
    await refreshSavedKeys();
    onVoiceUpdated(language, activeChapter.id, safeCueIndex);
  }, [activeChapter.id, language, onVoiceUpdated, refreshSavedKeys, safeCueIndex]);

  const handlePlayInDocumentary = useCallback(() => {
    const offset = activeChapter.narration[safeCueIndex]?.startOffset ?? 0;
    onJumpToCue(activeChapter.startTime + offset);
    onClose();
  }, [activeChapter.narration, activeChapter.startTime, onClose, onJumpToCue, safeCueIndex]);

  if (!open) return null;

  const downloadExt = activeRecord ? extForMime(activeRecord.mimeType, activeRecord.fileName) : 'webm';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090d]/92 px-3 sm:px-4 py-4 sm:py-6 text-[#f4efe6]"
      role="dialog"
      aria-modal="true"
      aria-label={t.voiceStudioTitle}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-lg border border-white/14 bg-[#0d1016] p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f8f3ea]">
              {t.voiceStudioTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#b8afa1]">{t.voiceStudioSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isRecording) handleStopRecording();
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#c8bfb0] hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label={t.closeButton}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chapter & Cue selectors */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="voice-chapter-select" className="block text-xs font-medium text-[#d8cfc0] mb-1.5">
              {t.selectChapterLabel}
            </label>
            <select
              id="voice-chapter-select"
              value={activeChapter.id}
              onChange={(e) => {
                setChapterId(Number(e.target.value));
                setCueIndex(0);
              }}
              disabled={isRecording}
              className="w-full rounded-md border border-white/15 bg-[#151922] px-3 py-2 text-xs text-[#f8f3ea] focus:border-[#d99b43] focus:outline-none"
            >
              {DOCUMENTARY_CHAPTERS.map((ch) => {
                const txt = getLocalizedChapterText(ch.id, language);
                return (
                  <option key={ch.id} value={ch.id}>
                    {ch.id}. {txt.title}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-[#d8cfc0] mb-1.5">{t.selectCueLabel}</p>
            <div className="flex flex-wrap gap-1.5">
              {activeChapterText.narration.map((_, idx) => {
                const isSelected = idx === safeCueIndex;
                const hasSaved = savedKeys.has(buildVoiceKey(language, activeChapter.id, idx));
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setCueIndex(idx)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#d99b43] bg-[#d99b43]/20 text-[#f8f3ea]'
                        : hasSaved
                          ? 'border-emerald-400/45 bg-emerald-950/35 text-emerald-200 hover:bg-emerald-900/45'
                          : 'border-white/12 text-[#c8bfb0] hover:bg-white/10'
                    }`}
                  >
                    {hasSaved && <Check className="w-3 h-3" />}
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Teleprompter box showing exact scene text */}
        <div className="mt-4 rounded-md border border-white/12 bg-[#080a0f] p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#e2a84b] mb-2">
            <span className="font-medium truncate">
              {t.chapterWord} {activeChapter.id} · {activeChapterText.shortTitle} · #{safeCueIndex + 1}
            </span>
            {activeRecord && (
              <span className="inline-flex items-center gap-1 text-emerald-300 shrink-0">
                <Check className="w-3 h-3" />
                {t.recordedBadge}
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#f8f3ea] max-h-[26dvh] overflow-y-auto">
            {activeCueText}
          </p>
        </div>

        {/* Recorder & File Upload controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartRecording}
              className="inline-flex items-center gap-2 rounded-md bg-[#d99b43] px-4 py-2.5 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              {t.recordButton}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopRecording}
              className="inline-flex items-center gap-2 rounded-md bg-red-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              {t.stopRecordingButton} ({formatTimecode(recordSeconds)})
            </button>
          )}

          <button
            type="button"
            disabled={isRecording}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-medium text-[#f4efe6] hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            {t.uploadAudioButton}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        {/* Live microphone level bar while recording */}
        {isRecording && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] text-[#e2a84b] mb-1">
              <span>{t.recordingInProgressLabel}</span>
              <span className="font-mono-tabular">{formatTimecode(recordSeconds)}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full bg-[#d99b43] transition-all duration-75"
                style={{ width: `${Math.max(4, Math.round(inputLevel * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Saved clip preview & actions */}
        <div className="mt-4 rounded-md border border-white/10 bg-[#12161f] p-3.5">
          {previewUrl && activeRecord ? (
            <div className="space-y-3">
              <audio src={previewUrl} controls className="w-full h-9" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#b8afa1] truncate max-w-[260px]">
                  {activeRecord.fileName ? `${activeRecord.fileName} · ` : ''}
                  {formatTimecode(activeRecord.durationSec)}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePlayInDocumentary}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#d99b43]/20 border border-[#d99b43]/45 px-3 py-1.5 text-[11px] font-medium text-[#f8e7c5] hover:bg-[#d99b43]/30 transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    {t.playSceneWithVoiceButton}
                  </button>
                  <a
                    href={previewUrl}
                    download={`maxixe-cap${activeChapter.id}-trecho${safeCueIndex + 1}.${downloadExt}`}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1.5 text-[11px] text-[#e0d6c5] hover:bg-white/10 transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    {t.downloadRecordingButton}
                  </a>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1 rounded-md border border-red-400/35 px-2.5 py-1.5 text-[11px] text-red-200 hover:bg-red-950/45 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    {t.deleteRecordingButton}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#a89f91]">{t.noRecordingYetLabel}</p>
          )}
        </div>

        {notice && (
          <p className="mt-3 text-xs text-emerald-300">{notice}</p>
        )}
        {errorMsg && (
          <p className="mt-3 text-xs text-red-300">{errorMsg}</p>
        )}

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <span className="text-[11px] text-[#a89f91]">
            {savedKeys.size} {t.recordingsSavedCount}
          </span>
          <button
            type="button"
            disabled={isRecording}
            onClick={onClose}
            className="rounded-md bg-white/10 px-4 py-2 text-xs font-medium text-[#f8f3ea] hover:bg-white/18 transition-colors cursor-pointer disabled:opacity-50"
          >
            {t.closeButton}
          </button>
        </div>
      </div>
    </div>
  );
}
