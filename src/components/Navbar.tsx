import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { profile } from "../data/profile";
import { useActiveSection, useScrolled, type Theme } from "../lib/hooks";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "focus", label: "Focus" },
  { id: "credentials", label: "Background" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
];

const sectionIds = links.map((link) => link.id);

type NavbarProps = {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
};

export function Navbar({ theme, onToggleTheme, onOpenPalette }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  const scrolled = useScrolled();
  const progressRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`relative mx-auto max-w-[78rem] overflow-hidden rounded-full border transition-all duration-300 ${
          scrolled
            ? "border-line-strong shadow-[0_18px_46px_-22px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
            : "border-line backdrop-blur-xl"
        }`}
        style={{
          backgroundColor: scrolled
            ? "color-mix(in srgb, var(--bg-soft) 84%, transparent)"
            : "color-mix(in srgb, var(--bg-soft) 56%, transparent)",
          boxShadow: scrolled
            ? "inset 0 1px 0 var(--specular), 0 18px 46px -22px rgba(0,0,0,0.6)"
            : "inset 0 1px 0 var(--specular)",
        }}
      >
        <nav aria-label="Primary" className="flex h-[3.65rem] items-center justify-between gap-3 px-4 sm:px-5">
          <a
            href="#home"
            className="group flex shrink-0 items-center gap-2.5 text-[1rem] font-semibold tracking-[-0.03em] text-ink"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line-strong bg-panel-strong text-[0.72rem] font-semibold tracking-[-0.04em] shadow-[inset_0_1px_0_var(--specular)]">
              M<span className="text-violet">.</span>
            </span>
            <span className="hidden text-[0.78rem] font-medium tracking-[-0.01em] text-ink/90 xl:inline">
              {profile.name}
            </span>
            <span className="hidden text-[0.65rem] font-mono uppercase tracking-[0.16em] text-faint sm:inline xl:hidden">
              {profile.wordmark}
            </span>
            <span className="sr-only">— {profile.name}, back to top</span>
          </a>

          <div className="hidden items-center gap-0.5 rounded-full border border-line bg-panel/70 p-1 lg:flex">
            {links.map((link) => {
              const isActive = active === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`rounded-full px-2.5 py-1.5 text-[0.76rem] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-violet-soft text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--violet)_35%,transparent)]"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette (Ctrl+K)"
              title="Search & quick commands (Ctrl+K)"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 font-mono text-[0.62rem] text-muted transition-colors hover:border-violet/45 hover:text-ink sm:inline-flex"
            >
              <Search aria-hidden="true" size={12} />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded border border-line bg-panel-strong px-1 py-0.5 text-[0.55rem] text-faint">
                ⌘K
              </kbd>
            </button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} className="h-10 w-10 sm:h-9 sm:w-9" />
            <a href="#contact" className="btn btn-primary hidden !px-4 !py-2 !text-[0.78rem] sm:inline-flex">
              Let&apos;s Connect
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="icon-link h-10 w-10 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X aria-hidden="true" size={17} strokeWidth={1.75} />
              ) : (
                <Menu aria-hidden="true" size={17} strokeWidth={1.75} />
              )}
            </button>
          </div>
        </nav>

        <div
          ref={progressRef}
          aria-hidden="true"
          className="h-[1.5px] w-full origin-left scale-x-0 bg-violet opacity-80"
        />
      </div>

      <div id="mobile-menu" hidden={!menuOpen} className="mx-auto mt-2 max-w-[78rem] lg:hidden">
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-bg-soft/95 p-2 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenPalette();
            }}
            className="mb-1.5 flex min-h-[2.75rem] w-full items-center gap-2.5 rounded-xl border border-line bg-panel px-3.5 py-2 text-left text-sm font-medium text-muted transition-colors hover:border-violet/45 hover:text-ink"
          >
            <Search aria-hidden="true" size={15} className="text-violet" />
            <span className="flex-1">Search projects &amp; commands</span>
            <kbd className="rounded border border-line bg-panel-strong px-1.5 py-0.5 font-mono text-[0.6rem] text-faint">
              ⌘K
            </kbd>
          </button>
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active === link.id ? "location" : undefined}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active === link.id
                      ? "bg-violet-soft text-ink"
                      : "text-muted hover:bg-panel hover:text-ink"
                  }`}
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" size={14} className="opacity-50" />
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="btn btn-primary mt-2 w-full"
          >
            Let&apos;s Connect
            <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        </div>
      </div>
    </header>
  );
}
