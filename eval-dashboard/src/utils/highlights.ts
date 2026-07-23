import type { ModelSummary } from "../data/types";

export type MetricKey =
  | "qualityPercent"
  | "recallPercent"
  | "avgLatencySec"
  | "totalCostUsd"
  | "totalFalsePositives";

type Direction = "high" | "low";

const METRIC_CONFIG: Record<
  MetricKey,
  { direction: Direction; label: string }
> = {
  qualityPercent: { direction: "high", label: "Quality" },
  recallPercent: { direction: "high", label: "Recall" },
  avgLatencySec: { direction: "low", label: "Latency" },
  totalCostUsd: { direction: "low", label: "Total cost" },
  totalFalsePositives: { direction: "low", label: "False positives" },
};

export function bestModelIds(
  models: ModelSummary[],
  metric: MetricKey,
): Set<string> {
  const { direction } = METRIC_CONFIG[metric];
  const values = models.map((m) => m[metric] as number);
  const best =
    direction === "high" ? Math.max(...values) : Math.min(...values);
  return new Set(
    models.filter((m) => (m[metric] as number) === best).map((m) => m.id),
  );
}

export function isBest(
  models: ModelSummary[],
  modelId: string,
  metric: MetricKey,
): boolean {
  return bestModelIds(models, metric).has(modelId);
}

export { METRIC_CONFIG };
