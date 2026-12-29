import { ArrowUpRight, Check, Copy, Github, GraduationCap, Linkedin, Mail, MapPin, Sparkles, Trophy } from "lucide-react";
import { about, profile } from "../data/profile";
import { useCopyToClipboard } from "../lib/hooks";
import { CountUp } from "./MotionWidgets";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const infoIcons = [MapPin, GraduationCap, Sparkles, Trophy];

const quickMetrics = [
  { value: 11, label: "Public GitHub repos", detail: "End-to-end builds with source & docs" },
  { value: 9, label: "Curated case studies", detail: "Each paired with architecture diagrams" },
  { value: 5, label: "Hackathons & challenges", detail: "IIT BBS, NITK Surathkal & more" },
];

export function About() {
  const { copied, copy } = useCopyToClipboard();

  return (
    <Section
      id="about"
      eyebrow="01 — About"
      title={
        <>
          Engineered for <span className="text-gradient-flow font-serif italic font-normal">truth</span>, not hype
        </>
      }
      description="I build AI products where deterministic code owns the math, rules, and state transitions — and language models handle reasoning, retrieval, and explanation."
    >
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Narrative Lead Card */}
        <Reveal className="lg:col-span-7">
          <div className="panel spotlight-card flex h-full flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="font-serif text-[1.48rem] leading-[1.32] text-ink sm:text-[1.78rem]">
                “Deterministic where money, rules, and safety matter. Agentic where human language is messy.”
              </p>
              <div className="mt-6 space-y-4">
                {about.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-[0.93rem] leading-[1.78] text-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-2">
                {about.interests.map((interest) => (
                  <span key={interest} className="tag hover:border-violet/45 hover:text-ink">
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-violet"
              >
                <Github aria-hidden="true" size={15} />
                nisar-studio
                <ArrowUpRight
                  aria-hidden="true"
                  size={13}
                  className="text-faint transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
                <span className="sr-only"> (opens GitHub in a new tab)</span>
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-violet"
              >
                <Linkedin aria-hidden="true" size={15} />
                LinkedIn
                <ArrowUpRight
                  aria-hidden="true"
                  size={13}
                  className="text-faint transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
                <span className="sr-only"> (opens LinkedIn in a new tab)</span>
              </a>
              <button
                type="button"
                onClick={() => copy(profile.email)}
                className="group inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                {copied ? (
                  <Check aria-hidden="true" size={15} className="text-green" />
                ) : (
                  <Copy aria-hidden="true" size={14} />
                )}
                {copied ? "Email copied" : profile.email}
              </button>
            </div>
          </div>
        </Reveal>

        {/* Identity Card */}
        <Reveal delay={100} className="lg:col-span-5">
          <aside aria-label="Profile details" className="panel spotlight-card tilt-card flex h-full flex-col overflow-hidden" data-tilt-max="3">
            <div className="relative border-b border-line p-6">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(85%_120%_at_12%_0%,color-mix(in_srgb,var(--violet)_22%,transparent),transparent_70%)]"
              />
              <div className="relative flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet/35 bg-gradient-to-br from-violet/20 to-cyan/10 text-lg font-semibold tracking-[-0.04em] text-ink shadow-[inset_0_1px_0_var(--specular)]">
                  MN<span className="text-violet">.</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[0.95rem] font-semibold tracking-[-0.015em] text-ink">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 text-[0.78rem] leading-snug text-muted">{profile.headline}</p>
                </div>
              </div>
            </div>

            <dl className="flex-1 divide-y divide-line">
              {about.info.map((item, index) => {
                const Icon = infoIcons[index] ?? Sparkles;
                return (
                  <div key={item.label} className="px-6 py-4">
                    <dt className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-panel-strong text-violet">
                        <Icon aria-hidden="true" size={12} />
                      </span>
                      <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-faint">
                        {item.label}
                      </span>
                    </dt>
                    <dd className="mt-1.5 pl-[2.15rem] text-[0.83rem] leading-relaxed text-ink/90">
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="flex items-center justify-between border-t border-line px-6 py-4">
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex items-center gap-2 text-[0.8rem] font-medium text-violet transition-opacity hover:opacity-80"
              >
                <Mail aria-hidden="true" size={14} />
                Start a conversation
                <ArrowUpRight
                  aria-hidden="true"
                  size={13}
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-green">
                <span className="h-1.5 w-1.5 rounded-full bg-green" />
                Available
              </span>
            </div>
          </aside>
        </Reveal>

        {/* Bottom 3-stat bento strip */}
        {quickMetrics.map((metric, index) => (
          <Reveal key={metric.label} delay={140 + index * 60} className="lg:col-span-4">
            <div className="panel spotlight-card tilt-card flex h-full items-center gap-4 px-6 py-5" data-tilt-max="3.5">
              <span className="tabular text-3xl font-medium tracking-[-0.04em] text-ink">
                <CountUp to={metric.value} durationMs={1100} />
              </span>
              <div className="min-w-0 border-l border-line pl-4">
                <p className="text-[0.82rem] font-medium text-ink/90">{metric.label}</p>
                <p className="mt-0.5 text-[0.72rem] text-faint">{metric.detail}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
