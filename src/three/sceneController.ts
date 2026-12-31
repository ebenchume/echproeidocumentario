import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DOCUMENTARY_CHAPTERS,
  TOTAL_DURATION_SECONDS,
  type CameraKeyframe,
  type LightingProfile,
} from '../data/documentaryData';
import { createProceduralTextures } from './proceduralTextures';
import {
  createTerrainAndOcean,
  eastShoreX,
  groundHeightAt,
  oceanHeightAt,
  WATER_LEVEL,
  westShoreX,
} from './terrainAndOcean';
import {
  createAcaciaTree,
  createBaobabTree,
  createBoulderCluster,
  createCampfire,
  createCoastalShrub,
  createCoconutPalm,
  createColonialBuilding,
  createColonialChurch,
  createDhowBoat,
  createDolphin,
  createDugoutCanoe,
  createFishingBoat,
  createFlutteringFlag,
  createHumanFigure,
  createIronBloomery,
  createJumpingFish,
  createMarketStall,
  createMaxixeFerry,
  createModernBuilding,
  createRondavelHut,
  createSavannaAntelope,
  createSeabird,
  createStreetLamp,
  createTalkingPair,
  createVehicle,
  type AnimatedAntelope,
  type AnimatedBird,
  type AnimatedDhow,
  type AnimatedDolphin,
  type AnimatedFire,
  type AnimatedFish,
  type AnimatedFlag,
  type AnimatedFoliage,
  type AnimatedPalm,
  type AnimatedSail,
  type AnimatedTalker,
  type AnimatedWalker,
} from './models';

import { createCinematicFallbackStage } from './fallbackStage';

export interface SceneControllerAPI {
  setDocumentaryTime: (seconds: number) => void;
  setPlaying: (playing: boolean) => void;
  setFreeCamera: (free: boolean) => void;
  export4KSnapshot: (timeSeconds: number) => void;
  dispose: () => void;
}

function canCreateWebGLContext(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _sunDir = new THREE.Vector3();
const _cA = new THREE.Color();
const _cB = new THREE.Color();

function lerpNumber(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function sampleChapterCamera(chIndex: number, tNorm: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): number {
  const ch = DOCUMENTARY_CHAPTERS[chIndex];
  let k0: CameraKeyframe;
  let k1: CameraKeyframe;
  let localT: number;

  if (tNorm < 0.5) {
    k0 = ch.camera.start;
    k1 = ch.camera.mid;
    localT = easeInOutCubic(tNorm / 0.5);
  } else {
    k0 = ch.camera.mid;
    k1 = ch.camera.end;
    localT = easeInOutCubic((tNorm - 0.5) / 0.5);
  }

  outPos.set(
    lerpNumber(k0.pos[0], k1.pos[0], localT),
    lerpNumber(k0.pos[1], k1.pos[1], localT),
    lerpNumber(k0.pos[2], k1.pos[2], localT),
  );
  outTarget.set(
    lerpNumber(k0.target[0], k1.target[0], localT),
    lerpNumber(k0.target[1], k1.target[1], localT),
    lerpNumber(k0.target[2], k1.target[2], localT),
  );
  return lerpNumber(k0.fov, k1.fov, localT);
}

function blendLighting(a: LightingProfile, b: LightingProfile, t: number): LightingProfile {
  const mixHex = (h1: string, h2: string) => {
    _cA.set(h1);
    _cB.set(h2);
    _cA.lerp(_cB, t);
    return '#' + _cA.getHexString();
  };
  return {
    sunElevationDeg: lerpNumber(a.sunElevationDeg, b.sunElevationDeg, t),
    sunAzimuthDeg: lerpNumber(a.sunAzimuthDeg, b.sunAzimuthDeg, t),
    sunColor: mixHex(a.sunColor, b.sunColor),
    sunIntensity: lerpNumber(a.sunIntensity, b.sunIntensity, t),
    hemiSky: mixHex(a.hemiSky, b.hemiSky),
    hemiGround: mixHex(a.hemiGround, b.hemiGround),
    hemiIntensity: lerpNumber(a.hemiIntensity, b.hemiIntensity, t),
    skyTop: mixHex(a.skyTop, b.skyTop),
    skyHorizon: mixHex(a.skyHorizon, b.skyHorizon),
    skyGlow: mixHex(a.skyGlow, b.skyGlow),
    fogColor: mixHex(a.fogColor, b.fogColor),
    fogDensity: lerpNumber(a.fogDensity, b.fogDensity, t),
    exposure: lerpNumber(a.exposure, b.exposure, t),
    waterDeep: mixHex(a.waterDeep, b.waterDeep),
    waterShallow: mixHex(a.waterShallow, b.waterShallow),
    waterGlint: mixHex(a.waterGlint, b.waterGlint),
  };
}

export function createDocumentaryScene(
  container: HTMLDivElement,
  onTimeTick?: (nextTime: number) => void,
  onContextLost?: () => void,
  onModeChange?: (mode: 'webgl' | 'fallback') => void,
  preferCinemaMode = false,
): SceneControllerAPI {
  // Directly launch the lightweight photorealistic Cinema Stage on mobile/tablet or when chosen
  if (preferCinemaMode || !canCreateWebGLContext()) {
    onModeChange?.('fallback');
    return createCinematicFallbackStage(container, onTimeTick);
  }

  const isCompact =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)').matches);

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isCompact,
      powerPreference: isCompact ? 'low-power' : 'high-performance',
      preserveDrawingBuffer: false,
    });
  } catch {
    onModeChange?.('fallback');
    return createCinematicFallbackStage(container, onTimeTick);
  }

  // Detect software WebGL directly from the active context (never spawns a second context)
  const isSoftwareGl = (() => {
    try {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Disabled/i.test(gpu);
    } catch {
      return true;
    }
  })();

  onModeChange?.('webgl');

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl || isCompact ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl && !isCompact;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2('#be8e6a', 0.0034);
  scene.fog = fog;
  scene.background = new THREE.Color('#c89872');

  // Studio PBR environment reflection via RoomEnvironment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 900);
  camera.position.set(28, 20.5, 76);
  camera.lookAt(-18, 4.2, 6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 8;
  controls.maxDistance = 190;
  controls.enabled = false;

  // Balanced warm/cool lighting rig
  const sunLight = new THREE.DirectionalLight('#ffbe7b', 3.2);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 360;
  const d = 115;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight('#7d8faa', '#4a3524', 0.78);
  hemiLight.position.set(0, 80, 0);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight('#8eb4d6', 0.52);
  rimLight.position.set(-80, 40, -90);
  scene.add(rimLight);

  // Textures & core environment
  const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
  const env = createTerrainAndOcean();
  scene.add(env.skyMesh, env.sunDisc, env.sunRayGroup, env.terrainMesh, env.oceanMesh);

  // Animated registries
  const palms: AnimatedPalm[] = [];
  const foliages: AnimatedFoliage[] = [];
  const fires: AnimatedFire[] = [];
  const dhows: AnimatedDhow[] = [];
  const sails: AnimatedSail[] = [];
  const flags: AnimatedFlag[] = [];
  const birds: AnimatedBird[] = [];
  const dolphins: AnimatedDolphin[] = [];
  const leapingFish: AnimatedFish[] = [];
  const antelopes: AnimatedAntelope[] = [];
  const walkers: AnimatedWalker[] = [];
  const talkers: AnimatedTalker[] = [];
  const vehicles: Array<{ group: THREE.Group; laneX: number; speed: number; dir: 1 | -1; z: number }> = [];
  const fishingBoats: Array<{ group: THREE.Group; baseX: number; baseZ: number; phase: number; speed: number; range: number }> = [];
  const risingModernItems: Array<{ obj: THREE.Object3D; baseY: number; delay: number }> = [];

  // Permanent coastal palms, tropical shrubs & savanna ridge foliage
  const naturalGroup = new THREE.Group();
  scene.add(naturalGroup);

  // Western inland rolling hill acacias with wind-swaying canopies
  for (let i = 0; i < 28; i++) {
    const z = -102 + i * 7.8;
    const x = westShoreX(z) - 50 - (i % 4) * 14 - Math.sin(i * 1.9) * 8;
    const y = groundHeightAt(x, z);
    const ac = createAcaciaTree(0.92 + (i % 3) * 0.25);
    ac.position.set(x, y - 0.15, z);
    ac.rotation.y = i * 1.3;
    naturalGroup.add(ac);
    if (ac.userData.swayCanopy) {
      foliages.push({ canopy: ac.userData.swayCanopy as THREE.Group, phase: i * 0.7, amp: 0.045 });
    }
  }

  // Coastal tropical shrubs / mangrove clusters framing the western & eastern shores
  for (let i = 0; i < 24; i++) {
    const z = -92 + i * 8.1;
    const onWest = i % 2 === 0;
    const x = onWest
      ? westShoreX(z) - 18 - (i % 3) * 5
      : eastShoreX(z) + 3.5 + (i % 3) * 4.5;
    const y = groundHeightAt(x, z);
    if (y > 0.35) {
      const sh = createCoastalShrub(0.9 + (i % 3) * 0.32);
      sh.position.set(x, y - 0.1, z);
      naturalGroup.add(sh);
      if (sh.userData.swayCanopy) {
        foliages.push({ canopy: sh.userData.swayCanopy as THREE.Group, phase: i * 0.9, amp: 0.07 });
      }
    }
  }

  // Eastern Inhambane peninsula tropical coconut palms
  for (let i = 0; i < 38; i++) {
    const z = -92 + i * 5.1;
    const x = eastShoreX(z) + 5 + (i % 3) * 7 + Math.sin(i * 2.3) * 3;
    const y = groundHeightAt(x, z);
    if (y > 0.3) {
      const p = createCoconutPalm(7.2 + (i % 4) * 1.5, 0.12 + (i % 2) * 0.06, i * 0.7);
      p.group.position.set(x, y - 0.12, z);
      p.group.rotation.y = i * 1.7;
      naturalGroup.add(p.group);
      palms.push(p.anim);
    }
  }

  // Graceful soaring seabirds over Inhambane Bay
  for (let i = 0; i < 18; i++) {
    const b = createSeabird();
    scene.add(b.group);
    birds.push({
      ...b,
      center: new THREE.Vector3(20 + (i % 5) * 16, 0, -52 + i * 6.2),
      radiusX: 16 + (i % 3) * 8,
      radiusZ: 12 + (i % 2) * 9,
      speed: 0.22 + (i % 4) * 0.055,
      phase: i * 0.95,
      altitude: 13 + (i % 5) * 3.4,
    });
  }

  // Leaping Indian Ocean dolphins arcing across Inhambane Bay with water splash rings
  const dolphinCoords: Array<[number, number, number, number, number, number]> = [
    [24, 10, 0.78, 0.62, 5.2, 3.6],
    [34, -8, -0.45, 0.89, 5.8, 3.4],
    [48, 20, 0.85, -0.52, 6.2, 3.9],
    [58, -18, -0.68, -0.73, 5.5, 3.5],
    [18, 28, 0.65, -0.76, 6.0, 3.2],
    [42, 4, 0.92, 0.38, 4.9, 3.8],
  ];
  for (let i = 0; i < dolphinCoords.length; i++) {
    const [cx, cz, dx, dz, period, height] = dolphinCoords[i];
    const dol = createDolphin(i * 1.15);
    scene.add(dol.group, dol.splashRing);
    dolphins.push({
      group: dol.group,
      tail: dol.tail,
      splashRing: dol.splashRing,
      centerX: cx,
      centerZ: cz,
      dirX: dx,
      dirZ: dz,
      jumpPeriod: period,
      jumpHeight: height,
      jumpSpan: 11.5,
      phase: i * 1.37,
    });
  }

  // Schools of shimmering silver fish jumping out of the shallow turquoise bay
  for (let i = 0; i < 12; i++) {
    const fz = -46 + i * 9.5;
    const fx = westShoreX(fz) + 12 + (i % 4) * 7.5;
    const fish = createJumpingFish();
    scene.add(fish.group, fish.splashRing);
    leapingFish.push({
      group: fish.group,
      splashRing: fish.splashRing,
      centerX: fx,
      centerZ: fz,
      angle: i * 1.25,
      jumpPeriod: 3.1 + (i % 4) * 0.55,
      phase: i * 0.83,
    });
  }

  // Bounding savanna antelopes / impalas leaping across the western hills (pre-modern wildlife)
  const wildlifeGroup = new THREE.Group();
  scene.add(wildlifeGroup);
  for (let i = 0; i < 8; i++) {
    const ant = createSavannaAntelope();
    wildlifeGroup.add(ant.group);
    antelopes.push({
      group: ant.group,
      frontLegs: ant.frontLegs,
      backLegs: ant.backLegs,
      centerX: -58 - (i % 3) * 14,
      centerZ: -44 + i * 14,
      radiusX: 8 + (i % 3) * 3.5,
      radiusZ: 10 + (i % 2) * 4,
      speed: 0.42 + (i % 3) * 0.1,
      phase: i * 1.1,
    });
  }

  // ---------------------------------------------------------------------------
  // CHAPTER 1: ORIGINS OF HUMANITY (x = -54, z = 12 promontory)
  // ---------------------------------------------------------------------------
  const ch1Group = new THREE.Group();
  scene.add(ch1Group);
  const c1x = -54;
  const c1z = 12;
  const c1y = groundHeightAt(c1x, c1z);

  const baobab = createBaobabTree(textures, 1.18);
  baobab.position.set(c1x - 5.5, groundHeightAt(c1x - 5.5, c1z - 2.5) - 0.15, c1z - 2.5);
  ch1Group.add(baobab);
  if (baobab.userData.swayCanopy) {
    foliages.push({ canopy: baobab.userData.swayCanopy as THREE.Group, phase: 0.4, amp: 0.032 });
  }

  const rockOffsets: Array<[number, number, number]> = [
    [c1x + 4.8, c1z - 4.5, 1.45],
    [c1x - 3.0, c1z + 5.8, 1.0],
    [c1x + 2.2, c1z + 4.2, 0.72],
    [c1x - 8.2, c1z + 3.0, 1.2],
  ];
  for (const [rx, rz, rs] of rockOffsets) {
    const rock = createBoulderCluster(rs, '#7a6654');
    rock.position.set(rx, groundHeightAt(rx, rz) - 0.2, rz);
    ch1Group.add(rock);
  }

  const ch1Fire = createCampfire(textures, true, 0.95);
  ch1Fire.group.position.set(c1x + 0.2, c1y, c1z + 0.6);
  ch1Group.add(ch1Fire.group);
  fires.push(ch1Fire.anim);

  // Small band of early hominins beside fire & boulders (talking + gesturing)
  const homininPos: Array<[number, number, number, boolean]> = [
    [c1x - 1.5, c1z + 1.2, 1.1, true],
    [c1x + 1.6, c1z + 1.4, -1.3, true],
    [c1x + 0.4, c1z - 1.5, 0.15, false],
    [c1x - 2.6, c1z - 0.4, 1.55, false],
  ];
  for (const [hx, hz, rot, crouch] of homininPos) {
    const fig = createHumanFigure({
      skinColor: '#4c3222',
      clothColor: '#694e38',
      height: 1.56,
      crouching: crouch,
    });
    fig.group.position.set(hx, groundHeightAt(hx, hz) - 0.04, hz);
    fig.group.rotation.y = rot;
    ch1Group.add(fig.group);
  }
  const ch1Talk = createTalkingPair({
    skinA: '#4c3222',
    clothA: '#694e38',
    topA: '#543929',
    skinB: '#513524',
    clothB: '#7a593f',
    topB: '#543929',
    phase: 0.6,
  });
  ch1Talk.group.position.set(c1x + 3.2, groundHeightAt(c1x + 3.2, c1z + 0.8), c1z + 0.8);
  ch1Group.add(ch1Talk.group);
  talkers.push(ch1Talk);

  // ---------------------------------------------------------------------------
  // CHAPTER 2: FIRST COASTAL PEOPLES (southern beach, x ≈ -12..-19, z = 14..38)
  // ---------------------------------------------------------------------------
  const ch2Group = new THREE.Group();
  scene.add(ch2Group);
  const c2z = 23;
  const c2Shore = westShoreX(c2z);

  // Driftwood shelter & woven rack
  const shelterMat = new THREE.MeshStandardMaterial({ color: '#6b4f32', roughness: 0.94 });
  const shX = c2Shore - 9.5;
  const shY = groundHeightAt(shX, c2z);
  const shelter = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 5), shelterMat);
    post.position.set((i < 2 ? -1.4 : 1.4), 1.1, (i % 2 === 0 ? -1.2 : 1.2));
    post.castShadow = true;
    shelter.add(post);
  }
  const thatchCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.22, 3.0),
    new THREE.MeshStandardMaterial({ map: textures.thatchRoof, roughness: 0.95 }),
  );
  thatchCanopy.position.y = 2.3;
  thatchCanopy.rotation.z = -0.14;
  thatchCanopy.castShadow = true;
  shelter.add(thatchCanopy);
  shelter.position.set(shX, shY, c2z);
  ch2Group.add(shelter);

  const ch2Fire = createCampfire(textures, true, 0.85);
  ch2Fire.group.position.set(c2Shore - 6.2, groundHeightAt(c2Shore - 6.2, c2z + 3.2), c2z + 3.2);
  ch2Group.add(ch2Fire.group);
  fires.push(ch2Fire.anim);

  const canoe1 = createDugoutCanoe(textures);
  canoe1.position.set(c2Shore - 2.6, groundHeightAt(c2Shore - 2.6, c2z - 4.2) + 0.04, c2z - 4.2);
  canoe1.rotation.y = 0.65;
  ch2Group.add(canoe1);

  const canoe2 = createDugoutCanoe(textures);
  canoe2.position.set(c2Shore - 1.5, groundHeightAt(c2Shore - 1.5, c2z + 8.5) + 0.02, c2z + 8.5);
  canoe2.rotation.y = 1.15;
  ch2Group.add(canoe2);

  // Early coastal fishers wading in shallow surf & gathering
  const fisherConfigs: Array<[number, number, number, boolean, boolean]> = [
    [c2Shore + 2.2, c2z - 1.2, 1.5, true, false],
    [c2Shore + 0.8, c2z + 2.0, 1.2, false, true],
    [c2Shore - 5.2, c2z + 1.8, -0.5, false, true],
  ];
  for (const [fx, fz, rot, spear, basket] of fisherConfigs) {
    const f = createHumanFigure({
      skinColor: '#583924',
      clothColor: '#8d6442',
      height: 1.72,
      withSpear: spear,
      withBasket: basket,
    });
    const fy = Math.max(WATER_LEVEL - 0.35, groundHeightAt(fx, fz));
    f.group.position.set(fx, fy, fz);
    f.group.rotation.y = rot;
    ch2Group.add(f.group);
  }

  // ---------------------------------------------------------------------------
  // CHAPTER 3: BANTU SETTLEMENTS & IRONWORK (ridge x = -46, z = -34)
  // ---------------------------------------------------------------------------
  const ch3Group = new THREE.Group();
  scene.add(ch3Group);
  const c3x = -46;
  const c3z = -34;

  const hutCoords: Array<[number, number, number, number]> = [
    [c3x - 7.5, c3z - 5.5, 1.05, 0.8],
    [c3x - 1.0, c3z - 9.2, 1.18, 0.15],
    [c3x + 6.5, c3z - 4.8, 0.96, -0.75],
    [c3x - 8.2, c3z + 4.5, 0.92, 1.4],
    [c3x + 5.8, c3z + 6.2, 1.0, -2.1],
  ];
  for (const [hx, hz, hs, ry] of hutCoords) {
    const hut = createRondavelHut(textures, hs);
    hut.position.set(hx, groundHeightAt(hx, hz) - 0.1, hz);
    hut.rotation.y = ry;
    ch3Group.add(hut);
  }

  // Terraced millet / sorghum cultivation plots
  const soilMat = new THREE.MeshStandardMaterial({ color: '#6b4d32', roughness: 0.96 });
  const cropMat = new THREE.MeshStandardMaterial({ color: '#658536', roughness: 0.88 });
  for (let p = 0; p < 3; p++) {
    const px = c3x + 12.5 + p * 3.2;
    const pz = c3z - 6 + p * 4.5;
    const py = groundHeightAt(px, pz);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 6.2), soilMat);
    bed.position.set(px, py + 0.05, pz);
    ch3Group.add(bed);
    for (let r = -2; r <= 2; r++) {
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 5.2), cropMat);
      stalk.position.set(px + r * 0.45, py + 0.42, pz);
      ch3Group.add(stalk);
    }
  }

  // Glowing clay bloomery iron furnace at center of settlement
  const bloomery = createIronBloomery(textures);
  bloomery.group.position.set(c3x - 0.5, groundHeightAt(c3x - 0.5, c3z - 0.5), c3z - 0.5);
  ch3Group.add(bloomery.group);
  fires.push(bloomery.anim);

  const artisan1 = createHumanFigure({ clothColor: '#8d5332', topColor: '#583924', height: 1.72, crouching: false });
  artisan1.group.position.set(c3x + 1.4, groundHeightAt(c3x + 1.4, c3z + 0.8), c3z + 0.8);
  artisan1.group.rotation.y = -2.1;
  ch3Group.add(artisan1.group);

  const artisan2 = createHumanFigure({ clothColor: '#4c5f70', topColor: '#583924', height: 1.68, crouching: true });
  artisan2.group.position.set(c3x - 2.2, groundHeightAt(c3x - 2.2, c3z + 0.5), c3z + 0.5);
  artisan2.group.rotation.y = 1.4;
  ch3Group.add(artisan2.group);

  // Expressive talking Bitonga community pairs & walking villagers in Ch.3–4 / Maxixe Velha
  const ch3Talk = createTalkingPair({
    clothA: '#9e5032',
    topA: '#e3be74',
    clothB: '#35666e',
    topB: '#ede1cc',
    phase: 1.8,
  });
  ch3Talk.group.position.set(c3x - 4.4, groundHeightAt(c3x - 4.4, c3z + 2.8), c3z + 2.8);
  ch3Group.add(ch3Talk.group);
  talkers.push(ch3Talk);

  for (let i = 0; i < 4; i++) {
    const wx0 = c3x - 5 + i * 3.8;
    const wz0 = c3z - 2 + (i % 2) * 8;
    const wx1 = wx0 + (i % 2 === 0 ? 7 : -7);
    const wz1 = wz0 + (i % 2 === 0 ? 3 : -3);
    const vp = createHumanFigure({
      clothColor: ['#b85835', '#2f6d73', '#d9a441', '#5a4635'][i],
      topColor: ['#f0e4ce', '#d97848', '#426078', '#c95c34'][i],
      withBasket: i % 2 === 0,
    });
    const y0 = groundHeightAt(wx0, wz0);
    vp.group.position.set(wx0, y0, wz0);
    ch3Group.add(vp.group);
    walkers.push({
      ...vp,
      p0: new THREE.Vector3(wx0, y0, wz0),
      p1: new THREE.Vector3(wx1, groundHeightAt(wx1, wz1), wz1),
      speed: 0.055 + i * 0.01,
      phase: i * 1.4,
      baseY: y0,
    });
  }

  // ---------------------------------------------------------------------------
  // CHAPTER 4: TRADITIONAL DHOW FLEET IN INHAMBANE BAY
  // ---------------------------------------------------------------------------
  const ch4Group = new THREE.Group();
  scene.add(ch4Group);

  const dhowSpecs: Array<[number, number, number, number, number]> = [
    [36, 4, 0.25, 1.05, 1.85],
    [54, -14, -0.35, 0.92, 1.45],
    [22, -26, 0.15, 0.88, 1.6],
    [68, 22, -0.55, 1.02, 1.3],
    [42, 34, 0.35, 0.82, 1.55],
    [16, 18, 0.12, 0.86, 1.35],
    [62, -2, -0.25, 0.95, 1.7],
    [28, -42, 0.42, 0.84, 1.4],
    [76, 8, -0.18, 0.9, 1.5],
  ];
  for (let i = 0; i < dhowSpecs.length; i++) {
    const [dx, dz, rotY, sc, speed] = dhowSpecs[i];
    const dhow = createDhowBoat(textures, sc);
    dhow.group.position.set(dx, WATER_LEVEL, dz);
    dhow.group.rotation.y = rotY;
    ch4Group.add(dhow.group);
    sails.push(dhow.sailAnim);
    dhows.push({
      group: dhow.group,
      sail: dhow.sail,
      sailAnim: dhow.sailAnim,
      basePos: new THREE.Vector3(dx, WATER_LEVEL, dz),
      baseRotY: rotY,
      speed,
      headingX: Math.sin(rotY),
      headingZ: Math.cos(rotY),
      range: 34,
      phase: i * 1.3,
    });
  }

  // ---------------------------------------------------------------------------
  // CHAPTER 5: PORTUGUESE COLONIAL INHAMBANE (eastern peninsula across bay)
  // ---------------------------------------------------------------------------
  const ch5Group = new THREE.Group();
  scene.add(ch5Group);

  const quayZ = -2;
  const quayShore = eastShoreX(quayZ);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWhite,
    color: '#c9bfae',
    roughness: 0.92,
  });

  // Historic stone seawall quay & jetty extending west into bay
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 68), stoneMat);
  seawall.position.set(quayShore + 1.5, 1.0, -4);
  seawall.receiveShadow = true;
  seawall.castShadow = true;
  ch5Group.add(seawall);

  const stoneJetty = new THREE.Mesh(new THREE.BoxGeometry(26, 2.4, 5.2), stoneMat);
  stoneJetty.position.set(quayShore - 11.5, 0.65, quayZ);
  stoneJetty.receiveShadow = true;
  stoneJetty.castShadow = true;
  ch5Group.add(stoneJetty);

  // Iconic colonial church with twin-tier belfry overlooking the bay
  const church = createColonialChurch(textures);
  const chX = eastShoreX(-24) + 12;
  church.position.set(chX, groundHeightAt(chX, -24) - 0.1, -24);
  ch5Group.add(church);

  // Ochre & whitewashed arcaded colonial buildings
  const colSpecs: Array<[number, number, number, number, boolean]> = [
    [-8, 10, 14, 7.2, true],
    [8, 9, 13, 5.8, false],
    [22, 9.5, 12, 6.4, true],
    [-38, 8.5, 11, 5.5, false],
    [16, 10, 16, 6.8, false],
    [34, 8.5, 11, 5.2, true],
  ];
  for (let i = 0; i < colSpecs.length; i++) {
    const [cz, cw, cd, chH, ochre] = colSpecs[i];
    const cx = eastShoreX(cz) + 10 + (i % 2) * 11;
    const cb = createColonialBuilding(textures, { width: cw, depth: cd, height: chH, ochre });
    cb.position.set(cx, groundHeightAt(cx, cz) - 0.1, cz);
    ch5Group.add(cb);
  }

  // ---------------------------------------------------------------------------
  // CHAPTER 6 & 7: MODERN MAXIXE WATERFRONT (Marginal, avenue, market, pier, city)
  // ---------------------------------------------------------------------------
  const modernGroup = new THREE.Group();
  scene.add(modernGroup);

  const registerModernRise = (obj: THREE.Object3D, delay: number) => {
    risingModernItems.push({ obj, baseY: obj.position.y, delay });
  };

  // Curved Concrete Marginal Waterfront Promenade & Seawall
  const segCount = 26;
  const promMat = new THREE.MeshStandardMaterial({
    map: textures.promenadeTile,
    roughness: 0.86,
  });
  const seawallMat = new THREE.MeshStandardMaterial({ color: '#9c968d', roughness: 0.92 });
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltRoad,
    roughness: 0.82,
  });

  for (let i = 0; i < segCount; i++) {
    const z = -76 + i * 6.2;
    const zNext = z + 6.2;
    const sx = westShoreX(z);
    const sxNext = westShoreX(zNext);
    const angle = Math.atan2(sxNext - sx, zNext - z);
    const segLen = Math.hypot(sxNext - sx, zNext - z) + 0.65;

    // Promenade slab
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.9, segLen), promMat);
    slab.position.set((sx + sxNext) / 2 - 5.0, 0.85, (z + zNext) / 2);
    slab.rotation.y = angle;
    slab.receiveShadow = true;
    slab.castShadow = true;
    modernGroup.add(slab);
    registerModernRise(slab, i * 0.015);

    // Waterfront seawall edge curb
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, segLen), seawallMat);
    curb.position.set((sx + sxNext) / 2 + 0.1, 0.92, (z + zNext) / 2);
    curb.rotation.y = angle;
    modernGroup.add(curb);
    registerModernRise(curb, i * 0.015);

    // Coastal Avenue (asphalt road running parallel to Marginal)
    const road = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.25, segLen), roadMat);
    road.position.set((sx + sxNext) / 2 - 14.8, 1.56, (z + zNext) / 2);
    road.rotation.y = angle;
    road.receiveShadow = true;
    modernGroup.add(road);
    registerModernRise(road, 0.05 + i * 0.015);

    // Marginal streetlamps every 3rd segment
    if (i % 3 === 1) {
      const lamp = createStreetLamp();
      lamp.position.set(sx - 1.4, 1.8, z);
      lamp.rotation.y = angle;
      modernGroup.add(lamp);
      registerModernRise(lamp, 0.25 + i * 0.01);
    }

    // Iconic swaying coconut palms lining the entire Marginal boulevard
    if (i % 2 === 0) {
      const palm = createCoconutPalm(7.8 + (i % 3) * 1.1, 0.11, i * 0.65);
      palm.group.position.set(sx - 9.8, 1.75, z);
      palm.group.rotation.y = i * 1.1;
      modernGroup.add(palm.group);
      palms.push(palm.anim);
      registerModernRise(palm.group, 0.2 + i * 0.012);
    }
  }

  // Modern Maxixe Passenger Ferry Pier extending east into Inhambane Bay
  const pierZ = -4;
  const pierShore = westShoreX(pierZ);
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 1.55, 5.4), seawallMat);
  pierDeck.position.set(pierShore + 12.5, 1.05, pierZ);
  pierDeck.castShadow = true;
  pierDeck.receiveShadow = true;
  modernGroup.add(pierDeck);
  registerModernRise(pierDeck, 0.28);

  const pierRoof = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.28, 4.8),
    new THREE.MeshStandardMaterial({ color: '#1e4b66', roughness: 0.5, metalness: 0.3 }),
  );
  pierRoof.position.set(pierShore + 20, 4.2, pierZ);
  pierRoof.castShadow = true;
  modernGroup.add(pierRoof);
  registerModernRise(pierRoof, 0.34);

  // Pier support pilings into seabed
  for (let p = 0; p < 5; p++) {
    for (const side of [-2.1, 2.1]) {
      const piling = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 6.2, 6),
        seawallMat,
      );
      piling.position.set(pierShore + 3 + p * 5.6, -2.0, pierZ + side);
      modernGroup.add(piling);
    }
  }

  // Modern Passenger Ferries crossing between Maxixe pier and Inhambane!
  const ferry = createMaxixeFerry();
  ferry.group.position.set(46, WATER_LEVEL, pierZ + 8);
  ferry.group.rotation.y = Math.PI / 2;
  modernGroup.add(ferry.group);
  flags.push(ferry.flagAnim);

  const ferry2 = createMaxixeFerry();
  ferry2.group.scale.setScalar(0.76);
  ferry2.group.position.set(32, WATER_LEVEL, pierZ - 26);
  ferry2.group.rotation.y = -Math.PI / 2;
  modernGroup.add(ferry2.group);
  flags.push(ferry2.flagAnim);

  // Fluttering Mozambican coastal banner on Maxixe passenger pier
  const pierFlag = createFlutteringFlag('#267355', 10.5, 3.6, 2.0, ['#267355', '#1a1a1a', '#e2b83e', '#f4f0e6']);
  pierFlag.group.position.set(pierShore + 23.5, 1.85, pierZ - 2.1);
  modernGroup.add(pierFlag.group);
  flags.push(pierFlag.flagAnim);
  registerModernRise(pierFlag.group, 0.36);

  // Colorful traditional fishing boats cruising & bobbing with billowing sails along Maxixe waterfront
  const boatColors: Array<[string, string]> = [
    ['#2a6f85', '#e3b24f'],
    ['#9e3c2c', '#f0e6d2'],
    ['#2d6a4f', '#e9c46a'],
    ['#234b72', '#d98a3c'],
    ['#b8502e', '#f4efe6'],
    ['#33666b', '#e5b84b'],
  ];
  for (let i = 0; i < 10; i++) {
    const bz = -62 + i * 14.2;
    const bx = westShoreX(bz) + 8.5 + (i % 3) * 5.2;
    const [hc, sc] = boatColors[i % boatColors.length];
    const fb = createFishingBoat(hc, sc);
    fb.group.position.set(bx, WATER_LEVEL, bz);
    fb.group.rotation.y = 0.25 + (i % 4) * 0.45;
    modernGroup.add(fb.group);
    sails.push(fb.sailAnim);
    fishingBoats.push({
      group: fb.group,
      baseX: bx,
      baseZ: bz,
      phase: i * 0.9,
      speed: i % 2 === 0 ? 0.48 : 0.22,
      range: i % 2 === 0 ? 9.5 : 2.5,
    });
  }

  // Vibrant Maxixe Local Market (capulana awnings along the Marginal plaza)
  for (let i = 0; i < 14; i++) {
    const mz = 6 + (i % 7) * 4.6;
    const mx = westShoreX(mz) - (i < 7 ? 3.8 : 7.8);
    const stall = createMarketStall(textures, i);
    stall.position.set(mx, 1.8, mz);
    stall.rotation.y = i < 7 ? 0.1 : -0.15;
    modernGroup.add(stall);
    registerModernRise(stall, 0.32 + i * 0.016);
  }

  // Bustling pedestrians walking along the palm-lined Marginal waterfront & market plaza
  const pedColors = ['#c94d2e', '#e5b342', '#266d70', '#385482', '#d97a40', '#587846', '#e6dfd1', '#9c3e5a'];
  for (let i = 0; i < 24; i++) {
    const zStart = -54 + i * 4.8;
    const zEnd = zStart + (i % 2 === 0 ? 18 : -18);
    const xLane = westShoreX(zStart) - 2.3 - (i % 4) * 1.65;
    const ped = createHumanFigure({
      skinColor: i % 3 === 0 ? '#503421' : '#5e3f28',
      clothColor: pedColors[i % pedColors.length],
      topColor: pedColors[(i + 3) % pedColors.length],
      height: 1.62 + (i % 3) * 0.06,
      withBasket: i % 5 === 0,
    });
    const p0 = new THREE.Vector3(xLane, 1.8, zStart);
    const p1 = new THREE.Vector3(westShoreX(zEnd) - 2.3 - (i % 4) * 1.65, 1.8, zEnd);
    ped.group.position.copy(p0);
    modernGroup.add(ped.group);
    walkers.push({
      ...ped,
      p0,
      p1,
      speed: 0.068 + (i % 5) * 0.014,
      phase: i * 0.65,
      baseY: 1.8,
    });
  }

  // Expressive talking pairs along the Marginal waterfront, ferry pier & vibrant market
  const marginalTalkCoords: number[] = [-36, -18, -6, 12, 22, 34];
  for (let i = 0; i < marginalTalkCoords.length; i++) {
    const tz = marginalTalkCoords[i];
    const tx = i === 2 ? pierShore + 7.5 : westShoreX(tz) - 5.2 - (i % 2) * 1.8;
    const ty = i === 2 ? 1.84 : 1.8;
    const pair = createTalkingPair({
      clothA: pedColors[(i * 2) % pedColors.length],
      topA: pedColors[(i * 2 + 1) % pedColors.length],
      clothB: pedColors[(i * 2 + 3) % pedColors.length],
      topB: '#f2eadc',
      phase: i * 1.25,
    });
    pair.group.position.set(tx, ty, tz);
    pair.group.rotation.y = i * 0.7;
    modernGroup.add(pair.group);
    talkers.push(pair);
  }

  // Commercial establishments & modern mid-rise buildings shaping Maxixe's skyline
  const bldgSpecs: Array<{ z: number; xOff: number; w: number; d: number; h: number; style: 0 | 1 | 2 }> = [
    { z: -56, xOff: -28, w: 11, d: 13, h: 12, style: 0 },
    { z: -40, xOff: -26, w: 12, d: 12, h: 18, style: 1 },
    { z: -24, xOff: -27, w: 10, d: 14, h: 10, style: 2 },
    { z: -8, xOff: -26, w: 13, d: 15, h: 22, style: 0 },
    { z: 10, xOff: -27, w: 11, d: 12, h: 14, style: 1 },
    { z: 26, xOff: -26, w: 12, d: 14, h: 19, style: 2 },
    { z: 42, xOff: -27, w: 10, d: 11, h: 11, style: 0 },
    { z: 58, xOff: -26, w: 11, d: 13, h: 15, style: 1 },
    // Second hillside urban tier behind the Marginal
    { z: -48, xOff: -44, w: 10, d: 11, h: 11, style: 2 },
    { z: -18, xOff: -45, w: 12, d: 13, h: 15, style: 1 },
    { z: 18, xOff: -44, w: 11, d: 12, h: 13, style: 0 },
    { z: 48, xOff: -44, w: 10, d: 12, h: 10, style: 2 },
  ];
  for (let i = 0; i < bldgSpecs.length; i++) {
    const b = bldgSpecs[i];
    const bx = westShoreX(b.z) + b.xOff;
    const by = groundHeightAt(bx, b.z) - 0.2;
    const bldg = createModernBuilding(textures, {
      width: b.w,
      depth: b.d,
      height: b.h,
      style: b.style,
    });
    bldg.position.set(bx, by, b.z);
    modernGroup.add(bldg);
    registerModernRise(bldg, 0.1 + i * 0.045);
  }

  // Bustling traffic (sedans, Mozambican chapas/minibuses & vans) flowing both lanes along EN1 / Marginal
  const carColors = ['#e8e3d9', '#324d66', '#b84b34', '#4d6b57', '#d9a441', '#5a5e63', '#276b78', '#c95c34'];
  const kinds: Array<'sedan' | 'chapa' | 'van'> = ['sedan', 'chapa', 'sedan', 'van', 'chapa', 'sedan', 'van'];
  for (let i = 0; i < 14; i++) {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const zStart = -70 + i * 10.6;
    const laneOffset = dir === 1 ? -12.8 : -16.8;
    const car = createVehicle(carColors[i % carColors.length], kinds[i % kinds.length]);
    car.position.set(westShoreX(zStart) + laneOffset, 1.66, zStart);
    car.rotation.y = dir === 1 ? 0 : Math.PI;
    modernGroup.add(car);
    vehicles.push({ group: car, laneX: laneOffset, speed: 6.4 + (i % 4) * 1.9, dir, z: zStart });
  }

  // Pre-warm shaders once on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable timeline state
  let docTime = 500; // Open on breathtaking modern Maxixe Marginal vista under title card!
  let isPlaying = false;
  let isFreeCam = false;
  let visualElapsed = 0;
  let lastWallTime = performance.now();
  let frameId = 0;
  let disposed = false;

  const updateLightingAndSky = (seconds: number) => {
    // Identify active chapter & smooth blend zone across boundaries
    let chIdx = 0;
    for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
      if (seconds >= DOCUMENTARY_CHAPTERS[i].startTime) {
        chIdx = i;
        break;
      }
    }
    const ch = DOCUMENTARY_CHAPTERS[chIdx];
    const nextIdx = Math.min(DOCUMENTARY_CHAPTERS.length - 1, chIdx + 1);
    const localSec = seconds - ch.startTime;
    const dur = ch.endTime - ch.startTime;
    const blendWin = 3.2;
    let lightProf = ch.lighting;

    if (nextIdx > chIdx && localSec > dur - blendWin) {
      const bt = easeInOutCubic((localSec - (dur - blendWin)) / blendWin);
      lightProf = blendLighting(ch.lighting, DOCUMENTARY_CHAPTERS[nextIdx].lighting, bt);
    }

    const elevRad = THREE.MathUtils.degToRad(lightProf.sunElevationDeg);
    const azimRad = THREE.MathUtils.degToRad(lightProf.sunAzimuthDeg);
    _sunDir.set(
      Math.cos(elevRad) * Math.sin(azimRad),
      Math.sin(elevRad),
      Math.cos(elevRad) * Math.cos(azimRad),
    ).normalize();

    sunLight.position.copy(_sunDir).multiplyScalar(170);
    sunLight.color.set(lightProf.sunColor);
    sunLight.intensity = lightProf.sunIntensity;

    hemiLight.color.set(lightProf.hemiSky);
    hemiLight.groundColor.set(lightProf.hemiGround);
    hemiLight.intensity = lightProf.hemiIntensity;

    env.skyMaterial.uniforms.uTopColor.value.set(lightProf.skyTop);
    env.skyMaterial.uniforms.uHorizonColor.value.set(lightProf.skyHorizon);
    env.skyMaterial.uniforms.uGlowColor.value.set(lightProf.skyGlow);

    env.oceanMaterial.uniforms.uDeepColor.value.set(lightProf.waterDeep);
    env.oceanMaterial.uniforms.uShallowColor.value.set(lightProf.waterShallow);
    env.oceanMaterial.uniforms.uGlintColor.value.set(lightProf.waterGlint);
    env.oceanMaterial.uniforms.uSkyHorizon.value.set(lightProf.skyHorizon);
    env.oceanMaterial.uniforms.uFogColor.value.set(lightProf.fogColor);
    env.oceanMaterial.uniforms.uFogDensity.value = lightProf.fogDensity;

    fog.color.set(lightProf.fogColor);
    fog.density = lightProf.fogDensity;
    (scene.background as THREE.Color).set(lightProf.fogColor);
    renderer.toneMappingExposure = lightProf.exposure;
  };

  const updateEraVisibility = (seconds: number) => {
    // Historical groups span the 600s (12-chapter) timeline; modern Maxixe rises smoothly in Ch.10 (444-496s)!
    ch1Group.visible = seconds < 60;
    ch2Group.visible = seconds >= 40 && seconds < 120;
    ch3Group.visible = seconds >= 84 && seconds < 444;
    ch4Group.visible = seconds < 498; // Dhows gracefully sail through historic eras & crossing
    ch5Group.visible = seconds >= 180; // Historic Inhambane stays visible across the bay forever in modern shots!
    wildlifeGroup.visible = seconds < 445; // Bounding antelopes roam the wild hills prior to modern urbanization

    const showModern = seconds >= 442;
    modernGroup.visible = showModern;
    if (showModern) {
      const morphT = Math.min(1, Math.max(0, (seconds - 444) / 38));
      for (let i = 0; i < risingModernItems.length; i++) {
        const item = risingModernItems[i];
        const local = Math.min(1, Math.max(0, (morphT - item.delay * 0.65) / 0.52));
        const e = easeOutCubic(local);
        item.obj.position.y = item.baseY - (1 - e) * 14;
        item.obj.visible = local > 0.01;
      }
    }
  };

  const updateCinemaCamera = (seconds: number, elapsed: number) => {
    if (isFreeCam) {
      controls.update();
      return;
    }

    let chIdx = 0;
    for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
      if (seconds >= DOCUMENTARY_CHAPTERS[i].startTime) {
        chIdx = i;
        break;
      }
    }
    const ch = DOCUMENTARY_CHAPTERS[chIdx];
    const localSec = seconds - ch.startTime;
    const dur = Math.max(0.01, ch.endTime - ch.startTime);
    const tNorm = Math.min(1, Math.max(0, localSec / dur));

    const fovA = sampleChapterCamera(chIdx, tNorm, _camPos, _camTarget);
    let finalFov = fovA;

    // Gentle seamless cross-camera glide into next chapter
    const blendWin = 2.6;
    if (chIdx < DOCUMENTARY_CHAPTERS.length - 1 && localSec > dur - blendWin) {
      const bt = easeInOutCubic((localSec - (dur - blendWin)) / blendWin);
      const nextPos = new THREE.Vector3();
      const nextTarget = new THREE.Vector3();
      const fovB = sampleChapterCamera(chIdx + 1, 0, nextPos, nextTarget);
      _camPos.lerp(nextPos, bt);
      _camTarget.lerp(nextTarget, bt);
      finalFov = lerpNumber(fovA, fovB, bt);
    }

    // Subtle organic drone breathing motion
    _camPos.x += Math.sin(elapsed * 0.28) * 0.45;
    _camPos.y += Math.cos(elapsed * 0.34) * 0.28;

    camera.position.copy(_camPos);
    camera.lookAt(_camTarget);
    controls.target.copy(_camTarget);

    if (Math.abs(camera.fov - finalFov) > 0.05) {
      camera.fov = finalFov;
      camera.updateProjectionMatrix();
    }
  };

  const animateWorld = (elapsed: number, dt: number) => {
    // 1. Realistic palm crowns & individual fronds swaying in traveling ocean wind gusts
    for (let i = 0; i < palms.length; i++) {
      const p = palms[i];
      const gust = Math.sin(elapsed * 0.45 + p.phase * 0.4) * 0.35 + 0.85;
      p.crown.rotation.z = Math.sin(elapsed * 1.35 + p.phase) * p.amp * gust;
      p.crown.rotation.x = Math.cos(elapsed * 1.05 + p.phase * 1.2) * (p.amp * 0.72) * gust;
      for (let j = 0; j < p.fronds.length; j++) {
        const fr = p.fronds[j];
        fr.mesh.rotation.z = fr.baseRotZ + Math.sin(elapsed * 2.1 + p.phase + fr.offset) * 0.08 * gust;
      }
    }

    // 1b. Baobab, acacia, and coastal shrub canopies breathing gently in the breeze
    for (let i = 0; i < foliages.length; i++) {
      const fol = foliages[i];
      fol.canopy.rotation.z = Math.sin(elapsed * 1.1 + fol.phase) * fol.amp;
      fol.canopy.rotation.x = Math.cos(elapsed * 0.88 + fol.phase * 1.3) * (fol.amp * 0.65);
    }

    // 2. Fires, glow pulse, rising smoke plumes
    for (let i = 0; i < fires.length; i++) {
      const f = fires[i];
      for (let j = 0; j < f.flames.length; j++) {
        const fl = f.flames[j];
        const flicker = 0.85 + Math.sin(elapsed * 11 + f.phase + j * 1.8) * 0.22;
        fl.scale.set(1, flicker, 1);
      }
      const gScale = 2.4 + Math.sin(elapsed * 8.5 + f.phase) * 0.28;
      f.glow.scale.set(gScale, gScale, 1);
      if (f.light) {
        f.light.intensity = 9 + Math.sin(elapsed * 10 + f.phase) * 2.2;
      }
      for (let j = 0; j < f.smoke.length; j++) {
        const s = f.smoke[j];
        const life = (elapsed * s.speed + s.offset) % 1;
        s.sprite.position.set(
          s.baseX + Math.sin(life * 5 + f.phase) * 0.55 + life * 1.35,
          0.9 + life * 6.2,
          s.baseZ + Math.cos(life * 4 + f.phase) * 0.35,
        );
        const sc = 0.7 + life * 2.8;
        s.sprite.scale.set(sc, sc, 1);
        (s.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(life * Math.PI) * 0.34;
      }
    }

    // 3. Real cloth wind ripples on all dhow & fishing boat lateen sails
    for (let i = 0; i < sails.length; i++) {
      const sa = sails[i];
      const posAttr = sa.mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = sa.basePos;
      const uvs = sa.uvs;
      const gust = 0.82 + Math.sin(elapsed * 0.9 + sa.phase) * 0.35;
      for (let vi = 0; vi < posAttr.count; vi++) {
        const u = uvs[vi * 2];
        const v = uvs[vi * 2 + 1];
        const looseness = Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.95);
        const ripple =
          Math.sin(u * 6.5 - elapsed * 4.2 + sa.phase) * 0.65 +
          Math.cos(v * 5.0 - elapsed * 3.1 + sa.phase) * 0.35;
        arr[vi * 3] = base[vi * 3] + ripple * sa.amp * looseness * gust;
      }
      posAttr.needsUpdate = true;
    }

    // 3b. Fluttering coastal & ferry flags
    for (let i = 0; i < flags.length; i++) {
      const fl = flags[i];
      const posAttr = fl.mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = fl.basePos;
      for (let vi = 0; vi < posAttr.count; vi++) {
        const bx = base[vi * 3];
        const by = base[vi * 3 + 1];
        const weight = Math.min(1, bx / 3.0);
        arr[vi * 3 + 2] = Math.sin(bx * 2.8 - elapsed * 6.2 + fl.phase + by * 0.5) * 0.24 * weight;
      }
      posAttr.needsUpdate = true;
    }

    // 4. Dhows sailing smoothly on live waves across Inhambane Bay
    for (let i = 0; i < dhows.length; i++) {
      const dh = dhows[i];
      const travel = ((elapsed * dh.speed + dh.phase * 7) % (dh.range * 2)) - dh.range;
      const dx = dh.basePos.x + dh.headingX * travel;
      const dz = dh.basePos.z + dh.headingZ * travel;
      const waveY = oceanHeightAt(dx, dz, elapsed);
      const waveAhead = oceanHeightAt(dx + dh.headingX * 2.5, dz + dh.headingZ * 2.5, elapsed);
      dh.group.position.set(dx, waveY - 0.08, dz);
      dh.group.rotation.x = Math.atan2(waveY - waveAhead, 2.5) * 0.65;
      dh.group.rotation.z = Math.sin(elapsed * 1.4 + dh.phase) * 0.075;
    }

    // 5. Passenger ferries shuttling gracefully across Inhambane Bay on live waves
    const ferryPhase = Math.sin(elapsed * 0.075);
    const f1x = 46 + ferryPhase * 32;
    ferry.group.position.set(f1x, oceanHeightAt(f1x, pierZ + 8, elapsed) - 0.06, pierZ + 8);
    ferry.group.rotation.y = Math.cos(elapsed * 0.075) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    ferry.group.rotation.z = Math.sin(elapsed * 1.3) * 0.04;

    const ferry2Phase = Math.cos(elapsed * 0.062);
    const f2x = 48 + ferry2Phase * 28;
    ferry2.group.position.set(f2x, oceanHeightAt(f2x, pierZ - 26, elapsed) - 0.06, pierZ - 26);
    ferry2.group.rotation.y = -Math.sin(elapsed * 0.062) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    ferry2.group.rotation.z = Math.cos(elapsed * 1.2) * 0.04;

    // 6. Colorful fishing boats bobbing & cruising gently on live waves
    for (let i = 0; i < fishingBoats.length; i++) {
      const fb = fishingBoats[i];
      const dz = Math.sin(elapsed * fb.speed + fb.phase) * fb.range;
      const bx = fb.baseX + Math.cos(elapsed * fb.speed * 0.7 + fb.phase) * 1.6;
      const bz = fb.baseZ + dz;
      fb.group.position.set(bx, oceanHeightAt(bx, bz, elapsed) - 0.05, bz);
      fb.group.rotation.z = Math.sin(elapsed * 1.65 + fb.phase) * 0.095;
      fb.group.rotation.x = Math.cos(elapsed * 1.25 + fb.phase) * 0.06;
    }

    // 7. Seabirds gliding & flapping overhead
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const angle = elapsed * b.speed + b.phase;
      const bx = b.center.x + Math.cos(angle) * b.radiusX;
      const bz = b.center.z + Math.sin(angle) * b.radiusZ;
      const by = b.altitude + Math.sin(angle * 2.0) * 1.25;
      b.group.position.set(bx, by, bz);
      b.group.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin(elapsed * 6.5 + b.phase * 3) * 0.48;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // 8. Leaping Indian Ocean dolphins with parabolic arcs & splash rings
    for (let i = 0; i < dolphins.length; i++) {
      const dl = dolphins[i];
      const cycle = ((elapsed + dl.phase * 1.9) % dl.jumpPeriod) / dl.jumpPeriod;
      const active = cycle < 0.48;
      if (active) {
        const u = cycle / 0.48; // 0..1 across jump arc
        const s = u - 0.5;
        const arcY = 4 * u * (1 - u) * dl.jumpHeight - 0.55;
        const px = dl.centerX + dl.dirX * s * dl.jumpSpan;
        const pz = dl.centerZ + dl.dirZ * s * dl.jumpSpan;
        dl.group.visible = true;
        dl.group.position.set(px, WATER_LEVEL + arcY, pz);
        dl.group.rotation.y = Math.atan2(dl.dirX, dl.dirZ);
        const slope = 4 * (1 - 2 * u) * dl.jumpHeight / dl.jumpSpan;
        dl.group.rotation.x = -Math.atan(slope);
        dl.tail.rotation.x = Math.sin(elapsed * 14 + dl.phase) * 0.35;
      } else {
        dl.group.visible = false;
      }

      // Trigger expanding foam ring right after exit or entry
      const ringMat = dl.splashRing.material as THREE.MeshBasicMaterial;
      if (cycle > 0.45 && cycle < 0.78) {
        const rt = (cycle - 0.45) / 0.33;
        dl.splashRing.position.set(dl.centerX + dl.dirX * dl.jumpSpan * 0.5, WATER_LEVEL + 0.14, dl.centerZ + dl.dirZ * dl.jumpSpan * 0.5);
        dl.splashRing.scale.setScalar(0.8 + rt * 3.4);
        ringMat.opacity = (1 - rt) * 0.65;
      } else if (cycle > 0.01 && cycle < 0.24) {
        const rt = cycle / 0.24;
        dl.splashRing.position.set(dl.centerX - dl.dirX * dl.jumpSpan * 0.5, WATER_LEVEL + 0.14, dl.centerZ - dl.dirZ * dl.jumpSpan * 0.5);
        dl.splashRing.scale.setScalar(0.7 + rt * 2.8);
        ringMat.opacity = (1 - rt) * 0.55;
      } else {
        ringMat.opacity = 0;
      }
    }

    // 9. Leaping silver fish darting out of turquoise bay shallows
    for (let i = 0; i < leapingFish.length; i++) {
      const fi = leapingFish[i];
      const cycle = ((elapsed + fi.phase * 1.4) % fi.jumpPeriod) / fi.jumpPeriod;
      if (cycle < 0.34) {
        const u = cycle / 0.34;
        const arcY = 4 * u * (1 - u) * 1.95 - 0.2;
        const dist = (u - 0.5) * 3.2;
        fi.group.visible = true;
        fi.group.position.set(fi.centerX + Math.sin(fi.angle) * dist, WATER_LEVEL + arcY, fi.centerZ + Math.cos(fi.angle) * dist);
        fi.group.rotation.y = fi.angle;
        fi.group.rotation.x = -Math.atan(4 * (1 - 2 * u) * 1.95 / 3.2);
      } else {
        fi.group.visible = false;
      }
      const rMat = fi.splashRing.material as THREE.MeshBasicMaterial;
      if (cycle > 0.32 && cycle < 0.62) {
        const rt = (cycle - 0.32) / 0.3;
        fi.splashRing.position.set(fi.centerX + Math.sin(fi.angle) * 1.6, WATER_LEVEL + 0.12, fi.centerZ + Math.cos(fi.angle) * 1.6);
        fi.splashRing.scale.setScalar(0.7 + rt * 2.6);
        rMat.opacity = (1 - rt) * 0.52;
      } else {
        rMat.opacity = 0;
      }
    }

    // 10. Bounding savanna antelopes leaping along the western ridge
    if (wildlifeGroup.visible) {
      for (let i = 0; i < antelopes.length; i++) {
        const a = antelopes[i];
        const ang = elapsed * a.speed + a.phase;
        const ax = a.centerX + Math.cos(ang) * a.radiusX;
        const az = a.centerZ + Math.sin(ang) * a.radiusZ;
        const nextAx = a.centerX + Math.cos(ang + 0.08) * a.radiusX;
        const nextAz = a.centerZ + Math.sin(ang + 0.08) * a.radiusZ;
        const leapCycle = Math.abs(Math.sin(elapsed * 4.2 + a.phase * 2));
        const hopY = Math.pow(leapCycle, 0.85) * 1.15;
        a.group.position.set(ax, groundHeightAt(ax, az) + hopY, az);
        a.group.rotation.y = Math.atan2(nextAx - ax, nextAz - az);
        const pitch = Math.cos(elapsed * 4.2 + a.phase * 2) * 0.24;
        a.group.rotation.x = -pitch;
        a.frontLegs.rotation.x = Math.sin(elapsed * 4.2 + a.phase * 2) * 0.72;
        a.backLegs.rotation.x = -Math.sin(elapsed * 4.2 + a.phase * 2) * 0.72;
      }
    }

    // 11. Walking people (historic villagers + bustling Marginal pedestrians)
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const cycle = ((elapsed * w.speed + w.phase) % 2);
      const t = cycle < 1 ? cycle : 2 - cycle;
      w.group.position.lerpVectors(w.p0, w.p1, t);
      const bob = Math.abs(Math.sin(elapsed * 5.8 + w.phase * 4)) * 0.065;
      w.group.position.y += bob;
      const dirX = cycle < 1 ? w.p1.x - w.p0.x : w.p0.x - w.p1.x;
      const dirZ = cycle < 1 ? w.p1.z - w.p0.z : w.p0.z - w.p1.z;
      w.group.rotation.y = Math.atan2(dirX, dirZ);
      const stride = Math.sin(elapsed * 5.8 + w.phase * 4) * 0.44;
      w.leftLeg.rotation.x = stride;
      w.rightLeg.rotation.x = -stride;
      w.leftArm.rotation.x = -stride * 0.78;
      w.rightArm.rotation.x = stride * 0.78;
      w.torso.rotation.y = Math.sin(elapsed * 5.8 + w.phase * 4) * 0.08;
    }

    // 12. Talking people gesturing expressively with subtle rising speech wave rings
    for (let i = 0; i < talkers.length; i++) {
      const tk = talkers[i];
      const turn = Math.sin(elapsed * 1.4 + tk.phase);
      const aSpeaking = turn >= 0 ? 1 : 0.2;
      const bSpeaking = turn < 0 ? 1 : 0.2;

      tk.speakerA.head.rotation.x = Math.sin(elapsed * 5.4 + tk.phase) * 0.14 * aSpeaking;
      tk.speakerA.head.rotation.y = Math.sin(elapsed * 2.1 + tk.phase) * 0.16;
      tk.speakerA.rightArm.rotation.x = (-0.55 - Math.abs(Math.sin(elapsed * 4.8 + tk.phase)) * 0.58) * aSpeaking;
      tk.speakerA.leftArm.rotation.x = -0.32 * aSpeaking + Math.sin(elapsed * 3.6 + tk.phase) * 0.25 * aSpeaking;
      tk.speakerA.torso.rotation.x = Math.sin(elapsed * 2.4 + tk.phase) * 0.06 * aSpeaking;

      tk.speakerB.head.rotation.x = Math.cos(elapsed * 5.0 + tk.phase) * 0.14 * bSpeaking;
      tk.speakerB.head.rotation.y = Math.cos(elapsed * 2.3 + tk.phase) * 0.16;
      tk.speakerB.rightArm.rotation.x = (-0.52 - Math.abs(Math.cos(elapsed * 4.5 + tk.phase)) * 0.54) * bSpeaking;
      tk.speakerB.leftArm.rotation.x = -0.28 * bSpeaking + Math.cos(elapsed * 3.2 + tk.phase) * 0.22 * bSpeaking;
      tk.speakerB.torso.rotation.x = Math.cos(elapsed * 2.2 + tk.phase) * 0.06 * bSpeaking;

      for (let r = 0; r < tk.waveRings.length; r++) {
        const ring = tk.waveRings[r];
        const life = (elapsed * 0.72 + tk.phase + r / tk.waveRings.length) % 1;
        ring.position.set(
          (turn >= 0 ? -0.18 : 0.18) + Math.sin(life * Math.PI * 2) * 0.05,
          1.76 + life * 0.62,
          0,
        );
        ring.scale.setScalar(0.55 + life * 1.45);
        ring.lookAt(camera.position);
        (ring.material as THREE.MeshBasicMaterial).opacity = Math.sin(life * Math.PI) * 0.42;
      }
    }

    // 13. Bustling traffic (sedans, chapas, vans) flowing along coastal avenue
    if (modernGroup.visible) {
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        v.z += v.speed * v.dir * dt;
        if (v.z > 76) v.z = -76;
        if (v.z < -76) v.z = 76;
        v.group.position.set(westShoreX(v.z) + v.laneX, 1.66, v.z);
        const aheadX = westShoreX(v.z + v.dir * 2.0) + v.laneX;
        v.group.rotation.y = Math.atan2(aheadX - v.group.position.x, v.dir * 2.0);
      }
    }
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 120);
    }
  }

  let lastUiEmit = 0;

  function renderFrame() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastWallTime) / 1000));
    lastWallTime = now;
    visualElapsed += dt;

    if (isPlaying) {
      docTime += dt;
      if (docTime >= TOTAL_DURATION_SECONDS) {
        docTime = TOTAL_DURATION_SECONDS;
        isPlaying = false;
      }
      if (now - lastUiEmit > 120) {
        lastUiEmit = now;
        onTimeTick?.(docTime);
      }
    }

    updateLightingAndSky(docTime);
    updateEraVisibility(docTime);
    env.update(visualElapsed, _sunDir);
    animateWorld(visualElapsed, dt);
    updateCinemaCamera(docTime, visualElapsed);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(renderFrame);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }
  }

  // Kick off initial render loop
  renderFrame();

  // Resize observer keeps viewport razor crisp
  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const export4KSnapshot = (timeSeconds: number) => {
    const prevW = container.clientWidth;
    const prevH = container.clientHeight;
    const prevPixelRatio = renderer.getPixelRatio();
    const prevAspect = camera.aspect;

    // Render genuine 4K UHD (3840x2160) capped safely to GPU max renderbuffer size
    const gl = renderer.getContext();
    const maxDim = Math.min(4096, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 3840);
    const targetW = Math.min(3840, maxDim);
    const targetH = Math.round(targetW * (9 / 16));

    renderer.setPixelRatio(1);
    renderer.setSize(targetW, targetH, false);
    camera.aspect = targetW / targetH;
    camera.updateProjectionMatrix();
    updateLightingAndSky(timeSeconds);
    updateEraVisibility(timeSeconds);
    env.update(visualElapsed, _sunDir);
    updateCinemaCamera(timeSeconds, visualElapsed);
    renderer.render(scene, camera);

    try {
      const dataUrl = renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `maxixe-documentary-${Math.round(timeSeconds)}s-${targetW}x${targetH}.png`;
      a.click();
    } finally {
      renderer.setPixelRatio(prevPixelRatio);
      renderer.setSize(prevW, prevH, true);
      camera.aspect = prevAspect;
      camera.updateProjectionMatrix();
    }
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
      lastWallTime = performance.now();
    },
    setFreeCamera: (free: boolean) => {
      isFreeCam = free;
      controls.enabled = free;
    },
    export4KSnapshot,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      env.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
