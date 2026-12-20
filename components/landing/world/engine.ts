import * as T from "three";
import { createValley } from "./valley";
import { dawn, lettering } from "./dawn";
import { makeCloudTexture, mulberry32 } from "./textures";

// Stops along the same path, indexed by the content sections in the DOM.
const route = [
  [0, 2.32, 14, 0, -2.25, -12],
  [-2.4, 2.15, 9.45, 1.1, 0.4, -1],
  [4.7, 6.6, 6, -1.5, -0.3, -12],
  [1.1, 1.55, 3.1, -2.9, 0.5, -5],
  [-1.7, 2.24, 0.5, 1, 0, -12],
  [0, 6.1, -4, 0, 1, -25],
  [0, 6.4, -6, 0, 1, -25],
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
  // Rain moves on the GPU. The position buffer stays fixed between frames.
  const rainTime = { value: 0 };
  const drops = new Float32Array((lowPower ? 150 : 300) * 6);
  for (let i = 0; i < drops.length; i += 6) {
    const x = random() * 30 - 15;
    const y = random() * 12;
    const z = 14 - random() * 28;
    drops.set([x, y, z, x - 0.04, y + 0.21, z], i);
  }
  const rainGeometry = new T.BufferGeometry();
  rainGeometry.setAttribute("position", new T.BufferAttribute(drops, 3));
  const rainMaterial = new T.LineBasicMaterial({
    color: "#d8ece2",
    transparent: true,
    depthWrite: false,
  });
  rainMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uRainTime = rainTime;
    shader.vertexShader =
      "uniform float uRainTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
          #include <begin_vertex>
          // Wrap both endpoints together to avoid a streak across the sky.
          float tip = float(gl_VertexID % 2) * 0.21;
          transformed.y = mod(position.y - tip - uRainTime * 9.0, 12.0) + tip;
          transformed.x += sin(uRainTime);
        `,
      );
  };
  const rain = new T.LineSegments(rainGeometry, rainMaterial);
  scene.add(rain);
  function atmosphere(time: number, storm: number) {
    valley.update(time);
    mist.forEach(({ sprite, x }, i) => {
      sprite.position.x = x + Math.sin(time * 0.15 + i) * 2.4;
      sprite.material.opacity = 0.081 + storm * 0.2;
    });
    rain.visible = storm > 0.01;
    rain.material.opacity = storm * 0.38;
    rainTime.value = time;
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
      : (px * 0.32 + Math.sin(elapsed * 0.31) * 0.065) * (1 - start * 0.53);
    camera.position.y += still
      ? 0
      : py * 0.14 + Math.sin(elapsed * 0.73) * 0.035;
    if (mobile) {
      const offset = start * (1.02 - 0.52 * (camera.aspect - 0.45));
      camera.position.z +=
        start * Math.max(1.35, 2.25 + (0.45 - camera.aspect) * 6);
      camera.position.x += offset;
      target.x += offset;
    }
    // Keep the farmer and the end of the hoe in view on square screens.
    if (!mobile) {
      const offset =
        start * (1 - T.MathUtils.smoothstep(camera.aspect, 1.03, 1.62)) * 0.55;
      camera.position.x += offset;
      target.x += offset;
    }
    if (camera.aspect > 1.85) {
      const offset = start * (camera.aspect - 1.85) * 0.74;
      camera.position.x -= offset;
      target.x -= offset;
    }
    camera.position.x +=
      stepOffset * 0.42 * (1 - Math.min(1, Math.abs(progress - 4)));
    camera.lookAt(target);
    const view = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const distance = mobile ? 1.5 : 5.35;
    title.visible = progress < 0.36;
    title.material.opacity = 1 - T.MathUtils.smoothstep(progress, 0.01, 0.33);
    const width = mobile ? 0.91 : 0.517;
    title.scale.set(
      distance * view * camera.aspect * width,
      distance * view * Math.min(0.21, 0.19 * width * camera.aspect + 0.024),
      1,
    );
    title.position.set(
      mobile ? 0 : -0.193 * camera.aspect * distance * view,
      -distance * view * (mobile ? 0.202 : 0.173),
      -distance,
    );
    title.position.applyQuaternion(camera.quaternion).add(camera.position);
    title.quaternion.copy(camera.quaternion);
    const ratio = Math.min(0.99, camera.aspect / 2.4);
    sky.repeat.set(ratio, 1);
    sky.offset.x =
      (1 - ratio) * 0.5 +
      (mobile ? 0.128 - ratio * 0.21 : 0) -
      camera.rotation.y * 0.21;
    sky.offset.y = camera.rotation.x * 0.53;
    fog.density = 0.019 + storm * 0.024;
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
        if (
          object instanceof T.Mesh ||
          object instanceof T.Sprite ||
          object instanceof T.Line
        ) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      [sky, cloud, valley.shadowMap, title.material.map].forEach((texture) =>
        texture?.dispose(),
      );
      renderer.dispose();
    },
  };
}
export type WorldController = ReturnType<typeof createLandingWorld>;
