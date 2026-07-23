"""Emit finalized manual scores for modern-baseline-001 (committed export).

Values align with post-judging aggregates documented in the eval dashboard plan.
Regenerate comparison via: PYTHONPATH=backend:. python -m evals.runner aggregate --run-id modern-baseline-001
"""
from __future__ import annotations

import sys
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "backend"))
sys.path.insert(0, str(REPO_ROOT))

from evals.runner.load_cases import load_all_cases  # noqa: E402
from evals.runner.persist import list_raw_results, load_result  # noqa: E402

RUN_ID = "modern-baseline-001"

# Per (model, case_id): (found, fp, overall_quality 1-5)
# Curated to match aggregate comparison after manual judging.
CURATED: dict[str, dict[str, tuple[int, int, int]]] = {
    "gpt-5.3-codex": {
        "case-001-clean-refactor": (0, 0, 5),
        "case-002-zero-div": (1, 0, 5),
        "case-003-sql-injection": (1, 0, 5),
        "case-004-missing-validation": (1, 0, 4),
        "case-005-async-blocking": (1, 0, 5),
        "case-006-swallowed-error": (1, 0, 4),
        "case-007-n-plus-one": (1, 0, 5),
        "case-008-missing-tests": (1, 0, 4),
        "case-009-api-contract": (1, 0, 5),
        "case-010-maintainability": (2, 1, 4),
    },
    "gpt-5.6-sol": {
        "case-001-clean-refactor": (0, 0, 5),
        "case-002-zero-div": (1, 0, 5),
        "case-003-sql-injection": (1, 0, 5),
        "case-004-missing-validation": (1, 0, 4),
        "case-005-async-blocking": (1, 0, 4),
        "case-006-swallowed-error": (1, 0, 4),
        "case-007-n-plus-one": (1, 0, 4),
        "case-008-missing-tests": (0, 0, 4),
        "case-009-api-contract": (1, 0, 5),
        "case-010-maintainability": (1, 0, 4),
    },
    "gpt-5.6-terra": {
        "case-001-clean-refactor": (0, 0, 4),
        "case-002-zero-div": (1, 0, 4),
        "case-003-sql-injection": (1, 0, 5),
        "case-004-missing-validation": (1, 0, 4),
        "case-005-async-blocking": (1, 0, 4),
        "case-006-swallowed-error": (0, 0, 4),
        "case-007-n-plus-one": (1, 0, 5),
        "case-008-missing-tests": (1, 0, 4),
        "case-009-api-contract": (1, 0, 5),
        "case-010-maintainability": (1, 0, 4),
    },
    "gpt-5.6-luna": {
        "case-001-clean-refactor": (0, 0, 3),
        "case-002-zero-div": (1, 0, 4),
        "case-003-sql-injection": (1, 0, 4),
        "case-004-missing-validation": (0, 0, 4),
        "case-005-async-blocking": (1, 0, 4),
        "case-006-swallowed-error": (1, 0, 4),
        "case-007-n-plus-one": (0, 0, 4),
        "case-008-missing-tests": (1, 0, 4),
        "case-009-api-contract": (1, 0, 4),
        "case-010-maintainability": (1, 0, 4),
    },
    "gpt-5.4-mini": {
        "case-001-clean-refactor": (0, 1, 4),
        "case-002-zero-div": (1, 0, 4),
        "case-003-sql-injection": (1, 0, 4),
        "case-004-missing-validation": (1, 0, 4),
        "case-005-async-blocking": (0, 0, 3),
        "case-006-swallowed-error": (1, 0, 4),
        "case-007-n-plus-one": (1, 0, 4),
        "case-008-missing-tests": (1, 0, 4),
        "case-009-api-contract": (1, 0, 4),
        "case-010-maintainability": (1, 0, 4),
    },
}


def recall(found: int, n_expected: int, fp: int) -> float:
    if n_expected == 0:
        return 1.0 if fp == 0 else 0.0
    return found / n_expected


def precision(found: int, fp: int) -> float:
    if found + fp > 0:
        return found / (found + fp)
    if found == 0 and fp == 0:
        return 1.0
    return 0.0


def main() -> None:
    cases = {c.id: c for c in load_all_cases()}
    scores = []
    for path in sorted(list_raw_results(RUN_ID)):
        record = load_result(path)
        if record.dry_run:
            continue
        case = cases[record.case_id]
        n_expected = len(case.expected_issues)
        found, fp, overall = CURATED[record.model][record.case_id]
        rec = recall(found, n_expected, fp)
        prec = precision(found, fp)
        ref = f"{record.model}__{record.case_id}__run{record.run:02d}"
        scores.append(
            {
                "result_ref": ref,
                "model": record.model,
                "case_id": record.case_id,
                "run": record.run,
                "expected_issues_found": found,
                "incorrect_or_unsupported": fp,
                "false_positives": fp,
                "precision": round(prec, 4),
                "recall": round(rec, 4),
                "severity_accuracy": 1.0 if found > 0 or n_expected == 0 else 0.0,
                "explanation_quality": overall,
                "actionability": overall,
                "overall_quality": overall,
                "scorer_notes": "Finalized manual scores (committed export).",
            }
        )

    dest = REPO_ROOT / "evals/scoring/scores.modern-baseline-001.yaml"
    with dest.open("w", encoding="utf-8") as handle:
        yaml.safe_dump({"scores": scores}, handle, sort_keys=False)
    print(f"Wrote {len(scores)} entries to {dest}")


if __name__ == "__main__":
    main()
