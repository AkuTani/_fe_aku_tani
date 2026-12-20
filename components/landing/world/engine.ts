import * as T from "three";
import { createValley } from "./valley";
import { dawn, lettering } from "./dawn";
import { makeCloudTexture, makeGlowTexture, mulberry32 } from "./textures";

// Stops along the same path, indexed by the content sections in the DOM.
const route = [
  [0, 2.1, 14, 0, 3.6, -12],
  [-3.8, 2.4, 7, 1, 2.2, -12],
  [4.5, 4.45, 2, -1, 4.8, -16],
  [0.35, 2.65, -1, -3.5, 3.9, -14],
  [-0.58, 2.24, -4, 0, 5.3, -15],
  [0, 4.1, -9, 0, 4.65, -15],
  [0, 4.4, -10, 0, 4.65, -15],
];
export function createLandingWorld(
  canvas: HTMLCanvasElement,
  onFallback: () => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.045, 140);
  const lowPower = window.innerWidth < 900;
  const sky = dawn();
  scene.background = sky;
  const fog = new T.FogExp2("#b9a46c", 0.0155);
  scene.fog = fog;
  const sun = new T.DirectionalLight("#ffb453", 2.5);
  sun.position.set(8, 8, -11);
  const hemi = new T.HemisphereLight("#e2e7cb", "#755434", 1.28);
  const valley = createValley(lowPower);
  const title = lettering();
  scene.add(sun, hemi, valley.group, title);
  const glow = makeGlowTexture();
  function halo(
    x: number,
    y: number,
    z: number,
    size: number,
    strength: number,
  ) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color: "#ff9117",
        opacity: strength,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    scene.add(sprite);
  }
  for (const s of [-1, 1]) {
    for (const z of [8.6, 3.4, -1.7, -6.1, -10.5]) {
      const x = (z < -5 ? 3.3 : 1.29) * s,
        y = z < -9 ? 4.33 : 1.66;
      halo(x, y, z + 0.25, 1.65, 0.56);
      halo(x, y, z + 0.23, 0.63, 0.67);
    }
    halo(3.1 * s, 4.35, -13.4, 8, 0.21);
  }
  const random = mulberry32(782);
  const cloud = makeCloudTexture(32);
  const mist = Array.from({ length: 14 }, (_, i) => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: cloud,
        color: "#ffe2a4",
        opacity: 0.16,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    );
    const x = random() * 38 - 19;
    sprite.position.set(x, 1.2 + random() * 3.4, -7 - i * 1.18);
    sprite.scale.set(23, 2 + random() * 2, 1);
    scene.add(sprite);
    return { sprite, x };
  });
  const motes = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: "#ffda73" }),
    230,
  );
  const falling = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshLambertMaterial({ color: "#dd9f29", emissive: "#513308" }),
    66,
  );
  const rain = new T.InstancedMesh(
    new T.BoxGeometry(0.008, 0.21, 0.008),
    new T.MeshBasicMaterial({
      color: "#d8ece2",
      transparent: true,
      depthWrite: false,
    }),
    1200,
  );
  const particles = [motes, falling, rain].map((mesh) => {
    scene.add(mesh);
    mesh.frustumCulled = false;
    return {
      mesh,
      seeds: Array.from({ length: mesh.count }, () => [
        random() * 30 - 15,
        random() * 12,
        14 - random() * 28,
        random(),
      ]),
    };
  });
  const dummy = new T.Object3D();
  function atmosphere(time: number, storm: number) {
    valley.wind.value = time;
    mist.forEach(({ sprite, x }, i) => {
      sprite.position.x = x + Math.sin(time * 0.15 + i) * 2.4;
      sprite.material.opacity = 0.125 + storm * 0.2;
    });
    rain.visible = storm > 0.01;
    rain.material.opacity = storm * 0.38;
    for (const { mesh, seeds } of particles) {
      if (!mesh.visible) continue;
      seeds.forEach(([x, y, z, s], i) => {
        if (mesh === rain) {
          dummy.position.set(x + Math.sin(time), 12 - ((y + time * 9) % 12), z);
          dummy.rotation.set(0, 0, 0.18);
          dummy.scale.setScalar(1);
        } else if (mesh === falling) {
          dummy.position.set(
            x + Math.sin(time * 0.7 + y) * 1.6,
            11 - ((y + time * (s * 0.43 + 0.34)) % 11),
            z,
          );
          dummy.rotation.set(i + time * 1.5, time + s, i + Math.sin(time));
          dummy.scale.set(0.044, 0.011, 0.133).multiplyScalar(s + 0.43);
        } else {
          dummy.position.set(
            x + Math.cos(y + time * 0.43),
            0.42 + y * 0.38 + 0.4 * Math.sin(i + time),
            z,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(
            0.008 + 0.014 * (0.5 + 0.5 * Math.sin(time * 1.4 + i)),
          );
        }
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  const path = new T.CatmullRomCurve3(
    route.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const aim = new T.CatmullRomCurve3(
    route.map(([, , , x, y, z]) => new T.Vector3(x, y, z)),
  );
  const target = new T.Vector3();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = Array.from(
    canvas.parentElement!.querySelectorAll<HTMLElement>(
      "[data-world-waypoint]",
    ),
  );
  let anchors: number[] = [],
    desired = 0,
    progress = 0,
    step = 0,
    stepOffset = 0;
  let frame = 0,
    elapsed = 0,
    last = 0,
    disposed = false,
    dirty = true;
  let mx = 0,
    my = 0,
    px = 0,
    py = 0;
  function draw(dt: number) {
    const still = motion.matches;
    const ease = still ? 1 : 1 - Math.exp(-dt * 8);
    progress += (desired - progress) * ease;
    px += (mx - px) * ease;
    py += (my - py) * ease;
    stepOffset += (step - stepOffset) * ease;
    const u = progress / (route.length - 1);
    path.getPoint(u, camera.position);
    aim.getPoint(u, target);
    const mobile = camera.aspect < 0.94;
    const start = 1 - T.MathUtils.smoothstep(progress, 0, 1);
    const storm = 1 - T.MathUtils.smoothstep(Math.abs(progress - 2), 0, 0.96);
    camera.position.x += still
      ? 0
      : px * 0.44 + Math.sin(elapsed * 0.31) * 0.095;
    camera.position.y += still
      ? 0
      : py * 0.14 + Math.sin(elapsed * 0.73) * 0.035;
    camera.position.z += mobile ? start * 7 : 0;
    camera.position.x +=
      stepOffset * 0.42 * (1 - Math.min(1, Math.abs(progress - 4)));
    camera.lookAt(target);
    const view = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const distance = mobile ? 8.5 : 8.8;
    title.visible = progress < 0.42;
    title.material.opacity = 1 - T.MathUtils.smoothstep(progress, 0.01, 0.37);
    title.scale.set(
      distance * view * camera.aspect * 0.934,
      distance * view * Math.min(0.335, 0.19 * camera.aspect + 0.037),
      1,
    );
    title.position.set(
      camera.position.x * start * (mobile ? 0.76 : 0.36),
      2.1 - (mobile ? 0.115 : 0.064) * distance,
      14 + (mobile ? 7 : 0) - distance,
    );
    title.rotation.x = 0.057;
    const ratio = Math.min(0.99, camera.aspect / 2.4);
    sky.repeat.set(ratio, 1);
    sky.offset.x =
      (1 - ratio) * 0.5 +
      (mobile ? 0.128 - ratio * 0.21 : 0) -
      camera.rotation.y * 0.21;
    sky.offset.y = -camera.rotation.x * 0.23;
    fog.density = 0.0155 + storm * 0.024;
    sun.intensity = 2.5 - 1.6 * storm;
    scene.backgroundIntensity = 1 - storm * 0.64;
    atmosphere(elapsed, storm);
    renderer.render(scene, camera);
  }
  function schedule() {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }
  function render(now: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    if (!dirty && now - last < 31) {
      schedule();
      return;
    }
    const dt = Math.min(0.085, (now - last) / 1000);
    last = now;
    dirty = false;
    if (!motion.matches) elapsed += dt;
    try {
      draw(dt);
    } catch (error) {
      console.error("[AkuTani] Render 3D", error);
      onFallback();
      return;
    }
    if (!motion.matches && desired < route.length - 1) schedule();
  }
  function refresh() {
    dirty = true;
    schedule();
  }
  function scroll() {
    const y = window.scrollY;
    let i = 0;
    while (i < anchors.length - 2 && y >= anchors[i + 1]) i++;
    desired =
      i +
      T.MathUtils.clamp(
        (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]),
        0,
        1,
      );
    refresh();
  }
  function measure() {
    anchors = sections.map((el) => el.offsetTop);
    scroll();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, lowPower ? 1.28 : 1.5),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measure();
  }
  function point(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    mx = event.clientX / window.innerWidth - 0.5;
    my = event.clientY / window.innerHeight - 0.5;
  }
  const observer = new ResizeObserver(measure);
  sections.forEach((el) => observer.observe(el));
  resize();
  progress = desired;
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("pointermove", point);
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  canvas.addEventListener("webglcontextlost", onFallback);
  return {
    setActiveStep(index: number) {
      step = index;
      refresh();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", point);
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
      canvas.removeEventListener("webglcontextlost", onFallback);
      scene.traverse((object) => {
        if (object instanceof T.InstancedMesh) object.dispose();
        if (object instanceof T.Mesh || object instanceof T.Sprite) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      [sky, glow, cloud, title.material.map].forEach((texture) =>
        texture?.dispose(),
      );
      renderer.dispose();
    },
  };
}
export type WorldController = ReturnType<typeof createLandingWorld>;
