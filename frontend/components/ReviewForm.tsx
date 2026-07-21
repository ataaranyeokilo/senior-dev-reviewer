"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { ReviewApiError, submitReview } from "../lib/api";
import type { ReviewResponse, ReviewType } from "../lib/api";
import { ReviewResults } from "./ReviewResults";

const MAX_DIFF_CHARS = 20_000;

const reviewTypes: ReadonlyArray<{ label: string; value: ReviewType }> = [
  { label: "General", value: "general" },
  { label: "Bug Risk", value: "bug_risk" },
  { label: "Security", value: "security" },
  { label: "Readability", value: "readability" },
  { label: "Test Coverage", value: "test_coverage" },
] as const;

export function ReviewForm() {
  const [diff, setDiff] = useState("");
  const [reviewType, setReviewType] = useState<ReviewType>("general");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [reviewResponse, setReviewResponse] = useState<ReviewResponse | null>(
    null,
  );
  const isOverDefaultLimit = diff.length > MAX_DIFF_CHARS;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedDiff = diff.trim();

    if (!trimmedDiff) {
      setError("Please paste a Git diff before requesting a review.");
      setReviewResponse(null);
      return;
    }

    setError("");
    setReviewResponse(null);
    setIsLoading(true);

    try {
      const response = await submitReview({
        diff: trimmedDiff,
        reviewType,
      });
      setReviewResponse(response);
    } catch (error) {
      setError(
        error instanceof ReviewApiError
          ? error.message
          : "Something went wrong while submitting the review.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="review-workspace" aria-label="Code review workspace">
      <form className="review-panel input-panel" onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <span className="step-label">01 · INPUT</span>
            <h2>Paste your Git diff</h2>
          </div>
          <span className="file-badge">DIFF</span>
        </div>
        <div className="panel-body">
          <label className="sr-only" htmlFor="diff">Git diff</label>
          <textarea
            id="diff"
            name="diff"
            rows={12}
            value={diff}
            onChange={(event) => setDiff(event.target.value)}
            placeholder={`diff --git a/src/auth.ts b/src/auth.ts\nindex 2d6ac91..b41cf82 100644\n--- a/src/auth.ts\n+++ b/src/auth.ts\n@@ -18,6 +18,9 @@\n+  const token = await createToken(user);\n+  return { token, user };`}
            disabled={isLoading}
          />
          <p className={`character-count ${isOverDefaultLimit ? "over-limit" : ""}`}>
            {diff.length.toLocaleString()} / {MAX_DIFF_CHARS.toLocaleString()}{" "}
            characters
          </p>
          {isOverDefaultLimit ? (
            <p role="alert">
              That diff is too large. Please paste a smaller change set.
            </p>
          ) : null}
          <div className="review-controls">
          <label htmlFor="review-type">Review focus</label>
          <select
            id="review-type"
            name="review-type"
            value={reviewType}
            onChange={(event) => setReviewType(event.target.value as ReviewType)}
            disabled={isLoading}
          >
            {reviewTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <button type="submit" disabled={isLoading || isOverDefaultLimit}>
            {isLoading ? <><span className="spinner" />Analyzing diff...</> : <>Run AI review <span aria-hidden="true">→</span></>}
          </button>
          </div>

          {error ? <p className="form-error" role="alert">{error}</p> : null}
        </div>
      </form>

      {reviewResponse ? <ReviewResults review={reviewResponse} /> : (
        <section className="review-panel empty-panel">
          <div className="panel-header">
            <div>
              <span className="step-label">02 · ANALYSIS</span>
              <h2>Review results</h2>
            </div>
          </div>
          <div className="empty-state">
            <div className="scan-icon" aria-hidden="true"><span>⌁</span></div>
            <h3>Ready when you are</h3>
            <p>Your review summary and prioritized findings will appear here.</p>
            <div className="empty-tags"><span>Bug risks</span><span>Security</span><span>Tests</span></div>
          </div>
        </section>
      )}
    </section>
  );
}
