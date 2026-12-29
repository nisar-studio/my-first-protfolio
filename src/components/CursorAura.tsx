import { useEffect, useRef } from "react";

/**
 * Spring-lagged precision cursor ring for desktop fine pointers.
 * Pure DOM transform updates in rAF (zero React re-renders).
 */
export function CursorAura() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let raf = 0;

    const interactiveSelector = "a, button, [role='tab'], input, textarea, .project-card";

    const onPointerMove = (event: PointerEvent) => {
      tx = event.clientX;
      ty = event.clientY;
      if (!visible) {
        visible = true;
        rx = tx;
        ry = ty;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      const el = event.target as HTMLElement | null;
      const isInteractive = Boolean(el?.closest?.(interactiveSelector));
      targetScale = isInteractive ? 1.85 : 1;
      ring.dataset.hover = isInteractive ? "true" : "false";
    };

    const onPointerLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const onPointerDown = () => {
      targetScale = 0.78;
    };

    const onPointerUp = (event: PointerEvent) => {
      const el = event.target as HTMLElement | null;
      targetScale = el?.closest?.(interactiveSelector) ? 1.85 : 1;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      scale += (targetScale - scale) * 0.18;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    };

    tick();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-hover="false"
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[80] hidden h-8 w-8 rounded-full border border-violet/55 opacity-0 transition-opacity duration-300 md:block"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[81] hidden h-1.5 w-1.5 rounded-full bg-cyan opacity-0 shadow-[0_0_10px_var(--cyan)] transition-opacity duration-200 md:block"
      />
    </>
  );
}
