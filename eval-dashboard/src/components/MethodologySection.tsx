export function MethodologySection() {
  return (
    <section id="methodology" aria-labelledby="methodology-title">
      <h2 id="methodology-title">Methodology</h2>
      <div className="prose-block">
        <p>
          Every model received the same unified diffs, review-type selection per
          case, system instructions, structured output schema, and OpenAI Responses
          API settings. Generation parameters mirror production review code; parity
          is checked by automated tests under <code>evals/tests/test_parity.py</code>.
        </p>
        <ul>
          <li>One run per model per case (50 total API calls).</li>
          <li>Structured parsing into the production <code>ReviewResponse</code> schema.</li>
          <li>Gold labels defined in <code>evals/cases/*/case.yaml</code> before any model runs.</li>
          <li>Manual scoring against those labels; automatic metrics cover cost, latency, and schema validity only.</li>
        </ul>
      </div>
    </section>
  );
}
