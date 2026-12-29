import { useState } from "react";
import { BrainCircuit, Code2, LayoutGrid, Layers, Network, Orbit, Sparkles, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { skillGroups } from "../data/profile";
import { projects, type Project } from "../data/projects";
import type { Theme } from "../lib/hooks";
import { Section } from "./Section";
import { SkillConstellation } from "./SkillConstellation";

const icons: LucideIcon[] = [Code2, BrainCircuit, Network, Layers, Wrench];
const accents = [
  "text-cyan border-cyan/30 bg-cyan/10",
  "text-violet border-violet/35 bg-violet/10",
  "text-green border-green/30 bg-green/10",
  "text-cyan border-cyan/30 bg-cyan/10",
  "text-warn border-warn/30 bg-warn/10",
];

type Props = {
  theme: Theme;
  onOpenProject?: (project: Project) => void;
};

export function Skills({ theme, onOpenProject }: Props) {
  const [view, setView] = useState<"sphere" | "grid">("sphere");

  return (
    <Section
      id="skills"
      eyebrow="02 — Capabilities"
      title={
        <>
          Stack I <span className="text-gradient-flow font-serif italic font-normal">ship</span> with
        </>
      }
      description="Every skill below is backed by real code — imported, tested, or deployed inside the repositories showcased on this page."
      aside={
        <div className="flex flex-col items-start gap-2.5 md:items-end">
          <div
            role="group"
            aria-label="Skills view mode"
            className="inline-flex rounded-full border border-line-strong bg-panel-strong/75 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              aria-pressed={view === "sphere"}
              onClick={() => setView("sphere")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.08em] transition-colors ${
                view === "sphere" ? "bg-violet-soft text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <Orbit aria-hidden="true" size={12} />
              3D Sphere
            </button>
            <button
              type="button"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.08em] transition-colors ${
                view === "grid" ? "bg-violet-soft text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <LayoutGrid aria-hidden="true" size={12} />
              Grid
            </button>
          </div>
          <p className="max-w-[16rem] text-[0.7rem] leading-relaxed text-faint md:text-right">
            No fake percentage bars. Evidence lives in the architecture and test suites.
          </p>
        </div>
      }
    >
      {view === "sphere" ? (
        <div key="sphere" className="card-enter">
          <SkillConstellation theme={theme} onOpenProject={onOpenProject} />
        </div>
      ) : (
        <div key="grid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, index) => {
            const Icon = icons[index] ?? Code2;
            const accent = accents[index % accents.length];
            return (
              <article
                key={group.title}
                style={{ animationDelay: `${index * 45}ms` }}
                className="panel spotlight-card card-enter group flex h-full flex-col p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[0.98rem] font-semibold tracking-[-0.015em] text-ink">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-[0.75rem] text-faint">{group.caption}</p>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accent} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
                  </span>
                </div>
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${group.title} technologies`}>
                  {group.items.map((item) => (
                    <li key={item} className="tag group-hover:border-line-strong group-hover:text-ink/90">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}

          <aside
            style={{ animationDelay: "240ms" }}
            className="panel spotlight-card card-enter relative flex h-full flex-col justify-between gap-6 overflow-hidden border-violet/30 p-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_90%_at_0%_0%,color-mix(in_srgb,var(--violet)_20%,transparent),transparent_65%),radial-gradient(80%_75%_at_100%_100%,color-mix(in_srgb,var(--cyan)_12%,transparent),transparent_65%)]"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/35 bg-violet-soft px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-violet">
                <Sparkles aria-hidden="true" size={11} />
                Next up
              </span>
              <p className="mt-4 text-[0.92rem] leading-relaxed text-ink/92">
                Deep learning architectures, systematic LLM evaluation harnesses, and production-scale
                distributed systems are what I&apos;m actively deepening next.
              </p>
            </div>
            <p className="relative text-[0.73rem] leading-relaxed text-muted">
              Everything else above powers one of the {projects.length} curated projects below.
            </p>
          </aside>
        </div>
      )}
    </Section>
  );
}
