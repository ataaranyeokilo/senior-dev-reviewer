import { ReviewForm } from "../components/ReviewForm";

export default function HomePage() {
  return (
    <main className="app-shell">
      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="Review Pilot home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span>Review Pilot</span>
        </a>
      </nav>

      <header className="hero" id="top">
        <div className="eyebrow"><span>✦</span> AI-powered code review</div>
        <h1>Ship better code before review starts</h1>
        <p>
          Paste a Git diff and get focused, actionable feedback on bugs,
          security, readability, and test coverage in seconds.
        </p>
      </header>

      <ReviewForm />

      <footer>
        <span>Review Pilot</span>
        <p>Built with Next.js, FastAPI &amp; OpenAI</p>
      </footer>
    </main>
  );
}
