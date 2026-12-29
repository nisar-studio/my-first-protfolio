import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Smoothly animates a numeric metric when it enters the viewport.
 * Renders the final value immediately under prefers-reduced-motion.
 */
export function CountUp({
  to,
  suffix = "",
  prefix = "",
  durationMs = 1300,
  format = true,
  className = "",
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  format?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return to;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? to : 0;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setValue(to);
      return;
    }

    let raf = 0;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || started) return;
        started = true;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(to * eased));
          if (progress < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, durationMs]);

  const display = format ? value.toLocaleString("en-US") : String(value);

  return (
    <span ref={ref} className={`tabular ${className}`.trim()}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Cycles through concise role labels with a vertical clip-slide transition.
 */
export function RotatingRole({ roles, intervalMs = 2800 }: { roles: string[]; intervalMs?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (roles.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % roles.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [roles.length, intervalMs]);

  return (
    <span className="relative inline-flex h-[1.35em] overflow-hidden align-middle text-cyan">
      <span key={roles[index]} className="role-swap inline-block whitespace-nowrap">
        {roles[index]}
      </span>
    </span>
  );
}

/**
 * Subtly pulls an element toward the pointer on fine-pointer desktops.
 */
export function Magnetic({
  children,
  strength = 0.22,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(dx * strength).toFixed(2)}px, ${(dy * strength).toFixed(2)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = "translate3d(0, 0, 0)";
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`magnetic inline-flex ${className}`.trim()}>
      {children}
    </div>
  );
}
