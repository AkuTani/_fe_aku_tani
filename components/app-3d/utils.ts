import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function paintGeometry(
  geometry: THREE.BufferGeometry,
  color: THREE.Color,
): THREE.BufferGeometry {
  geometry.deleteAttribute("uv");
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

export function cylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  radial = 6,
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

export type LeafOptions = {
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

export function makeLeafGeometry(options: LeafOptions): THREE.BufferGeometry {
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
    const y = bend * Math.sin(t * Math.PI * 0.86) - droop * t * t;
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

export function orientLeaf(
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

export function mergeAndDispose(
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry | null {
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  return merged;
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
