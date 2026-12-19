import * as THREE from "three";
import type { ClimateState } from "@/components/landing/world/chapters";
import {
  makeGlowTexture,
  makeGroundTexture,
  mulberry32,
} from "@/components/landing/world/textures";
import {
  cylinderBetween,
  makeLeafGeometry,
  mergeAndDispose,
  orientLeaf,
} from "./utils";

export type PlotSceneHandle = {
  group: THREE.Group;
  setLines: (lines: string[]) => void;
  update: (dt: number, time: number, state: ClimateState) => void;
};

function makeRidge(
  z: number,
  width: number,
  heightAt: (x: number) => number,
  color: string,
): THREE.Mesh {
  const shape = new THREE.Shape();
  const steps = 120;
  shape.moveTo(-width / 2, -4);
  for (let i = 0; i <= steps; i += 1) {
    const x = -width / 2 + (i / steps) * width;
    shape.lineTo(x, heightAt(x));
  }
  shape.lineTo(width / 2, -4);
  shape.closePath();
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({ color, fog: true, depthWrite: true }),
  );
  mesh.position.z = z;
  mesh.renderOrder = -5;
  return mesh;
}

function buildTuft(seed: number): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const rnd = mulberry32(seed);
  const baseColor = new THREE.Color("#2f6327");
  const tipColor = new THREE.Color("#8fbe58");
  const blades = 7;
  for (let i = 0; i < blades; i += 1) {
    const azimuth = (i / blades) * Math.PI * 2 + rnd() * 0.5;
    const elevation = 0.45 + rnd() * 0.75;
    const attach = new THREE.Vector3(
      Math.cos(azimuth) * 0.05,
      0,
      Math.sin(azimuth) * 0.05,
    );
    const leaf = makeLeafGeometry({
      length: 0.52 + rnd() * 0.18,
      width: 0.11 + rnd() * 0.03,
      bend: 0.16,
      droop: 0.12 + rnd() * 0.06,
      fold: 0.32,
      segments: 4,
      baseColor,
      tipColor,
    });
    parts.push(
      orientLeaf(leaf, attach, azimuth, elevation, rnd() * 0.25 - 0.125),
    );
  }
  return mergeAndDispose(parts);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = word;
    } else {
      lines.push(word);
      current = "";
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(" ");
    if (joined.length < text.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function drawSign(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lines: string[],
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0e1511";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(139,210,103,0.08)";
  ctx.lineWidth = 1;
  for (let x = 56; x < width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
    ctx.stroke();
  }
  for (let y = 56; y < height; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8bd267";
  ctx.lineWidth = 3;
  const corner = 28;
  const margin = 18;
  const corners: Array<[number, number, number, number]> = [
    [margin, margin, 1, 1],
    [width - margin, margin, -1, 1],
    [margin, height - margin, 1, -1],
    [width - margin, height - margin, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * corner, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * corner);
    ctx.stroke();
  }

  const title = lines[0]?.trim() || "—";
  const region = lines[1]?.trim() || "";
  const code = lines[2]?.trim() || "";

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#f7f7f5";
  ctx.font = '700 46px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  const titleLines = wrapLines(ctx, title, width - 128, 2);
  let cursorY = 128;
  for (const line of titleLines) {
    ctx.fillText(line, 60, cursorY);
    cursorY += 52;
  }

  if (region) {
    ctx.fillStyle = "rgba(247,247,245,0.62)";
    ctx.font =
      '500 25px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    const regionLines = wrapLines(ctx, region, width - 128, 2);
    cursorY = Math.max(cursorY + 12, 200);
    for (const line of regionLines) {
      if (cursorY > height - 88) break;
      ctx.fillText(line, 60, cursorY);
      cursorY += 33;
    }
  }

  if (code) {
    ctx.fillStyle = "#8bd267";
    ctx.fillRect(60, height - 66, 10, 10);
    ctx.font = '700 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillText(code, 84, height - 54);
  }
}

export function createPlotScene(options: {
  lowPower: boolean;
}): PlotSceneHandle {
  const { lowPower } = options;
  const group = new THREE.Group();
  const rnd = mulberry32(7711);

  const grassTexture = makeGroundTexture("grass");
  grassTexture.repeat.set(26, 22);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 180),
    new THREE.MeshStandardMaterial({
      map: grassTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -26);
  ground.receiveShadow = true;
  group.add(ground);

  const hillLayers = [
    {
      mesh: makeRidge(
        -92,
        260,
        (x) =>
          5 +
          3.4 * Math.sin(x * 0.03 + 0.8) +
          2.2 * Math.sin(x * 0.08 + 2.1) +
          18 * Math.exp(-Math.pow((x - 30) / 16, 2)),
        "#3b5f70",
      ),
      base: new THREE.Color("#35586b"),
      distance: 118,
    },
    {
      mesh: makeRidge(
        -66,
        220,
        (x) =>
          3.2 +
          2.4 * Math.sin(x * 0.045 + 2.2) +
          1.4 * Math.sin(x * 0.12 + 0.4) +
          7 * Math.exp(-Math.pow((x + 14) / 28, 2)),
        "#2a5240",
      ),
      base: new THREE.Color("#2a4f3e"),
      distance: 84,
    },
  ];
  hillLayers.forEach((layer) => group.add(layer.mesh));

  const padTexture = makeGroundTexture("grass");
  padTexture.repeat.set(2.8, 2.8);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(8.3, 8.7, 0.26, 56),
    new THREE.MeshStandardMaterial({
      map: padTexture,
      color: "#eef0e4",
      roughness: 1,
      metalness: 0,
    }),
  );
  pad.position.y = 0.13;
  pad.receiveShadow = true;
  group.add(pad);

  const soilTexture = makeGroundTexture("soil");
  soilTexture.repeat.set(2.4, 1.6);
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.18, 4.4),
    new THREE.MeshStandardMaterial({
      map: soilTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  bed.position.y = 0.35;
  bed.receiveShadow = true;
  group.add(bed);

  const plankMat = new THREE.MeshStandardMaterial({
    color: "#4b3a29",
    roughness: 0.9,
  });
  const plankSpecs: Array<[number, number, number, number, number, number]> = [
    [7.0, 0.16, 0.18, 0, 0.3, -2.28],
    [7.0, 0.16, 0.18, 0, 0.3, 2.28],
    [0.18, 0.16, 4.74, -3.4, 0.3, 0],
    [0.18, 0.16, 4.74, 3.4, 0.3, 0],
  ];
  for (const [w, h, d, x, y, z] of plankSpecs) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plankMat);
    plank.position.set(x, y, z);
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
  }

  const tuftA = buildTuft(311);
  const tuftB = buildTuft(487);
  const tuftMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  type Tuft = {
    mesh: THREE.Mesh;
    phase: number;
    baseRotX: number;
    baseRotZ: number;
  };
  const tufts: Tuft[] = [];
  const rows = lowPower ? [-1.5, 0, 1.5] : [-1.45, -0.5, 0.5, 1.45];
  const cols = lowPower ? [-2.2, 0, 2.2] : [-2.55, -1.25, 0, 1.25, 2.55];
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < cols.length; c += 1) {
      const geometry = (r + c) % 2 === 0 ? tuftA : tuftB;
      if (!geometry) continue;
      const mesh = new THREE.Mesh(geometry, tuftMaterial);
      mesh.position.set(
        cols[c] + (rnd() - 0.5) * 0.18,
        0.44,
        rows[r] + (rnd() - 0.5) * 0.18,
      );
      const scale = 0.78 + rnd() * 0.28;
      mesh.scale.setScalar(scale);
      mesh.rotation.y = rnd() * Math.PI * 2;
      mesh.castShadow = !lowPower;
      group.add(mesh);
      tufts.push({
        mesh,
        phase: rnd() * Math.PI * 2,
        baseRotX: mesh.rotation.x,
        baseRotZ: mesh.rotation.z,
      });
    }
  }

  const woodMat = new THREE.MeshStandardMaterial({
    color: "#8a6a45",
    roughness: 0.88,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    color: "#e7e0cc",
    roughness: 0.72,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: "#d8c9a3",
    roughness: 0.9,
  });
  const stakePositions: Array<[number, number]> = [
    [-3.9, -2.7],
    [0, -2.7],
    [3.9, -2.7],
    [-3.9, 2.7],
    [0, 2.7],
    [3.9, 2.7],
  ];
  const stakePoints: THREE.Vector3[] = [];
  for (const [sx, sz] of stakePositions) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.075, 1.18, 8),
      woodMat,
    );
    post.position.set(sx, 0.24 + 0.59, sz);
    post.castShadow = true;
    group.add(post);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.1, 8),
      bandMat,
    );
    band.position.set(sx, 1.3, sz);
    group.add(band);
    stakePoints.push(new THREE.Vector3(sx, 0.98, sz));
  }
  for (let i = 0; i < stakePoints.length; i += 1) {
    const a = stakePoints[i];
    const b = stakePoints[(i + 1) % stakePoints.length];
    const rope = new THREE.Mesh(
      cylinderBetween(a, b, 0.014, 0.014, 5),
      ropeMat,
    );
    group.add(rope);
  }

  const signCanvas = document.createElement("canvas");
  signCanvas.width = 768;
  signCanvas.height = 432;
  const signCtx = signCanvas.getContext("2d");
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  signTexture.anisotropy = 8;
  if (signCtx) drawSign(signCtx, signCanvas.width, signCanvas.height, []);

  const signGroup = new THREE.Group();
  signGroup.position.set(-4.3, 2.05, 2.5);
  signGroup.rotation.y = 0.44;
  group.add(signGroup);

  const signPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.085, 1.75, 8),
    woodMat,
  );
  signPost.position.set(0, -1.3, -0.06);
  signPost.castShadow = true;
  signGroup.add(signPost);

  const signFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.12, 1.8, 0.09),
    new THREE.MeshStandardMaterial({
      color: "#141b17",
      roughness: 0.5,
      metalness: 0.25,
    }),
  );
  signFrame.castShadow = true;
  signGroup.add(signFrame);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.94, 1.65),
    new THREE.MeshBasicMaterial({
      map: signTexture,
      toneMapped: false,
    }),
  );
  signFace.position.z = 0.052;
  signGroup.add(signFace);

  const mastGroup = new THREE.Group();
  mastGroup.position.set(5.3, 0.24, -3.1);
  group.add(mastGroup);

  const steelMat = new THREE.MeshStandardMaterial({
    color: "#1d1d1d",
    roughness: 0.45,
    metalness: 0.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#2a2a2a",
    roughness: 0.5,
    metalness: 0.2,
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: "#ecebe4",
    roughness: 0.68,
    metalness: 0.05,
  });

  const mastBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.23, 0.18, 12),
    darkMat,
  );
  mastBase.position.y = 0.09;
  mastBase.castShadow = true;
  mastGroup.add(mastBase);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 3.55, 10),
    steelMat,
  );
  mast.position.y = 1.78;
  mast.castShadow = true;
  mastGroup.add(mast);

  const crossArm = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.05, 0.05),
    steelMat,
  );
  crossArm.position.y = 3.28;
  mastGroup.add(crossArm);

  const rotor = new THREE.Group();
  rotor.position.set(0.38, 3.56, 0);
  mastGroup.add(rotor);
  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8),
    steelMat,
  );
  spindle.position.y = -0.17;
  rotor.add(spindle);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.09, 10),
    new THREE.MeshStandardMaterial({
      color: "#4b6b00",
      roughness: 0.55,
      metalness: 0.1,
    }),
  );
  rotor.add(hub);
  for (let i = 0; i < 3; i += 1) {
    const armGroup = new THREE.Group();
    armGroup.rotation.y = (i / 3) * Math.PI * 2;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.02, 0.02),
      steelMat,
    );
    arm.position.x = 0.15;
    armGroup.add(arm);
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), darkMat);
    cup.position.x = 0.32;
    cup.scale.set(1, 0.78, 1);
    armGroup.add(cup);
    rotor.add(armGroup);
  }

  const vanePivot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8),
    steelMat,
  );
  vanePivot.position.set(-0.38, 3.44, 0);
  mastGroup.add(vanePivot);
  const vane = new THREE.Group();
  vane.position.set(-0.38, 3.66, 0);
  mastGroup.add(vane);
  const vaneArrow = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.022, 0.035),
    darkMat,
  );
  vaneArrow.position.x = 0.04;
  vane.add(vaneArrow);
  const vaneNose = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.14, 6),
    new THREE.MeshStandardMaterial({
      color: "#4b6b00",
      roughness: 0.55,
    }),
  );
  vaneNose.rotation.z = -Math.PI / 2;
  vaneNose.position.x = 0.34;
  vane.add(vaneNose);
  const vaneFin = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.12, 0.02),
    darkMat,
  );
  vaneFin.position.x = -0.24;
  vane.add(vaneFin);

  const sensorBox = new THREE.Group();
  sensorBox.position.set(0, 2.02, 0.08);
  mastGroup.add(sensorBox);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.16), paperMat);
  box.castShadow = true;
  sensorBox.add(box);
  const boxInset = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.07, 0.02),
    darkMat,
  );
  boxInset.position.set(0, 0.05, 0.085);
  sensorBox.add(boxInset);
  const ledMaterial = new THREE.MeshBasicMaterial({
    color: "#8bd267",
    toneMapped: false,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), ledMaterial);
  led.position.set(0.08, 0.15, 0.09);
  sensorBox.add(led);
  const glowTexture = makeGlowTexture();
  const ledGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color("#8bd267"),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ledGlow = new THREE.Sprite(ledGlowMaterial);
  ledGlow.position.set(0.08, 0.15, 0.11);
  ledGlow.scale.setScalar(0.34);
  sensorBox.add(ledGlow);

  const solarGroup = new THREE.Group();
  solarGroup.position.set(0.52, 2.64, 0.04);
  solarGroup.rotation.x = 0.42;
  mastGroup.add(solarGroup);
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.03, 0.48),
    new THREE.MeshStandardMaterial({
      color: "#1d3a38",
      roughness: 0.22,
      metalness: 0.45,
    }),
  );
  solarGroup.add(panel);
  const panelFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6),
    steelMat,
  );
  panelFrame.rotation.z = Math.PI / 2;
  panelFrame.position.set(-0.3, 0, 0);
  solarGroup.add(panelFrame);

  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(0.86, 0, 0.5);
  mastGroup.add(gaugeGroup);
  const gaugeBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.09, 0.32),
    darkMat,
  );
  gaugeBase.position.y = 0.045;
  gaugeGroup.add(gaugeBase);
  const gaugeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.7, 18),
    paperMat,
  );
  gaugeBody.position.y = 0.44;
  gaugeGroup.add(gaugeBody);
  const gaugeRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18),
    steelMat,
  );
  gaugeRim.position.y = 0.81;
  gaugeGroup.add(gaugeRim);

  const treeGroup = new THREE.Group();
  const treeSpecs: Array<[number, number, number]> = [
    [-10.6, -4.8, 1.1],
    [10.2, -6.2, 1.25],
    [-11.4, 3.4, 0.95],
    [11.2, 2.6, 0.9],
  ];
  for (const [tx, tz, treeScale] of treeSpecs) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 2.1, 6),
      new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 1 }),
    );
    trunk.position.y = 1.05;
    trunk.castShadow = true;
    tree.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(
        0.29 + rnd() * 0.04,
        0.32,
        0.23 + rnd() * 0.05,
      ),
      roughness: 1,
      flatShading: true,
    });
    const blobs: Array<[number, number, number, number]> = [
      [0, 2.75, 0, 1.35],
      [0.75, 2.3, 0.2, 0.95],
      [-0.7, 2.4, -0.15, 0.9],
      [0.1, 3.45, -0.1, 0.85],
    ];
    for (const [bx, by, bz, r] of blobs) {
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leafMat);
      blob.position.set(bx, by, bz);
      blob.scale.y = 0.85;
      blob.castShadow = true;
      tree.add(blob);
    }
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(treeScale);
    treeGroup.add(tree);
  }
  group.add(treeGroup);

  const hillColor = new THREE.Color();
  let vaneTarget = 0;

  const setLines = (lines: string[]) => {
    if (!signCtx) return;
    drawSign(signCtx, signCanvas.width, signCanvas.height, lines);
    signTexture.needsUpdate = true;
  };

  const update = (dt: number, time: number, state: ClimateState) => {
    rotor.rotation.y += dt * (1.8 + state.wind * 21);
    vaneTarget = Math.sin(time * 0.32) * 0.65 + state.wind * 0.9;
    let delta = vaneTarget - vane.rotation.y;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    vane.rotation.y += delta * (1 - Math.exp(-1.6 * dt));

    const pulse = 0.55 + 0.45 * Math.sin(time * (2.0 + state.rain * 4.5));
    ledGlowMaterial.opacity = 0.22 + pulse * 0.4;
    ledGlow.scale.setScalar(0.3 + pulse * 0.12);
    ledMaterial.color.set(pulse > 0.55 ? "#a6e47d" : "#6d9e52");

    for (const tuft of tufts) {
      const sway =
        Math.sin(time * 1.25 + tuft.phase) * (0.045 + state.wind * 0.16);
      tuft.mesh.rotation.z = tuft.baseRotZ + sway;
      tuft.mesh.rotation.x =
        tuft.baseRotX + Math.cos(time * 0.9 + tuft.phase) * 0.025;
    }

    for (const layer of hillLayers) {
      const visibility = THREE.MathUtils.clamp(
        Math.exp(-state.fogDensity * layer.distance * 0.45),
        0.24,
        0.95,
      );
      hillColor.copy(state.fogColor).lerp(layer.base, visibility);
      const material = layer.mesh.material as THREE.MeshBasicMaterial;
      material.color.copy(hillColor);
    }
  };

  return { group, setLines, update };
}
