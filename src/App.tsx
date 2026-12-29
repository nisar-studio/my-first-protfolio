import { useCallback, useEffect, useState } from "react";
import { About } from "./components/About";
import { ClickRipple } from "./components/ClickRipple";
import { CommandPalette } from "./components/CommandPalette";
import { Contact } from "./components/Contact";
import { Credentials } from "./components/Credentials";
import { CursorAura } from "./components/CursorAura";
import { Exploring } from "./components/Exploring";
import { Footer } from "./components/Footer";
import { GitHubSection } from "./components/GitHubSection";
import { Hero } from "./components/Hero";
import { IntroScreen } from "./components/IntroScreen";
import { Navbar } from "./components/Navbar";
import { NeuralCanvas } from "./components/NeuralCanvas";
import { NotFound } from "./components/NotFound";
import { PortfolioTerminal } from "./components/PortfolioTerminal";
import { ProjectModal } from "./components/ProjectModal";
import { Projects } from "./components/Projects";
import { ScrollRail } from "./components/ScrollRail";
import { Skills } from "./components/Skills";
import type { Project } from "./data/projects";
import { useBodyScrollLock, useCardSpotlight, useRevealOnScroll, useTheme } from "./lib/hooks";

const basePath = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
const normalizedPath = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
const relativePath =
  basePath && (normalizedPath === basePath || normalizedPath.startsWith(`${basePath}/`))
    ? normalizedPath.slice(basePath.length) || "/"
    : normalizedPath;
const knownPaths = new Set(["/", "/index.html"]);
const INTRO_KEY = "mn-intro-seen";

const isKnownPath = knownPaths.has(relativePath);

/** Decide once per page load so React re-renders cannot re-trigger the intro. */
let introDecision: boolean | undefined;
function shouldPlayIntro() {
  if (introDecision !== undefined) return introDecision;
  introDecision = false;
  try {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion && !window.sessionStorage.getItem(INTRO_KEY)) {
      window.sessionStorage.setItem(INTRO_KEY, "1");
      introDecision = true;
    }
  } catch {
    introDecision = false;
  }
  return introDecision;
}

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const [introPlaying, setIntroPlaying] = useState(() => isKnownPath && shouldPlayIntro());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [quickProject, setQuickProject] = useState<Project | null>(null);

  useRevealOnScroll();
  useCardSpotlight();
  useBodyScrollLock(introPlaying);

  useEffect(() => {
    document.documentElement.dataset.intro = introPlaying ? "playing" : "done";
  }, [introPlaying]);

  useEffect(() => {
    if (!introPlaying) return;
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, [introPlaying]);

  useEffect(() => {
    if (!isKnownPath) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setTerminalOpen(false);
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openPalette = useCallback(() => {
    setTerminalOpen(false);
    setPaletteOpen(true);
  }, []);
  const openTerminal = useCallback(() => {
    setPaletteOpen(false);
    setTerminalOpen(true);
  }, []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);
  const closeQuickProject = useCallback(() => setQuickProject(null), []);

  if (!isKnownPath) {
    return (
      <>
        <a
          href="#main"
          className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg focus:not-sr-only"
        >
          Skip to content
        </a>
        <NotFound />
      </>
    );
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg focus:not-sr-only"
      >
        Skip to content
      </a>
      <NeuralCanvas theme={theme} />
      <CursorAura />
      <ClickRipple />
      <Navbar theme={theme} onToggleTheme={toggleTheme} onOpenPalette={openPalette} />
      <ScrollRail />
      <main id="main" className="relative z-10">
        <Hero theme={theme} onOpenTerminal={openTerminal} />
        <About />
        <Skills theme={theme} onOpenProject={setQuickProject} />
        <Projects />
        <Exploring />
        <Credentials />
        <GitHubSection />
        <Contact theme={theme} />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      {quickProject ? <ProjectModal project={quickProject} onClose={closeQuickProject} /> : null}
      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenProject={setQuickProject}
        onOpenTerminal={openTerminal}
      />
      <PortfolioTerminal
        open={terminalOpen}
        onClose={closeTerminal}
        theme={theme}
        onSetTheme={setTheme}
        onOpenProject={setQuickProject}
      />
      {introPlaying && <IntroScreen onDone={() => setIntroPlaying(false)} />}
    </>
  );
}
