import type { ReviewResponse } from "../lib/api";

type ReviewResultsProps = {
  review: ReviewResponse;
};

export function ReviewResults({ review }: ReviewResultsProps) {
  return (
    <section className="review-panel results-panel" aria-labelledby="review-results-heading">
      <div className="panel-header">
        <div>
          <span className="step-label">02 · ANALYSIS COMPLETE</span>
          <h2 id="review-results-heading">Review results</h2>
        </div>
        <span className="complete-badge">✓ Complete</span>
      </div>
      <div className="results-body">
      <section className="summary-card" aria-labelledby="review-summary-heading">
        <span className="summary-icon" aria-hidden="true">✦</span>
        <div><h3 id="review-summary-heading">Summary</h3>
        <p>{review.summary}</p>
        </div>
      </section>

      <section aria-labelledby="review-issues-heading">
        <div className="issues-heading"><h3 id="review-issues-heading">Findings</h3><span>{review.issues.length} identified</span></div>
        {review.issues.length === 0 ? (
          <p>No major issues found.</p>
        ) : (
          <div className="issue-list">
            {review.issues.map((issue, index) => (
              <article className={`issue-card issue-${issue.severity.toLowerCase()}`} key={`${issue.title}-${index}`}>
                <header>
                  <span className={`severity severity-${issue.severity.toLowerCase()}`}>{issue.severity}</span>
                  <h4>{issue.title}</h4>
                </header>

                <dl>
                  <div>
                    <dt>Category</dt>
                    <dd><span className="category-tag">{issue.category}</span></dd>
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
      </div>
    </section>
  );
}
