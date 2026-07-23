import type { CaseDefinition, CaseModelResult, ModelSummary } from "../data/types";
import { CaseCard } from "./CaseCard";

interface CaseResultsSectionProps {
  cases: CaseDefinition[];
  caseResults: Record<string, CaseModelResult[]>;
  models: ModelSummary[];
}

export function CaseResultsSection({
  cases,
  caseResults,
  models,
}: CaseResultsSectionProps) {
  const modelsById = Object.fromEntries(models.map((m) => [m.id, m]));

  return (
    <section id="cases" aria-labelledby="cases-title">
      <h2 id="cases-title">Case-by-case results</h2>
      <p className="lead">
        Each row is a controlled Git diff with planted issues (or a clean control).
        Outcomes come from manual scoring against gold labels—no live model output
        is loaded in this dashboard.
      </p>
      {cases.map((caseDef) => (
        <CaseCard
          key={caseDef.id}
          caseDef={caseDef}
          results={caseResults[caseDef.id] ?? []}
          modelsById={modelsById}
        />
      ))}
    </section>
  );
}
