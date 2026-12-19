import * as THREE from "three";
import gsap from "gsap";
import {
  makeGlowTexture,
  mulberry32,
} from "@/components/landing/world/textures";
import {
  cylinderBetween,
  hashString,
  makeLeafGeometry,
  mergeAndDispose,
  orientLeaf,
  paintGeometry,
} from "./utils";

export type SpecimenTone = "good" | "warn" | "bad";

export type SpecimenStudioHandle = {
  group: THREE.Group;
  setPlant: (name: string, tone: SpecimenTone) => void;
  update: (dt: number, time: number) => void;
  dispose: () => void;
};

type Palette = {
  base: string;
  tip: string;
  stem: string;
  grain: string;
  fruit: string;
  root: string;
};

const PALETTES: Record<SpecimenTone, Palette> = {
  good: {
    base: "#2d6228",
    tip: "#8ac158",
    stem: "#709b4b",
    grain: "#d8b35c",
    fruit: "#c23b28",
    root: "#d97a2e",
  },
  warn: {
    base: "#4f5324",
    tip: "#c2b452",
    stem: "#7f7c3c",
    grain: "#cfae58",
    fruit: "#c9832c",
    root: "#b98a3d",
  },
  bad: {
    base: "#4d3424",
    tip: "#a96b3d",
    stem: "#6d4c31",
    grain: "#a87b45",
    fruit: "#8c4a30",
    root: "#8a5a3a",
  },
};

const ACCENTS: Record<SpecimenTone, string> = {
  good: "#8bd267",
  warn: "#e0b15c",
  bad: "#e07a5f",
};

type PlantKind = "leafy" | "fruiting" | "cereal" | "root";

function kindFromName(name: string): PlantKind {
  const n = name.toLowerCase();
  if (/(padi|jagung|gandum|sorgum|serealia|barley|oat)/.test(n)) return "cereal";
  if (/(wortel|bit|radish|lobak|ubi|bengkuang)/.test(n)) return "root";
  if (
    /(tomat|cabai|terong|mentimun|semangka|melon|melun|pepaya|pisang|stroberi|anggur|jeruk|mangga|alpukat|kentang)/.test(
      n,
    )
  ) {
    return "fruiting";
  }
  return "leafy";
}

function fruitColorFor(name: string, tone: SpecimenTone): string {
  const palette = PALETTES[tone];
  if (tone !== "good") return palette.fruit;
  const n = name.toLowerCase();
  if (n.includes("terong")) return "#5a3b78";
  if (n.includes("jeruk")) return "#e09a30";
  if (n.includes("pisang")) return "#e2c15a";
  if (n.includes("semangka")) return "#3f7a4d";
  return palette.fruit;
}

function buildLeafy(seed: number, palette: Palette): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(seed);
  const stemColor = new THREE.Color(palette.stem);
  const baseColor = new THREE.Color(palette.base);
  const tipColor = new THREE.Color(palette.tip);
  const stems = 4;

  for (let s = 0; s < stems; s += 1) {
    const az = (s / stems) * Math.PI * 2 + rnd() * 0.7;
    const base = new THREE.Vector3(
      Math.cos(az) * 0.04,
      0,
      Math.sin(az) * 0.04,
    );
    const mid = new THREE.Vector3(
      Math.cos(az) * 0.13,
      0.28,
      Math.sin(az) * 0.13,
    );
    const tip = new THREE.Vector3(
      Math.cos(az) * 0.23,
      0.54,
      Math.sin(az) * 0.23,
    );
    parts.push(
      paintGeometry(cylinderBetween(base, mid, 0.013, 0.021, 5), stemColor),
      paintGeometry(cylinderBetween(mid, tip, 0.008, 0.013, 5), stemColor),
    );
  }

  for (let i = 0; i < 14; i += 1) {
    const azimuth = i * 2.399963 + rnd() * 0.4;
    const t = i / 13;
    const elevation = 0.34 + rnd() * 0.76;
    const attach = new THREE.Vector3(
      Math.cos(azimuth) * (0.05 + t * 0.16),
      0.12 + t * 0.44,
      Math.sin(azimuth) * (0.05 + t * 0.16),
    );
    const leaf = makeLeafGeometry({
      length: 0.33 + rnd() * 0.14,
      width: 0.09 + rnd() * 0.03,
      bend: 0.13,
      droop: 0.08 + rnd() * 0.06,
      fold: 0.34,
      baseColor,
      tipColor,
    });
    parts.push(
      orientLeaf(leaf, attach, azimuth, elevation, rnd() * 0.3 - 0.15),
    );
  }

  return mergeAndDispose(parts);
}

function buildFruiting(
  seed: number,
  palette: Palette,
  name: string,
  tone: SpecimenTone,
): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(seed);
  const stemColor = new THREE.Color(palette.stem);
  const baseColor = new THREE.Color(palette.base);
  const tipColor = new THREE.Color(palette.tip);
  const fruitColor = new THREE.Color(fruitColorFor(name, tone));
  const cone = /cabai|rawit/.test(name.toLowerCase());

  const base = new THREE.Vector3(0, 0, 0);
  const crown = new THREE.Vector3(0.015, 0.38, 0.01);
  parts.push(
    paintGeometry(cylinderBetween(base, crown, 0.018, 0.03, 6), stemColor),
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
    const reach = 0.24 + rnd() * 0.14;
    const tip = new THREE.Vector3(
      Math.cos(az) * reach,
      originY + 0.13 + rnd() * 0.13,
      Math.sin(az) * reach,
    );
    branchOrigins.push(origin);
    branchTips.push(tip);
    parts.push(
      paintGeometry(
        cylinderBetween(origin, tip, 0.006, 0.013, 5),
        stemColor,
      ),
    );

    for (let k = 0; k < 4; k += 1) {
      const t = 0.35 + k * 0.18;
      const point = origin.clone().lerp(tip, Math.min(1, t));
      const leafAz = az + (k % 2 === 0 ? 0.7 : -0.7) + (rnd() - 0.5) * 0.4;
      const leaf = makeLeafGeometry({
        length: 0.16 + rnd() * 0.05,
        width: 0.08 + rnd() * 0.02,
        bend: 0.045,
        droop: 0.02,
        fold: 0.3,
        segments: 4,
        baseColor,
        tipColor,
      });
      parts.push(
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
      length: 0.16 + rnd() * 0.04,
      width: 0.075 + rnd() * 0.015,
      bend: 0.05,
      fold: 0.3,
      segments: 4,
      baseColor,
      tipColor,
    });
    parts.push(orientLeaf(topLeaf, tip, az + rnd(), 0.55 + rnd() * 0.5));
  }

  const fruitCount = 7;
  for (let i = 0; i < fruitCount; i += 1) {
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
    parts.push(
      paintGeometry(
        cylinderBetween(point, stalkEnd, 0.004, 0.006, 4),
        new THREE.Color("#5b8a3d"),
      ),
    );

    const fruit = cone
      ? new THREE.ConeGeometry(0.042, 0.18, 8, 1)
      : new THREE.SphereGeometry(0.085, 12, 10);
    paintGeometry(fruit, fruitColor);
    if (cone) {
      fruit.rotateZ(Math.PI);
      fruit.translate(0, -0.09, 0);
    }
    const scale = cone ? 1 : 0.85 + rnd() * 0.3;
    const matrix = new THREE.Matrix4()
      .makeRotationZ((rnd() - 0.5) * 0.5)
      .multiply(new THREE.Matrix4().makeRotationY(rnd() * Math.PI));
    if (!cone) matrix.scale(new THREE.Vector3(scale, scale * 0.92, scale));
    matrix.setPosition(stalkEnd);
    fruit.applyMatrix4(matrix);
    parts.push(fruit);
  }

  return mergeAndDispose(parts);
}

function buildCereal(seed: number, palette: Palette): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(seed);
  const stemColor = new THREE.Color(palette.stem);
  const baseColor = new THREE.Color(palette.base);
  const tipColor = new THREE.Color(palette.tip);
  const grainColor = new THREE.Color(palette.grain);
  const stalks = 9;

  for (let i = 0; i < stalks; i += 1) {
    const az = (i / stalks) * Math.PI * 2 + rnd() * 0.5;
    const radius = 0.08 + rnd() * 0.24;
    const height = 0.9 + rnd() * 0.36;
    const base = new THREE.Vector3(
      Math.cos(az) * radius,
      0,
      Math.sin(az) * radius,
    );
    const lean = (rnd() - 0.5) * 0.18 + Math.cos(az) * 0.06;
    const top = new THREE.Vector3(
      base.x + lean,
      height,
      base.z + lean * 0.6,
    );
    parts.push(
      paintGeometry(cylinderBetween(base, top, 0.009, 0.017, 5), stemColor),
    );

    for (let l = 0; l < 3; l += 1) {
      const t = 0.24 + l * 0.22;
      const attach = base.clone().lerp(top, t);
      const leafAz = az + l * 2.1 + rnd() * 0.5;
      const leaf = makeLeafGeometry({
        length: 0.28 + rnd() * 0.1,
        width: 0.045 + rnd() * 0.015,
        bend: 0.1,
        droop: 0.13 + rnd() * 0.05,
        fold: 0.36,
        segments: 4,
        baseColor,
        tipColor,
      });
      parts.push(
        orientLeaf(leaf, attach, leafAz, 0.35 + rnd() * 0.5, rnd() * 0.2),
      );
    }

    const grains = 6;
    for (let g = 0; g < grains; g += 1) {
      const t = 0.74 + (g / (grains - 1)) * 0.26;
      const point = base.clone().lerp(top, Math.min(1, t));
      const side = g % 2 === 0 ? 1 : -1;
      point.x += Math.cos(az + Math.PI / 2) * 0.035 * side;
      point.z += Math.sin(az + Math.PI / 2) * 0.035 * side;
      const grain = new THREE.SphereGeometry(0.045, 6, 5);
      paintGeometry(grain, grainColor);
      grain.scale(0.72, 1.5, 0.72);
      grain.rotateZ(side * 0.35);
      grain.translate(point.x, point.y, point.z);
      parts.push(grain);
    }
  }

  return mergeAndDispose(parts);
}

function buildRoot(seed: number, palette: Palette): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(seed);
  const baseColor = new THREE.Color(palette.base);
  const tipColor = new THREE.Color(palette.tip);
  const bulb = new THREE.SphereGeometry(0.23, 16, 12);
  paintGeometry(bulb, new THREE.Color(palette.root));
  bulb.scale(1, 0.85, 1);
  bulb.translate(0, 0.15, 0);
  parts.push(bulb);

  const leaves = 11;
  for (let i = 0; i < leaves; i += 1) {
    const azimuth = (i / leaves) * Math.PI * 2 + rnd() * 0.25;
    const inner = i % 3 === 0;
    const elevation = inner ? 0.95 + rnd() * 0.22 : 0.5 + rnd() * 0.28;
    const length = inner ? 0.32 + rnd() * 0.06 : 0.36 + rnd() * 0.08;
    const width = inner ? 0.1 + rnd() * 0.02 : 0.12 + rnd() * 0.025;
    const leaf = makeLeafGeometry({
      length,
      width,
      bend: 0.11,
      droop: 0.03,
      fold: 0.28,
      segments: 5,
      baseColor,
      tipColor,
    });
    parts.push(
      orientLeaf(
        leaf,
        new THREE.Vector3(
          Math.cos(azimuth) * 0.035,
          0.22,
          Math.sin(azimuth) * 0.035,
        ),
        azimuth,
        elevation,
        rnd() * 0.2 - 0.1,
      ),
    );
  }

  return mergeAndDispose(parts);
}

function buildPlantGeometry(
  name: string,
  tone: SpecimenTone,
): { geometry: THREE.BufferGeometry | null; scale: number } {
  const palette = PALETTES[tone];
  const seed = hashString(`${name}|${tone}`);
  const kind = kindFromName(name);
  if (kind === "cereal") {
    return { geometry: buildCereal(seed, palette), scale: 2.15 };
  }
  if (kind === "root") {
    return { geometry: buildRoot(seed, palette), scale: 2.45 };
  }
  if (kind === "fruiting") {
    return { geometry: buildFruiting(seed, palette, name, tone), scale: 2.45 };
  }
  return { geometry: buildLeafy(seed, palette), scale: 2.6 };
}

export function createSpecimenStudio(options: {
  lowPower: boolean;
}): SpecimenStudioHandle {
  const { lowPower } = options;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const group = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(18, 48),
    new THREE.MeshStandardMaterial({
      color: "#0c120f",
      roughness: 0.94,
      metalness: 0.05,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = !lowPower;
  group.add(floor);

  const glowTexture = makeGlowTexture();
  const glowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color("#3f7a45"),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Sprite(glowMaterial);
  glow.scale.set(10, 6.5, 1);
  glow.position.set(0, 2.3, -3.8);
  group.add(glow);

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: "#1b241f",
    roughness: 0.42,
    metalness: 0.35,
  });
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.22, 0.34, 48),
    pedestalMat,
  );
  pedestal.position.y = 0.17;
  pedestal.castShadow = !lowPower;
  pedestal.receiveShadow = !lowPower;
  group.add(pedestal);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(2.06, 0.032, 8, 64),
    new THREE.MeshStandardMaterial({
      color: "#33423a",
      roughness: 0.32,
      metalness: 0.5,
    }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.335;
  group.add(rim);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.66, 0.12, 40),
    new THREE.MeshStandardMaterial({
      color: "#2b2118",
      roughness: 1,
      metalness: 0,
    }),
  );
  soil.position.y = 0.39;
  soil.receiveShadow = !lowPower;
  group.add(soil);

  const ringBase = new THREE.Mesh(
    new THREE.RingGeometry(2.42, 2.46, 96),
    new THREE.MeshBasicMaterial({
      color: "#dfe7e1",
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  ringBase.rotation.x = -Math.PI / 2;
  ringBase.position.y = 0.012;
  group.add(ringBase);

  const accentMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(ACCENTS.good),
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const accentDimMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(ACCENTS.good),
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const arcA = new THREE.Mesh(
    new THREE.RingGeometry(2.42, 2.48, 72, 1, Math.PI * 0.14, Math.PI * 0.46),
    accentMat,
  );
  arcA.rotation.x = -Math.PI / 2;
  arcA.position.y = 0.014;
  group.add(arcA);

  const arcB = new THREE.Mesh(
    new THREE.RingGeometry(2.42, 2.48, 72, 1, Math.PI * 0.72, Math.PI * 0.3),
    accentDimMat,
  );
  arcB.rotation.x = -Math.PI / 2;
  arcB.position.y = 0.014;
  group.add(arcB);

  const tickGeometry = new THREE.BoxGeometry(0.018, 0.006, 0.13);
  const tickMaterial = new THREE.MeshBasicMaterial({
    color: "#dbe5dc",
    transparent: true,
    opacity: 0.26,
    toneMapped: false,
  });
  const ticks = new THREE.InstancedMesh(tickGeometry, tickMaterial, 36);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i += 1) {
    const angle = (i / 36) * Math.PI * 2;
    dummy.position.set(
      Math.sin(angle) * 2.28,
      0.016,
      Math.cos(angle) * 2.28,
    );
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix();
    ticks.setMatrixAt(i, dummy.matrix);
  }
  ticks.instanceMatrix.needsUpdate = true;
  group.add(ticks);

  const markerMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(ACCENTS.good),
    toneMapped: false,
  });
  const markerA = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), markerMat);
  markerA.position.y = 0.05;
  group.add(markerA);
  const markerB = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), markerMat);
  markerB.position.y = 0.05;
  group.add(markerB);

  const hemi = new THREE.HemisphereLight("#dfe9e0", "#172019", 0.9);
  group.add(hemi);
  const key = new THREE.DirectionalLight("#fff4dd", 2.5);
  key.position.set(4.5, 7, 5.5);
  key.target.position.set(0, 1.2, 0);
  key.castShadow = !lowPower;
  if (!lowPower) {
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
  }
  group.add(key, key.target);

  const rimLight = new THREE.PointLight("#8bd267", 42, 18, 2);
  rimLight.position.set(-3.5, 3.8, -3.2);
  group.add(rimLight);

  const warmLight = new THREE.PointLight("#c9815c", 20, 16, 2);
  warmLight.position.set(-4, 2.6, 4);
  group.add(warmLight);

  const plantGroup = new THREE.Group();
  plantGroup.position.y = 0.45;
  group.add(plantGroup);

  const plantMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  let plantMesh: THREE.Mesh | null = null;
  let scaleTween: gsap.core.Tween | null = null;

  const moteCount = lowPower ? 30 : 56;
  const motePositions = new Float32Array(moteCount * 3);
  const rnd = mulberry32(921);
  for (let i = 0; i < moteCount; i += 1) {
    const radius = 1.2 + rnd() * 3.2;
    const angle = rnd() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(angle) * radius;
    motePositions[i * 3 + 1] = 0.5 + rnd() * 3.4;
    motePositions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const moteGeometry = new THREE.BufferGeometry();
  moteGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(motePositions, 3),
  );
  const moteMaterial = new THREE.PointsMaterial({
    map: glowTexture,
    color: new THREE.Color("#f0e2bc"),
    size: 0.13,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const motes = new THREE.Points(moteGeometry, moteMaterial);
  group.add(motes);

  const setPlant = (name: string, tone: SpecimenTone) => {
    if (plantMesh) {
      plantGroup.remove(plantMesh);
      plantMesh.geometry.dispose();
      plantMesh = null;
    }
    const built = buildPlantGeometry(name, tone);
    if (built.geometry) {
      plantMesh = new THREE.Mesh(built.geometry, plantMaterial);
      plantMesh.castShadow = !lowPower;
      plantMesh.receiveShadow = false;
      plantGroup.add(plantMesh);
    }
    scaleTween?.kill();
    if (reducedMotion) {
      plantGroup.scale.setScalar(built.scale);
    } else {
      plantGroup.scale.setScalar(built.scale * 0.55);
      scaleTween = gsap.to(plantGroup.scale, {
        x: built.scale,
        y: built.scale,
        z: built.scale,
        duration: 0.9,
        ease: "back.out(1.5)",
        overwrite: true,
      });
    }
    plantGroup.rotation.y = (hashString(name) % 360) * 0.01745;

    const accent = ACCENTS[tone];
    accentMat.color.set(accent);
    accentDimMat.color.set(accent);
    markerMat.color.set(accent);
    rimLight.color.set(accent);
    glowMaterial.color.set(accent);
    tickMaterial.color.set("#dbe5dc");
  };

  const update = (dt: number, time: number) => {
    void dt;
    plantGroup.rotation.z = Math.sin(time * 0.85) * 0.02;
    plantGroup.rotation.x = Math.cos(time * 0.68) * 0.012;
    const a = time * 0.3;
    markerA.position.set(Math.cos(a) * 2.45, 0.055, Math.sin(a) * 2.45);
    markerB.position.set(
      Math.cos(a + Math.PI * 0.8) * 2.45,
      0.055,
      Math.sin(a + Math.PI * 0.8) * 2.45,
    );
    motes.rotation.y = time * 0.045;
    moteMaterial.opacity = 0.4 + Math.sin(time * 0.9) * 0.12;
    glowMaterial.opacity = 0.3 + Math.sin(time * 0.7) * 0.06;
  };

  setPlant("default", "good");

  const dispose = () => {
    scaleTween?.kill();
  };

  return { group, setPlant, update, dispose };
}
