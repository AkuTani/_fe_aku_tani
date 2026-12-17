import * as THREE from "three";
import type { ClimateState } from "./chapters";
import {
  THERMO_CANVAS_H,
  THERMO_TRACK_BOTTOM_Y,
  THERMO_TRACK_TOP_Y,
  THERMO_TRACK_UV_X,
  makeGlowTexture,
  makeGroundTexture,
  makeMarkerTexture,
  makeThermometerTexture,
} from "./textures";

export type InstrumentsHandle = {
  group: THREE.Group;
  setActiveStep: (index: number) => void;
  update: (dt: number, time: number, state: ClimateState) => void;
};

const MARKER_TITLES = [
  "TANDAI LAHAN",
  "LIHAT CUACA",
  "PILIH TANAMAN",
  "BACA KECOCOKAN",
];

export function createInstruments(options: {
  shadows: boolean;
}): InstrumentsHandle {
  const { shadows } = options;
  const root = new THREE.Group();
  const glowTexture = makeGlowTexture();

  const station = new THREE.Group();
  station.position.set(-5.2, 0.3, -2.2);
  root.add(station);

  const padTexture = makeGroundTexture("grass");
  padTexture.repeat.set(1.8, 1.8);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.6, 0.3, 36),
    new THREE.MeshStandardMaterial({
      map: padTexture,
      roughness: 1,
      metalness: 0,
    }),
  );
  pad.position.set(-5.2, 0.15, -2.2);
  pad.receiveShadow = shadows;
  root.add(pad);

  const steelMat = new THREE.MeshStandardMaterial({
    color: "#1d1d1d",
    roughness: 0.45,
    metalness: 0.35,
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: "#ecebe4",
    roughness: 0.68,
    metalness: 0.05,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#2a2a2a",
    roughness: 0.5,
    metalness: 0.2,
  });
  const oliveMat = new THREE.MeshStandardMaterial({
    color: "#4b6b00",
    roughness: 0.55,
    metalness: 0.1,
  });

  const cast = (mesh: THREE.Mesh) => {
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  };

  const mast = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 4.5, 12), steelMat),
  );
  mast.position.y = 2.25;
  station.add(mast);

  const baseFoot = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 12), darkMat),
  );
  baseFoot.position.y = 0.08;
  station.add(baseFoot);

  const crossArm = cast(
    new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.055, 0.055), steelMat),
  );
  crossArm.position.y = 4.22;
  station.add(crossArm);

  const anemometer = new THREE.Group();
  anemometer.position.set(0.44, 4.58, 0);
  station.add(anemometer);
  const spindle = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.38, 8), steelMat),
  );
  spindle.position.y = -0.19;
  anemometer.add(spindle);

  const rotor = new THREE.Group();
  anemometer.add(rotor);
  const hub = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 12), oliveMat),
  );
  rotor.add(hub);
  for (let i = 0; i < 3; i += 1) {
    const armGroup = new THREE.Group();
    armGroup.rotation.y = (i / 3) * Math.PI * 2;
    const arm = cast(
      new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 0.022), steelMat),
    );
    arm.position.x = 0.17;
    armGroup.add(arm);
    const cup = cast(
      new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), darkMat),
    );
    cup.position.x = 0.36;
    cup.scale.set(1, 0.78, 1);
    armGroup.add(cup);
    rotor.add(armGroup);
  }

  const vanePivot = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.46, 8), steelMat),
  );
  vanePivot.position.set(-0.44, 4.44, 0);
  station.add(vanePivot);
  const vane = new THREE.Group();
  vane.position.set(-0.44, 4.68, 0);
  station.add(vane);
  const vaneArrow = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.025, 0.04), darkMat),
  );
  vaneArrow.position.x = 0.05;
  vane.add(vaneArrow);
  const vaneNose = cast(
    new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), oliveMat),
  );
  vaneNose.rotation.z = -Math.PI / 2;
  vaneNose.position.x = 0.39;
  vane.add(vaneNose);
  const vaneFin = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.022), darkMat),
  );
  vaneFin.position.x = -0.27;
  vane.add(vaneFin);

  const sensorBox = new THREE.Group();
  sensorBox.position.set(0, 2.55, 0.08);
  station.add(sensorBox);
  const box = cast(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.18), paperMat));
  sensorBox.add(box);
  const boxInset = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.08, 0.02),
    darkMat,
  );
  boxInset.position.set(0, 0.06, 0.095);
  sensorBox.add(boxInset);

  const ledMaterial = new THREE.MeshBasicMaterial({
    color: "#8bd267",
    toneMapped: false,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), ledMaterial);
  led.position.set(0.09, 0.17, 0.105);
  sensorBox.add(led);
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
  ledGlow.scale.setScalar(0.42);
  ledGlow.position.copy(led.position);
  sensorBox.add(ledGlow);

  for (let i = 0; i < 5; i += 1) {
    const plate = cast(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 0.032, 16),
        paperMat,
      ),
    );
    plate.position.set(0.24, 1.82 + i * 0.06, 0);
    station.add(plate);
  }
  const shieldBracket = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), steelMat),
  );
  shieldBracket.position.set(0.14, 1.94, 0);
  station.add(shieldBracket);

  const solarArm = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 6), steelMat),
  );
  solarArm.rotation.z = Math.PI / 2 - 0.12;
  solarArm.position.set(0.34, 3.32, 0.02);
  station.add(solarArm);
  const solarPanel = new THREE.Group();
  solarPanel.position.set(0.64, 3.48, 0.04);
  solarPanel.rotation.x = 0.42;
  station.add(solarPanel);
  const panel = cast(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.035, 0.55),
      new THREE.MeshStandardMaterial({
        color: "#1d3a38",
        roughness: 0.22,
        metalness: 0.45,
      }),
    ),
  );
  solarPanel.add(panel);
  const panelFrame = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.022, 0.6), steelMat),
  );
  panelFrame.position.y = -0.026;
  solarPanel.add(panelFrame);
  for (let i = -1; i <= 1; i += 1) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.006, 0.53),
      new THREE.MeshBasicMaterial({ color: "#3f5b57" }),
    );
    line.position.set(i * 0.2, 0.022, 0);
    solarPanel.add(line);
  }

  const rainGauge = new THREE.Group();
  rainGauge.position.set(1.22, 0, 0.55);
  station.add(rainGauge);
  const gaugeBase = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), darkMat),
  );
  gaugeBase.position.y = 0.05;
  rainGauge.add(gaugeBase);
  const gaugeBody = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.86, 24, 1), paperMat),
  );
  gaugeBody.position.y = 0.53;
  rainGauge.add(gaugeBody);
  const gaugeRim = cast(
    new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 24, 1), steelMat),
  );
  gaugeRim.position.y = 0.985;
  rainGauge.add(gaugeRim);
  const gaugeFunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.15, 0.14, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#3c3c3c",
      roughness: 0.55,
      metalness: 0.25,
      side: THREE.DoubleSide,
    }),
  );
  gaugeFunnel.position.y = 1.06;
  rainGauge.add(gaugeFunnel);

  const thermometer = new THREE.Group();
  thermometer.position.set(-1.62, 0, 0.58);
  thermometer.rotation.y = 0.32;
  station.add(thermometer);

  for (const px of [-0.22, 0.22]) {
    const post = cast(
      new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.92, 0.055), steelMat),
    );
    post.position.set(px, 1.46, -0.03);
    thermometer.add(post);
  }
  const thermoBoard = cast(
    new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.06, 0.06), steelMat),
  );
  thermoBoard.position.set(0, 1.78, 0);
  thermometer.add(thermoBoard);

  const thermoFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 2.0),
    new THREE.MeshBasicMaterial({
      map: makeThermometerTexture(),
      toneMapped: false,
    }),
  );
  thermoFace.position.set(0, 1.78, 0.033);
  thermometer.add(thermoFace);

  const fullRangeHeight =
    ((THERMO_TRACK_BOTTOM_Y - THERMO_TRACK_TOP_Y) / THERMO_CANVAS_H) * 2.0;
  const zeroY = (0.5 - THERMO_TRACK_BOTTOM_Y / THERMO_CANVAS_H) * 2.0;
  const columnGeometry = new THREE.BoxGeometry(0.036, 1, 0.012);
  columnGeometry.translate(0, 0.5, 0);
  const columnMesh = new THREE.Mesh(
    columnGeometry,
    new THREE.MeshBasicMaterial({
      color: "#b3261e",
      toneMapped: false,
    }),
  );
  columnMesh.position.set(
    (THERMO_TRACK_UV_X - 0.5) * 0.5,
    1.78 + zeroY,
    0.042,
  );
  columnMesh.scale.y = (31 / 45) * fullRangeHeight;
  thermometer.add(columnMesh);

  const columnTip = new THREE.Mesh(
    new THREE.CircleGeometry(0.022, 16),
    columnMesh.material,
  );
  columnTip.position.set(
    columnMesh.position.x,
    columnMesh.position.y + columnMesh.scale.y,
    0.043,
  );
  thermometer.add(columnTip);

  const markerPositions: Array<[number, number]> = [
    [-6, -4.2],
    [-6, -7.4],
    [-6, -10.6],
    [-6, -13.8],
  ];
  const markers: Array<{
    group: THREE.Group;
    lamp: THREE.MeshBasicMaterial;
    glow: THREE.SpriteMaterial;
    glowSprite: THREE.Sprite;
    targetScale: number;
    currentScale: number;
  }> = [];

  for (let i = 0; i < markerPositions.length; i += 1) {
    const [mx, mz] = markerPositions[i];
    const marker = new THREE.Group();
    marker.position.set(mx, 0.31, mz);
    marker.rotation.y = 0.58;
    root.add(marker);

    const pole = cast(
      new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.52, 8), steelMat),
    );
    pole.position.y = 0.76;
    marker.add(pole);

    const boardMesh = cast(
      new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.56, 0.045), steelMat),
    );
    boardMesh.position.y = 1.67;
    marker.add(boardMesh);

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.71, 0.53),
      new THREE.MeshBasicMaterial({
        map: makeMarkerTexture(
          String(i + 1).padStart(2, "0"),
          MARKER_TITLES[i],
        ),
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    );
    face.position.set(0, 1.67, 0.024);
    marker.add(face);

    const lampMaterial = new THREE.MeshBasicMaterial({
      color: "#6b746d",
      toneMapped: false,
    });
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 10),
      lampMaterial,
    );
    lamp.position.set(0, 2.02, 0.02);
    marker.add(lamp);

    const markerGlowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: new THREE.Color("#8bd267"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const markerGlow = new THREE.Sprite(markerGlowMaterial);
    markerGlow.position.set(0, 2.02, 0.04);
    markerGlow.scale.setScalar(0.65);
    marker.add(markerGlow);

    markers.push({
      group: marker,
      lamp: lampMaterial,
      glow: markerGlowMaterial,
      glowSprite: markerGlow,
      targetScale: i === 0 ? 1.14 : 0.96,
      currentScale: i === 0 ? 1.14 : 0.96,
    });
  }

  let activeStep = 0;
  const setActiveStep = (index: number) => {
    activeStep = Math.max(0, Math.min(markers.length - 1, index));
    for (let i = 0; i < markers.length; i += 1) {
      markers[i].targetScale = i === activeStep ? 1.14 : 0.95;
    }
  };

  const damp = (current: number, target: number, lambda: number, dt: number) =>
    current + (target - current) * (1 - Math.exp(-lambda * dt));

  const update = (dt: number, time: number, state: ClimateState) => {
    rotor.rotation.y += dt * (2.2 + state.wind * 22);
    const vaneTarget = Math.sin(time * 0.35) * 0.7 + state.wind * 0.8;
    vane.rotation.y = damp(vane.rotation.y, vaneTarget, 1.5, dt);

    const pulse = 0.55 + 0.45 * Math.sin(time * (2.0 + state.rain * 5.0));
    ledGlowMaterial.opacity = 0.22 + pulse * 0.4;
    ledGlow.scale.setScalar(0.36 + pulse * 0.14);
    ledMaterial.color.set(pulse > 0.55 ? "#a6e47d" : "#6d9e52");

    for (let i = 0; i < markers.length; i += 1) {
      const marker = markers[i];
      marker.currentScale = damp(
        marker.currentScale,
        marker.targetScale,
        7,
        dt,
      );
      marker.group.scale.setScalar(marker.currentScale);
      const markerActive = i === activeStep;
      marker.lamp.color.set(markerActive ? "#8bd267" : "#6b746d");
      marker.glow.opacity = markerActive
        ? 0.34 + 0.16 * Math.sin(time * 3.2 + i)
        : 0;
      const glowScale = 0.6 + (markerActive ? 0.14 * Math.sin(time * 2.4) : 0);
      marker.glowSprite.scale.setScalar(glowScale);
    }

    thermometer.rotation.z = Math.sin(time * 0.6) * 0.003 * (0.4 + state.wind);
  };

  return { group: root, setActiveStep, update };
}
