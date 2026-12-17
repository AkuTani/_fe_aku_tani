import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ClimateState } from "./chapters";
import { makeGroundTexture, mulberry32 } from "./textures";

const X_BOUNDS = [-30, -22, -14, -6, 2, 10, 18, 26];
const Z_BOUNDS = [-3.2, -11, -19, -28, -38, -48];

const PLOT_STAGES: number[][] = [
  [0.9, 0.0, 0.0, 0.45, 1.0, 0.95, 0.85],
  [1.0, 0.9, 0.0, 1.0, 0.8, 1.0, 0.0],
  [0.0, 0.85, 1.0, 0.9, 1.0, 0.0, 0.9],
  [1.0, 0.8, 0.0, 1.0, 0.9, 1.0, 0.85],
  [0.85, 1.0, 0.9, 0.0, 0.9, 0.85, 1.0],
];

export type FieldHandle = {
  group: THREE.Group;
  update: (dt: number, time: number, state: ClimateState) => void;
};

type ClumpData = {
  matrix: THREE.Matrix4;
  color: THREE.Color;
};

function buildRiceClumpGeometry(seed: number): THREE.BufferGeometry {
  const rnd = mulberry32(seed);
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const baseColor = new THREE.Color("#335f28");
  const tipColor = new THREE.Color("#9cc35a");
  const bladeCount = 8;
  const segments = 4;

  let vertexOffset = 0;
  for (let blade = 0; blade < bladeCount; blade += 1) {
    const angle = (blade / bladeCount) * Math.PI * 2 + (rnd() - 0.5) * 0.6;
    const height = 0.74 + rnd() * 0.28;
    const lean = 0.14 + rnd() * 0.24;
    const width = 0.036 + rnd() * 0.016;
    const dirX = Math.cos(angle);
    const dirZ = Math.sin(angle);
    const perpX = -dirZ;
    const perpZ = dirX;
    const color = baseColor.clone().lerp(tipColor, rnd() * 0.12);

    for (let s = 0; s <= segments; s += 1) {
      const t = s / segments;
      const y = height * t;
      const out = lean * t * t + 0.015;
      const cx = dirX * out;
      const cz = dirZ * out;
      const w = width * (1 - t * 0.92);
      const c = color.clone().lerp(tipColor, Math.pow(t, 1.4));

      positions.push(cx - perpX * w, y, cz - perpZ * w);
      colors.push(c.r, c.g, c.b);
      positions.push(cx + perpX * w, y, cz + perpZ * w);
      colors.push(c.r, c.g, c.b);

      if (s < segments) {
        const a = vertexOffset + s * 2;
        const b = a + 1;
        const c2 = a + 2;
        const d = a + 3;
        indices.push(a, b, c2, b, d, c2);
      }
    }
    vertexOffset += (segments + 1) * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeRidgeMesh(
  z: number,
  width: number,
  heightAt: (x: number) => number,
  color: string,
): THREE.Mesh {
  const shape = new THREE.Shape();
  const steps = 150;
  shape.moveTo(-width / 2, -4);
  for (let i = 0; i <= steps; i += 1) {
    const x = -width / 2 + (i / steps) * width;
    shape.lineTo(x, heightAt(x));
  }
  shape.lineTo(width / 2, -4);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape);
  const material = new THREE.MeshBasicMaterial({
    color,
    fog: false,
    depthWrite: true,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = z;
  mesh.renderOrder = -5;
  return mesh;
}

function buildWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSkyTop: { value: new THREE.Color("#6ea6cd") },
      uSkyHorizon: { value: new THREE.Color("#e9f2e4") },
      uSunColor: { value: new THREE.Color("#fff4d6") },
      uSunDir: { value: new THREE.Vector3(0.34, 0.55, -0.76).normalize() },
      uWaterDeep: { value: new THREE.Color("#2f4b3a") },
      uFogColor: { value: new THREE.Color("#e4ede1") },
      uFogDensity: { value: 0.0072 },
      uRain: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform vec3 uWaterDeep;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uRain;
      varying vec3 vWorldPos;

      void main() {
        vec3 viewVec = cameraPosition - vWorldPos;
        float dist = length(viewVec);
        vec3 viewDir = normalize(viewVec);

        vec2 p = vWorldPos.xz;
        float t = uTime;

        float w1 = sin(p.x * 1.1 + t * 0.9 + sin(p.y * 0.6 + t * 0.5) * 1.2);
        float w2 = sin(p.y * 1.4 - t * 0.8 + p.x * 0.35);
        float w3 = sin((p.x + p.y) * 2.3 + t * 1.6);
        vec2 slope = vec2(w1 * 0.55 + w3 * 0.2, w2 * 0.45 + w3 * 0.15);
        vec3 n = normalize(vec3(slope.x * 0.11, 1.0, slope.y * 0.11));

        vec3 reflDir = reflect(-viewDir, n);
        float up = clamp(reflDir.y, 0.0, 1.0);
        vec3 skyRefl = mix(uSkyHorizon, uSkyTop, pow(up, 0.55));
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);

        vec3 base = mix(uWaterDeep, uSkyHorizon * 0.55 + uWaterDeep * 0.55, 0.25);
        vec3 col = mix(base, skyRefl, 0.3 + fresnel * 0.55);
        col = mix(col, uWaterDeep, 0.1);

        vec3 h = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(n, h), 0.0), 160.0);
        col += uSunColor * spec * 0.85;

        if (uRain > 0.01) {
          vec2 gp = p * 1.5;
          vec2 cell = floor(gp);
          vec2 f = fract(gp) - 0.5;
          float seed = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
          float phase = fract(t * 0.85 + seed * 17.0);
          vec2 c = vec2(fract(seed * 31.7), fract(seed * 71.3)) - 0.5;
          vec2 off = f - c * 0.55;
          float d = length(off);
          float ring = smoothstep(0.028, 0.0, abs(d - phase * 0.42)) * (1.0 - phase);
          ring *= step(0.25, seed) * uRain;
          col = mix(col, vec3(0.86, 0.91, 0.92), ring * 0.55);
        }

        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createField(options: { lowPower: boolean }): FieldHandle {
  const { lowPower } = options;
  const group = new THREE.Group();
  const rnd = mulberry32(2026);

  const groundTexture = makeGroundTexture("grass");
  groundTexture.repeat.set(26, 22);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 170),
    new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -22);
  ground.receiveShadow = true;
  group.add(ground);

  const bundGeometries: THREE.BufferGeometry[] = [];
  const zMid = (Z_BOUNDS[0] + Z_BOUNDS[Z_BOUNDS.length - 1]) / 2;
  const zLength = Z_BOUNDS[0] - Z_BOUNDS[Z_BOUNDS.length - 1];
  for (const x of X_BOUNDS) {
    const box = new THREE.BoxGeometry(0.55, 0.3, zLength);
    box.translate(x, 0.15, zMid);
    bundGeometries.push(box);
  }
  const xMid = (X_BOUNDS[0] + X_BOUNDS[X_BOUNDS.length - 1]) / 2;
  const xLength = X_BOUNDS[X_BOUNDS.length - 1] - X_BOUNDS[0];
  for (const z of Z_BOUNDS) {
    const box = new THREE.BoxGeometry(xLength, 0.3, 0.55);
    box.translate(xMid, 0.15, z);
    bundGeometries.push(box);
  }
  const mergedBunds = mergeGeometries(bundGeometries, false);
  bundGeometries.forEach((geo) => geo.dispose());
  if (mergedBunds) {
    const bundMesh = new THREE.Mesh(
      mergedBunds,
      new THREE.MeshStandardMaterial({
        color: "#655942",
        roughness: 1,
        metalness: 0,
      }),
    );
    bundMesh.receiveShadow = true;
    group.add(bundMesh);
  }

  const waterMaterial = buildWaterMaterial();
  const waterGeometries: THREE.BufferGeometry[] = [];
  const rows = PLOT_STAGES.length;
  const cols = PLOT_STAGES[0].length;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x0 = X_BOUNDS[c] + 0.3;
      const x1 = X_BOUNDS[c + 1] - 0.3;
      const zNear = Z_BOUNDS[r] - 0.3;
      const zFar = Z_BOUNDS[r + 1] + 0.3;
      const plane = new THREE.PlaneGeometry(x1 - x0, zNear - zFar);
      plane.rotateX(-Math.PI / 2);
      plane.translate((x0 + x1) / 2, 0.13, (zNear + zFar) / 2);
      waterGeometries.push(plane);
    }
  }
  const mergedWater = mergeGeometries(waterGeometries, false);
  waterGeometries.forEach((geo) => geo.dispose());
  if (mergedWater) {
    const water = new THREE.Mesh(mergedWater, waterMaterial);
    water.frustumCulled = false;
    group.add(water);
  }

  const clumps: ClumpData[] = [];
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  const pushClump = (
    x: number,
    y: number,
    z: number,
    sxz: number,
    sy: number,
    rotation: number,
    color: THREE.Color,
  ) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotation, 0);
    dummy.scale.set(sxz, sy, sxz);
    dummy.updateMatrix();
    clumps.push({ matrix: dummy.matrix.clone(), color: color.clone() });
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const stage = PLOT_STAGES[r][c] ?? 0;
      if (stage <= 0) continue;
      const x0 = X_BOUNDS[c] + 0.85;
      const x1 = X_BOUNDS[c + 1] - 0.85;
      const zNear = Z_BOUNDS[r] - 0.85;
      const zFar = Z_BOUNDS[r + 1] + 0.85;
      const spacing =
        (lowPower ? 1.1 : 0.84) * (stage < 0.7 ? 1.12 : 1);
      const colsX = Math.max(1, Math.floor((x1 - x0) / spacing));
      const colsZ = Math.max(1, Math.floor((zNear - zFar) / spacing));
      const stepX = (x1 - x0) / colsX;
      const stepZ = (zNear - zFar) / colsZ;

      for (let iz = 0; iz <= colsZ; iz += 1) {
        for (let ix = 0; ix <= colsX; ix += 1) {
          if (rnd() < 0.08) continue;
          const x = x0 + ix * stepX + (rnd() - 0.5) * stepX * 0.45;
          const z = zFar + iz * stepZ + (rnd() - 0.5) * stepZ * 0.45;
          const young = stage < 0.7;
          const sy = young ? 0.42 + stage * 0.35 : 0.88 + stage * 0.24;
          const sxz = (young ? 0.78 : 0.92) + rnd() * 0.18;
          tint.setRGB(
            0.78 + rnd() * 0.2,
            0.86 + rnd() * 0.16,
            0.78 + rnd() * 0.16,
          );
          pushClump(x, 0.13, z, sxz, sy, rnd() * Math.PI * 2, tint);
        }
      }
    }
  }

  const grassCount = lowPower ? 240 : 520;
  let placed = 0;
  let guard = 0;
  while (placed < grassCount && guard < grassCount * 5) {
    guard += 1;
    const x = (rnd() - 0.5) * 52;
    const z = -2.6 + rnd() * 21;
    if (Math.hypot(x - 4.3, z - 2.4) < 3.7) continue;
    if (Math.hypot(x + 5.2, z + 2.2) < 2.9) continue;
    if (z < 1 && Math.abs(x) < 30) continue;
    if (Math.abs(x) < 1.5 && z > 6 && z < 14) continue;
    const sy = 0.34 + rnd() * 0.32;
    const sxz = 0.5 + rnd() * 0.42;
    tint.setRGB(
      0.86 + rnd() * 0.16,
      0.86 + rnd() * 0.14,
      0.66 + rnd() * 0.18,
    );
    pushClump(x, 0.015, z, sxz, sy, rnd() * Math.PI * 2, tint);
    placed += 1;
  }

  const bundGrass = lowPower ? 130 : 280;
  for (let i = 0; i < bundGrass; i += 1) {
    const useX = rnd() > 0.5;
    if (useX) {
      const bx = X_BOUNDS[Math.floor(rnd() * X_BOUNDS.length)];
      const z = Z_BOUNDS[0] - rnd() * zLength;
      const x = bx + (rnd() - 0.5) * 0.42;
      const sxz = 0.4 + rnd() * 0.35;
      const sy = 0.3 + rnd() * 0.25;
      tint.setRGB(0.82 + rnd() * 0.16, 0.88 + rnd() * 0.12, 0.62 + rnd() * 0.16);
      pushClump(x, 0.3, z, sxz, sy, rnd() * Math.PI * 2, tint);
    } else {
      const bz = Z_BOUNDS[Math.floor(rnd() * Z_BOUNDS.length)];
      const x = X_BOUNDS[0] + rnd() * xLength;
      const z = bz + (rnd() - 0.5) * 0.42;
      const sxz = 0.4 + rnd() * 0.35;
      const sy = 0.3 + rnd() * 0.25;
      tint.setRGB(0.82 + rnd() * 0.16, 0.88 + rnd() * 0.12, 0.62 + rnd() * 0.16);
      pushClump(x, 0.3, z, sxz, sy, rnd() * Math.PI * 2, tint);
    }
  }

  const clumpGeometry = buildRiceClumpGeometry(77);
  const swayUniforms = {
    uTime: { value: 0 },
    uWind: { value: 0.2 },
  };
  const clumpMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  clumpMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = swayUniforms.uTime;
    shader.uniforms.uWind = swayUniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform float uWind;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 clumpOrigin = instanceMatrix[3].xyz;
        #else
          vec3 clumpOrigin = vec3(0.0);
        #endif
        float swayH = max(position.y, 0.0);
        float swayPhase = clumpOrigin.x * 0.55 + clumpOrigin.z * 0.35;
        float swayAmt = (0.035 + uWind * 0.17) * sin(uTime * (1.25 + uWind * 2.4) + swayPhase)
          + 0.022 * sin(uTime * 0.7 + swayPhase * 0.5);
        transformed.x += swayAmt * swayH * swayH;
        transformed.z += swayAmt * 0.42 * swayH * swayH;`,
      );
    clumpMaterial.userData.shader = shader;
  };
  clumpMaterial.customProgramCacheKey = () => "akutani-rice-sway-v1";

  const clumpMesh = new THREE.InstancedMesh(
    clumpGeometry,
    clumpMaterial,
    clumps.length,
  );
  for (let i = 0; i < clumps.length; i += 1) {
    clumpMesh.setMatrixAt(i, clumps[i].matrix);
    clumpMesh.setColorAt(i, clumps[i].color);
  }
  clumpMesh.instanceMatrix.needsUpdate = true;
  if (clumpMesh.instanceColor) clumpMesh.instanceColor.needsUpdate = true;
  clumpMesh.frustumCulled = false;
  group.add(clumpMesh);

  const hillLayers = [
    {
      mesh: makeRidgeMesh(
        -130,
        360,
        (x) =>
          6 +
          4 * Math.sin(x * 0.028 + 0.8) +
          2.4 * Math.sin(x * 0.075 + 2.1) +
          27 * Math.exp(-Math.pow((x - 32) / 15, 2)) +
          11 * Math.exp(-Math.pow((x + 74) / 24, 2)),
        "#3b5f70",
      ),
      base: new THREE.Color("#35586b"),
      distance: 148,
    },
    {
      mesh: makeRidgeMesh(
        -94,
        310,
        (x) =>
          4 +
          3.4 * Math.sin(x * 0.04 + 2.4) +
          1.9 * Math.sin(x * 0.11 + 0.5) +
          7.5 * Math.exp(-Math.pow((x + 12) / 32, 2)),
        "#2c5241",
      ),
      base: new THREE.Color("#2a4f3e"),
      distance: 112,
    },
    {
      mesh: makeRidgeMesh(
        -64,
        250,
        (x) =>
          3.1 +
          2 * Math.sin(x * 0.06 + 1.1) +
          1.25 * Math.abs(Math.sin(x * 0.27)) +
          1.2 * Math.sin(x * 0.17 + 0.4),
        "#244832",
      ),
      base: new THREE.Color("#22452f"),
      distance: 82,
    },
  ];
  hillLayers.forEach((layer) => group.add(layer.mesh));

  const treeGroup = new THREE.Group();
  const treePositions: Array<[number, number, number]> = [
    [-25.5, 0, -24],
    [-21, 0, -29],
    [23, 0, -22],
    [25.5, 0, -32],
    [-26.5, 0, -8],
    [24, 0, -6],
    [-18, 0, -42],
    [16, 0, -43],
  ];
  const trunkMat = new THREE.MeshStandardMaterial({
    color: "#4a3a2c",
    roughness: 1,
  });
  for (const [tx, , tz] of treePositions) {
    const tree = new THREE.Group();
    const scale = 0.85 + rnd() * 0.45;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.18, 1.9, 6),
      trunkMat,
    );
    trunk.position.y = 0.95;
    tree.add(trunk);
    const leafColor = new THREE.Color().setHSL(
      0.29 + rnd() * 0.04,
      0.32,
      0.23 + rnd() * 0.05,
    );
    const leafMat = new THREE.MeshStandardMaterial({
      color: leafColor,
      roughness: 1,
      flatShading: true,
    });
    const blobs: Array<[number, number, number, number]> = [
      [0, 2.5, 0, 1.25],
      [0.7, 2.1, 0.2, 0.9],
      [-0.65, 2.2, -0.15, 0.85],
      [0.1, 3.2, -0.1, 0.8],
    ];
    for (const [bx, by, bz, r] of blobs) {
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leafMat);
      blob.position.set(bx, by, bz);
      blob.scale.y = 0.85;
      tree.add(blob);
    }
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);
    treeGroup.add(tree);
  }
  group.add(treeGroup);

  const waterUniforms = waterMaterial.uniforms;
  const tempColor = new THREE.Color();

  const update = (dt: number, time: number, state: ClimateState) => {
    waterUniforms.uTime.value = time;
    waterUniforms.uSkyTop.value.copy(state.skyTop);
    waterUniforms.uSkyHorizon.value.copy(state.skyHorizon);
    waterUniforms.uSunColor.value.copy(state.sunColor);
    waterUniforms.uSunDir.value.copy(state.sunDir);
    waterUniforms.uWaterDeep.value.copy(state.waterDeep);
    waterUniforms.uFogColor.value.copy(state.fogColor);
    waterUniforms.uFogDensity.value = state.fogDensity;
    waterUniforms.uRain.value = state.rain;

    swayUniforms.uTime.value = time;
    swayUniforms.uWind.value = state.wind;

    for (const layer of hillLayers) {
      const visibility = THREE.MathUtils.clamp(
        Math.exp(-state.fogDensity * layer.distance * 0.45),
        0.24,
        0.95,
      );
      tempColor.copy(state.fogColor).lerp(layer.base, visibility);
      const material = layer.mesh.material as THREE.MeshBasicMaterial;
      material.color.copy(tempColor);
    }
  };

  return { group, update };
}
