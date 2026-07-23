# Review Pilot

Review Pilot is an MVP web app that reviews pasted Git diffs and returns
structured pull request feedback. It is built to demonstrate a real
frontend-to-backend review flow with mock mode for local demos and optional
OpenAI mode for AI-generated feedback.

## MVP Features

- Paste a Git diff into a review form.
- Choose a review type: general, bug risk, security, readability, or test coverage.
- Submit the diff to a FastAPI backend through `POST /reviews`.
- Use deterministic mock reviews by default for free local demos.
- Optionally use OpenAI when `OPENAI_API_KEY` is configured.
- Display structured feedback with summary, severity, category, area,
  explanation, and suggested fix.
- Enforce input limits and show safe user-facing error messages.

## Tech Stack

- Frontend: Next.js, React, TypeScript
- Backend: FastAPI, Python, Pydantic
- AI provider: OpenAI API, optional
- Local orchestration: Docker Compose, optional

## Architecture

```text
frontend/ReviewForm
  -> frontend/lib/api.ts
  -> backend POST /reviews
  -> review service selector
  -> MockReviewService or OpenAIReviewService
  -> ReviewResponse
  -> frontend/ReviewResults
```

The frontend owns input, loading/error states, and rendering results. The backend
owns validation, service selection, prompt building, OpenAI calls, response
parsing, and API key access. API keys are never used in frontend code.

## Local Setup

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` with both services running. The page shows the
review form and structured review results after submission.

## Review Modes

Mock mode is the default and does not require an API key:

```bash
USE_MOCK_REVIEW_SERVICE=true
```

OpenAI mode requires backend environment variables:

```bash
USE_MOCK_REVIEW_SERVICE=false
OPENAI_API_KEY=your-api-key
OPENAI_MODEL=gpt-4o-mini
MAX_DIFF_CHARS=20000
OPENAI_TIMEOUT_SECONDS=30
```

Use `backend/.env.example` as the template for local configuration. Do not
commit real `.env` files or API keys.

## Test And Build Commands

Backend:

```bash
cd backend
pytest
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run lint
npm run build
npm run dev
```

Optional Docker Compose validation, if Docker is installed:

```bash
docker compose config
```

## Verification Status

Latest local verification:

- Backend tests: `21 passed`
- Frontend lint: passed
- Frontend production build: passed
- Docker Compose config: passed
- Docker no-cache image build: passed
- Frontend Docker build context: approximately `871 B`, reduced from about
  `339 MB`
- Backend Docker build context: approximately `48.69 kB`
- Container startup: backend and frontend started successfully through Docker
  Compose
- Health endpoint: `GET /health` returned HTTP `200` with `{"status":"ok"}`
- Frontend availability: `http://localhost:3000` returned HTTP `200`
- Mock review flow: `POST /reviews` returned structured mock feedback with
  summary and issue details
- Validation errors: empty, whitespace-only, and oversized diffs returned safe
  `422` responses without stack traces

## Demo Flow

1. Start the backend with mock mode enabled.
2. Start the frontend.
3. Open `http://localhost:3000`.
4. Paste the sample diff from `docs/example-diff.md`.
5. Select a review type.
6. Submit the review.
7. Explain the structured summary and issue cards.

See `docs/demo-script.md` for a two-minute walkthrough.

## Model evaluation

Benchmark OpenAI models on fixed Git-diff cases with budget controls. See
[`evals/README.md`](evals/README.md) for dry-run, live run, manual scoring, and
aggregate commands.

## Model evaluation dashboard

A separate read-only report for the `modern-baseline-001` benchmark lives in
[`eval-dashboard/README.md`](eval-dashboard/README.md) (Vite app on port 5173).

## Known Limitations

- Reviews only pasted Git diffs.
- Does not connect to GitHub yet.
- Does not store review history.
- Does not understand the full repository context.
- Uses mock mode by default.
- Requires an API key for OpenAI mode.

## Future Improvements

- GitHub pull request import.
- Repository-aware context retrieval.
- Review history and saved reports.
- Authentication for private/team usage.
- Richer result filtering and severity styling.
- CI workflow for automated tests and builds.
