import { useEffect, useRef, useState } from 'react';
import { Download, Film, Square, X } from 'lucide-react';
import type { DocumentaryAudioEngine } from '../audio/audioEngine';
import { formatTimecode } from '../data/documentaryData';
import {
  startDocumentaryVideoExport,
  type VideoExportHandle,
} from '../video/videoExporter';

interface VideoExportModalProps {
  open: boolean;
  audioEngine: DocumentaryAudioEngine | null;
  onClose: () => void;
}

export function VideoExportModal({
  open,
  audioEngine,
  onClose,
}: VideoExportModalProps) {
  const [mode, setMode] = useState<'reel' | 'full'>('reel');
  const [resolution, setResolution] = useState<'1080p' | '720p'>('1080p');
  const [status, setStatus] = useState<'idle' | 'recording' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalSec, setTotalSec] = useState(28);
  const [chapterTitle, setChapterTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoExt, setVideoExt] = useState('webm');
  const [errorMsg, setErrorMsg] = useState('');
  const handleRef = useRef<VideoExportHandle | null>(null);
  const urlRef = useRef<string | null>(null);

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
    setTotalSec(mode === 'reel' ? 28 : 180);

    const handle = startDocumentaryVideoExport({
      mode,
      resolution,
      audioEngine,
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
        // Automatically trigger browser download
        const a = document.createElement('a');
        a.href = res.url;
        a.download = `maxixe-documentary-${mode}-${resolution}.${res.extension}`;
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
      aria-label="Export Video Animation"
    >
      <div className="w-full max-w-xl rounded-lg border border-white/14 bg-[#0d1016] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f8f3ea]">
              Export Video Animation
            </h2>
            <p className="mt-1 text-xs text-[#b8afa1]">
              Renders a playable video with animated camera moves, volumetric light rays, subtitles, and soundtrack.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#c8bfb0] hover:bg-white/10 transition-colors shrink-0"
            aria-label="Close video exporter"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings */}
        {status !== 'recording' && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-[#d8cfc0] mb-2">Duration</p>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('reel')}
                  className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    mode === 'reel'
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  <span className="font-medium">Highlight Reel</span>
                  <span className="font-mono-tabular text-[#d99b43]">00:28</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('full')}
                  className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    mode === 'full'
                      ? 'border-[#d99b43] bg-[#d99b43]/15 text-[#f8f3ea]'
                      : 'border-white/12 text-[#c8bfb0] hover:bg-white/5'
                  }`}
                >
                  <span className="font-medium">Full Documentary</span>
                  <span className="font-mono-tabular text-[#d99b43]">03:00</span>
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#d8cfc0] mb-2">Resolution (16:9 · 30 fps)</p>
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
        )}

        {/* Recording Progress */}
        {status === 'recording' && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#e2a84b] font-medium truncate">
                Recording: {chapterTitle || 'Opening'}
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
            <p className="mt-2.5 text-xs text-[#a89f91]">
              Keep this tab active while the video renders in real time with the orchestral soundtrack.
            </p>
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
                Video ready ({videoExt.toUpperCase()})
              </span>
              <a
                href={videoUrl}
                download={`maxixe-documentary-${mode}-${resolution}.${videoExt}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#d99b43] px-4 py-2 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download Video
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
        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
          {status === 'recording' ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 rounded-md bg-white/12 px-4 py-2 text-xs font-medium text-[#f8f3ea] border border-white/20 hover:bg-white/20 transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop & Save
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md px-4 py-2 text-xs font-medium text-[#c8bfb0] hover:bg-white/10 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 rounded-md bg-[#d99b43] px-5 py-2 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                {status === 'done' ? 'Render Again' : 'Generate Video'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
