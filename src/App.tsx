import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  Film,
  Image as ImageIcon,
  Mic,
  MicOff,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DOCUMENTARY_CHAPTERS,
  formatTimecode,
  getChapterAtTime,
  TOTAL_DURATION_SECONDS,
} from './data/documentaryData';
import {
  getLocalizedChapterText,
  LANGUAGE_OPTIONS,
  UI_STRINGS,
  type LanguageCode,
} from './data/i18n';
import { createDocumentaryScene, type SceneControllerAPI } from './three/sceneController';
import { DocumentaryAudioEngine } from './audio/audioEngine';
import { NarrationPlayer, type NarratorVoice } from './audio/narrationPlayer';
import { PlatesGallery } from './components/PlatesGallery';
import { VideoExportModal } from './components/VideoExportModal';
import { VoiceRecorderModal } from './components/VoiceRecorderModal';
import { countAllCustomVoices } from './audio/customVoiceStore';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneControllerAPI | null>(null);
  const audioRef = useRef<DocumentaryAudioEngine | null>(null);
  const narrationRef = useRef<NarrationPlayer | null>(null);

  const [isCompactDevice] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)').matches
      : false,
  );
  const [preferCinema, setPreferCinema] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)').matches
      : false,
  );
  const [language, setLanguage] = useState<LanguageCode>('pt');
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => (isCompactDevice ? 0 : 500));
  const [freeCamera, setFreeCamera] = useState(false);
  const [letterbox16x9, setLetterbox16x9] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [narratorVoice, setNarratorVoice] = useState<NarratorVoice>('Fenrir');
  const [narrationError, setNarrationError] = useState<string | null>(null);
  const [platesOpen, setPlatesOpen] = useState(false);
  const [platesInitialIdx, setPlatesInitialIdx] = useState(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [voiceStudioOpen, setVoiceStudioOpen] = useState(false);
  const [customVoiceCount, setCustomVoiceCount] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [renderMode, setRenderMode] = useState<'webgl' | 'fallback'>(() =>
    isCompactDevice ? 'fallback' : 'webgl',
  );
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPct, setHoverPct] = useState(0);
  const [exportNotice, setExportNotice] = useState(false);
  const isScrubbingRef = useRef(false);
  const currentTimeRef = useRef(isCompactDevice ? 0 : 500);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const t = UI_STRINGS[language];
  const activeChapter = useMemo(() => getChapterAtTime(currentTime), [currentTime]);
  const activeChapterText = useMemo(
    () => getLocalizedChapterText(activeChapter.id, language),
    [activeChapter.id, language],
  );
  const activeCueIndex = useMemo(() => {
    const offset = currentTime - activeChapter.startTime;
    return activeChapter.narration.findIndex(
      (cue) => offset >= cue.startOffset && offset <= cue.endOffset,
    );
  }, [activeChapter, currentTime]);
  const activeNarration = useMemo(
    () => (activeCueIndex >= 0 ? activeChapterText.narration[activeCueIndex] ?? null : null),
    [activeChapterText, activeCueIndex],
  );

  // Initialize audio & narration engines once
  useEffect(() => {
    const audio = new DocumentaryAudioEngine();
    audioRef.current = audio;

    const narration = new NarrationPlayer();
    narration.onStatus((state, msg) => {
      if (state === 'error' && msg) {
        setNarrationError(msg);
      } else if (state === 'speaking' || state === 'loading') {
        setNarrationError(null);
      }
    });
    narrationRef.current = narration;
    void countAllCustomVoices().then(setCustomVoiceCount);

    return () => {
      narration.resetPlayback(audio);
      audio.dispose();
      audioRef.current = null;
      narrationRef.current = null;
    };
  }, []);

  // Mount / switch between lightweight Photorealistic Cinema Mode (default on mobile/tablet) and 3D WebGL
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setContextLost(false);
    const controller = createDocumentaryScene(
      container,
      (nextTime) => {
        setCurrentTime(nextTime);
        if (nextTime >= TOTAL_DURATION_SECONDS) {
          setIsPlaying(false);
        }
      },
      () => {
        setContextLost(true);
      },
      (mode) => {
        setRenderMode(mode);
      },
      preferCinema,
    );
    controller.setDocumentaryTime(currentTimeRef.current);
    controller.setPlaying(isPlayingRef.current);
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [preferCinema]);

  // Sync audio chapter harmonic mood whenever chapter changes
  useEffect(() => {
    audioRef.current?.setChapter(activeChapter.id);
  }, [activeChapter.id]);

  // Prefetch opening narration cues when language/voice changes
  useEffect(() => {
    if (!voiceEnabled) return;
    narrationRef.current?.prefetchOpening(language, narratorVoice);
  }, [language, narratorVoice, voiceEnabled]);

  // Reset narration playback on language or voice switch so the new voice speaks immediately
  useEffect(() => {
    narrationRef.current?.resetPlayback(audioRef.current);
  }, [language, narratorVoice]);

  // Synchronize studio narration voice with active documentary cue
  useEffect(() => {
    const audio = audioRef.current;
    const narration = narrationRef.current;
    if (!audio || !narration) return;

    if (!hasStarted || !isPlaying || !voiceEnabled || muted || videoModalOpen || voiceStudioOpen) {
      if (!isPlaying || !voiceEnabled || muted || videoModalOpen || voiceStudioOpen) {
        narration.resetPlayback(audio);
      }
      return;
    }

    if (activeCueIndex >= 0 && activeNarration?.text) {
      void narration.playCue(
        audio,
        activeChapter.id,
        activeCueIndex,
        activeNarration.text,
        language,
        narratorVoice,
      );
    }
  }, [
    activeChapter.id,
    activeCueIndex,
    activeNarration,
    hasStarted,
    isPlaying,
    language,
    muted,
    narratorVoice,
    videoModalOpen,
    voiceEnabled,
    voiceStudioOpen,
  ]);

  // Start the documentary from 00:00 with full audio
  const handleStartDocumentary = useCallback(() => {
    setHasStarted(true);
    setFreeCamera(false);
    setCurrentTime(0);
    setIsPlaying(true);
    controllerRef.current?.setFreeCamera(false);
    controllerRef.current?.setDocumentaryTime(0);
    controllerRef.current?.setPlaying(true);
    audioRef.current?.start();
    audioRef.current?.setChapter(1);
    audioRef.current?.resume();
    narrationRef.current?.resetPlayback(audioRef.current);
    setNarrationError(null);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (!hasStarted) {
      handleStartDocumentary();
      return;
    }
    setIsPlaying((prev) => {
      const next = !prev;
      if (next && currentTime >= TOTAL_DURATION_SECONDS - 0.1) {
        setCurrentTime(0);
        controllerRef.current?.setDocumentaryTime(0);
        narrationRef.current?.resetPlayback(audioRef.current);
      }
      controllerRef.current?.setPlaying(next);
      if (next) {
        audioRef.current?.resume();
      } else {
        audioRef.current?.pause();
        narrationRef.current?.resetPlayback(audioRef.current);
      }
      return next;
    });
  }, [currentTime, handleStartDocumentary, hasStarted]);

  const handleSeek = useCallback((seconds: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION_SECONDS, seconds));
    setCurrentTime(clamped);
    setHasStarted(true);
    controllerRef.current?.setDocumentaryTime(clamped);
    narrationRef.current?.resetPlayback(audioRef.current);
  }, []);

  const handleJumpChapter = useCallback((startTime: number) => {
    setHasStarted(true);
    setFreeCamera(false);
    setCurrentTime(startTime);
    setIsPlaying(true);
    controllerRef.current?.setFreeCamera(false);
    controllerRef.current?.setDocumentaryTime(startTime);
    controllerRef.current?.setPlaying(true);
    audioRef.current?.resume();
    narrationRef.current?.resetPlayback(audioRef.current);
  }, []);

  const handleStepChapter = useCallback(
    (delta: -1 | 1) => {
      const idx = DOCUMENTARY_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
      const nextIdx = Math.max(0, Math.min(DOCUMENTARY_CHAPTERS.length - 1, idx + delta));
      handleSeek(DOCUMENTARY_CHAPTERS[nextIdx].startTime);
    },
    [activeChapter.id, handleSeek],
  );

  const handleToggleFreeCamera = useCallback(() => {
    setFreeCamera((prev) => {
      const next = !prev;
      controllerRef.current?.setFreeCamera(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((value: number) => {
    setVolume(value);
    if (value > 0) {
      setMuted(false);
      audioRef.current?.setMuted(false);
    }
    audioRef.current?.setVolume(value);
  }, []);

  const handleExport4K = useCallback(() => {
    controllerRef.current?.export4KSnapshot(currentTime);
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 2600);
  }, [currentTime]);

  const handleOpenVideoExport = useCallback(() => {
    setIsPlaying(false);
    controllerRef.current?.setPlaying(false);
    setVideoModalOpen(true);
  }, []);

  const handleOpenVoiceStudio = useCallback(() => {
    setIsPlaying(false);
    controllerRef.current?.setPlaying(false);
    narrationRef.current?.resetPlayback(audioRef.current);
    setVoiceStudioOpen(true);
  }, []);

  const handleVoiceUpdated = useCallback((lang: LanguageCode, chId: number, cueIdx: number) => {
    narrationRef.current?.invalidateCustomVoice(lang, chId, cueIdx);
    void countAllCustomVoices().then(setCustomVoiceCount);
  }, []);

  // Keyboard shortcuts: Space (play/pause), H (hide/show controls), Left/Right (±5s)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (platesOpen || videoModalOpen || voiceStudioOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'h' || e.key === 'H') {
        setControlsVisible((v) => !v);
      } else if (e.key === 'ArrowRight') {
        handleSeek(currentTime + 5);
      } else if (e.key === 'ArrowLeft') {
        handleSeek(currentTime - 5);
      } else if (e.key === 'c' || e.key === 'C') {
        setShowCaptions((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentTime, handleSeek, handleTogglePlay, platesOpen, videoModalOpen, voiceStudioOpen]);

  const progressPct = (currentTime / TOTAL_DURATION_SECONDS) * 100;

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#090b0f] select-none">
      {/* Isolated WebGL canvas host */}
      <div
        ref={mountRef}
        className={`absolute inset-0 ${freeCamera ? 'cursor-grab active:cursor-grabbing' : ''}`}
      />

      {/* Subtle cinema vignette */}
      <div className="cinema-vignette pointer-events-none absolute inset-0 z-10" />

      {/* Optional 16:9 letterbox frame preview */}
      {letterbox16x9 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[calc((100vh-56.25vw)/2)] min-h-0 bg-black" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[calc((100vh-56.25vw)/2)] min-h-0 bg-black" />
        </>
      )}

      {/* WebGL context-loss fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#090b0f] px-6 text-center">
          <h1 className="font-display text-4xl text-[#f4efe6]">{t.contextLostTitle}</h1>
          <p className="mt-2 max-w-md text-sm text-[#c8bfb0]">{t.contextLostBody}</p>
          <button
            type="button"
            onClick={() => setPlatesOpen(true)}
            className="mt-5 rounded-md bg-[#d99b43] px-5 py-2.5 text-sm font-semibold text-[#090b0f]"
          >
            {t.openPlatesButton}
          </button>
        </div>
      )}

      {/* Minimal top overlay bar (responsive for mobile, tablet & desktop) */}
      <header
        className={`absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 transition-opacity duration-300 ${
          hasStarted && controlsVisible ? 'opacity-100' : hasStarted ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          background: 'linear-gradient(to bottom, rgba(8,10,14,0.78) 0%, rgba(8,10,14,0) 100%)',
        }}
      >
        <div className="min-w-0 flex items-center gap-2 sm:gap-3">
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-[#f8f3ea] whitespace-nowrap shrink-0">
            {t.appName}
          </span>
          {hasStarted && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#e0d6c5] truncate">
              <span className="text-white/35" aria-hidden="true">·</span>
              <span className="text-[#e2a84b] whitespace-nowrap">
                {t.chapterWord} {activeChapter.id}
              </span>
              <span className="text-white/35" aria-hidden="true">·</span>
              <span className="truncate">{activeChapterText.title}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Segmented Control: PT | GTO | EN */}
          <div
            className="flex items-center rounded-md bg-[#0b0d12]/85 p-0.5 border border-white/15"
            role="group"
            aria-label="Language"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                title={opt.label}
                className={`px-1.5 sm:px-2 py-1 text-[10px] sm:text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.code
                    ? 'bg-[#d99b43] text-[#090b0f]'
                    : 'text-[#d8cfc0] hover:text-[#f8f3ea]'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>

          {/* Realista / 3D Mode Switcher (mobile defaults to lightweight Realista) */}
          <button
            type="button"
            onClick={() => {
              setFreeCamera(false);
              setPreferCinema((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded-md px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              preferCinema
                ? 'bg-[#d99b43]/22 text-[#f6e3bf] border-[#d99b43]/50'
                : 'bg-[#0b0d12]/80 text-[#f0e9dd] border-white/15 hover:bg-[#191d26]'
            }`}
            title={preferCinema ? t.modeRealistaLabel : t.mode3DLabel}
          >
            {preferCinema ? t.modeRealistaLabel : t.mode3DLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              const pIdx = DOCUMENTARY_CHAPTERS.slice(0, activeChapter.id).filter((c) => c.plateImage).length - 1;
              setPlatesInitialIdx(Math.max(0, pIdx));
              setPlatesOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0b0d12]/80 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#f0e9dd] border border-white/15 hover:bg-[#191d26] transition-colors whitespace-nowrap shrink-0"
            aria-label={t.platesButton}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.platesButton}</span>
          </button>
          {renderMode === 'webgl' && (
            <button
              type="button"
              onClick={handleToggleFreeCamera}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                freeCamera
                  ? 'bg-[#d99b43] text-[#090b0f] border-[#d99b43]'
                  : 'bg-[#0b0d12]/80 text-[#f0e9dd] border-white/15 hover:bg-[#191d26]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              {freeCamera ? t.freeCameraButton : t.orbitButton}
            </button>
          )}
          <button
            type="button"
            onClick={() => setLetterbox16x9((v) => !v)}
            className={`hidden lg:inline-flex items-center rounded-md px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              letterbox16x9
                ? 'bg-[#f4efe6] text-[#090b0f] border-[#f4efe6]'
                : 'bg-[#0b0d12]/80 text-[#f0e9dd] border-white/15 hover:bg-[#191d26]'
            }`}
          >
            16:9
          </button>
        </div>
      </header>

      {/* Opening title lockup over live photorealistic cinema or 3D Maxixe */}
      {!hasStarted && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end sm:justify-center pb-14 sm:pb-0 px-4 sm:px-6 text-center">
          <div
            className="pointer-events-auto w-full max-w-2xl px-4 sm:px-6 py-6 sm:py-8"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(8,10,14,0.74) 0%, rgba(8,10,14,0.38) 58%, rgba(8,10,14,0) 100%)',
            }}
          >
            <p className="text-[11px] sm:text-xs tracking-[0.22em] text-[#e2a84b]">{t.regionKicker}</p>
            <h1 className="mt-2 sm:mt-3 font-display text-5xl sm:text-7xl md:text-8xl font-semibold leading-[0.95] tracking-tight text-[#f8f3ea]">
              {t.heroTitle}
            </h1>
            <p className="mt-2 sm:mt-3 font-display text-lg sm:text-2xl italic text-[#ede5d6] text-balance">
              {t.heroSubtitle}
            </p>
            <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#cfc6b6] font-mono-tabular">
              <span>{formatTimecode(TOTAL_DURATION_SECONDS)}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>{DOCUMENTARY_CHAPTERS.length} {t.chaptersWord}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>16:9</span>
              <span className="hidden sm:inline text-white/30" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{t.exportLabel}</span>
            </div>
            {language === 'gto' && t.gitongaNote && (
              <p className="mt-2 text-[10px] sm:text-[11px] italic text-[#d8b882] max-w-md mx-auto">
                {t.gitongaNote}
              </p>
            )}

            <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleStartDocumentary}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#d99b43] px-6 py-3 text-sm font-semibold text-[#0b0d11] hover:bg-[#e5ae5a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {t.playDocumentary}
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={handleOpenVideoExport}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-md bg-[#0b0d12]/84 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-[#f4efe6] border border-[#d99b43]/55 hover:bg-[#191d26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="w-4 h-4 text-[#e2a84b]" />
                  {t.exportVideo}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlatesInitialIdx(0);
                    setPlatesOpen(true);
                  }}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-md bg-[#0b0d12]/80 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-[#f4efe6] border border-white/20 hover:bg-[#191d26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  {t.referencePlates}
                </button>
                <button
                  type="button"
                  onClick={handleOpenVoiceStudio}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0b0d12]/80 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-[#f4efe6] border border-white/20 hover:bg-[#191d26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <AudioLines className="w-4 h-4 text-[#e2a84b]" />
                  <span>{t.myVoiceButton}</span>
                  {customVoiceCount > 0 && (
                    <span className="text-[11px] font-mono-tabular text-[#e2a84b]">({customVoiceCount})</span>
                  )}
                </button>
              </div>
            </div>
            <p className="mt-4 sm:mt-6 text-[10px] sm:text-[11px] tracking-[0.08em] text-[#cfc6b6]/75">
              {t.copyrightNotice}
            </p>
          </div>
        </div>
      )}

      {/* Subtle free-camera hint */}
      {hasStarted && freeCamera && (
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-20 rounded-md bg-[#090b0f]/82 px-3 py-1.5 text-xs text-[#e2d8c7] border border-white/15 whitespace-nowrap">
          {t.freeCameraHint}
        </div>
      )}

      {/* Export snapshot toast */}
      {exportNotice && (
        <div className="pointer-events-none absolute top-16 right-6 z-30 rounded-md bg-[#0b0d12]/92 px-3.5 py-2 text-xs text-[#f4efe6] border border-[#d99b43]/50 whitespace-nowrap">
          {t.snapshotSaved}
        </div>
      )}

      {/* Subtle narration error notice if TTS API fails */}
      {narrationError && hasStarted && voiceEnabled && (
        <div className="pointer-events-none absolute top-16 left-6 z-30 max-w-sm rounded-md bg-[#2a1414]/92 px-3.5 py-2 text-[11px] text-[#f6d2ce] border border-red-400/35">
          {t.narrationErrorLabel}: {narrationError}
        </div>
      )}

      {/* Documentary Narration Subtitles (mobile-friendly position & readable size) */}
      {hasStarted && showCaptions && activeNarration && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center px-3 sm:px-6 text-center transition-all duration-300 ${
            controlsVisible ? 'bottom-[156px] sm:bottom-[126px]' : 'bottom-[max(2.75rem,env(safe-area-inset-bottom))]'
          }`}
        >
          <div className="max-w-3xl max-h-[26dvh] overflow-y-auto rounded-md bg-[#080a0e]/82 px-3.5 sm:px-5 py-2 sm:py-2.5 border border-white/10">
            <p className="text-[13px] sm:text-base leading-snug sm:leading-relaxed text-[#f8f3ea]">
              {activeNarration.text}
            </p>
            {activeNarration.contextNote && (
              <p className="mt-1 text-[10px] sm:text-[11px] italic text-[#d8b882]">
                {activeNarration.contextNote}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {hasStarted && (
        <div className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] sm:bottom-4 left-1/2 z-20 w-[min(960px,96vw)] -translate-x-1/2 flex flex-col items-center">
          {/* Mobile active chapter title strip above dock */}
          {controlsVisible && (
            <div className="sm:hidden mb-1 flex items-center gap-1.5 text-[11px] text-[#e0d6c5] px-2 max-w-full truncate">
              <span className="text-[#e2a84b] whitespace-nowrap">
                {t.chapterWord} {activeChapter.id}
              </span>
              <span className="text-white/35" aria-hidden="true">·</span>
              <span className="truncate">{activeChapterText.title}</span>
            </div>
          )}

          {/* Collapse / Expand tab attached to top edge */}
          <button
            type="button"
            onClick={() => setControlsVisible((v) => !v)}
            className="mb-1 inline-flex items-center gap-1 rounded-t-md bg-[#0b0d12]/86 px-3 py-1 text-[11px] font-medium text-[#d8cfc0] border border-b-0 border-white/12 hover:text-[#f8f3ea] transition-colors whitespace-nowrap"
            aria-label={controlsVisible ? t.hideControls : t.showControls}
          >
            {controlsVisible ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                {t.hideControls}
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                {t.showControls}
              </>
            )}
          </button>

          {controlsVisible && (
            <div className="w-full rounded-lg bg-[#0b0d12]/92 border border-white/14 px-2.5 sm:px-4 py-2 sm:py-3 shadow-2xl">
              {/* Chapter Quick Selector Row */}
              <div className="mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {DOCUMENTARY_CHAPTERS.map((ch) => {
                  const active = ch.id === activeChapter.id;
                  const chText = getLocalizedChapterText(ch.id, language);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSeek(ch.startTime)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#d99b43] text-[#090b0f]'
                          : 'text-[#d4cab9] hover:bg-white/10 hover:text-[#f8f3ea]'
                      }`}
                    >
                      {ch.id}. {chText.shortTitle}
                    </button>
                  );
                })}
              </div>

              {/* Touch-friendly Timeline Scrubber */}
              <div
                className="relative mb-2 sm:mb-3 flex h-7 sm:h-5 cursor-pointer touch-none items-center"
                onPointerDown={(e) => {
                  isScrubbingRef.current = true;
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  handleSeek(pct * TOTAL_DURATION_SECONDS);
                }}
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoverPct(pct * 100);
                  setHoverTime(pct * TOTAL_DURATION_SECONDS);
                  if (isScrubbingRef.current) {
                    handleSeek(pct * TOTAL_DURATION_SECONDS);
                  }
                }}
                onPointerUp={() => {
                  isScrubbingRef.current = false;
                }}
                onPointerCancel={() => {
                  isScrubbingRef.current = false;
                }}
                onMouseLeave={() => {
                  if (!isScrubbingRef.current) setHoverTime(null);
                }}
                role="slider"
                aria-label="Documentary timeline"
                aria-valuemin={0}
                aria-valuemax={TOTAL_DURATION_SECONDS}
                aria-valuenow={Math.round(currentTime)}
              >
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/18">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#d99b43]"
                    style={{ width: `${progressPct}%` }}
                  />
                  {/* Chapter divider ticks */}
                  {DOCUMENTARY_CHAPTERS.slice(1).map((ch) => (
                    <div
                      key={ch.id}
                      className="absolute inset-y-0 w-[2px] bg-[#090b0f]"
                      style={{ left: `${(ch.startTime / TOTAL_DURATION_SECONDS) * 100}%` }}
                    />
                  ))}
                </div>
                <div
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f8f3ea] border-2 border-[#d99b43]"
                  style={{ left: `${progressPct}%` }}
                />
                {hoverTime !== null && (
                  <div
                    className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded bg-[#090b0f]/95 px-2 py-0.5 text-[10px] font-mono-tabular text-[#f4efe6] border border-white/15 whitespace-nowrap"
                    style={{ left: `${hoverPct}%` }}
                  >
                    {formatTimecode(hoverTime)} ·{' '}
                    {getLocalizedChapterText(getChapterAtTime(hoverTime).id, language).shortTitle}
                  </div>
                )}
              </div>

              {/* Transport & utility row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepChapter(-1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[#e6dfd2] hover:bg-white/10 transition-colors"
                    aria-label={t.prevChapter}
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d99b43] text-[#090b0f] hover:bg-[#e5ad59] transition-colors cursor-pointer"
                    aria-label={isPlaying ? t.pauseAria : t.playAria}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepChapter(1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[#e6dfd2] hover:bg-white/10 transition-colors"
                    aria-label={t.nextChapter}
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <div className="ml-1 font-mono-tabular text-xs text-[#e6dfd2] whitespace-nowrap">
                    {formatTimecode(currentTime)}
                    <span className="mx-1 text-white/35">/</span>
                    <span className="text-[#a89f91]">{formatTimecode(TOTAL_DURATION_SECONDS)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Audio Mute & Volume */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[#e6dfd2] hover:bg-white/10 transition-colors"
                      aria-label={muted ? t.unmuteAria : t.muteAria}
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="w-4 h-4 text-[#a89f91]" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={muted ? 0 : volume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      className="doc-slider hidden sm:block w-16"
                      aria-label="Volume"
                    />
                  </div>

                  {/* Narration Voice Toggle & Narrator Selector */}
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceEnabled((prev) => !prev);
                      setNarrationError(null);
                    }}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      voiceEnabled
                        ? 'bg-[#d99b43]/22 text-[#f8e7c5] border-[#d99b43]/50'
                        : 'text-[#b5ac9e] border-white/10 hover:bg-white/10'
                    }`}
                    aria-label={t.narrationVoiceLabel}
                    title={t.narrationVoiceLabel}
                  >
                    {voiceEnabled ? <Mic className="w-3.5 h-3.5 text-[#e2a84b]" /> : <MicOff className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{t.narrationButton}</span>
                  </button>

                  {voiceEnabled && (
                    <button
                      type="button"
                      onClick={() =>
                        setNarratorVoice((v) =>
                          v === 'Fenrir' ? 'Charon' : v === 'Charon' ? 'Kore' : 'Fenrir',
                        )
                      }
                      className="inline-flex items-center rounded-md px-2 py-1.5 text-[10px] sm:text-[11px] font-medium text-[#e0d6c5] border border-white/12 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title={t.narrationVoiceLabel}
                    >
                      {narratorVoice === 'Fenrir'
                        ? t.narratorDeepMaleLabel
                        : narratorVoice === 'Charon'
                          ? t.narratorMaleLabel
                          : t.narratorFemaleLabel}
                    </button>
                  )}

                  {/* Custom Voice Recorder / Uploader Studio */}
                  <button
                    type="button"
                    onClick={handleOpenVoiceStudio}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[10px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      customVoiceCount > 0
                        ? 'bg-emerald-950/45 text-emerald-200 border-emerald-400/40'
                        : 'text-[#e0d6c5] border-white/12 hover:bg-white/10'
                    }`}
                    title={t.voiceStudioTitle}
                    aria-label={t.voiceStudioTitle}
                  >
                    <AudioLines className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">{t.myVoiceButton}</span>
                    {customVoiceCount > 0 && (
                      <span className="font-mono-tabular text-[10px]">{customVoiceCount}</span>
                    )}
                  </button>

                  {/* Captions Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowCaptions((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      showCaptions
                        ? 'bg-white/12 text-[#f8f3ea] border-white/25'
                        : 'text-[#b5ac9e] border-white/10 hover:bg-white/10'
                    }`}
                    aria-label={t.captionsButton}
                  >
                    <Subtitles className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.captionsButton}</span>
                  </button>

                  {/* Export Video Animation */}
                  <button
                    type="button"
                    onClick={handleOpenVideoExport}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#d99b43]/18 px-2.5 py-1.5 text-xs font-medium text-[#f6e3bf] border border-[#d99b43]/45 hover:bg-[#d99b43]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title={t.exportModalTitle}
                  >
                    <Film className="w-3.5 h-3.5 text-[#e2a84b]" />
                    <span className="hidden sm:inline">{t.videoButton}</span>
                  </button>

                  {/* 4K UHD Snapshot Export */}
                  <button
                    type="button"
                    onClick={handleExport4K}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1.5 text-xs font-medium text-[#f4efe6] border border-white/15 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                    title="3840 × 2160 PNG"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.still4kButton}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle corner copyright credit during playback */}
      {hasStarted && (
        <div className="pointer-events-none fixed bottom-2 right-4 z-20 hidden lg:block text-[10px] tracking-[0.08em] text-[#d8cfc0]/55 whitespace-nowrap">
          © 2026 ECHPRO
        </div>
      )}

      {/* Photorealistic 16:9 Documentary Reference Plates Modal */}
      <PlatesGallery
        open={platesOpen}
        initialIndex={platesInitialIdx}
        language={language}
        onClose={() => setPlatesOpen(false)}
        onJumpToChapter={handleJumpChapter}
      />

      {/* Video Animation Exporter & Preview Player Modal */}
      <VideoExportModal
        open={videoModalOpen}
        language={language}
        onLanguageChange={setLanguage}
        audioEngine={audioRef.current}
        narrationPlayer={narrationRef.current}
        voiceEnabled={voiceEnabled}
        onVoiceEnabledChange={setVoiceEnabled}
        voice={narratorVoice}
        onVoiceChange={setNarratorVoice}
        onClose={() => setVideoModalOpen(false)}
      />

      {/* Custom Voice Recorder & Audio Upload Studio */}
      <VoiceRecorderModal
        open={voiceStudioOpen}
        language={language}
        initialChapterId={hasStarted ? activeChapter.id : 13}
        initialCueIndex={hasStarted ? Math.max(0, activeCueIndex) : 0}
        onVoiceUpdated={handleVoiceUpdated}
        onJumpToCue={handleJumpChapter}
        onClose={() => setVoiceStudioOpen(false)}
      />
    </div>
  );
}
