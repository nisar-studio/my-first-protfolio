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
  home: THREE.Vector3;
  homeRot: THREE.Euler;
  from: THREE.Vector3;
  fromRot: THREE.Euler;
  delay: number;
  spin: number;
  /** Glow ramps once the part has landed. */
  glow?: (value: number) => void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Soft round falloff used for glows and light bloom. */
function radialTexture(inner = 1, mid = 0.35) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, `rgba(255,255,255,${inner})`);
    gradient.addColorStop(0.4, `rgba(255,255,255,${mid})`);
    gradient.addColorStop(0.72, "rgba(255,255,255,0.08)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Studio-style gradient environment so the metal has something to reflect. */
function buildEnvironment(renderer: THREE.WebGLRenderer, bright: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const sky = context.createLinearGradient(0, 0, 0, 256);
  if (bright) {
    sky.addColorStop(0, "#ffffff");
    sky.addColorStop(0.45, "#dcd6c9");
    sky.addColorStop(0.72, "#787266");
    sky.addColorStop(1, "#211e1a");
  } else {
    sky.addColorStop(0, "#59534a");
    sky.addColorStop(0.42, "#211e1a");
    sky.addColorStop(0.75, "#0f0d0b");
    sky.addColorStop(1, "#080706");
  }
  context.fillStyle = sky;
  context.fillRect(0, 0, 128, 256);

  // Two soft "softbox" strips give the chrome a readable edge highlight.
  const strip = (x: number, y: number, w: number, h: number, color: string) => {
    const g = context.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = g;
    context.fillRect(x - w, y - h, w * 2, h * 2);
  };
  strip(28, 70, 46, 46, bright ? "rgba(255,255,255,1)" : "rgba(244,236,220,0.92)");
  strip(104, 120, 40, 40, bright ? "rgba(255,240,218,0.88)" : "rgba(217,184,126,0.78)");
  strip(60, 20, 54, 30, bright ? "rgba(255,255,255,0.8)" : "rgba(217,184,126,0.52)");

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(texture).texture;
  pmrem.dispose();
  texture.dispose();
  return env;
}

/** Extrude a flat polygon into a beveled armour plate. */
function plate(
  points: [number, number][],
  depth: number,
  material: THREE.Material,
  bevel = 0.012,
) {
  const shape = new THREE.Shape();
  // Extruded caps only face the camera when the outline is counter-clockwise.
  const signedArea = points.reduce((sum, [x, y], index) => {
    const [nx, ny] = points[(index + 1) % points.length];
    return sum + (x * ny - nx * y);
  }, 0);
  const outline = signedArea < 0 ? [...points].reverse() : points;
  outline.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geometry.center();
  return new THREE.Mesh(geometry, material);
}

function getThemeConfig(dark: boolean) {
  return {
    armor: dark ? 0x5c5750 : 0x6f6a60,
    armorLight: dark ? 0xa69f92 : 0xa69f92,
    face: dark ? 0x3f3c37 : 0x534e46,
    rubber: dark ? 0x1a1816 : 0x2a2723,
    seam: dark ? 0xd9b87e : 0x8c6525,
    keyIntensity: dark ? 5.6 : 3.2,
    topIntensity: dark ? 2.6 : 1.9,
    rimVioletIntensity: dark ? 32 : 16,
    rimCyanIntensity: dark ? 24 : 14,
    fillIntensity: dark ? 1.8 : 1.65,
    ambientIntensity: dark ? 1.0 : 1.35,
    exposure: dark ? 1.18 : 1.02,
    haloOpacity: dark ? 0.16 : 0.08,
    bloomOpacity: dark ? 0.48 : 0.3,
    sweepOpacity: dark ? 0.45 : 0.32,
  };
}

function createMaterials(dark: boolean) {
  const palette = getThemeConfig(dark);
  const armor = new THREE.MeshStandardMaterial({
    color: palette.armor,
    metalness: 0.72,
    roughness: 0.32,
    envMapIntensity: 1.5,
    flatShading: true,
  });
  const armorLight = new THREE.MeshStandardMaterial({
    color: palette.armorLight,
    metalness: 0.86,
    roughness: 0.2,
    envMapIntensity: 1.7,
    flatShading: true,
  });
  const face = new THREE.MeshStandardMaterial({
    color: palette.face,
    metalness: 0.88,
    roughness: 0.26,
    envMapIntensity: 1.65,
    flatShading: true,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: palette.rubber,
    metalness: 0.3,
    roughness: 0.8,
    flatShading: true,
  });
  const visor = new THREE.MeshStandardMaterial({
    color: 0x1a1610,
    emissive: new THREE.Color(0xe6c78d),
    emissiveIntensity: 0,
    metalness: 0.4,
    roughness: 0.15,
    toneMapped: false,
  });
  const seam = new THREE.MeshBasicMaterial({
    color: new THREE.Color(palette.seam),
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const core = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xf4f1ea),
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  return { armor, armorLight, face, rubber, visor, seam, core };
}

export function createAndroidScene(
  host: HTMLElement,
  theme: "dark" | "light",
  reduceMotion: boolean,
): AndroidHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  let isDark = theme === "dark";
  let themeConfig = getThemeConfig(isDark);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = themeConfig.exposure;
  renderer.setClearAlpha(0);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  let env = buildEnvironment(renderer, !isDark);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.14, 4.7);
  camera.lookAt(0, -0.1, 0);

  const materials = createMaterials(isDark);
  const ownedTextures: THREE.Texture[] = [];

  // ------------------------------------------------------------------ lights
  const key = new THREE.DirectionalLight(0xffffff, themeConfig.keyIntensity);
  key.position.set(-3.4, 4.2, 4.6);

  const top = new THREE.DirectionalLight(0xf6f0e4, themeConfig.topIntensity);
  top.position.set(1.4, 5.0, 1.2);

  const rimViolet = new THREE.PointLight(0xd9b87e, themeConfig.rimVioletIntensity, 16, 2);
  rimViolet.position.set(3.2, 1.2, -2.0);

  const rimCyan = new THREE.PointLight(0xf4f1ea, themeConfig.rimCyanIntensity, 16, 2);
  rimCyan.position.set(-3.0, -1.2, 1.6);

  const fill = new THREE.DirectionalLight(0xc9c2b6, themeConfig.fillIntensity);
  fill.position.set(2.5, -2.0, 3.2);

  const ambient = new THREE.AmbientLight(0x9e988c, themeConfig.ambientIntensity);

  scene.add(key, top, rimViolet, rimCyan, fill, ambient);

  // ------------------------------------------------------------------- model
  const root = new THREE.Group();
  root.position.y = -0.06;
  scene.add(root);

  const head = new THREE.Group();
  root.add(head);

  const parts: Part[] = [];

  const add = (
    object: THREE.Object3D,
    options: {
      from?: [number, number, number];
      fromRot?: [number, number, number];
      delay: number;
      spin?: number;
      glow?: (value: number) => void;
    },
  ) => {
    object.updateMatrixWorld();
    head.add(object);
    parts.push({
      object,
      home: object.position.clone(),
      homeRot: object.rotation.clone(),
      from: new THREE.Vector3(...(options.from ?? [0, 0, 1.6])),
      fromRot: new THREE.Euler(...(options.fromRot ?? [0, 0, 0])),
      delay: options.delay,
      spin: options.spin ?? 0,
      glow: options.glow,
    });
  };

  // Skull: faceted polyhedron, deliberately angular so it reads as machined.
  const skullGeometry = new THREE.IcosahedronGeometry(0.56, 1);
  skullGeometry.scale(0.98, 1.04, 1.0);
  const skull = new THREE.Mesh(skullGeometry, materials.armor);
  skull.position.set(0, 0.04, -0.16);
  add(skull, { delay: 0.05, from: [0, 0.5, -1.8], spin: -0.6 });

  // Face shield: the dagger shape that gives the android its silhouette.
  const faceplate = plate(
    [
      [0, 0.5],
      [0.3, 0.34],
      [0.4, 0.06],
      [0.33, -0.24],
      [0.17, -0.5],
      [0, -0.58],
      [-0.17, -0.5],
      [-0.33, -0.24],
      [-0.4, 0.06],
      [-0.3, 0.34],
    ],
    0.16,
    materials.face,
    0.018,
  );
  faceplate.position.set(0, 0.02, 0.4);
  add(faceplate, { delay: 0.12, from: [0, 0, -2.2], spin: 0.35 });

  // Brow / forehead armour that shades the visor.
  const brow = plate(
    [
      [-0.34, 0.06],
      [-0.22, 0.2],
      [0.22, 0.2],
      [0.34, 0.06],
      [0.17, 0.12],
      [-0.17, 0.12],
    ],
    0.1,
    materials.armorLight,
    0.012,
  );
  brow.position.set(0, 0.27, 0.47);
  brow.rotation.x = 0.18;
  add(brow, { delay: 0.2, from: [0, 0.9, -1.5], spin: -0.4 });

  // Visor: a single wide arc of light sunk into a thin dark frame.
  const visorFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.518, 0.518, 0.175, 28, 1, true, -0.74, 1.48),
    materials.rubber,
  );
  visorFrame.position.set(0, 0.09, 0.0);
  add(visorFrame, { delay: 0.26, from: [0, 0, -1.4], spin: 0.2 });

  const visorBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.524, 0.524, 0.115, 28, 1, true, -0.7, 1.4),
    materials.visor,
  );
  visorBand.position.set(0, 0.09, 0.0);
  visorBand.scale.set(1, 1, 1.02);
  add(visorBand, {
    delay: 0.3,
    from: [0, 0, -1.2],
    glow: (value) => {
      materials.visor.emissiveIntensity = value * 2.6;
    },
  });

  // Inner luminous core of the visor, slightly narrower.
  const visorCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.53, 0.53, 0.062, 28, 1, true, -0.66, 1.32),
    materials.core,
  );
  visorCore.position.set(0, 0.09, 0.0);
  visorCore.scale.set(1, 1, 1.02);
  add(visorCore, {
    delay: 0.36,
    from: [0, 0, -1.2],
    glow: (value) => {
      materials.core.opacity = value * 0.6;
    },
  });

  // Cheek vents.
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.12), materials.armor);
    cheek.position.set(side * 0.29, -0.16, 0.36);
    cheek.rotation.set(0.1, side * 0.42, side * -0.16);
    add(cheek, { delay: 0.42, from: [side * 1.2, -0.3, -0.9], spin: side * 0.5 });
  }

  // Jaw.
  const jaw = plate(
    [
      [0, 0.16],
      [0.24, 0.1],
      [0.2, -0.16],
      [0, -0.24],
      [-0.2, -0.16],
      [-0.24, 0.1],
    ],
    0.14,
    materials.rubber,
    0.01,
  );
  jaw.position.set(0, -0.4, 0.3);
  jaw.rotation.x = -0.12;
  add(jaw, { delay: 0.48, from: [0, -1.0, -1.1], spin: 0.3 });

  // Chin grille: three shallow louvers break up the lower mask.
  for (let i = 0; i < 3; i += 1) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.2 - i * 0.03, 0.022, 0.03), materials.armor);
    louver.position.set(0, -0.31 - i * 0.055, 0.5 - i * 0.014);
    louver.rotation.x = 0.16;
    add(louver, { delay: 0.52 + i * 0.02, from: [0, -0.4, -1.0] });
  }

  // Temple vents: thin bright slits either side of the mask.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.02), materials.seam);
      vent.position.set(side * (0.3 + i * 0.03), -0.19, 0.47 - i * 0.024);
      vent.rotation.z = side * 0.3;
      add(vent, {
        delay: 0.6,
        from: [side * 0.9, -0.19, -0.7],
        glow: (value) => {
          materials.seam.opacity = Math.max(materials.seam.opacity, value * 0.7);
        },
      });
    }
  }

  // A soft bloom in front of the visor sells the light source.
  const bloomTexture = radialTexture(1, 0.32);
  ownedTextures.push(bloomTexture);
  const bloomMaterial = new THREE.MeshBasicMaterial({
    map: bloomTexture,
    color: new THREE.Color(0xe6c78d),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const bloom = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.62), bloomMaterial);
  bloom.position.set(0, 0.09, 0.62);
  bloom.rotation.y = 0;
  head.add(bloom);

  // Temple/ear discs.
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 10), materials.armorLight);
    disc.rotation.z = Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.09, 8),
      materials.visor,
    );
    inner.rotation.z = Math.PI / 2;
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 20), materials.seam);
    haloRing.rotation.y = Math.PI / 2;
    ear.add(disc, inner, haloRing);
    ear.position.set(side * 0.55, -0.02, -0.06);
    add(ear, {
      delay: 0.54,
      from: [side * 1.6, 0, -0.4],
      spin: side * 0.8,
      glow: (value) => {
        materials.seam.opacity = value * 0.9;
      },
    });
  }

  // Low crest running over the crown of the head.
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.075, 0.52), materials.armorLight);
  crown.position.set(0, 0.5, -0.12);
  crown.rotation.x = -0.12;
  add(crown, { delay: 0.58, from: [0, 1.4, -0.8], spin: -0.9 });

  // Neck stack.
  const neck = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15 - i * 0.012, 0.16 - i * 0.012, 0.1, 12),
      i === 1 ? materials.rubber : materials.armorLight,
    );
    ring.position.y = -0.16 * i;
    neck.add(ring);
  }
  neck.position.set(0, -0.62, -0.02);
  add(neck, { delay: 0.62, from: [0, -1.8, 0], spin: 0.5 });

  // Sternum: narrow plate under the neck so the bust reads as a body, not a shield.
  const sternum = plate(
    [
      [-0.34, 0.2],
      [0.34, 0.2],
      [0.52, -0.16],
      [0.44, -0.62],
      [0, -0.78],
      [-0.44, -0.62],
      [-0.52, -0.16],
    ],
    0.24,
    materials.armor,
    0.018,
  );
  sternum.position.set(0, -1.06, -0.04);
  sternum.rotation.x = -0.14;
  add(sternum, { delay: 0.72, from: [0, -1.9, -0.6], spin: 0.5 });

  // Chest core + seams: the last beat of the boot sequence.
  const chestCore = new THREE.Mesh(new THREE.CircleGeometry(0.045, 18), materials.core);
  chestCore.position.set(0, -0.94, 0.13);
  add(chestCore, {
    delay: 0.82,
    from: [0, -0.94, -0.7],
    glow: (value) => {
      materials.core.opacity = Math.max(materials.core.opacity, value * 0.9);
    },
  });

  for (const side of [-1, 1]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.2, 0.01), materials.seam);
    seam.position.set(side * 0.15, -1.06, 0.12);
    seam.rotation.z = side * -0.4;
    add(seam, {
      delay: 0.86,
      from: [side * 0.5, -1.06, -0.7],
      glow: (value) => {
        materials.seam.opacity = Math.max(materials.seam.opacity, value * 0.9);
      },
    });
  }

  // Scan sweep that crosses the face after assembly.
  const sweepTexture = radialTexture(1, 0.45);
  ownedTextures.push(sweepTexture);
  const sweepMaterial = new THREE.MeshBasicMaterial({
    map: sweepTexture,
    color: new THREE.Color(0xf4e8d0),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.05), sweepMaterial);
  sweep.position.set(0, 0.58, 0.56);
  head.add(sweep);

  // Soft halo behind the head so it separates from the page.
  const haloTexture = radialTexture(1, 0.4);
  ownedTextures.push(haloTexture);
  const haloMaterial = new THREE.MeshBasicMaterial({
    map: haloTexture,
    color: new THREE.Color(0xd9b87e),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), haloMaterial);
  halo.position.set(0, -0.1, -1.6);
  scene.add(halo);

  // Two tilted 3D orbital rings of glowing particles around the android bust.
  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(0, -0.05, 0);
  root.add(orbitGroup);

  const ringPoints: THREE.Points[] = [];
  const createOrbitRing = (
    count: number,
    radius: number,
    colorHex: number,
    tiltX: number,
    tiltZ: number,
    size: number,
  ) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const jitter = (Math.sin(i * 17.3) * 0.045);
      positions[i * 3] = Math.cos(angle) * (radius + jitter);
      positions[i * 3 + 1] = Math.sin(i * 9.7) * 0.06;
      positions[i * 3 + 2] = Math.sin(angle) * (radius + jitter);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      size,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    pts.rotation.set(tiltX, 0, tiltZ);
    orbitGroup.add(pts);
    ringPoints.push(pts);
    return mat;
  };

  const orbitMatViolet = createOrbitRing(36, 1.05, 0xd9b87e, 0.36, 0.16, 0.036);
  const orbitMatCyan = createOrbitRing(28, 1.24, 0xf4f1ea, -0.28, -0.22, 0.032);

  // Subtle floating orbital torus hairline for depth parallax.
  const orbitTrackMat = new THREE.MeshBasicMaterial({
    color: 0xd9b87e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const orbitTrack = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.004, 6, 96), orbitTrackMat);
  orbitTrack.rotation.set(Math.PI / 2 - 0.32, 0.14, 0);
  orbitGroup.add(orbitTrack);

  // Holographic concentric radar rings beneath the bust.
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, -1.32, 0);
  holoGroup.rotation.x = Math.PI / 2;
  root.add(holoGroup);

  const holoOuterMat = new THREE.MeshBasicMaterial({
    color: 0xd9cfbc,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const holoOuter = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.845, 72), holoOuterMat);
  const holoInnerMat = new THREE.MeshBasicMaterial({
    color: 0xd9b87e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const holoInner = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.578, 60), holoInnerMat);
  holoGroup.add(holoOuter, holoInner);

  // Expanding 3D shockwave ring fired on click/tap pulse.
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xe6c78d,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 64), shockMat);
  shockRing.position.set(0, 0.04, 0.56);
  root.add(shockRing);

  // ------------------------------------------------------------------- frame
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let pulse = 0;
  let pulseSweep = -1;
  const onPointerMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  };
  const onPointerLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
  };
  const onClick = () => {
    if (reduceMotion) return;
    pulse = 1;
    pulseSweep = 0;
  };
  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onClick, { passive: true });
  }

  let disposed = false;
  let contextLost = false;
  let boot = reduceMotion ? 1 : 0;
  let frame = 0;
  let started = reduceMotion;
  let waited = 0;
  const BOOT_SECONDS = 2.4;
  root.visible = started;

  const clock = new THREE.Clock();

  const applyFrame = (delta: number, time: number) => {
    if (!started) {
      waited += delta;
      started =
        reduceMotion ||
        waited > 4 ||
        document.documentElement.dataset.intro !== "playing";
      root.visible = started;
    }
    if (started) boot = Math.min(1, boot + (reduceMotion ? 1 : delta / BOOT_SECONDS));

    for (const part of parts) {
      const local = clamp01((boot - part.delay * 0.8) / (1 - part.delay * 0.8 + 0.001));
      const eased = easeOutBack(local);
      const settle = easeOutCubic(clamp01((boot - part.delay * 0.8) / 0.4));
      part.object.position.lerpVectors(part.from, part.home, eased);
      part.object.rotation.set(
        part.fromRot.x + (part.homeRot.x - part.fromRot.x) * eased,
        part.fromRot.y + (part.homeRot.y - part.fromRot.y) * eased + (1 - settle) * part.spin,
        part.fromRot.z + (part.homeRot.z - part.fromRot.z) * eased,
      );
      part.glow?.(easeOutCubic(clamp01((boot - 0.62) / 0.38)));
    }

    const breath = reduceMotion ? 0 : Math.sin(time * 2.1) * 0.5 + 0.5;
    pulse = Math.max(0, pulse - delta * 1.45);
    const bootEase = easeOutCubic(clamp01((boot - 0.3) / 0.7));

    haloMaterial.opacity = bootEase * themeConfig.haloOpacity * (0.9 + breath * 0.22 + pulse * 0.65);
    bloomMaterial.opacity =
      easeOutCubic(clamp01((boot - 0.62) / 0.38)) *
      themeConfig.bloomOpacity *
      (0.88 + breath * 0.2 + pulse * 0.75);

    if (boot >= 0.62 && !reduceMotion) {
      materials.visor.emissiveIntensity =
        easeOutCubic(clamp01((boot - 0.62) / 0.38)) * (2.4 + breath * 0.45 + pulse * 1.9);
    }

    orbitMatViolet.opacity = bootEase * (isDark ? 0.85 : 0.48) * (0.85 + pulse * 0.5);
    orbitMatCyan.opacity = bootEase * (isDark ? 0.8 : 0.45) * (0.85 + pulse * 0.5);
    orbitTrackMat.opacity = bootEase * (isDark ? 0.16 : 0.12);

    // Idle drift + pointer parallax with subtle roll banking, frame-rate independent.
    const prevX = pointer.x;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 4.2);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 4.2);
    const velX = (pointer.x - prevX) / Math.max(delta, 0.008);

    const idle = reduceMotion ? 0 : 1;
    head.rotation.y = pointer.x * 0.42 * idle + Math.sin(time * 0.52) * 0.08 * idle;
    head.rotation.x = -pointer.y * 0.2 * idle + Math.sin(time * 0.72) * 0.04 * idle;
    head.rotation.z = Math.max(-0.08, Math.min(0.08, -velX * 0.035)) * idle;
    head.position.y = Math.sin(time * 1.05) * 0.036 * idle;
    root.rotation.y = -0.2 + pointer.x * 0.09 * idle;
    root.scale.setScalar(1 + pulse * 0.032 * idle);

    holoOuterMat.opacity = bootEase * (isDark ? 0.28 : 0.2) * (0.85 + breath * 0.2 + pulse * 0.5);
    holoInnerMat.opacity = bootEase * (isDark ? 0.34 : 0.24) * (0.85 + breath * 0.2 + pulse * 0.5);
    holoOuter.rotation.z = time * 0.18 * idle;
    holoInner.rotation.z = -time * 0.26 * idle;
    holoGroup.scale.setScalar(1 + pulse * 0.14 * idle);

    if (pulse > 0.01 && !reduceMotion) {
      const progress = 1 - pulse;
      shockRing.scale.setScalar(0.75 + progress * 2.4);
      shockMat.opacity = pulse * (isDark ? 0.65 : 0.42);
    } else {
      shockMat.opacity = 0;
    }

    if (ringPoints.length === 2) {
      ringPoints[0].rotation.y = time * 0.22 * idle + pointer.x * 0.12 * idle;
      ringPoints[1].rotation.y = -time * 0.16 * idle - pointer.x * 0.08 * idle;
      orbitTrack.rotation.z = time * 0.09 * idle;
    }

    // Scan sweep runs every 5s after boot, or immediately on click/tap pulse.
    if (pulseSweep >= 0) {
      pulseSweep += delta;
      if (pulseSweep < 0.85) {
        const t = pulseSweep / 0.85;
        sweep.position.y = 0.55 - t * 1.2;
        sweepMaterial.opacity = Math.sin(t * Math.PI) * (themeConfig.sweepOpacity + 0.35);
      } else {
        pulseSweep = -1;
        sweepMaterial.opacity = 0;
      }
    } else {
      const sweepCycle = (time - BOOT_SECONDS) % 5.0;
      if (!reduceMotion && boot >= 1 && sweepCycle > 0 && sweepCycle < 1.35) {
        const t = sweepCycle / 1.35;
        sweep.position.y = 0.55 - t * 1.2;
        sweepMaterial.opacity = Math.sin(t * Math.PI) * themeConfig.sweepOpacity;
      } else {
        sweepMaterial.opacity = 0;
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

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (width <= 0 || height <= 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = 30;
    camera.updateProjectionMatrix();

    // Frame the head by height, then back off if the canvas is too narrow for it.
    const visibleHeight = 2.3;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    let distance = visibleHeight / 2 / tanHalfFov;
    const visibleWidth = visibleHeight * camera.aspect;
    if (visibleWidth < 1.75) distance *= 1.75 / visibleWidth;
    camera.position.z = distance;
    camera.lookAt(0, -0.1, 0);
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

  const syncOrbitTheme = () => {
    orbitMatViolet.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    orbitMatCyan.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    shockMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    orbitMatViolet.color.setHex(isDark ? 0xd9b87e : 0x8c6525);
    orbitMatCyan.color.setHex(isDark ? 0xf4f1ea : 0x3b3730);
    orbitTrackMat.color.setHex(isDark ? 0xd9b87e : 0x8c6525);
    holoOuterMat.color.setHex(isDark ? 0xd9cfbc : 0x58544b);
    holoInnerMat.color.setHex(isDark ? 0xd9b87e : 0x8c6525);
    shockMat.color.setHex(isDark ? 0xe6c78d : 0x8c6525);
    orbitMatViolet.needsUpdate = true;
    orbitMatCyan.needsUpdate = true;
    shockMat.needsUpdate = true;
  };
  syncOrbitTheme();

  if (reduceMotion) renderOnce();
  else render();

  const setTheme = (next: "dark" | "light") => {
    isDark = next === "dark";
    themeConfig = getThemeConfig(isDark);
    materials.armor.color.setHex(themeConfig.armor);
    materials.armorLight.color.setHex(themeConfig.armorLight);
    materials.face.color.setHex(themeConfig.face);
    materials.rubber.color.setHex(themeConfig.rubber);
    materials.seam.color.setHex(themeConfig.seam);
    key.intensity = themeConfig.keyIntensity;
    top.intensity = themeConfig.topIntensity;
    rimViolet.intensity = themeConfig.rimVioletIntensity;
    rimCyan.intensity = themeConfig.rimCyanIntensity;
    fill.intensity = themeConfig.fillIntensity;
    ambient.intensity = themeConfig.ambientIntensity;
    renderer.toneMappingExposure = themeConfig.exposure;
    if (!contextLost) {
      const nextEnv = buildEnvironment(renderer, !isDark);
      if (nextEnv) {
        env?.dispose();
        env = nextEnv;
        scene.environment = env;
      }
    }
    syncOrbitTheme();
    if (reduceMotion) renderOnce();
  };

  const setWireframe = (enabled: boolean) => {
    const targets = [materials.armor, materials.armorLight, materials.face, materials.rubber];
    targets.forEach((mat) => {
      mat.wireframe = enabled;
      mat.needsUpdate = true;
    });
    if (enabled) {
      materials.visor.emissiveIntensity = 3.2;
      pulse = Math.max(pulse, 0.7);
    } else {
      materials.visor.emissiveIntensity = 2.4;
    }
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
    host.removeEventListener("pointerdown", onClick);
    renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
    const disposedMaterials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const material = mesh.material;
      if (Array.isArray(material)) {
        material.forEach((item) => {
          if (!disposedMaterials.has(item)) {
            disposedMaterials.add(item);
            item.dispose();
          }
        });
      } else if (material && !disposedMaterials.has(material)) {
        disposedMaterials.add(material);
        material.dispose();
      }
    });
    ownedTextures.forEach((texture) => texture.dispose());
    env?.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { setTheme, setWireframe, replayAssembly, triggerPulse, dispose };
}
