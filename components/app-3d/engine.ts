import * as THREE from "three";
import gsap from "gsap";
import { createBench } from "@/components/landing/world/bench";
import {
  createClimateState,
  type ClimateState,
} from "@/components/landing/world/chapters";
import { createFarmers } from "@/components/landing/world/farmers";
import { createField } from "@/components/landing/world/field";
import { createInstruments } from "@/components/landing/world/instruments";
import { createScanStation } from "@/components/landing/world/scan";
import { createSky } from "@/components/landing/world/sky";
import { applyAtmosphere, type AtmosphereInput } from "./climate";
import { createPlotScene } from "./plot";
import { createSpecimenStudio, type SpecimenTone } from "./specimen";

export type AppStageVariant =
  | "home"
  | "catalog"
  | "history"
  | "scan"
  | "specimen"
  | "plot";

export type SpecimenInput = {
  name: string;
  tone: SpecimenTone;
};

export type AppStageCallbacks = {
  onReady?: () => void;
  onFallback?: () => void;
};

export type AppStageOptions = {
  variant: AppStageVariant;
  atmosphere?: AtmosphereInput;
  specimenIndex?: number;
  specimen?: SpecimenInput;
  scanning?: boolean;
  plotLines?: string[];
  callbacks?: AppStageCallbacks;
};

export type AppStageController = {
  setAtmosphere: (input: AtmosphereInput) => void;
  setSpecimenIndex: (index: number) => void;
  setSpecimen: (input: SpecimenInput | null) => void;
  setScanning: (on: boolean) => void;
  setPlotLines: (lines: string[]) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

const noop = () => {};

const NOOP_CONTROLLER: AppStageController = {
  setAtmosphere: noop,
  setSpecimenIndex: noop,
  setSpecimen: noop,
  setScanning: noop,
  setPlotLines: noop,
  setActive: noop,
  dispose: noop,
};

type CameraRig = {
  target: [number, number, number];
  offset: [number, number, number];
  fov: number;
  yawLimit: number;
  fitRef: number;
  autoYaw: number;
  freeYaw: boolean;
};

const RIGS: Record<AppStageVariant, CameraRig> = {
  home: {
    target: [-1.1, 1.75, -1.6],
    offset: [0.7, 2.7, 13.6],
    fov: 38,
    yawLimit: 0.62,
    fitRef: 2.2,
    autoYaw: 0.03,
    freeYaw: false,
  },
  catalog: {
    target: [-0.8, 1.6, -2.0],
    offset: [1.1, 3.0, 15.0],
    fov: 39,
    yawLimit: 0.55,
    fitRef: 2.0,
    autoYaw: 0.035,
    freeYaw: false,
  },
  history: {
    target: [-4.8, 1.45, 1.1],
    offset: [1.6, 2.4, 9.2],
    fov: 38,
    yawLimit: 0.55,
    fitRef: 2.9,
    autoYaw: 0.03,
    freeYaw: false,
  },
  scan: {
    target: [-10.05, 1.72, 3.42],
    offset: [2.55, 1.2, 3.95],
    fov: 35,
    yawLimit: 0.65,
    fitRef: 1.6,
    autoYaw: 0.04,
    freeYaw: false,
  },
  plot: {
    target: [0, 1.15, 0.2],
    offset: [0.6, 3.2, 10.2],
    fov: 36,
    yawLimit: 1.05,
    fitRef: 2.2,
    autoYaw: 0.035,
    freeYaw: false,
  },
  specimen: {
    target: [0, 1.45, 0],
    offset: [0, 1.85, 7.1],
    fov: 34,
    yawLimit: Math.PI,
    fitRef: 1.3,
    autoYaw: 0.16,
    freeYaw: true,
  },
};

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => resolve());
    } else {
      window.setTimeout(resolve, 16);
    }
  });
}

export async function createAppStage(
  canvas: HTMLCanvasElement,
  options: AppStageOptions,
): Promise<AppStageController> {
  const { variant } = options;
  const callbacks = options.callbacks ?? {};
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

  const isSpecimen = variant === "specimen";
  const shadowsEnabled =
    !lowPower &&
    (variant === "home" ||
      variant === "catalog" ||
      variant === "plot" ||
      variant === "specimen");
  renderer.shadowMap.enabled = shadowsEnabled;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  let fog: THREE.FogExp2 | null = null;
  if (isSpecimen) {
    scene.background = new THREE.Color("#0c120f");
    scene.fog = new THREE.FogExp2("#0c120f", 0.042);
  } else {
    fog = new THREE.FogExp2("#e4ede1", 0.0072);
    scene.fog = fog;
  }

  const rig = RIGS[variant];
  const camera = new THREE.PerspectiveCamera(rig.fov, 1, 0.1, 420);
  const rigTarget = new THREE.Vector3(...rig.target);
  const rigOffset = new THREE.Vector3(...rig.offset);
  const baseSpherical = new THREE.Spherical().setFromVector3(rigOffset);

  const container = canvas.parentElement ?? canvas;
  let width = Math.max(1, container.clientWidth || window.innerWidth);
  let height = Math.max(1, container.clientHeight || window.innerHeight);

  const applySize = () => {
    const nextWidth = Math.max(1, container.clientWidth);
    const nextHeight = Math.max(1, container.clientHeight);
    width = nextWidth;
    height = nextHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.15 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(nextWidth, nextHeight, false);
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
  };
  applySize();

  await nextFrame();

  const climate = createClimateState();
  let hemi: THREE.HemisphereLight | null = null;
  let sunLight: THREE.DirectionalLight | null = null;
  const lightTarget = new THREE.Vector3();

  if (!isSpecimen) {
    hemi = new THREE.HemisphereLight("#cfe6f5", "#6e7e4f", 1.0);
    scene.add(hemi);

    if (variant === "scan" || variant === "history") {
      lightTarget.set(-7, 1.4, 1.5);
    } else if (variant === "plot") {
      lightTarget.set(0, 1, -1);
    } else {
      lightTarget.set(-1, 0, -4);
    }

    sunLight = new THREE.DirectionalLight("#fff4d6", 2.7);
    sunLight.target.position.copy(lightTarget);
    scene.add(sunLight, sunLight.target);

    if (shadowsEnabled) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 105;
      const span =
        variant === "plot" ? 13 : variant === "home" || variant === "catalog" ? 17 : 10;
      sunLight.shadow.camera.left = -span;
      sunLight.shadow.camera.right = span;
      sunLight.shadow.camera.top = span;
      sunLight.shadow.camera.bottom = -span;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.025;
      sunLight.shadow.camera.updateProjectionMatrix();
    }
  }

  let sky: ReturnType<typeof createSky> | null = null;
  let field: ReturnType<typeof createField> | null = null;
  let bench: ReturnType<typeof createBench> | null = null;
  let instruments: ReturnType<typeof createInstruments> | null = null;
  let scanStation: ReturnType<typeof createScanStation> | null = null;
  let farmers: ReturnType<typeof createFarmers> | null = null;
  let plot: ReturnType<typeof createPlotScene> | null = null;
  let specimenStudio: ReturnType<typeof createSpecimenStudio> | null = null;

  const addSky = () => {
    sky = createSky({ lowPower });
    scene.add(sky.group);
  };
  const addField = () => {
    field = createField({ lowPower });
    scene.add(field.group);
  };
  const addBench = () => {
    bench = createBench({ shadows: shadowsEnabled, lowPower });
    scene.add(bench.group);
    if (typeof options.specimenIndex === "number") {
      bench.setSpecimen(options.specimenIndex);
    }
  };
  const addInstruments = () => {
    instruments = createInstruments({ shadows: shadowsEnabled });
    scene.add(instruments.group);
  };
  const addScanStation = () => {
    scanStation = createScanStation({ shadows: shadowsEnabled });
    scene.add(scanStation.group);
  };
  const addFarmers = () => {
    farmers = createFarmers({ shadows: shadowsEnabled });
    scene.add(farmers.group);
  };

  if (variant === "home") {
    addSky();
    addField();
    addBench();
    addInstruments();
    addFarmers();
  } else if (variant === "catalog") {
    addSky();
    addField();
    addBench();
    addInstruments();
  } else if (variant === "history") {
    addSky();
    addField();
    addBench();
    addScanStation();
  } else if (variant === "scan") {
    addSky();
    addField();
    addScanStation();
  } else if (variant === "plot") {
    addSky();
    plot = createPlotScene({ lowPower });
    scene.add(plot.group);
    plot.setLines(options.plotLines ?? []);
  } else {
    specimenStudio = createSpecimenStudio({ lowPower });
    scene.add(specimenStudio.group);
    const initialSpecimen = options.specimen ?? {
      name: "default",
      tone: "good" as SpecimenTone,
    };
    specimenStudio.setPlant(initialSpecimen.name, initialSpecimen.tone);
  }

  let scanning = Boolean(options.scanning);
  let scanClock = 0;
  let atmosphere: AtmosphereInput = { ...(options.atmosphere ?? {}) };
  let hasExplicitHour = typeof atmosphere.hour === "number";

  const applyClimate = (state: ClimateState) => {
    if (isSpecimen) return;
    if (fog) {
      fog.color.copy(state.fogColor);
      fog.density = state.fogDensity;
    }
    renderer.toneMappingExposure = state.exposure;
    renderer.setClearColor(state.fogColor, 1);
    if (hemi) {
      hemi.color.copy(state.hemiSky);
      hemi.groundColor.copy(state.hemiGround);
      hemi.intensity = state.hemiIntensity;
    }
    if (sunLight) {
      sunLight.color.copy(state.sunColor);
      sunLight.intensity = state.sunIntensity;
      sunLight.position
        .copy(lightTarget)
        .addScaledVector(state.sunDir, 62);
      sunLight.target.updateMatrixWorld();
    }
  };

  const refreshClimate = () => {
    if (isSpecimen) return;
    applyAtmosphere(atmosphere, climate);
    applyClimate(climate);
  };
  refreshClimate();
  if (isSpecimen) renderer.toneMappingExposure = 1.05;

  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let dragging = false;
  let pointerId: number | null = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let orbitIdle = 0;
  let clock = 0;
  let disposed = false;
  let active = true;
  let raf = 0;
  let lastNow = performance.now();
  const intro = { yaw: 0, zoom: 1, lift: 0 };
  let introTween: gsap.core.Tween | null = null;

  if (!reducedMotion) {
    intro.yaw = rig.freeYaw ? -0.75 : -0.22;
    intro.zoom = rig.freeYaw ? 1.2 : 1.12;
    intro.lift = rig.freeYaw ? 0.4 : 0.16;
    introTween = gsap.to(intro, {
      yaw: 0,
      zoom: 1,
      lift: 0,
      duration: rig.freeYaw ? 1.5 : 1.7,
      ease: "power3.out",
    });
  }

  const updateCamera = (dt: number, time: number) => {
    if (!dragging) {
      orbitIdle += dt;
      if (rig.freeYaw) {
        if (!reducedMotion) {
          targetYaw += dt * rig.autoYaw;
          if (targetYaw > Math.PI) targetYaw -= Math.PI * 2;
          if (targetYaw < -Math.PI) targetYaw += Math.PI * 2;
        }
      } else if (orbitIdle > 1.4) {
        const spring = Math.exp(-dt * 0.16);
        targetYaw *= spring;
        targetPitch *= spring;
      }
    }
    const damp = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    const diffYaw = Math.atan2(
      Math.sin(targetYaw - yaw),
      Math.cos(targetYaw - yaw),
    );
    yaw += diffYaw * damp;
    pitch += (targetPitch - pitch) * damp;
    const aspect = width / height;
    const fit = Math.max(1, rig.fitRef / Math.max(0.5, aspect));
    const radius = baseSpherical.radius * fit * intro.zoom;
    const idle =
      rig.freeYaw || reducedMotion
        ? 0
        : Math.sin(time * 0.16) * rig.autoYaw;
    const theta = baseSpherical.theta + yaw + idle + intro.yaw;
    const phi = THREE.MathUtils.clamp(baseSpherical.phi + pitch, 0.34, 1.48);
    const sinPhi = Math.sin(phi);
    camera.position.set(
      rigTarget.x + radius * sinPhi * Math.sin(theta),
      rigTarget.y + radius * Math.cos(phi) + intro.lift,
      rigTarget.z + radius * sinPhi * Math.cos(theta),
    );
    camera.lookAt(rigTarget);
  };

  const stepScene = (dt: number) => {
    clock += dt;
    if (isSpecimen) {
      if (specimenStudio) specimenStudio.update(dt, clock);
      return;
    }
    if (sky) sky.update(dt, clock, climate);
    if (field) field.update(dt, clock, climate);
    if (bench) bench.update(dt, clock, climate);
    if (instruments) instruments.update(dt, clock, climate);
    if (farmers) farmers.update(dt, clock, climate);
    if (plot) plot.update(dt, clock, climate);
    if (scanStation) {
      scanClock += dt * (scanning ? 3.2 : 0.55);
      scanStation.update(dt, scanClock, climate);
    }
  };

  const shouldRun = () =>
    !disposed && active && !document.hidden && !reducedMotion;

  const renderNow = () => {
    renderer.render(scene, camera);
  };

  const refreshIfIdle = () => {
    if (disposed || !reducedMotion) return;
    updateCamera(0, clock);
    stepScene(0);
    renderNow();
  };

  updateCamera(0, 0);
  stepScene(0);
  renderNow();

  const handleResize = () => {
    applySize();
    if (reducedMotion) {
      updateCamera(0, clock);
      renderNow();
    }
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
  } else {
    window.addEventListener("resize", handleResize, { passive: true });
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    orbitIdle = 0;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      void 0;
    }
    canvas.style.cursor = "grabbing";
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== pointerId) return;
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    orbitIdle = 0;
    targetYaw -= dx * 0.0038;
    targetPitch = THREE.MathUtils.clamp(
      targetPitch + dy * 0.0026,
      -0.34,
      0.44,
    );
    if (rig.freeYaw) {
      if (targetYaw > Math.PI) targetYaw -= Math.PI * 2;
      if (targetYaw < -Math.PI) targetYaw += Math.PI * 2;
    } else {
      targetYaw = THREE.MathUtils.clamp(
        targetYaw,
        -rig.yawLimit,
        rig.yawLimit,
      );
    }
    if (reducedMotion) refreshIfIdle();
  };

  const endPointer = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    try {
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    } catch {
      void 0;
    }
    canvas.style.cursor = "grab";
  };

  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  const frame = (now: number) => {
    if (!shouldRun()) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    updateCamera(dt, clock);
    stepScene(dt);
    renderNow();
  };

  const schedule = () => {
    if (raf || !shouldRun()) return;
    lastNow = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const handleVisibility = () => {
    if (document.hidden) stop();
    else schedule();
  };
  document.addEventListener("visibilitychange", handleVisibility);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    callbacks.onFallback?.();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);

  const hourTimer = window.setInterval(() => {
    if (hasExplicitHour || disposed) return;
    applyAtmosphere(atmosphere, climate);
    applyClimate(climate);
    refreshIfIdle();
  }, 300000);

  const controller: AppStageController = {
    setAtmosphere(next) {
      atmosphere = { ...next };
      hasExplicitHour = typeof atmosphere.hour === "number";
      refreshClimate();
      refreshIfIdle();
    },
    setSpecimenIndex(index) {
      bench?.setSpecimen(index);
      refreshIfIdle();
    },
    setSpecimen(input) {
      if (!specimenStudio || !input) return;
      specimenStudio.setPlant(input.name, input.tone);
      refreshIfIdle();
    },
    setScanning(on) {
      scanning = on;
    },
    setPlotLines(lines) {
      plot?.setLines(lines);
    },
    setActive(next) {
      active = next;
      if (active) schedule();
      else stop();
    },
    dispose() {
      disposed = true;
      stop();
      introTween?.kill();
      specimenStudio?.dispose();
      window.clearInterval(hourTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endPointer);
      canvas.removeEventListener("pointercancel", endPointer);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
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

  schedule();
  callbacks.onReady?.();
  return controller;
}
