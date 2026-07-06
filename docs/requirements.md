# Requirements

## Goal

Provide AI-assisted review feedback for pull request diffs.

## Initial Functional Requirements

- Accept pull request diff content from the frontend.
- Build a review prompt that asks for bugs, regressions, security concerns, and
  missing tests.
- Send the prompt to an AI provider through the backend service layer.
- Parse the AI response into a structured review result.
- Display the review summary and findings in the frontend.

## Non-Functional Requirements

- Keep AI provider credentials on the backend only.
- Keep review output structured enough for UI rendering and future automation.
- Make service boundaries easy to test without calling an external AI provider.
