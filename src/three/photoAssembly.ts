import * as THREE from "three";

export type AndroidHandle = {
  setTheme: (theme: "dark" | "light") => void;
  setWireframe: (wireframe: boolean) => void;
  replayAssembly: () => void;
  triggerPulse: () => void;
  dispose: () => void;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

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

const VERT = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aColor;
  attribute float aDelay;
  attribute float aSize;

  uniform float uBoot;
  uniform float uTime;
  uniform float uScanY;
  uniform float uScanActive;
  uniform float uPulse;
  uniform float uWire;
  uniform float uPixelRatio;
  uniform vec3 uAccent;

  varying vec3 vColor;
  varying float vAlpha;

  float easeOutBack(float t) {
    float c1 = 1.65;
    float c3 = c1 + 1.0;
    float p = t - 1.0;
    return 1.0 + c3 * p * p * p + c1 * p * p;
  }

  void main() {
    float span = max(0.05, 1.0 - aDelay * 0.65);
    float local = clamp((uBoot - aDelay * 0.65) / span, 0.0, 1.0);
    float eased = easeOutBack(local);

    vec3 pos = mix(aFrom, position, eased);

    // Subtle organic breathing & swirling arc while assembling
    float inFlight = 1.0 - clamp(local, 0.0, 1.0);
    float angle = inFlight * 2.4;
    float cs = cos(angle);
    float sn = sin(angle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos.z += sin(uTime * 1.4 + position.y * 4.5 + position.x * 3.0) * 0.012 * (1.0 - inFlight * 0.5);

    // Vertical holographic scan wave displacement on Pulse
    float distScan = abs(position.y - uScanY);
    float scanBand = smoothstep(0.18, 0.0, distScan) * uScanActive;
    pos.z += scanBand * 0.16;

    // Subtle outward pulse kick
    pos += normalize(position + vec3(0.0001)) * (uPulse * 0.08 * inFlight);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float basePx = aSize * (mix(1.15, 0.92, clamp(local, 0.0, 1.0)) + scanBand * 0.75 + uWire * 0.35);
    gl_PointSize = clamp(basePx * uPixelRatio * (5.2 / max(1.0, -mvPos.z)), 1.0, 10.0);

    // Particles start golden/warm during assembly flight and settle into real portrait color
    vec3 mixed = mix(uAccent, aColor, smoothstep(0.2, 0.92, local));
    mixed = mix(mixed, mix(aColor, uAccent, 0.62), uWire);
    mixed += uAccent * scanBand * 0.95;
    vColor = mixed;

    // Fade points cleanly as the razor-sharp photo materializes (except in Wireframe/Hologram mode)
    float settleAlpha = mix(0.95, mix(0.04, 0.88, uWire), smoothstep(0.68, 1.0, uBoot));
    float scanBoost = scanBand * 0.95;
    vAlpha = clamp(max(settleAlpha, scanBoost), 0.0, 1.0) * smoothstep(0.0, 0.18, local + 0.12);
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(vColor, vAlpha * soft);
  }
`;

/**
 * Interactive 3D Three.js Portrait Assembly.
 * Takes Mohammed Nisaruddin's transparent studio portrait (`public/portrait.webp`),
 * scatters ~12,000 true-color + champagne-gold particles in 3D space, and flies them
 * smoothly into alignment before solidifying into the sharp photograph.
 *
 * - `Assemble`: explodes and reassembles the portrait from the center outward.
 * - `Pulse`: sweeps a 3D warm champagne-amber optical scan wave across the face.
 * - `Wireframe`: reveals the 3D holographic depth-relief particle + mesh blueprint.
 */
export function createPhotoAssemblyScene(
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
  let wireTarget = 0;
  let wireCurrent = 0;
  let disposed = false;
  let contextLost = false;
  let frame = 0;
  let ready = false;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearAlpha(0);
  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  camera.position.set(0, 0, 5.2);
  camera.lookAt(0, 0, 0);

  const rig = new THREE.Group();
  scene.add(rig);

  // Soft warm ambient halo behind the portrait silhouette
  const haloTex = radialTexture(1, 0.34);
  const haloMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    color: new THREE.Color(isDark ? 0xd9b87e : 0x8c6525),
    transparent: true,
    opacity: 0,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.1), haloMat);
  halo.position.set(0, 0.08, -0.7);
  rig.add(halo);

  // Thin editorial orbital hairline ring & subtle base rings
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(isDark ? 0xd9b87e : 0x8c6525),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.0045, 8, 128), ringMat);
  orbitRing.rotation.set(Math.PI / 2 - 0.32, 0.16, 0);
  orbitRing.position.set(0, 0.06, -0.1);
  rig.add(orbitRing);

  const ring2Mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(isDark ? 0xf4f1ea : 0x4d483e),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.003, 8, 128), ring2Mat);
  orbitRing2.rotation.set(Math.PI / 2 - 0.18, -0.22, 0.1);
  orbitRing2.position.set(0, -0.1, -0.16);
  rig.add(orbitRing2);

  // Expanding warm shockwave ring on click/Pulse
  const shockMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(isDark ? 0xf0d295 : 0x8c6525),
    transparent: true,
    opacity: 0,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false,
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.49, 72), shockMat);
  shockRing.position.set(0, 0.08, 0.25);
  rig.add(shockRing);

  // Horizontal holographic optical scan bar sweeping across the portrait
  const scanTex = radialTexture(1, 0.45);
  const scanMat = new THREE.MeshBasicMaterial({
    map: scanTex,
    color: new THREE.Color(isDark ? 0xf3d8a2 : 0x8c6525),
    transparent: true,
    opacity: 0,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false,
  });
  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.08), scanMat);
  scanBar.position.set(0, 0, 0.34);
  rig.add(scanBar);

  // Dynamic portrait assets (initialized once portrait.webp loads)
  let photoPlane: THREE.Mesh | null = null;
  let photoMat: THREE.MeshBasicMaterial | null = null;
  let photoTex: THREE.Texture | null = null;
  let wireMesh: THREE.LineSegments | null = null;
  let wireMat: THREE.LineBasicMaterial | null = null;
  let pointsObj: THREE.Points | null = null;
  let pointsMat: THREE.ShaderMaterial | null = null;

  const baseUrl = import.meta.env.BASE_URL || "/";
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = `${baseUrl}portrait.webp`;

  img.onload = () => {
    if (disposed) return;

    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const planeH = 2.48;
    const planeW = planeH * aspect;

    // 1. Sharp transparent photo plane (fades smoothly in once particles land)
    photoTex = new THREE.Texture(img);
    photoTex.colorSpace = THREE.SRGBColorSpace;
    photoTex.minFilter = THREE.LinearFilter;
    photoTex.needsUpdate = true;

    photoMat = new THREE.MeshBasicMaterial({
      map: photoTex,
      transparent: true,
      opacity: reduceMotion ? 1 : 0,
      depthWrite: false,
    });
    photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), photoMat);
    photoPlane.position.set(0, -0.02, -0.04);
    rig.add(photoPlane);

    // 2. Sample pixel colors & alpha on an offscreen canvas for 3D particle relief
    const sampleH = 148;
    const sampleW = Math.round(sampleH * aspect);
    const cvs = document.createElement("canvas");
    cvs.width = sampleW;
    cvs.height = sampleH;
    const ctx = cvs.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    const positions: number[] = [];
    const froms: number[] = [];
    const colors: number[] = [];
    const delays: number[] = [];
    const sizes: number[] = [];

    // Also build a sparse wireframe silhouette grid connecting neighboring solid points
    const gridPos: (number | null)[][] = Array.from({ length: sampleH }, () =>
      Array<number | null>(sampleW).fill(null),
    );
    const gridXYZ: [number, number, number][] = [];

    for (let y = 0; y < sampleH; y += 1) {
      for (let x = 0; x < sampleW; x += 1) {
        const idx = (y * sampleW + x) * 4;
        const a = data[idx + 3];
        if (a < 95) continue;

        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const lum = r * 0.299 + g * 0.587 + b * 0.114;

        const nx = x / sampleW - 0.5;
        const ny = 0.5 - y / sampleH;

        // Sculpted 3D depth relief: rounded center dome + luminance protrusion
        const radial = Math.min(1, Math.hypot(nx * 2.1, (ny - 0.08) * 2.0));
        const dome = Math.cos(radial * Math.PI * 0.5) * 0.22;
        const z = dome + lum * 0.12 - 0.04;

        const px = nx * planeW;
        const py = ny * planeH - 0.02;

        positions.push(px, py, z);
        gridPos[y][x] = gridXYZ.length;
        gridXYZ.push([px, py, z]);

        // Exploded spiral scatter origin for cinematic Assemble sequence
        const theta = Math.atan2(ny - 0.04, nx) + (Math.random() - 0.5) * 1.4;
        const radius = 1.35 + Math.random() * 1.45;
        const fx = Math.cos(theta) * radius;
        const fy = Math.sin(theta) * radius + (Math.random() - 0.5) * 0.9;
        const fz = 0.7 + Math.random() * 1.85;
        froms.push(fx, fy, fz);

        colors.push(r, g, b);
        delays.push(clamp01(radial * 0.78 + Math.random() * 0.2));
        sizes.push(2.8 + (a / 255) * 1.4 + (lum > 0.65 ? 0.5 : 0));
      }
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    pGeo.setAttribute("aFrom", new THREE.Float32BufferAttribute(froms, 3));
    pGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    pGeo.setAttribute("aDelay", new THREE.Float32BufferAttribute(delays, 1));
    pGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));

    pointsMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uBoot: { value: reduceMotion ? 1 : 0 },
        uTime: { value: 0 },
        uScanY: { value: 1.5 },
        uScanActive: { value: 0 },
        uPulse: { value: 0 },
        uWire: { value: 0 },
        uPixelRatio: { value: dpr },
        uAccent: { value: new THREE.Color(isDark ? 0xd9b87e : 0x8c6525) },
      },
    });
    pointsObj = new THREE.Points(pGeo, pointsMat);
    rig.add(pointsObj);

    // 3. Architectural holographic wireframe lattice tracing his face/shoulders (visible in Wireframe mode)
    const lineVerts: number[] = [];
    const stride = 4;
    for (let y = 0; y < sampleH - stride; y += stride) {
      for (let x = 0; x < sampleW - stride; x += stride) {
        const i0 = gridPos[y][x];
        const iR = gridPos[y][x + stride];
        const iD = gridPos[y + stride][x];
        if (i0 !== null && iR !== null) {
          lineVerts.push(...gridXYZ[i0], ...gridXYZ[iR]);
        }
        if (i0 !== null && iD !== null) {
          lineVerts.push(...gridXYZ[i0], ...gridXYZ[iD]);
        }
      }
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
    wireMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isDark ? 0xd9b87e : 0x8c6525),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    wireMesh = new THREE.LineSegments(wGeo, wireMat);
    wireMesh.position.z = 0.015;
    rig.add(wireMesh);

    ready = true;
    if (reduceMotion) renderOnce();
  };

  // Pointer parallax & pulse state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let boot = reduceMotion ? 1 : 0;
  let started = reduceMotion;
  let waited = 0;
  let pulse = 0;
  let scanSweep = -1;
  const BOOT_SECONDS = 2.0;

  const onPointerMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.tx = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1.5, 1.5);
    pointer.ty = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1.5, 1.5);
  };
  const onPointerLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
  };
  const onPointerDown = () => {
    if (reduceMotion) return;
    pulse = 1;
    scanSweep = 0;
  };

  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown, { passive: true });
  }

  const clock = new THREE.Clock();

  const applyFrame = (delta: number, time: number) => {
    if (ready && !started) {
      waited += delta;
      started =
        reduceMotion ||
        waited > 2.2 ||
        document.documentElement.dataset.intro !== "playing";
    }
    if (ready && started) {
      boot = Math.min(1, boot + (reduceMotion ? 1 : delta / BOOT_SECONDS));
    }

    wireCurrent = THREE.MathUtils.lerp(wireCurrent, wireTarget, reduceMotion ? 1 : Math.min(1, delta * 7));
    pulse = Math.max(0, pulse - delta * 1.35);

    const idle = reduceMotion ? 0 : 1;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 3.8);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 3.8);

    rig.rotation.y = pointer.x * 0.2 * idle + Math.sin(time * 0.42) * 0.04 * idle;
    rig.rotation.x = -pointer.y * 0.1 * idle + Math.sin(time * 0.56) * 0.015 * idle;
    rig.position.y = Math.sin(time * 0.9) * 0.03 * idle;

    orbitRing.rotation.z = time * 0.14 * idle;
    orbitRing2.rotation.z = -time * 0.1 * idle;

    const bootFade = clamp01((boot - 0.18) / 0.82);
    haloMat.opacity = bootFade * (isDark ? 0.2 : 0.09) * (0.9 + pulse * 0.45);
    ringMat.opacity = bootFade * (isDark ? 0.24 : 0.22);
    ring2Mat.opacity = bootFade * (isDark ? 0.12 : 0.12);

    // Smooth crossfade from assembling particles -> crisp studio photograph
    const photoReveal = clamp01((boot - 0.62) / 0.38);
    if (photoMat) {
      photoMat.opacity = photoReveal * (1 - wireCurrent * 0.92);
    }
    if (wireMat) {
      wireMat.opacity = wireCurrent * bootFade * (isDark ? 0.46 : 0.52);
    }

    // Periodic optical scan sweep or click/Pulse trigger
    let scanY = 2.0;
    let scanActive = 0;
    if (scanSweep >= 0) {
      scanSweep += delta;
      if (scanSweep < 1.15) {
        const t = scanSweep / 1.15;
        scanY = 1.32 - t * 2.64;
        scanActive = Math.sin(t * Math.PI);
        scanBar.position.y = scanY;
        scanMat.opacity = scanActive * (isDark ? 0.58 : 0.34);
      } else {
        scanSweep = -1;
        scanMat.opacity = 0;
      }
    } else if (!reduceMotion && boot >= 1 && (time - BOOT_SECONDS) % 6.5 < 1.4 && (time - BOOT_SECONDS) > 1) {
      const t = ((time - BOOT_SECONDS) % 6.5) / 1.4;
      scanY = 1.32 - t * 2.64;
      scanActive = Math.sin(t * Math.PI) * 0.65;
      scanBar.position.y = scanY;
      scanMat.opacity = scanActive * (isDark ? 0.36 : 0.22);
    } else {
      scanMat.opacity = 0;
    }

    if (pulse > 0.01 && !reduceMotion) {
      const p = 1 - pulse;
      shockRing.scale.setScalar(0.8 + p * 2.9);
      shockMat.opacity = pulse * (isDark ? 0.48 : 0.32);
    } else {
      shockMat.opacity = 0;
    }

    if (pointsMat) {
      pointsMat.uniforms.uBoot.value = boot;
      pointsMat.uniforms.uTime.value = time;
      pointsMat.uniforms.uScanY.value = scanY;
      pointsMat.uniforms.uScanActive.value = scanActive;
      pointsMat.uniforms.uPulse.value = pulse;
      pointsMat.uniforms.uWire.value = wireCurrent;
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
    camera.fov = 30;
    const visH = 2.68;
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    let dist = visH / 2 / tanH;
    const visW = visH * camera.aspect;
    if (visW < 2.25) dist *= 2.25 / visW;
    camera.position.z = dist;
    camera.lookAt(0, -0.02, 0);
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
    if (reduceMotion) renderOnce();
    else render();
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

  if (reduceMotion) renderOnce();
  else render();

  const setTheme = (next: "dark" | "light") => {
    isDark = next === "dark";
    const accentHex = isDark ? 0xd9b87e : 0x8c6525;
    haloMat.color.setHex(accentHex);
    haloMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    ringMat.color.setHex(accentHex);
    ring2Mat.color.setHex(isDark ? 0xf4f1ea : 0x4d483e);
    shockMat.color.setHex(isDark ? 0xf0d295 : 0x8c6525);
    shockMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    scanMat.color.setHex(isDark ? 0xf3d8a2 : 0x8c6525);
    scanMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    wireMat?.color.setHex(accentHex);
    pointsMat?.uniforms.uAccent.value.setHex(accentHex);
    haloMat.needsUpdate = true;
    shockMat.needsUpdate = true;
    scanMat.needsUpdate = true;
    if (reduceMotion) renderOnce();
  };

  const setWireframe = (enabled: boolean) => {
    wireTarget = enabled ? 1 : 0;
    if (enabled) pulse = Math.max(pulse, 0.55);
    if (reduceMotion) renderOnce();
  };

  const replayAssembly = () => {
    if (reduceMotion || !ready) return;
    started = true;
    boot = 0;
    pulse = 0.85;
    scanSweep = 0;
  };

  const triggerPulse = () => {
    if (reduceMotion || !ready) return;
    pulse = 1;
    scanSweep = 0;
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
    haloTex.dispose();
    scanTex.dispose();
    photoTex?.dispose();
    pointsObj?.geometry.dispose();
    pointsMat?.dispose();
    wireMesh?.geometry.dispose();
    wireMat?.dispose();
    photoPlane?.geometry.dispose();
    photoMat?.dispose();
    halo.geometry.dispose();
    haloMat.dispose();
    orbitRing.geometry.dispose();
    ringMat.dispose();
    orbitRing2.geometry.dispose();
    ring2Mat.dispose();
    shockRing.geometry.dispose();
    shockMat.dispose();
    scanBar.geometry.dispose();
    scanMat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { setTheme, setWireframe, replayAssembly, triggerPulse, dispose };
}
