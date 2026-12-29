import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Terminal, X } from "lucide-react";
import { about, credentials, profile, skillGroups } from "../data/profile";
import { projects, type Project } from "../data/projects";
import { useBodyScrollLock, useRootInert, type Theme } from "../lib/hooks";

type Entry = {
  id: number;
  command: string;
  lines: string[];
  tone?: "default" | "accent" | "warn";
};

const AVAILABLE_COMMANDS = [
  "help",
  "about",
  "skills",
  "projects",
  "open",
  "hackathons",
  "contact",
  "theme dark",
  "theme light",
  "clear",
  "exit",
];

type Props = {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  onOpenProject: (project: Project) => void;
};

export function PortfolioTerminal({ open, onClose, theme, onSetTheme, onOpenProject }: Props) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<Entry[]>([
    {
      id: 0,
      command: "boot --portfolio",
      lines: [
        "MN.OS Interactive Portfolio CLI v1.0 (local deterministic shell)",
        "Type 'help' to see available commands, or 'open football' to launch a case study.",
      ],
      tone: "accent",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef(true);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const idRef = useRef(1);

  useBodyScrollLock(open);
  useRootInert(open);

  useEffect(() => {
    if (!open) return;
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
      if (restoreFocusRef.current) previouslyFocused?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [entries, open]);

  if (!open) return null;

  const push = (command: string, lines: string[], tone: Entry["tone"] = "default") => {
    const id = idRef.current++;
    setEntries((prev) => [...prev, { id, command, lines, tone }]);
  };

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);
    setInput("");

    const lower = trimmed.toLowerCase();
    if (lower === "clear") {
      setEntries([]);
      return;
    }
    if (lower === "exit" || lower === "quit") {
      onClose();
      return;
    }
    if (lower === "help") {
      push(
        trimmed,
        [
          "about               — Engineering philosophy & background",
          "skills              — Verified stack across 5 groups",
          "projects            — List all 9 curated projects",
          "open <name>         — Open a project case study (e.g. open football)",
          "hackathons          — Final rounds, hackathons & Forage cert",
          "contact             — Email, GitHub & LinkedIn",
          "theme dark | light  — Switch site lighting live",
          "clear | exit        — Clear screen or close terminal",
        ],
        "accent",
      );
      return;
    }
    if (lower === "about") {
      push(trimmed, [profile.name, profile.headline, "", ...about.paragraphs]);
      return;
    }
    if (lower === "skills") {
      push(
        trimmed,
        skillGroups.map((g) => `[${g.title}]  ${g.items.join(", ")}`),
      );
      return;
    }
    if (lower === "projects") {
      push(
        trimmed,
        projects.map(
          (p, i) =>
            `${String(i + 1).padStart(2, "0")}. ${p.name}${p.live ? "  [LIVE]" : ""}  — ${p.subtitle}`,
        ),
        "accent",
      );
      return;
    }
    if (lower.startsWith("open ")) {
      const q = lower.slice(5).trim();
      const match = projects.find(
        (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q),
      );
      if (!match) {
        push(trimmed, [`No project matched '${q}'. Try 'projects' to list valid names.`], "warn");
        return;
      }
      restoreFocusRef.current = false;
      onClose();
      window.setTimeout(() => {
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
        onOpenProject(match);
      }, 0);
      return;
    }
    if (lower === "hackathons" || lower === "milestones") {
      push(
        trimmed,
        credentials
          .filter((c) => c.kind === "Hackathon" || c.kind === "Certification")
          .map((c) => `• ${c.title} (${c.meta}) — ${c.org}`),
        "accent",
      );
      return;
    }
    if (lower === "contact") {
      push(trimmed, [
        `Email    : ${profile.email}`,
        `GitHub   : ${profile.github}`,
        `LinkedIn : ${profile.linkedin}`,
        `Location : ${profile.location}`,
      ]);
      return;
    }
    if (lower === "theme dark" || lower === "theme light") {
      const targetTheme: Theme = lower.endsWith("dark") ? "dark" : "light";
      onSetTheme(targetTheme);
      push(trimmed, [`Theme switched to ${targetTheme} mode.`], "accent");
      return;
    }
    if (lower === "theme") {
      push(trimmed, [`Current theme: ${theme}. Use 'theme dark' or 'theme light'.`]);
      return;
    }
    push(trimmed, [`Command not found: '${trimmed}'. Type 'help' for available commands.`], "warn");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      execute(input);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      const q = input.toLowerCase();
      const match = AVAILABLE_COMMANDS.find((cmd) => cmd.startsWith(q));
      if (match) setInput(match);
    }
  };

  return createPortal(
    <div
      className="modal-backdrop-in fixed inset-0 z-[95] flex items-end justify-center bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive portfolio terminal"
        className="modal-panel-in beam-card flex h-[78vh] max-h-[36rem] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-line-strong bg-[#07080f]/95 text-[#e8ebf5] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5 font-mono text-[0.68rem] text-white/70">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <Terminal aria-hidden="true" size={13} className="ml-2 text-[#4de8d9]" />
            <span>nisar@portfolio:~</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden="true" size={14} />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto p-4 font-mono text-[0.78rem] leading-relaxed sm:p-5"
          onClick={() => inputRef.current?.focus()}
        >
          {entries.map((entry) => (
            <div key={entry.id} className="mb-4 last:mb-0">
              <p className="flex items-center gap-2 text-[#4de8d9]">
                <span className="text-[#9b82ff]">❯</span>
                <span>{entry.command}</span>
              </p>
              <div
                className={`mt-1.5 space-y-1 pl-4 ${
                  entry.tone === "warn"
                    ? "text-[#f0be73]"
                    : entry.tone === "accent"
                      ? "text-[#d9d4ff]"
                      : "text-white/75"
                }`}
              >
                {entry.lines.map((line, i) => (
                  <p key={i} className="whitespace-pre-wrap break-words">
                    {line || "\u00A0"}
                  </p>
                ))}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 px-4 py-2 font-mono text-[0.62rem]">
          {["help", "projects", "hackathons", "open football", "contact"].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => execute(cmd)}
              className="rounded-full border border-white/15 px-2.5 py-0.5 text-white/65 transition-colors hover:border-[#4de8d9]/60 hover:text-[#4de8d9]"
            >
              {cmd}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 border-t border-white/10 bg-black/30 px-4 py-3 font-mono text-[0.82rem]">
          <span className="text-[#9b82ff]" aria-hidden="true">
            ❯
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a command (try 'help' or 'open bizpilot')..."
            aria-label="Terminal command input"
            spellCheck={false}
            autoComplete="off"
            className="w-full bg-transparent text-white placeholder:text-white/35 focus:outline-none"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
