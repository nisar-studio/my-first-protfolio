/**
 * Project content is derived strictly from each repository's public README,
 * dependency manifests, and source tree on github.com/nisar-studio (checked
 * December 2026). Every live URL listed returned HTTP 200 during verification.
 */

export type ProjectVisual =
  | "football"
  | "finora"
  | "bizpilot"
  | "comply"
  | "floodshield"
  | "research"
  | "bynovix"
  | "supply"
  | "boundaryguard";

export type ArchNodeTone = "neutral" | "violet" | "cyan" | "warn" | "green";

export type ArchNode = {
  id: string;
  label: string;
  sub?: string;
  /** Column index (0..3) in the left-to-right flow grid. */
  col: number;
  /** Row index (0..2) inside its column. */
  row: number;
  tone?: ArchNodeTone;
};

export type ArchEdge = {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  loop?: boolean;
  tone?: "violet" | "cyan" | "warn" | "green";
};

export type ArchitectureSpec = {
  caption: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
};

export type Project = {
  id: string;
  name: string;
  subtitle: string;
  categories: string[];
  year: string;
  tier: "featured" | "selected" | "additional";
  summary: string;
  problem: string;
  features: string[];
  implementation: string[];
  stack: string[];
  repo: string;
  repoName: string;
  live?: string;
  liveNote?: string;
  primaryLanguage: string;
  visual: ProjectVisual;
  featured?: boolean;
  limits?: string;
  highlights?: string[];
  metrics?: string;
  architecture: ArchitectureSpec;
};

export const projects: Project[] = [
  {
    id: "football-vision",
    name: "Football Vision",
    subtitle: "3D tactical match intelligence & officiating platform",
    categories: ["3D & WebGL", "Generative AI", "Full-stack"],
    year: "2026",
    tier: "featured",
    featured: true,
    primaryLanguage: "TypeScript",
    metrics: "v2.0.1 · 69 pytest tests · 141 files",
    summary:
      "A decoupled 3D football intelligence platform where pure Python computes ball aerodynamics, IFAB Laws 9–14 verdicts, and spatial xG, React Three Fiber renders a 60 FPS broadcast stadium, and Gemini explains incidents with pruned, verified citations.",
    highlights: [
      "Deterministic 10Hz physics, IFAB rule engine & 21×14 spatial analytics",
      "60Hz React Three Fiber stadium with Mixamo athletes & GLSL Voronoi pitch control",
      "69 offline pytest tests, Hudl StatsBomb 360° ETL & dist/ secret scanner",
    ],
    problem:
      "Sports analytics tools either show flat 2D charts disconnected from real match geometry or wrap unverified match commentary in generic LLM prompts. Football Vision enforces honest 3-tier data provenance (Simulated, Historical Event-Reconstructed, Live Telemetry) and separates truth computation from rendering and explanation.",
    features: [
      "3D Match Arena on a canonical 105m × 68m Y-up FIFA pitch with 5 GSAP camera presets, wet PBR turf, HDR IBL lighting, GPU-instanced crowd waves, reactive nets, and 22 Mixamo skeletal athletes",
      "Rule Vision overlays: geometric IFAB Laws 9–14 verdicts, offside plane, foul markers, 4 curated VAR scenarios, and interactive 10-case referee decision quiz",
      "Tactical Vision overlays: 21×14 spatial heatmaps, passing networks, movement trails, geometric xG shot maps, 3D shot arcs, elastic defensive lines, and GLSL Voronoi pitch control",
      "Historical Explorer importing Hudl StatsBomb Open Data & 360° freeze-frames (honestly tagged as event-reconstructed rather than raw 25Hz optical tracking)",
      "Live Match Centre via API-Football v3 (60s TTL cache + WebSockets) that renders an explicit unconfigured empty state when no key is set",
      "Evidence-grounded Gemini AI Analyst that returns structured JSON and prunes any unverified event ID or IFAB law citation before caching",
    ],
    implementation: [
      "Python/FastAPI backend with SQLAlchemy async, Alembic migrations, PostgreSQL (asyncpg) / local SQLite (aiosqlite), slowapi rate limiting, and Unified Match Data Contract (UMDC) Pydantic v2 schemas",
      "React 19 + TypeScript + Vite + React Three Fiber / Three.js / Drei + Zustand 60Hz keyframe interpolation buffer with pre-allocated scratch math (zero per-frame GC churn)",
      "Split production bundles separating three-core, r3f-ecosystem, and lazy routes, guarded by a post-build verify-no-secrets.mjs scanner",
      "Render native Python blueprint (render.yaml) and Vercel SPA rewrite config ready for deployment; 69 offline unit/API/smoke tests",
    ],
    stack: [
      "React 19",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "GSAP",
      "Zustand",
      "FastAPI",
      "SQLAlchemy",
      "Alembic",
      "PostgreSQL",
      "Gemini API",
      "Pytest",
    ],
    repo: "https://github.com/nisar-studio/Football-vision",
    repoName: "nisar-studio/Football-vision",
    visual: "football",
    limits:
      "Configured for Render + Vercel (render.yaml and vercel.json included), but no public live URL is published yet. Live fixtures require an API-Football key; historical replays are event-reconstructed from StatsBomb Open Data.",
    architecture: {
      caption: "Decoupled 3-layer Unified Match Data Contract (UMDC) flow from deterministic physics to 60Hz WebGL and pruned Gemini citations.",
      nodes: [
        { id: "sim", label: "10Hz Physics Sim", sub: "Magnus + Utility AI", col: 0, row: 0, tone: "violet" },
        { id: "sb", label: "StatsBomb 360°", sub: "Open Data ETL", col: 0, row: 1, tone: "neutral" },
        { id: "live", label: "API-Football v3", sub: "60s TTL cache", col: 0, row: 2, tone: "neutral" },
        { id: "umdc", label: "FastAPI + UMDC", sub: "PG / SQLite chunks", col: 1, row: 1, tone: "cyan" },
        { id: "rules", label: "IFAB Rule Engine", sub: "Laws 9–14 + xG", col: 2, row: 0, tone: "green" },
        { id: "ai", label: "Gemini Analyst", sub: "Pruned citations", col: 2, row: 2, tone: "violet" },
        { id: "r3f", label: "60Hz R3F Arena", sub: "Three.js + GLSL", col: 3, row: 1, tone: "cyan" },
      ],
      edges: [
        { from: "sim", to: "umdc", tone: "violet" },
        { from: "sb", to: "umdc" },
        { from: "live", to: "umdc", label: "WS" },
        { from: "umdc", to: "rules", tone: "cyan" },
        { from: "umdc", to: "ai", label: "evidence" },
        { from: "rules", to: "ai", dashed: true },
        { from: "rules", to: "r3f", tone: "cyan" },
        { from: "umdc", to: "r3f", tone: "cyan" },
        { from: "ai", to: "r3f", tone: "violet" },
      ],
    },
  },
  {
    id: "finora-ai",
    name: "Finora AI",
    subtitle: "Personal AI financial coach",
    categories: ["Generative AI", "Full-stack"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "TypeScript",
    metrics: "3 services · Integer paise math · Live",
    summary:
      "A financial coach built on one rule: the model never does the arithmetic. Every metric is computed in code first, then explained in plain language by Gemini with a 'Sources used' panel.",
    problem:
      "Most “AI finance” demos either let the model invent numbers or skip the financial maths entirely. A coach that is confidently wrong about your balance is worse than no coach at all.",
    features: [
      "Dashboard with balance, income vs. expenses, category breakdown and month-over-month comparison",
      "Real transaction ledger — add, edit, delete, filter by type or category, with pagination",
      "Intelligence view: risk indicator, expense forecast with visible confidence percentage, and anomaly detection against personal category averages",
      "AI coach citing the exact computed metrics behind each answer in a “Sources used” panel",
      "Savings goals with target amounts, optional deadlines and auto-save",
      "Honest low-data states (“still building your history”) instead of overconfident thin-data insights",
    ],
    implementation: [
      "Three isolated services: React 19 + TypeScript web app, Node.js/Express API, and an internal-only Python FastAPI intelligence service",
      "Deterministic metrics live in the Node API using integer paise (never float currency); the Python service runs risk, least-squares forecast, pattern, and anomaly analysis with pandas, NumPy, and scikit-learn",
      "Resilient fallback (computeNodeIntelligence) keeps intelligence endpoints available if the Python service is unreachable",
      "Clerk JWT auth, MongoDB Atlas persistence, Helmet/rate limiting, Zod validation, and unit/integration tests with Vitest",
    ],
    stack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "FastAPI",
      "MongoDB Atlas",
      "Clerk",
      "Gemini API",
      "scikit-learn",
      "Vitest",
    ],
    repo: "https://github.com/nisar-studio/Finora-AI",
    repoName: "nisar-studio/Finora-AI",
    live: "https://finora-ai-eta.vercel.app",
    liveNote: "The demo is behind Clerk sign-in, and the Render-hosted API can take ~30–50s to wake on a free instance.",
    visual: "finora",
    architecture: {
      caption: "The browser talks only to Express; integer-paise metrics are verified before reaching Gemini or the internal FastAPI ML service.",
      nodes: [
        { id: "web", label: "React 19 Web", sub: "Clerk + Recharts", col: 0, row: 1, tone: "cyan" },
        { id: "api", label: "Express API", sub: "Clerk JWT + Zod", col: 1, row: 1, tone: "violet" },
        { id: "db", label: "MongoDB Atlas", sub: "Integer paise", col: 2, row: 0, tone: "green" },
        { id: "ml", label: "FastAPI ML", sub: "Internal X-ML-KEY", col: 2, row: 2, tone: "neutral" },
        { id: "gem", label: "Gemini Coach", sub: "Explains only", col: 3, row: 1, tone: "violet" },
      ],
      edges: [
        { from: "web", to: "api", label: "JWT", tone: "cyan" },
        { from: "api", to: "db" },
        { from: "api", to: "ml", label: "internal" },
        { from: "ml", to: "api", dashed: true },
        { from: "api", to: "gem", label: "verified JSON", tone: "violet" },
      ],
    },
  },
  {
    id: "bizpilot-ai",
    name: "BizPilot AI",
    subtitle: "Bounded agentic copilot for Indian MSMEs",
    categories: ["AI Agents", "Full-stack"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "JavaScript",
    metrics: "TechSiege 2026 · 9 tools · Live",
    summary:
      "Built for TechSiege 2026 (24-hour hackathon at Alva's Institute of Engineering & Technology): turns messy English, Kanglish, and voice orders (en-IN) into stock-verified GST quotations and atomic two-phase fulfillment with zero LLM math.",
    problem:
      "Small retail MSMEs manage orders across WhatsApp messages, phone calls, and walk-ins. Staff check shelves manually and accidentally oversell limited sizes, while unconstrained AI chatbots hallucinate discounts and GST totals.",
    features: [
      "Multilingual & Voice-to-Agent (en-IN) intake handling English and Kanglish orders with 4 one-click demo chips",
      "Transparent 4-step Agent Execution Trace: Intent Extraction → Catalog & Stock Check → Risk & Delivery Guard → Pricing & Human Gate",
      "72-hour duplicate order guard, shortage detection with same-size catalog alternatives, and offline MOCK_DEMO failover",
      "Human-in-the-loop Approval Centre to edit quantities (e.g. 20 → 10) or reject drafts before any quote leaves the shop",
      "Downloadable ReportLab GST quotation PDFs paired with a WhatsApp Business preview modal",
      "Atomic two-phase stock ledger (on_hand / reserved / available) separating draft quotes, RESERVE, and DISPATCH",
    ],
    implementation: [
      "Owned core backend & AI copilot (feat/nisar-core) on a 4-person branch workflow: FastAPI, SQLAlchemy ORM (8 models), SQLite, Pydantic, and ReportLab",
      "Groq API (openai/gpt-oss-120b) handles strict-JSON intent extraction only; 9 deterministic Python tools own pricing, 5% GST, bulk discounts, and inventory writes",
      "React 19 + Vite 8 + Tailwind CSS v4 frontend using the native Web Speech API (en-IN) and Studio Light / Carbon-Black Dark themes",
      "Verified with 14/14 automated pytest scenario tests and clean oxlint (0 warnings, 0 errors)",
    ],
    stack: [
      "React 19",
      "Vite 8",
      "Tailwind CSS",
      "FastAPI",
      "SQLAlchemy",
      "SQLite",
      "Groq API",
      "Pydantic",
      "ReportLab",
      "Web Speech API",
      "Pytest",
    ],
    repo: "https://github.com/nisar-studio/BizPilot-AI",
    repoName: "nisar-studio/BizPilot-AI",
    live: "https://biz-pilot-ai-gilt.vercel.app",
    liveNote: "Uses offline MOCK_DEMO fallback gracefully when Groq API credentials are unavailable.",
    visual: "bizpilot",
    architecture: {
      caption: "Groq extracts structured intent only; 9 deterministic Python tools and a human approval gate protect every rupee and stock unit.",
      nodes: [
        { id: "in", label: "Voice / Kanglish", sub: "Web Speech en-IN", col: 0, row: 1, tone: "cyan" },
        { id: "groq", label: "Groq Extractor", sub: "gpt-oss-120b JSON", col: 1, row: 0, tone: "violet" },
        { id: "orch", label: "9 Python Tools", sub: "GST + 72h guard", col: 1, row: 2, tone: "green" },
        { id: "gate", label: "Approval Centre", sub: "Edit qty / Reject", col: 2, row: 1, tone: "warn" },
        { id: "pdf", label: "GST PDF + WA", sub: "ReportLab preview", col: 3, row: 0, tone: "neutral" },
        { id: "led", label: "Atomic Ledger", sub: "RESERVE → DISPATCH", col: 3, row: 2, tone: "green" },
      ],
      edges: [
        { from: "in", to: "groq", tone: "cyan" },
        { from: "groq", to: "orch", label: "strict JSON", tone: "violet" },
        { from: "orch", to: "gate", tone: "warn" },
        { from: "gate", to: "pdf" },
        { from: "gate", to: "led", tone: "green" },
      ],
    },
  },
  {
    id: "complyflow",
    name: "ComplyFlow",
    subtitle: "Autonomous AI compliance agent",
    categories: ["AI Agents", "Python"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "Python",
    metrics: "ADK 2.8.0 · 6 tools · 182 files",
    summary:
      "An action-oriented compliance agent built with Google ADK 2.8.0 that extracts requirements, matches evidence, flags conflicts, generates remediation plans, and re-verifies packages via live SSE streaming.",
    problem:
      "Compliance submissions arrive as scattered PDFs, policies and statements. Checking each requirement by hand is slow and error-prone, and generic chat assistants stop at summarizing text instead of driving verification to completion.",
    features: [
      "Structured requirement extraction from PDF, DOCX and TXT uploads",
      "Evidence matching with per-requirement verdicts: satisfied, partial, missing or conflicting",
      "Gap classification by severity (critical to low), catching expired docs and cross-document conflicts",
      "Prioritized remediation plan, approval workflow, ReportLab output, and post-fix re-verification loop",
      "Live agent workspace streamed over server-sent events (SSE) as each ADK tool executes",
      "Hardened Dec 2026 update: bounded Gemini timeouts, retry caps, fast-fail error handling, non-blocking async analysis, and light executive UI redesign",
    ],
    implementation: [
      "Python 3.11 + FastAPI backend orchestrating 6 typed tools through Google ADK 2.8.0 and configurable Gemini models (google-genai 2.20.0)",
      "Pydantic v2.12 schemas validate every tool output; pypdf and python-docx parse documents; ReportLab exports structured compliance reports",
      "Google Cloud Firestore persistence (plus aiosqlite support) for projects, matches, issues, approvals, and agent events",
      "React 18 + Vite interface consuming the SSE event stream; Dockerfile ready for Google Cloud Run",
    ],
    stack: [
      "Python 3.11",
      "FastAPI",
      "Google ADK 2.8",
      "Gemini API",
      "Pydantic",
      "Firestore",
      "SQLite",
      "ReportLab",
      "React 18",
      "SSE",
      "Docker",
    ],
    repo: "https://github.com/nisar-studio/Complyflow",
    repoName: "nisar-studio/Complyflow",
    visual: "comply",
    limits: "No public deployment: requires a Gemini API key and Firestore project (or local emulator), so it runs locally or via Cloud Run container.",
    architecture: {
      caption: "Google ADK orchestrates 6 typed tools over SSE, moving packages from initial 75% gap audit through remediation to re-verification.",
      nodes: [
        { id: "up", label: "Docs Upload", sub: "PDF · DOCX · TXT", col: 0, row: 1, tone: "cyan" },
        { id: "adk", label: "Google ADK 2.8", sub: "6 typed tools", col: 1, row: 1, tone: "violet" },
        { id: "gem", label: "Gemini Reasoning", sub: "Bounded timeout", col: 2, row: 0, tone: "violet" },
        { id: "db", label: "Firestore / SQL", sub: "State + approvals", col: 2, row: 2, tone: "green" },
        { id: "sse", label: "SSE Workspace", sub: "React 18 live UI", col: 3, row: 0, tone: "cyan" },
        { id: "ver", label: "Re-Verify Loop", sub: "ACTION → READY", col: 3, row: 2, tone: "warn" },
      ],
      edges: [
        { from: "up", to: "adk", tone: "cyan" },
        { from: "adk", to: "gem", tone: "violet" },
        { from: "adk", to: "db" },
        { from: "adk", to: "sse", label: "SSE", tone: "cyan" },
        { from: "sse", to: "ver", dashed: true },
        { from: "ver", to: "adk", label: "fix docs", dashed: true, loop: true, tone: "warn" },
      ],
    },
  },
  {
    id: "floodshield-ops",
    name: "FloodShield Ops",
    subtitle: "Pre-flood ops planner with deterministic verification",
    categories: ["AI Agents", "Full-stack", "Python"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "JavaScript",
    metrics: "ChronoForge Final Round · 56 tests",
    summary:
      "Selected for the Final Round of ChronoForge 2026 (IET, NITK Surathkal, with Arcesium & Omnirush) as Team Lead of Team Nexora: a city control-room dashboard where a separate Python/NetworkX simulator verifies hospital and shelter reachability before unlocking human approval.",
    problem:
      "During monsoon flooding, rainfall, traffic, drainage and hospital access sit in separate tools. Plans made under time pressure are rarely tested before acting — this system enforces 'the planner proposes, the simulator decides, a human approves'.",
    features: [
      "Leaflet command map with flood hotspots, hospitals, shelters, dispatch origin, response corridors, and rainfall replay scrubber",
      "Shared Reachability Score: % of facilities reachable within 30 minutes (baseline vs. plan vs. 80% pass threshold)",
      "Pass/Fail replay demonstrations (Plan 001: 50% → 83.3% unlocks approval; Plan 002: 33.3% → 66.7% stays locked and requires replanning)",
      "Bearer-token protected human approval and sandbox execution endpoints using constant-time token comparison",
      "Chronological audit timeline, Ctrl+K command palette, dark/light themes, and one-click incident dossier export",
    ],
    implementation: [
      "Team Lead ownership: Node.js + Express orchestration API, strict JSON contract validation, independent result verifier, approval gate, and audit store",
      "Python FastAPI + NetworkX deterministic road-graph simulator (6 nodes, 8 edges) integrated over HTTP with timeouts",
      "React 18 + Vite 5 + Leaflet operator dashboard with Replay Pass/Fail offline fixtures",
      "56 automated tests passing (38 Node built-in backend tests + 18 pytest simulator tests)",
    ],
    stack: [
      "React 18",
      "Vite",
      "Leaflet",
      "Node.js",
      "Express",
      "FastAPI",
      "NetworkX",
      "Pydantic",
      "Pytest",
    ],
    repo: "https://github.com/nisar-studio/FloodShield-Ops",
    repoName: "nisar-studio/FloodShield-Ops",
    visual: "floodshield",
    limits:
      "Synthetic replay demo: the road graph and flood intel feed are curated fixtures, run state is in-memory, and the planned Gemini planner is not yet connected (empty live plans are intentionally rejected).",
    architecture: {
      caption: "Express cross-checks every NetworkX reachability simulation; plans below 80% keep human approval locked and trigger replanning.",
      nodes: [
        { id: "ui", label: "Leaflet Dashboard", sub: "React 18 + Scrubber", col: 0, row: 1, tone: "cyan" },
        { id: "api", label: "Express API", sub: "Validator + Verifier", col: 1, row: 1, tone: "violet" },
        { id: "sim", label: "FastAPI + Graph", sub: "NetworkX 30-min", col: 2, row: 0, tone: "green" },
        { id: "gate", label: "Approval Gate", sub: "Bearer >= 80%", col: 2, row: 2, tone: "warn" },
        { id: "aud", label: "Audit & Dossier", sub: "Sandbox log only", col: 3, row: 1, tone: "neutral" },
      ],
      edges: [
        { from: "ui", to: "api", label: "REST", tone: "cyan" },
        { from: "api", to: "sim", label: "simulate", tone: "green" },
        { from: "sim", to: "api", label: "score", dashed: true },
        { from: "api", to: "gate", label: ">= 80%", tone: "warn" },
        { from: "gate", to: "api", label: "< 80% replan", dashed: true, loop: true, tone: "warn" },
        { from: "gate", to: "aud" },
      ],
    },
  },
  {
    id: "researchai",
    name: "ResearchAI",
    subtitle: "PDF to study workspace with real RAG",
    categories: ["Generative AI", "Full-stack"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "JavaScript",
    metrics: "★ 2 stars · Real RAG · Live",
    summary:
      "Upload a dense PDF and turn it into four tools: a grounded summary, cosine-similarity RAG chat, persisted flashcards & quizzes, and a three-level mind map.",
    problem:
      "Reading a 40-page report cover to cover to locate three relevant paragraphs is slow. Pasting the whole PDF into a chat prompt breaks as documents grow — real retrieval needs chunking and vector similarity.",
    features: [
      "JWT authentication with bcryptjs hashing; every route scoped to the authenticated user",
      "Drag-and-drop PDF upload via multer with server-side extraction using pdf-parse",
      "Genuine RAG chat: overlapping chunks, embeddings stored per chunk, cosine-similarity retrieval, and strict context-only generation",
      "Flashcards generated once and persisted so reopening never wastes model calls",
      "Quizzes with distractors, explanations, and server-side scoring, plus zero-dependency CSS flexbox mind maps",
    ],
    implementation: [
      "React 19 + Vite 7 + Tailwind CSS v4 + Framer Motion + React Router 7 client",
      "Node.js + Express + MongoDB Atlas (Mongoose) backend powered by @google/genai",
      "Defensive JSON parsing ensures malformed model outputs cannot crash study views",
    ],
    stack: [
      "React 19",
      "Vite 7",
      "Tailwind CSS",
      "Framer Motion",
      "Node.js",
      "Express",
      "MongoDB Atlas",
      "Gemini API",
      "JWT",
      "pdf-parse",
    ],
    repo: "https://github.com/nisar-studio/ResearchAI",
    repoName: "nisar-studio/ResearchAI",
    live: "https://research-ai-lilac.vercel.app",
    liveNote: "The Render-hosted API may need ~30–50s to wake on first request.",
    visual: "research",
    architecture: {
      caption: "PDF text is chunked and embedded into MongoDB Atlas; user questions retrieve top-k chunks by cosine similarity before Gemini responds.",
      nodes: [
        { id: "ui", label: "React 19 Client", sub: "Upload · Chat · Quiz", col: 0, row: 1, tone: "cyan" },
        { id: "api", label: "Express API", sub: "JWT + pdf-parse", col: 1, row: 1, tone: "violet" },
        { id: "vec", label: "MongoDB Atlas", sub: "Chunks + vectors", col: 2, row: 0, tone: "green" },
        { id: "ret", label: "Cosine Retrieval", sub: "Top-k context", col: 2, row: 2, tone: "cyan" },
        { id: "gem", label: "Gemini GenAI", sub: "Grounded outputs", col: 3, row: 1, tone: "violet" },
      ],
      edges: [
        { from: "ui", to: "api", tone: "cyan" },
        { from: "api", to: "vec", label: "embed" },
        { from: "vec", to: "ret", label: "similarity" },
        { from: "ret", to: "gem", label: "chunks", tone: "cyan" },
        { from: "gem", to: "api", dashed: true, tone: "violet" },
      ],
    },
  },
  {
    id: "bynovix-ai",
    name: "Bynovix AI",
    subtitle: "Enterprise intelligence & governance suite",
    categories: ["Data & Analytics", "Full-stack"],
    year: "2026",
    tier: "selected",
    primaryLanguage: "HTML",
    metrics: "22 tables · 171/171 smoke tests · Live",
    summary:
      "Twelve connected modules carrying business data from ingestion through analytics, forecasts, Groq AI insights (with a 90% confidence gate), strategic actions, and RLS-enforced security auditing.",
    problem:
      "Analytics, forecasting, AI recommendations and security governance usually live in disconnected tools. Without lineage and gates, nobody can trace a decision back to the data or approval behind it.",
    features: [
      "12 modules: Overview, Analytics, AI Insights, AI Analyst, Forecasts, What-If Simulator, Actions, Reports, Data Sources, Team RBAC, Security Logs, Settings",
      "Security response pipeline: Audit Event → Threat Detection → Playbook → 90% AI Confidence Gate → Human Approval → Audit Entry",
      "Row-Level Security (RLS) and Admin/Manager/Restricted RBAC across 22 PostgreSQL tables and lineage_edges tracking",
      "3 Supabase Edge Functions (Deno/TypeScript) handling data sync, Groq insight generation, and threat response",
    ],
    implementation: [
      "Static HTML + JavaScript + Tailwind CSS SPA with hash router deployed on Netlify",
      "Supabase backend with 6 versioned SQL migrations (22 tables, indexes, RLS policies, triggers, canonical demo seed)",
      "Groq API (qwen/qwen3.8-27b) with fallback and server-side 90% confidence gate; 171/171 production smoke tests passing",
    ],
    stack: [
      "HTML",
      "JavaScript",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "PL/pgSQL",
      "Edge Functions",
      "Groq API",
      "Netlify",
    ],
    repo: "https://github.com/nisar-studio/Bynovix-AI",
    repoName: "nisar-studio/Bynovix-AI",
    live: "https://bynovix-ai.netlify.app",
    liveNote: "Demo credentials are documented in the repository README; data is canonical seeded demo data.",
    visual: "bynovix",
    architecture: {
      caption: "Hash-routed SPA backed by Supabase RLS (22 tables) and 3 Deno Edge Functions enforcing a 90% AI confidence gate.",
      nodes: [
        { id: "spa", label: "12-Module SPA", sub: "HTML + JS + TW", col: 0, row: 1, tone: "cyan" },
        { id: "pg", label: "Supabase PG", sub: "22 tables + RLS", col: 1, row: 0, tone: "green" },
        { id: "ef", label: "Edge Functions", sub: "Sync·Insight·Threat", col: 1, row: 2, tone: "violet" },
        { id: "groq", label: "Groq Qwen 27B", sub: "90% conf. gate", col: 2, row: 1, tone: "violet" },
        { id: "aud", label: "Approval + Audit", sub: "Lineage graph", col: 3, row: 1, tone: "warn" },
      ],
      edges: [
        { from: "spa", to: "pg", label: "RLS" },
        { from: "spa", to: "ef", label: "invoke", tone: "cyan" },
        { from: "ef", to: "groq", tone: "violet" },
        { from: "groq", to: "aud", tone: "warn" },
        { from: "aud", to: "pg", dashed: true },
      ],
    },
  },
  {
    id: "supply-chain-agent",
    name: "Autonomous Retail Supply Chain Agent",
    subtitle: "Closed-loop recovery agent · Tech Zephyr 4.0 Final Offline Round",
    categories: ["AI Agents", "Python"],
    year: "2026",
    tier: "additional",
    primaryLanguage: "Python",
    metrics: "104 / 2,500+ teams · Live Streamlit",
    summary:
      "Selected for the final offline round at Tech Zephyr 4.0 (IIT Bhubaneswar — 104 of 2,500+ teams): a four-layer multi-agent recovery system that monitors inventory/routes, detects disruptions, acts, verifies results, and excludes failed actions while replanning.",
    problem:
      "Supply chains shift between planning and execution — suppliers drop out, routes close, demand spikes. One-shot recommendations break immediately unless the agent verifies and replans.",
    features: [
      "Continuous Monitor → Detect → Plan → Decide → Act → Evaluate → Adapt loop",
      "Cross-layer action_id contracts keeping planning, optimization, execution, and verification decoupled",
      "Controlled failure injection proving failed paths are excluded before retrying alternative recovery plans",
      "Live Streamlit dashboard visualizing state, disruptions, alternatives, execution, and verification",
    ],
    implementation: [
      "Owned the orchestration layer in Nisar/agent (monitor.py, disruption_detector.py, planner.py, controller.py, contracts.py, adapters.py)",
      "Integrated with team modules for alternative optimization (Preethesh), simulated execution (Pavan), and evaluation/dashboard (Mugil)",
    ],
    stack: ["Python", "Agent orchestration", "Pydantic", "Streamlit", "Pytest"],
    repo: "https://github.com/nisar-studio/Autonomous-Retail-Supply-Chain-Agent-Team_Codex",
    repoName: "nisar-studio/Autonomous-Retail-Supply-Chain-Agent-Team_Codex",
    live: "https://autonomous-retail-supply-chain-agent-teamcodex-ma7rk9npmp46ays.streamlit.app/",
    liveNote: "Hosted on Streamlit Community Cloud; may take a moment to wake from sleep.",
    visual: "supply",
    architecture: {
      caption: "Four-team-layer closed loop coordinated by Nisar/agent; verification failures record failed action IDs and trigger replanning.",
      nodes: [
        { id: "n", label: "Nisar: Orchestrate", sub: "Monitor + Detect", col: 0, row: 1, tone: "violet" },
        { id: "p", label: "Preethesh: Decide", sub: "Constraints + Opt.", col: 1, row: 0, tone: "cyan" },
        { id: "x", label: "Pavan: Execute", sub: "Sim + Failures", col: 2, row: 0, tone: "neutral" },
        { id: "m", label: "Mugil: Verify", sub: "PASS / REPLAN", col: 3, row: 1, tone: "green" },
      ],
      edges: [
        { from: "n", to: "p", label: "goal", tone: "violet" },
        { from: "p", to: "x", label: "action_id", tone: "cyan" },
        { from: "x", to: "m", label: "evidence" },
        { from: "m", to: "n", label: "FAIL → replan", dashed: true, loop: true, tone: "warn" },
      ],
    },
  },
  {
    id: "boundaryguard",
    name: "BoundaryGuard",
    subtitle: "Browser-agent security simulator · wHACKiest 2026",
    categories: ["AI Safety", "Security"],
    year: "2026",
    tier: "additional",
    primaryLanguage: "HTML",
    metrics: "wHACKiest 2026 · Zero deps · 5/5 tests",
    summary:
      "A zero-dependency deterministic policy engine demonstrating how to block prompt-injected browser-agent exfiltration actions before execution.",
    problem:
      "AI browser agents can read pages, click, navigate, and submit forms — meaning a malicious page can hijack the agent to exfiltrate sensitive user data without a security boundary.",
    features: [
      "Ordered deterministic pipeline enforcing fail-closed validation, origin allowlisting, source attribution, and minimal permissions",
      "Three live scholarship attack/defense scenarios returning ALLOW, BLOCK, or ASK USER",
      "5/5 runtime automated tests (TC-01 to TC-05) and a console-inspectable policyEngine() function",
      "Session-local audit log recording every decision, reason, and ISO timestamp",
    ],
    implementation: [
      "Single-file 58 KB HTML/CSS/Vanilla JS app with zero external dependencies and no API keys required",
      "Runs directly from disk (file://) in any modern browser",
    ],
    stack: ["HTML5", "CSS3", "Vanilla JS", "Policy engine", "Audit log"],
    repo: "https://github.com/nisar-studio/BoundaryGuard",
    repoName: "nisar-studio/BoundaryGuard",
    visual: "boundaryguard",
    limits: "Local policy-engine simulator using synthetic student data; does not intercept real browser traffic or ship as a browser extension.",
    architecture: {
      caption: "Every proposed agent action passes through a fail-closed deterministic policy gate before reaching execution.",
      nodes: [
        { id: "ag", label: "Browser Agent", sub: "Proposed action", col: 0, row: 1, tone: "cyan" },
        { id: "pe", label: "Policy Engine", sub: "Type·Perm·Origin", col: 1, row: 1, tone: "violet" },
        { id: "al", label: "ALLOW", sub: "Approved read", col: 2, row: 0, tone: "green" },
        { id: "bl", label: "BLOCK", sub: "Fail closed / TLD", col: 2, row: 1, tone: "warn" },
        { id: "ak", label: "ASK USER", sub: "Page-derived", col: 2, row: 2, tone: "cyan" },
        { id: "lg", label: "Audit Log", sub: "Session-local", col: 3, row: 1, tone: "neutral" },
      ],
      edges: [
        { from: "ag", to: "pe", tone: "cyan" },
        { from: "pe", to: "al", tone: "green" },
        { from: "pe", to: "bl", tone: "warn" },
        { from: "pe", to: "ak", tone: "cyan" },
        { from: "al", to: "lg" },
        { from: "bl", to: "lg" },
        { from: "ak", to: "lg" },
      ],
    },
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
export const selectedProjects = projects.filter((project) => project.tier === "selected");
export const additionalProjects = projects.filter((project) => project.tier === "additional");
