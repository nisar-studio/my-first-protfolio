# Mohammed Nisaruddin — Portfolio

A single-page developer portfolio for **Mohammed Nisaruddin**, AI & ML student and AI-integrated full-stack developer. Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS 4**, **Three.js**, and **lucide-react**.

- **Live site:** https://my-first-protfolio-rho.vercel.app
- **Repository:** https://github.com/nisar-studio/my-first-protfolio

Every claim, metric, screenshot, and architecture diagram traces back to the supplied profile details, the GitHub profile README, or the public repositories on [`github.com/nisar-studio`](https://github.com/nisar-studio) (including each project's stated scope and limitations).

## Highlights

- **Editorial theme & typography** — Matte obsidian (`#0b0a09`), warm ivory (`#f4f1ea`), and champagne-amber (`#d9b87e`) dark mode (default) paired with a warm alabaster (`#f6f3ec`) and burnished-bronze (`#8c6525`) light mode. Set in **Space Grotesk** (hero display), **Inter** (UI & body), and **Instrument Serif** (editorial accents), with emerald (`#4ade80`) reserved for live-deployment indicators.
- **Fast editorial intro** — A restrained `MN.` / `Mohammed Nisaruddin` monogram curtain (`0.85s` hold + `0.56s` lift) plays at most once per tab (`sessionStorage`), can be skipped by click or `Escape` / `Enter` / `Space`, and is bypassed under `prefers-reduced-motion: reduce`.
- **Interactive Three.js 3D Portrait Assembly** — Lazily loaded WebGL scene (`src/three/photoAssembly.ts`) rendering `public/portrait.webp` with a GPU-accelerated GLSL particle field (~12,000 particles), pointer parallax, subtle orbiting rings, and a hero control dock (**Assemble**, **Scan**, and **Hologram**). Falls back to `RobotVisual.tsx` when WebGL is unavailable.
- **Real-app Project Showcase** — 9 curated builds presented with `1280×800` WebP screenshots inside frosted-glass browser frames, category filtering (`All`, `AI Agents`, `Generative AI`, `Full-stack`, `3D & WebGL`, `Data & Analytics`), a tilted **Featured #01** showcase with telemetry pills, a portal-rendered full-screen **Expand** lightbox (two-stage `Escape`), and a theme-aware SVG **System Architecture Diagram** inside every case-study modal.
- **Interactive 3D Tech-Stack Constellation** — 24 verified skills plotted on a drag-to-orbit Fibonacci sphere (`src/three/skillSphere.ts`) linked directly to matching case studies, with a **3D Sphere | Grid** view toggle.
- **Command Palette & Local CLI** — `Ctrl/Cmd+K` Command Palette (`CommandPalette.tsx`, also accessible from the mobile menu via **Search projects & commands**) and a deterministic local terminal (`PortfolioTerminal.tsx`, launched from the Hero **CLI** pill or Command Palette) supporting `help`, `about`, `skills`, `projects`, `open <name>`, `hackathons`, `contact`, `theme dark|light`, `clear`, and `exit` with arrow-key history, `Tab` autocomplete, and quick command chips.
- **3D Contact Beacon Orb** — Lazily loaded wireframe Three.js orb (`src/three/contactOrb.ts`) beside the Contact heading (hidden on mobile) that pulses on click or form/copy actions.
- **Accessibility & motion hygiene** — `prefers-reduced-motion` support across CSS and WebGL scenes, ref-counted `inert` background locking and focus restoration on modals, keyboard skip link, responsive layout from mobile (`360px+`) to desktop, and theme applied before first paint (`localStorage` key `mn-portfolio-theme`).

## Curated projects

| # | Project | Focus | Status | Key details |
| --- | --- | --- | --- | --- |
| 01 | **Football Vision** | 3D & WebGL · Generative AI · Full-stack | Repo | Featured · `v2.0.1` · 69 pytest tests · 141 files |
| 02 | **Finora AI** | Generative AI · Full-stack | **Live** | 3 services · Integer-paise math · [Demo](https://finora-ai-eta.vercel.app) |
| 03 | **BizPilot AI** | AI Agents · Full-stack | **Live** | TechSiege 2026 · 9 Python tools · 14/14 pytest · [Demo](https://biz-pilot-ai-gilt.vercel.app) |
| 04 | **ComplyFlow** | AI Agents · Python | Repo | Google ADK `2.8.0` · 6 tools · 182 files |
| 05 | **FloodShield Ops** | AI Agents · Full-stack · Python | Repo | ChronoForge 2026 Final Round · 56 tests |
| 06 | **ResearchAI** | Generative AI · Full-stack | **Live** | Cosine-similarity RAG · [Demo](https://research-ai-lilac.vercel.app) |
| 07 | **Bynovix AI** | Data & Analytics · Full-stack | **Live** | 22 RLS tables · 171/171 smoke tests · [Demo](https://bynovix-ai.netlify.app) |
| 08 | **Autonomous Retail Supply Chain Agent** | AI Agents · Python | **Live** | Tech Zephyr 4.0 Final Offline Round (`104 / 2,500+` teams) · [Demo](https://autonomous-retail-supply-chain-agent-teamcodex-ma7rk9npmp46ays.streamlit.app/) |
| 09 | **BoundaryGuard** | AI Safety · Security | Repo | wHACKiest 2026 · Zero deps · 5/5 runtime tests |

## Getting started

```bash
npm ci
npm run dev        # http://127.0.0.1:3000
npm run typecheck  # TypeScript check without emit
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ locally
```

The build output is fully static — deploy `dist/` to any static host. Configure a rewrite to `index.html` if you want clean client-side 404 handling for deep links.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_DEV_HOST` | Overrides the default `127.0.0.1` Vite dev/preview bind address |
| `VITE_BASE` | Overrides Vite's `/` base path for subpath deployments (e.g., GitHub Pages) |

## Project structure

```text
public/
├── portrait.webp             # Background-removed studio portrait (~85 KB)
├── projects/*.webp           # 9 real-app screenshots (1280×800, ~484 KB total)
├── apple-touch-icon.png      # 180×180 iOS touch icon
├── favicon.svg               # Monogram favicon
├── og.png                    # 1200×630 Open Graph preview image
└── robots.txt                # Permissive crawl rules

src/
├── App.tsx                   # App shell, theme state, overlays & routing guard
├── index.css                 # Theme tokens, editorial layout & motion rules
├── data/
│   ├── profile.ts            # Bio, skills, focus areas, education & milestones
│   └── projects.ts           # 9 curated case studies & architecture specs
├── lib/
│   ├── github.ts             # GitHub API fetch, 10-min cache & 11-repo fallback
│   └── hooks.ts              # Theme persistence, scroll/reveal & modal a11y hooks
├── three/
│   ├── photoAssembly.ts      # Hero 3D GLSL particle portrait assembly scene
│   ├── skillSphere.ts        # Interactive 3D constellation sphere (24 skills)
│   └── contactOrb.ts         # Contact section wireframe beacon orb
└── components/
    ├── IntroScreen.tsx       # Fast editorial monogram curtain
    ├── Navbar.tsx            # Navigation, scroll progress bar & mobile search drawer
    ├── ScrollRail.tsx        # Side section-progress indicator
    ├── NeuralCanvas.tsx      # Subtle ambient background particle field
    ├── Hero.tsx              # Display name, role rotation, metrics & 3D dock
    ├── AndroidStage.tsx      # Lazy WebGL loader with RobotVisual SVG fallback
    ├── Skills.tsx            # 3D Sphere | Grid skills view switcher
    ├── SkillConstellation.tsx# Interactive sphere + linked case-study panel
    ├── Projects.tsx          # Filter dock, Featured #01, grid & hackathon cards
    ├── ProjectArt.tsx        # Frosted-glass browser frames & screenshot artwork
    ├── ProjectModal.tsx      # Case-study modal, live URL link & full-screen lightbox
    ├── ArchitectureDiagram.tsx # Theme-aware SVG system architecture diagrams
    ├── CommandPalette.tsx    # Ctrl/Cmd+K quick navigation & action palette
    ├── PortfolioTerminal.tsx # Interactive local portfolio CLI modal
    ├── Contact.tsx           # Validated form with mailto: handoff & copy fallback
    └── ContactOrb.tsx        # Lazy WebGL contact beacon wrapper
```

To add or edit a project, update `projects` in `src/data/projects.ts` and place its `1280×800` screenshot in `public/projects/<visual>.webp`. All three Three.js scenes are dynamically imported, so Three.js is split into a shared lazy chunk that never blocks initial paint.

## GitHub integration

The **On GitHub** section fetches client-side from `https://api.github.com/users/nisar-studio/repos?per_page=100&sort=updated` with no exposed token.

- Responses are cached in `sessionStorage` for 10 minutes to stay within GitHub's unauthenticated rate limit (60 requests/hour per IP).
- If the API fails or rate-limits, it falls back to the verified 11-repository snapshot in `src/lib/github.ts` and labels the list as cached.

## Contact form

The form validates name, email, subject, and message client-side, then hands the composed draft to the visitor's email client via a `mailto:` link addressed to `mnisaruddin56@gmail.com`. It never claims to send emails silently and provides a copy-to-clipboard fallback.

To connect a backend, replace the `window.location.href` handoff in `src/components/Contact.tsx` with a `fetch` request, keeping field validation and showing confirmation only on a `2xx` response.

## Known limitations

- No résumé PDF was supplied, so no download button is shown.
- The Tata — GenAI Powered Data Analytics Job Simulation (Forage, Credential ID `Hc5ZekFBPNt6yxMcs`) links directly to the public completion certificate PDF.
- Live demos on free-tier hosting (`Finora AI`, `ResearchAI`, `Autonomous Retail Supply Chain Agent`) may experience cold-start wake delays; auth-gated or demo-seeded deployments note those constraints inside their case-study modals.
- Projects without a public deployment are labelled accordingly with no placeholder URLs.
