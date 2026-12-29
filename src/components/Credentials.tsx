import { ArrowUpRight, Award, GraduationCap, Sparkles, Trophy } from "lucide-react";
import { credentials, type Credential } from "../data/profile";
import { CountUp } from "./MotionWidgets";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const iconByKind: Record<Credential["kind"], typeof Award> = {
  Education: GraduationCap,
  Certification: Award,
  Hackathon: Trophy,
  Program: Sparkles,
};

export function Credentials() {
  const education = credentials.find((c) => c.kind === "Education");
  const certification = credentials.find((c) => c.kind === "Certification");
  const flagshipHackathons = credentials
    .filter((c) => c.title.includes("Tech Zephyr") || c.title.includes("ChronoForge"))
    .sort((a, b) => Number(b.title.includes("Tech Zephyr")) - Number(a.title.includes("Tech Zephyr")));
  const rest = credentials.filter(
    (c) => c !== education && c !== certification && !flagshipHackathons.includes(c),
  );

  return (
    <Section
      id="credentials"
      eyebrow="05 — Milestones"
      title={
        <>
          Proof, <span className="text-gradient-flow font-serif italic font-normal">final rounds</span> &amp; credentials
        </>
      }
      description="National final-round selections, verified Forage certification, education, and AI programs — sourced strictly from my LinkedIn profile and public repos."
    >
      <div className="space-y-4">
        {/* Top Row: Two Flagship Final-Round Trophy Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {flagshipHackathons.map((item, index) => {
            const isZephyr = item.title.includes("Tech Zephyr");
            return (
              <Reveal key={item.title} delay={index * 70}>
                <article
                  data-tilt-max="3.2"
                  className={`panel spotlight-card tilt-card relative flex h-full flex-col justify-between gap-5 overflow-hidden border-warn/25 p-6 sm:p-7 ${
                    isZephyr ? "beam-card beam-card--warm" : ""
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_85%_at_100%_0%,color-mix(in_srgb,var(--warn)_14%,transparent),transparent_65%)]"
                  />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/35 bg-warn/10 px-2.5 py-1 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-warn">
                        <Trophy aria-hidden="true" size={11} />
                        {isZephyr ? "Final Offline Round" : "Final Round · Lead"}
                      </span>
                      <span className="tabular font-mono text-[0.68rem] text-muted">{item.meta}</span>
                    </div>
                    <p className="tabular mt-5 text-3xl font-medium tracking-[-0.04em] text-ink sm:text-[2.1rem]">
                      {isZephyr ? (
                        <>
                          <CountUp to={104} durationMs={1200} /> / 2,500+
                        </>
                      ) : (
                        "Team Lead"
                      )}
                    </p>
                    <p className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-warn/90">
                      {isZephyr ? "Teams selected · IIT Bhubaneswar" : "IET, NITK Surathkal · Team Nexora"}
                    </p>
                    <h3 className="mt-4 text-[1.02rem] font-medium tracking-[-0.015em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[0.78rem] text-faint">{item.org}</p>
                    <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">{item.detail}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Middle Row: Education & Verified Certification */}
        <div className="grid gap-4 md:grid-cols-2">
          {education ? (
            <Reveal delay={90}>
              <article className="panel spotlight-card flex h-full flex-col justify-between gap-4 p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-cyan">
                      <GraduationCap aria-hidden="true" size={14} />
                      {education.kind}
                    </span>
                    <span className="rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[0.64rem] text-muted">
                      {education.meta}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[1.08rem] font-medium tracking-[-0.02em] text-ink">
                    {education.title}
                  </h3>
                  <p className="mt-1 text-[0.84rem] text-muted">{education.org}</p>
                  <p className="mt-3 text-[0.83rem] leading-relaxed text-muted">{education.detail}</p>
                </div>
              </article>
            </Reveal>
          ) : null}

          {certification ? (
            <Reveal delay={140}>
              <article className="panel spotlight-card flex h-full flex-col justify-between gap-4 border-violet/25 p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-violet">
                      <Award aria-hidden="true" size={14} />
                      {certification.kind}
                    </span>
                    <span className="rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[0.64rem] text-muted">
                      {certification.meta}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[1.08rem] font-medium tracking-[-0.02em] text-ink">
                    {certification.title}
                  </h3>
                  <p className="mt-1 text-[0.84rem] text-muted">{certification.org}</p>
                  <p className="mt-3 text-[0.83rem] leading-relaxed text-muted">{certification.detail}</p>
                </div>
                {certification.credentialId || certification.credentialUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    {certification.credentialId ? (
                      <span className="font-mono text-[0.65rem] tracking-[0.06em] text-faint">
                        ID: {certification.credentialId}
                      </span>
                    ) : null}
                    {certification.credentialUrl ? (
                      <a
                        href={certification.credentialUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet-soft px-3.5 py-1.5 text-[0.74rem] font-medium text-ink transition-colors hover:border-violet hover:bg-violet/25"
                      >
                        Verify credential
                        <ArrowUpRight
                          aria-hidden="true"
                          size={13}
                          className="text-violet transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </article>
            </Reveal>
          ) : null}
        </div>

        {/* Bottom Compact Grid: Additional Hackathons & AI Programs */}
        {rest.length > 0 ? (
          <Reveal delay={160}>
            <div className="pt-4">
              <p className="eyebrow mb-4">More hackathons &amp; AI programs</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((credential) => {
                  const Icon = iconByKind[credential.kind] ?? Award;
                  return (
                    <article key={credential.title} className="panel spotlight-card flex h-full flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-strong text-violet">
                          <Icon aria-hidden="true" size={14} strokeWidth={1.75} />
                        </span>
                        <span className="shrink-0 rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[0.6rem] text-muted">
                          {credential.meta}
                        </span>
                      </div>
                      <div>
                        <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-faint">
                          {credential.kind}
                        </p>
                        <h3 className="mt-1 text-[0.9rem] font-medium leading-snug tracking-[-0.01em] text-ink">
                          {credential.title}
                        </h3>
                        <p className="mt-0.5 text-[0.74rem] text-muted">{credential.org}</p>
                      </div>
                      <p className="mt-auto text-[0.78rem] leading-relaxed text-muted">{credential.detail}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}
