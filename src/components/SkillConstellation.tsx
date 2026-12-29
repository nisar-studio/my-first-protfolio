import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Rotate3d } from "lucide-react";
import { skillGroups } from "../data/profile";
import { projects, type Project } from "../data/projects";
import type { Theme } from "../lib/hooks";
import type { SkillNode, SkillSphereHandle } from "../three/skillSphere";

const CORE_SKILLS: SkillNode[] = [
  { label: "Python", groupIndex: 0 },
  { label: "TypeScript", groupIndex: 0 },
  { label: "JavaScript", groupIndex: 0 },
  { label: "SQL", groupIndex: 0 },
  { label: "Generative AI", groupIndex: 1 },
  { label: "RAG", groupIndex: 1 },
  { label: "scikit-learn", groupIndex: 1 },
  { label: "pandas", groupIndex: 1 },
  { label: "Google ADK", groupIndex: 2 },
  { label: "Gemini API", groupIndex: 2 },
  { label: "Groq API", groupIndex: 2 },
  { label: "Pydantic", groupIndex: 2 },
  { label: "NetworkX", groupIndex: 2 },
  { label: "PostgreSQL", groupIndex: 2 },
  { label: "MongoDB", groupIndex: 2 },
  { label: "Firestore", groupIndex: 2 },
  { label: "React 19", groupIndex: 3 },
  { label: "FastAPI", groupIndex: 3 },
  { label: "Express", groupIndex: 3 },
  { label: "Three.js", groupIndex: 3 },
  { label: "Tailwind", groupIndex: 3 },
  { label: "WebSockets", groupIndex: 3 },
  { label: "Docker", groupIndex: 4 },
  { label: "Pytest", groupIndex: 4 },
];

type Props = {
  theme: Theme;
  onOpenProject?: (project: Project) => void;
};

export function SkillConstellation({ theme, onOpenProject }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SkillSphereHandle | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const [selected, setSelected] = useState<string>("Three.js");

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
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
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !hostRef.current) return;
    const host = hostRef.current;
    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("../three/skillSphere")
      .then(({ createSkillSphere }) => {
        if (cancelled) return;
        const handle = createSkillSphere(host, CORE_SKILLS, themeRef.current, reduceMotion, (label) => {
          setSelected(label);
        });
        if (!handle) {
          setStatus("failed");
          return;
        }
        handle.setActiveLabel("Three.js");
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
  }, [inView]);

  useEffect(() => {
    handleRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    handleRef.current?.setActiveLabel(selected);
  }, [selected]);

  const matchingProjects = useMemo(() => {
    const q = selected.toLowerCase();
    return projects.filter(
      (p) =>
        p.stack.some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase())) ||
        p.summary.toLowerCase().includes(q) ||
        p.implementation.some((line) => line.toLowerCase().includes(q)),
    );
  }, [selected]);

  const selectedGroup = useMemo(() => {
    const node = CORE_SKILLS.find((n) => n.label === selected);
    return skillGroups[node?.groupIndex ?? 0];
  }, [selected]);

  return (
    <div ref={wrapRef} className="panel beam-card spotlight-card grid overflow-hidden lg:grid-cols-[1.18fr_0.82fr]">
      <div className="relative min-h-[22rem] min-w-0 overflow-hidden border-b border-line sm:min-h-[26rem] lg:min-h-[27rem] lg:border-b-0 lg:border-r">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,color-mix(in_srgb,var(--violet)_16%,transparent),transparent_72%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-line bg-bg-soft/80 px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted backdrop-blur"
        >
          <Rotate3d size={12} className="text-cyan" />
          Drag to orbit · Click any node
        </div>
        {status === "failed" ? (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted">
            WebGL is unavailable in this browser — switch to Grid view to browse every skill.
          </div>
        ) : (
          <div
            ref={hostRef}
            role="img"
            aria-label="Interactive 3D constellation sphere of Mohammed Nisaruddin's verified technical stack"
            className="relative h-[22rem] w-full min-w-0 overflow-hidden sm:h-[26rem] lg:h-[27rem]"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-6 p-6 sm:p-7">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint">
            Selected node · {selectedGroup?.title}
          </p>
          <h3 className="text-gradient-flow mt-2 text-2xl font-semibold tracking-[-0.03em]">
            {selected}
          </h3>
          <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">
            {selectedGroup?.caption}.{" "}
            {matchingProjects.length > 0
              ? `Used across ${matchingProjects.length} showcased build${matchingProjects.length === 1 ? "" : "s"}.`
              : "Part of the broader development stack."}
          </p>

          {matchingProjects.length > 0 ? (
            <div className="mt-5">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-faint">
                Featured in
              </p>
              <ul className="mt-2.5 space-y-2">
                {matchingProjects.slice(0, 4).map((project) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => onOpenProject?.(project)}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-panel px-3.5 py-2.5 text-left transition-colors hover:border-violet/45 hover:bg-violet-soft"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[0.84rem] font-medium text-ink">
                          {project.name}
                        </span>
                        <span className="block truncate text-[0.7rem] text-muted">
                          {project.subtitle}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        size={14}
                        className="shrink-0 text-violet transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="border-t border-line pt-4">
          <p className="mb-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-faint">
            Quick focus
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["Three.js", "Google ADK", "FastAPI", "RAG", "NetworkX", "Groq API", "React 19", "Docker"].map(
              (skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setSelected(skill)}
                  className={`rounded-full border px-2.5 py-1 text-[0.68rem] font-medium transition-colors ${
                    selected === skill
                      ? "border-violet/50 bg-violet-soft text-ink"
                      : "border-line bg-panel text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {skill}
                </button>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
