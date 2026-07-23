export function ScoringSection() {
  return (
    <section id="scoring" aria-labelledby="scoring-title">
      <h2 id="scoring-title">Scoring approach</h2>
      <div className="prose-block">
        <p>
          Human reviewers scored each of the 50 responses using{" "}
          <code>evals/scoring/RUBRIC.md</code>. Quality is reported on a 1–5
          holistic scale and shown here as a percentage (average ÷ 5). Recall
          measures how many planted issues were identified; false positives count
          unsupported findings.
        </p>
        <ul>
          <li>
            <strong>Precision / recall</strong> — per cell, then averaged per model.
          </li>
          <li>
            <strong>Overall quality</strong> — usefulness of the review as PR feedback.
          </li>
          <li>
            <strong>Clean control</strong> — case-001 expects no issues; extra findings count against recall.
          </li>
        </ul>
      </div>
    </section>
  );
}
