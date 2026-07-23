import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const EVALS = path.join(REPO_ROOT, "evals");

const RUN_ID = "modern-baseline-001";
const SELECTED = "gpt-5.3-codex";

const DISPLAY_NAMES = {
  "gpt-5.3-codex": "GPT-5.3 Codex",
  "gpt-5.6-sol": "GPT-5.6 Sol",
  "gpt-5.6-terra": "GPT-5.6 Terra",
  "gpt-5.6-luna": "GPT-5.6 Luna",
  "gpt-5.4-mini": "GPT-5.4 Mini",
};

const MODEL_ORDER = Object.keys(DISPLAY_NAMES);

function readCsv(filePath) {
  const text = fs.readFileSync(filePath, "utf8").trim();
  const [headerLine, ...lines] = text.split("\n");
  const headers = headerLine.split(",").map((h) => h.trim());
  return lines.map((line) => {
    const values = line.split(",").map((v) => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""]));
  });
}

function loadCases() {
  const manifest = yaml.parse(
    fs.readFileSync(path.join(EVALS, "cases/manifest.yaml"), "utf8"),
  );
  return manifest.cases.map(({ id }) => {
    const raw = yaml.parse(
      fs.readFileSync(path.join(EVALS, "cases", id, "case.yaml"), "utf8"),
    );
    return {
      id: raw.id,
      title: raw.title,
      reviewType: raw.review_type,
      tags: raw.tags ?? [],
      acceptEmpty: raw.accept_empty ?? false,
      expectedCount: (raw.expected_issues ?? []).length,
      expectedIssues: (raw.expected_issues ?? []).map((issue) => ({
        id: issue.id,
        titleHint: issue.title_hint,
        severity: issue.severity,
        category: issue.category,
        notes: issue.notes ?? "",
      })),
    };
  });
}

function outcome(found, expected, acceptEmpty, fp) {
  if (acceptEmpty) {
    return fp === 0 ? "clean" : "missed";
  }
  if (expected === 0) {
    return fp === 0 ? "clean" : "missed";
  }
  if (found >= expected) {
    return "found";
  }
  if (found > 0) {
    return "partial";
  }
  return "missed";
}

function loadScores() {
  const scoresPath = path.join(EVALS, "scoring/scores.modern-baseline-001.yaml");
  const doc = yaml.parse(fs.readFileSync(scoresPath, "utf8"));
  return doc.scores ?? [];
}

function loadSettings() {
  const generation = yaml.parse(
    fs.readFileSync(path.join(EVALS, "config/generation.yaml"), "utf8"),
  );
  const models = yaml.parse(
    fs.readFileSync(path.join(EVALS, "config/models.yaml"), "utf8"),
  );
  return {
    apiMethod: generation.api_method,
    timeoutSeconds: generation.timeout_seconds,
    reasoningEffort: generation.reasoning?.effort ?? "medium",
    modelIds: models.models.map((m) => m.id),
  };
}

function buildReport() {
  const csvPath = path.join(EVALS, "results", `comparison_${RUN_ID}.csv`);
  const rows = readCsv(csvPath);
  const cases = loadCases();
  const scores = loadScores();
  const settings = loadSettings();

  const models = MODEL_ORDER.map((id) => {
    const row = rows.find((r) => r.model === id);
    if (!row) {
      throw new Error(`Missing CSV row for model ${id}`);
    }
    const avgQuality = parseFloat(row.avg_overall_quality);
    const avgRecall = parseFloat(row.avg_recall);
    return {
      id,
      displayName: DISPLAY_NAMES[id],
      callCount: parseInt(row.call_count, 10),
      schemaValidRate: parseFloat(row.schema_valid_rate),
      avgLatencySec: Math.round((parseFloat(row.avg_latency_ms) / 1000) * 10) / 10,
      avgCostUsd: parseFloat(row.avg_cost_usd),
      totalCostUsd: parseFloat(row.total_cost_usd),
      qualityPercent: Math.round((avgQuality / 5) * 100),
      recallPercent: Math.round(avgRecall * 100),
      totalFalsePositives: parseInt(row.total_false_positives, 10),
      avgOverallQualityRaw: avgQuality,
      avgRecallRaw: avgRecall,
    };
  });

  const casesById = Object.fromEntries(cases.map((c) => [c.id, c]));
  const caseResults = {};
  for (const caseDef of cases) {
    caseResults[caseDef.id] = MODEL_ORDER.map((modelId) => {
      const score = scores.find(
        (s) => s.model === modelId && s.case_id === caseDef.id,
      );
      if (!score) {
        throw new Error(`Missing score for ${modelId} ${caseDef.id}`);
      }
      const found = score.expected_issues_found ?? 0;
      const fp = score.false_positives ?? 0;
      return {
        modelId,
        foundCount: found,
        expectedCount: caseDef.expectedCount,
        falsePositives: fp,
        outcome: outcome(
          found,
          caseDef.expectedCount,
          caseDef.acceptEmpty,
          fp,
        ),
        overallQuality: score.overall_quality ?? 0,
      };
    });
  }

  const totalCost = models.reduce((sum, m) => sum + m.totalCostUsd, 0);

  const meta = {
    runId: RUN_ID,
    selectedModelId: SELECTED,
    modelCount: models.length,
    caseCount: cases.length,
    reviewCount: models.reduce((s, m) => s + m.callCount, 0),
    schemaValidPercent: 100,
    totalCostUsd: Math.round(totalCost * 10000) / 10000,
    reasoningEffort: settings.reasoningEffort,
    sourceCommitNote: "Generated from committed evals/results and evals/scoring/scores.modern-baseline-001.yaml",
    selectionSummary:
      "GPT-5.3 Codex delivered the highest average review quality and perfect recall on this fixed 10-case benchmark, with one false positive on a maintainability case. It was selected for production OpenAI mode despite higher cost than smaller models.",
    tradeoffsSummary:
      "GPT-5.6 Terra was fastest and GPT-5.6 Luna was cheapest with zero false positives, but both missed more planted issues. GPT-5.6 Sol was strong but did not outperform Codex on recall or quality.",
  };

  return {
    meta,
    models,
    cases,
    caseResults,
    settings: {
      apiMethod: settings.apiMethod,
      timeoutSeconds: settings.timeoutSeconds,
      modelIds: settings.modelIds,
    },
    sourcePaths: [
      "evals/results/comparison_modern-baseline-001.csv",
      "evals/results/comparison_modern-baseline-001.md",
      "evals/scoring/scores.modern-baseline-001.yaml",
      "evals/scoring/RUBRIC.md",
      "evals/cases/",
      "evals/config/generation.yaml",
      "evals/config/models.yaml",
    ],
  };
}

function emitTs(report) {
  const outPath = path.join(REPO_ROOT, "eval-dashboard/src/data/evaluationResults.ts");
  const body = JSON.stringify(report, null, 2)
    .replace(/"([^"]+)":/g, "$1:")
    .replace(/"/g, '"');
  const content = `import type { EvaluationReport } from "./types";

/** Frozen snapshot — regenerate with \`npm run build-data\` from repo root eval-dashboard. */
export const evaluationReport: EvaluationReport = ${JSON.stringify(report, null, 2)} as const;
`;
  fs.writeFileSync(outPath, content, "utf8");
  console.log(`Wrote ${outPath}`);
}

emitTs(buildReport());
