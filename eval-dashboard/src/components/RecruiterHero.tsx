import type { BenchmarkMeta } from "../data/types";

interface RecruiterHeroProps {
  meta: BenchmarkMeta;
  selectedDisplayName: string;
}

export function RecruiterHero({ meta, selectedDisplayName }: RecruiterHeroProps) {
  return (
    <section className="hero" id="overview" aria-labelledby="hero-title">
      <p className="hero-eyebrow">Run {meta.runId}</p>
      <h2 id="hero-title">Selected model: {selectedDisplayName}</h2>
      <p className="verdict">{meta.selectionSummary}</p>
      <p className="verdict" style={{ marginTop: "0.75rem" }}>
        {meta.tradeoffsSummary}
      </p>
    </section>
  );
}
