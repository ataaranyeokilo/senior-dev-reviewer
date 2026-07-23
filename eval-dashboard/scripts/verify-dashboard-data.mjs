import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

function readCsv(filePath) {
  const text = fs.readFileSync(filePath, "utf8").trim();
  const [headerLine, ...lines] = text.split("\n");
  const headers = headerLine.split(",").map((h) => h.trim());
  return lines.map((line) => {
    const values = line.split(",").map((v) => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""]));
  });
}

function loadReport() {
  const file = path.join(REPO_ROOT, "eval-dashboard/src/data/evaluationResults.ts");
  const text = fs.readFileSync(file, "utf8");
  const marker = "export const evaluationReport: EvaluationReport = ";
  const start = text.indexOf(marker);
  if (start === -1) {
    throw new Error("Could not find evaluationReport export");
  }
  const jsonStart = start + marker.length;
  const jsonEnd = text.indexOf(" as const;", jsonStart);
  return JSON.parse(text.slice(jsonStart, jsonEnd));
}

function approx(a, b, tol = 0.0005) {
  return Math.abs(a - b) <= tol;
}

function main() {
  const report = loadReport();
  const csvPath = path.join(
    REPO_ROOT,
    "evals/results/comparison_modern-baseline-001.csv",
  );
  const rows = readCsv(csvPath);

  if (report.models.length !== 5) {
    throw new Error(`Expected 5 models, got ${report.models.length}`);
  }
  if (report.cases.length !== 10) {
    throw new Error(`Expected 10 cases, got ${report.cases.length}`);
  }
  if (report.meta.reviewCount !== 50) {
    throw new Error(`Expected 50 reviews, got ${report.meta.reviewCount}`);
  }

  for (const model of report.models) {
    const row = rows.find((r) => r.model === model.id);
    if (!row) {
      throw new Error(`CSV missing model ${model.id}`);
    }
    const csvCost = parseFloat(row.total_cost_usd);
    const csvLatency = parseFloat(row.avg_latency_ms) / 1000;
    const csvQuality = parseFloat(row.avg_overall_quality);
    const csvRecall = parseFloat(row.avg_recall);
    const csvFp = parseInt(row.total_false_positives, 10);

    if (!approx(model.totalCostUsd, csvCost, 0.001)) {
      throw new Error(`${model.id} cost mismatch TS ${model.totalCostUsd} vs CSV ${csvCost}`);
    }
    if (Math.round(model.avgLatencySec * 10) !== Math.round(csvLatency * 10)) {
      throw new Error(`${model.id} latency mismatch`);
    }
    if (model.qualityPercent !== Math.round((csvQuality / 5) * 100)) {
      throw new Error(`${model.id} quality % mismatch`);
    }
    if (model.recallPercent !== Math.round(csvRecall * 100)) {
      throw new Error(`${model.id} recall % mismatch`);
    }
    if (model.totalFalsePositives !== csvFp) {
      throw new Error(`${model.id} FP mismatch`);
    }
  }

  console.log("verify-dashboard-data: OK");
}

main();
