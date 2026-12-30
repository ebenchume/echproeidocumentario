import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  anisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for consistent textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ProceduralTextureLibrary {
  plasterOchre: THREE.CanvasTexture;
  plasterWhite: THREE.CanvasTexture;
  terracottaRoof: THREE.CanvasTexture;
  thatchRoof: THREE.CanvasTexture;
  woodPlanks: THREE.CanvasTexture;
  dhowSail: THREE.CanvasTexture;
  promenadeTile: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
  modernFacadeWarm: THREE.CanvasTexture;
  modernFacadeIvory: THREE.CanvasTexture;
  modernFacadeTeal: THREE.CanvasTexture;
  capulanaAwnings: THREE.CanvasTexture[];
  smokeSprite: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureLibrary {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Weathered colonial ochre plaster
  const makePlaster = (base: string, tintA: string, tintB: string, seed: number) => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = mulberry32(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rand() > 0.5 ? tintA : tintB;
      ctx.globalAlpha = 0.04 + rand() * 0.08;
      ctx.beginPath();
      ctx.arc(rand() * 256, rand() * 256, 4 + rand() * 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.06;
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = '#3a2c1f';
      ctx.fillRect(0, y, 256, 1 + rand() * 2);
    }
    ctx.globalAlpha = 1;
    return track(finalizeTexture(c, 2, 2, true, aniso));
  };

  const plasterOchre = makePlaster('#d39c5f', '#e7bd84', '#9e6c3b', 101);
  const plasterWhite = makePlaster('#e7dfd1', '#f5f0e6', '#bfb29e', 202);

  // 2. Terracotta barrel-tile roof
  const [rc, rctx] = makeCanvas(256, 256);
  const rrand = mulberry32(303);
  rctx.fillStyle = '#99472b';
  rctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    for (let col = 0; col < 16; col++) {
      const x = col * 16;
      const shade = Math.floor(rrand() * 32) - 16;
      rctx.fillStyle = `rgb(${164 + shade}, ${78 + Math.floor(shade * 0.6)}, ${48 + Math.floor(shade * 0.4)})`;
      rctx.fillRect(x, y, 14, 15);
      rctx.fillStyle = 'rgba(40, 14, 6, 0.35)';
      rctx.fillRect(x + 13, y, 3, 16);
      rctx.fillRect(x, y + 14, 16, 2);
      rctx.fillStyle = 'rgba(255, 210, 175, 0.14)';
      rctx.fillRect(x + 2, y + 1, 5, 13);
    }
  }
  const terracottaRoof = track(finalizeTexture(rc, 3, 2, true, aniso));

  // 3. Woven thatch roof
  const [tc, tctx] = makeCanvas(256, 256);
  const trand = mulberry32(404);
  tctx.fillStyle = '#8b6a3b';
  tctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = trand() * 256;
    const y = trand() * 256;
    const len = 14 + trand() * 28;
    const pick = trand();
    tctx.strokeStyle = pick < 0.33 ? '#a98449' : pick < 0.66 ? '#6b4f29' : '#c09c5e';
    tctx.lineWidth = 1 + trand() * 1.4;
    tctx.globalAlpha = 0.55;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + (trand() - 0.5) * 3.5, y + len);
    tctx.stroke();
  }
  tctx.globalAlpha = 1;
  const thatchRoof = track(finalizeTexture(tc, 4, 2, true, aniso));

  // 4. Aged wooden planks
  const [wc, wctx] = makeCanvas(256, 256);
  const wrand = mulberry32(505);
  wctx.fillStyle = '#5e3d24';
  wctx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 12; p++) {
    const y = p * (256 / 12);
    const v = Math.floor(wrand() * 24) - 12;
    wctx.fillStyle = `rgb(${96 + v}, ${62 + Math.floor(v * 0.7)}, ${38 + Math.floor(v * 0.5)})`;
    wctx.fillRect(0, y, 256, 20);
    wctx.fillStyle = 'rgba(24,12,6,0.45)';
    wctx.fillRect(0, y + 20, 256, 2);
    for (let g = 0; g < 18; g++) {
      wctx.fillStyle = 'rgba(40,20,10,0.18)';
      wctx.fillRect(0, y + wrand() * 19, 256, 1);
    }
  }
  const woodPlanks = track(finalizeTexture(wc, 2, 1, true, aniso));

  // 5. Cream cotton lateen dhow sail
  const [sc, sctx] = makeCanvas(256, 256);
  const srand = mulberry32(606);
  sctx.fillStyle = '#efe3c6';
  sctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    sctx.fillStyle = 'rgba(130, 98, 60, 0.22)';
    sctx.fillRect(x, 0, 2, 256);
    sctx.fillStyle = `rgba(218, 196, 152, ${0.15 + srand() * 0.15})`;
    sctx.fillRect(x + 2, 0, 30, 256);
  }
  // subtle woven grain
  for (let i = 0; i < 600; i++) {
    sctx.fillStyle = 'rgba(115, 86, 52, 0.05)';
    sctx.fillRect(srand() * 256, srand() * 256, 16, 1);
  }
  const dhowSail = track(finalizeTexture(sc, 1, 1, true, aniso));

  // 6. Concrete Marginal promenade paving tiles
  const [pc, pctx] = makeCanvas(256, 256);
  const prand = mulberry32(707);
  pctx.fillStyle = '#c8bfb0';
  pctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const shade = Math.floor(prand() * 18) - 9;
      pctx.fillStyle = `rgb(${198 + shade}, ${189 + shade}, ${174 + shade})`;
      pctx.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
    }
  }
  const promenadeTile = track(finalizeTexture(pc, 4, 34, true, aniso));

  // 7. Asphalt coastal avenue with dashed center line
  const [ac, actx] = makeCanvas(256, 256);
  const arand = mulberry32(808);
  actx.fillStyle = '#36383c';
  actx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const g = 45 + Math.floor(arand() * 28);
    actx.fillStyle = `rgb(${g},${g},${g + 2})`;
    actx.fillRect(arand() * 256, arand() * 256, 2, 2);
  }
  // Curb lines
  actx.fillStyle = '#d8d0c0';
  actx.fillRect(10, 0, 5, 256);
  actx.fillRect(241, 0, 5, 256);
  // Dashed warm golden road divider
  actx.fillStyle = '#d9b563';
  for (let y = 12; y < 256; y += 64) {
    actx.fillRect(125, y, 6, 36);
  }
  const asphaltRoad = track(finalizeTexture(ac, 1, 22, true, aniso));

  // 8. Modern mid-rise facade grids
  const makeModernFacade = (wallColor: string, trimColor: string, winColor: string, rows: number, cols: number) => {
    const [fc, fctx] = makeCanvas(256, 256);
    fctx.fillStyle = wallColor;
    fctx.fillRect(0, 0, 256, 256);
    const cellW = 256 / cols;
    const cellH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      // horizontal balcony slab shadow
      fctx.fillStyle = trimColor;
      fctx.fillRect(0, r * cellH, 256, 4);
      fctx.fillStyle = 'rgba(20, 24, 30, 0.14)';
      fctx.fillRect(0, r * cellH + 4, 256, 4);
      for (let c = 0; c < cols; c++) {
        const wx = c * cellW + cellW * 0.16;
        const wy = r * cellH + cellH * 0.24;
        const ww = cellW * 0.68;
        const wh = cellH * 0.56;
        fctx.fillStyle = winColor;
        fctx.fillRect(wx, wy, ww, wh);
        // subtle sky reflection band
        const grad = fctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, 'rgba(255, 212, 158, 0.26)');
        grad.addColorStop(0.55, 'rgba(54, 96, 128, 0.2)');
        grad.addColorStop(1, 'rgba(18, 28, 38, 0.35)');
        fctx.fillStyle = grad;
        fctx.fillRect(wx, wy, ww, wh);
        fctx.strokeStyle = trimColor;
        fctx.lineWidth = 2;
        fctx.strokeRect(wx, wy, ww, wh);
      }
    }
    return track(finalizeTexture(fc, 1, 1, true, aniso));
  };

  const modernFacadeWarm = makeModernFacade('#dec8ab', '#f2e6d4', '#1d3445', 5, 4);
  const modernFacadeIvory = makeModernFacade('#e8e2d7', '#f7f3eb', '#223c4e', 6, 4);
  const modernFacadeTeal = makeModernFacade('#c9d1cc', '#e5e9e5', '#1a3846', 4, 4);

  // 9. Authentic Mozambican capulana patterned market awnings
  const capulanaPalettes: Array<[string, string, string]> = [
    ['#c14e2e', '#f2c14e', '#1e2c3f'],
    ['#1c6e6b', '#f2d388', '#b83f28'],
    ['#2a4470', '#e8a838', '#e8dfd1'],
    ['#8f3224', '#e3b04b', '#f5ede0'],
    ['#366942', '#e9c46a', '#263848'],
  ];
  const capulanaAwnings = capulanaPalettes.map(([bg, accentA, accentB]) => {
    const [cc, cctx] = makeCanvas(128, 128);
    cctx.fillStyle = bg;
    cctx.fillRect(0, 0, 128, 128);
    cctx.fillStyle = accentB;
    cctx.fillRect(0, 0, 128, 16);
    cctx.fillRect(0, 112, 128, 16);
    for (let x = 0; x < 128; x += 32) {
      cctx.fillStyle = accentA;
      cctx.beginPath();
      cctx.moveTo(x + 16, 22);
      cctx.lineTo(x + 30, 64);
      cctx.lineTo(x + 16, 106);
      cctx.lineTo(x + 2, 64);
      cctx.closePath();
      cctx.fill();
      cctx.fillStyle = bg;
      cctx.beginPath();
      cctx.arc(x + 16, 64, 6, 0, Math.PI * 2);
      cctx.fill();
    }
    return track(finalizeTexture(cc, 1, 1, true, aniso));
  });

  // 10. Soft radial smoke puff
  const [smc, smctx] = makeCanvas(128, 128);
  const smGrad = smctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  smGrad.addColorStop(0, 'rgba(235, 222, 204, 0.72)');
  smGrad.addColorStop(0.5, 'rgba(200, 185, 168, 0.34)');
  smGrad.addColorStop(1, 'rgba(180, 165, 148, 0)');
  smctx.fillStyle = smGrad;
  smctx.fillRect(0, 0, 128, 128);
  const smokeSprite = track(finalizeTexture(smc, 1, 1, true, 1));

  // 11. Soft radial warm glow (embers / fire / lights)
  const [glc, glctx] = makeCanvas(128, 128);
  const glGrad = glctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  glGrad.addColorStop(0, 'rgba(255, 232, 168, 1)');
  glGrad.addColorStop(0.35, 'rgba(255, 152, 56, 0.72)');
  glGrad.addColorStop(0.75, 'rgba(210, 72, 20, 0.22)');
  glGrad.addColorStop(1, 'rgba(180, 40, 0, 0)');
  glctx.fillStyle = glGrad;
  glctx.fillRect(0, 0, 128, 128);
  const glowSprite = track(finalizeTexture(glc, 1, 1, true, 1));

  // 12. Soft contact shadow plane
  const [shc, shctx] = makeCanvas(128, 128);
  const shGrad = shctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(12, 10, 8, 0.56)');
  shGrad.addColorStop(0.55, 'rgba(12, 10, 8, 0.22)');
  shGrad.addColorStop(1, 'rgba(12, 10, 8, 0)');
  shctx.fillStyle = shGrad;
  shctx.fillRect(0, 0, 128, 128);
  const contactShadow = track(finalizeTexture(shc, 1, 1, true, 1));

  return {
    plasterOchre,
    plasterWhite,
    terracottaRoof,
    thatchRoof,
    woodPlanks,
    dhowSail,
    promenadeTile,
    asphaltRoad,
    modernFacadeWarm,
    modernFacadeIvory,
    modernFacadeTeal,
    capulanaAwnings,
    smokeSprite,
    glowSprite,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
