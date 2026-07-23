import type { ReactNode } from "react";

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="page-shell">
      <header className="site-header">
        <h1>Model evaluation report</h1>
        <p>Fixed benchmark snapshot — Senior Dev Reviewer / Review Pilot</p>
        <nav className="anchor-nav" aria-label="Page sections">
          <a href="#overview">Overview</a>
          <a href="#cases">Case results</a>
          <a href="#methodology">Methodology</a>
          <a href="#scoring">Scoring</a>
          <a href="#settings">Settings</a>
          <a href="#limitations">Limitations</a>
          <a href="#sources">Sources</a>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        Read-only experiment report. Not connected to production traffic or live
        model APIs.
      </footer>
    </div>
  );
}
