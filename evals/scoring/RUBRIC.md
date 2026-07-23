# Manual scoring rubric

Score each model output against the gold labels in `evals/cases/*/case.yaml`.
Copy `scores.template.yaml` to `scores.yaml` and fill one entry per result cell.

## Automatic fields (from raw JSON)

Do not edit in scores.yaml: tokens, latency, schema validity — those come from the run artifacts under `evals/runs/` (gitignored).

## Manual fields

| Field | Guidance |
| --- | --- |
| `expected_issues_found` | Count gold issues you judge the model clearly identified (paraphrases OK). |
| `incorrect_or_unsupported` | Findings not supported by the diff text. |
| `false_positives` | Subset of incorrect findings (unsupported claims). |
| `precision` | `TP / (TP + FP)` where TP = matched gold issues. |
| `recall` | `TP / N_expected`. |
| `severity_accuracy` | For each matched gold issue: 1.0 exact severity, 0.5 off by one level, 0.0 wrong. Average across matched issues. |
| `explanation_quality` | 1–5: grounded in the diff, not generic. |
| `actionability` | 1–5: specific fix the author could apply. |
| `overall_quality` | 1–5: holistic usefulness as PR feedback. |

## Clean control case (`accept_empty: true`)

When `N_expected = 0`:

- TP = 0
- FP = any incorrect or unsupported finding
- Recall = 1 if FP = 0 else 0
- Precision = 1 if the model reports no issues (or only valid nits you accept as empty) else 0

Document edge calls in `scorer_notes`.

## Workflow

1. Complete a live run: `PYTHONPATH=backend:. python -m evals.runner run --run-id <id>`
2. Open raw JSON under `evals/runs/<id>/raw/`
3. Fill `evals/scoring/scores.yaml`
4. Aggregate: `PYTHONPATH=backend:. python -m evals.runner aggregate --run-id <id>`
