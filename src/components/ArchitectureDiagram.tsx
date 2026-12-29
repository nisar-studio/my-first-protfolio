import { useId } from "react";
import type { ArchNode, ArchNodeTone, ArchitectureSpec } from "../data/projects";

const COL_X = [18, 198, 378, 558];
const NODE_W = 124;
const NODE_H = 54;
const ROW_Y = [24, 102, 180];

const toneStyles: Record<ArchNodeTone, { fill: string; stroke: string; dot: string }> = {
  neutral: {
    fill: "var(--panel-strong)",
    stroke: "var(--line-strong)",
    dot: "var(--faint)",
  },
  violet: {
    fill: "color-mix(in srgb, var(--violet) 12%, var(--panel-strong))",
    stroke: "color-mix(in srgb, var(--violet) 48%, transparent)",
    dot: "var(--violet)",
  },
  cyan: {
    fill: "color-mix(in srgb, var(--cyan) 10%, var(--panel-strong))",
    stroke: "color-mix(in srgb, var(--cyan) 44%, transparent)",
    dot: "var(--cyan)",
  },
  warn: {
    fill: "color-mix(in srgb, var(--warn) 12%, var(--panel-strong))",
    stroke: "color-mix(in srgb, var(--warn) 48%, transparent)",
    dot: "var(--warn)",
  },
  green: {
    fill: "color-mix(in srgb, var(--green) 10%, var(--panel-strong))",
    stroke: "color-mix(in srgb, var(--green) 42%, transparent)",
    dot: "var(--green)",
  },
};

function edgeStroke(tone?: "violet" | "cyan" | "warn" | "green") {
  if (tone === "violet") return "var(--violet)";
  if (tone === "cyan") return "var(--cyan)";
  if (tone === "warn") return "var(--warn)";
  if (tone === "green") return "var(--green)";
  return "var(--faint)";
}

function nodeRect(node: ArchNode) {
  const x = COL_X[Math.min(3, Math.max(0, node.col))];
  const y = ROW_Y[Math.min(2, Math.max(0, node.row))];
  return { x, y, w: NODE_W, h: NODE_H, cx: x + NODE_W / 2, cy: y + NODE_H / 2 };
}

export function ArchitectureDiagram({
  spec,
  projectName,
}: {
  spec: ArchitectureSpec;
  projectName: string;
}) {
  const uid = `arch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const byId = new Map(spec.nodes.map((node) => [node.id, node]));

  const minRow = Math.min(...spec.nodes.map((n) => n.row));
  const maxRow = Math.max(...spec.nodes.map((n) => n.row));
  const maxCol = Math.max(...spec.nodes.map((n) => n.col));
  const offsetY = minRow === 1 && maxRow === 1 ? -68 : minRow === 1 ? -20 : 0;
  const vbWidth = COL_X[maxCol] + NODE_W + 18;
  const vbHeight = ROW_Y[maxRow] + NODE_H + 34 + offsetY;

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-panel">
      <div className="overflow-x-auto p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${vbWidth} ${vbHeight}`}
          role="img"
          aria-label={`System architecture diagram for ${projectName}: ${spec.caption}`}
          className="block h-auto w-full min-w-[36rem]"
        >
          <defs>
            {(["default", "violet", "cyan", "warn", "green"] as const).map((key) => {
              const color = key === "default" ? "var(--faint)" : edgeStroke(key);
              return (
                <marker
                  key={key}
                  id={`${uid}-${key}`}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={color} />
                </marker>
              );
            })}
          </defs>

          <g transform={`translate(0, ${offsetY})`}>
            {/* Edges first so nodes sit cleanly on top */}
            {spec.edges.map((edge, index) => {
              const fromNode = byId.get(edge.from);
              const toNode = byId.get(edge.to);
              if (!fromNode || !toNode) return null;
              const a = nodeRect(fromNode);
              const b = nodeRect(toNode);
              const stroke = edgeStroke(edge.tone);
              const marker = `${uid}-${edge.tone ?? "default"}`;

              let d = "";
              let lx = 0;
              let ly = 0;

              const hasReverse = spec.edges.some(
                (other) => other.from === edge.to && other.to === edge.from && !other.loop,
              );

              if (fromNode.col === toNode.col) {
                const down = toNode.row > fromNode.row;
                const y1 = down ? a.y + a.h : a.y;
                const y2 = down ? b.y : b.y + b.h;
                d = `M ${a.cx} ${y1} L ${b.cx} ${y2}`;
                lx = a.cx;
                ly = (y1 + y2) / 2;
              } else if (edge.loop) {
                // Feedback / replan loop routed underneath the diagram
                const loopY = ROW_Y[maxRow] + NODE_H + 18;
                d = `M ${a.cx} ${a.y + a.h} L ${a.cx} ${loopY} L ${b.cx} ${loopY} L ${b.cx} ${b.y + b.h}`;
                lx = (a.cx + b.cx) / 2;
                ly = loopY;
              } else if (toNode.col < fromNode.col) {
                // Direct return edge offset downward so it never collides with forward edge
                const x1 = a.x;
                const y1 = a.cy + 14;
                const x2 = b.x + b.w;
                const y2 = b.cy + 8;
                const mx = (x1 + x2) / 2;
                d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                lx = mx;
                ly = (y1 + y2) / 2 + 6;
              } else {
                const x1 = a.x + a.w;
                const y1 = hasReverse ? a.cy - 10 : a.cy;
                const x2 = b.x;
                const y2 = hasReverse ? b.cy - 10 : b.cy;
                const mx = (x1 + x2) / 2;
                d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                lx = mx;
                ly = hasReverse ? (y1 + y2) / 2 - 10 : (y1 + y2) / 2;
              }

              const pillW = edge.label ? Math.max(30, edge.label.length * 4.9 + 10) : 0;

              return (
                <g key={`${edge.from}-${edge.to}-${index}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeOpacity={edge.tone ? 0.78 : 0.5}
                    strokeWidth="1.45"
                    className={edge.dashed ? "arch-flow" : undefined}
                    markerEnd={`url(#${marker})`}
                  />
                  {!edge.dashed ? (
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeOpacity="0.45"
                      strokeWidth="1.6"
                      className="arch-flow"
                    />
                  ) : null}
                  {edge.label ? (
                    <g>
                      <rect
                        x={lx - pillW / 2}
                        y={ly - 7}
                        width={pillW}
                        height="13.5"
                        rx="4"
                        fill="var(--bg)"
                        stroke="var(--line)"
                        strokeWidth="0.7"
                      />
                      <text
                        x={lx}
                        y={ly + 2.4}
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        fontSize="7"
                      >
                        {edge.label}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* Nodes */}
            {spec.nodes.map((node) => {
              const r = nodeRect(node);
              const style = toneStyles[node.tone ?? "neutral"];
              return (
                <g key={node.id}>
                  <rect
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    rx="10"
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeWidth="1.15"
                  />
                  <circle cx={r.x + 12} cy={r.y + 19} r="2.6" fill={style.dot} />
                  <text
                    x={r.x + 20}
                    y={r.y + 22.5}
                    fill="var(--ink)"
                    fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
                    fontSize="10.2"
                    fontWeight="600"
                  >
                    {node.label}
                  </text>
                  {node.sub ? (
                    <text
                      x={r.x + 12}
                      y={r.y + 39.5}
                      fill="var(--muted)"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fontSize="8.2"
                    >
                      {node.sub}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <figcaption className="border-t border-line px-4 py-2.5 text-[0.74rem] leading-relaxed text-faint">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
