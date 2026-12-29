import { useEffect, useRef, useState } from "react";
import type { Theme } from "../lib/hooks";
import type { ContactOrbHandle } from "../three/contactOrb";

type Props = {
  theme: Theme;
  pulseKey?: number;
};

/** Lazy-loaded 3D holographic wireframe beacon beside the Contact heading. */
export function ContactOrb({ theme, pulseKey = 0 }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<ContactOrbHandle | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !hostRef.current) return;
    const host = hostRef.current;
    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("../three/contactOrb")
      .then(({ createContactOrb }) => {
        if (cancelled) return;
        handleRef.current = createContactOrb(host, themeRef.current, reduceMotion);
      })
      .catch(() => {
        // Decorative beacon fails silently without WebGL.
      });

    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [inView]);

  useEffect(() => {
    handleRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (pulseKey > 0) handleRef.current?.pulse();
  }, [pulseKey]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      onClick={() => handleRef.current?.pulse()}
      title="Interactive 3D beacon — click to pulse"
      className="relative hidden h-28 w-28 cursor-pointer overflow-hidden sm:block md:h-32 md:w-32"
    />
  );
}
