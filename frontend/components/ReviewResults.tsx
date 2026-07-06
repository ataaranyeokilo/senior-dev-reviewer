import type { ReviewResponse } from "../lib/api";

type ReviewResultsProps = {
  review: ReviewResponse;
};

export function ReviewResults({ review }: ReviewResultsProps) {
  return (
    <section aria-labelledby="review-results-heading">
      <h2 id="review-results-heading">Review Results</h2>

      <section aria-labelledby="review-summary-heading">
        <h3 id="review-summary-heading">Summary</h3>
        <p>{review.summary}</p>
      </section>

      <section aria-labelledby="review-issues-heading">
        <h3 id="review-issues-heading">Issues</h3>
        {review.issues.length === 0 ? (
          <p>No major issues found.</p>
        ) : (
          <div>
            {review.issues.map((issue, index) => (
              <article key={`${issue.title}-${index}`}>
                <header>
                  <h4>{issue.title}</h4>
                  <strong>Severity: {issue.severity}</strong>
                </header>

                <dl>
                  <div>
                    <dt>Category</dt>
                    <dd>{issue.category}</dd>
                  </div>
                  <div>
                    <dt>Area</dt>
                    <dd>{issue.area}</dd>
                  </div>
                  <div>
                    <dt>Explanation</dt>
                    <dd>{issue.explanation}</dd>
                  </div>
                  <div>
                    <dt>Suggested fix</dt>
                    <dd>{issue.suggested_fix}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
