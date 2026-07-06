# Demo Script

Use this flow to demo the MVP in under two minutes.

## 1. Start The Backend

Run the backend in mock mode so the demo does not require an API key:

```bash
cd backend
USE_MOCK_REVIEW_SERVICE=true uvicorn app.main:app --reload
```

Mention that OpenAI mode is available by setting `USE_MOCK_REVIEW_SERVICE=false`
and providing `OPENAI_API_KEY`.

## 2. Start The Frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000`.

## 3. Show The Health Check

Point out the backend connection status. This proves the frontend and backend
are talking before submitting a review.

## 4. Submit A Review

Paste the sample diff from `docs/example-diff.md` into the form.

Select a review type, for example `Bug Risk Review` or `Security Review`, then
submit the review.

## 5. Explain The Result

Show the structured response:

- Summary
- Issue title
- Severity
- Category
- Code area
- Explanation
- Suggested fix

Explain that mock mode returns deterministic demo data, while OpenAI mode uses
the same `POST /reviews` endpoint and the same response shape.

## 6. Close With MVP Status

This MVP reviews pasted Git diffs only. It does not connect to GitHub, store
history, or analyze full repository context yet.
