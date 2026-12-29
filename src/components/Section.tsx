import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
};

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className = "",
  aside,
}: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-24 py-16 md:py-24 ${className}`}>
      <div className="shell">
        <Reveal>
          <div className="relative flex flex-col gap-5 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
            <span
              aria-hidden="true"
              className="section-rule absolute left-0 top-[-1px] h-[1.5px] w-36 bg-gradient-to-r from-violet via-cyan to-transparent"
            />
            <div className="max-w-2xl">
              <p className="eyebrow">{eyebrow}</p>
              <h2
                id={`${id}-heading`}
                className="mt-3.5 text-3xl font-medium leading-[1.06] tracking-[-0.035em] text-ink sm:text-4xl md:text-[2.95rem]"
              >
                {title}
              </h2>
              {description ? (
                <p className="mt-3.5 max-w-xl text-[0.95rem] leading-relaxed text-muted">{description}</p>
              ) : null}
            </div>
            {aside ? <div className="shrink-0">{aside}</div> : null}
          </div>
        </Reveal>
        <div className="mt-10 md:mt-12">{children}</div>
      </div>
    </section>
  );
}
