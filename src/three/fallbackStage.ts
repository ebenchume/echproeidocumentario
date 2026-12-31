import {
  DOCUMENTARY_CHAPTERS,
  TOTAL_DURATION_SECONDS,
} from '../data/documentaryData';
import type { SceneControllerAPI } from './sceneController';

export interface KenBurnsSpec {
  plate: string;
  secondaryPlate?: string;
  fromScale: number;
  toScale: number;
  fromX: number;
  toX: number;
  fromY: number;
  toY: number;
  tint: string;
  rayColor: string;
  hasBirds: boolean;
}

export const CHAPTER_MOTION: Record<number, KenBurnsSpec> = {
  1: {
    plate: '/src/assets/images/ch1_ancient_origins_1798628330636.jpg',
    fromScale: 1.04,
    toScale: 1.16,
    fromX: -2.4,
    toX: 2.2,
    fromY: 1.0,
    toY: -1.6,
    tint: 'rgba(255, 190, 110, 0.14)',
    rayColor: 'rgba(255, 214, 145, 0.085)',
    hasBirds: true,
  },
  2: {
    plate: '/src/assets/images/ch2_coastal_sapiens_1798628331682.jpg',
    fromScale: 1.14,
    toScale: 1.03,
    fromX: 2.6,
    toX: -2.1,
    fromY: -1.2,
    toY: 0.9,
    tint: 'rgba(130, 210, 215, 0.1)',
    rayColor: 'rgba(255, 232, 185, 0.07)',
    hasBirds: true,
  },
  3: {
    plate: '/src/assets/images/ch3_bantu_ironwork_1798628331016.jpg',
    fromScale: 1.05,
    toScale: 1.16,
    fromX: 2.0,
    toX: -2.2,
    fromY: 1.5,
    toY: -1.2,
    tint: 'rgba(255, 144, 68, 0.16)',
    rayColor: 'rgba(255, 190, 118, 0.085)',
    hasBirds: false,
  },
  4: {
    plate: '/src/assets/images/ch4_bitonga_timbila_1798702484218.jpg',
    fromScale: 1.04,
    toScale: 1.15,
    fromX: -2.2,
    toX: 2.0,
    fromY: 0.8,
    toY: -1.0,
    tint: 'rgba(255, 196, 118, 0.14)',
    rayColor: 'rgba(255, 224, 158, 0.09)',
    hasBirds: true,
  },
  5: {
    plate: '/src/assets/images/ch4_dhow_bay_1798628332184.jpg',
    fromScale: 1.04,
    toScale: 1.14,
    fromX: -3.2,
    toX: 3.0,
    fromY: 0.5,
    toY: -0.7,
    tint: 'rgba(255, 204, 128, 0.12)',
    rayColor: 'rgba(255, 224, 162, 0.09)',
    hasBirds: true,
  },
  6: {
    plate: '/src/assets/images/ch5_colonial_inhambane_1798628332819.jpg',
    fromScale: 1.14,
    toScale: 1.04,
    fromX: -2.0,
    toX: 2.2,
    fromY: -1.0,
    toY: 1.2,
    tint: 'rgba(255, 190, 118, 0.11)',
    rayColor: 'rgba(255, 212, 152, 0.075)',
    hasBirds: true,
  },
  7: {
    plate: '/src/assets/images/ch7_maxixe_velha_1798702521402.jpg',
    fromScale: 1.04,
    toScale: 1.16,
    fromX: -2.5,
    toX: 2.2,
    fromY: 1.2,
    toY: -1.4,
    tint: 'rgba(255, 198, 138, 0.14)',
    rayColor: 'rgba(255, 226, 174, 0.085)',
    hasBirds: true,
  },
  8: {
    plate: '/src/assets/images/ch8_first_traders_crossing_1798702486035.jpg',
    fromScale: 1.15,
    toScale: 1.04,
    fromX: 2.4,
    toX: -2.2,
    fromY: -0.8,
    toY: 1.0,
    tint: 'rgba(255, 202, 126, 0.12)',
    rayColor: 'rgba(255, 224, 162, 0.08)',
    hasBirds: true,
  },
  9: {
    plate: '/src/assets/images/ch9_independence_1975_1798702486311.jpg',
    fromScale: 1.04,
    toScale: 1.15,
    fromX: -1.6,
    toX: 1.8,
    fromY: 1.0,
    toY: -0.8,
    tint: 'rgba(255, 184, 102, 0.15)',
    rayColor: 'rgba(255, 218, 146, 0.095)',
    hasBirds: true,
  },
  10: {
    plate: '/src/assets/images/ch8_first_traders_crossing_1798702486035.jpg',
    secondaryPlate: '/src/assets/images/ch7_modern_maxixe_1798628332754.jpg',
    fromScale: 1.05,
    toScale: 1.16,
    fromX: -1.8,
    toX: 1.8,
    fromY: 0.8,
    toY: -1.1,
    tint: 'rgba(255, 178, 96, 0.17)',
    rayColor: 'rgba(255, 212, 136, 0.1)',
    hasBirds: true,
  },
  11: {
    plate: '/src/assets/images/ch7_modern_maxixe_1798628332754.jpg',
    fromScale: 1.03,
    toScale: 1.16,
    fromX: 2.6,
    toX: -2.4,
    fromY: 1.1,
    toY: -1.3,
    tint: 'rgba(255, 168, 88, 0.15)',
    rayColor: 'rgba(255, 206, 130, 0.095)',
    hasBirds: true,
  },
  12: {
    plate: '/src/assets/images/ch12_maxixe_future_1798702486204.jpg',
    fromScale: 1.02,
    toScale: 1.15,
    fromX: -2.2,
    toX: 2.4,
    fromY: 0.9,
    toY: -1.2,
    tint: 'rgba(255, 176, 94, 0.16)',
    rayColor: 'rgba(255, 216, 142, 0.11)',
    hasBirds: true,
  },
};

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
  scale: number,
  panXPct: number,
  panYPct: number,
  alpha: number,
): void {
  if (!img.complete || img.naturalWidth === 0 || alpha <= 0.005) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = cw / ch;
  let drawW: number;
  let drawH: number;
  if (canvasRatio > imgRatio) {
    drawW = cw * scale;
    drawH = (cw / imgRatio) * scale;
  } else {
    drawH = ch * scale;
    drawW = ch * imgRatio * scale;
  }
  const x = (cw - drawW) / 2 + (panXPct / 100) * cw;
  const y = (ch - drawH) / 2 + (panYPct / 100) * ch;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

export function drawAtmosphericOverlays(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  elapsed: number,
  tint: string,
  rayColor: string,
  hasBirds: boolean,
): void {
  // Subtle sweeping volumetric golden-hour sun rays
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rayOriginX = cw * (0.76 + Math.sin(elapsed * 0.14) * 0.05);
  const rayOriginY = -ch * 0.08;
  for (let i = 0; i < 4; i++) {
    const spread = (i - 1.5) * 0.22 + Math.sin(elapsed * 0.18 + i * 1.4) * 0.03;
    const widthBottom = cw * (0.14 + (i % 2) * 0.05);
    const targetX = rayOriginX - cw * (0.28 + spread);
    const rayGrad = ctx.createLinearGradient(rayOriginX, rayOriginY, targetX, ch * 0.92);
    rayGrad.addColorStop(0, rayColor);
    rayGrad.addColorStop(0.65, rayColor.replace(/[\d.]+\)$/, '0.025)'));
    rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rayOriginX - cw * 0.02, rayOriginY);
    ctx.lineTo(rayOriginX + cw * 0.02, rayOriginY);
    ctx.lineTo(targetX + widthBottom, ch);
    ctx.lineTo(targetX - widthBottom * 0.3, ch);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm solar radial wash
  const glowX = cw * (0.72 + Math.sin(elapsed * 0.12) * 0.07);
  const glowY = ch * (0.26 + Math.cos(elapsed * 0.1) * 0.04);
  const sunGrad = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, cw * 0.56);
  sunGrad.addColorStop(0, tint);
  sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, cw, ch);

  // Delicate animated coastal wave shimmer near bottom third
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sy = ch * (0.72 + i * 0.042);
    const sx = ((elapsed * (0.018 + i * 0.004) + i * 0.27) % 1.2 - 0.1) * cw;
    const sw = cw * (0.08 + (i % 3) * 0.04);
    const alpha = 0.03 + Math.sin(elapsed * 2.2 + i * 1.6) * 0.02;
    ctx.fillStyle = `rgba(255, 224, 166, ${Math.max(0, alpha)})`;
    ctx.fillRect(sx, sy, sw, Math.max(1.5, ch * 0.0028));
  }
  ctx.restore();

  // Animated gliding coastal seabird silhouettes
  if (hasBirds) {
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 22, 18, 0.52)';
    ctx.lineWidth = Math.max(1.2, cw * 0.0014);
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const progress = ((elapsed * (0.022 + i * 0.004) + i * 0.23) % 1.28) - 0.14;
      const bx = progress * cw;
      const by = ch * (0.14 + (i % 3) * 0.075) + Math.sin(elapsed * 1.1 + i * 2.1) * (ch * 0.018);
      const wingSpan = cw * (0.007 + (i % 3) * 0.0028);
      const flap = Math.sin(elapsed * (5.2 + i * 0.5) + i * 1.7) * wingSpan * 0.55;
      ctx.beginPath();
      ctx.moveTo(bx - wingSpan, by - flap);
      ctx.quadraticCurveTo(bx - wingSpan * 0.45, by - wingSpan * 0.45, bx, by);
      ctx.quadraticCurveTo(bx + wingSpan * 0.45, by - wingSpan * 0.45, bx + wingSpan, by - flap);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Drifting golden atmospheric motes / embers
  ctx.save();
  for (let i = 0; i < 38; i++) {
    const mx = (((i * 0.173) + elapsed * (0.008 + (i % 5) * 0.003)) % 1) * cw;
    const my = ((((i * 0.319) - elapsed * (0.006 + (i % 3) * 0.0025)) % 1) + 1) % 1 * ch;
    const twinkle = 0.55 + Math.sin(elapsed * 1.9 + i * 0.9) * 0.45;
    const r = (1.1 + (i % 4) * 0.72) * (cw / 1280);
    ctx.fillStyle = `rgba(255, 224, 168, ${(0.12 + (i % 4) * 0.055) * twinkle})`;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Gentle cinema vignette
  const vig = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.32, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,7,10,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cw, ch);
}

/**
 * Seamless 2D Canvas cinematic documentary animation engine used automatically
 * whenever WebGL is disabled or unavailable in the user's browser environment.
 */
export function createCinematicFallbackStage(
  container: HTMLDivElement,
  onTimeTick?: (nextTime: number) => void,
): SceneControllerAPI {
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  const imageCache = new Map<string, HTMLImageElement>();
  const uniquePaths = Array.from(
    new Set(
      Object.values(CHAPTER_MOTION).flatMap((m) =>
        m.secondaryPlate ? [m.plate, m.secondaryPlate] : [m.plate],
      ),
    ),
  );
  for (const src of uniquePaths) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.src = src;
    imageCache.set(src, img);
  }

  let width = 1;
  let height = 1;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let docTime = 500;
  let isPlaying = false;
  let visualElapsed = 0;
  let lastWall = performance.now();
  let lastEmit = 0;
  let rafId = 0;
  let disposed = false;

  const drawSceneToContext = (
    targetCtx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    seconds: number,
    elapsed: number,
  ) => {
    const baseGrad = targetCtx.createLinearGradient(0, 0, 0, ch);
    baseGrad.addColorStop(0, '#182436');
    baseGrad.addColorStop(0.6, '#5c3f2c');
    baseGrad.addColorStop(1, '#14171d');
    targetCtx.fillStyle = baseGrad;
    targetCtx.fillRect(0, 0, cw, ch);

    let chIdx = 0;
    for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
      if (seconds >= DOCUMENTARY_CHAPTERS[i].startTime) {
        chIdx = i;
        break;
      }
    }
    const chapter = DOCUMENTARY_CHAPTERS[chIdx];
    const dur = Math.max(0.01, chapter.endTime - chapter.startTime);
    const localSec = Math.max(0, Math.min(dur, seconds - chapter.startTime));
    const tNorm = localSec / dur;
    const motion = CHAPTER_MOTION[chapter.id] || CHAPTER_MOTION[11];

    const eased = easeInOut(tNorm);
    const scale = motion.fromScale + (motion.toScale - motion.fromScale) * eased;
    const panX = motion.fromX + (motion.toX - motion.fromX) * eased;
    const panY = motion.fromY + (motion.toY - motion.fromY) * eased;

    const primaryImg = imageCache.get(motion.plate);
    if (primaryImg) {
      drawCoverImage(targetCtx, primaryImg, cw, ch, scale, panX, panY, 1);
    }

    // Chapter 6 dramatic transition into modern Maxixe
    if (motion.secondaryPlate) {
      const secImg = imageCache.get(motion.secondaryPlate);
      if (secImg) {
        drawCoverImage(
          targetCtx,
          secImg,
          cw,
          ch,
          scale * 1.02,
          -panX * 0.6,
          -panY * 0.5,
          easeInOut(tNorm),
        );
      }
    }

    // Smooth cross-dissolve into next chapter
    const blendWin = 2.8;
    if (chIdx < DOCUMENTARY_CHAPTERS.length - 1 && localSec > dur - blendWin) {
      const nextChapter = DOCUMENTARY_CHAPTERS[chIdx + 1];
      const nextMotion = CHAPTER_MOTION[nextChapter.id] || CHAPTER_MOTION[11];
      const nextImg = imageCache.get(nextMotion.plate);
      const bt = easeInOut((localSec - (dur - blendWin)) / blendWin);
      if (nextImg) {
        drawCoverImage(
          targetCtx,
          nextImg,
          cw,
          ch,
          nextMotion.fromScale,
          nextMotion.fromX,
          nextMotion.fromY,
          bt,
        );
      }
    }

    drawAtmosphericOverlays(
      targetCtx,
      cw,
      ch,
      elapsed,
      motion.tint,
      motion.rayColor,
      motion.hasBirds,
    );
  };

  const tick = () => {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastWall) / 1000));
    lastWall = now;
    visualElapsed += dt;

    if (isPlaying) {
      docTime += dt;
      if (docTime >= TOTAL_DURATION_SECONDS) {
        docTime = TOTAL_DURATION_SECONDS;
        isPlaying = false;
      }
      if (now - lastEmit > 120) {
        lastEmit = now;
        onTimeTick?.(docTime);
      }
    }

    drawSceneToContext(ctx, width, height, docTime, visualElapsed);
    rafId = requestAnimationFrame(tick);
  };
  tick();

  const export4KSnapshot = (timeSeconds: number) => {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = 3840;
    outCanvas.height = 2160;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;
    drawSceneToContext(outCtx, 3840, 2160, timeSeconds, visualElapsed);
    const dataUrl = outCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `maxixe-documentary-${Math.round(timeSeconds)}s-3840x2160.png`;
    a.click();
  };

  return {
    setDocumentaryTime: (seconds: number) => {
      docTime = Math.max(0, Math.min(TOTAL_DURATION_SECONDS, seconds));
    },
    setPlaying: (playing: boolean) => {
      isPlaying = playing;
      if (playing && docTime >= TOTAL_DURATION_SECONDS - 0.1) {
        docTime = 0;
      }
      lastWall = performance.now();
    },
    setFreeCamera: () => {
      // Free 3D orbit is only active in WebGL mode
    },
    export4KSnapshot,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}
