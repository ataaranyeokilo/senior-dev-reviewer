export function NextStepsSection() {
  return (
    <section id="next-steps" aria-labelledby="next-steps-title">
      <h2 id="next-steps-title">Next evaluation step</h2>
      <div className="prose-block">
        <ul>
          <li>Expand the case suite with real anonymized PR diffs and more review types.</li>
          <li>Run multiple samples per cell to estimate stability of quality and cost.</li>
          <li>Track production shadow metrics (latency, cost, user edits) separately from this fixed report.</li>
          <li>Re-run the same matrix when models or pricing change, then regenerate this dashboard snapshot.</li>
        </ul>
      </div>
    </section>
  );
}
