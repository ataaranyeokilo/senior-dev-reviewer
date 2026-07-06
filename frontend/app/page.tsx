import { BackendHealth } from "../components/BackendHealth";
import { ReviewForm } from "../components/ReviewForm";

export default function HomePage() {
  return (
    <main>
      <h1>AI PR Reviewer</h1>
      <p>
        Submit a pull request diff and receive AI-assisted review feedback for
        bugs, regressions, security concerns, and missing tests.
      </p>
      <BackendHealth />
      <ReviewForm />
    </main>
  );
}
