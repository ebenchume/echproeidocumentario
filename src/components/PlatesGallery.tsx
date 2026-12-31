import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { DOCUMENTARY_PLATES, formatTimecode } from '../data/documentaryData';
import {
  getLocalizedChapterText,
  UI_STRINGS,
  type LanguageCode,
} from '../data/i18n';

interface PlatesGalleryProps {
  open: boolean;
  initialIndex?: number;
  language: LanguageCode;
  onClose: () => void;
  onJumpToChapter: (startTime: number) => void;
}

export function PlatesGallery({
  open,
  initialIndex = 0,
  language,
  onClose,
  onJumpToChapter,
}: PlatesGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});
  const t = UI_STRINGS[language];

  useEffect(() => {
    if (open) {
      setActiveIndex(initialIndex);
    }
  }, [open, initialIndex]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % DOCUMENTARY_PLATES.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + DOCUMENTARY_PLATES.length) % DOCUMENTARY_PLATES.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const plate = DOCUMENTARY_PLATES[activeIndex];
  const loc = getLocalizedChapterText(plate.chapterId, language);
  const failed = Boolean(imgFailed[plate.chapterId]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080a0e]/96 px-3 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-[#f4efe6] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.platesGalleryTitle}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f4efe6] whitespace-nowrap">
            {t.platesGalleryTitle}
          </h2>
          <span className="text-white/25" aria-hidden="true">·</span>
          <span className="text-xs text-[#c8bfb0] truncate">
            {t.platesGallerySubtitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#e6dfd2] border border-white/15 rounded-md hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          aria-label={t.closeButton}
        >
          <X className="w-3.5 h-3.5" />
          {t.closeButton}
        </button>
      </div>

      {/* Main 16:9 image stage */}
      <div className="relative mx-auto my-4 flex w-full max-w-5xl flex-1 min-h-0 flex-col justify-center">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/12 bg-[#11151d] shadow-2xl">
          {!failed ? (
            <img
              src={plate.image}
              alt={loc.plateCaption}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed((prev) => ({ ...prev, [plate.chapterId]: true }))}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1a2433] via-[#2b2019] to-[#14181f] px-8 text-center">
              <p className="font-display text-3xl text-[#f4efe6]">{loc.title}</p>
              <p className="mt-2 max-w-md text-sm text-[#c8bfb0]">{loc.plateCaption}</p>
            </div>
          )}

          {/* Left / Right arrows */}
          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => (prev - 1 + DOCUMENTARY_PLATES.length) % DOCUMENTARY_PLATES.length)
            }
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/65 text-[#f4efe6] border border-white/20 hover:bg-black/85 transition-colors"
            aria-label={t.prevChapter}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % DOCUMENTARY_PLATES.length)}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/65 text-[#f4efe6] border border-white/20 hover:bg-black/85 transition-colors"
            aria-label={t.nextChapter}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Desktop/Tablet overlay caption */}
          <div className="hidden sm:block pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-6 pb-5 pt-16">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#e2a84b]">
              <span>{t.chapterWord} {plate.chapterId}</span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span>{loc.eraLabel}</span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[#d9d0c1]">{formatTimecode(plate.startTime)}</span>
            </div>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#f8f3ea]">
              {loc.title}
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#e6dfd2]/90">
              {loc.plateCaption}
            </p>
            <p className="mt-1.5 text-xs text-[#b8afa1] italic">{loc.historicalNote}</p>
          </div>
        </div>

        {/* Mobile caption below image so photorealistic frame stays 100% visible */}
        <div className="sm:hidden mt-3 px-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#e2a84b]">
            <span>{t.chapterWord} {plate.chapterId}</span>
            <span className="text-white/40" aria-hidden="true">·</span>
            <span>{loc.eraLabel}</span>
            <span className="text-white/40" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#d9d0c1]">{formatTimecode(plate.startTime)}</span>
          </div>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[#f8f3ea]">
            {loc.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#e6dfd2]/90">
            {loc.plateCaption}
          </p>
          <p className="mt-1 text-[11px] text-[#b8afa1] italic">{loc.historicalNote}</p>
        </div>

        {/* Action row under plate */}
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-[#b8afa1]">
            <span className="font-mono-tabular">
              {activeIndex + 1} / {DOCUMENTARY_PLATES.length}
            </span>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span className="text-[11px] text-[#b8afa1]/85">{t.copyrightNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onJumpToChapter(plate.startTime);
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-md bg-[#d99b43] px-4 py-2 text-xs font-semibold text-[#0b0d11] hover:bg-[#e5ad59] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {t.watchScene3D}
          </button>
        </div>
      </div>

      {/* Thumbnail strip */}
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2.5 overflow-x-auto pb-1">
        {DOCUMENTARY_PLATES.map((item, idx) => {
          const isActive = idx === activeIndex;
          const itemLoc = getLocalizedChapterText(item.chapterId, language);
          return (
            <button
              key={item.chapterId}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative aspect-video w-36 shrink-0 overflow-hidden rounded border transition-all text-left ${
                isActive
                  ? 'border-[#e2a84b] ring-1 ring-[#e2a84b]/60'
                  : 'border-white/15 opacity-70 hover:opacity-100'
              }`}
            >
              {!imgFailed[item.chapterId] ? (
                <img
                  src={item.image}
                  alt={itemLoc.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#1d2633] to-[#2e2218]" />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 py-1">
                <span className="block truncate text-[11px] font-medium text-[#f4efe6]">
                  {item.chapterId}. {itemLoc.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
