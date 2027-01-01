import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Grid3X3,
  Linkedin,
  Mail,
  RefreshCw,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { profile } from "../data/profile";
import { featuredProjects, projects } from "../data/projects";
import type { Theme } from "../lib/hooks";
import { AndroidStage, type AndroidStageRef } from "./AndroidStage";
import { CountUp, Magnetic, RotatingRole } from "./MotionWidgets";
import { Reveal } from "./Reveal";

const socials = [
  { label: "GitHub", href: profile.github, Icon: Github },
  { label: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
  { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
];

const roles = [
  "AI & ML Engineer",
  "Agentic Systems Builder",
  "3D Web & Full-Stack Dev",
  "Grounded RAG Architect",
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
  onOpenTerminal?: () => void;
};

export function Hero({ theme, onOpenTerminal }: Props) {
  const featuredName = featuredProjects[0]?.name ?? "Football Vision";
  const liveCount = projects.filter((p) => p.live).length;
  const stageParallaxRef = useRef<HTMLDivElement>(null);
  const copyParallaxRef = useRef<HTMLDivElement>(null);
  const androidRef = useRef<AndroidStageRef>(null);
  const [wireframe, setWireframe] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggleWireframe = () => {
    const next = !wireframe;
    setWireframe(next);
    androidRef.current?.setWireframe(next);
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY, 900);
      const ratio = y / 900;
      if (stageParallaxRef.current) {
        stageParallaxRef.current.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(${(1 - ratio * 0.05).toFixed(3)})`;
      }
      if (copyParallaxRef.current) {
        copyParallaxRef.current.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0)`;
        copyParallaxRef.current.style.opacity = `${Math.max(0.18, 1 - ratio * 0.85).toFixed(3)}`;
      }
    };
    const onScroll = () => {
      if (raf === 0) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28 pb-6 md:pt-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-grid mask-fade absolute inset-0 opacity-45" />
        <div className="hero-aurora absolute left-[68%] top-[44%] h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="shell relative grid w-full flex-1 items-center gap-6 py-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
        <div ref={copyParallaxRef} className="hero-copy order-last will-change-transform lg:order-first">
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
            <p className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">
              <RotatingRole roles={roles} />
            </p>
          </Reveal>

          <h1
            id="hero-heading"
            className="mt-5 flex max-w-[44rem] flex-col gap-y-1.5 font-display text-[2.85rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:gap-y-2 sm:text-[3.9rem] lg:text-[4.45rem]"
          >
            <span className="hero-word block">
              <span
                className="hero-word-inner"
                style={{ "--word-delay": "90ms" } as React.CSSProperties}
              >
                {profile.firstName}
              </span>
            </span>{" "}
            <span className="hero-word block">
              <span
                className="hero-word-inner text-violet"
                style={{ "--word-delay": "170ms" } as React.CSSProperties}
              >
                {profile.name.replace(`${profile.firstName} `, "")}
              </span>
            </span>
          </h1>

          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-[1.12rem] font-medium leading-[1.38] tracking-[-0.015em] text-ink/90 sm:text-[1.28rem]">
              {profile.heroTitle}
            </p>
          </Reveal>

          <Reveal delay={210}>
            <p className="mt-3.5 max-w-xl text-[0.94rem] leading-[1.7] text-muted sm:text-[1rem]">
              {profile.heroDescription}
            </p>
          </Reveal>

          <Reveal delay={250}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href="#projects" className="btn btn-primary group">
                  Explore My Work
                  <ArrowRight
                    aria-hidden="true"
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>
              </Magnetic>
              <Magnetic strength={0.16}>
                <a href="#contact" className="btn btn-ghost">
                  Get in Touch
                  <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              </Magnetic>
              {onOpenTerminal ? (
                <button
                  type="button"
                  onClick={onOpenTerminal}
                  className="inline-flex h-[2.75rem] items-center gap-1.5 rounded-full border border-line-strong bg-panel-strong/65 px-3.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-muted backdrop-blur-md transition-colors hover:border-cyan/50 hover:bg-cyan/10 hover:text-cyan"
                  aria-label="Open interactive portfolio terminal"
                >
                  <Terminal aria-hidden="true" size={13} />
                  CLI
                </button>
              ) : null}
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
              <div className="min-w-0">
                <dt className="sr-only">Tech Zephyr 4.0 · IIT Bhubaneswar</dt>
                <dd className="tabular text-[1.02rem] font-semibold tracking-[-0.025em] text-ink sm:text-[1.08rem]">
                  <CountUp to={104} durationMs={1200} /> / 2,500+
                </dd>
                <p className="mt-0.5 text-[0.68rem] leading-snug text-faint">Tech Zephyr 4.0 · IIT BBS</p>
              </div>
              <div className="min-w-0">
                <dt className="sr-only">ChronoForge 2026 · NITK Surathkal</dt>
                <dd className="tabular text-[1.02rem] font-semibold tracking-[-0.025em] text-ink sm:text-[1.08rem]">
                  Final Round
                </dd>
                <p className="mt-0.5 text-[0.68rem] leading-snug text-faint">ChronoForge · NITK Surathkal</p>
              </div>
              <div className="min-w-0">
                <dt className="sr-only">Deployed AI apps</dt>
                <dd className="tabular text-[1.02rem] font-semibold tracking-[-0.025em] text-ink sm:text-[1.08rem]">
                  <CountUp to={liveCount} durationMs={900} suffix=" Live" />
                </dd>
                <p className="mt-0.5 text-[0.68rem] leading-snug text-faint">Deployed AI apps</p>
              </div>
              <div className="min-w-0">
                <dt className="sr-only">Automated tests</dt>
                <dd className="tabular text-[1.02rem] font-semibold tracking-[-0.025em] text-ink sm:text-[1.08rem]">
                  <CountUp to={315} durationMs={1400} suffix="+" />
                </dd>
                <p className="mt-0.5 text-[0.68rem] leading-snug text-faint">Automated tests</p>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={60} className="relative order-first lg:order-last">
          <div ref={stageParallaxRef} className="hero-stage cursor-pointer will-change-transform">
            <div aria-hidden="true" className="hero-orbit" />
            <div aria-hidden="true" className="hero-orbit hero-orbit--inner" />
            <AndroidStage ref={androidRef} theme={theme} className="relative z-10 h-full w-full" />
          </div>
          <div
            role="toolbar"
            aria-label="3D portrait controls"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line-strong bg-bg-soft/95 p-1 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.62)] backdrop-blur-xl"
          >
            <button
              type="button"
              disabled={reduceMotion}
              onClick={() => androidRef.current?.replayAssembly()}
              title={reduceMotion ? "Disabled under reduced motion" : "Replay 3D particle assembly"}
              className="inline-flex min-h-[2.25rem] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-panel-strong disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0"
            >
              <RefreshCw aria-hidden="true" size={11} />
              Assemble
            </button>
            <button
              type="button"
              disabled={reduceMotion}
              onClick={() => androidRef.current?.triggerPulse()}
              title={reduceMotion ? "Disabled under reduced motion" : "Trigger holographic scan pulse"}
              className="inline-flex min-h-[2.25rem] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-violet-soft hover:text-violet disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0"
            >
              <Zap aria-hidden="true" size={11} />
              Scan
            </button>
            <button
              type="button"
              aria-pressed={wireframe}
              onClick={toggleWireframe}
              title="Toggle 3D holographic wireframe scan"
              className={`inline-flex min-h-[2.25rem] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.08em] transition-colors sm:min-h-0 ${
                wireframe
                  ? "bg-violet-soft text-violet shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--violet)_48%,transparent)]"
                  : "text-ink hover:bg-panel-strong"
              }`}
            >
              <Grid3X3 aria-hidden="true" size={11} />
              Hologram
            </button>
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
