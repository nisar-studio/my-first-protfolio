import { useEffect, useState } from "react";

export type Repo = {
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  homepage: string | null;
  stars: number;
  updatedAt: string;
  fork: boolean;
};

type GitHubApiRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  homepage: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
};

const ENDPOINT =
  "https://api.github.com/users/nisar-studio/repos?per_page=100&sort=updated";
const CACHE_KEY = "mn-github-repos-cache-v1";
const CACHE_TTL_MS = 10 * 60 * 1000;

/** Verified public repositories (checked Dec 2026), used when the API is rate limited or offline. */
export const fallbackRepos: Repo[] = [
  {
    name: "nisar-studio",
    description: null,
    htmlUrl: "https://github.com/nisar-studio/nisar-studio",
    language: null,
    homepage: null,
    stars: 1,
    updatedAt: "2026-12-27T14:59:34Z",
    fork: false,
  },
  {
    name: "Complyflow",
    description: "Autonomous AI compliance agent built with Google ADK, Gemini and FastAPI.",
    htmlUrl: "https://github.com/nisar-studio/Complyflow",
    language: "Python",
    homepage: null,
    stars: 1,
    updatedAt: "2026-12-27T14:53:12Z",
    fork: false,
  },
  {
    name: "Football-vision",
    description: null,
    htmlUrl: "https://github.com/nisar-studio/Football-vision",
    language: "TypeScript",
    homepage: null,
    stars: 0,
    updatedAt: "2026-12-26T13:17:16Z",
    fork: false,
  },
  {
    name: "BizPilot-AI",
    description: null,
    htmlUrl: "https://github.com/nisar-studio/BizPilot-AI",
    language: "JavaScript",
    homepage: "https://biz-pilot-ai-gilt.vercel.app",
    stars: 0,
    updatedAt: "2026-12-06T10:53:05Z",
    fork: false,
  },
  {
    name: "BoundaryGuard",
    description: null,
    htmlUrl: "https://github.com/nisar-studio/BoundaryGuard",
    language: "HTML",
    homepage: null,
    stars: 0,
    updatedAt: "2026-11-24T18:31:44Z",
    fork: false,
  },
  {
    name: "FloodShield-Ops",
    description:
      "Autonomous pre-flood operations agent for climate-resilient cities | ChronoForge 2026 | Team Nexora",
    htmlUrl: "https://github.com/nisar-studio/FloodShield-Ops",
    language: "JavaScript",
    homepage: null,
    stars: 0,
    updatedAt: "2026-10-25T04:27:15Z",
    fork: false,
  },
  {
    name: "my-first-protfolio",
    description: null,
    htmlUrl: "https://github.com/nisar-studio/my-first-protfolio",
    language: "TypeScript",
    homepage: "https://my-first-protfolio-rho.vercel.app",
    stars: 0,
    updatedAt: "2026-10-23T06:06:08Z",
    fork: false,
  },
  {
    name: "Finora-AI",
    description: "Personal AI financial coach with deterministic metrics and grounded Gemini answers.",
    htmlUrl: "https://github.com/nisar-studio/Finora-AI",
    language: "TypeScript",
    homepage: "https://finora-ai-eta.vercel.app",
    stars: 1,
    updatedAt: "2026-09-21T03:53:37Z",
    fork: false,
  },
  {
    name: "Bynovix-AI",
    description: "Enterprise intelligence suite spanning analytics, forecasting, AI insight and governance.",
    htmlUrl: "https://github.com/nisar-studio/Bynovix-AI",
    language: "HTML",
    homepage: "https://bynovix-ai.netlify.app",
    stars: 1,
    updatedAt: "2026-09-14T10:47:09Z",
    fork: false,
  },
  {
    name: "Autonomous-Retail-Supply-Chain-Agent-Team_Codex",
    description: "Closed-loop multi-agent supply chain recovery system built for a hackathon.",
    htmlUrl:
      "https://github.com/nisar-studio/Autonomous-Retail-Supply-Chain-Agent-Team_Codex",
    language: "Python",
    homepage:
      "https://autonomous-retail-supply-chain-agent-teamcodex-ma7rk9npmp46ays.streamlit.app/",
    stars: 1,
    updatedAt: "2026-09-13T13:08:20Z",
    fork: false,
  },
  {
    name: "ResearchAI",
    description: "Turn any PDF into an AI study workspace with RAG chat, flashcards, quizzes and mind maps.",
    htmlUrl: "https://github.com/nisar-studio/ResearchAI",
    language: "JavaScript",
    homepage: "https://research-ai-lilac.vercel.app",
    stars: 2,
    updatedAt: "2026-08-05T15:20:51Z",
    fork: false,
  },
];

type CachePayload = {
  savedAt: number;
  repos: Repo[];
};

function readCache(): Repo[] | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachePayload;
    if (!Array.isArray(parsed.repos) || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return parsed.repos.length > 0 ? parsed.repos : null;
  } catch {
    return null;
  }
}

function writeCache(repos: Repo[]) {
  try {
    const payload: CachePayload = { savedAt: Date.now(), repos };
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Session storage can be blocked in strict privacy contexts.
  }
}

type State = {
  repos: Repo[];
  status: "loading" | "ready" | "error";
};

export function useGitHubRepos(): State {
  const [state, setState] = useState<State>(() => {
    const cached = typeof window !== "undefined" ? readCache() : null;
    return cached ? { repos: cached, status: "ready" } : { repos: [], status: "loading" };
  });

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setState({ repos: cached, status: "ready" });
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    let cancelled = false;

    fetch(ENDPOINT, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
        return response.json() as Promise<GitHubApiRepo[]>;
      })
      .then((data) => {
        if (cancelled) return;
        const repos: Repo[] = data
          .filter((repo) => !repo.fork)
          .map((repo) => ({
            name: repo.name,
            description: repo.description,
            htmlUrl: repo.html_url,
            language: repo.language,
            homepage: repo.homepage,
            stars: repo.stargazers_count,
            updatedAt: repo.pushed_at,
            fork: repo.fork,
          }));
        const nextRepos = repos.length > 0 ? repos : fallbackRepos;
        if (repos.length > 0) writeCache(repos);
        setState({ repos: nextRepos, status: "ready" });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ repos: fallbackRepos, status: "error" });
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return state;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
