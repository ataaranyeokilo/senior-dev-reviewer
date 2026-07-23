from __future__ import annotations

import csv
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

import yaml

from evals.runner.paths import RESULTS_DIR, SCORING_DIR
from evals.runner.persist import list_raw_results, load_ledger, load_result
from evals.runner.schemas import ManualScore, ScoresFile


@dataclass
class ModelAggregate:
    model: str
    call_count: int
    schema_valid_rate: float
    avg_latency_ms: float | None
    avg_cost_usd: float
    total_cost_usd: float
    avg_precision: float | None
    avg_recall: float | None
    avg_overall_quality: float | None
    total_false_positives: int | None


def load_scores(path: Path | None = None) -> ScoresFile:
    scores_path = path or (SCORING_DIR / "scores.yaml")
    if not scores_path.exists():
        return ScoresFile(scores=[])
    with scores_path.open(encoding="utf-8") as handle:
        data = yaml.safe_load(handle) or {}
    return ScoresFile.model_validate(data)


def _score_key(score: ManualScore) -> tuple[str, str, int]:
    return score.model, score.case_id, score.run


def aggregate_run(run_id: str, scores_path: Path | None = None) -> list[ModelAggregate]:
    results = [load_result(path) for path in list_raw_results(run_id)]
    scores_file = load_scores(scores_path)
    scores_by_ref: dict[str, ManualScore] = {s.result_ref: s for s in scores_file.scores}
    scores_by_key = {_score_key(s): s for s in scores_file.scores}

    by_model: dict[str, list] = defaultdict(list)
    for record in results:
        if record.dry_run:
            continue
        by_model[record.model].append(record)

    aggregates: list[ModelAggregate] = []
    for model, records in sorted(by_model.items()):
        valid = sum(1 for r in records if r.schema_valid)
        latencies = [r.latency_ms for r in records if r.latency_ms is not None]
        costs = [r.estimated_cost_usd for r in records]

        matched_scores: list[ManualScore] = []
        for record in records:
            ref = f"{record.model}__{record.case_id}__run{record.run:02d}"
            score = scores_by_ref.get(ref)
            if score is None:
                score = scores_by_key.get((record.model, record.case_id, record.run))
            if score is not None:
                matched_scores.append(score)

        def avg(field: str) -> float | None:
            values = [getattr(s, field) for s in matched_scores if getattr(s, field) is not None]
            if not values:
                return None
            return sum(values) / len(values)

        fp_total = None
        if matched_scores:
            fp_values = [s.false_positives for s in matched_scores if s.false_positives is not None]
            fp_total = sum(fp_values) if fp_values else None

        aggregates.append(
            ModelAggregate(
                model=model,
                call_count=len(records),
                schema_valid_rate=(valid / len(records)) if records else 0.0,
                avg_latency_ms=(sum(latencies) / len(latencies)) if latencies else None,
                avg_cost_usd=(sum(costs) / len(costs)) if costs else 0.0,
                total_cost_usd=sum(costs),
                avg_precision=avg("precision"),
                avg_recall=avg("recall"),
                avg_overall_quality=avg("overall_quality"),
                total_false_positives=fp_total,
            )
        )
    return aggregates


def write_comparison_outputs(run_id: str, scores_path: Path | None = None) -> tuple[Path, Path]:
    aggregates = aggregate_run(run_id, scores_path)
    ledger = load_ledger(run_id)
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    csv_path = RESULTS_DIR / f"comparison_{run_id}.csv"
    md_path = RESULTS_DIR / f"comparison_{run_id}.md"

    fieldnames = [
        "model",
        "call_count",
        "schema_valid_rate",
        "avg_latency_ms",
        "avg_cost_usd",
        "total_cost_usd",
        "avg_precision",
        "avg_recall",
        "total_false_positives",
        "avg_overall_quality",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for row in aggregates:
            writer.writerow(
                {
                    "model": row.model,
                    "call_count": row.call_count,
                    "schema_valid_rate": f"{row.schema_valid_rate:.4f}",
                    "avg_latency_ms": "" if row.avg_latency_ms is None else f"{row.avg_latency_ms:.1f}",
                    "avg_cost_usd": f"{row.avg_cost_usd:.6f}",
                    "total_cost_usd": f"{row.total_cost_usd:.6f}",
                    "avg_precision": "" if row.avg_precision is None else f"{row.avg_precision:.4f}",
                    "avg_recall": "" if row.avg_recall is None else f"{row.avg_recall:.4f}",
                    "total_false_positives": ""
                    if row.total_false_positives is None
                    else row.total_false_positives,
                    "avg_overall_quality": ""
                    if row.avg_overall_quality is None
                    else f"{row.avg_overall_quality:.2f}",
                }
            )

    lines = [
        f"# Model comparison — run `{run_id}`",
        "",
        f"- Total spent (USD): {ledger.spent_usd:.4f}",
        f"- Calls completed: {ledger.calls_completed} / {ledger.calls_planned or 'unknown'}",
        f"- Stopped reason: {ledger.stopped_reason or 'n/a'}",
        "",
        "| Model | Calls | Schema valid % | Avg latency (ms) | Avg cost USD | Total cost USD | Avg precision | Avg recall | FP total | Avg quality |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for row in aggregates:
        lines.append(
            f"| {row.model} | {row.call_count} | {row.schema_valid_rate * 100:.1f} | "
            f"{'' if row.avg_latency_ms is None else f'{row.avg_latency_ms:.0f}'} | "
            f"{row.avg_cost_usd:.4f} | {row.total_cost_usd:.4f} | "
            f"{'' if row.avg_precision is None else f'{row.avg_precision:.3f}'} | "
            f"{'' if row.avg_recall is None else f'{row.avg_recall:.3f}'} | "
            f"{'' if row.total_false_positives is None else row.total_false_positives} | "
            f"{'' if row.avg_overall_quality is None else f'{row.avg_overall_quality:.2f}'} |"
        )
    md_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return csv_path, md_path
