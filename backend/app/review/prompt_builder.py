from app.review.models import ReviewType


REVIEW_TYPE_FOCUS: dict[ReviewType, str] = {
    ReviewType.GENERAL: "overall quality, bugs, maintainability",
    ReviewType.BUG_RISK: "logic errors, edge cases, broken assumptions",
    ReviewType.SECURITY: "unsafe input handling, exposed secrets, auth/database/API risks",
    ReviewType.READABILITY: "naming, structure, duplication, confusing logic",
    ReviewType.TEST_COVERAGE: "missing tests, edge cases, test scenarios",
}


def build_review_prompt(diff: str, review_type: ReviewType) -> str:
    focus = REVIEW_TYPE_FOCUS[review_type]

    return f"""You are a careful senior software engineer reviewing a Git diff.

Review only the code shown in the Git diff.
Do not invent files, requirements, business rules, or surrounding implementation details.
Focus this review on: {focus}.

Return structured JSON only. Do not include Markdown, prose outside JSON, or code fences.
The JSON must match this schema exactly:
{{
  "summary": "short summary string",
  "issues": [
    {{
      "title": "issue title",
      "severity": "Low | Medium | High",
      "category": "issue category",
      "area": "file, function, or code area",
      "explanation": "why this matters",
      "suggested_fix": "specific suggested fix"
    }}
  ]
}}

Selected review type: {review_type.value}

Git diff:
{diff}
"""
