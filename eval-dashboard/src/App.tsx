import { BenchmarkStats } from "./components/BenchmarkStats";
import { CaseResultsSection } from "./components/CaseResultsSection";
import { ExperimentSettingsSection } from "./components/ExperimentSettings";
import { LimitationsSection } from "./components/LimitationsSection";
import { MethodologySection } from "./components/MethodologySection";
import { ModelComparisonTable } from "./components/ModelComparisonTable";
import { NextStepsSection } from "./components/NextStepsSection";
import { PageShell } from "./components/PageShell";
import { QualityBarChart } from "./components/QualityBarChart";
import { QualityCostChart } from "./components/QualityCostChart";
import { RecruiterHero } from "./components/RecruiterHero";
import { ScoringSection } from "./components/ScoringSection";
import { SourceReferences } from "./components/SourceReferences";
import { evaluationReport } from "./data/evaluationResults";

function App() {
  const { meta, models, cases, caseResults, settings, sourcePaths } =
    evaluationReport;
  const selected = models.find((m) => m.id === meta.selectedModelId);

  return (
    <PageShell>
      <RecruiterHero
        meta={meta}
        selectedDisplayName={selected?.displayName ?? meta.selectedModelId}
      />
      <BenchmarkStats meta={meta} />
      <div className="fold-grid">
        <ModelComparisonTable models={models} />
        <QualityBarChart models={models} />
      </div>
      <QualityCostChart models={models} />
      <CaseResultsSection cases={cases} caseResults={caseResults} models={models} />
      <MethodologySection />
      <ScoringSection />
      <ExperimentSettingsSection
        settings={settings}
        reasoningEffort={meta.reasoningEffort}
      />
      <LimitationsSection />
      <NextStepsSection />
      <SourceReferences paths={sourcePaths} note={meta.sourceCommitNote} />
    </PageShell>
  );
}

export default App;
