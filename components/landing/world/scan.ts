import * as THREE from "three";
import type { ClimateState } from "./chapters";
import {
  makeDetectionLabelTexture,
  makeGlowTexture,
  makeGroundTexture,
  makeScanBoardTexture,
} from "./textures";

export type ScanStationHandle = {
  group: THREE.Group;
  update: (dt: number, time: number, state: ClimateState) => void;
};

function buildLeafGeometry(): THREE.BufferGeometry {
  const rows = 28;
  const cols = 5;
  const halfWidth = 0.86;
  const halfHeight = 1.0;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const edgeColor = new THREE.Color("#23542d");
  const midColor = new THREE.Color("#4f8d42");
  const centerColor = new THREE.Color("#82b65a");
  const color = new THREE.Color();

  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    const widthProfile = Math.pow(
      Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.78))),
      0.82,
    );
    const y = -halfHeight + t * 2 * halfHeight;
    for (let col = 0; col < cols; col += 1) {
      const u = (col / (cols - 1)) * 2 - 1;
      const x = u * halfWidth * widthProfile;
      const z =
        0.055 * Math.sin(Math.PI * t) * (1 - Math.abs(u) * 0.45) +
        0.018 * (1 - u * u);
      positions.push(x, y, z);
      const centerMix = 1 - Math.abs(u);
      color
        .copy(edgeColor)
        .lerp(midColor, 0.35 + centerMix * 0.4)
        .lerp(centerColor, Math.max(0, centerMix - 0.45) * 1.4);
      colors.push(color.r, color.g, color.b);
      if (row < rows && col < cols - 1) {
        const a = row * cols + col;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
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

function buildVeins(): THREE.Group {
  const group = new THREE.Group();
  const ribMat = new THREE.MeshStandardMaterial({
    color: "#b9d98e",
    roughness: 0.7,
  });
  const veinMat = new THREE.MeshStandardMaterial({
    color: "#86b766",
    roughness: 0.75,
  });

  for (let i = 0; i < 8; i += 1) {
    const y = -0.82 + i * 0.23;
    const t = (y + 1) / 2;
    const z = 0.06 * Math.sin(Math.PI * t) + 0.022;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.24, 0.012),
      ribMat,
    );
    rib.position.set(0, y, z);
    group.add(rib);
  }

  for (let i = 0; i < 8; i += 1) {
    const y = -0.72 + i * 0.2;
    const t = (y + 1) / 2;
    const profile = Math.pow(
      Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.78))),
      0.82,
    );
    const length = Math.max(0.12, 0.62 * profile);
    for (const side of [-1, 1]) {
      const vein = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, length, 0.01),
        veinMat,
      );
      vein.position.set(
        side * length * 0.34,
        y + length * 0.16,
        0.05 * Math.sin(Math.PI * t) + 0.02,
      );
      vein.rotation.z = side * -0.92;
      group.add(vein);
    }
  }

  return group;
}

function buildCaterpillar(): THREE.Group {
  const group = new THREE.Group();
  const greenA = new THREE.MeshStandardMaterial({
    color: "#72ae4d",
    roughness: 0.55,
  });
  const greenB = new THREE.MeshStandardMaterial({
    color: "#4d8b3a",
    roughness: 0.6,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: "#1b1b1b",
    roughness: 0.5,
  });

  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    const radius = 0.05 + Math.sin(t * Math.PI) * 0.028;
    const segment = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 10),
      i % 2 === 0 ? greenA : greenB,
    );
    segment.scale.set(radius * 1.1, radius * 0.88, radius * 0.76);
    segment.position.set(
      -0.18 + t * 0.36,
      Math.sin(t * Math.PI) * 0.045,
      0,
    );
    group.add(segment);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), greenA);
  head.scale.set(1, 0.92, 0.82);
  head.position.set(0.22, 0.015, 0);
  group.add(head);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), dark);
    eye.position.set(0.265, 0.035, side * 0.048);
    group.add(eye);
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6),
      dark,
    );
    antenna.position.set(0.28, 0.1, side * 0.02);
    antenna.rotation.z = -0.5;
    group.add(antenna);
  }

  for (let i = 0; i < 4; i += 1) {
    for (const side of [-1, 1]) {
      const t = (i + 1) / 5;
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.006, 0.07, 5),
        dark,
      );
      leg.position.set(-0.14 + t * 0.28, -0.075, side * 0.035);
      leg.rotation.x = side * 0.5;
      group.add(leg);
    }
  }

  return group;
}

function buildWeevil(): THREE.Group {
  const group = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({
    color: "#3b2f22",
    roughness: 0.42,
    metalness: 0.08,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: "#1e1a15",
    roughness: 0.55,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), shell);
  body.scale.set(0.115, 0.145, 0.08);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), dark);
  head.scale.set(1, 0.9, 0.85);
  head.position.set(0, 0.135, 0.015);
  group.add(head);

  const snout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.026, 0.16, 8),
    dark,
  );
  snout.position.set(0, 0.235, 0.035);
  snout.rotation.x = 0.35;
  group.add(snout);

  for (let i = 0; i < 3; i += 1) {
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.007, 0.13, 6),
        dark,
      );
      leg.position.set(
        side * (0.09 + i * 0.015),
        -0.02 + (i - 1) * 0.06,
        0.03,
      );
      leg.rotation.z = side * (0.8 + i * 0.15);
      group.add(leg);
    }
  }

  for (const side of [-1, 1]) {
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.004, 0.09, 5),
      dark,
    );
    antenna.position.set(side * 0.05, 0.24, 0.03);
    antenna.rotation.z = side * 0.6;
    group.add(antenna);
  }

  return group;
}

function buildBee(): THREE.Group {
  const group = new THREE.Group();
  const yellow = new THREE.MeshStandardMaterial({
    color: "#e0b13c",
    roughness: 0.5,
  });
  const stripe = new THREE.MeshStandardMaterial({
    color: "#1c1c1c",
    roughness: 0.5,
  });
  const wing = new THREE.MeshBasicMaterial({
    color: "#f4f8f2",
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), yellow);
  body.scale.set(0.088, 0.13, 0.072);
  group.add(body);

  for (const offset of [-0.045, 0.025]) {
    const band = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), stripe);
    band.scale.set(0.091, 0.026, 0.075);
    band.position.y = offset;
    group.add(band);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), stripe);
  head.scale.set(1, 0.9, 0.85);
  head.position.set(0, 0.145, 0.01);
  group.add(head);

  for (const side of [-1, 1]) {
    const wingMesh = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), wing);
    wingMesh.scale.set(0.72, 1.25, 1);
    wingMesh.position.set(side * 0.085, 0.085, 0.055);
    wingMesh.rotation.z = side * 0.65;
    wingMesh.rotation.y = side * 0.25;
    group.add(wingMesh);

    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.004, 0.07, 5),
      stripe,
    );
    antenna.position.set(side * 0.03, 0.22, 0.02);
    antenna.rotation.z = side * 0.45;
    group.add(antenna);
  }

  return group;
}

function buildDetectionBox(
  width: number,
  height: number,
  color: string,
  z: number,
): {
  group: THREE.Group;
  frames: THREE.MeshBasicMaterial[];
  fill: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({
    color,
    toneMapped: false,
    transparent: true,
    opacity: 0.95,
  });
  const frames: THREE.MeshBasicMaterial[] = [material];
  const thickness = 0.022;
  const depth = 0.018;

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(width + thickness, thickness, depth),
    material,
  );
  top.position.set(0, height / 2, 0);
  const bottom = new THREE.Mesh(
    new THREE.BoxGeometry(width + thickness, thickness, depth),
    material,
  );
  bottom.position.set(0, -height / 2, 0);
  const left = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, height + thickness, depth),
    material,
  );
  left.position.set(-width / 2, 0, 0);
  const right = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, height + thickness, depth),
    material,
  );
  right.position.set(width / 2, 0, 0);
  group.add(top, bottom, left, right);

  const fillMaterial = new THREE.MeshBasicMaterial({
    color,
    toneMapped: false,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    fillMaterial,
  );
  fill.position.z = -0.04;
  group.add(fill);
  group.position.z = z;
  return { group, frames, fill: fillMaterial };
}

export function createScanStation(options: {
  shadows: boolean;
}): ScanStationHandle {
  const { shadows } = options;
  const root = new THREE.Group();
  const glowTexture = makeGlowTexture();

  const padTexture = makeGroundTexture("grass");
  padTexture.repeat.set(2, 2);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 3.1, 0.3, 36),
    new THREE.MeshStandardMaterial({
      map: padTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  pad.position.set(-10.2, 0.15, 3.4);
  pad.receiveShadow = shadows;
  root.add(pad);

  const station = new THREE.Group();
  station.position.set(-10.2, 0.3, 3.4);
  station.rotation.y = 0.62;
  root.add(station);

  const inkMat = new THREE.MeshStandardMaterial({
    color: "#1a1a1a",
    roughness: 0.45,
    metalness: 0.3,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#0f1713",
    roughness: 0.58,
    metalness: 0.12,
  });
  const cast = (mesh: THREE.Mesh) => {
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  };

  for (const x of [-1.32, 1.32]) {
    const post = cast(
      new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.12), inkMat),
    );
    post.position.set(x, 1.45, -0.18);
    station.add(post);
    const foot = cast(
      new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 1.05), inkMat),
    );
    foot.position.set(x, 0.06, -0.15);
    station.add(foot);
  }
  const crossbar = cast(
    new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.08, 0.08), inkMat),
  );
  crossbar.position.set(0, 1.0, -0.2);
  station.add(crossbar);

  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 1.62, 0.18);
  boardGroup.rotation.x = -0.15;
  station.add(boardGroup);

  const frame = cast(
    new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.42, 0.12), inkMat),
  );
  frame.position.z = -0.02;
  boardGroup.add(frame);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(3.06, 2.18, 0.04),
    darkMat,
  );
  screen.position.z = 0.055;
  boardGroup.add(screen);

  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.06, 2.18),
    new THREE.MeshBasicMaterial({
      map: makeScanBoardTexture(),
      toneMapped: false,
    }),
  );
  boardFace.position.z = 0.079;
  boardGroup.add(boardFace);

  const leafGroup = new THREE.Group();
  leafGroup.position.set(-0.5, -0.02, 0.105);
  boardGroup.add(leafGroup);

  const leafMesh = new THREE.Mesh(
    buildLeafGeometry(),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
  );
  leafGroup.add(leafMesh);

  const veins = buildVeins();
  veins.position.z = 0.012;
  leafGroup.add(veins);

  const spots: Array<[number, number, number]> = [
    [-0.32, 0.58, 0.06],
    [0.24, -0.18, 0.045],
    [-0.18, -0.68, 0.04],
  ];
  const spotMat = new THREE.MeshBasicMaterial({
    color: "#7f6a3d",
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide,
  });
  for (const [sx, sy, sr] of spots) {
    const spot = new THREE.Mesh(new THREE.CircleGeometry(sr, 10), spotMat);
    spot.position.set(sx, sy, 0.118);
    leafGroup.add(spot);
  }

  const scanLineMaterial = new THREE.MeshBasicMaterial({
    color: "#8bd267",
    toneMapped: false,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const scanLine = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.03),
    scanLineMaterial,
  );
  scanLine.position.set(-0.5, 0, 0.265);
  boardGroup.add(scanLine);

  const scanGlowMaterial = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: new THREE.Color("#8bd267"),
    toneMapped: false,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scanGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.3),
    scanGlowMaterial,
  );
  scanGlow.position.set(-0.5, 0, 0.255);
  boardGroup.add(scanGlow);

  const boxSpecs = [
    {
      center: [-0.15, 0.34] as [number, number],
      size: [0.66, 0.36] as [number, number],
      color: "#e8b15c",
      name: "Ulat",
      meta: "78%",
      labelY: 0.34,
    },
    {
      center: [-0.92, -0.22] as [number, number],
      size: [0.52, 0.58] as [number, number],
      color: "#8bd267",
      name: "Kumbang moncong",
      meta: "91%",
      labelY: -0.24,
    },
    {
      center: [-0.42, -0.52] as [number, number],
      size: [0.5, 0.42] as [number, number],
      color: "#b9c4ba",
      name: "Lebah",
      meta: "88% · bukan hama",
      labelY: -0.58,
    },
  ];

  const boxMaterials: THREE.MeshBasicMaterial[] = [];
  const fillMaterials: THREE.MeshBasicMaterial[] = [];
  const labelMeshes: THREE.Mesh[] = [];

  for (const spec of boxSpecs) {
    const box = buildDetectionBox(
      spec.size[0],
      spec.size[1],
      spec.color,
      0.225,
    );
    box.group.position.set(spec.center[0], spec.center[1], 0.225);
    boardGroup.add(box.group);
    boxMaterials.push(...box.frames);
    fillMaterials.push(box.fill);

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.235),
      new THREE.MeshBasicMaterial({
        map: makeDetectionLabelTexture(spec.name, spec.meta, spec.color),
        toneMapped: false,
        transparent: true,
        depthWrite: false,
      }),
    );
    label.position.set(0.92, spec.labelY, 0.24);
    boardGroup.add(label);
    labelMeshes.push(label);
  }

  const caterpillar = buildCaterpillar();
  caterpillar.position.set(-0.15, 0.34, 0.205);
  boardGroup.add(caterpillar);

  const weevil = buildWeevil();
  weevil.position.set(-0.92, -0.22, 0.205);
  boardGroup.add(weevil);

  const bee = buildBee();
  bee.position.set(-0.42, -0.52, 0.205);
  boardGroup.add(bee);

  const ledMaterial = new THREE.MeshBasicMaterial({
    color: "#8bd267",
    toneMapped: false,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), ledMaterial);
  led.position.set(1.42, 1.06, 0.1);
  boardGroup.add(led);
  const ledGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color("#8bd267"),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const ledGlow = new THREE.Sprite(ledGlowMaterial);
  ledGlow.position.copy(led.position);
  ledGlow.scale.setScalar(0.32);
  boardGroup.add(ledGlow);

  const update = (dt: number, time: number, state: ClimateState) => {
    const cycle = (time * 0.34) % 1;
    const y = -0.84 + cycle * 1.68;
    scanLine.position.y = y;
    scanGlow.position.y = y;
    const pulse = 0.72 + Math.sin(time * 4.2) * 0.18;
    scanLineMaterial.opacity = pulse;
    scanGlowMaterial.opacity = 0.24 + pulse * 0.16;

    const boxPulse = 0.88 + Math.sin(time * 2.4) * 0.1;
    for (const material of boxMaterials) {
      material.opacity = boxPulse;
    }
    for (const material of fillMaterials) {
      material.opacity = 0.05 + Math.sin(time * 2.4) * 0.018;
    }
    for (let i = 0; i < labelMeshes.length; i += 1) {
      labelMeshes[i].position.z = 0.24 + Math.sin(time * 1.7 + i * 1.3) * 0.004;
    }

    const ledPulse = 0.55 + 0.45 * Math.sin(time * (2.4 + state.wind));
    ledGlowMaterial.opacity = 0.24 + ledPulse * 0.4;
    ledGlow.scale.setScalar(0.28 + ledPulse * 0.12);
    ledMaterial.color.set(ledPulse > 0.5 ? "#a6e47d" : "#6d9e52");

    caterpillar.rotation.z = Math.sin(time * 1.4) * 0.025;
    bee.rotation.z = Math.sin(time * 2.2 + 1) * 0.04;
    bee.position.y = -0.52 + Math.sin(time * 2.8) * 0.012;

    leafGroup.rotation.z = Math.sin(time * 0.5) * 0.003;
  };

  return { group: root, update };
}
