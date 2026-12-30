import { useCallback, useEffect, useRef, useState } from "react";

const HOLD_MS = 850;
const LEAVE_MS = 560;

type Props = {
  onDone: () => void;
};

/**
 * Fast, restrained editorial monogram curtain (~0.85s hold + 0.56s lift)
 * that opens cleanly into the Hero. Skippable and shown at most once per tab.
 */
export function IntroScreen({ onDone }: Props) {
  const [leaving, setLeaving] = useState(false);
  const leavingRef = useRef(false);
  const finished = useRef(false);
  const doneRef = useRef(onDone);
  const timersRef = useRef<number[]>([]);
  doneRef.current = onDone;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const complete = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    clearTimers();
    doneRef.current();
  }, [clearTimers]);

  const leave = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
  }, []);

  useEffect(() => {
    schedule(leave, HOLD_MS);
    schedule(complete, HOLD_MS + LEAVE_MS);
    return clearTimers;
  }, [leave, complete, schedule, clearTimers]);

  const skip = useCallback(() => {
    if (leavingRef.current) return;
    clearTimers();
    leave();
    schedule(complete, LEAVE_MS);
  }, [leave, complete, clearTimers, schedule]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button") && (event.key === "Enter" || event.key === " ")) return;
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skip]);

  return (
    <div
      className={`intro ${leaving ? "is-leaving" : ""}`}
      role="presentation"
      data-testid="intro"
      onClick={skip}
    >
      <div className="intro-center">
        <div className="intro-mark" aria-hidden="true">
          MN<span className="text-violet">.</span>
        </div>
        <p className="intro-name">Mohammed Nisaruddin</p>
        <div className="intro-progress" aria-hidden="true">
          <span className="intro-progress-fill" />
        </div>
      </div>

      <p className="sr-only">
        Opening the portfolio of Mohammed Nisaruddin. Press Escape or click anywhere to skip.
      </p>
    </div>
  );
}
