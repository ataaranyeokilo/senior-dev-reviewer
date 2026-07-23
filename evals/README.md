# Model evaluation

Repeatable benchmark comparing OpenAI models on the same Git diffs, prompts, schema, and generation settings as production (see `backend/app/review/openai_service.py`). Production code is not modified; call parameters are duplicated in `evals/config/generation.yaml` and checked by `evals/tests/test_parity.py`.

## Setup

Use the backend virtualenv and install dependencies:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

From the **repository root**, set `PYTHONPATH` so both `evals` and `app` import:

```bash
export PYTHONPATH=backend:.
export OPENAI_API_KEY=...   # live runs only
```

## Commands

Dry-run (no API calls — projects cost for 5 models × 10 cases × 1 run):

```bash
python -m evals.runner dry-run --run-id my-run
```

Live run (budget cap in `evals/config/budget.yaml`, default $5):

```bash
python -m evals.runner run --run-id my-run
```

Resume: re-run the same `--run-id`; completed cells in `evals/runs/<id>/raw/` are skipped.

Single cell:

```bash
python -m evals.runner run --run-id my-run --only gpt-4o-mini,case-002-zero-div,1 --force
```

Aggregate metrics (after optional manual scoring):

```bash
python -m evals.runner aggregate --run-id my-run
```

Outputs: `evals/results/comparison_<run-id>.csv` and `.md`.

## Manual scoring

1. Read `evals/scoring/RUBRIC.md`.
2. Copy `evals/scoring/scores.template.yaml` to `evals/scoring/scores.yaml`.
3. Add one score entry per result (`result_ref` like `gpt-4o-mini__case-002-zero-div__run01`).
4. Run `aggregate`.

## Tests

```bash
cd evals
pytest
cd ../backend
pytest
```

Eval tests do not call the network.

## What to commit

| Commit | Do not commit |
| --- | --- |
| `evals/cases/`, `evals/config/`, `evals/runner/`, `evals/tests/` | `evals/runs/**` (raw API JSON) |
| `evals/scoring/RUBRIC.md`, `scores.template.yaml` | `evals/scoring/scores.yaml` (optional local) |
| `evals/scoring/scores.modern-baseline-001.yaml` (committed export for run `modern-baseline-001`) | `evals/scoring/scores.yaml` (optional local working copy) |
| `evals/results/comparison_*.{csv,md}` after a reviewed run | API keys, `.env` |

Update model pricing in `evals/config/models.yaml` before live runs.
