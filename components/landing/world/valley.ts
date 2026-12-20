import * as T from "three";
import { mulberry32 } from "./textures";

type Point = [number, number, number];
const tau = Math.PI * 2;
const { sin, cos } = Math;

// Batch static geometry by material to keep draw calls independent of detail.
class Model {
  private positions: number[] = [];
  private colors: number[] = [];
  private color = new T.Color();
  private matrix = new T.Matrix4();
  private v = new T.Vector3();
  private rotation = new T.Euler();
  private cube = new T.BoxGeometry();
  private rock = new T.DodecahedronGeometry(1);
  private sphere = new T.IcosahedronGeometry(1, 1);
  private trunk = new T.CylinderGeometry(0.4, 0.5, 1, 8);

  triangle(a: Point, b: Point, c: Point, color: string, shade = 1) {
    this.positions.push(...a, ...b, ...c);
    const { r, g, b: blue } = this.color.set(color).multiplyScalar(shade);
    for (let i = 0; i < 3; i++) this.colors.push(r, g, blue);
  }
  quad(a: Point, b: Point, c: Point, d: Point, color: string, shade = 1) {
    this.triangle(a, b, c, color, shade);
    this.triangle(c, d, a, color, shade);
  }
  private stamp(
    geo: T.BufferGeometry,
    pos: Point,
    size: Point,
    color: string,
    rot: Point,
  ) {
    this.matrix
      .makeRotationFromEuler(this.rotation.set(...rot, "YXZ"))
      .scale(this.v.set(...size))
      .setPosition(...pos);
    const p = geo.getAttribute("position");
    const { r, g, b } = this.color.set(color);
    for (let i = 0; i < (geo.index?.count ?? p.count); i++) {
      const j = geo.index?.getX(i) ?? i;
      this.v.fromBufferAttribute(p, j);
      const shade = 0.84 + 0.16 * this.v.y;
      this.colors.push(r * shade, g * shade, b * shade);
      this.v.applyMatrix4(this.matrix);
      this.positions.push(this.v.x, this.v.y, this.v.z);
    }
  }
  box(pos: Point, size: Point, color: string, rot: Point = [0, 0, 0]) {
    this.stamp(this.cube, pos, size, color, rot);
  }
  ball(pos: Point, size: Point, color: string, round = false) {
    this.stamp(round ? this.sphere : this.rock, pos, size, color, [
      0,
      pos[0] * 4,
      0,
    ]);
  }
  pole(pos: Point, size: Point, color: string, rot: Point = [0, 0, 0]) {
    this.stamp(this.trunk, pos, size, color, rot);
  }
  mesh() {
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(this.positions, 3),
    );
    geo.setAttribute("color", new T.Float32BufferAttribute(this.colors, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

// A timber pendopo on a raised stone terrace, facing the rice fields.
function pendopo(m: Model, light: Model) {
  const beam = "#432617",
    trim = "#bb7640",
    tile = "#263735",
    wall = "#744225";
  for (let i = 0; i < 15; i++) {
    m.box(
      [0, i * 0.175, -6 - i * 0.37],
      [5.8, 0.21, 0.4],
      i % 2 ? "#686153" : "#544e43",
    );
    for (const side of [-1, 1])
      m.box(
        [side * 2.98, i * 0.175 + 0.16, -6 - i * 0.37],
        [0.35, 0.5, 0.4],
        "#383b32",
      );
  }
  m.box([0, 1.24, -16.5], [19, 2.56, 10.4], "#303732");
  m.box([0, 2.48, -16.5], [19.4, 0.2, 10.55], "#997255");
  m.box([0, 4.23, -17], [13, 3.4, 6], wall);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.12;
    if (i === 0) continue;
    light.box([x, 4.44, -13.97], [0.86, 1.86, 0.06], "#ffbc60");
    for (let j = -2; j <= 2; j++) {
      m.box([x + j * 0.198, 4.44, -13.91], [0.04, 1.92, 0.04], beam);
      m.box([x, 4.44 + j * 0.43, -13.9], [0.88, 0.048, 0.04], beam);
    }
  }
  for (const side of [-1, 1]) {
    for (const x of [1.13, 3.45, 5.8, 8.1]) {
      m.pole([side * x, 4.4, -11.94], [0.31, 3.8, 0.31], beam);
      for (const y of [2.78, 5.72]) {
        m.box([side * x, y, -11.94], [0.4, 0.44, 0.4], beam);
        m.box([side * x, y + 0.21, -11.94], [0.43, 0.07, 0.43], trim);
      }
      m.box([side * x, 5.91, -11.94], [1.94, 0.14, 0.21], beam);
      for (const dir of [-1, 1])
        m.box([side * x + 0.34 * dir, 5.68, -11.94], [0.12, 0.96, 0.14], trim, [
          0,
          0,
          -dir * 0.91,
        ]);
    }
    for (let j = 0; j < 31; j++)
      m.box([side * (3.23 + j * 0.18), 3.02, -11.49], [0.06, 0.9, 0.06], beam);
    m.box([side * 5.91, 3.48, -11.49], [5.56, 0.09, 0.16], trim);
  }
  // The low outer eaves slope gently up to a much steeper central roof.
  function hip(
    w: number,
    d: number,
    y: number,
    topW: number,
    topD: number,
    h: number,
  ) {
    for (const side of [-1, 1]) {
      for (const lateral of [false, true]) {
        const point = (u: number, t: number): Point => {
          const a = w + (topW - w) * t,
            b = d + (topD - d) * t;
          return [
            lateral ? side * a : u * a,
            y + h * t + 0.18 * u ** 6 * (1 - t),
            -16 + (lateral ? u * b : side * b),
          ];
        };
        const n = lateral ? 48 : 72;
        for (let i = 0; i < n; i++) {
          const u = (2 * i) / n - 1,
            v = u + 2 / n;
          m.quad(
            point(u, 0),
            point(v, 0),
            point(v, 1),
            point(u, 1),
            tile,
            0.78 + 0.21 * (i % 2),
          );
          const a = point(u, 0),
            b = point(v, 0);
          m.quad(
            a,
            b,
            [b[0], b[1] - 0.22, b[2]],
            [a[0], a[1] - 0.22, a[2]],
            beam,
          );
          m.quad(
            a,
            b,
            [b[0], b[1] - 0.045, b[2]],
            [a[0], a[1] - 0.045, a[2]],
            trim,
          );
        }
      }
    }
  }
  hip(9.8, 5.7, 6.12, 4.55, 2.51, 1.74);
  m.box([0, 7.93, -16], [9.14, 0.35, 5.1], beam);
  hip(4.96, 2.84, 8.1, 2.75, 0.04, 3.84);
  m.box([0, 11.99, -16], [5.98, 0.19, 0.24], beam);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      m.box(
        [s * (2.86 + 0.045 * i), 12 + i * i * 0.008, -16],
        [0.16, 0.2, 0.23],
        trim,
      );
  }
}

function coconut(
  m: Model,
  x: number,
  z: number,
  h: number,
  lean: number,
  random: () => number,
) {
  const y = h;
  for (let i = 0; i < 22; i++) {
    const t = (i + 0.5) / 22,
      w = (0.039 - 0.019 * t) * h;
    m.pole(
      [x + lean * t * t, y * t, z],
      [w, y / 21, w],
      i % 3 ? "#382d20" : "#564631",
      [0, 0, (-2 * t * lean) / h],
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + x,
      l = (0.25 + random() * 0.21) * h,
      up = (i % 5) * 0.15 - 0.22;
    const dx = cos(a),
      dz = sin(a);
    function leaf(t: number, side: number): Point {
      const w = side * 0.13 * l * sin(Math.PI * t) ** 0.6;
      return [
        x + lean + dx * l * t - dz * w,
        y +
          l * (up * t + 0.26 * sin(Math.PI * t) - 0.26 * t * t) -
          Math.abs(w) * 0.95,
        z + dz * l * t + dx * w,
      ];
    }
    for (let j = 0; j < 25; j++) {
      const t = j / 25,
        u = (j + 1) / 25;
      for (const s of [-1, 1]) {
        const w = s * (0.65 + 0.55 * random());
        m.quad(
          leaf(t, 0),
          leaf(u, 0),
          leaf(Math.min(1, u + 0.052), w),
          leaf(Math.min(1, t + 0.063), w),
          i % 3 ? "#1a3825" : "#365024",
          0.68 + random() * 0.55,
        );
      }
    }
  }
}

function rice(lowPower: boolean) {
  const random = mulberry32(8453);
  const pos: number[] = [],
    colors: number[] = [];
  const color = new T.Color();
  function vertex(x: number, y: number, z: number, c: string, shade: number) {
    pos.push(x, y, z);
    color.set(c).multiplyScalar(shade);
    colors.push(color.r, color.g, color.b);
  }
  // Curved blades with dark roots and seed heads lit along the top.
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      dx = cos(a),
      dz = sin(a);
    const h = 0.63 + random() * 0.63,
      r = 0.18 + random() * 0.33;
    const tip = i % 4 ? "#a7bf4f" : "#f3c75a";
    for (let j = 0; j < 3; j++) {
      const v = (k: number, s: number) => {
        const t = k / 3,
          width = s * 0.031 * (1 - t);
        vertex(
          dx * r * t * t - width * dz,
          h * (1.56 * t - 0.56 * t * t),
          dz * r * t * t + width * dx,
          k === 3 ? tip : k === 0 ? "#102920" : "#547e30",
          0.6 + t * 0.5,
        );
      };
      v(j, -1);
      v(j, 1);
      v(j + 1, 1);
      if (j === 2) continue;
      v(j, -1);
      v(j + 1, 1);
      v(j + 1, -1);
    }
    if (i % 4 === 0)
      for (let k = 0; k < 7; k++) {
        const t = k / 7,
          x = dx * (r + 0.21 * t),
          z = dz * (r + 0.21 * t),
          y = h + 0.08 * sin(t * 3) - 0.1 * t;
        for (const s of [-1, 1]) {
          vertex(x, y, z, "#e4a43e", 0.9);
          vertex(x + 0.032 * s, y + 0.042, z + 0.018, "#ffda72", 1);
          vertex(x + 0.04 * dx, y - 0.03, z + 0.04 * dz, "#d5b049", 0.88);
        }
      }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const wind = { value: 0 };
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBreeze = wind;
    shader.vertexShader =
      "uniform float uBreeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vec3 center=instanceMatrix[3].xyz;
      transformed.x+=.115*position.y*position.y*sin(uBreeze*1.28+center.x*1.45+center.z*.62);
    `,
      );
  };
  const dummy = new T.Object3D(),
    field = new T.InstancedMesh(geo, mat, lowPower ? 3000 : 4800);
  let count = 0;
  for (const side of [-1, 1]) {
    for (let z = 20; z > -18; z -= lowPower ? 0.52 : 0.41) {
      for (let x = 1.32; x < 19; x += lowPower ? 0.58 : 0.47) {
        if (
          x > Math.max(4, 3.1 + (14 - z) * 1.1) ||
          (z < -5.8 && x < 3.3) ||
          (z < -11 && x < 10)
        )
          continue;
        const h = 0.75 + 0.36 * random() + 0.28 * sin(x * 1.2 + z * 0.75);
        dummy.position.set(
          side * (x + random() * 0.25),
          z < -7 ? 0.48 : 0,
          z + random() * 0.21,
        );
        dummy.rotation.y = random() * tau;
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        field.setMatrixAt(count, dummy.matrix);
        const sun = 0.15 + 0.7 * random() ** 2;
        field.setColorAt(count, color.setRGB(sun, sun, 0.68 * sun));
        count++;
      }
    }
  }
  field.count = count;
  return { field, wind };
}

export function createValley(lowPower: boolean) {
  const group = new T.Group(),
    random = mulberry32(2476);
  const m = new Model(),
    light = new Model();
  pendopo(m, light);
  m.box([0, -0.22, -14], [140, 0.34, 75], "#314121");
  for (let i = -36; i < 80; i++) {
    m.box(
      [0, 0.025, 14 - i * 0.253],
      [2.16, 0.08, 0.239],
      i % 2 ? "#70513b" : "#73573a",
    );
    for (const s of [-1, 1])
      m.box([s * 0.88, 0.068, 14 - i * 0.253], [0.027, 0.01, 0.028], "#151918");
  }
  for (const s of [-1, 1]) {
    m.box([s * 1.07, 0.09, 8.5], [0.09, 0.12, 29], "#63432c");
    for (const z of [8.6, 3.4, -1.7, -6.1, -10.5]) {
      const x = (z < -5 ? 3.3 : 1.29) * s,
        y = z < -9 ? 2.72 : 0.05;
      m.pole([x, y + 0.72, z], [0.11, 1.5, 0.11], "#472d1b");
      light.box([x, y + 1.61, z], [0.26, 0.43, 0.26], "#ffb847");
      for (const dy of [1.38, 1.86])
        m.box([x, y + dy, z], [0.37, 0.06, 0.37], "#382418");
      for (const i of [-1, 1])
        m.box(
          [x + i * 0.132, y + 1.62, z + 0.14],
          [0.019, 0.46, 0.02],
          "#35241b",
        );
    }
    for (let i = 0; i < 33; i++) {
      const x = (8 + random() * 31) * s,
        z = -10 - random() * 25;
      m.ball(
        [x, random() * 2.5, z],
        [2.8, 2 + random() * 2, 2.6],
        "#204437",
        true,
      );
    }
    for (let j = 0; j < 5; j++)
      m.box([s * 19, 0.3 + j * 0.45, -8 - j * 3.4], [18, 0.85, 3.5], "#355122");
  }
  for (const [x, z, h, lean] of [
    [-9, -6, 10.2, -1.1],
    [-12, -7, 8.2, 0.25],
    [10, -4, 9, 1.2],
    [13, -6, 12, -1.4],
    [8, 3, 7.2, -0.3],
    [-8, 3, 6, 0.3],
    [-15, -21, 14, 2],
    [12, -23, 11, -0.4],
  ]) {
    coconut(m, x, z, h, lean, random);
  }
  const lamps = light.mesh();
  lamps.material.emissive.set("#ff9a35");
  const { field, wind } = rice(lowPower);
  group.add(m.mesh(), lamps, field);
  return { group, wind };
}
