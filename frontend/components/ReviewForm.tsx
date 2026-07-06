"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { ReviewApiError, submitReview } from "../lib/api";
import type { ReviewResponse, ReviewType } from "../lib/api";
import { ReviewResults } from "./ReviewResults";

const MAX_DIFF_CHARS = 20_000;

const reviewTypes: ReadonlyArray<{ label: string; value: ReviewType }> = [
  { label: "General Review", value: "general" },
  { label: "Bug Risk Review", value: "bug_risk" },
  { label: "Security Review", value: "security" },
  { label: "Readability Review", value: "readability" },
  { label: "Test Coverage Review", value: "test_coverage" },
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
    <section>
      <h2>Review Form</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="diff">Git diff</label>
          <textarea
            id="diff"
            name="diff"
            rows={12}
            value={diff}
            onChange={(event) => setDiff(event.target.value)}
            placeholder={`diff --git a/app.py b/app.py\n+print("Hello from the new change")`}
            disabled={isLoading}
          />
          <p>
            {diff.length.toLocaleString()} / {MAX_DIFF_CHARS.toLocaleString()}{" "}
            characters
          </p>
          {isOverDefaultLimit ? (
            <p role="alert">
              That diff is too large. Please paste a smaller change set.
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="review-type">Review type</label>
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
        </div>

        {error ? <p role="alert">{error}</p> : null}
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Submitting review..." : "Submit Review"}
        </button>
      </form>

      {reviewResponse ? <ReviewResults review={reviewResponse} /> : null}
    </section>
  );
}
