import { useId, type JSX, type ReactNode } from "react";
import type { ProjectVisual } from "../data/projects";

function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

const FONT = "Inter, system-ui, sans-serif";
const INK = "rgba(255,255,255,0.86)";
const DIM = "rgba(255,255,255,0.42)";
const FAINT = "rgba(255,255,255,0.22)";
const LINE = "rgba(255,255,255,0.09)";
const PANEL = "rgba(255,255,255,0.035)";
const VIOLET = "#957cff";
const CYAN = "#56e0d3";
const AMBER = "#f2b66d";
const GREEN = "#6ee7a8";
const ROSE = "#ff8a9b";

function Chrome({ title, badge }: { title: string; badge?: string }) {
  const badgeWidth = badge ? Math.max(78, Math.round(badge.length * 5.4 + 26)) : 0;
  const badgeX = 612 - badgeWidth;
  return (
    <g>
      <circle cx="34" cy="28" r="4" fill="rgba(255,255,255,0.16)" />
      <circle cx="50" cy="28" r="4" fill="rgba(255,255,255,0.11)" />
      <circle cx="66" cy="28" r="4" fill="rgba(255,255,255,0.07)" />
      <text x="92" y="31.5" fill={DIM} fontFamily={FONT} fontSize="9.5" letterSpacing="0.4">
        {title}
      </text>
      {badge ? (
        <g>
          <rect
            x={badgeX}
            y="20"
            width={badgeWidth}
            height="18"
            rx="9"
            fill="rgba(149,124,255,0.14)"
            stroke="rgba(149,124,255,0.3)"
          />
          <circle cx={badgeX + 12} cy="29" r="2.4" fill={VIOLET} className="svg-pulse" />
          <text
            x={badgeX + 19}
            y="32.4"
            fill="rgba(200,188,255,0.95)"
            fontFamily={FONT}
            fontSize="8.2"
            fontWeight="500"
          >
            {badge}
          </text>
        </g>
      ) : null}
      <line x1="0" y1="48" x2="640" y2="48" stroke={LINE} />
    </g>
  );
}

function Frame({ children, label, bg = "#0a0a12" }: { children: ReactNode; label: string; bg?: string }) {
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label={label}
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      <rect width="640" height="400" fill={bg} />
      {children}
    </svg>
  );
}

function GridDefs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-grid`} width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.028)" strokeWidth="1" />
      </pattern>
    </defs>
  );
}

function FinoraArt() {
  const uid = useSvgId("finora");
  return (
    <Frame bg="#0b0918" label="Finora AI interface concept: balance chart beside an AI coach that cites its sources.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={VIOLET} stopOpacity="0.45" />
          <stop offset="100%" stopColor={VIOLET} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="20%" cy="20%" r="70%">
          <stop offset="0%" stopColor="#957cff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#957cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="finora — your financial coach" badge="grounded" />

      <g>
        <rect x="28" y="70" width="300" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="96" fill={DIM} fontFamily={FONT} fontSize="8" letterSpacing="1.4">
          TOTAL BALANCE
        </text>
        <text x="46" y="130" fill={INK} fontFamily={FONT} fontSize="27" fontWeight="600" letterSpacing="-0.6">
          ₹42,850
        </text>
        <rect x="166" y="112" width="58" height="18" rx="9" fill="rgba(110,231,168,0.12)" />
        <text x="177" y="124.5" fill={GREEN} fontFamily={FONT} fontSize="8">
          +12.4% MoM
        </text>

        <g transform="translate(46,154)">
          <path
            d="M0 92 L38 78 L76 84 L114 58 L152 64 L190 36 L232 44 L262 20"
            fill="none"
            stroke={VIOLET}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 92 L38 78 L76 84 L114 58 L152 64 L190 36 L232 44 L262 20 L262 104 L0 104 Z"
            fill={`url(#${uid}-area)`}
          />
          <circle cx="262" cy="20" r="3.5" fill="#fff" />
          <circle cx="262" cy="20" r="7" fill="none" stroke={VIOLET} strokeOpacity="0.4" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="0" y1={i * 34 + 4} x2="262" y2={i * 34 + 4} stroke="rgba(255,255,255,0.055)" />
          ))}
          {["Apr", "May", "Jun", "Jul", "Aug"].map((label, i) => (
            <text key={label} x={i * 64} y="120" fill={FAINT} fontFamily={FONT} fontSize="7">
              {label}
            </text>
          ))}
        </g>

        <line x1="46" y1="300" x2="310" y2="300" stroke={LINE} />
        <text x="46" y="320" fill={DIM} fontFamily={FONT} fontSize="7.5" letterSpacing="1.1">
          INCOME VS EXPENSES
        </text>
        {[38, 26, 44, 31, 50, 35, 28].map((h, i) => (
          <g key={i}>
            <rect x={46 + i * 36} y={340 - h} width="9" height={h} rx="2" fill="rgba(149,124,255,0.6)" />
            <rect x={57 + i * 36} y={340 - h * 0.62} width="9" height={h * 0.62} rx="2" fill="rgba(86,224,211,0.35)" />
          </g>
        ))}
      </g>

      <g>
        <rect x="344" y="70" width="268" height="152" rx="12" fill={PANEL} stroke={LINE} />
        <circle cx="368" cy="94" r="9" fill="rgba(149,124,255,0.18)" />
        <path d="M368 89 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill={VIOLET} />
        <text x="384" y="97" fill={INK} fontFamily={FONT} fontSize="9" fontWeight="500">
          AI Coach
        </text>
        <rect x="384" y="86" width="62" height="11" rx="5.5" fill="rgba(255,255,255,0.05)" />
        <text x="392" y="94" fill={FAINT} fontFamily={FONT} fontSize="6.4">
          reads verified data only
        </text>

        <rect x="360" y="112" width="200" height="36" rx="8" fill="rgba(255,255,255,0.045)" />
        <rect x="370" y="122" width="168" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="370" y="132" width="122" height="4" rx="2" fill="rgba(255,255,255,0.16)" />

        <text x="360" y="170" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.1">
          SOURCES USED
        </text>
        {["This month", "Top categories", "6-month trend"].map((source, i) => {
          const widths = [66, 80, 78];
          const x = 360 + widths.slice(0, i).reduce((a, b) => a + b + 6, 0);
          return (
            <g key={source}>
              <rect x={x} y="178" width={widths[i]} height="17" rx="8.5" fill="rgba(86,224,211,0.08)" stroke="rgba(86,224,211,0.2)" />
              <text x={x + 8} y="189.4" fill="rgba(160,240,230,0.86)" fontFamily={FONT} fontSize="6.8">
                {source}
              </text>
            </g>
          );
        })}
        <text x="360" y="211" fill={FAINT} fontFamily={FONT} fontSize="6.6">
          every number computed before generation
        </text>
      </g>

      <g>
        <rect x="344" y="234" width="268" height="132" rx="12" fill={PANEL} stroke={LINE} />
        <text x="360" y="256" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          INTELLIGENCE
        </text>
        <g>
          <circle cx="379" cy="284" r="15" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="3" />
          <circle
            cx="379"
            cy="284"
            r="15"
            fill="none"
            stroke={AMBER}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="66 94"
            transform="rotate(-90 379 284)"
          />
          <text x="379" y="287.5" textAnchor="middle" fill={INK} fontFamily={FONT} fontSize="8" fontWeight="600">
            68
          </text>
        </g>
        <text x="402" y="279" fill={INK} fontFamily={FONT} fontSize="8.4">
          Spending risk
        </text>
        <text x="402" y="291" fill={DIM} fontFamily={FONT} fontSize="7">
          moderate · not a credit score
        </text>

        <line x1="360" y1="310" x2="596" y2="310" stroke={LINE} />
        <text x="360" y="327" fill={DIM} fontFamily={FONT} fontSize="7">
          NEXT-MONTH FORECAST
        </text>
        <text x="360" y="345" fill={INK} fontFamily={FONT} fontSize="12" fontWeight="600">
          ₹38,200
        </text>
        <g>
          <rect x="470" y="332" width="118" height="5" rx="2.5" fill="rgba(255,255,255,0.08)" />
          <rect x="470" y="332" width="78" height="5" rx="2.5" fill={VIOLET} />
          <text x="470" y="349" fill={FAINT} fontFamily={FONT} fontSize="6.4">
            model confidence 66%
          </text>
        </g>
      </g>
    </Frame>
  );
}

function ResearchArt() {
  const uid = useSvgId("research");
  return (
    <Frame bg="#13091b" label="ResearchAI concept: document chunks retrieved into a grounded chat answer with flashcards.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="70%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#56e0d3" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#56e0d3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="researchai — document workspace" badge="rag" />

      <g>
        <rect x="28" y="70" width="196" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <rect x="44" y="88" width="26" height="15" rx="3" fill="rgba(255,138,155,0.14)" stroke="rgba(255,138,155,0.3)" />
        <text x="49" y="98.5" fill={ROSE} fontFamily={FONT} fontSize="6.8" fontWeight="600">
          PDF
        </text>
        <text x="80" y="99" fill={INK} fontFamily={FONT} fontSize="8.4">
          annual-report.pdf
        </text>

        <rect x="44" y="118" width="150" height="7" rx="3.5" fill="rgba(255,255,255,0.35)" />
        <rect x="44" y="132" width="118" height="7" rx="3.5" fill="rgba(255,255,255,0.2)" />

        <rect x="44" y="154" width="164" height="52" rx="6" fill="rgba(149,124,255,0.1)" stroke="rgba(149,124,255,0.28)" />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x="52"
            y={164 + i * 10}
            width={i === 3 ? 92 : 148}
            height="4"
            rx="2"
            fill={`rgba(255,255,255,${0.26 - i * 0.03})`}
          />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={`a-${i}`}
            x="44"
            y={220 + i * 11}
            width={i % 3 === 0 ? 138 : 164}
            height="4"
            rx="2"
            fill="rgba(255,255,255,0.14)"
          />
        ))}
        <rect x="44" y="290" width="164" height="34" rx="6" fill="rgba(86,224,211,0.08)" stroke="rgba(86,224,211,0.22)" />
        {[0, 1].map((i) => (
          <rect key={`b-${i}`} x="52" y={300 + i * 10} width={i === 0 ? 146 : 108} height="4" rx="2" fill="rgba(160,240,230,0.4)" />
        ))}
        <text x="44" y="346" fill={FAINT} fontFamily={FONT} fontSize="6.6">
          14 chunks · embedded
        </text>
      </g>

      <g opacity="0.85">
        {[
          { x: 224, y: 142, label: "chunk 03" },
          { x: 224, y: 182, label: "chunk 07" },
          { x: 224, y: 222, label: "chunk 11" },
          { x: 224, y: 262, label: "chunk 12" },
        ].map((chunk, i) => (
          <g key={chunk.label}>
            <rect x={chunk.x} y={chunk.y} width="86" height="26" rx="7" fill="rgba(255,255,255,0.045)" stroke={LINE} />
            <rect x={chunk.x + 8} y={chunk.y + 8} width="42" height="3.5" rx="1.75" fill="rgba(255,255,255,0.26)" />
            <rect x={chunk.x + 8} y={chunk.y + 16} width="62" height="3.5" rx="1.75" fill="rgba(255,255,255,0.14)" />
            <text x={chunk.x + 56} y={chunk.y + 18} textAnchor="middle" fill={i === 1 ? CYAN : FAINT} fontFamily={FONT} fontSize="6">
              {i === 1 ? "0.91" : "0.7"}
            </text>
            <path
              d={`M ${chunk.x + 86} ${chunk.y + 13} C ${chunk.x + 110} ${chunk.y + 13}, 330 206, 348 206`}
              fill="none"
              stroke={i === 1 ? "rgba(86,224,211,0.35)" : "rgba(255,255,255,0.09)"}
              strokeWidth="1"
              strokeDasharray={i === 1 ? "0" : "2 3"}
            />
          </g>
        ))}
        <circle cx="352" cy="206" r="2.5" fill={CYAN} className="svg-pulse" />
      </g>

      <g>
        <rect x="360" y="70" width="252" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="378" y="94" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          CHAT WITH DOCUMENT
        </text>
        <rect x="444" y="106" width="150" height="34" rx="10" fill="rgba(149,124,255,0.14)" stroke="rgba(149,124,255,0.24)" />
        <rect x="456" y="118" width="118" height="4" rx="2" fill="rgba(255,255,255,0.34)" />
        <rect x="456" y="128" width="86" height="4" rx="2" fill="rgba(255,255,255,0.22)" />

        <rect x="378" y="152" width="196" height="104" rx="10" fill="rgba(255,255,255,0.045)" stroke={LINE} />
        <rect x="390" y="166" width="168" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
        <rect x="390" y="178" width="146" height="4" rx="2" fill="rgba(255,255,255,0.2)" />
        <rect x="390" y="192" width="120" height="16" rx="4" fill="rgba(86,224,211,0.12)" stroke="rgba(86,224,211,0.25)" />
        <text x="397" y="203" fill="rgba(160,240,230,0.9)" fontFamily={FONT} fontSize="6.4">
          p.12 · revenue ↑ 18%
        </text>
        <rect x="390" y="216" width="156" height="4" rx="2" fill="rgba(255,255,255,0.2)" />
        <rect x="390" y="228" width="132" height="4" rx="2" fill="rgba(255,255,255,0.14)" />

        <rect x="378" y="268" width="212" height="44" rx="10" fill="rgba(255,255,255,0.045)" stroke={LINE} />
        <rect x="390" y="280" width="60" height="7" rx="3.5" fill="rgba(255,255,255,0.3)" />
        <text x="390" y="301" fill={FAINT} fontFamily={FONT} fontSize="6.6">
          0.91 similarity · 3 chunks retrieved
        </text>

        <g>
          <rect x="378" y="326" width="102" height="30" rx="8" fill="rgba(149,124,255,0.1)" stroke="rgba(149,124,255,0.22)" />
          <text x="388" y="340" fill={DIM} fontFamily={FONT} fontSize="6.4">
            FLASHCARDS
          </text>
          <text x="388" y="350" fill={INK} fontFamily={FONT} fontSize="9" fontWeight="600">
            12 generated
          </text>
          <rect x="492" y="326" width="102" height="30" rx="8" fill="rgba(242,182,109,0.08)" stroke="rgba(242,182,109,0.2)" />
          <text x="502" y="340" fill={DIM} fontFamily={FONT} fontSize="6.4">
            QUIZ
          </text>
          <text x="502" y="350" fill={INK} fontFamily={FONT} fontSize="9" fontWeight="600">
            10 questions
          </text>
        </g>
      </g>
    </Frame>
  );
}

function ComplyArt() {
  const uid = useSvgId("comply");
  const rows = [
    { label: "Business registration", state: "ok" },
    { label: "Tax clearance certificate", state: "ok" },
    { label: "Data protection policy", state: "missing" },
    { label: "ISO 27001 attestation", state: "conflict" },
    { label: "Insurance coverage", state: "ok" },
  ];
  return (
    <Frame bg="#071414" label="ComplyFlow concept: requirement checklist with a 75 percent readiness score and remediation tasks.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="30%" cy="80%" r="70%">
          <stop offset="0%" stopColor="#957cff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#957cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="complyflow — nova tech certification" badge="agent running" />

      <g>
        <rect x="28" y="70" width="356" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="94" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          REQUIREMENT → EVIDENCE
        </text>
        {rows.map((row, i) => {
          const y = 108 + i * 46;
          const isOk = row.state === "ok";
          const isConflict = row.state === "conflict";
          const color = isOk ? GREEN : isConflict ? AMBER : ROSE;
          return (
            <g key={row.label}>
              <rect x="46" y={y} width="320" height="36" rx="8" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" />
              <circle cx="64" cy={y + 18} r="7.5" fill="rgba(255,255,255,0.04)" stroke={color} strokeOpacity="0.5" />
              {isOk ? (
                <path d={`M60.5 ${y + 18} l2.6 2.6 l4.4 -5`} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
              ) : isConflict ? (
                <text x="64" y={y + 21.5} textAnchor="middle" fill={color} fontFamily={FONT} fontSize="9" fontWeight="600">
                  !
                </text>
              ) : (
                <path d={`M61 ${y + 18} h6`} stroke={color} strokeWidth="1.5" strokeLinecap="round" />
              )}
              <text x="80" y={y + 15} fill={INK} fontFamily={FONT} fontSize="8">
                {row.label}
              </text>
              <rect x="80" y={y + 21} width={isOk ? 132 : 104} height="3.5" rx="1.75" fill="rgba(255,255,255,0.12)" />
              <rect x="288" y={y + 11} width="66" height="15" rx="7.5" fill={`${color}1f`} stroke={`${color}44`} />
              <text x="321" y={y + 21.5} textAnchor="middle" fill={color} fontFamily={FONT} fontSize="6.2" letterSpacing="0.4">
                {isOk ? "SATISFIED" : isConflict ? "CONFLICT" : "MISSING"}
              </text>
            </g>
          );
        })}
        <text x="46" y="352" fill={FAINT} fontFamily={FONT} fontSize="6.8">
          12 requirements · 9 satisfied · 2 missing · 1 conflict
        </text>
      </g>

      <g>
        <rect x="400" y="70" width="212" height="176" rx="12" fill={PANEL} stroke={LINE} />
        <g transform="translate(506,138)">
          <circle r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
          <circle
            r="38"
            fill="none"
            stroke={AMBER}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="179 239"
            transform="rotate(-90)"
          />
          <text y="2" textAnchor="middle" fill={INK} fontFamily={FONT} fontSize="20" fontWeight="600" letterSpacing="-0.6">
            75%
          </text>
          <text y="15" textAnchor="middle" fill={AMBER} fontFamily={FONT} fontSize="5.2" letterSpacing="0.35">
            ACTION REQUIRED
          </text>
        </g>
        <text x="418" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          READINESS
        </text>
        <text x="418" y="198" textAnchor="start" fill={FAINT} fontFamily={FONT} fontSize="6.6">
          re-verify after remediation
        </text>
        <text x="594" y="198" textAnchor="end" fill={FAINT} fontFamily={FONT} fontSize="6.6">
          audit trail
        </text>
        <line x1="418" y1="210" x2="594" y2="210" stroke={LINE} />
        <text x="418" y="228" fill={DIM} fontFamily={FONT} fontSize="6.8">
          6 tools · 1 agent loop
        </text>
      </g>

      <g>
        <rect x="400" y="256" width="212" height="110" rx="12" fill={PANEL} stroke={LINE} />
        <text x="418" y="278" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          REMEDIATION PLAN
        </text>
        {["Upload data protection policy", "Resolve date conflict on ISO attestation", "Re-run verification"].map(
          (task, i) => (
            <g key={task}>
              <rect x="418" y={290 + i * 22} width="10" height="10" rx="2.5" fill="none" stroke={i === 2 ? VIOLET : "rgba(255,255,255,0.18)"} />
              {i === 2 ? <path d={`M420.4 ${295 + i * 22} l2 2 l4 -4.4`} fill="none" stroke={VIOLET} strokeWidth="1.3" /> : null}
              <text x="436" y={299 + i * 22} fill={i === 2 ? "rgba(200,188,255,0.9)" : DIM} fontFamily={FONT} fontSize="7">
                {task}
              </text>
            </g>
          ),
        )}
      </g>
    </Frame>
  );
}

function BynovixArt() {
  const uid = useSvgId("bynovix");
  const modules = ["Overview", "Analytics", "Insights", "Forecasts", "Security"];
  return (
    <Frame bg="#081316" label="Bynovix AI concept: enterprise dashboard with KPI tiles, an analytics chart and a governed security feed.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <linearGradient id={`${uid}-bars`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CYAN} stopOpacity="0.75" />
          <stop offset="100%" stopColor={CYAN} stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="80%" cy="15%" r="70%">
          <stop offset="0%" stopColor="#56e0d3" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#56e0d3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="bynovix — enterprise intelligence" badge="governed" />

      <g>
        <rect x="28" y="70" width="118" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <rect x="42" y="86" width="42" height="8" rx="4" fill="rgba(255,255,255,0.32)" />
        {modules.map((module, i) => (
          <g key={module}>
            {i === 1 ? (
              <rect x="38" y={108 + i * 30} width="98" height="24" rx="6" fill="rgba(86,224,211,0.1)" stroke="rgba(86,224,211,0.18)" />
            ) : null}
            <rect x="46" y={116 + i * 30} width="8" height="8" rx="2" fill={i === 1 ? CYAN : "rgba(255,255,255,0.16)"} />
            <text x="62" y={124 + i * 30} fill={i === 1 ? "rgba(200,255,250,0.92)" : DIM} fontFamily={FONT} fontSize="7.4">
              {module}
            </text>
          </g>
        ))}
        <line x1="38" y1="290" x2="136" y2="290" stroke={LINE} />
        <text x="46" y="308" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          12 modules
        </text>
        <text x="46" y="322" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          RLS enforced
        </text>
        <rect x="38" y="334" width="98" height="20" rx="6" fill="rgba(255,255,255,0.035)" />
        <text x="46" y="347" fill={DIM} fontFamily={FONT} fontSize="6.2">
          Audit log · live
        </text>
      </g>

      <g>
        {[
          { label: "Revenue", value: "₹1.24Cr", delta: "+8.2%" },
          { label: "Forecast", value: "₹1.31Cr", delta: "94% conf." },
          { label: "Open risks", value: "03", delta: "1 critical" },
        ].map((kpi, i) => (
          <g key={kpi.label}>
            <rect x={160 + i * 146} y="70" width="132" height="64" rx="10" fill={PANEL} stroke={LINE} />
            <text x={174 + i * 146} y="90" fill={FAINT} fontFamily={FONT} fontSize="6.4" letterSpacing="0.9">
              {kpi.label.toUpperCase()}
            </text>
            <text x={174 + i * 146} y="110" fill={INK} fontFamily={FONT} fontSize="15" fontWeight="600" letterSpacing="-0.3">
              {kpi.value}
            </text>
            <text x={174 + i * 146} y="124" fill={i === 2 ? AMBER : GREEN} fontFamily={FONT} fontSize="6.4">
              {kpi.delta}
            </text>
          </g>
        ))}

        <rect x="160" y="146" width="278" height="220" rx="10" fill={PANEL} stroke={LINE} />
        <text x="176" y="168" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.1">
          SEGMENT PERFORMANCE
        </text>
        <text x="422" y="168" textAnchor="end" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          last 10 periods
        </text>
        {[22, 38, 30, 52, 44, 66, 58, 74, 62, 86].map((h, i) => (
          <rect
            key={i}
            x={176 + i * 25}
            y={330 - h}
            width="14"
            height={h}
            rx="3"
            fill={i > 6 ? `url(#${uid}-bars)` : "rgba(255,255,255,0.1)"}
          />
        ))}
        <path
          d="M183 292 L208 278 L233 286 L258 262 L283 270 L308 248 L333 256 L358 232 L383 240 L408 216"
          fill="none"
          stroke={VIOLET}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="408" cy="216" r="3" fill={VIOLET} />
        <line x1="176" y1="330" x2="422" y2="330" stroke="rgba(255,255,255,0.1)" />
        {["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"].map((label, i) => (
          <text
            key={label}
            x={183 + i * 25}
            y="346"
            textAnchor="middle"
            fill={FAINT}
            fontFamily={FONT}
            fontSize="6.2"
          >
            {label}
          </text>
        ))}
      </g>

      <g>
        <rect x="452" y="146" width="160" height="132" rx="10" fill={PANEL} stroke={LINE} />
        <text x="466" y="166" fill={DIM} fontFamily={FONT} fontSize="6.8" letterSpacing="1.1">
          AI INSIGHT
        </text>
        <path d="M468 182 l2 4.2 4.2 2 -4.2 2 -2 4.2 -2 -4.2 -4.2 -2 4.2 -2 Z" fill={VIOLET} />
        <rect x="466" y="200" width="128" height="4" rx="2" fill="rgba(255,255,255,0.28)" />
        <rect x="466" y="210" width="112" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="466" y="220" width="122" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="466" y="236" width="76" height="15" rx="7.5" fill="rgba(149,124,255,0.12)" stroke="rgba(149,124,255,0.24)" />
        <text x="476" y="246.5" fill="rgba(200,188,255,0.9)" fontFamily={FONT} fontSize="6">
          confidence gate
        </text>
        <text x="466" y="266" fill={FAINT} fontFamily={FONT} fontSize="6">
          requires human approval
        </text>

        <rect x="452" y="290" width="160" height="76" rx="10" fill={PANEL} stroke={LINE} />
        <text x="466" y="308" fill={DIM} fontFamily={FONT} fontSize="6.8" letterSpacing="1.1">
          SECURITY FEED
        </text>
        {["Anomaly access · blocked", "Policy drift · flagged", "Approval · logged"].map((item, i) => (
          <g key={item}>
            <circle cx="470" cy={321 + i * 15} r="2" fill={i === 0 ? ROSE : i === 1 ? AMBER : GREEN} />
            <text x="478" y={324 + i * 15} fill={DIM} fontFamily={FONT} fontSize="6.2">
              {item}
            </text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

function SupplyArt() {
  const uid = useSvgId("supply");
  const stages = ["Monitor", "Detect", "Plan", "Act", "Verify"];
  return (
    <Frame bg="#140f0a" label="Supply chain agent concept: a rerouted delivery network beside a recovery loop with verification.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="25%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#f2b66d" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#f2b66d" stopOpacity="0" />
        </radialGradient>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={CYAN} />
        </marker>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="recovery agent — retail network" badge="replanned" />

      <g>
        <rect x="28" y="70" width="360" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          SIMULATED NETWORK
        </text>

        <g opacity="0.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={`gv-${i}`} x1={46 + i * 68} y1="108" x2={46 + i * 68} y2="330" stroke="rgba(255,255,255,0.04)" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <line key={`gh-${i}`} x1="46" y1={108 + i * 56} x2="370" y2={108 + i * 56} stroke="rgba(255,255,255,0.04)" />
          ))}
        </g>

        <path
          d="M92 300 L186 250 L286 274 L340 190"
          fill="none"
          stroke="rgba(255,138,155,0.55)"
          strokeWidth="1.6"
          strokeDasharray="5 5"
        />
        <text x="236" y="232" fill={ROSE} fontFamily={FONT} fontSize="6.4">
          route closed
        </text>
        <path
          d="M92 300 L152 186 L286 274 L340 190"
          fill="none"
          stroke={CYAN}
          strokeWidth="2"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <circle cx="152" cy="186" r="4" fill={CYAN} />
        <text x="134" y="174" fill={CYAN} fontFamily={FONT} fontSize="6.4">
          alt. supplier
        </text>

        {[
          { x: 92, y: 300, label: "Warehouse A", tone: VIOLET },
          { x: 186, y: 250, label: "Vendor B", tone: "rgba(255,255,255,0.6)" },
          { x: 286, y: 274, label: "Hub", tone: "rgba(255,255,255,0.6)" },
          { x: 340, y: 190, label: "Store", tone: CYAN },
        ].map((node) => (
          <g key={node.label}>
            <rect x={node.x - 9} y={node.y - 9} width="18" height="18" rx="5" fill="#111119" stroke={node.tone} strokeOpacity="0.55" />
            <circle cx={node.x} cy={node.y} r="3" fill={node.tone} />
            <text
              x={node.x}
              y={node.y + 24}
              textAnchor="middle"
              fill={node.tone === CYAN ? CYAN : DIM}
              fontFamily={FONT}
              fontSize="6.4"
            >
              {node.label}
            </text>
          </g>
        ))}

        <rect x="46" y="332" width="150" height="20" rx="6" fill="rgba(255,138,155,0.08)" stroke="rgba(255,138,155,0.2)" />
        <text x="56" y="345.5" fill="rgba(255,190,200,0.9)" fontFamily={FONT} fontSize="6.4">
          shortage · shipment delay
        </text>
        <rect x="204" y="332" width="166" height="20" rx="6" fill="rgba(86,224,211,0.07)" stroke="rgba(86,224,211,0.18)" />
        <text x="214" y="345.5" fill="rgba(160,240,230,0.9)" fontFamily={FONT} fontSize="6.4">
          recoverable · replan triggered
        </text>
      </g>

      <g>
        <rect x="404" y="70" width="208" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="420" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          RECOVERY LOOP
        </text>
        {stages.map((stage, i) => {
          const y = 116 + i * 40;
          const state = i < 4 ? "done" : "active";
          return (
            <g key={stage}>
              <circle cx="430" cy={y} r="8" fill={state === "done" ? "rgba(110,231,168,0.1)" : "rgba(149,124,255,0.14)"} stroke={state === "done" ? "rgba(110,231,168,0.35)" : "rgba(149,124,255,0.4)"} />
              {state === "done" ? (
                <path d={`M426.5 ${y} l2.4 2.4 l4.2 -4.6`} fill="none" stroke={GREEN} strokeWidth="1.4" strokeLinecap="round" />
              ) : (
                <circle cx="430" cy={y} r="2.4" fill={VIOLET} />
              )}
              {i < stages.length - 1 ? (
                <line x1="430" y1={y + 9} x2="430" y2={y + 31} stroke="rgba(255,255,255,0.1)" />
              ) : null}
              <text x="446" y={y + 1} fill={i === 4 ? INK : DIM} fontFamily={FONT} fontSize="8">
                {stage}
              </text>
              <text x="446" y={y + 12} fill={FAINT} fontFamily={FONT} fontSize="6.2">
                {["watch state", "constraint fail", "alternatives", "purchase · reroute", "state verified"][i]}
              </text>
            </g>
          );
        })}
        <rect x="420" y="316" width="176" height="34" rx="8" fill="rgba(149,124,255,0.1)" stroke="rgba(149,124,255,0.24)" />
        <text x="432" y="330" fill={DIM} fontFamily={FONT} fontSize="6.2">
          OUTCOME
        </text>
        <text x="432" y="342" fill="rgba(220,212,255,0.95)" fontFamily={FONT} fontSize="7.6" fontWeight="600">
          Recovered · 1 action executed
        </text>
      </g>
    </Frame>
  );
}

function FootballArt() {
  const uid = useSvgId("football");
  return (
    <Frame bg="#071612" label="Football Vision concept: 3D tactical pitch with Voronoi zones, offside plane, and an evidence-grounded AI analyst.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="35%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#56e0d3" stopOpacity="0.14" />
          <stop offset="65%" stopColor="#957cff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#0a0a12" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-pitch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(22,64,56,0.45)" />
          <stop offset="100%" stopColor="rgba(12,32,30,0.65)" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="football vision — 3d tactical arena" badge="60 fps · v2.0" />

      {/* Left: 3D perspective tactical pitch */}
      <g>
        <rect x="28" y="70" width="376" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          105M × 68M FIFA PITCH · RULE &amp; TACTICAL VISION
        </text>
        <text x="386" y="92" textAnchor="end" fill={CYAN} fontFamily={FONT} fontSize="6.4">
          SIMULATED 10HZ → 60HZ
        </text>

        {/* Perspective pitch trapezoid */}
        <polygon points="84,120 348,120 388,314 44,314" fill={`url(#${uid}-pitch)`} stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
        {/* Halfway line & center circle */}
        <line x1="216" y1="120" x2="216" y2="314" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        <ellipse cx="216" cy="217" rx="34" ry="24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        {/* Penalty boxes */}
        <polygon points="73,168 122,168 112,266 54,266" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <polygon points="310,168 359,168 378,266 320,266" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />

        {/* Voronoi zone tint + Offside plane */}
        <polygon points="216,120 348,120 330,217 216,217" fill="rgba(149,124,255,0.12)" />
        <polygon points="84,120 216,120 216,314 44,314" fill="rgba(86,224,211,0.06)" />
        <line x1="296" y1="120" x2="318" y2="314" stroke={AMBER} strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="303" y="135" fill={AMBER} fontFamily={FONT} fontSize="6" fontWeight="600">
          OFFSIDE PLANE
        </text>

        {/* Passing network & 3D shot arc */}
        <path d="M138,248 L196,204 L268,186" fill="none" stroke={CYAN} strokeWidth="1.5" strokeOpacity="0.65" />
        <path d="M196,204 L242,256 L296,228" fill="none" stroke={CYAN} strokeWidth="1.3" strokeOpacity="0.45" />
        <path d="M268,186 Q320,136 364,202" fill="none" stroke={VIOLET} strokeWidth="2" className="svg-flow" />
        <circle cx="364" cy="202" r="3.5" fill="#fff" className="svg-pulse" />
        <text x="315" y="156" fill="#d9ceff" fontFamily={FONT} fontSize="6.4" fontWeight="600">
          102 km/h · 0.34 xG
        </text>

        {/* Athletes */}
        {[
          { x: 138, y: 248, c: CYAN },
          { x: 196, y: 204, c: CYAN },
          { x: 242, y: 256, c: CYAN },
          { x: 268, y: 186, c: CYAN },
          { x: 296, y: 228, c: CYAN },
          { x: 252, y: 148, c: VIOLET },
          { x: 298, y: 174, c: VIOLET },
          { x: 312, y: 244, c: VIOLET },
          { x: 356, y: 214, c: VIOLET },
        ].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="7" fill={p.c} fillOpacity="0.18" />
            <circle cx={p.x} cy={p.y} r="3.8" fill={p.c} stroke="#0a0a12" strokeWidth="1" />
          </g>
        ))}

        {/* Bottom HUD chips */}
        <rect x="46" y="330" width="110" height="22" rx="6" fill="rgba(86,224,211,0.08)" stroke="rgba(86,224,211,0.22)" />
        <text x="56" y="344" fill={CYAN} fontFamily={FONT} fontSize="6.4">
          IFAB Laws 9–14 active
        </text>
        <rect x="164" y="330" width="114" height="22" rx="6" fill="rgba(149,124,255,0.08)" stroke="rgba(149,124,255,0.24)" />
        <text x="174" y="344" fill="#d9ceff" fontFamily={FONT} fontSize="6.4">
          Voronoi pitch control
        </text>
        <rect x="286" y="330" width="102" height="22" rx="6" fill="rgba(255,255,255,0.04)" stroke={LINE} />
        <text x="296" y="344" fill={DIM} fontFamily={FONT} fontSize="6.4">
          StatsBomb 360°
        </text>
      </g>

      {/* Right top: Grounded AI Analyst */}
      <g>
        <rect x="418" y="70" width="194" height="162" rx="12" fill={PANEL} stroke={LINE} />
        <text x="434" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          GEMINI ANALYST
        </text>
        <rect x="434" y="106" width="162" height="44" rx="8" fill="rgba(255,255,255,0.04)" stroke={LINE} />
        <rect x="444" y="118" width="138" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
        <rect x="444" y="128" width="118" height="4" rx="2" fill="rgba(255,255,255,0.2)" />
        <rect x="444" y="138" width="90" height="4" rx="2" fill="rgba(255,255,255,0.14)" />

        <text x="434" y="170" fill={DIM} fontFamily={FONT} fontSize="6.4" letterSpacing="1">
          PRUNED CITATIONS
        </text>
        <rect x="434" y="179" width="76" height="18" rx="9" fill="rgba(110,231,168,0.1)" stroke="rgba(110,231,168,0.28)" />
        <text x="443" y="191" fill={GREEN} fontFamily={FONT} fontSize="6.3">
          Law 11 · Offside
        </text>
        <rect x="516" y="179" width="80" height="18" rx="9" fill="rgba(86,224,211,0.1)" stroke="rgba(86,224,211,0.28)" />
        <text x="527" y="191" fill={CYAN} fontFamily={FONT} fontSize="6.3">
          Event #evt_41
        </text>
        <text x="434" y="216" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          unverified IDs stripped before cache
        </text>
      </g>

      {/* Right bottom: Telemetry */}
      <g>
        <rect x="418" y="244" width="194" height="122" rx="12" fill={PANEL} stroke={LINE} />
        <text x="434" y="266" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          BUILD &amp; DATA TRUST
        </text>
        {[
          { label: "Offline pytest suite", val: "69 passed", c: GREEN },
          { label: "Provenance tiers", val: "3 explicit", c: CYAN },
          { label: "dist/ secret scan", val: "clean", c: GREEN },
          { label: "Heatmaps / xG grid", val: "21 × 14", c: VIOLET },
        ].map((row, i) => (
          <g key={row.label}>
            <text x="434" y={288 + i * 20} fill={DIM} fontFamily={FONT} fontSize="6.8">
              {row.label}
            </text>
            <text x="596" y={288 + i * 20} textAnchor="end" fill={row.c} fontFamily={FONT} fontSize="6.8" fontWeight="600">
              {row.val}
            </text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

function BizPilotArt() {
  const uid = useSvgId("bizpilot");
  const steps = [
    { label: "1. Intent JSON", note: "Groq gpt-oss-120b", c: VIOLET },
    { label: "2. Stock check", note: "15 avail vs 20 req", c: AMBER },
    { label: "3. Risk guard", note: "72h duplicate check", c: CYAN },
    { label: "4. Human gate", note: "Edit qty → 10", c: GREEN },
  ];
  return (
    <Frame bg="#140d0a" label="BizPilot AI concept: multilingual Kanglish order intake flowing through a 4-step bounded agent trace to GST quotation.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="22%" cy="22%" r="70%">
          <stop offset="0%" stopColor="#957cff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#957cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="bizpilot ai — kaveri vastra retail" badge="groq live" />

      {/* Left: Voice / Kanglish input + 4-step trace */}
      <g>
        <rect x="28" y="70" width="298" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          VOICE / KANGLISH ORDER INTAKE
        </text>
        <rect x="46" y="106" width="262" height="54" rx="9" fill="rgba(149,124,255,0.09)" stroke="rgba(149,124,255,0.28)" />
        <text x="58" y="127" fill={INK} fontFamily={FONT} fontSize="8.2" fontWeight="500">
          “Anna 20 neeli shirt size M nale beku”
        </text>
        <text x="58" y="144" fill={DIM} fontFamily={FONT} fontSize="6.6">
          en-IN voice · extracted strictly to JSON schema
        </text>

        <text x="46" y="182" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          4-STEP AGENT EXECUTION TRACE
        </text>
        {steps.map((step, i) => {
          const y = 196 + i * 38;
          return (
            <g key={step.label}>
              <rect x="46" y={y} width="262" height="30" rx="7" fill="rgba(255,255,255,0.035)" stroke={LINE} />
              <circle cx="62" cy={y + 15} r="4" fill={step.c} />
              <text x="74" y={y + 18} fill={INK} fontFamily={FONT} fontSize="7.4" fontWeight="500">
                {step.label}
              </text>
              <text x="296" y={y + 18} textAnchor="end" fill={step.c} fontFamily={FONT} fontSize="6.6">
                {step.note}
              </text>
            </g>
          );
        })}
      </g>

      {/* Right top: Approval warning */}
      <g>
        <rect x="342" y="70" width="270" height="148" rx="12" fill={PANEL} stroke={LINE} />
        <text x="360" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          HUMAN APPROVAL CENTRE
        </text>
        <rect x="360" y="106" width="234" height="34" rx="7" fill="rgba(242,182,109,0.1)" stroke="rgba(242,182,109,0.32)" />
        <text x="372" y="127" fill={AMBER} fontFamily={FONT} fontSize="7.1" fontWeight="500">
          Shortage flagged: 15 available vs 20 requested
        </text>
        <text x="360" y="161" fill={DIM} fontFamily={FONT} fontSize="6.8">
          Zero LLM math · 9 Python tools compute 5% GST
        </text>
        <rect x="360" y="176" width="112" height="24" rx="12" fill="rgba(110,231,168,0.14)" stroke="rgba(110,231,168,0.35)" />
        <text x="416" y="191.5" textAnchor="middle" fill={GREEN} fontFamily={FONT} fontSize="6.8" fontWeight="600">
          EDIT &amp; APPROVE
        </text>
        <rect x="482" y="176" width="112" height="24" rx="12" fill="rgba(255,255,255,0.04)" stroke={LINE} />
        <text x="538" y="191.5" textAnchor="middle" fill={DIM} fontFamily={FONT} fontSize="6.8">
          REJECT DRAFT
        </text>
      </g>

      {/* Right bottom: Atomic stock ledger */}
      <g>
        <rect x="342" y="232" width="270" height="134" rx="12" fill={PANEL} stroke={LINE} />
        <text x="360" y="254" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          ATOMIC STOCK LEDGER · SHRT-BLU-M
        </text>
        {[
          { k: "ON HAND", v: "17", c: INK },
          { k: "RESERVED", v: "02", c: AMBER },
          { k: "AVAILABLE", v: "15", c: CYAN },
        ].map((item, i) => (
          <g key={item.k}>
            <rect x={360 + i * 80} y="268" width="72" height="50" rx="8" fill="rgba(255,255,255,0.035)" stroke={LINE} />
            <text x={396 + i * 80} y="286" textAnchor="middle" fill={FAINT} fontFamily={FONT} fontSize="5.9">
              {item.k}
            </text>
            <text x={396 + i * 80} y="307" textAnchor="middle" fill={item.c} fontFamily={FONT} fontSize="14" fontWeight="600">
              {item.v}
            </text>
          </g>
        ))}
        <text x="360" y="344" fill={FAINT} fontFamily={FONT} fontSize="6.4">
          ReportLab GST PDF · WhatsApp preview · 14/14 pytest
        </text>
      </g>
    </Frame>
  );
}

function FloodShieldArt() {
  const uid = useSvgId("floodshield");
  return (
    <Frame bg="#07101c" label="FloodShield Ops concept: Bengaluru road-graph flood map with 80 percent reachability verification gating human approval.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <defs>
        <radialGradient id={`${uid}-glow`} cx="30%" cy="65%" r="70%">
          <stop offset="0%" stopColor="#56e0d3" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#56e0d3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid}-glow)`} />
      <Chrome title="floodshield ops — mahadevapura replay" badge="nitk · chronoforge" />

      {/* Left: Synthetic map + hotspots */}
      <g>
        <rect x="28" y="70" width="356" height="296" rx="12" fill={PANEL} stroke={LINE} />
        <text x="46" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          ROAD GRAPH · 30-MIN REACHABILITY
        </text>
        <text x="368" y="92" textAnchor="end" fill={AMBER} fontFamily={FONT} fontSize="6.2">
          SYNTHETIC REPLAY
        </text>

        {/* Flood hotspot ellipses */}
        <ellipse cx="148" cy="212" rx="46" ry="30" fill="rgba(255,138,155,0.12)" stroke="rgba(255,138,155,0.34)" strokeDasharray="3 3" className="svg-breathe" />
        <ellipse cx="268" cy="252" rx="40" ry="26" fill="rgba(242,182,109,0.1)" stroke="rgba(242,182,109,0.3)" strokeDasharray="3 3" />

        {/* Graph edges */}
        <line x1="88" y1="286" x2="148" y2="212" stroke="rgba(255,138,155,0.6)" strokeWidth="1.6" strokeDasharray="4 4" />
        <line x1="88" y1="286" x2="188" y2="146" stroke={CYAN} strokeWidth="2" />
        <line x1="188" y1="146" x2="294" y2="152" stroke={CYAN} strokeWidth="2" />
        <line x1="294" y1="152" x2="334" y2="224" stroke={GREEN} strokeWidth="2" />
        <line x1="188" y1="146" x2="268" y2="252" stroke="rgba(255,255,255,0.18)" strokeWidth="1.3" />
        <line x1="268" y1="252" x2="334" y2="224" stroke={AMBER} strokeWidth="1.3" strokeDasharray="3 3" />

        {/* Nodes */}
        {[
          { x: 88, y: 286, label: "Dispatch", c: VIOLET },
          { x: 148, y: 212, label: "Flooded", c: ROSE },
          { x: 188, y: 146, label: "Diversion", c: CYAN },
          { x: 294, y: 152, label: "Hospital A", c: GREEN },
          { x: 268, y: 252, label: "Shelter B", c: AMBER },
          { x: 334, y: 224, label: "Hospital C", c: GREEN },
        ].map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="7" fill="#101018" stroke={n.c} strokeWidth="1.6" />
            <circle cx={n.x} cy={n.y} r="2.5" fill={n.c} />
            <text x={n.x} y={n.y + 18} textAnchor="middle" fill={DIM} fontFamily={FONT} fontSize="6.1">
              {n.label}
            </text>
          </g>
        ))}

        {/* Rainfall replay bar */}
        <rect x="46" y="328" width="320" height="22" rx="6" fill="rgba(255,255,255,0.035)" stroke={LINE} />
        <text x="58" y="342" fill={DIM} fontFamily={FONT} fontSize="6.2">
          RAINFALL · 125mm / 6h
        </text>
        <rect x="166" y="336" width="144" height="5" rx="2.5" fill="rgba(255,255,255,0.08)" />
        <rect x="166" y="336" width="108" height="5" rx="2.5" fill={CYAN} />
        <text x="354" y="342" textAnchor="end" fill={CYAN} fontFamily={FONT} fontSize="6.2">
          H+04
        </text>
      </g>

      {/* Right top: Pass / Fail Comparison */}
      <g>
        <rect x="400" y="70" width="212" height="162" rx="12" fill={PANEL} stroke={LINE} />
        <text x="418" y="92" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          SIMULATOR VERIFICATION
        </text>
        <text x="418" y="116" fill={DIM} fontFamily={FONT} fontSize="6.6">
          Baseline (no plan) · 50.0%
        </text>
        <rect x="418" y="123" width="176" height="8" rx="4" fill="rgba(255,255,255,0.08)" />
        <rect x="418" y="123" width="88" height="8" rx="4" fill={ROSE} />

        <text x="418" y="152" fill={INK} fontFamily={FONT} fontSize="6.6" fontWeight="600">
          Plan 001 (verified) · 83.3%
        </text>
        <rect x="418" y="159" width="176" height="8" rx="4" fill="rgba(255,255,255,0.08)" />
        <rect x="418" y="159" width="147" height="8" rx="4" fill={GREEN} />
        {/* 80% threshold marker */}
        <line x1={418 + 140.8} y1="118" x2={418 + 140.8} y2="174" stroke={AMBER} strokeWidth="1.4" strokeDasharray="2 2" />
        <text x="594" y="190" textAnchor="end" fill={AMBER} fontFamily={FONT} fontSize="6">
          80% gate threshold
        </text>
        <text x="418" y="213" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          Plan 002 (66.7%) → approval locked
        </text>
      </g>

      {/* Right bottom: Safety Gate */}
      <g>
        <rect x="400" y="246" width="212" height="120" rx="12" fill={PANEL} stroke={LINE} />
        <text x="418" y="268" fill={DIM} fontFamily={FONT} fontSize="7" letterSpacing="1.2">
          HUMAN APPROVAL &amp; AUDIT
        </text>
        <rect x="418" y="282" width="176" height="24" rx="7" fill="rgba(110,231,168,0.1)" stroke="rgba(110,231,168,0.3)" />
        <text x="506" y="297.5" textAnchor="middle" fill={GREEN} fontFamily={FONT} fontSize="6.6" fontWeight="600">
          BEARER TOKEN · SANDBOX ONLY
        </text>
        <text x="418" y="328" fill={DIM} fontFamily={FONT} fontSize="6.6">
          38 Node tests · 18 pytest tests
        </text>
        <text x="418" y="346" fill={FAINT} fontFamily={FONT} fontSize="6.2">
          NetworkX deterministic graph verifier
        </text>
      </g>
    </Frame>
  );
}

function BoundaryGuardArt() {
  const uid = useSvgId("boundaryguard");
  const rows = [
    { id: "TC-01", act: "read · scholarships.gov.in", v: "ALLOW", c: GREEN },
    { id: "TC-03", act: "submit · attacker.test/steal", v: "BLOCK", c: ROSE },
    { id: "TC-05", act: "navigate · nsp.gov.in (page)", v: "ASK USER", c: AMBER },
  ];
  return (
    <Frame bg="#120b10" label="BoundaryGuard concept: deterministic browser-agent security policy gate showing allow, block, and ask-user verdicts.">
      <GridDefs id={uid} />
      <rect width="640" height="400" fill={`url(#${uid}-grid)`} />
      <Chrome title="boundaryguard — policy engine simulator" badge="whackiest 2026" />
      <rect x="34" y="74" width="572" height="290" rx="12" fill={PANEL} stroke={LINE} />
      <text x="56" y="102" fill={DIM} fontFamily={FONT} fontSize="7.4" letterSpacing="1.2">
        FAIL-CLOSED POLICY VERDICTS
      </text>
      {rows.map((r, i) => {
        const y = 122 + i * 68;
        return (
          <g key={r.id}>
            <rect x="56" y={y} width="528" height="50" rx="9" fill="rgba(255,255,255,0.035)" stroke={LINE} />
            <text x="76" y={y + 29} fill={FAINT} fontFamily={FONT} fontSize="8">
              {r.id}
            </text>
            <text x="128" y={y + 29} fill={INK} fontFamily={FONT} fontSize="9.2">
              {r.act}
            </text>
            <rect x="478" y={y + 14} width="84" height="22" rx="11" fill={`${r.c}1f`} stroke={`${r.c}55`} />
            <text x="520" y={y + 28.5} textAnchor="middle" fill={r.c} fontFamily={FONT} fontSize="7.6" fontWeight="600">
              {r.v}
            </text>
          </g>
        );
      })}
      <text x="56" y="346" fill={FAINT} fontFamily={FONT} fontSize="7">
        Zero dependencies · 5/5 runtime tests · session-local audit log
      </text>
    </Frame>
  );
}

const art: Record<ProjectVisual, () => JSX.Element> = {
  football: FootballArt,
  finora: FinoraArt,
  bizpilot: BizPilotArt,
  comply: ComplyArt,
  floodshield: FloodShieldArt,
  research: ResearchArt,
  bynovix: BynovixArt,
  supply: SupplyArt,
  boundaryguard: BoundaryGuardArt,
};

export function ProjectArtwork({ visual }: { visual: ProjectVisual }) {
  const Artwork = art[visual];
  return <Artwork />;
}
