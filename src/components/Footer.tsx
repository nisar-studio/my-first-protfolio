import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "../data/profile";

const links = [
  { label: "GitHub", href: profile.github, Icon: Github, external: true },
  { label: "LinkedIn", href: profile.linkedin, Icon: Linkedin, external: true },
  { label: "Email", href: `mailto:${profile.email}`, Icon: Mail, external: false },
];

export function Footer() {
  const year = new Date().getFullYear();

  const backToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="relative border-t border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[-1px] h-[1px] bg-gradient-to-r from-transparent via-violet/50 to-transparent"
      />
      <div className="shell py-12 md:py-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <a
              href="#home"
              aria-label="Back to top"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-panel-strong text-sm font-semibold tracking-[-0.04em] text-ink shadow-[inset_0_1px_0_var(--specular)]"
            >
              M<span className="text-violet">.</span>
            </a>
            <div>
              <p className="text-sm font-semibold tracking-[-0.015em] text-ink">{profile.name}</p>
              <p className="mt-1 max-w-xs text-[0.8rem] leading-relaxed text-muted">
                AI &amp; ML student building grounded, verifiable, full-stack software.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ul className="flex items-center gap-2">
              {links.map(({ label, href, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer noopener" : undefined}
                    className="icon-link"
                    aria-label={label === "Email" ? "Email Mohammed Nisaruddin" : `${label} (opens in a new tab)`}
                  >
                    <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={backToTop}
              className="btn btn-ghost !px-4 !py-2 !text-[0.76rem]"
            >
              Back to top
              <ArrowUp aria-hidden="true" size={14} />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-6 text-[0.72rem] text-faint sm:flex-row sm:items-center">
          <p>
            © {year} {profile.name}. Crafted with care in Udupi, India.
          </p>
          <p>
            React 19 · TypeScript · Tailwind v4 · Three.js ·{" "}
            <a href={`mailto:${profile.email}`} className="transition-colors hover:text-ink">
              {profile.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
