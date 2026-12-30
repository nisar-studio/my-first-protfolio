import { useEffect, useRef } from "react";
import type { Theme } from "../lib/hooks";

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: "violet" | "cyan";
};

/**
 * Lightweight 60fps ambient neural constellation rendered behind the portfolio.
 * Gently reacts to pointer proximity, respects theme changes, pauses when hidden,
 * and disables itself under prefers-reduced-motion.
 */
export function NeuralCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    let raf = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const initNodes = () => {
      const count = width < 640 ? 22 : width < 1024 ? 32 : 44;
      nodes = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.3 + 0.9,
        hue: index % 3 === 0 ? "cyan" : "violet",
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) initNodes();
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (document.hidden) return;

      const isDark = themeRef.current === "dark";
      const violetRgb = isDark ? "217, 184, 126" : "140, 101, 37";
      const cyanRgb = isDark ? "244, 241, 234" : "20, 19, 17";
      const maxDist = width < 640 ? 105 : 138;
      const pointerDist = 155;

      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerDist && dist > 1) {
            const force = (1 - dist / pointerDist) * 0.014;
            n.vx += (dx / dist) * force;
            n.vy += (dy / dist) * force;
          }
        }

        // Gentle speed cap + damping keeps drift calm and hypnotic
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 0.72) {
          n.vx *= 0.94;
          n.vy *= 0.94;
        } else if (speed < 0.14) {
          n.vx *= 1.01;
          n.vy *= 1.01;
        }

        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -12) n.x = width + 12;
        else if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = height + 12;
        else if (n.y > height + 12) n.y = -12;
      }

      // Connect nearby nodes
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.075 : 0.055);
            const rgb = a.hue === "cyan" || b.hue === "cyan" ? cyanRgb : violetRgb;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Connect to cursor
        if (pointer.active) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerDist) {
            const alpha = (1 - dist / pointerDist) * (isDark ? 0.16 : 0.12);
            ctx.strokeStyle = `rgba(${a.hue === "cyan" ? cyanRgb : violetRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Draw node dot
        ctx.fillStyle = `rgba(${a.hue === "cyan" ? cyanRgb : violetRgb}, ${isDark ? 0.26 : 0.2})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
