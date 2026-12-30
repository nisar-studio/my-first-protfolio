import * as THREE from "three";

export type AndroidHandle = {
  setTheme: (theme: "dark" | "light") => void;
  setWireframe: (wireframe: boolean) => void;
  replayAssembly: () => void;
  triggerPulse: () => void;
  dispose: () => void;
};

type Part = {
  object: THREE.Object3D;
  homePos: THREE.Vector3;
  homeRot: THREE.Euler;
  fromPos: THREE.Vector3;
  delay: number;
  spin: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutBack = (t: number) => 1 + 1.85 * Math.pow(t - 1, 3) + 0.85 * Math.pow(t - 1, 2);

function radialTexture(inner = 1, mid = 0.35) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(255,255,255,${inner})`);
    g.addColorStop(0.38, `rgba(255,255,255,${mid})`);
    g.addColorStop(0.72, "rgba(255,255,255,0.06)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Studio softbox environment map for smooth satin titanium & smoked glass reflections. */
function buildEnvironment(renderer: THREE.WebGLRenderer, bright: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  if (bright) {
    sky.addColorStop(0, "#ffffff");
    sky.addColorStop(0.42, "#ebe5d8");
    sky.addColorStop(0.72, "#a39a8a");
    sky.addColorStop(1, "#2f2a23");
  } else {
    sky.addColorStop(0, "#665e52");
    sky.addColorStop(0.38, "#26221c");
    sky.addColorStop(0.72, "#110f0c");
    sky.addColorStop(1, "#070605");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  const softbox = (x: number, y: number, w: number, h: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - w, y - h, w * 2, h * 2);
  };
  softbox(60, 50, 74, 48, bright ? "rgba(255,255,255,1)" : "rgba(255,248,232,0.95)");
  softbox(198, 120, 62, 54, bright ? "rgba(255,242,220,0.9)" : "rgba(217,184,126,0.85)");
  softbox(128, 18, 96, 30, bright ? "rgba(255,255,255,0.88)" : "rgba(244,241,234,0.7)");
  softbox(44, 200, 64, 34, bright ? "rgba(215,202,180,0.45)" : "rgba(217,184,126,0.38)");

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}

function getPalette(dark: boolean) {
  return {
    shell: dark ? 0x524c44 : 0xede8dd, // warm satin titanium vs porcelain ceramic
    shellAccent: dark ? 0x736a5e : 0xd2cab9,
    chassis: dark ? 0x211e1b : 0x38342e,
    visor: dark ? 0x070605 : 0x151310, // deep glossy smoked-obsidian glass shield
    gold: dark ? 0xd9b87e : 0x9b722f,
    optik: dark ? 0xf3d8a2 : 0xf0c97a,
    ivory: dark ? 0xf4f1ea : 0x2a2621,
    keyInt: dark ? 5.2 : 3.2,
    rimWarmInt: dark ? 34 : 16,
    rimCoolInt: dark ? 24 : 14,
    ambientInt: dark ? 1.1 : 1.4,
    exposure: dark ? 1.22 : 1.02,
    haloOp: dark ? 0.19 : 0.08,
    bloomOp: dark ? 0.45 : 0.25,
    sweepOp: dark ? 0.56 : 0.36,
    orbitOp: dark ? 0.55 : 0.35,
  };
}

/**
 * Refined sculpted humanoid AI robot bust — smooth curved titanium/ceramic shell,
 * wraparound smoked-obsidian glass visor, thin champagne-amber optical slit with
 * dual iris nodes, brushed-gold ear actuators, hydraulic neck struts, and subtle
 * orbital halo rings.
 */
export function createAndroidScene(
  host: HTMLElement,
  theme: "dark" | "light",
  reduceMotion: boolean,
): AndroidHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  let isDark = theme === "dark";
  let pal = getPalette(isDark);
  let wireframeEnabled = false;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = pal.exposure;
  renderer.setClearAlpha(0);
  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  let env = buildEnvironment(renderer, !isDark);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 50);
  camera.position.set(0, 0.12, 4.9);
  camera.lookAt(0, -0.14, 0);

  // Materials
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: pal.shell,
    metalness: isDark ? 0.84 : 0.12,
    roughness: isDark ? 0.24 : 0.28,
    clearcoat: isDark ? 0.35 : 0.65,
    clearcoatRoughness: 0.22,
    envMapIntensity: isDark ? 1.5 : 1.15,
  });
  const shellAccentMat = new THREE.MeshStandardMaterial({
    color: pal.shellAccent,
    metalness: isDark ? 0.88 : 0.25,
    roughness: 0.22,
    envMapIntensity: 1.55,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: pal.chassis,
    metalness: 0.68,
    roughness: 0.38,
    envMapIntensity: 1.25,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: pal.visor,
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    envMapIntensity: 2.0,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: pal.gold,
    metalness: 0.95,
    roughness: 0.2,
    envMapIntensity: 1.65,
  });
  const optikMat = new THREE.MeshStandardMaterial({
    color: pal.optik,
    emissive: new THREE.Color(pal.optik),
    emissiveIntensity: 0,
    metalness: 0.2,
    roughness: 0.12,
    toneMapped: false,
  });
  const seamMat = new THREE.MeshBasicMaterial({
    color: pal.gold,
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const wireTargets: Array<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial> = [
    shellMat,
    shellAccentMat,
    chassisMat,
    visorMat,
    goldMat,
  ];

  // Studio Lights
  const key = new THREE.DirectionalLight(0xfff7e8, pal.keyInt);
  key.position.set(-3.2, 4.2, 4.6);
  const rimWarm = new THREE.PointLight(0xe6c182, pal.rimWarmInt, 18, 2);
  rimWarm.position.set(3.2, 1.4, -2.0);
  const rimCool = new THREE.PointLight(0xf6f2ea, pal.rimCoolInt, 18, 2);
  rimCool.position.set(-3.0, -0.8, 1.8);
  const fill = new THREE.DirectionalLight(0xcbc4b8, 1.4);
  fill.position.set(2.4, -2.2, 3.0);
  const ambient = new THREE.AmbientLight(0xb2aaa0, pal.ambientInt);
  scene.add(key, rimWarm, rimCool, fill, ambient);

  const ownedTextures: THREE.Texture[] = [];

  // Root & Head rigs
  const root = new THREE.Group();
  root.position.set(0, -0.06, 0);
  scene.add(root);

  const head = new THREE.Group();
  head.position.set(0, 0.18, 0);
  root.add(head);

  const parts: Part[] = [];
  const register = (
    parent: THREE.Object3D,
    object: THREE.Object3D,
    fromPos: [number, number, number],
    delay: number,
    spin = 0,
  ) => {
    parent.add(object);
    parts.push({
      object,
      homePos: object.position.clone(),
      homeRot: object.rotation.clone(),
      fromPos: new THREE.Vector3(...fromPos),
      delay,
      spin,
    });
  };

  // Warm ambient studio halo behind the bust
  const haloTex = radialTexture(1, 0.34);
  ownedTextures.push(haloTex);
  const haloMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    color: new THREE.Color(0xd9b87e),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), haloMat);
  halo.position.set(0, 0.04, -1.7);
  scene.add(halo);

  // ------------------------------------------------------------------ CRANIAl SHELL
  // Sculpted smooth oval cranium (refined proportions — sleek humanoid silhouette)
  const craniumGeo = new THREE.SphereGeometry(0.56, 48, 36);
  craniumGeo.scale(0.88, 1.06, 0.98);
  const cranium = new THREE.Mesh(craniumGeo, shellMat);
  cranium.position.set(0, 0.06, -0.04);
  register(head, cranium, [0, 1.35, -0.6], 0.0, 0.25);

  // Sleek central brushed-gold cranial ridge hugging the exact cranium ellipsoid surface
  const crestPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const theta = THREE.MathUtils.lerp(0.95, 2.38, i / 14); // forehead arch over crown to rear
    const rx = 0.576 * 0.88;
    const ry = 0.576 * 1.06;
    const rz = 0.576 * 0.98;
    void rx;
    crestPts.push(new THREE.Vector3(0, 0.06 + Math.sin(theta) * ry, -0.04 + Math.cos(theta) * rz));
  }
  const crestCurve = new THREE.CatmullRomCurve3(crestPts);
  const crest = new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 40, 0.02, 12, false), goldMat);
  register(head, crest, [0, 1.6, 0.2], 0.14);

  // Sculpted hairline brow arch separating forehead from curved glass visor
  const brow = new THREE.Mesh(
    new THREE.TorusGeometry(0.49, 0.012, 12, 48, Math.PI * 0.72),
    goldMat,
  );
  brow.position.set(0, 0.27, 0.02);
  brow.rotation.set(Math.PI / 2 - 0.16, 0, Math.PI * 0.14);
  register(head, brow, [0, 0.9, 1.1], 0.2);

  // Proud wraparound smoked-obsidian glass visor shield (clearly proud of cranium)
  const visorGeo = new THREE.SphereGeometry(
    0.572,
    48,
    32,
    -Math.PI * 0.42,
    Math.PI * 0.84,
    Math.PI * 0.34,
    Math.PI * 0.36,
  );
  visorGeo.scale(0.99, 1.06, 0.90);
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.06, -0.02);
  visor.rotation.y = Math.PI / 2;
  register(head, visor, [0, 0.12, 1.4], 0.26);

  // Thin brushed-gold lower visor bezel trim
  const visorRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.49, 0.009, 10, 48, Math.PI * 0.72),
    goldMat,
  );
  visorRim.position.set(0, -0.18, 0.04);
  visorRim.rotation.set(Math.PI / 2 + 0.18, 0, Math.PI * 0.14);
  register(head, visorRim, [0, -0.4, 1.2], 0.3);

  // Sculpted tapered lower jaw / chin plate (cleanly contoured, zero boxy slab)
  const jawGeo = new THREE.SphereGeometry(
    0.562,
    40,
    24,
    -Math.PI * 0.4,
    Math.PI * 0.8,
    Math.PI * 0.64,
    Math.PI * 0.28,
  );
  jawGeo.scale(0.96, 1.06, 0.84);
  const jaw = new THREE.Mesh(jawGeo, shellAccentMat);
  jaw.position.set(0, 0.04, -0.01);
  jaw.rotation.y = Math.PI / 2;
  register(head, jaw, [0, -0.95, 0.85], 0.32);

  // Subtle recessed horizontal acoustic chin vent slits
  for (let i = 0; i < 2; i += 1) {
    const slit = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.1 - i * 0.028, 6, 12), seamMat);
    slit.rotation.z = Math.PI / 2;
    slit.position.set(0, -0.29 - i * 0.032, 0.43 - i * 0.02);
    register(head, slit, [0, -0.6, 1.2], 0.38);
  }

  // Razor-thin curved champagne-amber optical slit + dual focal iris nodes proud of visor
  const optikGroup = new THREE.Group();
  const slitPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i += 1) {
    const phi = THREE.MathUtils.lerp(-0.46, 0.46, i / 12);
    slitPts.push(new THREE.Vector3(Math.sin(phi) * 0.515, 0.06, -0.03 + Math.cos(phi) * 0.576));
  }
  const slitBar = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(slitPts), 32, 0.0085, 10, false),
    optikMat,
  );
  optikGroup.add(slitBar);

  for (const side of [-1, 1]) {
    const phi = side * 0.28;
    const ex = Math.sin(phi) * 0.516;
    const ez = -0.03 + Math.cos(phi) * 0.576;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 20, 20), optikMat);
    eye.scale.set(1.35, 0.72, 0.45);
    eye.position.set(ex, 0.06, ez);
    eye.rotation.y = phi;
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.005, 8, 28), seamMat);
    eyeRing.position.set(ex, 0.06, ez + 0.003);
    eyeRing.rotation.y = phi;
    optikGroup.add(eye, eyeRing);
  }
  register(head, optikGroup, [0, 0.08, 1.8], 0.44);

  // Soft warm optical bloom floating right ahead of the eyes
  const bloomMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    color: new THREE.Color(0xf0d295),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const bloom = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.36), bloomMat);
  bloom.position.set(0, 0.06, 0.6);
  head.add(bloom);

  // Animated thin amber optical scan sweep across the curved visor
  const sweepMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    color: new THREE.Color(0xf5e2b8),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.024), sweepMat);
  sweep.position.set(0, 0.2, 0.61);
  head.add(sweep);

  // Sculpted concentric brushed-gold ear / acoustic actuators
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.16, 0.09, 32),
      chassisMat,
    );
    housing.rotation.z = Math.PI / 2;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 16, 40), goldMat);
    outerRing.rotation.y = Math.PI / 2;
    outerRing.position.x = side * 0.036;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.095, 0.045, 28),
      shellAccentMat,
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * 0.05;
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.005, 8, 28), seamMat);
    ledRing.rotation.y = Math.PI / 2;
    ledRing.position.x = side * 0.074;
    ear.add(housing, outerRing, cap, ledRing);
    ear.position.set(side * 0.5, 0.04, -0.04);
    register(head, ear, [side * 1.65, 0.04, -0.2], 0.36, side * 0.6);
  }

  // ------------------------------------------------------------------ NECK & HYDRAULICS
  const neckGroup = new THREE.Group();
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.62, 28), chassisMat);
  spine.position.y = -0.58;
  neckGroup.add(spine);
  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.165 + i * 0.016, 0.022, 16, 36),
      i === 1 ? goldMat : shellAccentMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.42 - i * 0.14;
    neckGroup.add(ring);
  }
  // Dual sleek angled titanium hydraulic struts
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.54, 16), goldMat);
    strut.position.set(side * 0.24, -0.56, -0.04);
    strut.rotation.z = side * -0.28;
    strut.rotation.x = 0.08;
    neckGroup.add(strut);
  }
  register(root, neckGroup, [0, -1.2, 0], 0.48);

  // ------------------------------------------------------------------ SCULPTED CHEST & SHOULDERS
  const torsoGroup = new THREE.Group();
  // Rounded upper collarbone torso dome (clean industrial sculpture)
  const chestGeo = new THREE.SphereGeometry(0.82, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.55);
  chestGeo.scale(1.18, 0.64, 0.58);
  const chest = new THREE.Mesh(chestGeo, shellMat);
  chest.position.set(0, -1.22, -0.08);
  torsoGroup.add(chest);

  // Sculpted shoulder collar ring hugging the base of the neck
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.036, 16, 48),
    shellAccentMat,
  );
  collar.rotation.x = Math.PI / 2 - 0.12;
  collar.position.set(0, -0.78, -0.02);
  torsoGroup.add(collar);

  // Subtle recessed dark chest core bezel + breathing amber AI reactor ring
  const coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.015, 16, 40), goldMat);
  coreBezel.position.set(0, -0.96, 0.345);
  coreBezel.rotation.x = -0.34;
  const coreBack = new THREE.Mesh(new THREE.CircleGeometry(0.105, 32), chassisMat);
  coreBack.position.set(0, -0.96, 0.34);
  coreBack.rotation.x = -0.34;
  const coreDot = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), optikMat);
  coreDot.position.set(0, -0.96, 0.352);
  coreDot.rotation.x = -0.34;
  torsoGroup.add(coreBezel, coreBack, coreDot);

  // Sleek flanking collarbone gold trims hugging the exact chest ellipsoid surface
  const rxC = 0.82 * 1.18 + 0.012;
  const ryC = 0.82 * 0.64 + 0.012;
  const rzC = 0.82 * 0.58 + 0.012;
  for (const side of [-1, 1]) {
    const trimPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const x = side * THREE.MathUtils.lerp(0.18, 0.72, t);
      const y = -1.22 + THREE.MathUtils.lerp(0.28, 0.14, t);
      const nx = x / rxC;
      const ny = (y + 1.22) / ryC;
      const nzSq = Math.max(0.02, 1 - nx * nx - ny * ny);
      const z = -0.08 + Math.sqrt(nzSq) * rzC;
      trimPts.push(new THREE.Vector3(x, y, z));
    }
    const trim = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPts), 24, 0.0095, 10, false),
      goldMat,
    );
    torsoGroup.add(trim);
  }
  register(root, torsoGroup, [0, -2.0, -0.4], 0.56);

  // ------------------------------------------------------------------ REFINED ORBITAL HALO
  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(0, 0.06, 0);
  root.add(orbitGroup);

  const trackMat = new THREE.MeshBasicMaterial({
    color: pal.gold,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const track = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.0045, 8, 128), trackMat);
  track.rotation.set(Math.PI / 2 - 0.3, 0.14, 0);
  orbitGroup.add(track);

  const createDustRing = (count: number, radius: number, colorHex: number, tiltX: number, tiltZ: number, size: number) => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const jitter = Math.sin(i * 17.3) * 0.04;
      pos[i * 3] = Math.cos(a) * (radius + jitter);
      pos[i * 3 + 1] = Math.sin(i * 9.7) * 0.05;
      pos[i * 3 + 2] = Math.sin(a) * (radius + jitter);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      size,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    pts.rotation.set(tiltX, 0, tiltZ);
    orbitGroup.add(pts);
    return { pts, mat };
  };

  const ringA = createDustRing(30, 1.08, pal.gold, 0.32, 0.14, 0.028);
  const ringB = createDustRing(24, 1.28, pal.ivory, -0.24, -0.18, 0.024);

  // Subtle concentric base rings underneath the bust
  const baseGroup = new THREE.Group();
  baseGroup.position.set(0, -1.26, 0);
  baseGroup.rotation.x = Math.PI / 2;
  const baseOuterMat = new THREE.MeshBasicMaterial({
    color: pal.shellAccent,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const baseInnerMat = new THREE.MeshBasicMaterial({
    color: pal.gold,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  baseGroup.add(
    new THREE.Mesh(new THREE.RingGeometry(0.92, 0.94, 72), baseOuterMat),
    new THREE.Mesh(new THREE.RingGeometry(0.62, 0.635, 64), baseInnerMat),
  );
  root.add(baseGroup);

  // Expanding warm amber shockwave ring fired on click / Pulse
  const shockMat = new THREE.MeshBasicMaterial({
    color: pal.optik,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.46, 64), shockMat);
  shockRing.position.set(0, 0.16, 0.62);
  root.add(shockRing);

  // ------------------------------------------------------------------ INTERACTION & LOOP
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let pulse = 0;
  let pulseSweep = -1;

  const onPointerMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.tx = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1.6, 1.6);
    pointer.ty = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1.6, 1.6);
  };
  const onPointerLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
  };
  const onPointerDown = () => {
    if (reduceMotion) return;
    pulse = 1;
    pulseSweep = 0;
  };

  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown, { passive: true });
  }

  let disposed = false;
  let contextLost = false;
  let frame = 0;
  let boot = reduceMotion ? 1 : 0;
  let started = reduceMotion;
  let waited = 0;
  const BOOT_SECONDS = 1.9;
  root.visible = started;
  const clock = new THREE.Clock();

  const applyFrame = (delta: number, time: number) => {
    if (!started) {
      waited += delta;
      started =
        reduceMotion ||
        waited > 2.2 ||
        document.documentElement.dataset.intro !== "playing";
      root.visible = started;
    }
    if (started) boot = Math.min(1, boot + (reduceMotion ? 1 : delta / BOOT_SECONDS));

    for (const part of parts) {
      const local = clamp01((boot - part.delay * 0.78) / (1 - part.delay * 0.78 + 0.001));
      const e = easeOutBack(local);
      part.object.position.lerpVectors(part.fromPos, part.homePos, e);
      part.object.rotation.y = part.homeRot.y + (1 - clamp01(local * 1.4)) * part.spin;
    }

    const idle = reduceMotion ? 0 : 1;
    const breath = reduceMotion ? 0 : Math.sin(time * 2.0) * 0.5 + 0.5;
    pulse = Math.max(0, pulse - delta * 1.4);
    const bootEase = clamp01((boot - 0.35) / 0.65);

    const prevX = pointer.x;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 4.0);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 4.0);
    const velX = (pointer.x - prevX) / Math.max(delta, 0.008);

    head.rotation.y = pointer.x * 0.38 * idle + Math.sin(time * 0.48) * 0.06 * idle;
    head.rotation.x = -pointer.y * 0.18 * idle + Math.sin(time * 0.68) * 0.03 * idle + pulse * 0.04 * idle;
    head.rotation.z = THREE.MathUtils.clamp(-velX * 0.025, -0.06, 0.06) * idle;
    head.position.y = 0.18 + Math.sin(time * 1.0) * 0.03 * idle;
    root.rotation.y = -0.16 + pointer.x * 0.08 * idle;

    haloMat.opacity = bootEase * pal.haloOp * (0.9 + breath * 0.18 + pulse * 0.55);
    bloomMat.opacity = bootEase * pal.bloomOp * (0.85 + breath * 0.22 + pulse * 0.72);
    seamMat.opacity = bootEase * (0.7 + breath * 0.22);
    optikMat.emissiveIntensity =
      bootEase * ((wireframeEnabled ? 2.8 : 2.1) + breath * 0.35 + pulse * 1.9);

    ringA.mat.opacity = bootEase * pal.orbitOp;
    ringB.mat.opacity = bootEase * pal.orbitOp * 0.78;
    trackMat.opacity = bootEase * (isDark ? 0.18 : 0.16);
    baseOuterMat.opacity = bootEase * (isDark ? 0.18 : 0.16);
    baseInnerMat.opacity = bootEase * (isDark ? 0.24 : 0.2);

    ringA.pts.rotation.y = time * 0.2 * idle + pointer.x * 0.1 * idle;
    ringB.pts.rotation.y = -time * 0.14 * idle - pointer.x * 0.08 * idle;
    track.rotation.z = time * 0.08 * idle;

    if (pulse > 0.01 && !reduceMotion) {
      const p = 1 - pulse;
      shockRing.scale.setScalar(0.75 + p * 2.5);
      shockMat.opacity = pulse * (isDark ? 0.55 : 0.36);
    } else {
      shockMat.opacity = 0;
    }

    // Periodic visor optical scan sweep
    if (pulseSweep >= 0) {
      pulseSweep += delta;
      if (pulseSweep < 0.85) {
        const t = pulseSweep / 0.85;
        sweep.position.y = 0.22 - t * 0.36;
        sweepMat.opacity = Math.sin(t * Math.PI) * (pal.sweepOp + 0.25);
      } else {
        pulseSweep = -1;
        sweepMat.opacity = 0;
      }
    } else {
      const cycle = (time - BOOT_SECONDS) % 5.2;
      if (!reduceMotion && boot >= 1 && cycle > 0 && cycle < 1.25) {
        const t = cycle / 1.25;
        sweep.position.y = 0.22 - t * 0.36;
        sweepMat.opacity = Math.sin(t * Math.PI) * pal.sweepOp;
      } else {
        sweepMat.opacity = 0;
      }
    }
  };

  const renderOnce = () => {
    if (disposed || contextLost) return;
    applyFrame(0, 0);
    renderer.render(scene, camera);
  };

  const render = () => {
    if (disposed || contextLost) return;
    frame = requestAnimationFrame(render);
    const delta = Math.min(clock.getDelta(), 0.05);
    applyFrame(delta, clock.elapsedTime);
    renderer.render(scene, camera);
  };

  let lastW = 0;
  let lastH = 0;
  const resize = () => {
    const width = Math.round(host.clientWidth);
    const height = Math.round(host.clientHeight);
    if (width <= 0 || height <= 0 || (width === lastW && height === lastH)) return;
    lastW = width;
    lastH = height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = 29;
    const visibleHeight = 2.55;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    let dist = visibleHeight / 2 / tanHalf;
    const visibleWidth = visibleHeight * camera.aspect;
    if (visibleWidth < 2.2) dist *= 2.2 / visibleWidth;
    camera.position.z = dist;
    camera.lookAt(0, -0.18, 0);
    if (reduceMotion) renderOnce();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const onContextRestored = () => {
    if (disposed) return;
    contextLost = false;
    const nextEnv = buildEnvironment(renderer, !isDark);
    if (nextEnv) {
      env?.dispose();
      env = nextEnv;
      scene.environment = env;
    }
    if (reduceMotion) renderOnce();
    else render();
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

  const syncTheme = () => {
    shellMat.color.setHex(pal.shell);
    shellMat.metalness = isDark ? 0.84 : 0.12;
    shellMat.roughness = isDark ? 0.24 : 0.28;
    shellMat.clearcoat = isDark ? 0.35 : 0.65;
    shellMat.envMapIntensity = isDark ? 1.5 : 1.15;
    shellAccentMat.color.setHex(pal.shellAccent);
    shellAccentMat.metalness = isDark ? 0.88 : 0.25;
    chassisMat.color.setHex(pal.chassis);
    visorMat.color.setHex(pal.visor);
    goldMat.color.setHex(pal.gold);
    optikMat.color.setHex(pal.optik);
    optikMat.emissive.setHex(pal.optik);
    seamMat.color.setHex(pal.gold);
    trackMat.color.setHex(pal.gold);
    ringA.mat.color.setHex(pal.gold);
    ringB.mat.color.setHex(pal.ivory);
    baseOuterMat.color.setHex(pal.shellAccent);
    baseInnerMat.color.setHex(pal.gold);
    shockMat.color.setHex(pal.optik);
    shockMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    haloMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    key.intensity = pal.keyInt;
    rimWarm.intensity = pal.rimWarmInt;
    rimCool.intensity = pal.rimCoolInt;
    ambient.intensity = pal.ambientInt;
    renderer.toneMappingExposure = pal.exposure;
    shockMat.needsUpdate = true;
    haloMat.needsUpdate = true;
  };
  syncTheme();

  if (reduceMotion) renderOnce();
  else render();

  const setTheme = (next: "dark" | "light") => {
    isDark = next === "dark";
    pal = getPalette(isDark);
    syncTheme();
    if (!contextLost) {
      const nextEnv = buildEnvironment(renderer, !isDark);
      if (nextEnv) {
        env?.dispose();
        env = nextEnv;
        scene.environment = env;
      }
    }
    if (reduceMotion) renderOnce();
  };

  const setWireframe = (enabled: boolean) => {
    wireframeEnabled = enabled;
    wireTargets.forEach((mat) => {
      mat.wireframe = enabled;
      mat.needsUpdate = true;
    });
    if (enabled) pulse = Math.max(pulse, 0.65);
    if (reduceMotion) renderOnce();
  };

  const replayAssembly = () => {
    if (reduceMotion) return;
    started = true;
    root.visible = true;
    boot = 0;
    pulse = 0.85;
    pulseSweep = 0;
  };

  const triggerPulse = () => {
    if (reduceMotion) return;
    pulse = 1;
    pulseSweep = 0;
  };

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    host.removeEventListener("pointerleave", onPointerLeave);
    host.removeEventListener("pointerdown", onPointerDown);
    renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
    const disposedMats = new Set<THREE.Material>();
    scene.traverse((obj) => {
      const mesh = objectOrMesh(obj);
      mesh?.geometry?.dispose?.();
      const mat = mesh?.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if (!disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      } else if (mat && !disposedMats.has(mat)) {
        disposedMats.add(mat);
        mat.dispose();
      }
    });
    ownedTextures.forEach((t) => t.dispose());
    env?.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { setTheme, setWireframe, replayAssembly, triggerPulse, dispose };
}

function objectOrMesh(obj: THREE.Object3D): THREE.Mesh | null {
  return obj as THREE.Mesh;
}
