import { useEffect, useRef, useState } from 'react';
import { formatTimecode, TOTAL_DURATION_SECONDS } from '../data/documentaryData';
import { Download, Film, Square, X } from 'lucide-react';
import type { DocumentaryAudioEngine } from '../audio/audioEngine';
import type { NarrationPlayer, NarratorVoice } from '../audio/narrationPlayer';
import {
  LANGUAGE_OPTIONS,
  UI_STRINGS,
  type LanguageCode,
} from '../data/i18n';
import {
  startDocumentaryVideoExport,
  type VideoExportHandle,
} from '../video/videoExporter';

interface VideoExportModalProps {
  open: boolean;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  audioEngine: DocumentaryAudioEngine | null;
  narrationPlayer: NarrationPlayer | null;
  voiceEnabled: boolean;
  onVoiceEnabledChange: (enabled: boolean) => void;
  voice: NarratorVoice;
  onVoiceChange: (voice: NarratorVoice) => void;
  onClose: () => void;
}

export function VideoExportModal({
  open,
  language,
  onLanguageChange,
  audioEngine,
  narrationPlayer,
  voiceEnabled,
  onVoiceEnabledChange,
  voice,
  onVoiceChange,
  onClose,
}: VideoExportModalProps) {
  const [mode, setMode] = useState<'reel' | 'short' | 'full'>('full');
  const [resolution, setResolution] = useState<'1080p' | '720p'>('720p');
  const [status, setStatus] = useState<'idle' | 'recording' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalSec, setTotalSec] = useState(TOTAL_DURATION_SECONDS);
  const [chapterTitle, setChapterTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoExt, setVideoExt] = useState('webm');
  const [errorMsg, setErrorMsg] = useState('');
  const handleRef = useRef<VideoExportHandle | null>(null);
  const urlRef = useRef<string | null>(null);
  const t = UI_STRINGS[language];

  useEffect(() => {
    urlRef.current = videoUrl;
  }, [videoUrl]);

  useEffect(() => {
    return () => {
      handleRef.current?.stopEarly();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status !== 'recording') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open, status]);

  if (!open) return null;

  const handleStart = () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
    setErrorMsg('');
    setStatus('recording');
    setProgress(0);
    setElapsedSec(0);
    setTotalSec(mode === 'reel' ? 60 : mode === 'short' ? 180 : TOTAL_DURATION_SECONDS);

    const handle = startDocumentaryVideoExport({
      mode,
      resolution,
      language,
      audioEngine,
      narrationPlayer,
      voiceEnabled,
      voice,
      onProgress: (p, el, tot, title) => {
        setProgress(p);
        setElapsedSec(el);
        setTotalSec(tot);
        setChapterTitle(title);
      },
    });
    handleRef.current = handle;

    handle.promise
      .then((res) => {
        handleRef.current = null;
        setVideoUrl(res.url);
        setVideoExt(res.extension);
        setStatus('done');
        const a = document.createElement('a');
        a.href = res.url;
        a.download = `maxixe-documentario-${language}-${mode}-${resolution}.${res.extension}`;
        a.click();
      })
      .catch((err: unknown) => {
        handleRef.current = null;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to generate video.');
        setStatus('error');
      });
  };

  const handleStop = () => {
    handleRef.current?.stopEarly();
  };

  const handleClose = () => {
    if (status === 'recording') {
      handleRef.current?.stopEarly();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090d]/92 px-4 py-6 text-[#f4efe6]"
      role="dialog"
      aria-modal="true"
      aria-label={t.exportModalTitle}
    >
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-lg border border-white/14 bg-[#0d1016] p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f8f3ea]">
              {t.exportModalTitle}
            </h2>
            <p className="mt-1 text-xs text-[#b8afa1]">{t.exportModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#c8bfb0] hover:bg-white/10 transition-colors shrink-0"
            aria-label={t.closeButton}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings */}
        {status !== 'recording' && (
          <div className="mt-5 space-y-4">
            {/* Video language selector */}
            <div>
              <p className="text-xs font-medium text-[#d8cfc0] mb-2">{t.videoLanguageLabel}</p>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onLanguageChange(opt.code)}
                    className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      language === opt.code
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {language === 'gto' && t.gitongaNote && (
                <p className="mt-1.5 text-[11px] italic text-[#d8b882]">{t.gitongaNote}</p>
              )}
            </div>

            {/* Narration voice selector */}
            <div>
              <p className="text-xs font-medium text-[#d8cfc0] mb-2">{t.narrationVoiceLabel}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onVoiceEnabledChange(true);
                    onVoiceChange('Fenrir');
                  }}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    voiceEnabled && voice === 'Fenrir'
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  {t.narratorDeepMaleLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onVoiceEnabledChange(true);
                    onVoiceChange('Charon');
                  }}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    voiceEnabled && voice === 'Charon'
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  {t.narratorMaleLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onVoiceEnabledChange(true);
                    onVoiceChange('Kore');
                  }}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    voiceEnabled && voice === 'Kore'
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  {t.narratorFemaleLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onVoiceEnabledChange(false)}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    !voiceEnabled
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  {t.narrationOffLabel}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-[#d8cfc0] mb-2">{t.durationLabel}</p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMode('full')}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      mode === 'full'
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium">{t.fullDocumentaryLabel}</span>
                    <span className="font-mono-tabular text-[#d99b43]">{formatTimecode(TOTAL_DURATION_SECONDS)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('short')}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      mode === 'short'
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium">{t.shortFilmLabel}</span>
                    <span className="font-mono-tabular text-[#d99b43]">03:00</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('reel')}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      mode === 'reel'
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium">{t.highlightReelLabel}</span>
                    <span className="font-mono-tabular text-[#d99b43]">01:00</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#d8cfc0] mb-2">{t.resolutionLabel}</p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setResolution('1080p')}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      resolution === '1080p'
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium">Full HD</span>
                    <span className="font-mono-tabular text-[#c8bfb0]">1920 × 1080</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolution('720p')}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      resolution === '720p'
                        ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                        : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium">HD</span>
                    <span className="font-mono-tabular text-[#c8bfb0]">1280 × 720</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recording Progress */}
        {status === 'recording' && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#e2a84b] font-medium truncate">
                {t.recordingLabel}: {chapterTitle || t.heroTitle}
              </span>
              <span className="font-mono-tabular text-[#f4efe6] shrink-0 ml-3">
                {formatTimecode(elapsedSec)} / {formatTimecode(totalSec)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full bg-[#d99b43] transition-all duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-[#a89f91]">{t.recordingHint}</p>
          </div>
        )}

        {/* Finished Video Preview */}
        {status === 'done' && videoUrl && (
          <div className="mt-5">
            <div className="overflow-hidden rounded-md border border-white/14 bg-black">
              <video
                src={videoUrl}
                controls
                autoPlay
                playsInline
                className="aspect-video w-full"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-[#b8afa1]">
                {t.videoReadyLabel} ({videoExt.toUpperCase()})
              </span>
              <a
                href={videoUrl}
                download={`maxixe-documentario-${language}-${mode}-${resolution}.${videoExt}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#d99b43] px-4 py-2 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t.downloadVideoLabel}
              </a>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-5 rounded-md border border-red-400/30 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="text-[11px] text-[#a89f91]">{t.copyrightNotice}</span>
          <div className="flex items-center gap-2.5 ml-auto">
            {status === 'recording' ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1.5 rounded-md bg-white/12 px-4 py-2 text-xs font-medium text-[#f8f3ea] border border-white/20 hover:bg-white/20 transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                {t.stopAndSaveLabel}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-md px-4 py-2 text-xs font-medium text-[#c8bfb0] hover:bg-white/10 transition-colors"
                >
                  {t.closeButton}
                </button>
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2 rounded-md bg-[#d99b43] px-5 py-2 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5" />
                  {status === 'done' ? t.renderAgainLabel : t.generateVideoLabel}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
