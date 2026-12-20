import * as T from "three";
import { makeGlowTexture, mulberry32 } from "./textures";
import { Model, type Point } from "./model";
import { grower } from "./grower";

const tau = Math.PI * 2;
const { sin, cos } = Math;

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

function rice(wind: { value: number }) {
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
  return { geo, mat };
}

// [near boundary, water level]. Each terrace shares its far bank with the next.
const tiers = [
  [10.65, 0],
  [7.3, -0.16],
  [3.1, -0.34],
  [-0.72, -0.19],
  [-5.5, 0.09],
  [-10, 0.42],
  [-15.1, 0.84],
  [-21, 1.2],
  [-28, 1.65],
  [-36, 2.1],
  [-47, 2.7],
  [-61, 3.1],
];
function boundary(k: number, x: number) {
  const scale = Math.min(1, k * 0.33 + 0.18);
  return (
    tiers[k][0] +
    scale * (1.28 * sin(0.52 * x + k * 0.66) + 0.72 * sin(0.26 * x - 1.28 * k))
  );
}
function divide(k: number) {
  return (k % 2 ? 3.8 : -2.9) + 0.85 * cos(k * 2);
}

function paddies(wind: { value: number }, random: () => number) {
  const banks = new Model(),
    pond = new Model();
  for (let k = 0; k < tiers.length - 1; k++) {
    const y = tiers[k][1],
      top = Math.max(y, k ? tiers[k - 1][1] : 0) + 0.21;
    const width = k === 0 ? 0.7 : 0.21;
    const green = k % 3 === 0 ? "#88a331" : "#7f9723";
    for (let i = -115; i < 115; i++) {
      const x = i * 0.5,
        u = x + 0.5,
        a = boundary(k, x),
        b = boundary(k, u);
      const c = boundary(k + 1, u),
        d = boundary(k + 1, x);
      pond.quad([x, y, a], [u, y, b], [u, y, c], [x, y, d], "#ffffff");
      banks.quad(
        [x, top, a + width],
        [u, top, b + width],
        [u, top, b - width],
        [x, top, a - width],
        green,
        0.86 + 0.19 * random(),
      );
      for (const s of [-1, 1]) {
        const z = a + s * width,
          v = b + s * width;
        banks.quad(
          [x, top, z],
          [u, top, v],
          [u, top - 0.078, v],
          [x, top - 0.078, z],
          "#4b6920",
        );
        banks.quad(
          [x, top - 0.078, z],
          [u, top - 0.078, v],
          [u, -0.82, v],
          [x, -0.82, z],
          "#493b1c",
          0.77 + random() * 0.21,
        );
      }
      if (k < 6 && Math.abs(x) < 18) {
        for (let j = 0; j < 10; j++) {
          const p = random(),
            xx = x + p * 0.5,
            z = a + (b - a) * p + width * random(),
            h = 0.056 + random() * 0.11;
          banks.triangle(
            [xx - 0.035, top, z],
            [xx + 0.035, top, z],
            [xx + 0.066 * sin(j), top + h, z],
            j % 2 ? "#9cbb27" : "#577a2b",
          );
        }
      }
    }
    for (let x = divide(k) - 36; x < 40; x += 12) {
      const a = boundary(k, x),
        b = boundary(k + 1, x);
      banks.box([x, y + 0.04, (a + b) * 0.5], [0.235, 0.22, a - b], green);
    }
  }
  banks.box([0, -0.12, 17], [110, 0.32, 12.6], "#455922");
  const water = pond.mesh();
  const material = water.material;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = wind;
    shader.vertexShader =
      "varying vec3 p;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n p=position;",
      );
    shader.fragmentShader =
      "varying vec3 p; uniform float time;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 ray=normalize(p-cameraPosition);
      float wave=sin(p.z*39.+p.x*3.+time)*sin(p.z*58.-p.x*2.-time*.65);
      float shine=exp(-abs(ray.x-.27+wave*.09)*13.);
      vec3 reflection=mix(vec3(.053,.13,.095),vec3(.59,.43,.19),smoothstep(-.45,-.06,ray.y));
      outgoingLight=reflection*(.86+wave*.19)+vec3(1.,.64,.19)*shine*(.75+wave);
      #include <opaque_fragment>
    `,
      );
  };
  return [banks.mesh(), water];
}

function crops(
  lowPower: boolean,
  wind: { value: number },
  random: () => number,
) {
  const { geo, mat } = rice(wind);
  const mature = new T.InstancedMesh(geo, mat, 2300);
  // Use simple blades for the rows of young seedlings and distant fields.
  const blades = new T.BufferGeometry(),
    pos: number[] = [],
    colors: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      x = 0.15 * cos(a),
      z = 0.15 * sin(a);
    pos.push(
      -z * 0.17,
      0,
      x * 0.17,
      z * 0.17,
      0,
      -x * 0.17,
      x,
      0.28 + 0.14 * sin(i * 5),
      z,
    );
    colors.push(0.022, 0.064, 0.007, 0.05, 0.127, 0.01, 0.54, 0.81, 0.066);
  }
  blades.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  blades.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const seedlings = new T.InstancedMesh(blades, mat, 18000);
  const dummy = new T.Object3D(),
    color = new T.Color();
  mature.count = seedlings.count = 0;
  function plant(
    x: number,
    y: number,
    z: number,
    full: boolean,
    height: number,
    gold: boolean,
  ) {
    const mesh = full ? mature : seedlings;
    dummy.position.set(x, y, z);
    dummy.scale.set(
      full ? 1 : height,
      height * (0.85 + random() * 0.3),
      full ? 1 : height,
    );
    dummy.rotation.y = random() * tau;
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count, dummy.matrix);
    const v = 0.39 + 0.58 * random();
    mesh.setColorAt(
      mesh.count++,
      color.setRGB(v * (gold ? 1.95 : 0.64), v, v * 0.64),
    );
  }
  // Only the opening camera sees the mature rice behind the first embankment.
  for (let z = 11.37; z < 14.5; z += 0.32) {
    for (let x = -4; x < 5; x += 0.29) {
      if (Math.abs(x - 1.05) < 0.46) continue;
      plant(x + random() * 0.16, 0.03, z, true, 0.53 + random() * 0.32, true);
    }
  }
  for (let k = 0; k < tiers.length - 1; k++) {
    const y = tiers[k][1],
      limit = 7 + k * 4;
    const spacing = k > 5 ? 0.68 : lowPower ? 0.49 : 0.395;
    for (let x = -limit; x < limit; x += spacing) {
      const bank = divide(k),
        delta = x - bank;
      if (Math.abs(delta - 12 * Math.round(delta / 12)) < 0.21) continue;
      const thick =
        (k === 1 && delta > 0) || (k === 2 && delta < 0) || k === 4 || k > 5;
      const gold = thick && (k + Math.floor(delta / 12) + 9) % 3 === 0;
      const full = thick && k <= 4 && Math.abs(x) < 12;
      const a = boundary(k, x) - (k === 0 ? 0.94 : 0.36),
        b = boundary(k + 1, x) + 0.35;
      const rows = Math.max(1, Math.round((a - b) / spacing));
      for (let j = 0; j < rows; j++) {
        const z = a - ((a - b) * j) / rows;
        plant(x, y, z, full, full ? 0.6 : thick ? 1.75 : 0.79, gold);
      }
    }
  }
  return [mature, seedlings];
}

export function createValley(lowPower: boolean) {
  const group = new T.Group(),
    random = mulberry32(2476);
  const wind = { value: 0 };
  const trees = new Model();
  for (const [x, z, h, lean] of [
    [-8, 3, 6.6, 0.39],
    [-11, -5, 7, -1.3],
    [-9, -4, 5, 0.7],
    [9, 3, 6.9, -0.7],
    [13, -6, 8.2, 0.6],
    [14, -8, 6.5, 0.34],
    [-5.8, -18, 5.2, -0.4],
    [6.5, -24, 6.5, 0.9],
    [19, -19, 9, 1],
  ])
    coconut(trees, x, z, h, lean, random);
  for (const [x, z] of [
    [-19, -21],
    [-16, -23],
    [22, -31],
    [24, -33],
    [3, -38],
    [-32, -32],
  ]) {
    coconut(trees, x, z, 6.5 + random() * 3, random() * 2 - 1, random);
  }
  for (let i = 0; i < 415; i++) {
    const x = random() * 100 - 50,
      z = -40 + random() * 7;
    const r = 0.43 + random() * 0.84;
    trees.ball(
      [x, 2.69 + 0.51 * sin(0.72 * x) + random() * 0.8, z],
      [r, r * 1.24, r],
      i % 3 ? "#204329" : "#142e20",
    );
  }
  group.add(
    trees.mesh(),
    ...paddies(wind, random),
    ...crops(lowPower, wind, random),
  );
  const positions: [number, number, number, number, string][] = [
    [1.12, 0.21, 10.66, 0.42, "#d27b29"],
    [-0.29, -0.16, 5.05, 1.23, "#3e8292"],
    [-2.34, -0.16, 5.57, -1.01, "#bf4928"],
    [8.38, -0.34, 1.22, 1.66, "#eee6c4"],
    [-3.21, -0.19, -3.48, -1.2, "#c96321"],
  ];
  const ripples = new T.MeshBasicMaterial({
    color: "#ffe6a0",
    transparent: true,
    opacity: 0.42,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const ring = new T.RingGeometry(0.97, 1, 36);
  const shade = new T.MeshBasicMaterial({
    map: makeGlowTexture(),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    color: "#0e160b",
  });
  const footprint = new T.PlaneGeometry(1, 1);
  const people = positions.map(([x, y, z, angle, shirt], i) => {
    const farmer = grower(shirt, i !== 0);
    farmer.root.position.set(x, y, z);
    farmer.root.rotation.y = angle;
    group.add(farmer.root);
    const shadow = new T.Mesh(footprint, shade);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(i === 0 ? 1.23 : 1.67, i === 0 ? 0.97 : 1.22, 1);
    shadow.position.set(x, y + 0.009, z + 0.073);
    group.add(shadow);
    if (i === 0) return farmer;
    const ripple = new T.Mesh(ring, ripples);
    ripple.position.set(
      x - 0.62 * sin(angle),
      y + 0.006,
      z - 0.62 * cos(angle),
    );
    ripple.rotation.x = -Math.PI / 2;
    group.add(ripple);
    return {
      update(time: number) {
        farmer.update(time);
        const phase = (time * 1.72 + x + tau * 2) % tau;
        ripple.visible = phase > 1.2 && phase < 3.1;
        ripple.scale.setScalar(0.07 + Math.max(0, phase - 1.2) * 0.19);
      },
    };
  });
  return {
    group,
    shadowMap: shade.map,
    update(time: number) {
      wind.value = time;
      people.forEach((f) => f.update(time));
    },
  };
}
