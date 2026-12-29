import * as THREE from "three";

export type ContactOrbHandle = {
  setTheme: (theme: "dark" | "light") => void;
  pulse: () => void;
  dispose: () => void;
};

/**
 * Compact holographic Three.js wireframe beacon + orbital energy rings
 * displayed inside the Contact section.
 */
export function createContactOrb(
  host: HTMLElement,
  theme: "dark" | "light",
  reduceMotion: boolean,
): ContactOrbHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  let isDark = theme === "dark";
  let disposed = false;
  let contextLost = false;
  let raf = 0;
  let flare = 0;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);
  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
  camera.position.set(0, 0, 4.1);

  const group = new THREE.Group();
  scene.add(group);

  const outerMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x9b82ff : 0x5a34e8,
    wireframe: true,
    transparent: true,
    opacity: isDark ? 0.55 : 0.42,
  });
  const outer = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), outerMat);

  const innerMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x4de8d9 : 0x07857c,
    wireframe: true,
    transparent: true,
    opacity: isDark ? 0.72 : 0.58,
  });
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), innerMat);

  const ringAMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x4de8d9 : 0x07857c,
    transparent: true,
    opacity: isDark ? 0.45 : 0.34,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.012, 8, 72), ringAMat);
  ringA.rotation.set(1.18, 0.35, 0);

  const ringBMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x9b82ff : 0x5a34e8,
    transparent: true,
    opacity: isDark ? 0.36 : 0.28,
  });
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.008, 8, 72), ringBMat);
  ringB.rotation.set(-0.92, -0.5, 0.25);

  group.add(outer, inner, ringA, ringB);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.tx = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1.5, 1.5);
    pointer.ty = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1.5, 1.5);
  };
  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  let lastW = 0;
  let lastH = 0;
  const resize = () => {
    const w = Math.round(host.clientWidth);
    const h = Math.round(host.clientHeight);
    if (w <= 0 || h <= 0 || (w === lastW && h === lastH)) return;
    lastW = w;
    lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduceMotion) renderOnce();
  };

  const renderOnce = () => {
    if (disposed || contextLost) return;
    renderer.render(scene, camera);
  };

  const clock = new THREE.Clock();
  const animate = () => {
    if (disposed || contextLost) return;
    raf = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    flare = Math.max(0, flare - delta * 1.6);

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 3.5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 3.5);

    outer.rotation.y = t * 0.28 + pointer.x * 0.3;
    outer.rotation.x = t * 0.16 - pointer.y * 0.2;
    inner.rotation.y = -t * 0.65;
    inner.rotation.z = t * 0.42;
    ringA.rotation.z = t * 0.32;
    ringB.rotation.z = -t * 0.22;

    const breath = 1 + Math.sin(t * 2.2) * 0.035 + flare * 0.18;
    group.scale.setScalar(breath);
    outerMat.opacity = (isDark ? 0.55 : 0.42) + flare * 0.35;
    innerMat.opacity = (isDark ? 0.72 : 0.58) + flare * 0.25;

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
    outerMat.color.setHex(isDark ? 0x9b82ff : 0x5a34e8);
    innerMat.color.setHex(isDark ? 0x4de8d9 : 0x07857c);
    ringAMat.color.setHex(isDark ? 0x4de8d9 : 0x07857c);
    ringBMat.color.setHex(isDark ? 0x9b82ff : 0x5a34e8);
    if (reduceMotion) renderOnce();
  };

  const pulse = () => {
    if (reduceMotion) return;
    flare = 1;
  };

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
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

  return { setTheme, pulse, dispose };
}
