import * as THREE from "three";
import type { ClimateState } from "./chapters";

export type FarmersHandle = {
  group: THREE.Group;
  update: (dt: number, time: number, state: ClimateState) => void;
};

function cylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  radial = 8,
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
  geometry.deleteAttribute("color");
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

function makeFarmer(options: {
  shirt: string;
  pants: string;
  hat: string;
  skin: string;
  shadows: boolean;
}): {
  root: THREE.Group;
  torsoPivot: THREE.Group;
  toolPivot: THREE.Group;
  phaseOffset: number;
} {
  const { shirt, pants, hat, skin, shadows } = options;
  const root = new THREE.Group();

  const pantsMat = new THREE.MeshStandardMaterial({
    color: pants,
    roughness: 0.9,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirt,
    roughness: 0.85,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: skin,
    roughness: 0.75,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: hat,
    roughness: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: "#7a5838",
    roughness: 0.85,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: "#87918f",
    roughness: 0.4,
    metalness: 0.55,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#20211d",
    roughness: 0.7,
  });

  const addShadow = (mesh: THREE.Mesh) => {
    mesh.castShadow = shadows;
    return mesh;
  };

  for (const side of [-1, 1]) {
    const leg = addShadow(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.078, 0.8, 8),
        pantsMat,
      ),
    );
    leg.position.set(side * 0.115, 0.44, side * 0.02);
    root.add(leg);
    const foot = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.085, 0.26), darkMat),
    );
    foot.position.set(side * 0.115, 0.045, 0.06 + side * 0.02);
    root.add(foot);
  }

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.86, 0);
  root.add(torsoPivot);

  const torso = addShadow(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.16, 0.56, 10),
      shirtMat,
    ),
  );
  torso.position.y = 0.28;
  torsoPivot.add(torso);

  const belt = addShadow(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.07, 10),
      darkMat,
    ),
  );
  belt.position.y = 0.03;
  torsoPivot.add(belt);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.65, 0.015);
  torsoPivot.add(headGroup);

  const head = addShadow(
    new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), skinMat),
  );
  head.scale.set(1, 1.04, 0.96);
  headGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.128, 12, 10),
    darkMat,
  );
  hair.scale.set(1.02, 0.72, 1.0);
  hair.position.set(0, 0.035, -0.022);
  headGroup.add(hair);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 6, 6),
      darkMat,
    );
    eye.position.set(side * 0.042, 0.012, 0.117);
    headGroup.add(eye);
  }

  const hatCone = addShadow(
    new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.17, 16), hatMat),
  );
  hatCone.position.set(0, 0.15, 0);
  headGroup.add(hatCone);
  const hatRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.305, 0.014, 6, 20),
    hatMat,
  );
  hatRim.rotation.x = Math.PI / 2;
  hatRim.position.set(0, 0.068, 0);
  headGroup.add(hatRim);

  const toolPivot = new THREE.Group();
  toolPivot.position.set(0, 0.42, 0);
  torsoPivot.add(toolPivot);

  const handleTop = new THREE.Vector3(0.2, 0.42, 0);
  const handleBottom = new THREE.Vector3(0.02, -0.88, 0.58);
  const handle = addShadow(
    new THREE.Mesh(
      cylinderBetween(handleTop, handleBottom, 0.022, 0.028, 7),
      woodMat,
    ),
  );
  toolPivot.add(handle);

  const bladeTipDirection = new THREE.Vector3()
    .subVectors(handleBottom, handleTop)
    .normalize();
  const socketStart = handleBottom
    .clone()
    .addScaledVector(bladeTipDirection, -0.12);
  const socket = addShadow(
    new THREE.Mesh(
      cylinderBetween(socketStart, handleBottom, 0.045, 0.055, 8),
      metalMat,
    ),
  );
  toolPivot.add(socket);

  const bladeGroup = new THREE.Group();
  bladeGroup.position.copy(handleBottom);
  bladeGroup.rotation.x = 1.05;
  toolPivot.add(bladeGroup);
  const bladeGeometry = new THREE.BoxGeometry(0.36, 0.27, 0.035);
  bladeGeometry.translate(0, -0.13, 0);
  const blade = addShadow(new THREE.Mesh(bladeGeometry, metalMat));
  bladeGroup.add(blade);

  const upperHand = handleTop.clone().lerp(handleBottom, 0.36);
  const lowerHand = handleTop.clone().lerp(handleBottom, 0.62);
  const rightShoulder = new THREE.Vector3(0.195, 0.02, 0);
  const leftShoulder = new THREE.Vector3(-0.195, 0.02, 0);
  const rightArm = addShadow(
    new THREE.Mesh(
      cylinderBetween(rightShoulder, upperHand, 0.043, 0.05, 8),
      shirtMat,
    ),
  );
  const leftArm = addShadow(
    new THREE.Mesh(
      cylinderBetween(leftShoulder, lowerHand, 0.043, 0.05, 8),
      shirtMat,
    ),
  );
  toolPivot.add(rightArm, leftArm);
  for (const point of [upperHand, lowerHand]) {
    const hand = addShadow(
      new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), skinMat),
    );
    hand.position.copy(point);
    toolPivot.add(hand);
  }

  return { root, torsoPivot, toolPivot, phaseOffset: 0 };
}

function makeSapling(color: string, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const soil = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 10, 6),
    new THREE.MeshStandardMaterial({ color: "#4b3a29", roughness: 1 }),
  );
  soil.scale.set(1, 0.32, 1);
  soil.position.y = 0.02;
  group.add(soil);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.036, 0.62, 6),
    new THREE.MeshStandardMaterial({ color: "#5d4731", roughness: 0.9 }),
  );
  trunk.position.y = 0.33;
  group.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85,
    flatShading: true,
  });
  const blobs: Array<[number, number, number, number]> = [
    [0, 0.72, 0, 0.22],
    [0.14, 0.65, 0.06, 0.16],
    [-0.13, 0.68, -0.04, 0.15],
    [0.02, 0.88, -0.03, 0.15],
  ];
  for (const [x, y, z, r] of blobs) {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leafMat);
    blob.position.set(x, y, z);
    group.add(blob);
  }
  const stake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.018, 0.55, 5),
    new THREE.MeshStandardMaterial({ color: "#b8a274", roughness: 0.9 }),
  );
  stake.position.set(-0.16, 0.28, 0.05);
  stake.rotation.z = 0.08;
  group.add(stake);
  group.scale.setScalar(scale);
  return group;
}

export function createFarmers(options: { shadows: boolean }): FarmersHandle {
  const { shadows } = options;
  const group = new THREE.Group();

  const farmerA = makeFarmer({
    shirt: "#c58a2e",
    pants: "#34433a",
    hat: "#d8b26c",
    skin: "#b97b52",
    shadows,
  });
  farmerA.root.position.set(-9.4, 0.3, -3.2);
  farmerA.root.rotation.y = Math.PI / 2 + 0.28;
  farmerA.root.scale.setScalar(1.04);
  farmerA.phaseOffset = 0;
  group.add(farmerA.root);

  const farmerB = makeFarmer({
    shirt: "#5e8b99",
    pants: "#3d3b33",
    hat: "#c9a15d",
    skin: "#a96d49",
    shadows,
  });
  farmerB.root.position.set(-7.25, 0.3, -3.42);
  farmerB.root.rotation.y = Math.PI / 2 + 0.22;
  farmerB.root.scale.setScalar(1);
  farmerB.phaseOffset = 1.6;
  group.add(farmerB.root);

  const saplingA = makeSapling("#4f9149", 0.92);
  saplingA.position.set(-8.4, 0.3, -3.25);
  group.add(saplingA);

  const saplingB = makeSapling("#5c9a4b", 0.78);
  saplingB.position.set(-10.55, 0.3, -3.2);
  group.add(saplingB);

  const farmers = [farmerA, farmerB];
  const speeds = [2.1, 2.35];

  const update = (dt: number, time: number, state: ClimateState) => {
    void dt;
    const effort = 1 + state.wind * 0.12;
    for (let i = 0; i < farmers.length; i += 1) {
      const farmer = farmers[i];
      const phase = time * speeds[i] * effort + farmer.phaseOffset;
      const hit = 0.5 - 0.5 * Math.cos(phase);
      farmer.torsoPivot.rotation.x = 0.22 + 0.38 * hit;
      farmer.toolPivot.rotation.x = -0.67 + 0.47 * hit;
      farmer.root.position.y =
        0.3 + Math.sin(hit * Math.PI) * -0.015;
    }
  };

  return { group, update };
}
