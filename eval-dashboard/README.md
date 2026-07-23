# Model evaluation dashboard

Read-only report for the completed **`modern-baseline-001`** benchmark. This app is independent of the Review Pilot Next.js frontend and FastAPI backend.

## Run locally

```bash
cd eval-dashboard
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Data snapshot

Displayed metrics come from a committed TypeScript snapshot:

- [`src/data/evaluationResults.ts`](src/data/evaluationResults.ts)

Regenerate after updating eval artifacts:

```bash
# From eval-dashboard/
npm run build-data
npm run verify-data
```

Sources:

- [`evals/results/comparison_modern-baseline-001.csv`](../evals/results/comparison_modern-baseline-001.csv)
- [`evals/scoring/scores.modern-baseline-001.yaml`](../evals/scoring/scores.modern-baseline-001.yaml)
- Case metadata in [`evals/cases/`](../evals/cases/)

The dashboard does **not** load raw API responses, prompts, or secrets at runtime.

## Verification checklist

- [ ] `npm run verify-data` passes
- [ ] `npm run build` succeeds without environment variables
- [ ] Recruiter fold shows selected model, stats, table, and both charts
- [ ] All 10 cases list expected issues and per-model outcomes
- [ ] Main product frontend has no routes or links to this app

## Scope

Fixed experiment report only—no authentication, live APIs, editing, or production monitoring.
