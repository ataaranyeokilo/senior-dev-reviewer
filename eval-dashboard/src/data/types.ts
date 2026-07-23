export type ModelId =
  | "gpt-5.3-codex"
  | "gpt-5.6-sol"
  | "gpt-5.6-terra"
  | "gpt-5.6-luna"
  | "gpt-5.4-mini";

export interface ExpectedIssue {
  id: string;
  titleHint: string;
  severity: string;
  category: string;
  notes: string;
}

export interface CaseDefinition {
  id: string;
  title: string;
  reviewType: string;
  tags: string[];
  acceptEmpty: boolean;
  expectedCount: number;
  expectedIssues: ExpectedIssue[];
}

export type CaseOutcome = "found" | "partial" | "missed" | "clean";

export interface CaseModelResult {
  modelId: ModelId;
  foundCount: number;
  expectedCount: number;
  falsePositives: number;
  outcome: CaseOutcome;
  overallQuality: number;
}

export interface ModelSummary {
  id: ModelId;
  displayName: string;
  callCount: number;
  schemaValidRate: number;
  avgLatencySec: number;
  avgCostUsd: number;
  totalCostUsd: number;
  qualityPercent: number;
  recallPercent: number;
  totalFalsePositives: number;
  avgOverallQualityRaw: number;
  avgRecallRaw: number;
}

export interface BenchmarkMeta {
  runId: string;
  selectedModelId: ModelId;
  modelCount: number;
  caseCount: number;
  reviewCount: number;
  schemaValidPercent: number;
  totalCostUsd: number;
  reasoningEffort: string;
  sourceCommitNote: string;
  selectionSummary: string;
  tradeoffsSummary: string;
}

export interface ExperimentSettings {
  apiMethod: string;
  timeoutSeconds: number;
  modelIds: ModelId[];
}

export interface EvaluationReport {
  meta: BenchmarkMeta;
  models: ModelSummary[];
  cases: CaseDefinition[];
  caseResults: Record<string, CaseModelResult[]>;
  settings: ExperimentSettings;
  sourcePaths: string[];
}
