export function LimitationsSection() {
  return (
    <section id="limitations" aria-labelledby="limitations-title">
      <h2 id="limitations-title">Limitations</h2>
      <div className="prose-block">
        <ul>
          <li>Ten synthetic diffs—not representative of every real repository or stack.</li>
          <li>No full-repo context, CI history, or test execution—diff text only.</li>
          <li>Single sample per model per case; no variance or confidence intervals.</li>
          <li>Manual judging introduces subjectivity; paraphrase matching requires judgment.</li>
          <li>Cost and latency reflect one run date and pricing table in <code>evals/config/models.yaml</code>.</li>
          <li>Winning this benchmark does not guarantee best model for all review types or locales.</li>
        </ul>
      </div>
    </section>
  );
}
