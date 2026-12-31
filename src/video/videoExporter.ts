import {
  DOCUMENTARY_CHAPTERS,
  TOTAL_DURATION_SECONDS,
} from '../data/documentaryData';
import {
  getLocalizedChapterText,
  UI_STRINGS,
  type LanguageCode,
} from '../data/i18n';
import type { DocumentaryAudioEngine } from '../audio/audioEngine';
import type { NarrationPlayer, NarratorVoice } from '../audio/narrationPlayer';
import {
  CHAPTER_MOTION,
  drawAtmosphericOverlays,
  drawCoverImage,
  easeInOut,
} from './../three/fallbackStage';

export interface VideoExportOptions {
  mode: 'reel' | 'short' | 'full';
  resolution: '1080p' | '720p';
  language: LanguageCode;
  audioEngine: DocumentaryAudioEngine | null;
  narrationPlayer: NarrationPlayer | null;
  voiceEnabled: boolean;
  voice: NarratorVoice;
  onProgress: (progress: number, elapsedSec: number, totalSec: number, chapterTitle: string) => void;
}

export interface VideoExportHandle {
  promise: Promise<{ blob: Blob; url: string; mimeType: string; extension: string }>;
  stopEarly: () => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function pickSupportedMimeType(): { mimeType: string; extension: string } {
  const candidates: Array<{ mimeType: string; extension: string }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

/**
 * Renders the documentary into a real downloadable MP4/WebM video animation file
 * in the chosen language (Portuguese, Gitonga, or English), with burned-in titles,
 * narration captions, golden-hour volumetric sun rays, flying seabirds, Ken Burns
 * motion, and muxed soundtrack.
 */
export function startDocumentaryVideoExport(opts: VideoExportOptions): VideoExportHandle {
  const width = opts.resolution === '1080p' ? 1920 : 1280;
  const height = opts.resolution === '1080p' ? 1080 : 720;
  const targetDuration =
    opts.mode === 'reel' ? 60 : opts.mode === 'short' ? 180 : TOTAL_DURATION_SECONDS;
  const fps = 30;
  const t = UI_STRINGS[opts.language];

  let cancelled = false;
  let recorder: MediaRecorder | null = null;
  let rafId = 0;

  const stopEarly = () => {
    cancelled = true;
    opts.narrationPlayer?.resetPlayback(opts.audioEngine);
    if (recorder && recorder.state === 'recording') {
      recorder.stop();
    }
  };

  const promise = (async () => {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('Browser does not support direct video recording.');
    }

    const uniquePaths = Array.from(
      new Set(
        Object.values(CHAPTER_MOTION).flatMap((m) =>
          m.secondaryPlate ? [m.plate, m.secondaryPlate] : [m.plate],
        ),
      ),
    );
    const loadedImgs = await Promise.all(uniquePaths.map((p) => loadImage(p)));
    const imageMap = new Map<string, HTMLImageElement>();
    uniquePaths.forEach((p, idx) => imageMap.set(p, loadedImgs[idx]));

    opts.audioEngine?.start();
    opts.audioEngine?.resume();
    opts.narrationPlayer?.resetPlayback(opts.audioEngine);
    if (opts.voiceEnabled && opts.narrationPlayer) {
      opts.narrationPlayer.prefetchOpening(opts.language, opts.voice);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const videoStream = canvas.captureStream(fps);
    const audioStream = opts.audioEngine?.getAudioStream();
    const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks());
    }
    const combinedStream = new MediaStream(combinedTracks);

    const { mimeType, extension } = pickSupportedMimeType();
    // Balanced bitrate for crisp clarity and efficient compression on full 10-minute exports
    const bitrate =
      opts.mode === 'full'
        ? opts.resolution === '1080p'
          ? 4_500_000
          : 2_400_000
        : opts.resolution === '1080p'
          ? 6_500_000
          : 3_600_000;

    recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: bitrate,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<{ blob: Blob; url: string; mimeType: string; extension: string }>(
      (resolve, reject) => {
        recorder!.onstop = () => {
          cancelAnimationFrame(rafId);
          opts.narrationPlayer?.resetPlayback(opts.audioEngine);
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          resolve({ blob, url, mimeType, extension });
        };
        recorder!.onerror = () => {
          cancelAnimationFrame(rafId);
          opts.narrationPlayer?.resetPlayback(opts.audioEngine);
          reject(new Error('Failed to encode video file.'));
        };
      },
    );

    recorder.start(250);
    const startWall = performance.now();

    const drawFrame = () => {
      const elapsedSec = (performance.now() - startWall) / 1000;
      const clampedSec = Math.min(targetDuration, elapsedSec);

      let docTime: number;
      let chIdx: number;
      let localNorm: number;
      if (opts.mode !== 'full') {
        const segDur = targetDuration / DOCUMENTARY_CHAPTERS.length;
        chIdx = Math.min(
          DOCUMENTARY_CHAPTERS.length - 1,
          Math.floor(clampedSec / segDur),
        );
        localNorm = Math.min(1, (clampedSec - chIdx * segDur) / segDur);
        const chObj = DOCUMENTARY_CHAPTERS[chIdx];
        docTime = chObj.startTime + localNorm * (chObj.endTime - chObj.startTime);
      } else {
        docTime = clampedSec;
        chIdx = 0;
        for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
          if (docTime >= DOCUMENTARY_CHAPTERS[i].startTime) {
            chIdx = i;
            break;
          }
        }
        const chObj = DOCUMENTARY_CHAPTERS[chIdx];
        localNorm = Math.min(
          1,
          Math.max(0, (docTime - chObj.startTime) / (chObj.endTime - chObj.startTime)),
        );
      }

      const chapter = DOCUMENTARY_CHAPTERS[chIdx];
      const loc = getLocalizedChapterText(chapter.id, opts.language);
      opts.audioEngine?.setChapter(chapter.id);

      ctx.fillStyle = '#090b0f';
      ctx.fillRect(0, 0, width, height);

      const motion = CHAPTER_MOTION[chapter.id] || CHAPTER_MOTION[11];
      const eased = easeInOut(localNorm);
      const scale = motion.fromScale + (motion.toScale - motion.fromScale) * eased;
      const panX = motion.fromX + (motion.toX - motion.fromX) * eased;
      const panY = motion.fromY + (motion.toY - motion.fromY) * eased;

      const primaryImg = imageMap.get(motion.plate);
      if (primaryImg) {
        drawCoverImage(ctx, primaryImg, width, height, scale, panX, panY, 1);
      }

      if (motion.secondaryPlate) {
        const secImg = imageMap.get(motion.secondaryPlate);
        if (secImg) {
          drawCoverImage(
            ctx,
            secImg,
            width,
            height,
            scale * 1.02,
            -panX * 0.6,
            -panY * 0.5,
            easeInOut(localNorm),
          );
        }
      }

      const fadeStart = opts.mode === 'reel' ? 0.78 : opts.mode === 'short' ? 0.85 : 0.92;
      if (chIdx < DOCUMENTARY_CHAPTERS.length - 1 && localNorm > fadeStart) {
        const nextMotion = CHAPTER_MOTION[DOCUMENTARY_CHAPTERS[chIdx + 1].id] || CHAPTER_MOTION[11];
        const nextImg = imageMap.get(nextMotion.plate);
        const bt = easeInOut((localNorm - fadeStart) / (1 - fadeStart));
        if (nextImg) {
          drawCoverImage(
            ctx,
            nextImg,
            width,
            height,
            nextMotion.fromScale,
            nextMotion.fromX,
            nextMotion.fromY,
            bt,
          );
        }
      }

      drawAtmosphericOverlays(
        ctx,
        width,
        height,
        elapsedSec,
        motion.tint,
        motion.rayColor,
        motion.hasBirds,
        chapter.id,
      );

      const titleEnd = opts.mode === 'reel' ? 3.5 : opts.mode === 'short' ? 4.5 : 6.0;
      if (clampedSec < titleEnd) {
        const titleAlpha =
          clampedSec < 0.7
            ? clampedSec / 0.7
            : clampedSec > titleEnd - 1.1
              ? Math.max(0, (titleEnd - clampedSec) / 1.1)
              : 1;
        ctx.save();
        ctx.globalAlpha = titleAlpha;
        const scrim = ctx.createRadialGradient(
          width / 2,
          height / 2,
          0,
          width / 2,
          height / 2,
          width * 0.45,
        );
        scrim.addColorStop(0, 'rgba(6, 8, 12, 0.72)');
        scrim.addColorStop(1, 'rgba(6, 8, 12, 0)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, width, height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#e2a84b';
        ctx.font = `500 ${Math.round(height * 0.02)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(t.openingCreditsSub, width / 2, height * 0.42);

        ctx.fillStyle = '#f8f3ea';
        ctx.font = `600 ${Math.round(height * 0.115)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(t.heroTitle.toUpperCase(), width / 2, height * 0.525);

        ctx.fillStyle = '#ede5d6';
        ctx.font = `italic 400 ${Math.round(height * 0.032)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(t.heroSubtitle, width / 2, height * 0.585);

        ctx.fillStyle = 'rgba(237, 229, 214, 0.72)';
        ctx.font = `500 ${Math.round(height * 0.017)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(t.copyrightNotice, width / 2, height * 0.65);
        ctx.restore();
      } else {
        const cardAlpha =
          localNorm < 0.15
            ? localNorm / 0.15
            : localNorm > 0.85
              ? (1 - localNorm) / 0.15
              : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, cardAlpha));
        const grad = ctx.createLinearGradient(0, 0, 0, height * 0.18);
        grad.addColorStop(0, 'rgba(6,8,12,0.58)');
        grad.addColorStop(1, 'rgba(6,8,12,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height * 0.18);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#e2a84b';
        ctx.font = `500 ${Math.round(height * 0.019)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(
          `${t.chapterWord.toUpperCase()} ${chapter.id} · ${loc.eraLabel.toUpperCase()}`,
          width * 0.045,
          height * 0.068,
        );
        ctx.fillStyle = '#f8f3ea';
        ctx.font = `600 ${Math.round(height * 0.042)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(loc.title, width * 0.045, height * 0.112);
        ctx.restore();

        const cueIdx =
          opts.mode === 'reel'
            ? 0
            : opts.mode === 'short'
              ? Math.min(loc.narration.length - 1, Math.floor(localNorm * loc.narration.length))
              : chapter.narration.findIndex((c) => {
                  const off = docTime - chapter.startTime;
                  return off >= c.startOffset && off <= c.endOffset;
                });
        const cueText = cueIdx >= 0 ? loc.narration[cueIdx]?.text : undefined;
        if (cueText) {
          // Trigger synchronized narrator voice inside exported audio track
          if (opts.voiceEnabled && opts.narrationPlayer && opts.audioEngine && cueIdx >= 0) {
            void opts.narrationPlayer.playCue(
              opts.audioEngine,
              chapter.id,
              cueIdx,
              cueText,
              opts.language,
              opts.voice,
              { allowBrowserSpeech: false },
            );
          }

          ctx.save();
          ctx.textAlign = 'center';
          let fontSize = Math.round(height * 0.028);
          ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
          let lines = wrapText(ctx, cueText, width * 0.78);
          if (lines.length > 4) {
            fontSize = Math.round(height * 0.022);
            ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
            lines = wrapText(ctx, cueText, width * 0.84);
          } else if (lines.length > 3) {
            fontSize = Math.round(height * 0.025);
            ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
            lines = wrapText(ctx, cueText, width * 0.82);
          }
          const lineH = fontSize * 1.36;
          const totalBlockH = lines.length * lineH;
          const scrimTop = Math.min(height * 0.74, height - totalBlockH - height * 0.12);
          const bGrad = ctx.createLinearGradient(0, scrimTop, 0, height);
          bGrad.addColorStop(0, 'rgba(6,8,12,0)');
          bGrad.addColorStop(1, 'rgba(6,8,12,0.84)');
          ctx.fillStyle = bGrad;
          ctx.fillRect(0, scrimTop, width, height - scrimTop);

          ctx.fillStyle = '#f8f3ea';
          const bottomPad = height * 0.055;
          const startY = height - bottomPad - (lines.length - 1) * lineH;
          lines.forEach((line, idx) => {
            ctx.fillText(line, width / 2, startY + idx * lineH);
          });
          ctx.restore();
        }
      }

      // Subtle corner copyright watermark throughout chapters
      if (clampedSec >= titleEnd && clampedSec <= targetDuration - 1.8) {
        ctx.save();
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(244, 239, 230, 0.55)';
        ctx.font = `500 ${Math.round(height * 0.016)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText('© 2026 ECHPRO', width * 0.96, height * 0.068);
        ctx.restore();
      }

      if (clampedSec < 0.8) {
        ctx.fillStyle = `rgba(6,8,12,${1 - clampedSec / 0.8})`;
        ctx.fillRect(0, 0, width, height);
      } else if (clampedSec > targetDuration - 1.8) {
        const endT = Math.min(1, (clampedSec - (targetDuration - 1.8)) / 1.8);
        ctx.fillStyle = `rgba(6,8,12,${endT})`;
        ctx.fillRect(0, 0, width, height);

        // Closing ECHPRO copyright credit
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, (endT - 0.15) / 0.6));
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8f3ea';
        ctx.font = `600 ${Math.round(height * 0.036)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(t.heroTitle.toUpperCase(), width / 2, height * 0.48);
        ctx.fillStyle = '#e2a84b';
        ctx.font = `500 ${Math.round(height * 0.019)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(t.copyrightNotice, width / 2, height * 0.54);
        ctx.restore();
      }

      opts.onProgress(
        Math.min(1, clampedSec / targetDuration),
        clampedSec,
        targetDuration,
        loc.title,
      );

      if (cancelled || elapsedSec >= targetDuration) {
        if (recorder && recorder.state === 'recording') {
          recorder.stop();
        }
        return;
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return donePromise;
  })();

  return { promise, stopEarly };
}
