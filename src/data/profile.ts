/**
 * Profile content. Every claim here traces back to the supplied profile details,
 * the GitHub profile README (nisar-studio/nisar-studio), or a public repository's
 * README and source tree (checked December 2026).
 */

export const profile = {
  name: "Mohammed Nisaruddin",
  firstName: "Mohammed",
  wordmark: "MN.",
  headline: "AI & ML Student | AI-Integrated Full-Stack Developer",
  heroTitle: "Building Intelligent Experiences with AI & Code.",
  heroDescription:
    "I design and ship AI-integrated systems where deterministic code computes truth and models explain, plan, or retrieve over real data — spanning Python, FastAPI, React, Three.js, RAG, and agentic workflows.",
  email: "mnisaruddin56@gmail.com",
  github: "https://github.com/nisar-studio",
  githubHandle: "nisar-studio",
  linkedin: "https://www.linkedin.com/in/mohammed-nisaruddin-88a8ab415/",
  location: "Udupi, Karnataka, India",
  availability: "Open to AI/ML internships & collaborations",
} as const;

export const about = {
  paragraphs: [
    "I'm a Computer Science Engineering (Artificial Intelligence & Machine Learning) student who learns by building end-to-end systems. Across 11 public repositories — from a 3D tactical football engine to bounded MSME copilots and autonomous compliance agents — my work focuses on taking an idea from architecture to tested code.",
    "One engineering rule runs through every build: deterministic code handles the math, rules, and state transitions, while LLMs handle language, reasoning, and explanation. Whether it is integer-paise financial ledgers, IFAB law checks, atomic inventory reserves, or road-graph reachability gates, answers stay grounded and verifiable.",
    "Outside solo builds, I've led and built agentic systems across ChronoForge 2026 Final Round (IET, NITK Surathkal), Tech Zephyr 4.0 Final Offline Round (IIT Bhubaneswar · 104 of 2,500+ teams), TechSiege 2026 (Alva's Institute of Engineering & Technology), Google All Things Agentic, and wHACKiest 2026 — always documenting what is live, what is simulated, and what still needs work.",
  ],
  interests: [
    "Generative AI",
    "Agentic systems",
    "RAG & retrieval",
    "Applied machine learning",
    "3D web visualization",
    "AI-integrated full-stack apps",
  ],
  info: [
    { label: "Location", value: "Udupi, Karnataka, India" },
    {
      label: "Education",
      value: "B.E. CSE (AI & ML), AJ Institute of Engineering and Technology, Mangaluru",
    },
    { label: "Focus", value: "Grounded AI, agentic orchestration & full-stack engineering" },
    { label: "Currently", value: "Football Vision v2, ADK agents & applied ML systems" },
  ],
} as const;

export type SkillGroup = {
  title: string;
  caption: string;
  items: string[];
};

/** Only technologies verified in the public repositories or GitHub profile. */
export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    caption: "What I write day to day",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C", "SQL", "HTML & CSS"],
  },
  {
    title: "AI & Machine Learning",
    caption: "Grounded modelling, rules and evaluation",
    items: [
      "Generative AI",
      "LLM application design",
      "Retrieval-augmented generation",
      "Embeddings & cosine similarity",
      "Rule & physics engines",
      "Statistical forecasting",
      "Anomaly detection",
      "scikit-learn",
      "pandas & NumPy",
    ],
  },
  {
    title: "AI Agents & Data",
    caption: "Orchestration, schemas and databases",
    items: [
      "Google ADK",
      "Gemini API",
      "Groq API",
      "Structured outputs (Pydantic)",
      "NetworkX",
      "PostgreSQL / Supabase",
      "MongoDB Atlas",
      "Firestore",
      "SQLAlchemy & Alembic",
      "SQLite",
    ],
  },
  {
    title: "Full-Stack & 3D",
    caption: "Shipping the product around the engine",
    items: [
      "React 19",
      "Node.js & Express",
      "FastAPI",
      "Three.js & React Three Fiber",
      "Tailwind CSS",
      "Vite",
      "WebSockets & SSE",
      "Leaflet",
      "JWT & Clerk auth",
      "Zustand",
    ],
  },
  {
    title: "Tools, Testing & Delivery",
    caption: "Verification, CI habits and deployment",
    items: [
      "Git & GitHub",
      "Pytest & Vitest",
      "Docker",
      "Vercel",
      "Render",
      "Netlify",
      "Google Cloud Run",
      "ReportLab",
    ],
  },
];

export const exploring = [
  {
    title: "Bounded agentic systems",
    body: "Closed-loop agents that plan, act, verify and replan under strict contracts and human approval gates — built with Google ADK, Groq tool-calling, and deterministic Python verifiers.",
    signal: "Google ADK 2.8 · human-in-the-loop",
  },
  {
    title: "Deterministic + AI architectures",
    body: "Separating authoritative math, physics, inventory ledgers, and officiating rules from LLM explanation so models never fabricate numbers or bypass guardrails.",
    signal: "Gemini · Groq · pruned citations",
  },
  {
    title: "Retrieval-augmented generation",
    body: "Overlapping chunking, embeddings and cosine-similarity search so answers trace straight back to retrieved passages instead of model memory.",
    signal: "Embeddings · cosine search · grounding",
  },
  {
    title: "Real-time 3D & spatial web apps",
    body: "Pairing Python simulation engines with 60 FPS WebGL/Three.js visualizations, skeletal kinematics, custom GLSL shaders and interactive spatial overlays.",
    signal: "Three.js · React Three Fiber · WebSockets",
  },
  {
    title: "Production-grade AI engineering",
    body: "Bounded API timeouts, retry caps, offline failover modes, build-time secret scanning, automated test suites, and honest low-data/simulated states.",
    signal: "FastAPI · Express · Pytest · Vitest",
  },
];

export type Credential = {
  kind: "Education" | "Certification" | "Hackathon" | "Program";
  title: string;
  org: string;
  meta: string;
  detail: string;
  credentialId?: string;
  credentialUrl?: string;
};

export const credentials: Credential[] = [
  {
    kind: "Education",
    title: "Artificial Intelligence & Machine Learning",
    org: "AJ Institute of Engineering and Technology, Mangaluru",
    meta: "2024 – Present",
    detail:
      "Computer Science Engineering with a specialisation in Artificial Intelligence and Machine Learning. Coursework and self-directed projects across ML, data analysis, agentic AI and full-stack development.",
  },
  {
    kind: "Certification",
    title: "Tata — GenAI Powered Data Analytics Job Simulation",
    org: "Forage",
    meta: "Jul 2026",
    credentialId: "Hc5ZekFBPNt6yxMcs",
    credentialUrl:
      "https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/gMTdCXwDdLYoXZ3wG_ifobHAoMjQs9s6bKS_6a437f226cb5fcd70652a633_1783255146446_completion_certificate.pdf",
    detail:
      "Completed practical scenarios covering exploratory data analysis (EDA), AI-driven delinquency prediction, business reporting and data storytelling, AI-powered collections strategy, risk profiling, and decision making (June–July 2026).",
  },
  {
    kind: "Hackathon",
    title: "ChronoForge 2026 — Final Round, Agentic AI Track (Team Lead)",
    org: "IET, NITK Surathkal (with Arcesium & Omnirush) · Team Nexora",
    meta: "2026",
    detail:
      "Selected for the Final Round leading a three-person team building FloodShield Ops — a pre-flood operations dashboard combining Express orchestration, a FastAPI/NetworkX reachability simulator, human approval gating, and 56 passing tests.",
  },
  {
    kind: "Hackathon",
    title: "TechSiege 2026 — 24-Hour Hackathon",
    org: "Alva's Institute of Engineering & Technology",
    meta: "2026",
    detail:
      "Built BizPilot AI — a bounded agentic operations copilot for Indian MSMEs covering multilingual/voice order intake, stock-verified GST quotations, human approvals, and atomic two-phase fulfillment.",
  },
  {
    kind: "Hackathon",
    title: "Tech Zephyr 4.0 — Final Offline Round (104 / 2,500+ teams)",
    org: "IIT Bhubaneswar · Team Codex",
    meta: "2026",
    detail:
      "Selected for the final offline round out of 2,500+ teams (only 104 teams selected). Owned the orchestration layer (monitor, disruption detection, recovery goal/planning, and replanning loop) for the Autonomous Retail Supply Chain Recovery Agent with a live Streamlit dashboard.",
  },
  {
    kind: "Hackathon",
    title: "Google All Things Agentic Hackathon",
    org: "Team build",
    meta: "2026",
    detail:
      "Built IEP Continuity Partner — an agentic system helping parents maintain continuity across Individualized Education Programs using Gemini, Google ADK, Firestore, deterministic checks, and human approval workflows.",
  },
  {
    kind: "Hackathon",
    title: "The Data Moat — AI-Powered EdTech Case Competition",
    org: "IIT Patna · Unstop",
    meta: "2026",
    detail:
      "Participated in an AI-powered EdTech case competition focused on data moats and product strategy.",
  },
  {
    kind: "Hackathon",
    title: "wHACKiest 2026 — PS2: Beyond the Browser",
    org: "Team Nexora",
    meta: "2026",
    detail:
      "Built BoundaryGuard, a zero-dependency deterministic browser-agent security policy simulator enforcing ALLOW / BLOCK / ASK USER rules with runtime test cases and a local audit log.",
  },
  {
    kind: "Program",
    title: "Gemini for Bharat Challenge Day — Healthcare Track",
    org: "Sattva Human · Sattva · Google for Education",
    meta: "Dec 2026",
    detail:
      "Completed five healthcare-track tasks (research, guided learning, folk-style ASHA worker audio, care-delay infographic, and safe AI Canvas design) and designed GramSetu AI, a safe guide that never diagnoses or prescribes medicines. Participation certificate received.",
  },
  {
    kind: "Program",
    title: "Generative AI Mastermind",
    org: "Outskill",
    meta: "Jun 2026",
    detail:
      "Completed a 2-day, 14-hour program covering generative AI & LLMs, prompt engineering, AI agents & automation, AI product building, and no-code/vibe-coding workflows.",
  },
];
