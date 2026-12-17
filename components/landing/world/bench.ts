import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SPECIMENS } from "../landing-content";
import {
  DIAL_START_DEG,
  DIAL_SWEEP_DEG,
  humFraction,
  tempFraction,
  type ClimateState,
} from "./chapters";
import {
  makeBackdropTexture,
  makeDialTexture,
  makeGroundTexture,
  makePlaqueTexture,
  mulberry32,
} from "./textures";

export type BenchHandle = {
  group: THREE.Group;
  specimenAnchors: THREE.Vector3[];
  setSpecimen: (index: number) => void;
  update: (dt: number, time: number, state: ClimateState) => void;
};

const TABLE_TOP = 1.05;
const POT_POSITIONS: Array<[number, number]> = [
  [-1.5, 0.28],
  [-0.58, 0.28],
  [0.34, 0.28],
];
const ANCHOR_HEIGHTS = [0.34, 0.36, 0.2];

function paintGeometry(
  geometry: THREE.BufferGeometry,
  color: THREE.Color,
): THREE.BufferGeometry {
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function cylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  radial = 5,
): THREE.BufferGeometry {
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    length,
    radial,
    1,
  );
  geometry.deleteAttribute("uv");
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  );
  const matrix = new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5),
    quaternion,
    new THREE.Vector3(1, 1, 1),
  );
  geometry.applyMatrix4(matrix);
  return geometry;
}

type LeafOptions = {
  length: number;
  width: number;
  bend?: number;
  droop?: number;
  fold?: number;
  segments?: number;
  baseColor: THREE.Color;
  tipColor: THREE.Color;
  profile?: (t: number) => number;
};

function makeLeafGeometry(options: LeafOptions): THREE.BufferGeometry {
  const {
    length,
    width,
    bend = 0.1,
    droop = 0,
    fold = 0.3,
    segments = 5,
    baseColor,
    tipColor,
    profile = (t: number) => Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.04)),
  } = options;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const tempColor = new THREE.Color();

  for (let s = 0; s <= segments; s += 1) {
    const t = s / segments;
    const z = length * t;
    const y =
      bend * Math.sin(t * Math.PI * 0.86) - droop * t * t;
    const halfWidth = Math.max(0.0015, width * 0.5 * profile(t));
    tempColor.copy(baseColor).lerp(tipColor, Math.pow(t, 0.85));

    positions.push(-halfWidth, y - fold * halfWidth, z);
    colors.push(tempColor.r, tempColor.g, tempColor.b);
    positions.push(0, y, z);
    colors.push(
      Math.min(1, tempColor.r * 1.06),
      Math.min(1, tempColor.g * 1.06),
      Math.min(1, tempColor.b * 1.06),
    );
    positions.push(halfWidth, y - fold * halfWidth, z);
    colors.push(tempColor.r, tempColor.g, tempColor.b);

    if (s < segments) {
      const a = s * 3;
      const b = a + 3;
      indices.push(
        a,
        a + 1,
        b,
        a + 1,
        b + 1,
        b,
        a + 1,
        a + 2,
        b + 1,
        a + 2,
        b + 2,
        b + 1,
      );
    }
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

function orientLeaf(
  geometry: THREE.BufferGeometry,
  position: THREE.Vector3,
  azimuth: number,
  elevation: number,
  roll = 0,
): THREE.BufferGeometry {
  const matrix = new THREE.Matrix4()
    .makeRotationY(azimuth)
    .multiply(new THREE.Matrix4().makeRotationX(-elevation))
    .multiply(new THREE.Matrix4().makeRotationZ(roll));
  matrix.setPosition(position);
  geometry.applyMatrix4(matrix);
  return geometry;
}

function mergeAndDispose(
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry | null {
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  return merged;
}

function buildKangkung(): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(301);
  const stemColor = new THREE.Color("#709b4b");
  const leafBase = new THREE.Color("#2d6228");
  const leafTip = new THREE.Color("#6eb043");

  const stems = 3;
  for (let s = 0; s < stems; s += 1) {
    const az = (s / stems) * Math.PI * 2 + rnd() * 0.6;
    const out = Math.cos(s - 1) * 0.08;
    const base = new THREE.Vector3(
      Math.cos(az) * 0.04 - out * 0.2,
      0,
      Math.sin(az) * 0.04,
    );
    const mid = new THREE.Vector3(
      Math.cos(az) * 0.12,
      0.27,
      Math.sin(az) * 0.12,
    );
    const tip = new THREE.Vector3(
      Math.cos(az) * 0.22,
      0.52,
      Math.sin(az) * 0.22,
    );
    parts.push(
      paintGeometry(cylinderBetween(base, mid, 0.013, 0.02, 5), stemColor),
      paintGeometry(cylinderBetween(mid, tip, 0.008, 0.013, 5), stemColor),
    );
  }

  for (let i = 0; i < 13; i += 1) {
    const azimuth = i * 2.399963 + rnd() * 0.4;
    const t = i / 12;
    const elevation = 0.32 + rnd() * 0.72;
    const attach = new THREE.Vector3(
      Math.cos(azimuth) * (0.05 + t * 0.15),
      0.12 + t * 0.42,
      Math.sin(azimuth) * (0.05 + t * 0.15),
    );
    const leaf = makeLeafGeometry({
      length: 0.34 + rnd() * 0.14,
      width: 0.082 + rnd() * 0.022,
      bend: 0.13,
      droop: 0.07 + rnd() * 0.06,
      fold: 0.34,
      baseColor: leafBase,
      tipColor: leafTip,
    });
    parts.push(orientLeaf(leaf, attach, azimuth, elevation, rnd() * 0.3 - 0.15));
  }

  return mergeAndDispose(parts);
}

function buildCabai(): {
  foliage: THREE.BufferGeometry | null;
  fruits: THREE.BufferGeometry | null;
} {
  const foliageParts: THREE.BufferGeometry[] = [];
  const fruitParts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(409);
  const stemColor = new THREE.Color("#5b6b3c");
  const leafBase = new THREE.Color("#2c5a2c");
  const leafTip = new THREE.Color("#58983d");

  const base = new THREE.Vector3(0, 0, 0);
  const crown = new THREE.Vector3(0.015, 0.36, 0.01);
  foliageParts.push(
    paintGeometry(cylinderBetween(base, crown, 0.016, 0.027, 6), stemColor),
  );

  const branchTips: THREE.Vector3[] = [];
  const branchOrigins: THREE.Vector3[] = [];
  const branches = 8;
  for (let i = 0; i < branches; i += 1) {
    const az = (i / branches) * Math.PI * 2 + rnd() * 0.5;
    const originY = 0.14 + (i / branches) * 0.2;
    const origin = new THREE.Vector3(
      Math.cos(az) * 0.012,
      originY,
      Math.sin(az) * 0.012,
    );
    const reach = 0.22 + rnd() * 0.14;
    const tip = new THREE.Vector3(
      Math.cos(az) * reach,
      originY + 0.12 + rnd() * 0.13,
      Math.sin(az) * reach,
    );
    branchOrigins.push(origin);
    branchTips.push(tip);
    foliageParts.push(
      paintGeometry(
        cylinderBetween(origin, tip, 0.006, 0.013, 5),
        stemColor,
      ),
    );

    for (let k = 0; k < 4; k += 1) {
      const fold = 0.35 + k * 0.18;
      const point = origin.clone().lerp(tip, Math.min(1, fold));
      const leafAz = az + (k % 2 === 0 ? 0.7 : -0.7) + (rnd() - 0.5) * 0.4;
      const leaf = makeLeafGeometry({
        length: 0.15 + rnd() * 0.05,
        width: 0.075 + rnd() * 0.018,
        bend: 0.045,
        droop: 0.02,
        fold: 0.3,
        segments: 4,
        baseColor: leafBase,
        tipColor: leafTip,
      });
      foliageParts.push(
        orientLeaf(
          leaf,
          point,
          leafAz,
          0.2 + rnd() * 0.7,
          rnd() * 0.4 - 0.2,
        ),
      );
    }

    const topLeaf = makeLeafGeometry({
      length: 0.15 + rnd() * 0.04,
      width: 0.07 + rnd() * 0.015,
      bend: 0.05,
      fold: 0.3,
      segments: 4,
      baseColor: leafBase,
      tipColor: leafTip,
    });
    foliageParts.push(
      orientLeaf(topLeaf, tip, az + rnd(), 0.55 + rnd() * 0.5),
    );
  }

  const chiliCount = 7;
  for (let i = 0; i < chiliCount; i += 1) {
    const branchIndex = i % branches;
    const origin = branchOrigins[branchIndex];
    const tip = branchTips[branchIndex];
    const point = origin
      .clone()
      .lerp(tip, 0.55 + rnd() * 0.4)
      .add(new THREE.Vector3((rnd() - 0.5) * 0.04, -0.02, (rnd() - 0.5) * 0.04));

    const stalkEnd = point
      .clone()
      .add(new THREE.Vector3((rnd() - 0.5) * 0.03, -0.055, (rnd() - 0.5) * 0.03));
    foliageParts.push(
      paintGeometry(
        cylinderBetween(point, stalkEnd, 0.004, 0.006, 4),
        new THREE.Color("#5b8a3d"),
      ),
    );

    const fruit = new THREE.ConeGeometry(0.038, 0.17, 8, 1);
    fruit.rotateZ(Math.PI);
    fruit.translate(0, -0.085, 0);
    const tilt = (rnd() - 0.5) * 0.5;
    const fruitMatrix = new THREE.Matrix4()
      .makeRotationZ(tilt)
      .multiply(new THREE.Matrix4().makeRotationY(rnd() * Math.PI));
    fruitMatrix.setPosition(stalkEnd);
    fruit.applyMatrix4(fruitMatrix);
    fruitParts.push(fruit);
  }

  return {
    foliage: mergeAndDispose(foliageParts),
    fruits: mergeAndDispose(fruitParts),
  };
}

function buildPakcoy(): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(523);
  const leafBase = new THREE.Color("#d6e3b1");
  const leafMid = new THREE.Color("#6fa347");
  const leafTip = new THREE.Color("#2e642e");

  const spoonProfile = (t: number) => {
    const clamped = Math.max(0, Math.min(1, t));
    const bulge = Math.pow(Math.sin(Math.PI * Math.pow(clamped, 0.78)), 0.72);
    const base = 0.18;
    const tipTaper = clamped > 0.9 ? 1 - ((clamped - 0.9) / 0.1) * 0.45 : 1;
    return (base + (1 - base) * bulge) * tipTaper;
  };

  const leaves = 10;
  for (let i = 0; i < leaves; i += 1) {
    const azimuth = (i / leaves) * Math.PI * 2 + rnd() * 0.25;
    const inner = i % 3 === 0;
    const elevation = inner ? 0.95 + rnd() * 0.22 : 0.5 + rnd() * 0.28;
    const length = inner ? 0.3 + rnd() * 0.06 : 0.34 + rnd() * 0.08;
    const width = inner ? 0.17 + rnd() * 0.03 : 0.2 + rnd() * 0.04;
    const leaf = makeLeafGeometry({
      length,
      width,
      bend: 0.11,
      droop: 0.02,
      fold: 0.28,
      segments: 6,
      baseColor: leafBase,
      tipColor: leafMid,
      profile: spoonProfile,
    });
    const colorAttr = leaf.getAttribute("color") as THREE.BufferAttribute;
    const posAttr = leaf.getAttribute("position") as THREE.BufferAttribute;
    for (let v = 0; v < colorAttr.count; v += 1) {
      const z = posAttr.getZ(v);
      const t = Math.max(0, Math.min(1, z / length));
      const c = new THREE.Color()
        .copy(leafMid)
        .lerp(leafTip, Math.max(0, (t - 0.45) / 0.55));
      if (t < 0.2) {
        c.lerp(leafBase, 1 - t / 0.2);
      }
      colorAttr.setXYZ(v, c.r, c.g, c.b);
    }
    colorAttr.needsUpdate = true;
    parts.push(
      orientLeaf(
        leaf,
        new THREE.Vector3(
          Math.cos(azimuth) * 0.015,
          0.02,
          Math.sin(azimuth) * 0.015,
        ),
        azimuth,
        elevation,
        rnd() * 0.2 - 0.1,
      ),
    );
  }

  return mergeAndDispose(parts);
}

function dialArcGeometry(fmin: number, fmax: number): THREE.RingGeometry {
  const from = DIAL_START_DEG + fmin * DIAL_SWEEP_DEG;
  const to = DIAL_START_DEG + fmax * DIAL_SWEEP_DEG;
  const startAngle = THREE.MathUtils.degToRad(-to);
  const length = THREE.MathUtils.degToRad(to - from);
  return new THREE.RingGeometry(0.172, 0.208, 40, 1, startAngle, length);
}

function needleAngleFor(fraction: number): number {
  return THREE.MathUtils.degToRad(120 - 240 * fraction);
}

export function createBench(options: {
  shadows: boolean;
  lowPower: boolean;
}): BenchHandle {
  const { shadows } = options;
  const root = new THREE.Group();

  const padTexture = makeGroundTexture("grass");
  padTexture.repeat.set(2.4, 2.4);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.6, 0.3, 44),
    new THREE.MeshStandardMaterial({
      map: padTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  pad.position.set(4.3, 0.15, 2.4);
  pad.receiveShadow = shadows;
  root.add(pad);

  const bench = new THREE.Group();
  bench.position.set(4.3, 0.3, 2.4);
  bench.rotation.y = -0.42;
  root.add(bench);

  const inkMat = new THREE.MeshStandardMaterial({
    color: "#1b1b1b",
    roughness: 0.48,
    metalness: 0.25,
  });
  const tableMat = new THREE.MeshStandardMaterial({
    color: "#ecebe4",
    roughness: 0.72,
    metalness: 0,
  });
  const shelfMat = new THREE.MeshStandardMaterial({
    color: "#dcdad1",
    roughness: 0.85,
    metalness: 0,
  });

  const addShadow = (mesh: THREE.Mesh) => {
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  };

  const backdrop = new THREE.Group();
  backdrop.position.set(-0.05, 1.58, -1.04);
  bench.add(backdrop);
  const backdropFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.16, 2.32, 0.12),
    inkMat,
  );
  backdropFrame.receiveShadow = shadows;
  backdrop.add(backdropFrame);
  const backdropFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 2.16),
    new THREE.MeshBasicMaterial({
      map: makeBackdropTexture(),
      toneMapped: false,
      fog: false,
    }),
  );
  backdropFace.position.z = 0.065;
  backdrop.add(backdropFace);
  for (const lx of [-1.95, 1.95]) {
    const leg = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), inkMat),
    );
    leg.position.set(lx, 0.31, -0.92);
    leg.castShadow = false;
    bench.add(leg);
  }

  const benchFill = new THREE.DirectionalLight("#fff4e2", 1.35);
  benchFill.position.set(0.4, 4.2, 5.5);
  benchFill.target.position.set(0, 1.35, 0.1);
  bench.add(benchFill);
  bench.add(benchFill.target);

  const top = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 1.6), tableMat),
  );
  top.position.y = 1.0;
  bench.add(top);

  const trim = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.035, 1.64), inkMat),
  );
  trim.position.y = 0.95;
  bench.add(trim);

  const legPositions: Array<[number, number]> = [
    [-1.9, -0.62],
    [1.9, -0.62],
    [-1.9, 0.62],
    [1.9, 0.62],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.95, 0.075), inkMat),
    );
    leg.position.set(lx, 0.475, lz);
    bench.add(leg);
  }
  for (const lz of [-0.62, 0.62]) {
    const rail = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.05), inkMat),
    );
    rail.position.set(0, 0.86, lz);
    bench.add(rail);
  }
  for (const lx of [-1.9, 1.9]) {
    const rail = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.24), inkMat),
    );
    rail.position.set(lx, 0.86, 0);
    bench.add(rail);
  }
  const shelf = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.04, 0.95), shelfMat),
  );
  shelf.position.y = 0.32;
  bench.add(shelf);

  const dialPanel = new THREE.Group();
  dialPanel.position.set(1.24, 1.63, -0.18);
  dialPanel.rotation.x = -0.2;
  dialPanel.scale.setScalar(0.88);
  bench.add(dialPanel);

  const board = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.66, 0.06), inkMat),
  );
  dialPanel.add(board);

  const dialTextures = {
    temp: makeDialTexture("temp"),
    humidity: makeDialTexture("humidity"),
  };

  type DialRuntime = {
    kind: "temp" | "humidity";
    arcMesh: THREE.Mesh;
    needle: THREE.Mesh;
    currentAngle: number;
    targetAngle: number;
  };
  const dials: DialRuntime[] = [];

  for (const [index, kind] of (["temp", "humidity"] as const).entries()) {
    const x = kind === "temp" ? -0.27 : 0.27;
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.245, 48),
      new THREE.MeshBasicMaterial({
        map: dialTextures[kind],
        toneMapped: false,
      }),
    );
    face.position.set(x, 0, 0.042);
    dialPanel.add(face);

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(0.247, 0.266, 48),
      new THREE.MeshBasicMaterial({
        color: "#4b6b00",
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    rim.position.set(x, 0, 0.043);
    dialPanel.add(rim);

    const arcMesh = new THREE.Mesh(
      dialArcGeometry(0, 1),
      new THREE.MeshBasicMaterial({
        color: index === 0 ? "#3f7d26" : "#7c9c3c",
        toneMapped: false,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      }),
    );
    arcMesh.position.set(x, 0, 0.052);
    dialPanel.add(arcMesh);

    const needleGeometry = new THREE.BoxGeometry(0.016, 0.2, 0.01);
    needleGeometry.translate(0, 0.075, 0);
    const needle = new THREE.Mesh(
      needleGeometry,
      new THREE.MeshBasicMaterial({
        color: "#0a0a0a",
        toneMapped: false,
      }),
    );
    needle.position.set(x, 0, 0.062);
    dialPanel.add(needle);

    const hub = new THREE.Mesh(
      new THREE.CircleGeometry(0.022, 20),
      new THREE.MeshBasicMaterial({
        color: "#1f2a24",
        toneMapped: false,
      }),
    );
    hub.position.set(x, 0, 0.07);
    dialPanel.add(hub);

    dials.push({
      kind,
      arcMesh,
      needle,
      currentAngle: 0,
      targetAngle: 0,
    });
  }

  const potMaterial = new THREE.MeshStandardMaterial({
    color: "#b7791f",
    roughness: 0.86,
    metalness: 0,
  });
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: "#a46516",
    roughness: 0.82,
    metalness: 0,
  });
  const soilMaterial = new THREE.MeshStandardMaterial({
    color: "#3d3024",
    roughness: 1,
    metalness: 0,
  });
  const leafMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
    side: THREE.DoubleSide,
  });

  const kangkungGeo = buildKangkung();
  const cabaiGeo = buildCabai();
  const pakcoyGeo = buildPakcoy();
  const plantGeometries = [kangkungGeo, cabaiGeo.foliage, pakcoyGeo];

  const potGroups: THREE.Group[] = [];
  const plantHolders: THREE.Group[] = [];
  const localAnchors: THREE.Vector3[] = [];

  for (let i = 0; i < SPECIMENS.length; i += 1) {
    const specimen = SPECIMENS[i];
    const [px, pz] = POT_POSITIONS[i];
    const potGroup = new THREE.Group();
    potGroup.position.set(px, TABLE_TOP, pz);
    potGroup.userData.baseX = px;
    bench.add(potGroup);

    const pot = addShadow(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.235, 0.17, 0.27, 24, 1),
        potMaterial,
      ),
    );
    pot.position.y = 0.135;
    potGroup.add(pot);

    const potRim = addShadow(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.252, 0.252, 0.045, 24, 1),
        rimMaterial,
      ),
    );
    potRim.position.y = 0.285;
    potGroup.add(potRim);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20, 1),
      soilMaterial,
    );
    soil.position.y = 0.306;
    potGroup.add(soil);

    const plantHolder = new THREE.Group();
    plantHolder.position.y = 0.31;
    potGroup.add(plantHolder);
    plantHolders.push(plantHolder);

    const geometry = plantGeometries[i];
    if (geometry) {
      const foliage = addShadow(new THREE.Mesh(geometry, leafMaterial));
      plantHolder.add(foliage);
    }
    if (i === 1 && cabaiGeo.fruits) {
      const fruits = addShadow(
        new THREE.Mesh(
          cabaiGeo.fruits,
          new THREE.MeshStandardMaterial({
            color: "#c23b28",
            roughness: 0.42,
            metalness: 0,
          }),
        ),
      );
      plantHolder.add(fruits);
    }

    const plaqueTexture = makePlaqueTexture(
      specimen.name,
      specimen.scientificName,
    );
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 0.1425),
      new THREE.MeshBasicMaterial({
        map: plaqueTexture,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    plaque.position.set(px, TABLE_TOP + 0.02, pz + 0.4);
    plaque.rotation.x = -1.04;
    bench.add(plaque);

    localAnchors.push(
      new THREE.Vector3(
        px,
        TABLE_TOP + 0.31 + ANCHOR_HEIGHTS[i],
        pz + 0.02,
      ),
    );
    potGroups.push(potGroup);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.31, 0.345, 40),
    new THREE.MeshBasicMaterial({
      color: "#7c9c3c",
      toneMapped: false,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(POT_POSITIONS[0][0], TABLE_TOP + 0.015, POT_POSITIONS[0][1]);
  bench.add(ring);

  let selectedIndex = 0;
  const targetScales = potGroups.map(() => 1);

  const applySpecimenToDials = (index: number) => {
    const specimen = SPECIMENS[index];
    const ranges: Record<"temp" | "humidity", [number, number]> = {
      temp: [tempFraction(specimen.temp[0]), tempFraction(specimen.temp[1])],
      humidity: [
        humFraction(specimen.humidity[0]),
        humFraction(specimen.humidity[1]),
      ],
    };
    for (const dial of dials) {
      const [fmin, fmax] = ranges[dial.kind];
      const nextGeometry = dialArcGeometry(fmin, fmax);
      dial.arcMesh.geometry.dispose();
      dial.arcMesh.geometry = nextGeometry;
      const sample =
        dial.kind === "temp" ? specimen.sampleTemp : specimen.sampleHum;
      const fraction =
        dial.kind === "temp" ? tempFraction(sample) : humFraction(sample);
      dial.targetAngle = needleAngleFor(fraction);
    }
  };

  const setSpecimen = (index: number) => {
    selectedIndex = Math.max(0, Math.min(SPECIMENS.length - 1, index));
    for (let i = 0; i < targetScales.length; i += 1) {
      targetScales[i] = i === selectedIndex ? 1.045 : 0.985;
    }
    applySpecimenToDials(selectedIndex);
  };

  applySpecimenToDials(0);
  for (const dial of dials) {
    dial.currentAngle = dial.targetAngle;
    dial.needle.rotation.z = dial.currentAngle;
  }
  for (let i = 0; i < targetScales.length; i += 1) {
    targetScales[i] = i === 0 ? 1.045 : 0.985;
  }

  root.updateMatrixWorld(true);
  const specimenAnchors = localAnchors.map((anchor) =>
    bench.localToWorld(anchor.clone()),
  );

  const damp = (current: number, target: number, lambda: number, dt: number) =>
    current + (target - current) * (1 - Math.exp(-lambda * dt));

  const update = (dt: number, time: number, state: ClimateState) => {
    const ringTargetX = POT_POSITIONS[selectedIndex][0];
    ring.position.x = damp(ring.position.x, ringTargetX, 9, dt);
    const ringScale = 1 + Math.sin(time * 2.4) * 0.035;
    ring.scale.setScalar(ringScale);
    (ring.material as THREE.MeshBasicMaterial).opacity =
      0.68 + Math.sin(time * 2.4) * 0.16;

    for (let i = 0; i < potGroups.length; i += 1) {
      const group = potGroups[i];
      const scale = damp(group.scale.x, targetScales[i], 8, dt);
      group.scale.setScalar(scale);
      const holder = plantHolders[i];
      const sway =
        Math.sin(time * 1.15 + i * 2.1) * (0.006 + state.wind * 0.018);
      holder.rotation.z = sway;
      holder.rotation.x = Math.cos(time * 0.9 + i * 1.4) * 0.006;
    }

    for (const dial of dials) {
      let delta = dial.targetAngle - dial.currentAngle;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      dial.currentAngle += delta * (1 - Math.exp(-9 * dt));
      dial.needle.rotation.z = dial.currentAngle;
    }
  };

  return { group: root, specimenAnchors, setSpecimen, update };
}
