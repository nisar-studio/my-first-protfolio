import { useActiveSection } from "../lib/hooks";

const chapters = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "focus", label: "Craft" },
  { id: "credentials", label: "Milestones" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
];

const chapterIds = chapters.map((c) => c.id);

/** Subtle vertical chapter dot rail floating on the right edge on wide screens. */
export function ScrollRail() {
  const active = useActiveSection(chapterIds);

  return (
    <nav
      aria-label="Page sections"
      className="pointer-events-none fixed right-2.5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex 2xl:right-5"
    >
      {chapters.map((chapter) => {
        const isActive = active === chapter.id;
        return (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            aria-label={`Jump to ${chapter.label}`}
            aria-current={isActive ? "location" : undefined}
            className="pointer-events-auto group relative flex items-center justify-end py-0.5"
          >
            <span
              className={`pointer-events-none absolute right-4 translate-x-2 whitespace-nowrap rounded-full border border-line bg-bg-soft/95 px-2.5 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted opacity-0 shadow-sm backdrop-blur transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 ${
                isActive ? "border-violet/45 text-ink 2xl:translate-x-0 2xl:opacity-100" : ""
              }`}
            >
              {chapter.label}
            </span>
            <span
              className={`block shrink-0 rounded-full transition-all duration-300 ${
                isActive
                  ? "h-5 w-1.5 bg-gradient-to-b from-violet to-cyan shadow-[0_0_10px_var(--cyan)]"
                  : "h-1.5 w-1.5 bg-line-strong group-hover:bg-violet"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
