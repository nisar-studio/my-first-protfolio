import { useEffect } from "react";

/**
 * Spawns a crisp radial energy ripple at click coordinates without React state churn.
 * Disabled under prefers-reduced-motion.
 */
export function ClickRipple() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const el = document.createElement("span");
      el.className = "click-ripple";
      el.setAttribute("aria-hidden", "true");
      el.style.left = `${event.clientX}px`;
      el.style.top = `${event.clientY}px`;
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 700);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
