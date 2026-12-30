import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Theme } from "../lib/hooks";
import type { AndroidHandle } from "../three/photoAssembly";
import { RobotVisual } from "./RobotVisual";

export type AndroidStageRef = {
  setWireframe: (enabled: boolean) => void;
  replayAssembly: () => void;
  triggerPulse: () => void;
};

type Props = {
  theme: Theme;
  className?: string;
};

/**
 * Live 3D android. The WebGL scene module is loaded lazily so three.js never
 * blocks first paint, and the canvas fades in once the first frame is ready.
 */
export const AndroidStage = forwardRef<AndroidStageRef, Props>(function AndroidStage(
  { theme, className },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<AndroidHandle | null>(null);
  const themeRef = useRef(theme);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  themeRef.current = theme;

  useImperativeHandle(
    ref,
    () => ({
      setWireframe: (enabled) => handleRef.current?.setWireframe(enabled),
      replayAssembly: () => handleRef.current?.replayAssembly(),
      triggerPulse: () => handleRef.current?.triggerPulse(),
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("../three/photoAssembly")
      .then(({ createPhotoAssemblyScene }) => {
        if (cancelled) return;
        const handle = createPhotoAssemblyScene(host, themeRef.current, reduceMotion);
        if (!handle) {
          setStatus("failed");
          return;
        }
        handleRef.current = handle;
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    handleRef.current?.setTheme(theme);
  }, [theme]);

  if (status === "failed") return <RobotVisual />;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-state={status}
      className={`android-stage ${status === "ready" ? "is-ready" : ""} ${className ?? ""}`}
    />
  );
});
