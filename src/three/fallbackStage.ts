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
  13: {
    plate: '/src/assets/images/ch13_healer_night_chambone_1798704392095.jpg',
    fromScale: 1.03,
    toScale: 1.14,
    fromX: -1.6,
    toX: 1.8,
    fromY: 0.8,
    toY: -0.9,
    tint: 'rgba(232, 134, 58, 0.12)',
    rayColor: 'rgba(255, 174, 92, 0.045)',
    hasBirds: false,
  },
  14: {
    plate: '/src/assets/images/ch14_dawn_departure_maxixe_1798704392738.jpg',
    fromScale: 1.05,
    toScale: 1.16,
    fromX: 1.4,
    toX: -1.6,
    fromY: -0.6,
    toY: 0.8,
    tint: 'rgba(156, 176, 198, 0.12)',
    rayColor: 'rgba(220, 224, 232, 0.055)',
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

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  if (canvasRatio < 1.15) {
    // Portrait phones & vertical tablets: ambient soft backdrop + crisp uncropped cinema frame
    // so people, boats, palms, cowrie shells, and brazier remain 100% visible!
    const bgH = ch * 1.06;
    const bgW = bgH * imgRatio;
    const bgX = (cw - bgW) / 2;
    const bgY = (ch - bgH) / 2;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha)) * 0.34;
    ctx.drawImage(img, bgX, bgY, bgW, bgH);
    ctx.restore();

    const frameW = cw;
    const frameH = cw / imgRatio;
    const gentleScale = 1 + (scale - 1) * 0.42;
    const drawW = frameW * gentleScale;
    const drawH = frameH * gentleScale;
    const shiftX = (panXPct / 100) * frameW * 0.35;
    const shiftY = (panYPct / 100) * frameH * 0.25;
    // Place slightly above geometric center so subtitles & bottom dock never cover the photo
    const centerY = ch * 0.43;
    const fx = (cw - drawW) / 2 + shiftX;
    const fy = centerY - drawH / 2 + shiftY;

    // Soft top & bottom fade into the dark cinema background
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, centerY - frameH / 2, cw, frameH);
    ctx.clip();
    ctx.drawImage(img, fx, fy, drawW, drawH);
    ctx.restore();

    const topFade = ctx.createLinearGradient(0, centerY - frameH / 2, 0, centerY - frameH * 0.34);
    topFade.addColorStop(0, 'rgba(9,11,15,0.82)');
    topFade.addColorStop(1, 'rgba(9,11,15,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, centerY - frameH / 2, cw, frameH * 0.16);

    const botFade = ctx.createLinearGradient(0, centerY + frameH * 0.34, 0, centerY + frameH / 2);
    botFade.addColorStop(0, 'rgba(9,11,15,0)');
    botFade.addColorStop(1, 'rgba(9,11,15,0.88)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, centerY + frameH * 0.34, cw, frameH * 0.16);
  } else {
    // Landscape desktops & tablets: full-bleed cover with Ken Burns motion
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
    ctx.drawImage(img, x, y, drawW, drawH);
  }
  ctx.restore();
}

function drawSwayingPalmSilhouette(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  height: number,
  leanDir: 1 | -1,
  elapsed: number,
  phase: number,
) {
  const sway = Math.sin(elapsed * 1.35 + phase) * height * 0.045;
  const topX = baseX + leanDir * height * 0.16 + sway;
  const topY = baseY - height;

  ctx.save();
  ctx.strokeStyle = 'rgba(14, 16, 18, 0.42)';
  ctx.fillStyle = 'rgba(14, 16, 18, 0.4)';
  ctx.lineCap = 'round';

  // Curved slender trunk
  ctx.lineWidth = Math.max(3, height * 0.032);
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(
    baseX + leanDir * height * 0.04 + sway * 0.4,
    baseY - height * 0.55,
    topX,
    topY,
  );
  ctx.stroke();

  // Swaying arching palm fronds
  const frondAngles = [-2.5, -2.0, -1.4, -0.7, -0.15, 0.4, 0.95, 2.9];
  for (let i = 0; i < frondAngles.length; i++) {
    const a = frondAngles[i] + Math.sin(elapsed * 1.9 + phase + i * 0.8) * 0.09;
    const len = height * (0.28 + (i % 3) * 0.055);
    const fx = topX + Math.cos(a) * len;
    const fy = topY + Math.sin(a) * len + len * 0.22;
    const cx = topX + Math.cos(a) * len * 0.55;
    const cy = topY + Math.sin(a) * len * 0.55 - len * 0.16;

    ctx.lineWidth = Math.max(1.8, height * 0.015);
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cx, cy, fx, fy);
    ctx.stroke();

    // Subtle frond leaflet feather silhouette
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cx, cy - height * 0.018, fx, fy);
    ctx.quadraticCurveTo(cx, cy + height * 0.032, topX, topY);
    ctx.fill();
  }
  ctx.restore();
}

function drawMovingDhow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dir: 1 | -1,
  elapsed: number,
  phase: number,
) {
  const bob = Math.sin(elapsed * 1.7 + phase) * size * 0.05;
  const tilt = Math.sin(elapsed * 1.25 + phase) * 0.06;
  const billow = Math.sin(elapsed * 3.1 + phase) * size * 0.08;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir, 1);
  ctx.rotate(tilt);

  // Subtle trailing wake ripple
  ctx.strokeStyle = 'rgba(240, 245, 240, 0.24)';
  ctx.lineWidth = Math.max(1, size * 0.025);
  ctx.beginPath();
  ctx.moveTo(-size * 0.55, size * 0.08);
  ctx.quadraticCurveTo(-size * 1.05, size * 0.11, -size * 1.65, size * 0.06);
  ctx.stroke();

  // Tapered wooden hull
  ctx.fillStyle = 'rgba(22, 18, 16, 0.62)';
  ctx.beginPath();
  ctx.moveTo(-size * 0.58, -size * 0.08);
  ctx.lineTo(size * 0.68, -size * 0.06);
  ctx.quadraticCurveTo(size * 0.45, size * 0.14, 0, size * 0.14);
  ctx.quadraticCurveTo(-size * 0.48, size * 0.12, -size * 0.58, -size * 0.08);
  ctx.fill();

  // Mast
  ctx.strokeStyle = 'rgba(28, 22, 18, 0.65)';
  ctx.lineWidth = Math.max(1.2, size * 0.032);
  ctx.beginPath();
  ctx.moveTo(size * 0.05, -size * 0.05);
  ctx.lineTo(size * 0.16, -size * 0.85);
  ctx.stroke();

  // Billowing animated triangular lateen sail
  ctx.fillStyle = 'rgba(248, 236, 212, 0.72)';
  ctx.beginPath();
  ctx.moveTo(size * 0.46, -size * 0.22);
  ctx.quadraticCurveTo(size * 0.26 + billow, -size * 0.68, -size * 0.16, -size * 1.12);
  ctx.quadraticCurveTo(-size * 0.08 + billow * 0.7, -size * 0.52, -size * 0.34, -size * 0.14);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawLeapingDolphin2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  waterY: number,
  span: number,
  height: number,
  cycle: number,
) {
  if (cycle < 0.48) {
    const u = cycle / 0.48;
    const dx = x + (u - 0.5) * span;
    const dy = waterY - 4 * u * (1 - u) * height + height * 0.08;
    const pitch = -Math.atan((4 * (1 - 2 * u) * height) / span);
    const s = Math.max(8, span * 0.22);

    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(pitch);
    ctx.fillStyle = 'rgba(30, 52, 66, 0.76)';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.52, s * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 0.14);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.36, -s * 0.26, -s * 0.12);
    ctx.fill();
    // Fluke tail
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, 0);
    ctx.lineTo(-s * 0.66, -s * 0.18);
    ctx.lineTo(-s * 0.6, 0);
    ctx.lineTo(-s * 0.66, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Water splash rings on exit & re-entry
  const ringT = cycle >= 0.45 && cycle < 0.78 ? (cycle - 0.45) / 0.33 : cycle < 0.2 ? cycle / 0.2 : -1;
  if (ringT >= 0) {
    const rx = cycle >= 0.45 ? x + span * 0.5 : x - span * 0.5;
    ctx.save();
    ctx.strokeStyle = `rgba(235, 246, 245, ${(1 - ringT) * 0.62})`;
    ctx.lineWidth = Math.max(1.2, span * 0.02);
    ctx.beginPath();
    ctx.ellipse(rx, waterY, span * (0.08 + ringT * 0.28), span * (0.025 + ringT * 0.075), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWalkingPerson2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  height: number,
  dir: 1 | -1,
  elapsed: number,
  phase: number,
) {
  const stride = Math.sin(elapsed * 5.6 + phase) * 0.42;
  const bob = Math.abs(Math.sin(elapsed * 5.6 + phase)) * height * 0.05;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(dir, 1);
  ctx.strokeStyle = 'rgba(18, 16, 18, 0.66)';
  ctx.fillStyle = 'rgba(18, 16, 18, 0.66)';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.6, height * 0.09);

  // Legs
  ctx.beginPath();
  ctx.moveTo(0, -height * 0.42);
  ctx.lineTo(Math.sin(stride) * height * 0.26, 0);
  ctx.moveTo(0, -height * 0.42);
  ctx.lineTo(-Math.sin(stride) * height * 0.26, 0);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(0, -height * 0.4);
  ctx.lineTo(0, -height * 0.78);
  ctx.stroke();

  // Arms swinging
  ctx.lineWidth = Math.max(1.3, height * 0.07);
  ctx.beginPath();
  ctx.moveTo(0, -height * 0.72);
  ctx.lineTo(-Math.sin(stride) * height * 0.2, -height * 0.46);
  ctx.moveTo(0, -height * 0.72);
  ctx.lineTo(Math.sin(stride) * height * 0.2, -height * 0.46);
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(0, -height * 0.89, height * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTalkingPair2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  height: number,
  elapsed: number,
  phase: number,
) {
  const turn = Math.sin(elapsed * 1.4 + phase);
  const gap = height * 0.68;
  const drawSpeaker = (sx: number, facing: 1 | -1, talking: boolean) => {
    const gesture = talking ? Math.sin(elapsed * 5.2 + phase) * 0.35 : 0;
    ctx.save();
    ctx.translate(sx, groundY);
    ctx.scale(facing, 1);
    ctx.strokeStyle = 'rgba(20, 16, 16, 0.7)';
    ctx.fillStyle = 'rgba(20, 16, 16, 0.7)';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.6, height * 0.09);
    // Legs
    ctx.beginPath();
    ctx.moveTo(-height * 0.06, -height * 0.42);
    ctx.lineTo(-height * 0.1, 0);
    ctx.moveTo(height * 0.06, -height * 0.42);
    ctx.lineTo(height * 0.1, 0);
    ctx.stroke();
    // Torso
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.4);
    ctx.lineTo(0, -height * 0.78);
    ctx.stroke();
    // Expressive gesturing arm
    ctx.lineWidth = Math.max(1.3, height * 0.068);
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.7);
    ctx.lineTo(height * (talking ? 0.28 : 0.14), -height * (0.52 + Math.max(0, gesture) * 0.35));
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(0, -height * 0.89 + (talking ? Math.sin(elapsed * 6) * height * 0.015 : 0), height * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawSpeaker(x - gap * 0.5, 1, turn >= 0);
  drawSpeaker(x + gap * 0.5, -1, turn < 0);

  // Subtle animated golden speech-wave arcs floating between speakers
  const life = (elapsed * 0.75 + phase) % 1;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 224, 162, ${Math.sin(life * Math.PI) * 0.55})`;
  ctx.lineWidth = Math.max(1.2, height * 0.032);
  ctx.beginPath();
  ctx.arc(
    x + (turn >= 0 ? -gap * 0.15 : gap * 0.15),
    groundY - height * 0.92 - life * height * 0.28,
    height * (0.08 + life * 0.18),
    -Math.PI * 0.75,
    -Math.PI * 0.25,
  );
  ctx.stroke();
  ctx.restore();
}

function drawBoundingAntelope2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  size: number,
  elapsed: number,
  phase: number,
) {
  const hop = Math.pow(Math.abs(Math.sin(elapsed * 4.4 + phase)), 0.85) * size * 0.68;
  const legSpread = Math.sin(elapsed * 4.4 + phase) * 0.55;
  ctx.save();
  ctx.translate(x, groundY - size * 0.55 - hop);
  ctx.rotate(-Math.cos(elapsed * 4.4 + phase) * 0.2);
  ctx.fillStyle = 'rgba(30, 22, 16, 0.58)';
  ctx.strokeStyle = 'rgba(30, 22, 16, 0.58)';
  ctx.lineWidth = Math.max(1.2, size * 0.09);
  ctx.lineCap = 'round';
  // Body
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.48, size * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Neck & head
  ctx.beginPath();
  ctx.moveTo(size * 0.34, -size * 0.05);
  ctx.lineTo(size * 0.56, -size * 0.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size * 0.62, -size * 0.46, size * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // Legs bounding
  ctx.beginPath();
  ctx.moveTo(size * 0.3, size * 0.1);
  ctx.lineTo(size * (0.3 + Math.sin(legSpread) * 0.32), size * 0.58);
  ctx.moveTo(-size * 0.3, size * 0.1);
  ctx.lineTo(-size * (0.3 + Math.sin(legSpread) * 0.32), size * 0.58);
  ctx.stroke();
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
  chapterId = 11,
): void {
  const isPortraitFrame = cw / ch < 1.15;
  const isWaterChapter = !isPortraitFrame && [2, 4, 5, 6, 7, 8, 10, 11, 12].includes(chapterId);
  const isWildlifeChapter = !isPortraitFrame && [1, 2, 3, 4, 7].includes(chapterId);
  const isBusyCity = !isPortraitFrame && [10, 11, 12].includes(chapterId);
  const isFireChapter = [1, 3, 4, 13].includes(chapterId);
  const hasPeopleScene = !isPortraitFrame && [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12].includes(chapterId);
  const drawBirds = !isPortraitFrame && hasBirds;

  // Subtle drifting layered golden-hour cloud wisps near upper sky
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const cx = (((elapsed * (0.008 + i * 0.0025) + i * 0.28) % 1.35) - 0.18) * cw;
    const cy = ch * (0.1 + (i % 3) * 0.085);
    const rw = cw * (0.14 + (i % 2) * 0.06);
    const rh = ch * 0.04;
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rw);
    cg.addColorStop(0, 'rgba(255, 232, 198, 0.085)');
    cg.addColorStop(1, 'rgba(255, 232, 198, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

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

  // Realistic layered rolling ocean wave crests, whitecaps & golden shimmer
  if (isWaterChapter) {
    ctx.save();
    for (let row = 0; row < 5; row++) {
      const baseY = ch * (0.68 + row * 0.056);
      const amp = ch * (0.004 + row * 0.0014);
      const speed = 1.2 + row * 0.35;
      ctx.strokeStyle = `rgba(255, 232, 186, ${0.07 + row * 0.014})`;
      ctx.lineWidth = Math.max(1.2, ch * 0.0022);
      ctx.beginPath();
      for (let px = 0; px <= cw; px += Math.max(18, cw / 36)) {
        const wy =
          baseY +
          Math.sin(px * 0.012 + elapsed * speed + row * 1.3) * amp +
          Math.cos(px * 0.026 - elapsed * (speed * 0.7)) * amp * 0.45;
        if (px === 0) ctx.moveTo(px, wy);
        else ctx.lineTo(px, wy);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const sy = ch * (0.69 + (i % 5) * 0.048);
      const sx = ((elapsed * (0.022 + i * 0.004) + i * 0.21) % 1.25 - 0.12) * cw;
      const sw = cw * (0.05 + (i % 3) * 0.032);
      const alpha = 0.045 + Math.sin(elapsed * 2.6 + i * 1.6) * 0.03;
      ctx.fillStyle = `rgba(255, 236, 198, ${Math.max(0, alpha)})`;
      ctx.fillRect(sx, sy, sw, Math.max(1.5, ch * 0.0028));
    }
    ctx.restore();

    // Sailing dhows with animated billowing sails gliding across bay horizon
    const dhow1X = (((elapsed * 0.018 + 0.15) % 1.24) - 0.12) * cw;
    drawMovingDhow(ctx, dhow1X, ch * 0.65, ch * 0.072, 1, elapsed, 0.3);
    const dhow2X = (1.12 - ((elapsed * 0.013 + 0.48) % 1.24)) * cw;
    drawMovingDhow(ctx, dhow2X, ch * 0.62, ch * 0.054, -1, elapsed, 1.9);

    // Leaping dolphins arcing over the bay water with circular splash rings
    const dCycle1 = ((elapsed + 0.4) % 5.4) / 5.4;
    drawLeapingDolphin2D(ctx, cw * 0.34, ch * 0.72, cw * 0.1, ch * 0.085, dCycle1);
    const dCycle2 = ((elapsed + 2.8) % 6.2) / 6.2;
    drawLeapingDolphin2D(ctx, cw * 0.66, ch * 0.76, cw * 0.095, ch * 0.078, dCycle2);
  }

  // Swaying realistic coastal palms framing screen edges subtly
  if (isWaterChapter) {
    drawSwayingPalmSilhouette(ctx, cw * 0.035, ch * 0.99, ch * 0.34, 1, elapsed, 0.2);
    drawSwayingPalmSilhouette(ctx, cw * 0.97, ch * 0.99, ch * 0.3, -1, elapsed, 1.7);
  }

  // Bounding savanna antelope silhouettes on early origins / village chapters
  if (isWildlifeChapter) {
    const a1x = (((elapsed * 0.042 + 0.1) % 1.2) - 0.1) * cw;
    drawBoundingAntelope2D(ctx, a1x, ch * 0.72, ch * 0.042, elapsed, 0.4);
    const a2x = (((elapsed * 0.038 + 0.22) % 1.2) - 0.1) * cw;
    drawBoundingAntelope2D(ctx, a2x, ch * 0.735, ch * 0.036, elapsed, 1.7);
  }

  // Busy city traffic glow streams (warm headlights & crimson taillights) along Marginal
  if (isBusyCity) {
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const laneY = ch * (dir === 1 ? 0.785 : 0.805);
      const raw = (elapsed * (0.075 + (i % 3) * 0.018) + i * 0.17) % 1.2;
      const cx = (dir === 1 ? raw - 0.1 : 1.1 - raw) * cw;
      const beamW = cw * 0.022;
      ctx.fillStyle = dir === 1 ? 'rgba(255, 232, 162, 0.65)' : 'rgba(240, 82, 62, 0.62)';
      ctx.beginPath();
      ctx.ellipse(cx, laneY, beamW, Math.max(1.8, ch * 0.0038), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Walking & talking people silhouettes gracefully animating in the foreground promenade
  if (hasPeopleScene) {
    const groundY = ch * 0.84;
    const pSize = ch * 0.058;
    const w1x = (((elapsed * 0.028 + 0.14) % 1.18) - 0.09) * cw;
    drawWalkingPerson2D(ctx, w1x, groundY, pSize, 1, elapsed, 0.2);
    const w2x = (1.09 - ((elapsed * 0.024 + 0.56) % 1.18)) * cw;
    drawWalkingPerson2D(ctx, w2x, groundY + ch * 0.012, pSize * 0.94, -1, elapsed, 1.5);
    if (isBusyCity || chapterId === 9) {
      const w3x = (((elapsed * 0.032 + 0.62) % 1.18) - 0.09) * cw;
      drawWalkingPerson2D(ctx, w3x, groundY + ch * 0.008, pSize * 0.96, 1, elapsed, 2.4);
    }
    drawTalkingPair2D(ctx, cw * 0.16, groundY + ch * 0.015, pSize * 1.04, elapsed, 0.9);
    if (isBusyCity || chapterId === 7 || chapterId === 9) {
      drawTalkingPair2D(ctx, cw * 0.82, groundY + ch * 0.01, pSize, elapsed, 2.6);
    }
  }

  // Animated gliding coastal seabird silhouettes
  if (drawBirds) {
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 22, 18, 0.54)';
    ctx.lineWidth = Math.max(1.2, cw * 0.0014);
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const progress = ((elapsed * (0.022 + i * 0.0038) + i * 0.17) % 1.28) - 0.14;
      const bx = progress * cw;
      const by = ch * (0.12 + (i % 4) * 0.068) + Math.sin(elapsed * 1.15 + i * 2.1) * (ch * 0.018);
      const wingSpan = cw * (0.0068 + (i % 3) * 0.0028);
      const flap = Math.sin(elapsed * (5.2 + i * 0.45) + i * 1.7) * wingSpan * 0.58;
      ctx.beginPath();
      ctx.moveTo(bx - wingSpan, by - flap);
      ctx.quadraticCurveTo(bx - wingSpan * 0.45, by - wingSpan * 0.45, bx, by);
      ctx.quadraticCurveTo(bx + wingSpan * 0.45, by - wingSpan * 0.45, bx + wingSpan, by - flap);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Drifting golden atmospheric motes / warm campfire sparks
  ctx.save();
  const moteCount = isFireChapter ? 54 : 38;
  for (let i = 0; i < moteCount; i++) {
    const mx = (((i * 0.173) + elapsed * (0.008 + (i % 5) * 0.003)) % 1) * cw;
    const my = ((((i * 0.319) - elapsed * (isFireChapter ? 0.016 : 0.006 + (i % 3) * 0.0025)) % 1) + 1) % 1 * ch;
    const twinkle = 0.55 + Math.sin(elapsed * 2.2 + i * 0.9) * 0.45;
    const r = (1.1 + (i % 4) * 0.72) * (cw / 1280);
    ctx.fillStyle = isFireChapter
      ? `rgba(255, 178, 92, ${(0.18 + (i % 4) * 0.08) * twinkle})`
      : `rgba(255, 224, 168, ${(0.12 + (i % 4) * 0.055) * twinkle})`;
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

  const isCompact =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)').matches);

  // Lazy windowed image cache: load current + adjacent chapters instead of decoding all 13 at once
  const imageCache = new Map<string, HTMLImageElement>();
  const ensureLoaded = (src: string | undefined): HTMLImageElement | undefined => {
    if (!src) return undefined;
    const existing = imageCache.get(src);
    if (existing) return existing;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.src = src;
    imageCache.set(src, img);
    return img;
  };

  let lastPrefetchedCh = -1;
  const prefetchAroundChapter = (chIdx: number) => {
    if (chIdx === lastPrefetchedCh) return;
    lastPrefetchedCh = chIdx;
    for (let d = -1; d <= 1; d++) {
      const chItem = DOCUMENTARY_CHAPTERS[chIdx + d];
      if (!chItem) continue;
      const spec = CHAPTER_MOTION[chItem.id];
      if (!spec) continue;
      ensureLoaded(spec.plate);
      if (spec.secondaryPlate) ensureLoaded(spec.secondaryPlate);
    }
  };

  let width = 1;
  let height = 1;
  const resize = () => {
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(rawDpr, isCompact ? 1.25 : 1.5);
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let docTime = isCompact ? 0 : 500;
  let isPlaying = false;
  let visualElapsed = 0;
  let lastWall = performance.now();
  let lastDraw = 0;
  let lastEmit = 0;
  let rafId = 0;
  let disposed = false;

  // Immediately warm up opening chapter image so the first frame is crisp right away
  prefetchAroundChapter(isCompact ? 0 : 10);

  const drawSceneToContext = (
    targetCtx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    seconds: number,
    elapsed: number,
  ) => {
    const baseGrad = targetCtx.createLinearGradient(0, 0, 0, ch);
    baseGrad.addColorStop(0, '#0a0e16');
    baseGrad.addColorStop(0.5, '#192230');
    baseGrad.addColorStop(1, '#080a0e');
    targetCtx.fillStyle = baseGrad;
    targetCtx.fillRect(0, 0, cw, ch);

    let chIdx = 0;
    for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
      if (seconds >= DOCUMENTARY_CHAPTERS[i].startTime) {
        chIdx = i;
        break;
      }
    }
    prefetchAroundChapter(chIdx);

    const chapter = DOCUMENTARY_CHAPTERS[chIdx];
    const dur = Math.max(0.01, chapter.endTime - chapter.startTime);
    const localSec = Math.max(0, Math.min(dur, seconds - chapter.startTime));
    const tNorm = localSec / dur;
    const motion = CHAPTER_MOTION[chapter.id] || CHAPTER_MOTION[11];

    const eased = easeInOut(tNorm);
    const scale = motion.fromScale + (motion.toScale - motion.fromScale) * eased;
    const panX = motion.fromX + (motion.toX - motion.fromX) * eased;
    const panY = motion.fromY + (motion.toY - motion.fromY) * eased;

    const primaryImg = ensureLoaded(motion.plate);
    if (primaryImg) {
      drawCoverImage(targetCtx, primaryImg, cw, ch, scale, panX, panY, 1);
    }

    // Chapter 10 dramatic transition into modern Maxixe
    if (motion.secondaryPlate) {
      const secImg = ensureLoaded(motion.secondaryPlate);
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
      const nextImg = ensureLoaded(nextMotion.plate);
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
      chapter.id,
    );
  };

  const tick = () => {
    if (disposed) return;
    const now = performance.now();
    const minFrameMs = isCompact ? (isPlaying ? 32 : 55) : 16;
    if (now - lastDraw >= minFrameMs) {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastWall) / 1000));
      lastWall = now;
      lastDraw = now;
      visualElapsed += dt;

      if (isPlaying) {
        docTime += dt;
        if (docTime >= TOTAL_DURATION_SECONDS) {
          docTime = TOTAL_DURATION_SECONDS;
          isPlaying = false;
        }
        if (now - lastEmit > 140) {
          lastEmit = now;
          onTimeTick?.(docTime);
        }
      }

      drawSceneToContext(ctx, width, height, docTime, visualElapsed);
    }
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
