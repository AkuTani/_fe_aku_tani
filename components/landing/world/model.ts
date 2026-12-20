import * as T from "three";

export type Point = [number, number, number];

// Batch static geometry by material to keep draw calls independent of detail.
export class Model {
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
  // A tapered segment joining two points, with an arbitrary axis.
  segment(
    a: Point,
    b: Point,
    r: number,
    end: number,
    color: string,
    sides = 10,
  ) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const u = new T.Vector3(
      Math.abs(axis.x) > 0.9 ? 0 : 1,
      0,
      Math.abs(axis.x) > 0.9 ? 1 : 0,
    )
      .cross(axis)
      .normalize();
    const v = axis.clone().cross(u);
    function ring(center: Point, radius: number, i: number): Point {
      const theta = (i * Math.PI * 2) / sides;
      return new T.Vector3(...center)
        .addScaledVector(u, radius * Math.cos(theta))
        .addScaledVector(v, radius * Math.sin(theta))
        .toArray();
    }
    for (let i = 0; i < sides; i++) {
      const p = ring(a, r, i),
        q = ring(a, r, i + 1),
        t = ring(b, end, i),
        w = ring(b, end, i + 1);
      this.quad(p, q, w, t, color);
      this.triangle(p, a, q, color);
      this.triangle(t, w, b, color);
    }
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
