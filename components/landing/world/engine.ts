import * as THREE from "three";
import { createBench } from "./bench";
import {
  CAMERA_WAYPOINTS,
  createClimateState,
  sampleClimate,
  type ClimateState,
} from "./chapters";
import { createField } from "./field";
import { createInstruments } from "./instruments";
import { createScanStation } from "./scan";
import { createSky } from "./sky";

export type WorldController = {
  setSpecimen: (index: number) => void;
  setActiveStep: (index: number) => void;
  dispose: () => void;
};

export type WorldCallbacks = {
  onProgress?: (ratio: number) => void;
  onReady?: () => void;
  onFallback?: () => void;
  onChapterChange?: (chapter: number) => void;
};

type LiveFrame = {
  el: HTMLElement;
  hoverEl: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  camera: THREE.PerspectiveCamera;
  basePos: THREE.Vector3;
  target: THREE.Vector3;
  push: number;
  want: number;
  rt: THREE.WebGLRenderTarget | null;
  buffer: Uint8Array | null;
  imageData: ImageData | null;
  onEnter: () => void;
  onLeave: () => void;
};

const noop = () => {};
const NOOP_CONTROLLER: WorldController = {
  setSpecimen: noop,
  setActiveStep: noop,
  dispose: noop,
};

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

export async function createLandingWorld(
  canvas: HTMLCanvasElement,
  callbacks: WorldCallbacks = {},
): Promise<WorldController> {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const lowPower =
    window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    callbacks.onFallback?.();
    return NOOP_CONTROLLER;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2("#e4ede1", 0.0072);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(
    CAMERA_WAYPOINTS[0].fov,
    1,
    0.1,
    420,
  );

  const hemi = new THREE.HemisphereLight("#cfe6f5", "#6e7e4f", 1.0);
  scene.add(hemi);

  const lightTarget = new THREE.Vector3(-1, 0, -4);
  const sunLight = new THREE.DirectionalLight("#fff4d6", 2.7);
  sunLight.target.position.copy(lightTarget);
  scene.add(sunLight);
  scene.add(sunLight.target);
  if (!lowPower) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 130;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 24;
    sunLight.shadow.camera.bottom = -24;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }

  let width = document.documentElement.clientWidth || window.innerWidth;
  let height = window.innerHeight;
  const applySize = () => {
    width = document.documentElement.clientWidth || window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      lowPower ? 1.25 : 1.75,
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  applySize();

  callbacks.onProgress?.(0.12);
  await nextFrame();

  const field = createField({ lowPower });
  scene.add(field.group);
  const sky = createSky({ lowPower });
  scene.add(sky.group);

  callbacks.onProgress?.(0.42);
  await nextFrame();

  const bench = createBench({ shadows: !lowPower, lowPower });
  scene.add(bench.group);
  const instruments = createInstruments({ shadows: !lowPower });
  scene.add(instruments.group);
  const scan = createScanStation({ shadows: !lowPower });
  scene.add(scan.group);

  callbacks.onProgress?.(0.7);
  await nextFrame();

  const waypointCount = CAMERA_WAYPOINTS.length;
  const curveP = new THREE.CatmullRomCurve3(
    CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.p)),
    false,
    "catmullrom",
    0.42,
  );
  const curveT = new THREE.CatmullRomCurve3(
    CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.t)),
    false,
    "catmullrom",
    0.42,
  );

  const pointer = {
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    fine: window.matchMedia("(pointer: fine)").matches,
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!pointer.fine) return;
    pointer.tx = (event.clientX / Math.max(1, width)) * 2 - 1;
    pointer.ty = (event.clientY / Math.max(1, height)) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const climate = createClimateState();
  const tempP = new THREE.Vector3();
  const tempT = new THREE.Vector3();
  const tempDir = new THREE.Vector3();

  const applyCamera = (progress: number) => {
    const maxIndex = waypointCount - 1;
    const u = THREE.MathUtils.clamp(progress / maxIndex, 0, 1);
    curveP.getPoint(u, tempP);
    curveT.getPoint(u, tempT);
    const index = Math.min(Math.floor(progress), maxIndex - 1);
    const fraction = THREE.MathUtils.clamp(progress - index, 0, 1);
    let fov = THREE.MathUtils.lerp(
      CAMERA_WAYPOINTS[index].fov,
      CAMERA_WAYPOINTS[index + 1].fov,
      fraction,
    );

    const aspectFactor = THREE.MathUtils.clamp(
      (1.55 - width / height) / 1.05,
      0,
      1,
    );
    if (aspectFactor > 0) {
      tempDir.subVectors(tempP, tempT).normalize();
      tempP.addScaledVector(tempDir, aspectFactor * 4.4);
      tempP.y += aspectFactor * 0.85;
      fov *= 1 + aspectFactor * 0.25;
    }

    if (!reducedMotion && pointer.fine) {
      const par = 1 - THREE.MathUtils.smoothstep(progress, 0, 1.6) * 0.55;
      tempP.x += pointer.x * 0.42 * par;
      tempP.y += pointer.y * 0.22 * par;
      tempT.x -= pointer.x * 0.14 * par;
      tempT.y += pointer.y * 0.08 * par;
    }

    camera.position.copy(tempP);
    camera.lookAt(tempT);
    if (Math.abs(camera.fov - fov) > 0.001) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  };

  const applyClimate = (state: ClimateState) => {
    fog.color.copy(state.fogColor);
    fog.density = state.fogDensity;
    renderer.toneMappingExposure = state.exposure;
    renderer.setClearColor(state.fogColor, 1);

    hemi.color.copy(state.hemiSky);
    hemi.groundColor.copy(state.hemiGround);
    hemi.intensity = state.hemiIntensity;

    sunLight.color.copy(state.sunColor);
    sunLight.intensity = state.sunIntensity;
    sunLight.position.copy(lightTarget).addScaledVector(state.sunDir, 62);
    sunLight.target.updateMatrixWorld();
  };

  let anchors: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - vh,
    );
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-world-waypoint]"),
    ).sort(
      (a, b) =>
        Number(a.dataset.worldWaypoint) - Number(b.dataset.worldWaypoint),
    );
    const result: number[] = [];
    for (let i = 0; i < waypointCount; i += 1) {
      if (i === 0) {
        result.push(0);
        continue;
      }
      const el = elements.find(
        (node) => Number(node.dataset.worldWaypoint) === i,
      );
      if (!el) {
        result.push(result[i - 1] ?? 0);
        continue;
      }
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      result.push(THREE.MathUtils.clamp(top, 0, maxScroll));
    }
    for (let i = 1; i < result.length; i += 1) {
      result[i] = Math.max(result[i], result[i - 1] + 1);
    }
    anchors = result;
  };

  const progressFor = (y: number): number => {
    if (anchors.length === 0) return 0;
    if (y <= anchors[0]) return 0;
    for (let i = 0; i < anchors.length - 1; i += 1) {
      if (y <= anchors[i + 1]) {
        const span = anchors[i + 1] - anchors[i] || 1;
        return i + (y - anchors[i]) / span;
      }
    }
    return anchors.length - 1;
  };

  measure();

  const params = new URLSearchParams(window.location.search);
  const shotRaw = params.get("shot");
  const shot =
    shotRaw !== null
      ? THREE.MathUtils.clamp(parseInt(shotRaw, 10) || 0, 0, waypointCount - 1)
      : null;
  if (shot !== null && anchors[shot] !== undefined) {
    window.scrollTo(0, anchors[shot]);
  }

  const liveFrames: LiveFrame[] = [];
  const frontDir = new THREE.Vector3(-0.408, 0, 0.913).normalize();
  const rightDir = new THREE.Vector3(0.913, 0, 0.408).normalize();
  const sideOffsets = [-0.17, 0.05, 0.18];
  const frameElements = Array.from(
    document.querySelectorAll<HTMLElement>("[data-live-view]"),
  );
  for (
    let i = 0;
    i < frameElements.length && i < bench.specimenAnchors.length;
    i += 1
  ) {
    const el = frameElements[i];
    const liveCanvas = el.querySelector<HTMLCanvasElement>("[data-live-canvas]");
    if (!liveCanvas) continue;
    const ctx = liveCanvas.getContext("2d");
    if (!ctx) continue;
    const anchor = bench.specimenAnchors[i];
    const basePos = anchor
      .clone()
      .addScaledVector(frontDir, 1.52)
      .add(new THREE.Vector3(0, 0.12, 0))
      .addScaledVector(rightDir, sideOffsets[i] ?? 0);
    const target = anchor.clone();
    const miniCam = new THREE.PerspectiveCamera(30, 4 / 3, 0.08, 260);
    miniCam.position.copy(basePos);
    miniCam.lookAt(target);
    const hoverEl = el.closest<HTMLElement>("[data-live-card]") ?? el;
    const frame: LiveFrame = {
      el,
      hoverEl,
      canvas: liveCanvas,
      ctx,
      camera: miniCam,
      basePos,
      target,
      push: 0,
      want: 0,
      rt: null,
      buffer: null,
      imageData: null,
      onEnter: () => {
        frame.want = 1;
      },
      onLeave: () => {
        frame.want = 0;
      },
    };
    hoverEl.addEventListener("mouseenter", frame.onEnter);
    hoverEl.addEventListener("mouseleave", frame.onLeave);
    liveFrames.push(frame);
  }

  const renderLiveFrames = (forceAll: boolean) => {
    if (liveFrames.length === 0) return;
    const vw = width;
    const vh = height;
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
    const maxWidth = lowPower ? 320 : 480;
    for (const frame of liveFrames) {
      const rect = frame.el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) continue;
      if (
        !forceAll &&
        (rect.right <= 0 || rect.bottom <= 0 || rect.left >= vw || rect.top >= vh)
      ) {
        continue;
      }
      const cw = Math.max(
        160,
        Math.min(maxWidth, Math.round(rect.width * dpr)),
      );
      const ch = Math.max(90, Math.round(cw * (rect.height / rect.width)));
      if (frame.canvas.width !== cw || frame.canvas.height !== ch) {
        frame.canvas.width = cw;
        frame.canvas.height = ch;
        if (!frame.rt) {
          frame.rt = new THREE.WebGLRenderTarget(cw, ch, {
            depthBuffer: true,
            stencilBuffer: false,
            samples: 0,
          });
          frame.rt.texture.colorSpace = THREE.SRGBColorSpace;
          frame.rt.texture.minFilter = THREE.LinearFilter;
          frame.rt.texture.magFilter = THREE.LinearFilter;
          frame.rt.texture.generateMipmaps = false;
        } else {
          frame.rt.setSize(cw, ch);
        }
        frame.buffer = new Uint8Array(cw * ch * 4);
        frame.imageData = frame.ctx.createImageData(cw, ch);
      }
      if (!frame.rt || !frame.buffer || !frame.imageData) continue;

      const cam = frame.camera;
      cam.position.copy(frame.basePos);
      cam.position.lerp(frame.target, frame.push * 0.13);
      cam.lookAt(frame.target);
      cam.aspect = cw / ch;
      cam.updateProjectionMatrix();

      const previousTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(frame.rt);
      renderer.render(scene, cam);
      renderer.readRenderTargetPixels(frame.rt, 0, 0, cw, ch, frame.buffer);
      renderer.setRenderTarget(previousTarget);

      const rowSize = cw * 4;
      const dst = frame.imageData.data;
      for (let y = 0; y < ch; y += 1) {
        const srcStart = (ch - 1 - y) * rowSize;
        dst.set(frame.buffer.subarray(srcStart, srcStart + rowSize), y * rowSize);
      }
      frame.ctx.putImageData(frame.imageData, 0, 0);
    }
  };

  let lastChapter = -1;
  const reportChapter = (progress: number) => {
    const chapter = THREE.MathUtils.clamp(
      Math.round(progress),
      0,
      waypointCount - 1,
    );
    if (chapter !== lastChapter) {
      lastChapter = chapter;
      callbacks.onChapterChange?.(chapter);
    }
  };

  const renderStatic = () => {
    const progress = 5;
    sampleClimate(progress, climate);
    applyClimate(climate);
    applyCamera(progress);
    field.update(0, 0, climate);
    sky.update(0, 0, climate);
    bench.update(10, 0, climate);
    instruments.update(10, 0, climate);
    scan.update(10, 0, climate);
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    renderLiveFrames(true);
    reportChapter(progressFor(window.scrollY));
  };

  let smoothProgress = progressFor(window.scrollY);
  let currentTime = 0;
  let lastNow = performance.now();
  let raf = 0;
  let running = true;
  let disposed = false;
  let liveTick = 0;

  const update = (dt: number, time: number) => {
    const raw = progressFor(window.scrollY);
    smoothProgress += (raw - smoothProgress) * (1 - Math.exp(-dt * 5.5));
    if (Math.abs(raw - smoothProgress) < 0.0004) smoothProgress = raw;

    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 4));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 4));
    for (const frame of liveFrames) {
      frame.push += (frame.want - frame.push) * (1 - Math.exp(-dt * 8));
    }

    sampleClimate(smoothProgress, climate);
    applyClimate(climate);
    applyCamera(smoothProgress);

    field.update(dt, time, climate);
    sky.update(dt, time, climate);
    bench.update(dt, time, climate);
    instruments.update(dt, time, climate);
    scan.update(dt, time, climate);

    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, 0, width, height);
    renderer.render(scene, camera);
    liveTick += 1;
    if (liveTick % (lowPower ? 3 : 2) === 0) {
      renderLiveFrames(false);
    }
    reportChapter(smoothProgress);
  };

  const frame = (now: number) => {
    if (!running || disposed || reducedMotion) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    currentTime += dt;
    update(dt, currentTime);
  };

  const handleResize = () => {
    applySize();
    measure();
    if (reducedMotion) {
      renderStatic();
    }
  };
  const handleScroll = () => {
    if (reducedMotion) reportChapter(progressFor(window.scrollY));
  };
  const handleVisibility = () => {
    if (reducedMotion) return;
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running && !disposed) {
      running = true;
      lastNow = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);

  const settleTimers = [
    window.setTimeout(() => {
      measure();
      if (shot !== null && anchors[shot] !== undefined) {
        window.scrollTo(0, anchors[shot]);
      }
    }, 420),
    window.setTimeout(() => {
      measure();
      if (shot !== null && anchors[shot] !== undefined) {
        window.scrollTo(0, anchors[shot]);
      }
    }, 1100),
  ];

  if (shot !== null) smoothProgress = shot;
  sampleClimate(smoothProgress, climate);
  applyClimate(climate);
  applyCamera(smoothProgress);
  field.update(0, 0, climate);
  sky.update(0, 0, climate);
  bench.update(0, 0, climate);
  instruments.update(0, 0, climate);
  scan.update(0, 0, climate);
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
  renderLiveFrames(true);
  reportChapter(smoothProgress);

  callbacks.onProgress?.(0.94);
  await nextFrame();

  if (reducedMotion) {
    renderStatic();
  } else {
    lastNow = performance.now();
    raf = requestAnimationFrame(frame);
  }

  callbacks.onProgress?.(1);
  callbacks.onReady?.();

  return {
    setSpecimen(index: number) {
      bench.setSpecimen(index);
      if (reducedMotion) renderStatic();
    },
    setActiveStep(index: number) {
      instruments.setActiveStep(index);
      if (reducedMotion) renderStatic();
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      settleTimers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      for (const frameItem of liveFrames) {
        frameItem.hoverEl.removeEventListener("mouseenter", frameItem.onEnter);
        frameItem.hoverEl.removeEventListener("mouseleave", frameItem.onLeave);
        frameItem.rt?.dispose();
      }
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material;
        if (!material) return;
        const list = Array.isArray(material) ? material : [material];
        for (const item of list) {
          materials.add(item);
          for (const value of Object.values(item)) {
            if (value instanceof THREE.Texture) textures.add(value);
          }
        }
      });
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    },
  };
}
