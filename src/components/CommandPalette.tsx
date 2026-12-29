import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Github,
  Linkedin,
  Mail,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { profile } from "../data/profile";
import { projects, type Project } from "../data/projects";
import { useBodyScrollLock, useCopyToClipboard, useRootInert, type Theme } from "../lib/hooks";

type Action = {
  id: string;
  group: "Projects" | "Navigate" | "Quick Actions";
  title: string;
  subtitle?: string;
  keywords?: string;
  Icon: typeof Search;
  run: () => void;
};

type Props = {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenProject: (project: Project) => void;
  onOpenTerminal?: () => void;
};

const navTargets = [
  { id: "home", label: "Home", sub: "Hero & 3D android" },
  { id: "about", label: "About", sub: "Engineering philosophy & profile" },
  { id: "skills", label: "Capabilities", sub: "Languages, AI/ML & stack" },
  { id: "projects", label: "Selected Work", sub: "Curated projects & filters" },
  { id: "focus", label: "Craft", sub: "Closed-loop AI principles" },
  { id: "credentials", label: "Milestones", sub: "Final rounds, education & Forage" },
  { id: "github", label: "GitHub", sub: "Live repositories feed" },
  { id: "contact", label: "Contact", sub: "Send an email or copy address" },
];

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onOpenProject,
  onOpenTerminal,
}: Props) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef(true);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const { copied, copy } = useCopyToClipboard();

  useBodyScrollLock(open);
  useRootInert(open);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    restoreFocusRef.current = true;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      if (restoreFocusRef.current) {
        previouslyFocused?.focus?.();
      }
    };
  }, [open]);

  const actions = useMemo<Action[]>(() => {
    const projectActions: Action[] = projects.map((project) => ({
      id: `project-${project.id}`,
      group: "Projects",
      title: project.name,
      subtitle: project.subtitle,
      keywords: `${project.categories.join(" ")} ${project.stack.join(" ")}`,
      Icon: Sparkles,
      run: () => {
        restoreFocusRef.current = false;
        onClose();
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
        onOpenProject(project);
      },
    }));

    const navActions: Action[] = navTargets.map((item) => ({
      id: `nav-${item.id}`,
      group: "Navigate",
      title: item.label,
      subtitle: item.sub,
      Icon: Compass,
      run: () => {
        restoreFocusRef.current = false;
        onClose();
        document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
      },
    }));

    const quickActions: Action[] = [
      ...(onOpenTerminal
        ? [
            {
              id: "open-terminal",
              group: "Quick Actions" as const,
              title: "Open interactive terminal",
              subtitle: "Local portfolio CLI shell (help, projects, open, theme)",
              keywords: "cli shell console command",
              Icon: Terminal,
              run: () => {
                restoreFocusRef.current = false;
                onClose();
                window.setTimeout(() => onOpenTerminal(), 0);
              },
            },
          ]
        : []),
      {
        id: "toggle-theme",
        group: "Quick Actions",
        title: `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
        subtitle: "Toggle studio lighting mode",
        Icon: theme === "dark" ? Sun : Moon,
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "copy-email",
        group: "Quick Actions",
        title: copied ? "Email copied to clipboard" : `Copy ${profile.email}`,
        subtitle: "Direct contact address",
        Icon: copied ? Check : Copy,
        run: () => {
          void copy(profile.email);
        },
      },
      {
        id: "open-github",
        group: "Quick Actions",
        title: "Open GitHub profile",
        subtitle: "github.com/nisar-studio",
        Icon: Github,
        run: () => {
          window.open(profile.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "open-linkedin",
        group: "Quick Actions",
        title: "Open LinkedIn profile",
        subtitle: "linkedin.com/in/mohammed-nisaruddin-88a8ab415",
        Icon: Linkedin,
        run: () => {
          window.open(profile.linkedin, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "mailto",
        group: "Quick Actions",
        title: "Compose email",
        subtitle: profile.email,
        Icon: Mail,
        run: () => {
          window.location.href = `mailto:${profile.email}`;
          onClose();
        },
      },
    ];

    return [...quickActions, ...projectActions, ...navActions];
  }, [theme, onToggleTheme, onClose, onOpenProject, onOpenTerminal, copied, copy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (action) =>
        action.title.toLowerCase().includes(q) ||
        action.subtitle?.toLowerCase().includes(q) ||
        action.keywords?.toLowerCase().includes(q) ||
        action.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!open) return null;

  const grouped = (["Quick Actions", "Projects", "Navigate"] as const)
    .map((group) => ({ group, items: filtered.filter((a) => a.group === group) }))
    .filter((entry) => entry.items.length > 0);

  let flatIndex = -1;

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") return;
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      const target = filtered[selected] ?? filtered[0];
      if (target) {
        // Run after the Enter key event finishes dispatching so the newly opened modal's close button isn't activated.
        window.setTimeout(() => target.run(), 0);
      }
    }
  };

  return createPortal(
    <div
      className="modal-backdrop-in fixed inset-0 z-[95] flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="modal-panel-in beam-card w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-bg-soft/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search aria-hidden="true" size={17} className="shrink-0 text-violet" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Jump to a project, section, or action..."
            aria-label="Search commands"
            className="w-full bg-transparent text-[0.92rem] text-ink placeholder:text-faint focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <X aria-hidden="true" size={14} />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No matches for “{query}”. Try “Football”, “RAG”, or “theme”.
            </p>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 pb-1.5 pt-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-faint">
                  {group}
                </p>
                <ul role="listbox" aria-label={group}>
                  {items.map((item) => {
                    flatIndex += 1;
                    const idx = flatIndex;
                    const active = idx === selected;
                    const Icon = item.Icon;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setSelected(idx)}
                          onClick={item.run}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            active ? "bg-violet-soft text-ink" : "text-muted hover:text-ink"
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                              active
                                ? "border-violet/45 bg-panel-strong text-violet"
                                : "border-line bg-panel text-faint"
                            }`}
                          >
                            <Icon aria-hidden="true" size={14} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.86rem] font-medium text-ink">
                              {item.title}
                            </span>
                            {item.subtitle ? (
                              <span className="block truncate text-[0.72rem] text-muted">
                                {item.subtitle}
                              </span>
                            ) : null}
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            size={13}
                            className={`shrink-0 transition-transform ${
                              active ? "translate-x-0 text-violet opacity-100" : "-translate-x-1 opacity-0"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 font-mono text-[0.6rem] text-faint">
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
