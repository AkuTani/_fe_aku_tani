import * as T from "three";
import { mulberry32 } from "./textures";

type Point = [number, number, number];
const tau = Math.PI * 2;
const { sin, cos } = Math;

// Bake the miniature into a single vertex-coloured mesh per moving part.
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

function farmhouse(m: Model, lights: Model) {
  const x = -1.42,
    y = 1.23,
    z = -2.08;
  const wood = "#673921",
    trim = "#ffdfa1";
  m.box([x, y + 0.1, z], [2.45, 0.21, 1.98], "#a37246");
  m.box([x, y + 0.76, z - 0.14], [2.05, 1.16, 1.41], "#fff1bf");
  for (const side of [-1, 1]) {
    m.triangle(
      [x + side * 1.025, y + 1.3, z - 0.98],
      [x + side * 1.025, y + 2.08, z - 0.09],
      [x + side * 1.025, y + 1.3, z + 0.8],
      wood,
    );
    for (let i = 0; i < 8; i++) {
      const r = (i + 0.5) / 8;
      for (let j = -10; j <= 10; j++) {
        m.box(
          [x + j * 0.128, y + 2.12 - r * 0.94, z - 0.09 + side * r * 1.19],
          [0.132, 0.122, 0.21],
          ["#d95324", "#eb6527", "#c9461c", "#e45522"][(j + 10 + i * i) % 4],
          [side * 0.67, 0, 0],
        );
      }
    }
    for (const dir of [-1, 1]) {
      m.box(
        [x + side * 1.34, y + 1.63, z - 0.09 + dir * 0.6],
        [0.085, 0.12, 1.55],
        wood,
        [dir * 0.67, 0, 0],
      );
      m.box(
        [x + side * 1.05, y + 0.77, z + dir * 0.91],
        [0.085, 1.22, 0.085],
        wood,
      );
      m.box(
        [x + side * 1.05, y + 0.79, z - 0.12 + dir * 0.32],
        [0.045, 0.58, 0.44],
        wood,
      );
      lights.box(
        [x + side * 1.08, y + 0.81, z - 0.12 + dir * 0.32],
        [0.04, 0.45, 0.35],
        "#ffffff",
      );
    }
    const wx = x + side * 0.62;
    m.box([wx, y + 0.82, z + 0.58], [0.55, 0.61, 0.08], wood);
    lights.box([wx, y + 0.84, z + 0.63], [0.42, 0.46, 0.03], "#ffffff");
    m.box([wx, y + 0.84, z + 0.66], [0.035, 0.47, 0.035], trim);
    m.box([wx, y + 0.84, z + 0.66], [0.44, 0.035, 0.035], trim);
    m.box([wx, y + 0.5, z + 0.66], [0.65, 0.085, 0.14], wood);
    m.box([x, y + 1.2, z - 0.09 + side * 1.16], [2.75, 0.13, 0.12], wood);
  }
  m.pole([x, y + 2.14, z - 0.09], [0.2, 2.79, 0.2], "#b83c1c", [
    0,
    0,
    Math.PI / 2,
  ]);
  m.box([x, y + 0.69, z + 0.59], [0.49, 1.04, 0.1], wood);
  m.box([x, y + 0.16, z + 1.08], [0.89, 0.16, 0.26], "#c08953");
}

function palm(
  m: Model,
  x: number,
  y: number,
  z: number,
  h: number,
  lean: number,
) {
  const top = y + h;
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const w = 0.19 - 0.085 * t;
    m.pole(
      [x + lean * t * t, y + t * h, z],
      [w, h / 12, w],
      i % 2 ? "#9c6833" : "#b98042",
      [0, 0, (-2 * lean * t) / h],
    );
  }
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4,
      l = h * (0.41 + 0.06 * sin(j)),
      rise = (j % 3) * 0.32;
    const point = (t: number, side: number): Point => {
      const width = 0.19 * side * sin(t * Math.PI) ** 0.55;
      return [
        x + lean + l * t * cos(a) - width * sin(a),
        top +
          rise * t +
          0.37 * sin(t * Math.PI) -
          0.39 * t * t -
          0.09 * Math.abs(side),
        z + l * t * sin(a) + width * cos(a),
      ];
    };
    for (let k = 0; k < 9; k++) {
      const t = k / 9,
        u = (k + 1) / 9;
      for (const s of [-1, 1]) {
        m.quad(
          point(t, 0),
          point(u, 0),
          point(Math.min(1, u + 0.055), s),
          point(t + 0.065, s),
          ["#579825", "#29713a", "#81b51b"][j % 3],
          s === 1 ? 1 : 0.77,
        );
      }
    }
  }
  for (let i = 0; i < 3; i++)
    m.ball(
      [x + lean + 0.12 * cos(i * 2), top - 0.11, z + 0.12 * sin(i * 2)],
      [0.105, 0.14, 0.105],
      "#bd861e",
    );
}

const stream = (z: number) => 1.46 + 0.34 * sin(z * 1.37);
const ridge = (x: number) => 0.38 * sin(x * 1.53) + 0.1 * x;
const left = -4,
  right = 4,
  front = 3.55;
function landscape(lights: Model) {
  const m = new Model(),
    random = mulberry32(323);
  const pick = (list: string[]) => list[Math.floor(random() * list.length)];
  // The cut edges expose layers of topsoil and volcanic rock.
  const layers: [number, number, string][] = [
    [-1.38, 0.91, "#623e31"],
    [-1.12, 0.96, "#805339"],
    [-0.76, 0.99, "#ac683f"],
    [-0.61, 1, "#884928"],
    [-0.19, 1, "#609328"],
    [0, 1, "#a1ce37"],
  ];
  function edge(i: number, k: number): Point {
    i %= 80;
    const a = (tau * i) / 80;
    const [y, scale] = layers[k];
    const rounded = (x: number) => Math.sign(x) * Math.abs(x) ** 0.25;
    return [
      right * rounded(cos(a)) * scale,
      y + (k === 5 ? 0 : 0.052 * sin(i * 3.1 + k)),
      front * rounded(sin(a)) * scale,
    ];
  }
  for (let i = 0; i < 80; i++) {
    m.triangle([0, 0, 0], edge(i, 5), edge(i + 1, 5), "#96c83b");
    for (let k = 0; k < 5; k++)
      m.quad(
        edge(i, k),
        edge(i + 1, k),
        edge(i + 1, k + 1),
        edge(i, k + 1),
        layers[k][2],
        0.85 + 0.27 * random(),
      );
  }
  // Contoured paddies. Each successive riser backs onto the previous terrace.
  const paddy = ["#a4cc39", "#e1d134", "#8ac732", "#bdde38", "#80b132"];
  for (let k = 0; k < 5; k++) {
    const y = 0.27 + k * 0.24;
    const line = (x: number) => 2.84 - k * 1.13 + ridge(x);
    for (let i = 0; i < 42; i++) {
      const x = -3.72 + i * 0.1,
        u = x + 0.1;
      const a = line(x),
        b = line(u);
      const back = (x: number) => (k === 4 ? -3.19 : line(x) - 1.2);
      m.quad([x, y, a], [u, y, b], [u, y, back(u)], [x, y, back(x)], paddy[k]);
      for (const [x1, z1, x2, z2] of [
        [x, a, u, b],
        [x, back(x), u, back(u)],
        ...(i === 41
          ? [[u, b, u, back(u)]]
          : i === 0
            ? [[x, a, x, back(x)]]
            : []),
      ]) {
        m.quad(
          [x1, 0, z1],
          [x2, 0, z2],
          [x2, y - 0.075, z2],
          [x1, y - 0.075, z1],
          "#748523",
          0.72 + random() * 0.23,
        );
        m.quad(
          [x1, y - 0.075, z1],
          [x2, y - 0.075, z2],
          [x2, y, z2],
          [x1, y, z1],
          "#b0ce30",
        );
      }
    }
    if (k === 4) break;
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 25; i++) {
        const x = left + 0.48 + i * 0.156 + random() * 0.034,
          z = line(x) - 0.17 - row * 0.195;
        const h = 0.15 + random() * 0.14;
        const shade = pick(
          k === 1
            ? ["#e3a90d", "#ffde13", "#ffe92f"]
            : k === 2
              ? ["#469422", "#337822", "#66a816"]
              : ["#a4c915", "#87b80b", "#d1de18"],
        );
        for (let j = 0; j < 6; j++) {
          const a = j * 2.4 + random(),
            dx = cos(a),
            dz = sin(a),
            r = random() * 0.15;
          m.triangle(
            [x - 0.044 * dz, y, z + 0.044 * dx],
            [x + 0.044 * dz, y, z - 0.044 * dx],
            [x + r * dx, y + h - r * 0.5, z + r * dz],
            shade,
            0.68 + random() * 0.68,
          );
        }
      }
    }
  }

  const greens = ["#37752b", "#579c22", "#93bd19", "#23633b", "#71af23"];
  function bush(x: number, y: number, z: number, r: number) {
    m.ball([x, y + r * 0.37, z], [r, r * 0.92, r], pick(greens));
  }
  function tree(x: number, y: number, z: number, h: number) {
    m.pole([x, y + h * 0.27, z], [0.17, h * 0.55, 0.17], "#865331");
    const shade = pick(greens);
    m.ball([x, y + h * 0.71, z], [h * 0.23, h * 0.39, h * 0.23], shade, true);
    for (let j = 0; j < 4; j++)
      bush(x + 0.3 * cos(j * 2), y + h * 0.4, z + 0.3 * sin(j * 2), h * 0.16);
  }
  farmhouse(m, lights);
  tree(-3.19, 1.23, -2.64, 2.13);
  tree(-2.61, 1.23, -2.98, 1.62);
  palm(m, 0.14, 1.23, -2.51, 2.96, 0.44);
  palm(m, -3.42, 0.99, -0.69, 2.49, -0.37);
  tree(2.67, 0, -2.94, 2.9);
  tree(3.38, 0, -2.23, 2.1);
  tree(2.17, 0, -2.27, 1.76);
  palm(m, 3.49, 0, 1.78, 2.24, 0.48);
  palm(m, 2.44, 0, 2.89, 1.49, -0.43);

  for (let j = 0; j < 86; j++) {
    const x = left + 0.42 + random() * 7.12;
    const z = front - 0.36 + random() * 0.29;
    if (x < 0.46 || x > 2.2) bush(x, 0, z, 0.08 + random() * 0.25);
    const rz = random() * 5.65 - 2.78;
    if (Math.abs(rz) > 0.72) bush(3.65, 0, rz, 0.11 + random() * 0.32);
    if (j < 25)
      bush(-3.6 + random() * 3.94, 1.23, -3.08, 0.26 + random() * 0.33);
  }
  for (let i = 0; i < 94; i++) {
    const z = (i / 94) * 7 - 3.5;
    const x = stream(z) + (i % 2 ? 1 : -1) * (0.41 + random() * 0.12),
      r = 0.055 + random() * 0.135;
    if (i % 3) bush(x, 0.01, z, r);
    else
      m.ball(
        [x, 0.03, z],
        [r * 1.4, r, r],
        pick(["#767667", "#b7ab8c", "#908f75"]),
      );
  }
  for (let i = 0; i < 72; i++) {
    const z = (i / 72) * 7.1 - front,
      u = z + 7.1 / 72,
      x = stream(z),
      v = stream(u);
    m.quad(
      [x - 0.46, 0.026, z],
      [x + 0.46, 0.026, z],
      [v + 0.46, 0.026, u],
      [v - 0.46, 0.026, u],
      "#36c7c9",
    );
    if (i % 2 === 0)
      m.box(
        [x + random() * 0.69 - 0.35, 0.031, z],
        [0.017, 0.01, 0.05 + random() * 0.26],
        "#a1f7e4",
        [0, 0.24 * cos(z * 1.37), 0],
      );
  }
  for (let i = 0; i < 14; i++) {
    const x = stream(front) - 0.428 + i * 0.066;
    const d = 0.02 + random() * 0.135;
    m.box(
      [x, -0.65, front + 0.012],
      [0.069, 1.36, d],
      pick(["#45c8da", "#75e0eb", "#53d6db", "#9cf7ee"]),
    );
    m.ball(
      [x, -1.33, front + 0.05],
      [0.12, 0.074 + random() * 0.1, 0.13],
      "#dbffff",
      true,
    );
  }

  // Timber crossing and paths to the vegetable patch.
  for (let i = 0; i < 11; i++) {
    const x = 0.47 + i * 0.19;
    m.box(
      [x, 0.19 + sin(i * 0.314) * 0.19, -0.13],
      [0.179, 0.095, 0.87],
      i % 2 ? "#bd783e" : "#da9550",
      [0, 0, 0.31 * cos(i * 0.314)],
    );
    if (i % 2 === 0)
      for (const z of [-0.52, 0.26]) {
        m.pole(
          [x, 0.37 + sin(i * 0.314) * 0.19, z],
          [0.07, 0.54, 0.07],
          "#834426",
        );
        if (i < 10)
          m.box(
            [x + 0.19, 0.63 + sin((i + 1) * 0.314) * 0.19, z],
            [0.41, 0.05, 0.05],
            "#c67b38",
            [0, 0, 0.31 * cos((i + 1) * 0.314)],
          );
      }
  }
  // A farmer in a woven caping, crossing the bridge.
  for (const side of [-1, 1]) {
    m.pole([1.41 + side * 0.09, 0.6, -0.13], [0.128, 0.37, 0.14], "#213938");
    m.pole([1.41 + side * 0.208, 0.91, -0.08], [0.11, 0.39, 0.12], "#f58c22", [
      -0.39,
      0,
      side * 0.22,
    ]);
    m.ball([1.41 + side * 0.24, 0.72, -0.01], [0.06, 0.078, 0.06], "#bb7442");
  }
  m.pole([1.41, 0.9, -0.13], [0.4, 0.43, 0.37], "#f37716");
  m.ball([1.41, 1.23, -0.13], [0.161, 0.19, 0.16], "#bb7442", true);
  m.pole([1.41, 1.35, -0.13], [0.75, 0.048, 0.75], "#c98125");
  for (let i = 0; i < 16; i++) {
    const brim = (n: number): Point => [
      1.41 + 0.373 * cos((tau * n) / 16),
      1.36,
      -0.13 + 0.373 * sin((tau * n) / 16),
    ];
    m.triangle(
      brim(i),
      brim(i + 1),
      [1.41, 1.64, -0.13],
      "#ffca57",
      i % 2 ? 0.91 : 1,
    );
  }
  m.box([3, 0.02, -0.13], [1.93, 0.04, 0.87], "#e4bc73");
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      const z = side * (0.73 + row * 0.35) - 0.13;
      m.box([2.96, 0.06, z], [1.39, 0.12, 0.31], "#9a572d");
      for (let j = 0; j < 6; j++) {
        const x = 2.38 + j * 0.23;
        bush(x, 0.14, z, 0.15);
        m.ball(
          [x + 0.041, 0.28, z + 0.04],
          [0.066, 0.072, 0.066],
          side === 1 ? "#ff4c13" : "#ffb310",
        );
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = -3.51 + i * 0.43;
    m.pole([x, 0.21, 3.06], [0.078, 0.47, 0.078], "#895027");
    if (i < 9)
      for (const y of [0.17, 0.35])
        m.box([x + 0.21, y, 3.06], [0.46, 0.06, 0.051], "#efb56a");
  }
  for (let i = 0; i < 41; i++) {
    const x = -3.52 + random() * 3.86,
      z = 2.84 + random() * 0.47;
    m.ball(
      [x, 0.3 + random() * 0.12, z],
      [0.047, 0.055, 0.047],
      pick(["#fffadc", "#ffba09", "#ff6825"]),
    );
  }
  return m.mesh();
}

export function createIsland() {
  const group = new T.Group();
  const lights = new Model();
  group.add(landscape(lights));
  const windows = lights.mesh();
  group.add(windows);
  const random = mulberry32(734);
  const sky = new T.Group();
  group.add(sky);
  const clouds = [
    [-4.35, 4.42, 1.1, 1.08],
    [3.86, 4.54, -0.31, 0.93],
    [5.03, 3.94, 0.65, 0.45],
  ].map(([x, y, z, s]) => {
    const m = new Model();
    for (const [dx, dy, r] of [
      [0, 0.08, 0.54],
      [-0.52, 0, 0.34],
      [0.49, 0, 0.39],
      [0.15, -0.04, 0.38],
      [-0.27, 0.01, 0.4],
    ]) {
      m.ball([dx, dy, 0], [r * 1.34, r * 0.83, r], "#ffffff", true);
    }
    const cloud = m.mesh();
    cloud.castShadow = false;
    cloud.scale.setScalar(s);
    cloud.position.set(x, y, z);
    sky.add(cloud);
    return { cloud, x, y };
  });
  const flock = [
    [-0.69, 5.06, -0.68],
    [-0.15, 5.23, -0.87],
    [0.43, 5.04, -0.93],
  ].map(([x, y, z], i) => {
    const bird = new T.Group();
    for (const side of [-1, 1]) {
      const wing = new Model();
      wing.triangle(
        [0, 0, -0.09],
        [side * 0.23, 0.07, 0.04],
        [0, 0, 0.06],
        "#253e35",
      );
      const mesh = wing.mesh();
      mesh.castShadow = false;
      bird.add(mesh);
    }
    bird.position.set(x, y, z);
    bird.scale.setScalar(0.7 + i * 0.14);
    sky.add(bird);
    return { bird, x };
  });
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshBasicMaterial({ color: "#d6ffff" }),
    26,
  );
  foam.frustumCulled = false;
  group.add(foam);
  const drops = new T.InstancedMesh(
    new T.CylinderGeometry(0.009, 0.012, 0.21, 4),
    new T.MeshBasicMaterial({
      color: "#74b4ce",
      transparent: true,
      opacity: 0.83,
    }),
    280,
  );
  const rain = Array.from({ length: drops.count }, () => [
    random() * 7.6 - 3.8,
    random() * 4,
    random() * 6.9 - 3.45,
  ]);
  const dummy = new T.Object3D();
  dummy.rotation.z = -0.16;
  drops.frustumCulled = false;
  group.add(drops);
  return {
    group,
    update(time: number, wet: boolean, yaw: number, dusk: boolean) {
      windows.material.color.set("#284a40");
      windows.material.emissive.set(dusk ? "#ffbb48" : "#000000");
      sky.rotation.y = yaw;
      flock.forEach(({ bird, x }, i) => {
        bird.visible = !wet;
        bird.position.x = x + sin(time * 0.6) * 0.41;
        const flap = sin(time * 5 + i) * 0.44;
        bird.children[0].rotation.z = -flap;
        bird.children[1].rotation.z = flap;
      });
      for (let i = 0; i < foam.count; i++) {
        const depth = (time * 1.65 + i * 0.381) % 1;
        dummy.position.set(
          stream(front) + 0.405 * sin(i * 4.78),
          -0.05 - depth * depth * 1.22,
          front + 0.09,
        );
        dummy.scale.set(0.014, 0.022 + depth * 0.055, 0.014);
        dummy.updateMatrix();
        foam.setMatrixAt(i, dummy.matrix);
      }
      foam.instanceMatrix.needsUpdate = true;
      dummy.scale.setScalar(1);
      clouds.forEach(({ cloud, x, y }, i) => {
        cloud.position.x = x + 0.19 * sin(time * 0.46 + i);
        cloud.position.y = y + 0.095 * sin(time * 0.78 + i);
        cloud.material.color.set(wet ? "#9bafc1" : "#ffffff");
      });
      drops.visible = wet;
      if (wet) {
        rain.forEach(([x, y, z], i) => {
          const height = 4 - ((y + time * 3.5) % 4);
          dummy.position.set(x + 0.16 * height, height, z);
          dummy.updateMatrix();
          drops.setMatrixAt(i, dummy.matrix);
        });
        drops.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
