import * as T from "three";
import { createBench } from "./bench";
import { createClimateState } from "./chapters";
import { createIsland } from "./island";
import { createScanStation } from "./scan";

export type Weather = "cerah" | "hujan" | "senja";

export function createLandingWorld(
  canvas: HTMLCanvasElement,
  onFallback: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const scene = new T.Scene();
  const sun = new T.DirectionalLight("#fff4dd", 2.42);
  sun.position.set(-7, 10, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 0.1,
    far: 24,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00025;
  const sky = new T.HemisphereLight("#f1faff", "#ffe9cd", 2);
  const island = createIsland();
  scene.add(sun, sky, island.group);

  const climate = createClimateState();
  let bench: ReturnType<typeof createBench> | undefined;
  let scan: ReturnType<typeof createScanStation> | undefined;
  let selected = 0,
    step = 0,
    angle = 0.59,
    targetAngle = 0.59,
    stepAngle = 0.5;
  let shadowReady = false;
  let weather: Weather = "cerah";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const panels = Array.from(
    canvas.parentElement!.querySelectorAll<HTMLElement>("[data-model]"),
  );
  const target = new T.Vector3();
  let time = 0,
    frame = 0,
    last = 0,
    dirty = true,
    disposed = false;

  // Each panel is a viewport into the same transparent canvas and WebGL context.
  function draw(panel: HTMLElement, rect: DOMRect, dt: number) {
    const model = panel.dataset.model;
    const { width, height, left, bottom } = rect;
    const mode =
      model === "climate" ? "hujan" : model === "farm" ? weather : "cerah";
    const wet = mode === "hujan",
      dusk = mode === "senja";
    sun.color.set(dusk ? "#ff9a4e" : wet ? "#c6dcff" : "#fff4dd");
    sun.intensity = wet ? 1.16 : dusk ? 2.16 : 2.52;
    sky.color.set(dusk ? "#d5a7c6" : wet ? "#aacaff" : "#f7fbff");
    sky.intensity = dusk ? 1.65 : 1.87;
    let span = 11.9,
      vertical = 10.16,
      pitch = 0.49,
      yaw = angle;
    target.set(0, 0.96, 0);
    if (model === "bench" || model === "scan") sun.intensity = 1.6;
    if (model === "bench") {
      if (!bench) {
        bench = createBench({ shadows: false, lowPower: width < 500 });
        bench.setSpecimen(selected);
        scene.add(bench.group);
      }
      target.set(4.3, 1.55, 2.4);
      yaw = -0.28;
      pitch = 0.28;
      span = 7.5;
      vertical = 5.15;
      bench.update(dt, time, climate);
    } else if (model === "scan") {
      if (!scan) {
        scan = createScanStation({ shadows: false });
        scene.add(scan.group);
      }
      target.set(-10.2, 1.56, 3.4);
      yaw = 0.43;
      pitch = 0.24;
      span = 6.5;
      vertical = 4.8;
      scan.update(dt, time, climate);
    } else {
      if (model === "steps") {
        yaw = stepAngle;
        pitch = 0.6;
      } else if (model === "climate") yaw = -0.59;
      if (!motion.matches) {
        yaw += 0.055 * Math.sin(time * 0.48);
        target.y += 0.065 * Math.sin(time * 1.17);
      }
      island.update(time, wet, yaw, dusk);
    }
    if (bench) bench.group.visible = model === "bench";
    if (scan) scan.group.visible = model === "scan";
    island.group.visible = model !== "bench" && model !== "scan";
    const unit = Math.max(span / width, vertical / height);
    camera.right = (width * unit) / 2;
    camera.left = -camera.right;
    camera.top = (height * unit) / 2;
    camera.bottom = -camera.top;
    camera.position
      .setFromSphericalCoords(22, Math.PI / 2 - pitch, yaw)
      .add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    const y = canvas.clientHeight - bottom;
    renderer.setViewport(left, y, width, height);
    renderer.setScissor(left, y, width, height);
    if (island.group.visible && !shadowReady) {
      renderer.shadowMap.needsUpdate = true;
      shadowReady = true;
    }
    renderer.render(scene, camera);
  }

  function render(now: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    const still = motion.matches;
    const dt = still ? 10 : Math.min(0.08, (now - last) / 1000);
    if (!dirty && now - last < 32) {
      schedule();
      return;
    }
    dirty = false;
    last = now;
    if (!still) time += dt;
    angle = T.MathUtils.damp(angle, targetAngle, 14, dt);
    stepAngle = T.MathUtils.damp(
      stepAngle,
      [0.5, -0.57, -1.34, 0.95][step],
      5,
      dt,
    );
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    let visible = false;
    for (const panel of panels) {
      const rect = panel.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        rect.bottom <= 0 ||
        rect.top >= canvas.clientHeight
      )
        continue;
      visible = true;
      draw(panel, rect, dt);
    }
    if (visible && !still) schedule();
  }
  function schedule() {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }
  function refresh() {
    dirty = true;
    schedule();
  }
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    refresh();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  motion.addEventListener("change", refresh);
  window.addEventListener("scroll", refresh, { passive: true });
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("webglcontextlost", onFallback);
  return {
    setWeather(value: Weather) {
      weather = value;
      refresh();
    },
    rotate(radians: number) {
      targetAngle += radians;
      refresh();
    },
    setSpecimen(index: number) {
      selected = index;
      bench?.setSpecimen(index);
      refresh();
    },
    setActiveStep(index: number) {
      step = index;
      refresh();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", refresh);
      window.removeEventListener("scroll", refresh);
      document.removeEventListener("visibilitychange", refresh);
      canvas.removeEventListener("webglcontextlost", onFallback);
      cancelAnimationFrame(frame);
      const materials = new Set<T.Material>(),
        textures = new Set<T.Texture>();
      scene.traverse((object) => {
        if (object instanceof T.InstancedMesh) object.dispose();
        if (!(
          object instanceof T.Mesh ||
          object instanceof T.Sprite ||
          object instanceof T.Line
        ))
          return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          materials.add(material);
          for (const value of Object.values(material))
            if (value instanceof T.Texture) textures.add(value);
        }
      });
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
export type WorldController = ReturnType<typeof createLandingWorld>;
