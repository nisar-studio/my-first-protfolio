import { ArrowUpRight, Award, GraduationCap, Sparkles, Trophy } from "lucide-react";
import { credentials, type Credential } from "../data/profile";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const iconByKind: Record<Credential["kind"], typeof Award> = {
  Education: GraduationCap,
  Certification: Award,
  Hackathon: Trophy,
  Program: Sparkles,
};

export function Credentials() {
  const primary = credentials.slice(0, 6);
  const secondary = credentials.slice(6);

  return (
    <Section
      id="credentials"
      eyebrow="05 — Background"
      title={
        <>
          Education, <span className="font-serif italic font-normal text-muted">hackathons</span> &amp; credentials
        </>
      }
      description="Formal background, verified Forage credential, national hackathons, and AI programs sourced directly from my LinkedIn profile and public repositories."
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-[1.15rem] top-4 w-px bg-gradient-to-b from-violet/50 via-line to-transparent sm:left-[1.4rem]"
        />
        <ol className="space-y-4">
          {primary.map((credential, index) => {
            const Icon = iconByKind[credential.kind] ?? Award;
            return (
              <li key={credential.title}>
                <Reveal delay={index * 60}>
                  <div className="relative flex gap-5">
                    <span className="relative z-10 mt-6 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-bg text-violet sm:h-11 sm:w-11">
                      <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
                    </span>
                    <div className="panel flex-1 p-6 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-faint">
                            {credential.kind}
                          </p>
                          <h3 className="mt-2 text-[1.02rem] font-medium tracking-[-0.015em] text-ink sm:text-[1.1rem]">
                            {credential.title}
                          </h3>
                          <p className="mt-1 text-[0.84rem] text-muted">{credential.org}</p>
                        </div>
                        <span className="inline-flex items-center rounded-full border border-line bg-panel px-3 py-1 font-mono text-[0.68rem] tracking-[0.06em] text-muted">
                          {credential.meta}
                        </span>
                      </div>
                      <p className="mt-4 max-w-2xl text-[0.85rem] leading-relaxed text-muted">
                        {credential.detail}
                      </p>
                      {credential.credentialId || credential.credentialUrl ? (
                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-3.5">
                          {credential.credentialId ? (
                            <span className="font-mono text-[0.65rem] tracking-[0.06em] text-faint">
                              ID: {credential.credentialId}
                            </span>
                          ) : null}
                          {credential.credentialUrl ? (
                            <a
                              href={credential.credentialUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="group inline-flex items-center gap-1.5 text-[0.76rem] font-medium text-violet transition-opacity hover:opacity-80"
                            >
                              Verify credential
                              <ArrowUpRight
                                aria-hidden="true"
                                size={13}
                                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              />
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>

      {secondary.length > 0 ? (
        <Reveal delay={120}>
          <div className="mt-8 border-t border-line pt-7">
            <p className="eyebrow">More competitions &amp; AI programs</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {secondary.map((credential) => {
                const Icon = iconByKind[credential.kind] ?? Award;
                return (
                  <article key={credential.title} className="panel flex h-full flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-violet">
                          <Icon aria-hidden="true" size={14} strokeWidth={1.75} />
                        </span>
                        <div>
                          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-faint">
                            {credential.kind}
                          </p>
                          <h3 className="mt-1 text-[0.9rem] font-medium leading-snug tracking-[-0.01em] text-ink">
                            {credential.title}
                          </h3>
                          <p className="mt-0.5 text-[0.76rem] text-muted">{credential.org}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[0.62rem] text-muted">
                        {credential.meta}
                      </span>
                    </div>
                    <p className="text-[0.8rem] leading-relaxed text-muted">{credential.detail}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </Reveal>
      ) : null}
    </Section>
  );
}
