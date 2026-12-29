import { ArrowUpRight, Compass } from "lucide-react";
import { exploring, profile } from "../data/profile";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const loopSteps = ["Monitor", "Detect", "Plan", "Act", "Verify", "Adapt"];

export function Exploring() {
  return (
    <Section
      id="focus"
      eyebrow="04 — Craft"
      title={
        <>
          How I <span className="text-gradient-flow font-serif italic font-normal">engineer</span> AI systems
        </>
      }
      description="Five focus areas that show up directly in shipped code above — not just in a bookmark folder."
    >
      <div className="grid gap-4 lg:grid-cols-[0.82fr_1.18fr]">
        <Reveal>
          <div className="panel spotlight-card relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_75%_at_0%_0%,color-mix(in_srgb,var(--violet)_20%,transparent),transparent_68%),radial-gradient(75%_65%_at_100%_100%,color-mix(in_srgb,var(--cyan)_10%,transparent),transparent_70%)]"
            />
            <div className="relative">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet/35 bg-violet-soft text-violet shadow-[inset_0_1px_0_var(--specular)]">
                <Compass aria-hidden="true" size={17} strokeWidth={1.75} />
              </span>
              <p className="mt-6 text-balance font-serif text-[1.6rem] leading-[1.24] text-ink sm:text-[1.88rem]">
                “A feature only looks finished when it genuinely works.”
              </p>
              <p className="mt-4 max-w-xs text-[0.84rem] leading-relaxed text-muted">
                Every repo separates real computation from simulated fixtures, exposes failure states,
                and verifies before acting.
              </p>

              <div className="mt-7 border-t border-line pt-5">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-faint">
                  The closed loop I keep building
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {loopSteps.map((step, index) => (
                    <div
                      key={step}
                      className="rounded-xl border border-line bg-panel-strong/75 px-3 py-2.5 shadow-[inset_0_1px_0_var(--specular)]"
                    >
                      <span className="font-mono text-[0.58rem] text-violet">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="mt-0.5 text-[0.76rem] font-medium leading-tight text-ink/90">{step}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[0.72rem] leading-relaxed text-faint">
                  Replanning when an action fails is what turns a demo into an agent.
                </p>
              </div>
            </div>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer noopener"
              className="group relative mt-8 inline-flex items-center gap-2 text-[0.82rem] font-medium text-ink transition-colors hover:text-violet"
            >
              See what I&apos;m building now
              <ArrowUpRight
                aria-hidden="true"
                size={14}
                className="text-violet transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
              <span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
          </div>
        </Reveal>

        <div className="panel overflow-hidden">
          <ul className="divide-y divide-line">
            {exploring.map((area, index) => (
              <li key={area.title}>
                <Reveal delay={index * 55}>
                  <div className="group relative flex gap-4 p-5 transition-colors duration-200 hover:bg-panel-strong/55 sm:p-6">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-4 left-0 w-[2px] origin-center scale-y-0 rounded-full bg-gradient-to-b from-violet to-cyan transition-transform duration-300 group-hover:scale-y-100"
                    />
                    <span className="mt-0.5 font-mono text-[0.7rem] tracking-[0.08em] text-violet/80">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[0.98rem] font-medium tracking-[-0.015em] text-ink">
                        {area.title}
                      </h3>
                      <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{area.body}</p>
                      <p className="mt-2.5 inline-flex items-center rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-cyan/90">
                        {area.signal}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
