import * as THREE from 'three';

export const WATER_LEVEL = 0;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Western Maxixe shoreline curve X as a function of Z */
export function westShoreX(z: number): number {
  return -9.5 + Math.sin(z * 0.021) * 5.2 + Math.cos(z * 0.049) * 1.9;
}

/** Eastern Inhambane peninsula shoreline curve X as a function of Z */
export function eastShoreX(z: number): number {
  return 102 + Math.sin(z * 0.017 + 0.9) * 13.5 + Math.cos(z * 0.041) * 3.8;
}

/**
 * Shared terrain heightfield for Maxixe (west), Inhambane Bay (center),
 * and historic Inhambane peninsula (east). All props ground on this exact function.
 */
export function groundHeightAt(x: number, z: number): number {
  const wShore = westShoreX(z);
  const eShore = eastShoreX(z);

  // Subtle organic coastal noise
  const waveNoise =
    Math.sin(x * 0.045 + z * 0.032) * 0.65 +
    Math.cos(x * 0.09 - z * 0.07) * 0.28 +
    Math.sin(x * 0.018 - z * 0.021) * 1.1;

  // Western shore: Maxixe waterfront & rolling hills
  if (x <= wShore + 18) {
    const distInland = wShore - x; // positive inland, negative toward bay
    if (distInland < -18) return -5.5;
    if (distInland < 0) {
      // Gentle underwater sandy shelf sloping down into the bay
      const t = smoothstep(0, -18, distInland);
      return -0.08 - t * 5.4;
    }
    // Beach rising smoothly onto the Marginal flat terrace (y ≈ 1.48)
    const beachRise = smoothstep(0, 8.5, distInland) * 1.5;
    // Rolling hills inland beyond the coastal city corridor
    const hillMask = smoothstep(33, 98, distInland);
    const rollingHills =
      hillMask * (11.5 + Math.sin(z * 0.027 + x * 0.019) * 5.0 + Math.cos(z * 0.055) * 2.4 + waveNoise * 1.4);

    // Subtle elevated promontory for Chapter 1 ancient rock shelter (-54, 12)
    const d1 = Math.hypot(x - -54, z - 12);
    const ridge1 = Math.max(0, 1 - d1 / 28);
    const promontory1 = ridge1 * ridge1 * 4.4;

    // Subtle gentle ridge for Chapter 3 Bantu settlement (-46, -34)
    const d3 = Math.hypot(x - -46, z - -34);
    const ridge3 = Math.max(0, 1 - d3 / 28);
    const promontory3 = ridge3 * ridge3 * 3.0;

    // Distant coastal dunes north & south framing horizon naturally
    const farEdge = smoothstep(82, 165, Math.abs(z)) * smoothstep(2, 42, distInland) * 6.5;

    return beachRise + rollingHills + promontory1 + promontory3 + farEdge - 0.08;
  }

  // Eastern peninsula: Historic Inhambane across the bay
  if (x >= eShore - 18) {
    const distInland = x - eShore;
    // Taper peninsula toward the far north/south edges so bay opens to Indian Ocean
    const peninsulaMask = 1 - smoothstep(105, 175, Math.abs(z + 10));
    if (distInland < 0) {
      const t = smoothstep(0, -18, distInland);
      return -0.08 - t * 5.4;
    }
    const terrace = smoothstep(0, 9.5, distInland) * 2.25 * peninsulaMask;
    const inlandHills =
      smoothstep(24, 92, distInland) *
      (7.5 + Math.sin(z * 0.031 + x * 0.022) * 3.2 + waveNoise * 1.2) *
      peninsulaMask;
    return terrace + inlandHills - 0.1 - (1 - peninsulaMask) * 3.5;
  }

  return -5.5;
}

export interface EnvironmentObjects {
  terrainMesh: THREE.Mesh;
  oceanMesh: THREE.Mesh;
  oceanMaterial: THREE.ShaderMaterial;
  skyMesh: THREE.Mesh;
  skyMaterial: THREE.ShaderMaterial;
  sunDisc: THREE.Mesh;
  sunRayGroup: THREE.Group;
  update: (elapsed: number, sunDir: THREE.Vector3) => void;
  dispose: () => void;
}

export function createTerrainAndOcean(): EnvironmentObjects {
  // 1. High-resolution vertex-colored coastal terrain spanning Maxixe + Bay + Inhambane
  const terrainGeo = new THREE.PlaneGeometry(460, 440, 170, 160);
  terrainGeo.rotateX(-Math.PI / 2);
  // Shift center slightly east (+42) so western hills, bay, and Inhambane are framed cleanly
  terrainGeo.translate(42, 0, 0);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cSeabed = new THREE.Color('#2a4e50');
  const cWetSand = new THREE.Color('#b6976c');
  const cDrySand = new THREE.Color('#dfc295');
  const cSavannaGrass = new THREE.Color('#6c7542');
  const cCoastalLush = new THREE.Color('#4d6938');
  const cRidgeEarth = new THREE.Color('#7c674a');
  const _tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const h = groundHeightAt(x, z);
    posAttr.setY(i, h);

    const micro = Math.sin(x * 0.23 + z * 0.19) * 0.04;
    if (h < -0.6) {
      _tmpColor.copy(cSeabed);
    } else if (h < 0.35) {
      _tmpColor.copy(cSeabed).lerp(cWetSand, smoothstep(-0.6, 0.35, h));
    } else if (h < 1.32) {
      _tmpColor.copy(cWetSand).lerp(cDrySand, smoothstep(0.35, 1.32, h));
    } else if (h < 4.5) {
      const grassMix = smoothstep(1.32, 2.8, h);
      _tmpColor.copy(cDrySand).lerp(cCoastalLush, grassMix * 0.85);
    } else {
      const ridgeMix = smoothstep(4.5, 16, h);
      _tmpColor.copy(cCoastalLush).lerp(cSavannaGrass, 0.45 + Math.sin(z * 0.06) * 0.25);
      _tmpColor.lerp(cRidgeEarth, ridgeMix * 0.38);
    }
    _tmpColor.offsetHSL(0, 0, micro);
    colors[i * 3] = _tmpColor.r;
    colors[i * 3 + 1] = _tmpColor.g;
    colors[i * 3 + 2] = _tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  terrainMesh.name = 'MozambiqueTerrain';

  // 2. Animated Indian Ocean & Inhambane Bay custom shader with shoreline foam + golden sun glint
  const oceanGeo = new THREE.PlaneGeometry(680, 680, 128, 128);
  oceanGeo.rotateX(-Math.PI / 2);
  oceanGeo.translate(45, WATER_LEVEL, 0);

  const oceanMaterial = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.7, 0.25, -0.3).normalize() },
      uDeepColor: { value: new THREE.Color('#0d3145') },
      uShallowColor: { value: new THREE.Color('#216e78') },
      uGlintColor: { value: new THREE.Color('#ffcb82') },
      uSkyHorizon: { value: new THREE.Color('#d99562') },
      uFogColor: { value: new THREE.Color('#be8e68') },
      uFogDensity: { value: 0.0029 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vNormalDir;
      varying float vWave;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float w1 = sin(worldPos.x * 0.09 + uTime * 1.15) * 0.11;
        float w2 = cos(worldPos.z * 0.11 - uTime * 0.92) * 0.09;
        float w3 = sin((worldPos.x * 0.07 + worldPos.z * 0.13) + uTime * 1.45) * 0.06;
        float wave = w1 + w2 + w3;
        worldPos.y += wave;

        float dx = cos(worldPos.x * 0.09 + uTime * 1.15) * 0.09 * 0.11
                 + cos((worldPos.x * 0.07 + worldPos.z * 0.13) + uTime * 1.45) * 0.07 * 0.06;
        float dz = -sin(worldPos.z * 0.11 - uTime * 0.92) * 0.11 * 0.09
                 + cos((worldPos.x * 0.07 + worldPos.z * 0.13) + uTime * 1.45) * 0.13 * 0.06;

        vNormalDir = normalize(vec3(-dx * 2.2, 1.0, -dz * 2.2));
        vWorldPos = worldPos.xyz;
        vWave = wave;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uGlintColor;
      uniform vec3 uSkyHorizon;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec3 vNormalDir;
      varying float vWave;

      float waveRipple(vec2 p, float t) {
        return sin(p.x * 0.65 + t * 1.3) * cos(p.y * 0.58 - t * 1.05) * 0.5
             + sin((p.x - p.y) * 1.15 + t * 1.9) * 0.3
             + cos((p.x + p.y * 1.4) * 2.1 - t * 2.3) * 0.2;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float r1 = waveRipple(p, uTime);
        float r2 = waveRipple(p * 1.7 + vec2(12.3, 4.7), uTime * 1.12);
        vec3 N = normalize(vNormalDir + vec3((r1 + r2) * 0.07, 0.0, (r1 - r2) * 0.07));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // Approximate distance from western & eastern shores for turquoise depth & surf foam
        float westS = -9.5 + sin(p.y * 0.021) * 5.2 + cos(p.y * 0.049) * 1.9;
        float eastS = 102.0 + sin(p.y * 0.017 + 0.9) * 13.5 + cos(p.y * 0.041) * 3.8;
        float dWest = max(0.0, p.x - westS);
        float dEast = max(0.0, eastS - p.x);
        float shoreDist = min(dWest, dEast);
        float shallowMask = 1.0 - smoothstep(0.0, 26.0, shoreDist);

        // Base water color blending shallow turquoise and deep ocean teal
        vec3 waterCol = mix(uDeepColor, uShallowColor, shallowMask * 0.85);

        // Fresnel reflection of warm African golden sky
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.6);
        waterCol = mix(waterCol, uSkyHorizon * 1.08, fresnel * 0.68);

        // Broad golden solar reflection path + sparkling wave glints
        vec3 H = normalize(L + V);
        float specBroad = pow(max(0.0, dot(N, H)), 24.0);
        float specSharp = pow(max(0.0, dot(N, H)), 220.0);
        waterCol += uGlintColor * (specBroad * 0.42 + specSharp * 1.95);

        // Animated shoreline breaking foam ribbons
        float foamBand = sin(shoreDist * 1.65 - uTime * 2.1 + r1 * 1.4) * 0.5 + 0.5;
        float nearFoam = (1.0 - smoothstep(0.0, 3.8, shoreDist)) * 0.72;
        float surfLine = (1.0 - smoothstep(0.0, 8.5, shoreDist)) * smoothstep(0.72, 0.96, foamBand) * 0.42;
        waterCol = mix(waterCol, vec3(0.95, 0.92, 0.86), clamp(nearFoam + surfLine, 0.0, 0.78));

        // Exponential fog matching horizon seamlessly
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
        waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 1.0));

        float alpha = mix(0.84, 0.97, clamp(shoreDist / 12.0, 0.0, 1.0));
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });

  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMaterial);
  oceanMesh.position.y = WATER_LEVEL;
  oceanMesh.name = 'InhambaneBayWater';

  // 3. Atmospheric golden-hour sky dome with soft drifting procedural clouds
  const skyGeo = new THREE.SphereGeometry(520, 48, 32);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.7, 0.25, -0.3).normalize() },
      uTopColor: { value: new THREE.Color('#213154') },
      uHorizonColor: { value: new THREE.Color('#df8c5c') },
      uGlowColor: { value: new THREE.Color('#ffd085') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGlowColor;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float elev = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(elev, 0.55));

        // Mie solar halo scatter
        float sunAmt = max(0.0, dot(d, normalize(uSunDir)));
        col += uGlowColor * pow(sunAmt, 5.0) * 0.45;
        col += uGlowColor * pow(sunAmt, 64.0) * 0.85;

        // Soft drifting coastal clouds above horizon
        if (d.y > 0.025) {
          vec2 cloudUv = d.xz / (d.y + 0.14) * 1.45 + vec2(uTime * 0.008, uTime * 0.004);
          float c = fbm(cloudUv);
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(0.025, 0.18, d.y) * (1.0 - smoothstep(0.58, 0.96, d.y));
          vec3 cloudCol = mix(uHorizonColor * 1.06, uGlowColor * 1.12, pow(sunAmt, 2.0));
          col = mix(col, cloudCol, cloudMask * 0.52);
        }

        // Below horizon blends softly to horizon fog
        col = mix(uHorizonColor * 0.85, col, smoothstep(-0.08, 0.02, d.y));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMaterial);
  skyMesh.name = 'GoldenHourSky';

  // 4. Visible glowing sun disc positioned dynamically along uSunDir
  const sunDiscGeo = new THREE.SphereGeometry(18, 24, 18);
  const sunDiscMat = new THREE.MeshBasicMaterial({
    color: '#ffe8b5',
    fog: false,
  });
  const sunDisc = new THREE.Mesh(sunDiscGeo, sunDiscMat);

  // 5. Subtle volumetric sun god-ray shafts
  const sunRayGroup = new THREE.Group();
  const rayMat = new THREE.MeshBasicMaterial({
    color: '#ffd18a',
    transparent: true,
    opacity: 0.045,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const rayGeo = new THREE.ConeGeometry(28 + i * 9, 175, 16, 1, true);
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(-22 + i * 24, 42, -25 + i * 16);
    ray.rotation.z = 0.52;
    ray.rotation.x = 0.12 * (i - 1.5);
    sunRayGroup.add(ray);
  }

  const update = (elapsed: number, sunDir: THREE.Vector3) => {
    oceanMaterial.uniforms.uTime.value = elapsed;
    oceanMaterial.uniforms.uSunDir.value.copy(sunDir);
    skyMaterial.uniforms.uTime.value = elapsed;
    skyMaterial.uniforms.uSunDir.value.copy(sunDir);

    sunDisc.position.copy(sunDir).multiplyScalar(390);
    sunDisc.position.x += 25;
  };

  const dispose = () => {
    terrainGeo.dispose();
    terrainMat.dispose();
    oceanGeo.dispose();
    oceanMaterial.dispose();
    skyGeo.dispose();
    skyMaterial.dispose();
    sunDiscGeo.dispose();
    sunDiscMat.dispose();
    rayMat.dispose();
    sunRayGroup.traverse((child) => {
      if ((child as THREE.Mesh).geometry) {
        (child as THREE.Mesh).geometry.dispose();
      }
    });
  };

  return {
    terrainMesh,
    oceanMesh,
    oceanMaterial,
    skyMesh,
    skyMaterial,
    sunDisc,
    sunRayGroup,
    update,
    dispose,
  };
}
