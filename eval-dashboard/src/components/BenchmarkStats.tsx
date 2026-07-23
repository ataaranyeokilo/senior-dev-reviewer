import type { BenchmarkMeta } from "../data/types";
import { formatUsd } from "../utils/format";

interface BenchmarkStatsProps {
  meta: BenchmarkMeta;
}

export function BenchmarkStats({ meta }: BenchmarkStatsProps) {
  const items = [
    { label: "Models compared", value: String(meta.modelCount) },
    { label: "Controlled diffs", value: String(meta.caseCount) },
    { label: "Reviews run", value: String(meta.reviewCount) },
    {
      label: "Schema-valid responses",
      value: `${meta.schemaValidPercent}%`,
    },
    { label: "Total benchmark cost", value: formatUsd(meta.totalCostUsd) },
    {
      label: "Reasoning effort",
      value: meta.reasoningEffort.replace(/^./, (c) => c.toUpperCase()),
    },
  ];

  return (
    <div className="stat-grid" aria-label="Benchmark size and settings">
      {items.map((item) => (
        <div className="stat-chip" key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
