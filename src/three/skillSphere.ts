import * as THREE from "three";

export type SkillNode = {
  label: string;
  groupIndex: number;
};

export type SkillSphereHandle = {
  setTheme: (theme: "dark" | "light") => void;
  setActiveLabel: (label: string | null) => void;
  dispose: () => void;
};

const DARK_COLORS = ["#4de8d9", "#9b82ff", "#6ee7a8", "#55b8ff", "#f0be73"];
const LIGHT_COLORS = ["#07857c", "#5a34e8", "#0f8a52", "#1d6fb8", "#945904"];

function createLabelTexture(label: string, accent: string, isDark: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const padX = 24;
    const w = canvas.width - padX * 2;
    const h = 58;
    const y = (canvas.height - h) / 2;
    const r = 29;

    // Rounded pill backdrop
    ctx.beginPath();
    ctx.roundRect(padX, y, w, h, r);
    ctx.fillStyle = isDark ? "rgba(12, 13, 22, 0.88)" : "rgba(255, 255, 255, 0.94)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Accent dot
    ctx.beginPath();
    ctx.arc(padX + 26, canvas.height / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Crisp label text
    ctx.font = "600 24px Inter, system-ui, -apple-system, sans-serif";
    ctx.fillStyle = isDark ? "#f4f4f8" : "#0d0f18";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const maxTextW = w - 58;
    ctx.fillText(label, padX + 42, canvas.height / 2 + 1, maxTextW);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Interactive 3D Fibonacci sphere of verified technologies rendered with Three.js.
 * Supports drag-to-orbit with inertia, hover highlights, click selection, and
 * full dark/light theme updates.
 */
export function createSkillSphere(
  host: HTMLElement,
  nodes: SkillNode[],
  theme: "dark" | "light",
  reduceMotion: boolean,
  onSelect: (label: string) => void,
): SkillSphereHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  let isDark = theme === "dark";
  let activeLabel: string | null = null;
  let hoveredLabel: string | null = null;
  let disposed = false;
  let contextLost = false;
  let raf = 0;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);
  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0, 6.95);

  const globe = new THREE.Group();
  scene.add(globe);

  // Subtle wireframe geodesic core inside the cloud
  const wireGeo = new THREE.IcosahedronGeometry(1.55, 2);
  const wireMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x9b82ff : 0x5a34e8,
    wireframe: true,
    transparent: true,
    opacity: isDark ? 0.11 : 0.08,
    depthWrite: false,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  globe.add(wireMesh);

  // Distribute nodes evenly with Fibonacci sphere algorithm
  const radius = 1.92;
  const positions: THREE.Vector3[] = [];
  const sprites: THREE.Sprite[] = [];
  const spriteTextures: THREE.CanvasTexture[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  nodes.forEach((node, i) => {
    const y = nodes.length === 1 ? 0 : 1 - (i / (nodes.length - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const pos = new THREE.Vector3(Math.cos(theta) * rAtY * radius, y * radius, Math.sin(theta) * rAtY * radius);
    positions.push(pos);

    const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
    const accent = palette[node.groupIndex % palette.length];
    const tex = createLabelTexture(node.label, accent, isDark);
    spriteTextures.push(tex);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.set(0.95, 0.25, 1);
    sprite.userData = { label: node.label, groupIndex: node.groupIndex };
    globe.add(sprite);
    sprites.push(sprite);
  });

  // Connect nearby nodes with delicate 3D lattice hairlines
  const linePositions: number[] = [];
  for (let i = 0; i < positions.length; i += 1) {
    for (let j = i + 1; j < positions.length; j += 1) {
      if (positions[i].distanceTo(positions[j]) < 1.38) {
        linePositions.push(
          positions[i].x,
          positions[i].y,
          positions[i].z,
          positions[j].x,
          positions[j].y,
          positions[j].z,
        );
      }
    }
  }
  const latticeGeo = new THREE.BufferGeometry();
  latticeGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  const latticeMat = new THREE.LineBasicMaterial({
    color: isDark ? 0x4de8d9 : 0x07857c,
    transparent: true,
    opacity: isDark ? 0.17 : 0.13,
    depthWrite: false,
  });
  const lattice = new THREE.LineSegments(latticeGeo, latticeMat);
  globe.add(lattice);

  // Inner glowing core dot
  const coreGeo = new THREE.IcosahedronGeometry(0.28, 1);
  const coreMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x4de8d9 : 0x5a34e8,
    wireframe: true,
    transparent: true,
    opacity: isDark ? 0.42 : 0.3,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  globe.add(core);

  // Interaction: drag-to-orbit with inertia + raycast hover/click
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(-10, -10);
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let rotVelX = 0.0022;
  let rotVelY = 0.0042;
  globe.rotation.set(0.24, 0.35, 0);

  const pickSprite = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(sprites, false);
    return hits.length > 0 ? (hits[0].object.userData.label as string) : null;
  };

  const onPointerDown = (event: PointerEvent) => {
    dragging = true;
    moved = 0;
    lastX = event.clientX;
    lastY = event.clientY;
    renderer.domElement.style.cursor = "grabbing";
  };

  const onPointerMove = (event: PointerEvent) => {
    if (dragging) {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      moved += Math.hypot(dx, dy);
      lastX = event.clientX;
      lastY = event.clientY;
      globe.rotation.y += dx * 0.0065;
      globe.rotation.x += dy * 0.0055;
      rotVelY = dx * 0.0018;
      rotVelX = dy * 0.0014;
      if (reduceMotion) renderOnce();
      return;
    }
    const label = pickSprite(event);
    hoveredLabel = label;
    renderer.domElement.style.cursor = label ? "pointer" : "grab";
    if (reduceMotion) renderOnce();
  };

  const onPointerUp = (event: PointerEvent) => {
    const wasClick = dragging && moved < 6;
    dragging = false;
    renderer.domElement.style.cursor = hoveredLabel ? "pointer" : "grab";
    if (wasClick) {
      const label = pickSprite(event);
      if (label) {
        activeLabel = label;
        onSelect(label);
        if (reduceMotion) renderOnce();
      }
    }
  };

  const onPointerLeave = () => {
    dragging = false;
    hoveredLabel = null;
    renderer.domElement.style.cursor = "grab";
  };

  renderer.domElement.style.cursor = "grab";
  renderer.domElement.style.touchAction = "pan-y";
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  renderer.domElement.addEventListener("pointerleave", onPointerLeave);

  const worldPos = new THREE.Vector3();

  const updateSprites = () => {
    globe.updateMatrixWorld();
    sprites.forEach((sprite) => {
      sprite.getWorldPosition(worldPos);
      // Depth factor: front (+radius) is crisp & bigger, back (-radius) fades softly
      const depth = THREE.MathUtils.clamp((worldPos.z + radius) / (radius * 2), 0, 1);
      const label = sprite.userData.label as string;
      const focused = label === activeLabel || label === hoveredLabel;
      const baseScale = 0.72 + depth * 0.36;
      const s = focused ? baseScale * 1.18 : baseScale;
      sprite.scale.set(s * 0.96, s * 0.252, 1);
      (sprite.material as THREE.SpriteMaterial).opacity = focused ? 1 : 0.28 + depth * 0.72;
    });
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
    camera.fov = width < 500 ? 48 : 38;
    camera.position.z = width < 500 ? 7.6 : 6.95;
    camera.updateProjectionMatrix();
    if (reduceMotion) renderOnce();
  };

  const renderOnce = () => {
    if (disposed || contextLost) return;
    updateSprites();
    renderer.render(scene, camera);
  };

  const clock = new THREE.Clock();
  const animate = () => {
    if (disposed || contextLost) return;
    raf = requestAnimationFrame(animate);
    const t = clock.elapsedTime;
    if (!dragging) {
      rotVelY = THREE.MathUtils.lerp(rotVelY, 0.0036, 0.03);
      rotVelX = THREE.MathUtils.lerp(rotVelX, 0.0005, 0.03);
      globe.rotation.y += rotVelY;
      globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + rotVelX, -1.1, 1.1);
    }
    core.rotation.y = -t * 0.6;
    core.rotation.x = t * 0.35;
    wireMesh.rotation.y = -t * 0.08;
    updateSprites();
    renderer.render(scene, camera);
  };

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    cancelAnimationFrame(raf);
  };
  const onContextRestored = () => {
    if (disposed) return;
    contextLost = false;
    if (reduceMotion) renderOnce();
    else animate();
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

  if (reduceMotion) renderOnce();
  else animate();

  const setTheme = (next: "dark" | "light") => {
    isDark = next === "dark";
    wireMat.color.setHex(isDark ? 0x9b82ff : 0x5a34e8);
    wireMat.opacity = isDark ? 0.11 : 0.08;
    latticeMat.color.setHex(isDark ? 0x4de8d9 : 0x07857c);
    latticeMat.opacity = isDark ? 0.17 : 0.13;
    coreMat.color.setHex(isDark ? 0x4de8d9 : 0x5a34e8);
    coreMat.opacity = isDark ? 0.42 : 0.3;

    const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
    sprites.forEach((sprite, i) => {
      const node = nodes[i];
      const nextTex = createLabelTexture(node.label, palette[node.groupIndex % palette.length], isDark);
      const mat = sprite.material as THREE.SpriteMaterial;
      spriteTextures[i]?.dispose();
      spriteTextures[i] = nextTex;
      mat.map = nextTex;
      mat.needsUpdate = true;
    });
    if (reduceMotion) renderOnce();
  };

  const setActiveLabel = (label: string | null) => {
    activeLabel = label;
    if (reduceMotion) renderOnce();
  };

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
    renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
    spriteTextures.forEach((t) => t.dispose());
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose?.();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { setTheme, setActiveLabel, dispose };
}
