import type { ModelSummary } from "../data/types";
import { formatPercent, formatSeconds, formatUsd } from "../utils/format";
import { isBest } from "../utils/highlights";

interface ModelComparisonTableProps {
  models: ModelSummary[];
}

function BestBadge({ show }: { show: boolean }) {
  if (!show) {
    return null;
  }
  return <span className="badge-best">Best</span>;
}

export function ModelComparisonTable({ models }: ModelComparisonTableProps) {
  return (
    <div className="panel">
      <h3>Model comparison</h3>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Quality</th>
              <th scope="col">Recall</th>
              <th scope="col">False positives</th>
              <th scope="col">Avg latency</th>
              <th scope="col">Total cost</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.id}>
                <th scope="row">{model.displayName}</th>
                <td className={isBest(models, model.id, "qualityPercent") ? "cell-best" : undefined}>
                  {formatPercent(model.qualityPercent)}
                  <BestBadge show={isBest(models, model.id, "qualityPercent")} />
                </td>
                <td className={isBest(models, model.id, "recallPercent") ? "cell-best" : undefined}>
                  {formatPercent(model.recallPercent)}
                  <BestBadge show={isBest(models, model.id, "recallPercent")} />
                </td>
                <td
                  className={
                    isBest(models, model.id, "totalFalsePositives") ? "cell-best" : undefined
                  }
                >
                  {model.totalFalsePositives}
                  <BestBadge show={isBest(models, model.id, "totalFalsePositives")} />
                </td>
                <td
                  className={isBest(models, model.id, "avgLatencySec") ? "cell-best" : undefined}
                >
                  {formatSeconds(model.avgLatencySec)}
                  <BestBadge show={isBest(models, model.id, "avgLatencySec")} />
                </td>
                <td
                  className={isBest(models, model.id, "totalCostUsd") ? "cell-best" : undefined}
                >
                  {formatUsd(model.totalCostUsd)}
                  <BestBadge show={isBest(models, model.id, "totalCostUsd")} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
