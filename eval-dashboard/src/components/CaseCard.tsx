import type { CaseDefinition, CaseModelResult, ModelSummary } from "../data/types";

const OUTCOME_LABEL: Record<CaseModelResult["outcome"], string> = {
  found: "Found",
  partial: "Partial",
  missed: "Missed",
  clean: "Clean",
};

interface CaseCardProps {
  caseDef: CaseDefinition;
  results: CaseModelResult[];
  modelsById: Record<string, ModelSummary>;
}

export function CaseCard({ caseDef, results, modelsById }: CaseCardProps) {
  return (
    <article className="case-card">
      <h3>{caseDef.title}</h3>
      <p className="case-meta">
        {caseDef.id} · {caseDef.reviewType.replace("_", " ")} ·{" "}
        {caseDef.tags.join(", ")}
      </p>
      {caseDef.expectedIssues.length === 0 ? (
        <p className="case-meta">Expected: no issues (control case).</p>
      ) : (
        <ul className="expected-list">
          {caseDef.expectedIssues.map((issue) => (
            <li key={issue.id}>
              <strong>{issue.titleHint}</strong> ({issue.severity} ·{" "}
              {issue.category}) — {issue.notes}
            </li>
          ))}
        </ul>
      )}
      <div className="outcome-grid" role="list" aria-label="Per-model outcomes">
        {results.map((result) => {
          const model = modelsById[result.modelId];
          return (
            <div
              key={result.modelId}
              className={`outcome-cell outcome-${result.outcome}`}
              role="listitem"
            >
              <strong>{model?.displayName.replace("GPT-", "") ?? result.modelId}</strong>
              {OUTCOME_LABEL[result.outcome]}
              {result.falsePositives > 0 ? ` · ${result.falsePositives} FP` : ""}
            </div>
          );
        })}
      </div>
    </article>
  );
}
