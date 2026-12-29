import { ArrowRight, ArrowUpRight, Github, Linkedin, Mail, Sparkles } from "lucide-react";
import { profile } from "../data/profile";
import { featuredProjects } from "../data/projects";
import type { Theme } from "../lib/hooks";
import { AndroidStage } from "./AndroidStage";
import { Reveal } from "./Reveal";

const socials = [
  { label: "GitHub", href: profile.github, Icon: Github },
  { label: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
  { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
];

const proofStats = [
  { value: "104 / 2,500+", label: "Tech Zephyr 4.0 · IIT BBS" },
  { value: "Final Round", label: "ChronoForge · NITK Surathkal" },
  { value: "4 Live", label: "Deployed AI apps" },
  { value: "315+", label: "Automated tests" },
];

const tickerItems = [
  "Football Vision v2.0.1",
  "Tech Zephyr 4.0 Final Offline Round (104/2,500+)",
  "ChronoForge 2026 Final Round",
  "Google ADK 2.8.0",
  "React Three Fiber & Three.js",
  "FastAPI & Express",
  "RAG & Cosine Retrieval",
  "Grounded Gemini & Groq",
  "Finora AI",
  "BizPilot AI",
  "ComplyFlow",
  "FloodShield Ops",
];

type Props = {
  theme: Theme;
};

export function Hero({ theme }: Props) {
  const featuredName = featuredProjects[0]?.name ?? "Football Vision";

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28 pb-6 md:pt-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-grid mask-fade absolute inset-0 opacity-65" />
        <div className="hero-aurora absolute left-[68%] top-[44%] h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute -left-24 top-[18%] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(155,130,255,0.12),transparent_66%)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="shell relative grid w-full flex-1 items-center gap-6 py-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
        <div className="hero-copy order-last lg:order-first">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-panel-strong/80 px-3.5 py-1.5 text-[0.72rem] font-medium text-ink/90 shadow-[inset_0_1px_0_var(--specular)] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-65" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
                </span>
                {profile.availability}
              </span>
              <a
                href="#projects"
                className="group hidden items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.1em] text-muted transition-colors hover:border-violet/45 hover:text-ink sm:inline-flex"
              >
                <Sparkles aria-hidden="true" size={11} className="text-violet" />
                Featured build: {featuredName}
                <ArrowUpRight
                  aria-hidden="true"
                  size={12}
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </Reveal>

          <Reveal delay={70}>
            <p className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
              <span className="font-semibold text-ink">{profile.name}</span>
              <span aria-hidden="true" className="text-line-strong">/</span>
              <span>AI &amp; ML Engineer</span>
              <span aria-hidden="true" className="hidden text-line-strong sm:inline">/</span>
              <span className="hidden sm:inline">Full-Stack</span>
            </p>
          </Reveal>

          <Reveal delay={130}>
            <h1
              id="hero-heading"
              className="text-balance mt-4 max-w-[44rem] text-[2.65rem] font-medium leading-[0.96] tracking-[-0.048em] text-ink sm:text-[3.75rem] lg:text-[4.35rem]"
            >
              {profile.heroTitle.split(/(Intelligent)/).map((part, index) =>
                part === "Intelligent" ? (
                  <em
                    key={index}
                    className="text-gradient-flow font-serif font-normal italic tracking-[-0.02em]"
                  >
                    {part}
                  </em>
                ) : (
                  part
                ),
              )}
            </h1>
          </Reveal>

          <Reveal delay={190}>
            <p className="mt-5 max-w-xl text-[0.96rem] leading-[1.72] text-muted sm:text-[1.03rem]">
              {profile.heroDescription}
            </p>
          </Reveal>

          <Reveal delay={250}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn btn-primary group">
                Explore My Work
                <ArrowRight
                  aria-hidden="true"
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a href="#contact" className="btn btn-ghost">
                Get in Touch
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
              <ul className="ml-1 flex items-center gap-1.5" aria-label="Social links">
                {socials.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={href.startsWith("mailto:") ? undefined : "noreferrer noopener"}
                      aria-label={href.startsWith("mailto:") ? label : `${label} (opens in a new tab)`}
                      className="icon-link h-10 w-10"
                    >
                      <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={310}>
            <dl className="mt-10 grid grid-cols-2 gap-3 border-t border-line pt-6 sm:grid-cols-4">
              {proofStats.map((stat) => (
                <div key={stat.label} className="min-w-0">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="tabular text-[1.02rem] font-semibold tracking-[-0.025em] text-ink sm:text-[1.08rem]">
                    {stat.value}
                  </dd>
                  <p className="mt-0.5 text-[0.68rem] leading-snug text-faint">{stat.label}</p>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={60} className="relative order-first lg:order-last">
          <div className="hero-stage">
            <div aria-hidden="true" className="hero-orbit" />
            <div aria-hidden="true" className="hero-orbit hero-orbit--inner" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-5 hidden items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.22em] text-faint sm:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              MN.OS // 01
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-5 hidden font-mono text-[0.58rem] uppercase tracking-[0.22em] text-faint sm:block"
            >
              WebGL Studio
            </div>
            <AndroidStage theme={theme} className="relative z-10 h-full w-full" />
          </div>
        </Reveal>
      </div>

      {/* Seamless proof & capabilities ticker */}
      <div className="relative mt-6 border-y border-line/80 bg-bg-soft/45 py-3 backdrop-blur-sm">
        <div className="marquee-mask overflow-hidden" aria-hidden="true">
          <div className="marquee-track">
            {[...tickerItems, ...tickerItems].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-3 whitespace-nowrap font-mono text-[0.64rem] uppercase tracking-[0.16em] text-muted"
              >
                <span className="h-1 w-1 rounded-full bg-violet" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
