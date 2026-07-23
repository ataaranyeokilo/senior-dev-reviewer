import type { ModelSummary } from "../data/types";
import { formatPercent, formatUsd } from "../utils/format";

interface QualityCostChartProps {
  models: ModelSummary[];
}

const WIDTH = 420;
const HEIGHT = 300;
const PAD = { left: 48, right: 32, top: 28, bottom: 44 };

/** Distinct dot colors; labels stay neutral grey. */
const DOT_COLORS: Record<string, string> = {
  "gpt-5.3-codex": "#1d4ed8",
  "gpt-5.6-sol": "#7c3aed",
  "gpt-5.6-terra": "#0d9488",
  "gpt-5.6-luna": "#ca8a04",
  "gpt-5.4-mini": "#c2410c",
};

/** Label angle (deg) and offset so nearby points (Luna / Mini) do not overlap. */
const LABEL_LAYOUT: Record<string, { rotate: number; dx: number; dy: number }> = {
  "gpt-5.3-codex": { rotate: -12, dx: 11, dy: -10 },
  "gpt-5.6-sol": { rotate: 10, dx: 11, dy: 5 },
  "gpt-5.6-terra": { rotate: -6, dx: 11, dy: -2 },
  "gpt-5.6-luna": { rotate: -48, dx: 6, dy: 18 },
  "gpt-5.4-mini": { rotate: 42, dx: 8, dy: 20 },
};

export function QualityCostChart({ models }: QualityCostChartProps) {
  const maxCost = Math.max(...models.map((m) => m.totalCostUsd)) * 1.15;
  const minQ = Math.min(...models.map((m) => m.qualityPercent)) - 5;
  const maxQ = 100;

  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  const points = models.map((m) => {
    const x = PAD.left + (m.totalCostUsd / maxCost) * plotW;
    const y =
      PAD.top + plotH - ((m.qualityPercent - minQ) / (maxQ - minQ)) * plotH;
    return { m, x, y };
  });

  const titleId = "quality-cost-title";

  return (
    <div className="panel scatter-wrap">
      <h3 id={titleId}>Quality vs total cost</h3>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        height="auto"
        role="img"
        aria-labelledby={titleId}
      >
        <title>
          Scatter of review quality percent versus total benchmark cost per model
        </title>
        <line
          x1={PAD.left}
          y1={PAD.top + plotH}
          x2={PAD.left + plotW}
          y2={PAD.top + plotH}
          stroke="#d1d5db"
        />
        <line
          x1={PAD.left}
          y1={PAD.top}
          x2={PAD.left}
          y2={PAD.top + plotH}
          stroke="#d1d5db"
        />
        <text x={PAD.left + plotW / 2} y={HEIGHT - 8} textAnchor="middle" fontSize="11" fill="#6b7280">
          Total cost (USD)
        </text>
        <text
          x={14}
          y={PAD.top + plotH / 2}
          textAnchor="middle"
          fontSize="11"
          fill="#6b7280"
          transform={`rotate(-90 14 ${PAD.top + plotH / 2})`}
        >
          Quality %
        </text>
        {points.map(({ m, x, y }) => {
          const layout = LABEL_LAYOUT[m.id] ?? { rotate: 0, dx: 10, dy: 4 };
          const labelX = x + layout.dx;
          const labelY = y + layout.dy;
          const dotColor = DOT_COLORS[m.id] ?? "#111827";

          return (
            <g key={m.id}>
              <circle cx={x} cy={y} r={6} fill={dotColor} />
              <text
                x={labelX}
                y={labelY}
                fontSize="10"
                fill="#374151"
                transform={`rotate(${layout.rotate} ${labelX} ${labelY})`}
              >
                {m.displayName.replace("GPT-", "")}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="scatter-fallback">
        {models.map((m) => (
          <li key={m.id}>
            {m.displayName}: {formatPercent(m.qualityPercent)} quality at{" "}
            {formatUsd(m.totalCostUsd)} total
          </li>
        ))}
      </ul>
    </div>
  );
}
