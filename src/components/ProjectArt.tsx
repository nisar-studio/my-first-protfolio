import { ExternalLink, Sparkles } from "lucide-react";
import type { ProjectVisual } from "../data/projects";

export const projectArtworkBg: Record<ProjectVisual, string> = {
  football: "bg-[#05080f]",
  finora: "bg-[#09090d]",
  bizpilot: "bg-[#0d0d12]",
  comply: "bg-[#eceae0]",
  floodshield: "bg-[#0f161f]",
  research: "bg-[#0b1026]",
  bynovix: "bg-[#0a0a0c]",
  supply: "bg-[#0b111c]",
  boundaryguard: "bg-[#0c1220]",
};

export const projectTheme: Record<
  ProjectVisual,
  { glowA: string; glowB: string; address: string; chip: string }
> = {
  football: {
    glowA: "rgba(217, 184, 126, 0.16)",
    glowB: "rgba(244, 241, 234, 0.08)",
    address: "football-vision · 3d arena",
    chip: "60 FPS R3F",
  },
  finora: {
    glowA: "rgba(217, 184, 126, 0.13)",
    glowB: "rgba(244, 241, 234, 0.07)",
    address: "finora-ai-eta.vercel.app",
    chip: "Integer Math",
  },
  bizpilot: {
    glowA: "rgba(217, 184, 126, 0.15)",
    glowB: "rgba(244, 241, 234, 0.06)",
    address: "biz-pilot-ai-gilt.vercel.app",
    chip: "Groq 120B",
  },
  comply: {
    glowA: "rgba(217, 184, 126, 0.12)",
    glowB: "rgba(244, 241, 234, 0.07)",
    address: "complyflow · adk 2.8",
    chip: "SSE Agent",
  },
  floodshield: {
    glowA: "rgba(217, 184, 126, 0.14)",
    glowB: "rgba(244, 241, 234, 0.07)",
    address: "floodshield · chronoforge",
    chip: "83.3% Verified",
  },
  research: {
    glowA: "rgba(217, 184, 126, 0.13)",
    glowB: "rgba(244, 241, 234, 0.06)",
    address: "research-ai-lilac.vercel.app",
    chip: "Cosine RAG",
  },
  bynovix: {
    glowA: "rgba(217, 184, 126, 0.14)",
    glowB: "rgba(244, 241, 234, 0.07)",
    address: "bynovix-ai.netlify.app",
    chip: "22 RLS Tables",
  },
  supply: {
    glowA: "rgba(217, 184, 126, 0.16)",
    glowB: "rgba(244, 241, 234, 0.06)",
    address: "streamlit.app · team codex",
    chip: "104 / 2,500+",
  },
  boundaryguard: {
    glowA: "rgba(217, 184, 126, 0.14)",
    glowB: "rgba(244, 241, 234, 0.06)",
    address: "boundaryguard · local sim",
    chip: "Fail-Closed",
  },
};

const altText: Record<ProjectVisual, string> = {
  football:
    "Football Vision 3D Match Arena showing floodlit stadium, 22 articulated players, Voronoi pitch control overlay, and defensive block lines",
  finora:
    "Finora AI live web application landing page highlighting deterministic financial coaching grounded in real ledger data",
  bizpilot:
    "BizPilot AI dark-mode AI Copilot running Groq GPT-OSS 120B with the 4-step Agent Execution Trace and extracted order details",
  comply:
    "ComplyFlow autonomous compliance platform landing page featuring evidence-grounded AI audit workflow",
  floodshield:
    "FloodShield Ops Verification tab showing 83 percent reachability verified, safety threshold cleared, and baseline versus plan scores",
  research:
    "ResearchAI live web application landing page for converting PDFs into grounded RAG summaries, flashcards, and quizzes",
  bynovix:
    "Bynovix AI Executive Overview dashboard displaying canonical seed metrics: 42.8M records, $18.6M forecast, 91% confidence, AI insights, and risk monitor",
  supply:
    "Autonomous Supply Chain Recovery live Streamlit dashboard showing recovery target, delivered units, cost, carbon footprint, and inventory shortage alert",
  boundaryguard:
    "BoundaryGuard live scenario results displaying ALLOWED, BLOCKED, and ASK USER policy engine verdicts",
};

const baseUrl = import.meta.env.BASE_URL || "/";

export function ProjectArtwork({
  visual,
  alt,
  priority = false,
  fit = "cover",
}: {
  visual: ProjectVisual;
  alt?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
}) {
  return (
    <img
      src={`${baseUrl}projects/${visual}.webp`}
      alt={alt ?? altText[visual]}
      width={1280}
      height={800}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      className={`h-full w-full select-none ${
        fit === "contain" ? "object-contain" : "object-cover object-top"
      }`}
    />
  );
}

/**
 * Studio presentation frame: puts each real built-app screenshot inside a
 * floating frosted-glass browser window over a bespoke ambient color halo.
 */
export function ProjectShowcase({
  visual,
  liveUrl,
  priority = false,
  featured = false,
  interactiveUrl = false,
}: {
  visual: ProjectVisual;
  liveUrl?: string;
  priority?: boolean;
  featured?: boolean;
  interactiveUrl?: boolean;
}) {
  const theme = projectTheme[visual];
  const isLive = Boolean(liveUrl);

  return (
    <div
      className={`shot-stage flex h-full w-full items-center justify-center overflow-hidden ${
        featured ? "px-5 py-8 sm:px-9 sm:py-11 lg:px-10 lg:py-12" : "px-4 pt-5 pb-4 sm:px-5 sm:pt-6 sm:pb-5"
      }`}
    >
      {/* Ambient studio grid + dual bespoke radial halos */}
      <div aria-hidden="true" className="shot-stage-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="shot-aura pointer-events-none absolute -left-[10%] -top-[18%] h-[78%] w-[78%] rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${theme.glowA}, transparent 68%)` }}
      />
      <div
        aria-hidden="true"
        className="shot-aura pointer-events-none absolute -bottom-[22%] -right-[12%] h-[76%] w-[76%] rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${theme.glowB}, transparent 68%)` }}
      />

      {/* Floating glass browser window */}
      <div
        className={`browser-frame relative z-10 w-full overflow-hidden rounded-xl border border-white/15 bg-[#0a0c14]/95 ${
          featured ? "browser-frame--featured max-w-[38rem]" : ""
        }`}
      >
        <div className="flex h-6 items-center gap-2 border-b border-white/10 bg-[#12110f]/95 px-2.5 sm:h-7 sm:px-3">
          <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/22" />
            <span className="h-2 w-2 rounded-full bg-white/16" />
            <span className="h-2 w-2 rounded-full bg-white/12" />
          </span>

          {interactiveUrl && liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className="mx-auto inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[0.58rem] text-white/75 transition-colors hover:border-cyan/50 hover:text-white"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green" />
              <span className="truncate">{theme.address}</span>
              <ExternalLink aria-hidden="true" size={10} className="shrink-0 opacity-70" />
            </a>
          ) : (
            <span className="mx-auto inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/8 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[0.54rem] text-white/60 sm:text-[0.58rem]">
              {isLive ? (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green shadow-[0_0_6px_rgba(110,231,168,0.85)]" />
              ) : null}
              <span className="truncate">{theme.address}</span>
            </span>
          )}

          <span className="hidden shrink-0 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-white/40 sm:inline">
            {theme.chip}
          </span>
        </div>

        <div className={`art-shimmer relative aspect-[16/10] w-full overflow-hidden ${projectArtworkBg[visual]}`}>
          <ProjectArtwork visual={visual} priority={priority} />
          {/* Subtle glass reflection gradient across top edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/[0.08] to-transparent"
          />
        </div>
      </div>

      {/* Floating telemetry pills on Featured #01 showcase */}
      {featured ? (
        <>
          <div
            aria-hidden="true"
            className="spec-float pointer-events-none absolute left-4 top-4 z-20 hidden items-center gap-1.5 rounded-full border border-white/14 bg-[#12110f]/88 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-[#f4f1ea]/88 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#d9b87e]" />
            Voronoi Pitch Control
          </div>
          <div
            aria-hidden="true"
            className="spec-float spec-float--2 pointer-events-none absolute bottom-4 right-5 z-20 hidden items-center gap-1.5 rounded-full border border-white/14 bg-[#12110f]/88 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-[#f4f1ea]/88 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:flex"
          >
            <Sparkles size={11} className="text-[#d9b87e]" />
            IFAB Laws 9–14 · 69 Tests
          </div>
        </>
      ) : null}
    </div>
  );
}
