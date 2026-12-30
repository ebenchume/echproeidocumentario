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
  WATER_LEVEL,
  westShoreX,
} from './terrainAndOcean';
import {
  createAcaciaTree,
  createBaobabTree,
  createBoulderCluster,
  createCampfire,
  createCoconutPalm,
  createColonialBuilding,
  createColonialChurch,
  createDhowBoat,
  createDugoutCanoe,
  createFishingBoat,
  createHumanFigure,
  createIronBloomery,
  createMarketStall,
  createMaxixeFerry,
  createModernBuilding,
  createRondavelHut,
  createSeabird,
  createStreetLamp,
  createVehicle,
  type AnimatedBird,
  type AnimatedDhow,
  type AnimatedFire,
  type AnimatedPalm,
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
): SceneControllerAPI {
  // Gracefully switch to high-fidelity animated 2D cinema stage if WebGL is disabled
  if (!canCreateWebGLContext()) {
    onModeChange?.('fallback');
    return createCinematicFallbackStage(container, onTimeTick);
  }

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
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
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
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
  const fires: AnimatedFire[] = [];
  const dhows: AnimatedDhow[] = [];
  const birds: AnimatedBird[] = [];
  const walkers: AnimatedWalker[] = [];
  const vehicles: Array<{ group: THREE.Group; laneX: number; speed: number; dir: 1 | -1; z: number }> = [];
  const fishingBoats: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
  const risingModernItems: Array<{ obj: THREE.Object3D; baseY: number; delay: number }> = [];

  // Permanent coastal palms & savanna ridge foliage
  const naturalGroup = new THREE.Group();
  scene.add(naturalGroup);

  // Western inland rolling hill acacias (instanced/grouped sparsely for organic skyline)
  for (let i = 0; i < 22; i++) {
    const z = -98 + i * 9.5;
    const x = westShoreX(z) - 52 - (i % 4) * 14 - Math.sin(i * 1.9) * 8;
    const y = groundHeightAt(x, z);
    const ac = createAcaciaTree(0.95 + (i % 3) * 0.25);
    ac.position.set(x, y - 0.15, z);
    ac.rotation.y = i * 1.3;
    naturalGroup.add(ac);
  }

  // Eastern Inhambane peninsula tropical coconut palms
  for (let i = 0; i < 34; i++) {
    const z = -88 + i * 5.6;
    const x = eastShoreX(z) + 5 + (i % 3) * 7 + Math.sin(i * 2.3) * 3;
    const y = groundHeightAt(x, z);
    if (y > 0.3) {
      const p = createCoconutPalm(7.2 + (i % 4) * 1.4, 0.12 + (i % 2) * 0.06, i * 0.7);
      p.group.position.set(x, y - 0.12, z);
      p.group.rotation.y = i * 1.7;
      naturalGroup.add(p.group);
      palms.push(p.anim);
    }
  }

  // Graceful soaring seabirds over Inhambane Bay
  for (let i = 0; i < 12; i++) {
    const b = createSeabird();
    scene.add(b.group);
    birds.push({
      ...b,
      center: new THREE.Vector3(24 + (i % 4) * 18, 0, -40 + i * 7),
      radiusX: 16 + (i % 3) * 8,
      radiusZ: 12 + (i % 2) * 9,
      speed: 0.22 + (i % 4) * 0.05,
      phase: i * 1.1,
      altitude: 14 + (i % 5) * 3.2,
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

  // Small band of early hominins beside fire & boulders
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

  // ---------------------------------------------------------------------------
  // CHAPTER 4: TRADITIONAL DHOW FLEET IN INHAMBANE BAY
  // ---------------------------------------------------------------------------
  const ch4Group = new THREE.Group();
  scene.add(ch4Group);

  const dhowSpecs: Array<[number, number, number, number, number]> = [
    [36, 4, 0.25, 1.05, 1.5],
    [54, -14, -0.35, 0.92, 1.15],
    [22, -26, 0.15, 0.85, 1.3],
    [68, 22, -0.55, 1.0, 0.95],
    [42, 34, 0.35, 0.78, 1.25],
    [16, 18, 0.12, 0.82, 1.05],
  ];
  for (let i = 0; i < dhowSpecs.length; i++) {
    const [dx, dz, rotY, sc, speed] = dhowSpecs[i];
    const dhow = createDhowBoat(textures, sc);
    dhow.group.position.set(dx, WATER_LEVEL, dz);
    dhow.group.rotation.y = rotY;
    ch4Group.add(dhow.group);
    dhows.push({
      group: dhow.group,
      sail: dhow.sail,
      basePos: new THREE.Vector3(dx, WATER_LEVEL, dz),
      baseRotY: rotY,
      speed,
      headingX: Math.sin(rotY),
      headingZ: Math.cos(rotY),
      range: 28,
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

  // Modern Passenger Ferry crossing between Maxixe pier and Inhambane!
  const ferry = createMaxixeFerry();
  ferry.position.set(46, WATER_LEVEL, pierZ + 8);
  ferry.rotation.y = Math.PI / 2;
  modernGroup.add(ferry);

  // Colorful traditional fishing boats moored along Maxixe waterfront
  const boatColors: Array<[string, string]> = [
    ['#2a6f85', '#e3b24f'],
    ['#9e3c2c', '#f0e6d2'],
    ['#2d6a4f', '#e9c46a'],
    ['#234b72', '#d98a3c'],
    ['#b8502e', '#f4efe6'],
    ['#33666b', '#e5b84b'],
  ];
  for (let i = 0; i < 8; i++) {
    const bz = -56 + i * 16.5;
    const bx = westShoreX(bz) + 7.5 + (i % 3) * 4.2;
    const [hc, sc] = boatColors[i % boatColors.length];
    const fb = createFishingBoat(hc, sc);
    fb.position.set(bx, WATER_LEVEL, bz);
    fb.rotation.y = 0.25 + (i % 4) * 0.45;
    modernGroup.add(fb);
    fishingBoats.push({ group: fb, baseY: WATER_LEVEL, phase: i * 0.9 });
  }

  // Vibrant Maxixe Local Market (capulana awnings along the Marginal plaza)
  for (let i = 0; i < 12; i++) {
    const mz = 10 + (i % 6) * 4.8;
    const mx = westShoreX(mz) - (i < 6 ? 4.0 : 7.8);
    const stall = createMarketStall(textures, i);
    stall.position.set(mx, 1.8, mz);
    stall.rotation.y = i < 6 ? 0.1 : -0.15;
    modernGroup.add(stall);
    registerModernRise(stall, 0.32 + i * 0.018);
  }

  // Pedestrians strolling along the palm-lined Marginal waterfront
  const pedColors = ['#c94d2e', '#e5b342', '#266d70', '#385482', '#d97a40', '#587846', '#e6dfd1'];
  for (let i = 0; i < 14; i++) {
    const zStart = -42 + i * 6.5;
    const zEnd = zStart + (i % 2 === 0 ? 14 : -14);
    const xLane = westShoreX(zStart) - 2.8 - (i % 3) * 1.9;
    const ped = createHumanFigure({
      skinColor: '#5b3c27',
      clothColor: pedColors[i % pedColors.length],
      topColor: pedColors[(i + 3) % pedColors.length],
      height: 1.66 + (i % 3) * 0.05,
    });
    const p0 = new THREE.Vector3(xLane, 1.8, zStart);
    const p1 = new THREE.Vector3(westShoreX(zEnd) - 2.8 - (i % 3) * 1.9, 1.8, zEnd);
    ped.group.position.copy(p0);
    modernGroup.add(ped.group);
    walkers.push({
      ...ped,
      p0,
      p1,
      speed: 0.065 + (i % 4) * 0.014,
      phase: i * 0.85,
    });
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

  // Vehicles cruising smoothly along Maxixe's coastal avenue
  const carColors = ['#e8e3d9', '#324d66', '#b84b34', '#4d6b57', '#d9a441', '#5a5e63'];
  for (let i = 0; i < 6; i++) {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const zStart = -60 + i * 24;
    const laneOffset = dir === 1 ? -12.8 : -16.8;
    const car = createVehicle(carColors[i]);
    car.position.set(westShoreX(zStart) + laneOffset, 1.66, zStart);
    car.rotation.y = dir === 1 ? 0 : Math.PI;
    modernGroup.add(car);
    vehicles.push({ group: car, laneX: laneOffset, speed: 6.8 + (i % 3) * 1.8, dir, z: zStart });
  }

  // Pre-warm shaders once on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable timeline state
  let docTime = 148; // Open on breathtaking modern Maxixe sunrise/sunset vista under title card!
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
    // Historical groups remain visible in their respective eras; modern Maxixe rises smoothly in Ch.6 (126-144s)!
    ch1Group.visible = seconds < 36;
    ch2Group.visible = seconds >= 18 && seconds < 60;
    ch3Group.visible = seconds >= 40 && seconds < 128;
    ch4Group.visible = seconds < 146; // Dhows gracefully sail through the historic eras
    ch5Group.visible = seconds >= 66; // Historic Inhambane stays visible across the bay forever in modern shots!

    const showModern = seconds >= 125;
    modernGroup.visible = showModern;
    if (showModern) {
      const morphT = Math.min(1, Math.max(0, (seconds - 126) / 14));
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
    // 1. Palm fronds swaying gently in sea breeze
    for (let i = 0; i < palms.length; i++) {
      const p = palms[i];
      p.crown.rotation.z = Math.sin(elapsed * 1.15 + p.phase) * p.amp;
      p.crown.rotation.x = Math.cos(elapsed * 0.92 + p.phase * 1.2) * (p.amp * 0.65);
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

    // 3. Dhows sailing gently across Inhambane Bay
    for (let i = 0; i < dhows.length; i++) {
      const dh = dhows[i];
      const travel = ((elapsed * dh.speed + dh.phase * 7) % (dh.range * 2)) - dh.range;
      dh.group.position.x = dh.basePos.x + dh.headingX * travel;
      dh.group.position.z = dh.basePos.z + dh.headingZ * travel;
      dh.group.position.y = WATER_LEVEL + Math.sin(elapsed * 1.45 + dh.phase) * 0.16;
      dh.group.rotation.z = Math.sin(elapsed * 1.1 + dh.phase) * 0.045;
      dh.sail.scale.x = 1 + Math.sin(elapsed * 1.8 + dh.phase) * 0.05;
    }

    // 4. Passenger ferry shuttling gracefully across Inhambane Bay
    const ferryPhase = Math.sin(elapsed * 0.075);
    ferry.position.x = 46 + ferryPhase * 32;
    ferry.position.y = WATER_LEVEL + Math.sin(elapsed * 1.6) * 0.12;
    ferry.rotation.y = Math.cos(elapsed * 0.075) >= 0 ? Math.PI / 2 : -Math.PI / 2;

    // 5. Moored wooden fishing boats bobbing softly
    for (let i = 0; i < fishingBoats.length; i++) {
      const fb = fishingBoats[i];
      fb.group.position.y = fb.baseY + Math.sin(elapsed * 1.8 + fb.phase) * 0.12;
      fb.group.rotation.z = Math.sin(elapsed * 1.3 + fb.phase) * 0.06;
    }

    // 6. Seabirds gliding & flapping overhead
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const angle = elapsed * b.speed + b.phase;
      const bx = b.center.x + Math.cos(angle) * b.radiusX;
      const bz = b.center.z + Math.sin(angle) * b.radiusZ;
      const by = b.altitude + Math.sin(angle * 2.0) * 1.2;
      b.group.position.set(bx, by, bz);
      b.group.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin(elapsed * 6.5 + b.phase * 3) * 0.42;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // 7. Modern Maxixe pedestrians walking along Marginal
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const cycle = ((elapsed * w.speed + w.phase) % 2);
      const t = cycle < 1 ? cycle : 2 - cycle;
      w.group.position.lerpVectors(w.p0, w.p1, t);
      w.group.rotation.y = cycle < 1 ? 0 : Math.PI;
      const stride = Math.sin(elapsed * 5.2 + w.phase * 4) * 0.32;
      w.leftLeg.rotation.x = stride;
      w.rightLeg.rotation.x = -stride;
      w.leftArm.rotation.x = -stride * 0.7;
      w.rightArm.rotation.x = stride * 0.7;
    }

    // 8. Traffic moving along coastal avenue
    if (modernGroup.visible) {
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        v.z += v.speed * v.dir * dt;
        if (v.z > 72) v.z = -72;
        if (v.z < -72) v.z = 72;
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
