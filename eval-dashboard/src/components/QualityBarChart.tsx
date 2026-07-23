import type { ModelSummary } from "../data/types";
import { formatPercent } from "../utils/format";

interface QualityBarChartProps {
  models: ModelSummary[];
}

export function QualityBarChart({ models }: QualityBarChartProps) {
  const sorted = [...models].sort((a, b) => b.qualityPercent - a.qualityPercent);
  const summary = sorted
    .map((m) => `${m.displayName} ${formatPercent(m.qualityPercent)}`)
    .join(", ");

  return (
    <div className="panel">
      <h3>Review quality by model</h3>
      <ul className="bar-list" role="img" aria-label={`Quality scores: ${summary}`}>
        {sorted.map((model) => (
          <li className="bar-row" key={model.id}>
            <span>{model.displayName.replace("GPT-", "")}</span>
            <div className="bar-track">
              <span
                className="bar-fill"
                style={{ width: `${model.qualityPercent}%` }}
              />
            </div>
            <span>{formatPercent(model.qualityPercent)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
