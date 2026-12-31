import * as THREE from 'three';
import type { ProceduralTextureLibrary } from './proceduralTextures';

export interface AnimatedPalm {
  crown: THREE.Group;
  fronds: Array<{ mesh: THREE.Object3D; baseRotZ: number; baseRotX: number; offset: number }>;
  phase: number;
  amp: number;
}

export interface AnimatedFoliage {
  canopy: THREE.Group;
  phase: number;
  amp: number;
}

export interface AnimatedFire {
  flames: THREE.Mesh[];
  glow: THREE.Sprite;
  smoke: Array<{ sprite: THREE.Sprite; offset: number; speed: number; baseX: number; baseZ: number }>;
  light?: THREE.PointLight;
  phase: number;
}

export interface AnimatedSail {
  mesh: THREE.Mesh;
  basePos: Float32Array;
  uvs: Float32Array;
  phase: number;
  amp: number;
}

export interface AnimatedDhow {
  group: THREE.Group;
  sail: THREE.Mesh;
  sailAnim: AnimatedSail;
  basePos: THREE.Vector3;
  baseRotY: number;
  speed: number;
  headingX: number;
  headingZ: number;
  range: number;
  phase: number;
}

export interface AnimatedBird {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  altitude: number;
}

export interface AnimatedWalker {
  group: THREE.Group;
  head: THREE.Object3D;
  torso: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  p0: THREE.Vector3;
  p1: THREE.Vector3;
  speed: number;
  phase: number;
  baseY: number;
}

export interface AnimatedTalker {
  group: THREE.Group;
  speakerA: HumanRig;
  speakerB: HumanRig;
  waveRings: THREE.Mesh[];
  phase: number;
}

export interface AnimatedDolphin {
  group: THREE.Group;
  tail: THREE.Object3D;
  splashRing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  dirX: number;
  dirZ: number;
  jumpPeriod: number;
  jumpHeight: number;
  jumpSpan: number;
  phase: number;
}

export interface AnimatedFish {
  group: THREE.Group;
  splashRing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  angle: number;
  jumpPeriod: number;
  phase: number;
}

export interface AnimatedAntelope {
  group: THREE.Group;
  frontLegs: THREE.Object3D;
  backLegs: THREE.Object3D;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

export interface AnimatedFlag {
  mesh: THREE.Mesh;
  basePos: Float32Array;
  phase: number;
}

export interface HumanRig {
  group: THREE.Group;
  head: THREE.Object3D;
  torso: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
}

function addContactShadow(parent: THREE.Object3D, tex: THREE.Texture, radius: number) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.04;
  parent.add(plane);
}

/** Massive ancient African baobab tree with buttress roots, textured layered crown & wind sway */
export function createBaobabTree(tex: ProceduralTextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: '#6b5a4d', roughness: 0.94, metalness: 0.0 });
  const leafDark = new THREE.MeshStandardMaterial({ color: '#3f542a', roughness: 0.88, metalness: 0.0 });
  const leafLight = new THREE.MeshStandardMaterial({ color: '#587039', roughness: 0.84, metalness: 0.0 });

  // Bottle-shaped main trunk
  const trunkProfile = [
    new THREE.Vector2(1.48, 0),
    new THREE.Vector2(1.24, 1.4),
    new THREE.Vector2(1.04, 3.6),
    new THREE.Vector2(0.84, 5.8),
    new THREE.Vector2(0.66, 6.8),
  ];
  const trunk = new THREE.Mesh(new THREE.LatheGeometry(trunkProfile, 14), barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  // Buttress roots flaring out into ground
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, 2.3, 6), barkMat);
    root.position.set(Math.cos(a) * 1.15, 0.65, Math.sin(a) * 1.15);
    root.rotation.z = Math.cos(a) * -0.58;
    root.rotation.x = Math.sin(a) * 0.58;
    root.castShadow = true;
    g.add(root);
  }

  const canopy = new THREE.Group();
  canopy.position.y = 6.7;
  g.add(canopy);

  // Thick branching crown limbs & multi-puff sunlit foliage
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tilt = 0.54 + (i % 2) * 0.22;
    const len = 3.1 + (i % 3) * 0.72;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.36, len, 6), barkMat);
    limb.position.set(Math.cos(a) * 0.92, 0.3, Math.sin(a) * 0.92);
    limb.rotation.z = Math.cos(a) * -tilt;
    limb.rotation.x = Math.sin(a) * tilt;
    limb.castShadow = true;
    canopy.add(limb);

    const pad = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.38 + (i % 2) * 0.38, 1),
      i % 2 === 0 ? leafDark : leafLight,
    );
    pad.scale.set(1.5, 0.5, 1.38);
    pad.position.set(Math.cos(a) * 2.4, 1.55 + (i % 2) * 0.58, Math.sin(a) * 2.4);
    pad.castShadow = true;
    canopy.add(pad);

    const tuft = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95, 1),
      i % 2 === 0 ? leafLight : leafDark,
    );
    tuft.scale.set(1.25, 0.48, 1.2);
    tuft.position.set(Math.cos(a + 0.18) * 3.1, 1.85 + (i % 3) * 0.28, Math.sin(a + 0.18) * 3.1);
    canopy.add(tuft);
  }

  const centerCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.15, 1), leafLight);
  centerCrown.scale.set(1.52, 0.56, 1.48);
  centerCrown.position.y = 2.35;
  centerCrown.castShadow = true;
  canopy.add(centerCrown);

  g.userData.swayCanopy = canopy;
  addContactShadow(g, tex.contactShadow, 3.8);
  g.scale.setScalar(scale);
  return g;
}

/** Flat-topped African savanna acacia tree with curved trunk & layered feathered canopies */
export function createAcaciaTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: '#5b4331', roughness: 0.93 });
  const leafDark = new THREE.MeshStandardMaterial({ color: '#41552b', roughness: 0.88 });
  const leafSun = new THREE.MeshStandardMaterial({ color: '#5a7239', roughness: 0.84 });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 1.4, 0.08),
    new THREE.Vector3(-0.08, 2.8, -0.05),
    new THREE.Vector3(0.05, 3.6, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.18, 6, false), barkMat);
  trunk.castShadow = true;
  g.add(trunk);

  const canopy = new THREE.Group();
  canopy.position.set(0.05, 3.3, 0);
  g.add(canopy);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.12, 2.5, 5), barkMat);
    branch.position.set(Math.cos(a) * 0.72, 0.15, Math.sin(a) * 0.72);
    branch.rotation.z = Math.cos(a) * -0.82;
    branch.rotation.x = Math.sin(a) * 0.82;
    canopy.add(branch);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.85, 0.42, 8),
      i % 2 === 0 ? leafDark : leafSun,
    );
    pad.position.set(Math.cos(a) * 1.55, 1.15 + (i % 2) * 0.25, Math.sin(a) * 1.55);
    pad.scale.set(1.28, 0.85, 1.08);
    pad.castShadow = true;
    canopy.add(pad);
  }

  const topPad = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.35, 0.36, 9), leafSun);
  topPad.position.set(0, 1.48, 0);
  topPad.scale.set(1.3, 0.78, 1.15);
  topPad.castShadow = true;
  canopy.add(topPad);

  g.userData.swayCanopy = canopy;
  g.scale.setScalar(scale);
  return g;
}

/** Graceful coastal shrub / mangrove cluster for lush shorelines & paths */
export function createCoastalShrub(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#33592d', roughness: 0.86 });
  const lightMat = new THREE.MeshStandardMaterial({ color: '#4d7a38', roughness: 0.8 });
  const canopy = new THREE.Group();
  g.add(canopy);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const tuft = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65 + (i % 2) * 0.18, 1),
      i % 2 === 0 ? darkMat : lightMat,
    );
    tuft.scale.set(1.2, 0.78, 1.1);
    tuft.position.set(Math.cos(a) * 0.38, 0.38 + (i % 2) * 0.12, Math.sin(a) * 0.38);
    tuft.castShadow = true;
    canopy.add(tuft);
  }
  g.userData.swayCanopy = canopy;
  g.scale.setScalar(scale);
  return g;
}

/** Graceful leaning coastal coconut palm with ringed trunk and independently swaying pinnate fronds */
export function createCoconutPalm(
  height = 8.5,
  lean = 0.14,
  phase = 0,
): { group: THREE.Group; anim: AnimatedPalm } {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#78624b', roughness: 0.92 });
  const frondDarkMat = new THREE.MeshStandardMaterial({
    color: '#345c26',
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const frondLightMat = new THREE.MeshStandardMaterial({
    color: '#4c7b34',
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const nutMat = new THREE.MeshStandardMaterial({ color: '#5c4523', roughness: 0.82 });

  // Curved ringed trunk using TubeGeometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(height * lean * 0.32, height * 0.32, 0),
    new THREE.Vector3(height * lean * 0.82, height * 0.66, height * 0.03),
    new THREE.Vector3(height * lean * 1.08, height, height * 0.05),
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 18, 0.23, 8, false);
  // Taper tube vertices toward crown and sculpt subtle horizontal growth rings
  const pos = trunkGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, y / height));
    const center = curve.getPoint(t);
    const ring = 1 + Math.sin(t * Math.PI * 18) * 0.08;
    const taper = (1.14 - t * 0.46) * ring;
    pos.setX(i, center.x + (pos.getX(i) - center.x) * taper);
    pos.setZ(i, center.z + (pos.getZ(i) - center.z) * taper);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const topPt = curve.getPoint(1);
  const crown = new THREE.Group();
  crown.position.copy(topPt);

  // Coconut cluster
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 6), nutMat);
    nut.position.set(Math.cos(a) * 0.24, -0.18 - (i % 2) * 0.06, Math.sin(a) * 0.24);
    crown.add(nut);
  }

  // Arching feathered palm fronds composed with realistic leaflets notch profile
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.85, 0.42, 1.75, 0.36);
  frondShape.quadraticCurveTo(2.55, 0.22, 3.35, 0);
  frondShape.quadraticCurveTo(2.55, -0.22, 1.75, -0.36);
  frondShape.quadraticCurveTo(0.85, -0.42, 0, 0);
  const frondBaseGeo = new THREE.ShapeGeometry(frondShape, 10);
  const fp = frondBaseGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) {
    const fx = fp.getX(i);
    const fz = fp.getY(i);
    // Natural arched droop along length + subtle V-fold across leaflets
    const droop = -(fx * fx) * 0.145 + fx * 0.42 - Math.abs(fz) * 0.28;
    fp.setZ(i, fz);
    fp.setY(i, droop);
  }
  frondBaseGeo.computeVertexNormals();

  const fronds: AnimatedPalm['fronds'] = [];
  const frondCount = 13;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.12;
    const baseRotZ = i % 3 === 0 ? 0.34 : i % 3 === 1 ? 0.08 : -0.18;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = a;
    const frond = new THREE.Mesh(frondBaseGeo, i % 2 === 0 ? frondDarkMat : frondLightMat);
    frond.rotation.z = baseRotZ;
    frond.scale.setScalar(0.84 + (i % 3) * 0.14);
    frond.castShadow = true;
    frondPivot.add(frond);
    crown.add(frondPivot);
    fronds.push({ mesh: frond, baseRotZ, baseRotX: 0, offset: i * 0.55 });
  }

  g.add(crown);
  return {
    group: g,
    anim: { crown, fronds, phase, amp: 0.065 },
  };
}

/** Natural weathered boulder outcrop */
export function createBoulderCluster(scale = 1, tint = '#7a6c5d'): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.94, metalness: 0.04 });

  const specs = [
    { x: 0, y: 0.65, z: 0, sx: 1.8, sy: 1.25, sz: 1.5, ry: 0.3 },
    { x: 1.35, y: 0.42, z: 0.6, sx: 1.15, sy: 0.85, sz: 1.0, ry: 1.1 },
    { x: -1.1, y: 0.35, z: -0.75, sx: 0.95, sy: 0.72, sz: 0.88, ry: 2.0 },
    { x: 0.4, y: 0.25, z: -1.2, sx: 0.72, sy: 0.5, sz: 0.68, ry: 0.7 },
  ];
  for (const s of specs) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
    rock.position.set(s.x, s.y, s.z);
    rock.scale.set(s.sx, s.sy, s.sz);
    rock.rotation.y = s.ry;
    rock.castShadow = true;
    rock.receiveShadow = true;
    g.add(rock);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Composite articulated humanoid figure for realistic walking & expressive talking */
export function createHumanFigure(opts: {
  skinColor?: string;
  clothColor?: string;
  topColor?: string;
  height?: number;
  withSpear?: boolean;
  withBasket?: boolean;
  crouching?: boolean;
}): HumanRig {
  const height = opts.height ?? 1.72;
  const s = height / 1.72;
  const g = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor ?? '#5b3b27', roughness: 0.78 });
  const clothMat = new THREE.MeshStandardMaterial({ color: opts.clothColor ?? '#9e5c34', roughness: 0.88 });
  const topMat = new THREE.MeshStandardMaterial({ color: opts.topColor ?? opts.skinColor ?? '#5b3b27', roughness: 0.84 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.96 });

  const crouchY = opts.crouching ? -0.34 : 0;

  // Pivot legs at hip for realistic stride arc
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.105, 0.78 + crouchY * 0.6, 0);
  const legGeo = new THREE.CylinderGeometry(0.082, 0.062, 0.76, 7);
  const lLegMesh = new THREE.Mesh(legGeo, opts.crouching ? skinMat : clothMat);
  lLegMesh.position.y = -0.38;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  if (opts.crouching) leftLeg.rotation.x = -0.65;
  g.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.105, 0.78 + crouchY * 0.6, 0);
  const rLegMesh = new THREE.Mesh(legGeo, opts.crouching ? skinMat : clothMat);
  rLegMesh.position.y = -0.38;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  if (opts.crouching) rightLeg.rotation.x = 0.55;
  g.add(rightLeg);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.215, 0.34, 8), clothMat);
  waist.position.set(0, 0.84 + crouchY, 0);
  waist.castShadow = true;
  g.add(waist);

  // Upper body pivot group for natural breathing, leaning, and dialogue turn
  const torso = new THREE.Group();
  torso.position.set(0, 0.96 + crouchY, opts.crouching ? 0.04 : 0);
  if (opts.crouching) torso.rotation.x = 0.28;
  g.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.16, 0.48, 8), topMat);
  chest.position.y = 0.22;
  chest.castShadow = true;
  torso.add(chest);

  const head = new THREE.Group();
  head.position.set(0, 0.56, opts.crouching ? 0.08 : 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), skinMat);
  skull.castShadow = true;
  head.add(skull);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.148, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hairCap.position.y = 0.02;
  head.add(hairCap);
  torso.add(head);

  // Pivot arms at shoulders for natural swing & expressive talking gestures
  const armGeo = new THREE.CylinderGeometry(0.056, 0.045, 0.58, 6);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.4, 0);
  const lArmMesh = new THREE.Mesh(armGeo, skinMat);
  lArmMesh.position.y = -0.26;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  leftArm.rotation.z = 0.14;
  if (opts.crouching) leftArm.rotation.x = -0.58;
  torso.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.4, 0);
  const rArmMesh = new THREE.Mesh(armGeo, skinMat);
  rArmMesh.position.y = -0.26;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  rightArm.rotation.z = -0.14;
  if (opts.crouching) rightArm.rotation.x = -0.52;
  torso.add(rightArm);

  if (opts.withSpear) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.15, 5),
      new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.9 }),
    );
    shaft.position.set(0.32, 1.15 + crouchY, 0.15);
    shaft.rotation.x = 0.35;
    g.add(shaft);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.22, 5),
      new THREE.MeshStandardMaterial({ color: '#6b6f75', roughness: 0.55, metalness: 0.35 }),
    );
    tip.position.set(0.32, 2.12 + crouchY, 0.52);
    tip.rotation.x = 0.35;
    g.add(tip);
  }

  if (opts.withBasket) {
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.16, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: '#b58d52', roughness: 0.9 }),
    );
    basket.position.set(-0.34, 0.92 + crouchY, 0.12);
    g.add(basket);
  }

  g.scale.setScalar(s);
  return { group: g, head, torso, leftLeg, rightLeg, leftArm, rightArm };
}

/** Pair of conversing people gesturing expressively with subtle rising speech wave rings */
export function createTalkingPair(opts: {
  skinA?: string;
  clothA?: string;
  topA?: string;
  skinB?: string;
  clothB?: string;
  topB?: string;
  phase?: number;
  spacing?: number;
}): AnimatedTalker {
  const g = new THREE.Group();
  const spacing = opts.spacing ?? 1.12;

  const speakerA = createHumanFigure({
    skinColor: opts.skinA ?? '#5b3c27',
    clothColor: opts.clothA ?? '#c44d2d',
    topColor: opts.topA ?? '#e5b342',
    height: 1.72,
  });
  speakerA.group.position.set(-spacing * 0.5, 0, 0);
  speakerA.group.rotation.y = Math.PI / 2 - 0.14;
  g.add(speakerA.group);

  const speakerB = createHumanFigure({
    skinColor: opts.skinB ?? '#4e3322',
    clothColor: opts.clothB ?? '#266d70',
    topColor: opts.topB ?? '#e8dfd1',
    height: 1.66,
  });
  speakerB.group.position.set(spacing * 0.5, 0, 0);
  speakerB.group.rotation.y = -Math.PI / 2 + 0.14;
  g.add(speakerB.group);

  // Tasteful animated translucent golden speech-wave arcs floating subtly between speakers
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.145, 16),
      new THREE.MeshBasicMaterial({
        color: '#ffe0a3',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.position.set(0, 1.85, 0);
    g.add(ring);
    waveRings.push(ring);
  }

  return { group: g, speakerA, speakerB, waveRings, phase: opts.phase ?? 0 };
}

/** Sleek leaping Indian Ocean dolphin with articulated fluke tail and water splash ring */
export function createDolphin(phase = 0): { group: THREE.Group; tail: THREE.Object3D; splashRing: THREE.Mesh } {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#46677a',
    roughness: 0.24,
    metalness: 0.18,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#c9d7de',
    roughness: 0.34,
    metalness: 0.08,
  });

  // Streamlined curved body along +Z
  const profile = [
    new THREE.Vector2(0.02, -1.35),
    new THREE.Vector2(0.12, -1.05),
    new THREE.Vector2(0.28, -0.45),
    new THREE.Vector2(0.36, 0.18),
    new THREE.Vector2(0.3, 0.72),
    new THREE.Vector2(0.16, 1.08),
    new THREE.Vector2(0.06, 1.42),
    new THREE.Vector2(0.01, 1.56),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 10);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), bellyMat);
  belly.scale.set(0.88, 0.56, 2.2);
  belly.position.set(0, -0.14, 0.15);
  g.add(belly);

  // Curved dorsal fin
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 5), bodyMat);
  dorsal.position.set(0, 0.42, -0.05);
  dorsal.rotation.x = -0.5;
  dorsal.scale.set(0.32, 1, 1.35);
  g.add(dorsal);

  // Pectoral flippers
  for (const side of [-1, 1]) {
    const flipper = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 4), bodyMat);
    flipper.position.set(side * 0.34, -0.14, 0.36);
    flipper.rotation.z = side * 1.15;
    flipper.rotation.x = -0.45;
    flipper.scale.set(0.45, 1, 0.9);
    g.add(flipper);
  }

  // Animated tail fluke pivot
  const tail = new THREE.Group();
  tail.position.set(0, 0, -1.25);
  const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.38), bodyMat);
  fluke.position.set(0, 0, -0.18);
  tail.add(fluke);
  g.add(tail);

  const splashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 1.25, 24),
    new THREE.MeshBasicMaterial({
      color: '#e8f4f2',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.position.y = 0.08;
  splashRing.userData.phase = phase;

  return { group: g, tail, splashRing };
}

/** Shimmering silver leaping coastal fish */
export function createJumpingFish(): { group: THREE.Group; splashRing: THREE.Mesh } {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: '#d4e2ea',
    roughness: 0.2,
    metalness: 0.78,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), mat);
  body.scale.set(0.42, 0.75, 2.2);
  g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 4), mat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.32, 1, 1);
  tail.position.z = -0.34;
  g.add(tail);

  const splashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.42, 16),
    new THREE.MeshBasicMaterial({
      color: '#eff6f6',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.position.y = 0.06;
  return { group: g, splashRing };
}

/** Graceful bounding African savanna antelope / impala */
export function createSavannaAntelope(): {
  group: THREE.Group;
  frontLegs: THREE.Object3D;
  backLegs: THREE.Object3D;
} {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: '#b5743c', roughness: 0.86 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: '#e6d7bd', roughness: 0.88 });
  const hornMat = new THREE.MeshStandardMaterial({ color: '#3b3026', roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.18, 8), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.92, 0);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.92), bellyMat);
  belly.position.set(0, 0.74, 0);
  g.add(belly);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.56, 6), coatMat);
  neck.position.set(0, 1.26, 0.52);
  neck.rotation.x = 0.35;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), coatMat);
  head.scale.set(0.85, 0.82, 1.35);
  head.position.set(0, 1.54, 0.68);
  g.add(head);

  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.032, 0.48, 5), hornMat);
    horn.position.set(side * 0.09, 1.78, 0.58);
    horn.rotation.x = -0.5;
    horn.rotation.z = side * -0.18;
    g.add(horn);
  }

  const legGeo = new THREE.CylinderGeometry(0.048, 0.032, 0.78, 5);
  const frontLegs = new THREE.Group();
  frontLegs.position.set(0, 0.78, 0.42);
  for (const side of [-0.14, 0.14]) {
    const fl = new THREE.Mesh(legGeo, coatMat);
    fl.position.set(side, -0.39, 0);
    fl.castShadow = true;
    frontLegs.add(fl);
  }
  g.add(frontLegs);

  const backLegs = new THREE.Group();
  backLegs.position.set(0, 0.78, -0.44);
  for (const side of [-0.15, 0.15]) {
    const bl = new THREE.Mesh(legGeo, coatMat);
    bl.position.set(side, -0.39, 0);
    bl.castShadow = true;
    backLegs.add(bl);
  }
  g.add(backLegs);

  return { group: g, frontLegs, backLegs };
}

/** Fluttering cloth flagpole banner with live wave animation */
export function createFlutteringFlag(
  color = '#c9412e',
  poleHeight = 9.5,
  flagWidth = 3.2,
  flagHeight = 1.9,
  stripeColors?: string[],
): { group: THREE.Group; flagAnim: AnimatedFlag } {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: '#cfd3d6', roughness: 0.35, metalness: 0.8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, poleHeight, 7), poleMat);
  pole.position.y = poleHeight / 2;
  pole.castShadow = true;
  g.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: '#d8b468', metalness: 0.85, roughness: 0.25 }));
  finial.position.y = poleHeight + 0.08;
  g.add(finial);

  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 256;
  flagCanvas.height = 128;
  const fctx = flagCanvas.getContext('2d')!;
  if (stripeColors && stripeColors.length > 0) {
    const sh = flagCanvas.height / stripeColors.length;
    stripeColors.forEach((sc, idx) => {
      fctx.fillStyle = sc;
      fctx.fillRect(0, idx * sh, flagCanvas.width, sh + 1);
    });
    // Red hoist triangle nod for Mozambican coastal heritage banner
    fctx.fillStyle = '#c92e2e';
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.lineTo(flagCanvas.width * 0.32, flagCanvas.height / 2);
    fctx.lineTo(0, flagCanvas.height);
    fctx.closePath();
    fctx.fill();
  } else {
    fctx.fillStyle = color;
    fctx.fillRect(0, 0, 256, 128);
  }
  const flagTex = new THREE.CanvasTexture(flagCanvas);
  flagTex.colorSpace = THREE.SRGBColorSpace;

  const flagGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 12, 4);
  flagGeo.translate(flagWidth / 2, 0, 0);
  const basePos = new Float32Array((flagGeo.attributes.position as THREE.BufferAttribute).array);
  const flagMesh = new THREE.Mesh(
    flagGeo,
    new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.8, side: THREE.DoubleSide }),
  );
  flagMesh.position.set(0.06, poleHeight - flagHeight / 2 - 0.15, 0);
  g.add(flagMesh);

  return { group: g, flagAnim: { mesh: flagMesh, basePos, phase: Math.random() * 6 } };
}

/** Animated campfire or forge fire with logs, stones, glow, and rising smoke */
export function createCampfire(
  tex: ProceduralTextureLibrary,
  withLight = false,
  scale = 1,
): { group: THREE.Group; anim: AnimatedFire } {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#574e46', roughness: 0.95 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#3b281c', roughness: 0.94 });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    stone.position.set(Math.cos(a) * 0.65, 0.1, Math.sin(a) * 0.65);
    stone.scale.set(1.2, 0.7, 1.0);
    g.add(stone);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.05, 6), woodMat);
    log.position.y = 0.16;
    log.rotation.z = Math.PI / 2 - 0.18;
    log.rotation.y = a;
    g.add(log);
  }

  const flames: THREE.Mesh[] = [];
  const fColors = ['#ff6b1a', '#ffa42e', '#ffdf78'];
  for (let i = 0; i < 3; i++) {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(0.28 - i * 0.07, 0.78 - i * 0.12, 7),
      new THREE.MeshBasicMaterial({
        color: fColors[i],
        transparent: true,
        opacity: 0.85,
      }),
    );
    fm.position.set((i - 1) * 0.09, 0.42, (i % 2 - 0.5) * 0.06);
    g.add(fm);
    flames.push(fm);
  }

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.y = 0.55;
  glow.scale.set(2.4, 2.4, 1);
  g.add(glow);

  const smoke: AnimatedFire['smoke'] = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.smokeSprite,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    );
    g.add(sp);
    smoke.push({
      sprite: sp,
      offset: i / 7,
      speed: 0.14 + (i % 3) * 0.03,
      baseX: (Math.sin(i * 2.1) * 0.18),
      baseZ: (Math.cos(i * 1.7) * 0.18),
    });
  }

  let light: THREE.PointLight | undefined;
  if (withLight) {
    light = new THREE.PointLight('#ff8f3a', 8, 16, 1.8);
    light.position.y = 1.1;
    g.add(light);
  }

  g.scale.setScalar(scale);
  return {
    group: g,
    anim: { flames, glow, smoke, light, phase: Math.random() * 6 },
  };
}

/** Wooden coastal dugout canoe resting on sand */
export function createDugoutCanoe(tex: ProceduralTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    map: tex.woodPlanks,
    roughness: 0.88,
    metalness: 0.04,
  });
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.9);
  shape.quadraticCurveTo(0.52, -0.8, 0.55, 0);
  shape.quadraticCurveTo(0.52, 0.8, 0, 1.9);
  shape.quadraticCurveTo(-0.52, 0.8, -0.55, 0);
  shape.quadraticCurveTo(-0.52, -0.8, 0, -1.9);

  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2 }),
    hullMat,
  );
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 0.48;
  hull.castShadow = true;
  g.add(hull);

  // Dark interior hollow illusion
  const hollow = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.08, 2.5),
    new THREE.MeshStandardMaterial({ color: '#2b1c12', roughness: 0.96 }),
  );
  hollow.position.y = 0.52;
  g.add(hollow);

  // Paddle leaning across canoe
  const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.65, 5), hullMat);
  paddle.rotation.z = Math.PI / 2 - 0.14;
  paddle.position.set(0.15, 0.62, 0.2);
  g.add(paddle);

  addContactShadow(g, tex.contactShadow, 1.6);
  return g;
}

/** Bantu circular thatched rondavel home */
export function createRondavelHut(tex: ProceduralTextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.plasterOchre,
    color: '#c28d5d',
    roughness: 0.93,
  });
  const plinthMat = new THREE.MeshStandardMaterial({ color: '#6b533d', roughness: 0.96 });
  const thatchMat = new THREE.MeshStandardMaterial({
    map: tex.thatchRoof,
    roughness: 0.94,
  });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#3b281a', roughness: 0.92 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.65, 0.35, 18), plinthMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  g.add(plinth);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.4, 2.25, 18), wallMat);
  wall.position.y = 1.45;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.25, 2.5, 20), thatchMat);
  roof.position.y = 3.55;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Woven apex finial cap
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.45, 8), plinthMat);
  finial.position.y = 4.82;
  g.add(finial);

  // Door recess & timber frame
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.55, 0.18), doorMat);
  door.position.set(0, 1.12, 2.34);
  g.add(door);

  // Eave support poles
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 5), doorMat);
    pole.position.set(Math.cos(a) * 2.75, 1.25, Math.sin(a) * 2.75);
    g.add(pole);
  }

  addContactShadow(g, tex.contactShadow, 3.6);
  g.scale.setScalar(scale);
  return g;
}

/** Bantu earthen bloomery iron-smelting furnace with glowing coals and smoke */
export function createIronBloomery(tex: ProceduralTextureLibrary): { group: THREE.Group; anim: AnimatedFire } {
  const g = new THREE.Group();
  const clayMat = new THREE.MeshStandardMaterial({
    map: tex.plasterOchre,
    color: '#9b5c3d',
    roughness: 0.96,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.45, 1.1, 12), clayMat);
  base.position.y = 0.55;
  base.castShadow = true;
  g.add(base);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 1.7, 12), clayMat);
  chimney.position.y = 1.7;
  chimney.castShadow = true;
  g.add(chimney);

  // Glowing furnace throat
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.16, 10),
    new THREE.MeshBasicMaterial({ color: '#ff8a24' }),
  );
  core.position.y = 2.48;
  g.add(core);

  // Tuyere bellows clay pipes
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 6), clayMat);
    pipe.position.set(Math.cos(a) * 1.18, 0.45, Math.sin(a) * 1.18);
    pipe.rotation.z = Math.cos(a) * 1.18;
    pipe.rotation.x = Math.sin(a) * -1.18;
    g.add(pipe);
  }

  // Anvil stone beside furnace
  const anvil = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.48, 0),
    new THREE.MeshStandardMaterial({ color: '#454341', roughness: 0.85, metalness: 0.18 }),
  );
  anvil.position.set(2.1, 0.35, 0.8);
  anvil.scale.set(1.25, 0.72, 0.95);
  anvil.castShadow = true;
  g.add(anvil);

  // Attach animated flame & ember smoke at throat
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.26 - i * 0.08, 0.65 - i * 0.1, 6),
      new THREE.MeshBasicMaterial({ color: i === 0 ? '#ff6414' : '#ffd25a', transparent: true, opacity: 0.9 }),
    );
    fl.position.set(0, 2.72, 0);
    g.add(fl);
    flames.push(fl);
  }

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.y = 2.65;
  glow.scale.set(3.2, 3.2, 1);
  g.add(glow);

  const smoke: AnimatedFire['smoke'] = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.smokeSprite,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    sp.position.y = 2.8;
    g.add(sp);
    smoke.push({
      sprite: sp,
      offset: i / 8,
      speed: 0.16 + (i % 3) * 0.03,
      baseX: Math.sin(i * 1.9) * 0.2,
      baseZ: Math.cos(i * 1.5) * 0.2,
    });
  }

  const light = new THREE.PointLight('#ff7e28', 11, 20, 1.8);
  light.position.set(0, 2.9, 0);
  g.add(light);

  addContactShadow(g, tex.contactShadow, 2.4);
  return { group: g, anim: { flames, glow, smoke, light, phase: 1.4 } };
}

/** Traditional wooden East African lateen-sail dhow boat with live rippling cloth sail, rigging & crew */
export function createDhowBoat(
  tex: ProceduralTextureLibrary,
  scale = 1,
): { group: THREE.Group; sail: THREE.Mesh; sailAnim: AnimatedSail } {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    map: tex.woodPlanks,
    roughness: 0.82,
    metalness: 0.05,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#8a5d36', roughness: 0.76 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#7e6646', roughness: 0.94 });
  const sailMat = new THREE.MeshStandardMaterial({
    map: tex.dhowSail,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });

  // Tapered graceful hull
  const shape = new THREE.Shape();
  shape.moveTo(0, -4.6); // stern
  shape.quadraticCurveTo(1.55, -2.5, 1.72, 0.2);
  shape.quadraticCurveTo(1.45, 3.1, 0, 5.4); // pointed prow
  shape.quadraticCurveTo(-1.45, 3.1, -1.72, 0.2);
  shape.quadraticCurveTo(-1.55, -2.5, 0, -4.6);

  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 1.35, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 2 }),
    hullMat,
  );
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 1.15;
  hull.castShadow = true;
  hull.receiveShadow = true;
  g.add(hull);

  // Raised stern poop deck & rail
  const sternDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 2.2), trimMat);
  sternDeck.position.set(0, 1.38, -2.9);
  sternDeck.castShadow = true;
  g.add(sternDeck);

  // Cargo amphorae / sacks on deck
  const cargoMat = new THREE.MeshStandardMaterial({ color: '#b99364', roughness: 0.92 });
  for (let i = 0; i < 4; i++) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), cargoMat);
    sack.scale.set(1.1, 0.72, 1.25);
    sack.position.set((i % 2 === 0 ? -0.52 : 0.52), 1.38, -0.8 + Math.floor(i / 2) * 1.15);
    g.add(sack);
  }

  // Crew silhouettes aboard deck
  const helmsman = createHumanFigure({ clothColor: '#e2d7c2', topColor: '#3a5d73', height: 1.56 });
  helmsman.group.position.set(0.25, 1.58, -3.15);
  g.add(helmsman.group);

  const deckhand = createHumanFigure({ clothColor: '#c95c34', topColor: '#e8decb', height: 1.52 });
  deckhand.group.position.set(-0.48, 1.22, 1.65);
  g.add(deckhand.group);

  // Forward-raked wooden mast & stays rigging
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 8.8, 8), trimMat);
  mast.position.set(0, 4.9, 0.35);
  mast.rotation.x = 0.16;
  mast.castShadow = true;
  g.add(mast);

  const stayFront = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 8.8, 4), ropeMat);
  stayFront.position.set(0, 4.6, 2.75);
  stayFront.rotation.x = -0.45;
  g.add(stayFront);

  // Long diagonal lateen yard spar
  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 10.6, 7), trimMat);
  spar.position.set(0, 6.2, 0.55);
  spar.rotation.x = -0.82;
  g.add(spar);

  // Curved billowed triangular lateen sail with saved base vertices for real cloth wind ripples
  const sailGeo = new THREE.BufferGeometry();
  const segU = 10;
  const segV = 10;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const z = THREE.MathUtils.lerp(4.4, -3.5, v) * (1 - u * 0.25) + u * -1.4;
      const yBase = THREE.MathUtils.lerp(1.9, 9.8, v);
      const y = THREE.MathUtils.lerp(yBase, 2.2, u * (0.85 - v * 0.28));
      const billow = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 1.55 + Math.sin(u * Math.PI) * 0.48;
      verts.push(billow, y, z);
      uvs.push(u, v);
    }
  }
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const basePos = new Float32Array(verts);
  const uvArr = new Float32Array(uvs);
  sailGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  sailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  sailGeo.setIndex(indices);
  sailGeo.computeVertexNormals();

  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.castShadow = true;
  sail.receiveShadow = true;
  g.add(sail);

  // Subtle trailing wake foam ribbon & bow spray
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#eef4f2',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 14.5), wakeMat);
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.14, -10.6);
  g.add(wake);

  const bowSpray = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), wakeMat);
  bowSpray.rotation.x = -Math.PI / 2;
  bowSpray.position.set(0, 0.16, 4.9);
  g.add(bowSpray);

  g.scale.setScalar(scale);
  return {
    group: g,
    sail,
    sailAnim: { mesh: sail, basePos, uvs: uvArr, phase: Math.random() * 6, amp: 0.42 },
  };
}

/** Portuguese colonial-era masonry building with arched veranda & terracotta hip roof */
export function createColonialBuilding(
  tex: ProceduralTextureLibrary,
  opts: { width: number; depth: number; height: number; ochre?: boolean },
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: opts.ochre ? tex.plasterOchre : tex.plasterWhite,
    roughness: 0.88,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.terracottaRoof,
    roughness: 0.84,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#f1e9db', roughness: 0.82 });
  const darkRecess = new THREE.MeshStandardMaterial({ color: '#2b221a', roughness: 0.92 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: '#455a4a', roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(opts.width, opts.height, opts.depth), wallMat);
  body.position.y = opts.height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Cornice band
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(opts.width + 0.45, 0.35, opts.depth + 0.45), trimMat);
  cornice.position.y = opts.height - 0.1;
  g.add(cornice);

  // Pitched terracotta barrel-tile roof
  const roofH = Math.min(3.4, Math.max(1.8, opts.depth * 0.28));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(opts.width, opts.depth) * 0.56, roofH, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = opts.height + roofH / 2;
  roof.scale.set(opts.width / Math.max(opts.width, opts.depth) * 1.12, 1, opts.depth / Math.max(opts.width, opts.depth) * 1.12);
  roof.castShadow = true;
  g.add(roof);

  // Ground-floor arched veranda bays along west bay-facing facade (-X)
  const bayCount = Math.max(3, Math.floor(opts.depth / 3.0));
  for (let i = 0; i < bayCount; i++) {
    const zPos = -opts.depth * 0.38 + (i / Math.max(1, bayCount - 1)) * opts.depth * 0.76;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.35, 1.55), darkRecess);
    arch.position.set(-opts.width / 2 - 0.04, 1.25, zPos);
    g.add(arch);

    // Upper shuttered windows if taller
    if (opts.height > 5.0) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.65, 1.15), darkRecess);
      win.position.set(-opts.width / 2 - 0.04, opts.height * 0.68, zPos);
      g.add(win);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.65, 0.28), shutterMat);
      shutter.position.set(-opts.width / 2 - 0.08, opts.height * 0.68, zPos + 0.72);
      g.add(shutter);
    }
  }

  return g;
}

/** Historic whitewashed church with twin-tier belfry overlooking Inhambane Bay */
export function createColonialChurch(tex: ProceduralTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: tex.plasterWhite, roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ map: tex.terracottaRoof, roughness: 0.84 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2b241d', roughness: 0.92 });

  const nave = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 8.2), wallMat);
  nave.position.y = 3.1;
  nave.castShadow = true;
  nave.receiveShadow = true;
  g.add(nave);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.6, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.1, 1, 0.78);
  roof.position.y = 7.4;
  roof.castShadow = true;
  g.add(roof);

  // Bell tower rising above bay-facing facade
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 12.2, 3.8), wallMat);
  tower.position.set(-5.2, 6.1, 0);
  tower.castShadow = true;
  g.add(tower);

  const belfry = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.6, 3.1), wallMat);
  belfry.position.set(-5.2, 13.8, 0);
  belfry.castShadow = true;
  g.add(belfry);

  const bellArch = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.8, 1.25), darkMat);
  bellArch.position.set(-5.2, 13.8, 0);
  g.add(bellArch);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.6, 4), roofMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(-5.2, 17.8, 0);
  spire.castShadow = true;
  g.add(spire);

  const crossMat = new THREE.MeshStandardMaterial({ color: '#d4b46c', metalness: 0.65, roughness: 0.35 });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), crossMat);
  crossV.position.set(-5.2, 20.4, 0);
  g.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.72), crossMat);
  crossH.position.set(-5.2, 20.6, 0);
  g.add(crossH);

  // Main arched portal
  const portal = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 2.1), darkMat);
  portal.position.set(-7.1, 1.6, 0);
  g.add(portal);

  return g;
}

/** Contemporary mid-rise Maxixe coastal building with balcony slabs & rooftop details */
export function createModernBuilding(
  tex: ProceduralTextureLibrary,
  opts: { width: number; depth: number; height: number; style: 0 | 1 | 2 },
): THREE.Group {
  const g = new THREE.Group();
  const facadeTex =
    opts.style === 0 ? tex.modernFacadeWarm : opts.style === 1 ? tex.modernFacadeIvory : tex.modernFacadeTeal;
  const trimColor = opts.style === 0 ? '#efe3d2' : opts.style === 1 ? '#f5f1e8' : '#dde4df';

  const bodyMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    roughness: 0.62,
    metalness: 0.14,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#1f4558',
    roughness: 0.18,
    metalness: 0.72,
  });

  // Ground commercial podium
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.8, 3.1, opts.depth + 0.8),
    trimMat,
  );
  podium.position.y = 1.55;
  podium.castShadow = true;
  podium.receiveShadow = true;
  g.add(podium);

  const storefront = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.9, 2.0, opts.depth * 0.82),
    glassMat,
  );
  storefront.position.y = 1.2;
  g.add(storefront);

  // Upper tower volume
  const upperH = Math.max(4, opts.height - 3.1);
  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width, upperH, opts.depth),
    bodyMat,
  );
  upper.position.y = 3.1 + upperH / 2;
  upper.castShadow = true;
  upper.receiveShadow = true;
  g.add(upper);

  // Projecting horizontal balcony ledges facing the bay (+X)
  const floors = Math.max(2, Math.floor(upperH / 2.9));
  for (let f = 1; f <= floors; f++) {
    const balcony = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.28, opts.depth * 0.88),
      trimMat,
    );
    balcony.position.set(opts.width / 2 + 0.4, 3.1 + f * (upperH / (floors + 0.25)), 0);
    balcony.castShadow = true;
    g.add(balcony);
  }

  // Rooftop parapet & solar/mechanical housing
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(opts.width + 0.35, 0.55, opts.depth + 0.35), trimMat);
  parapet.position.y = opts.height + 0.25;
  g.add(parapet);

  const mech = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width * 0.36, 1.35, opts.depth * 0.34),
    new THREE.MeshStandardMaterial({ color: '#9ea3a6', roughness: 0.65, metalness: 0.2 }),
  );
  mech.position.set(-opts.width * 0.14, opts.height + 0.95, -opts.depth * 0.12);
  g.add(mech);

  return g;
}

/** Colorful Mozambican coastal market stall with capulana patterned awning */
export function createMarketStall(tex: ProceduralTextureLibrary, patternIdx: number): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: '#5c4128', roughness: 0.9 });
  const awningMat = new THREE.MeshStandardMaterial({
    map: tex.capulanaAwnings[patternIdx % tex.capulanaAwnings.length],
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  const offsets = [
    [-1.4, -1.0],
    [1.4, -1.0],
    [-1.4, 1.0],
    [1.4, 1.0],
  ];
  for (const [ox, oz] of offsets) {
    const h = ox > 0 ? 2.25 : 2.65;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, h, 5), poleMat);
    pole.position.set(ox, h / 2, oz);
    pole.castShadow = true;
    g.add(pole);
  }

  const roof = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.55), awningMat);
  roof.position.set(0, 2.5, 0);
  roof.rotation.x = -Math.PI / 2;
  roof.rotation.y = 0.14;
  roof.castShadow = true;
  g.add(roof);

  // Market table and vibrant produce crates
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 1.25), poleMat);
  table.position.set(0, 0.425, 0);
  g.add(table);

  const produceColors = ['#d95f29', '#e5b83b', '#4d8a3f', '#b53a2a'];
  for (let i = 0; i < 4; i++) {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.22, 0.42),
      new THREE.MeshStandardMaterial({ color: produceColors[(i + patternIdx) % 4], roughness: 0.85 }),
    );
    crate.position.set(-0.78 + i * 0.52, 0.96, (i % 2 === 0 ? -0.18 : 0.2));
    g.add(crate);
  }

  return g;
}

/** Modern passenger ferry crossing between Maxixe pier and Inhambane with warm lights & stern flag */
export function createMaxixeFerry(): { group: THREE.Group; flagAnim: AnimatedFlag } {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#1b3650', roughness: 0.48, metalness: 0.22 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#f0ece4', roughness: 0.62 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#c4582e', roughness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#ffe1a1',
    emissive: '#ffbd59',
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.42,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.45, 11.8), hullMat);
  hull.position.y = 0.65;
  hull.castShadow = true;
  g.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.96, 3.6, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1, 1, 0.48);
  bow.position.set(0, 0.65, 7.6);
  g.add(bow);

  const lowerCabin = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.9, 8.2), deckMat);
  lowerCabin.position.set(0, 2.25, -0.4);
  lowerCabin.castShadow = true;
  g.add(lowerCabin);

  const windows = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.68, 7.2), glassMat);
  windows.position.set(0, 2.48, -0.35);
  g.add(windows);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.5, 5.4), deckMat);
  upperDeck.position.set(0, 3.9, 0.2);
  upperDeck.castShadow = true;
  g.add(upperDeck);

  // Passenger silhouettes standing on upper deck railing
  const pColors = ['#e2b24e', '#c94c31', '#2d7a72', '#44628c'];
  for (let i = 0; i < 4; i++) {
    const p = createHumanFigure({ clothColor: pColors[i], topColor: '#f0e8da', height: 1.42 });
    p.group.position.set(i % 2 === 0 ? -1.15 : 1.15, 4.6, -1.6 + Math.floor(i / 2) * 2.1);
    g.add(p.group);
  }

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.28, 11.9), accentMat);
  stripe.position.y = 1.25;
  g.add(stripe);

  const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 2.1), glassMat);
  wheelhouse.position.set(0, 4.95, 1.6);
  g.add(wheelhouse);

  // Fluttering Mozambican coastal banner at stern
  const flagObj = createFlutteringFlag('#267355', 4.6, 1.9, 1.1, ['#267355', '#1a1a1a', '#e2b83e', '#f4f0e6']);
  flagObj.group.position.set(0, 2.2, -5.2);
  flagObj.group.rotation.y = Math.PI / 2;
  g.add(flagObj.group);

  // V-wake trailing behind ferry
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#eef2ee',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 16), wakeMat);
  wakeL.rotation.x = -Math.PI / 2;
  wakeL.rotation.z = 0.22;
  wakeL.position.set(-2.6, 0.14, -12.4);
  g.add(wakeL);

  const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 16), wakeMat);
  wakeR.rotation.x = -Math.PI / 2;
  wakeR.rotation.z = -0.22;
  wakeR.position.set(2.6, 0.14, -12.4);
  g.add(wakeR);

  return { group: g, flagAnim: flagObj.flagAnim };
}

/** Colorful traditional wooden coastal fishing boat with curved hull and live billowing lateen sail */
export function createFishingBoat(
  hullColor = '#2a6f85',
  stripeColor = '#e3b24f',
): { group: THREE.Group; sailAnim: AnimatedSail } {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.78 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.74 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b472b', roughness: 0.88 });
  const sailMat = new THREE.MeshStandardMaterial({
    color: '#f2e8d5',
    roughness: 0.85,
    side: THREE.DoubleSide,
  });

  // Curved wooden boat hull
  const shape = new THREE.Shape();
  shape.moveTo(0, -2.1);
  shape.quadraticCurveTo(0.84, -1.1, 0.88, 0.1);
  shape.quadraticCurveTo(0.75, 1.5, 0, 2.75);
  shape.quadraticCurveTo(-0.75, 1.5, -0.88, 0.1);
  shape.quadraticCurveTo(-0.84, -1.1, 0, -2.1);
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.68, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2 }),
    hullMat,
  );
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 0.64;
  hull.castShadow = true;
  g.add(hull);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 3.6), stripeMat);
  stripe.position.y = 0.54;
  g.add(stripe);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 4.1, 6), woodMat);
  mast.position.set(0, 2.25, 0.35);
  mast.rotation.x = 0.12;
  g.add(mast);

  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 4.6, 5), woodMat);
  spar.position.set(0, 2.95, 0.25);
  spar.rotation.x = -0.78;
  g.add(spar);

  // Small billowing lateen sail
  const segU = 6;
  const segV = 6;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const z = THREE.MathUtils.lerp(1.9, -1.4, v) * (1 - u * 0.25) - u * 0.55;
      const yBase = THREE.MathUtils.lerp(1.15, 4.3, v);
      const y = THREE.MathUtils.lerp(yBase, 1.3, u * (0.85 - v * 0.25));
      const billow = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.72 + Math.sin(u * Math.PI) * 0.18;
      verts.push(billow, y, z);
      uvs.push(u, v);
    }
  }
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const sailGeo = new THREE.BufferGeometry();
  const basePos = new Float32Array(verts);
  const uvArr = new Float32Array(uvs);
  sailGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  sailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  sailGeo.setIndex(indices);
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.castShadow = true;
  g.add(sail);

  return {
    group: g,
    sailAnim: { mesh: sail, basePos, uvs: uvArr, phase: Math.random() * 6, amp: 0.24 },
  };
}

/** Modern waterfront promenade lamp with warm amber light */
export function createStreetLamp(): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.45, metalness: 0.7 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd994' });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 5.2, 6), poleMat);
  pole.position.y = 2.6;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.1), poleMat);
  arm.position.set(0.45, 5.15, 0);
  g.add(arm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), bulbMat);
  head.position.set(0.95, 5.05, 0);
  g.add(head);

  return g;
}

/** Multi-part road vehicle (sedan, Mozambican chapa minibus, or van) with glowing headlights & taillights */
export function createVehicle(
  color = '#d9d4cb',
  kind: 'sedan' | 'chapa' | 'van' = 'sedan',
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#1a2c38', roughness: 0.18, metalness: 0.72 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.88 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: '#e6392e' });

  const isTall = kind === 'chapa' || kind === 'van';
  const bodyLen = kind === 'chapa' ? 4.8 : kind === 'van' ? 4.4 : 3.85;
  const bodyW = isTall ? 1.92 : 1.75;

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(bodyW, isTall ? 1.1 : 0.68, bodyLen), bodyMat);
  chassis.position.y = isTall ? 0.78 : 0.56;
  chassis.castShadow = true;
  g.add(chassis);

  if (kind === 'chapa') {
    const upper = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.12, 0.78, bodyLen - 0.35), bodyMat);
    upper.position.set(0, 1.62, -0.08);
    g.add(upper);
    const windows = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.06, 0.54, bodyLen - 0.75), glassMat);
    windows.position.set(0, 1.56, -0.05);
    g.add(windows);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.04, 0.18, bodyLen + 0.02),
      new THREE.MeshStandardMaterial({ color: '#e2a83b', roughness: 0.5 }),
    );
    stripe.position.y = 0.92;
    g.add(stripe);
  } else if (kind === 'van') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.1, 0.65, bodyLen - 0.6), bodyMat);
    roof.position.set(0, 1.58, -0.15);
    g.add(roof);
  } else {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 2.0), glassMat);
    cabin.position.set(0, 1.12, -0.15);
    g.add(cabin);
  }

  // Headlights (+Z front) & taillights (-Z rear)
  for (const sx of [-bodyW * 0.34, bodyW * 0.34]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), headLightMat);
    hl.position.set(sx, 0.62, bodyLen / 2 + 0.02);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.08), tailLightMat);
    tl.position.set(sx, 0.62, -bodyLen / 2 - 0.02);
    g.add(tl);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  const wzOff = bodyLen * 0.31;
  const wPos = [
    [-bodyW * 0.49, 0.33, wzOff],
    [bodyW * 0.49, 0.33, wzOff],
    [-bodyW * 0.49, 0.33, -wzOff],
    [bodyW * 0.49, 0.33, -wzOff],
  ];
  for (const [wx, wy, wz] of wPos) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    g.add(w);
  }

  return g;
}

/** Articulated coastal seabird with animated wings */
export function createSeabird(): { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh } {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#f2ece2', roughness: 0.72, side: THREE.DoubleSide });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 5), mat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const wingGeo = new THREE.PlaneGeometry(0.75, 0.24);
  wingGeo.rotateX(-Math.PI / 2);

  const leftWing = new THREE.Mesh(wingGeo, mat);
  leftWing.position.set(-0.38, 0, 0);
  g.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, mat);
  rightWing.position.set(0.38, 0, 0);
  g.add(rightWing);

  return { group: g, leftWing, rightWing };
}
