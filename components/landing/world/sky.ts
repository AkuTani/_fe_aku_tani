import * as THREE from "three";
import type { ClimateState } from "./chapters";
import { makeCloudTexture, makeGlowTexture, mulberry32 } from "./textures";

export type SkyHandle = {
  group: THREE.Group;
  update: (dt: number, time: number, state: ClimateState) => void;
};

type CloudItem = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  baseWidth: number;
  baseHeight: number;
  baseOpacity: number;
  speed: number;
};

type MistItem = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  baseOpacity: number;
  speed: number;
};

export function createSky(options: { lowPower: boolean }): SkyHandle {
  const { lowPower } = options;
  const group = new THREE.Group();
  const rnd = mulberry32(808);
  const glowTexture = makeGlowTexture();

  const skyUniforms = {
    uTop: { value: new THREE.Color("#6ea6cd") },
    uHorizon: { value: new THREE.Color("#e9f2e4") },
    uBottom: { value: new THREE.Color("#f5f7f2") },
    uSunDir: { value: new THREE.Vector3(0.34, 0.55, -0.76).normalize() },
    uSunColor: { value: new THREE.Color("#fff4d6") },
    uSunGlow: { value: 0.65 },
  };
  const skyMaterial = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunGlow;
      varying vec3 vDir;

      void main() {
        vec3 dir = normalize(vDir);
        float h = dir.y;
        float t = smoothstep(-0.02, 0.24, h);
        vec3 col = mix(uHorizon, uTop, pow(t, 0.9));
        col = mix(uBottom, col, smoothstep(-0.14, 0.015, h));
        float haze = exp(-abs(h) * 9.0) * 0.16;
        col = mix(col, uHorizon, haze);
        float sd = max(dot(dir, uSunDir), 0.0);
        col += uSunColor * (pow(sd, 420.0) * 1.35 + pow(sd, 12.0) * 0.16 * uSunGlow);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(260, 40, 20),
    skyMaterial,
  );
  skyDome.renderOrder = -100;
  skyDome.frustumCulled = false;
  group.add(skyDome);

  const sunGroup = new THREE.Group();
  const sunGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color("#ffd49a"),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const sunGlow = new THREE.Sprite(sunGlowMaterial);
  sunGlow.scale.setScalar(120);
  const sunCoreMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color("#fff3d0"),
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const sunCore = new THREE.Sprite(sunCoreMaterial);
  sunCore.scale.setScalar(26);
  sunGroup.add(sunGlow, sunCore);
  group.add(sunGroup);

  const cloudTextures = [
    makeCloudTexture(11),
    makeCloudTexture(29),
    makeCloudTexture(53),
  ];
  const cloudItems: CloudItem[] = [];
  const cloudCount = lowPower ? 6 : 10;
  for (let i = 0; i < cloudCount; i += 1) {
    const texture = cloudTextures[i % cloudTextures.length];
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    const baseWidth = 46 + rnd() * 58;
    const baseHeight = 17 + rnd() * 16;
    mesh.position.set(
      -95 + rnd() * 190,
      26 + rnd() * 32,
      -140 + rnd() * 78,
    );
    mesh.scale.set(baseWidth, baseHeight, 1);
    mesh.renderOrder = -40;
    group.add(mesh);
    cloudItems.push({
      mesh,
      material,
      baseWidth,
      baseHeight,
      baseOpacity: 0.48 + rnd() * 0.35,
      speed: 0.22 + rnd() * 0.4,
    });
  }

  const mistItems: MistItem[] = [];
  const mistPositions: Array<[number, number, number, number, number]> = [
    [-16, 1.9, -27, 58, 26],
    [12, 1.6, -20, 48, 22],
    [-2, 2.5, -39, 68, 28],
    [25, 2.0, -33, 44, 22],
  ];
  const mistTexture = makeCloudTexture(97);
  for (const [mx, my, mz, sw, sd] of mistPositions) {
    const material = new THREE.MeshBasicMaterial({
      map: mistTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      color: new THREE.Color("#ffffff"),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(mx, my, mz);
    mesh.scale.set(sw, sd, 1);
    mesh.renderOrder = 4;
    group.add(mesh);
    mistItems.push({
      mesh,
      material,
      baseOpacity: 0.2,
      speed: 0.18 + rnd() * 0.22,
    });
  }

  const rainCount = lowPower ? 400 : 800;
  const rainPositions = new Float32Array(rainCount * 2 * 3);
  const rainEnds = new Float32Array(rainCount * 2);
  const rainSpeeds = new Float32Array(rainCount * 2);
  for (let i = 0; i < rainCount; i += 1) {
    const x = (rnd() - 0.5) * 64;
    const y = rnd() * 24;
    const z = -42 + rnd() * 62;
    const speed = 0.6 + rnd() * 0.7;
    for (let j = 0; j < 2; j += 1) {
      const idx = i * 2 + j;
      rainPositions[idx * 3] = x;
      rainPositions[idx * 3 + 1] = y;
      rainPositions[idx * 3 + 2] = z;
      rainEnds[idx] = j;
      rainSpeeds[idx] = speed;
    }
  }
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(rainPositions, 3),
  );
  rainGeometry.setAttribute("aEnd", new THREE.BufferAttribute(rainEnds, 1));
  rainGeometry.setAttribute(
    "aSpeed",
    new THREE.BufferAttribute(rainSpeeds, 1),
  );
  const rainUniforms = {
    uTime: { value: 0 },
    uRain: { value: 0 },
    uWind: { value: 0 },
    uColor: { value: new THREE.Color("#dbe8f0") },
  };
  const rainMaterial = new THREE.ShaderMaterial({
    uniforms: rainUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float aEnd;
      attribute float aSpeed;
      uniform float uTime;
      uniform float uRain;
      uniform float uWind;
      varying float vAlpha;
      void main() {
        float speed = 16.0 + aSpeed * 12.0;
        float fall = mod(position.y - uTime * speed, 24.0);
        vec3 p = vec3(position.x, fall, position.z);
        p.x += (24.0 - fall) * 0.025 * uWind + aEnd * (-0.42 * uWind);
        p.y += aEnd * (0.72 + aSpeed * 0.34);
        vAlpha = uRain * (0.2 + aSpeed * 0.42);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        gl_FragColor = vec4(uColor, vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const rain = new THREE.LineSegments(rainGeometry, rainMaterial);
  rain.frustumCulled = false;
  rain.renderOrder = 8;
  rain.visible = false;
  group.add(rain);

  const moteCount = lowPower ? 60 : 130;
  const motePositions = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  const moteSizes = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i += 1) {
    motePositions[i * 3] = (rnd() - 0.5) * 34;
    motePositions[i * 3 + 1] = 0.5 + rnd() * 6;
    motePositions[i * 3 + 2] = -16 + rnd() * 30;
    motePhases[i] = rnd() * Math.PI * 2;
    moteSizes[i] = 0.6 + rnd() * 1.6;
  }
  const moteGeometry = new THREE.BufferGeometry();
  moteGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(motePositions, 3),
  );
  moteGeometry.setAttribute(
    "aPhase",
    new THREE.BufferAttribute(motePhases, 1),
  );
  moteGeometry.setAttribute("aSize", new THREE.BufferAttribute(moteSizes, 1));
  const moteUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.25 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
    uColor: { value: new THREE.Color("#ffe4b0") },
  };
  const moteMaterial = new THREE.ShaderMaterial({
    uniforms: moteUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.32 + aPhase) * 0.85;
        p.y += sin(uTime * 0.48 + aPhase * 1.7) * 0.35;
        p.z += cos(uTime * 0.26 + aPhase * 0.7) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPixelRatio * (95.0 / max(1.2, -mv.z));
        vAlpha = uOpacity * (0.45 + 0.55 * sin(uTime * 1.3 + aPhase * 2.0));
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor, a * vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const motes = new THREE.Points(moteGeometry, moteMaterial);
  motes.frustumCulled = false;
  motes.renderOrder = 7;
  group.add(motes);

  const tempColor = new THREE.Color();
  const white = new THREE.Color("#ffffff");

  const update = (dt: number, time: number, state: ClimateState) => {
    skyUniforms.uTop.value.copy(state.skyTop);
    skyUniforms.uHorizon.value.copy(state.skyHorizon);
    skyUniforms.uBottom.value.copy(state.skyBottom);
    skyUniforms.uSunDir.value.copy(state.sunDir);
    skyUniforms.uSunColor.value.copy(state.sunColor);
    skyUniforms.uSunGlow.value = state.sunGlow;

    sunGroup.position.copy(state.sunDir).multiplyScalar(208);
    sunGlowMaterial.color.copy(state.sunColor);
    sunGlowMaterial.opacity = state.sunOpacity * (0.1 + state.sunGlow * 0.1);
    sunGlow.scale.setScalar(58 + state.sunGlow * 20);
    sunCoreMaterial.color
      .copy(state.sunColor)
      .lerp(white, 0.55);
    sunCoreMaterial.opacity = state.sunOpacity * 0.85;
    sunCore.scale.setScalar(14 + state.sunGlow * 5);

    for (const cloud of cloudItems) {
      cloud.mesh.position.x += cloud.speed * dt * (0.55 + state.wind * 1.5);
      if (cloud.mesh.position.x > 135) cloud.mesh.position.x = -135;
      cloud.mesh.scale.set(
        cloud.baseWidth * (0.86 + state.cloudCover * 0.3),
        cloud.baseHeight * (0.8 + state.cloudCover * 0.5),
        1,
      );
      cloud.material.opacity = Math.min(
        0.92,
        state.cloudCover * cloud.baseOpacity,
      );
      cloud.material.color.copy(state.cloudColor);
    }

    tempColor.copy(state.fogColor).lerp(white, 0.28);
    for (const mist of mistItems) {
      mist.mesh.position.x += mist.speed * dt * (0.6 + state.wind * 1.2);
      if (mist.mesh.position.x > 48) mist.mesh.position.x = -48;
      mist.material.opacity = state.mist * mist.baseOpacity;
      mist.material.color.copy(tempColor);
    }

    rain.visible = state.rain > 0.015;
    rainUniforms.uTime.value = time;
    rainUniforms.uRain.value = state.rain;
    rainUniforms.uWind.value = state.wind;

    moteUniforms.uTime.value = time;
    moteUniforms.uOpacity.value = state.motes * 0.55;
    motes.visible = state.motes > 0.02;
  };

  return { group, update };
}
