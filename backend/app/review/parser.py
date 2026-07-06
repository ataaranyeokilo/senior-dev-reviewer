import json

from pydantic import ValidationError

from app.review.models import Issue, ReviewResponse, Severity


def parse_review_response(raw_response: str | None) -> ReviewResponse:
    if not raw_response or not raw_response.strip():
        return _fallback_response("AI review returned an empty response.")

    try:
        parsed = json.loads(raw_response)
        return ReviewResponse.model_validate(parsed)
    except (json.JSONDecodeError, TypeError, ValidationError):
        return _fallback_response("AI review returned an invalid structured response.")


def provider_error_response() -> ReviewResponse:
    return _fallback_response(
        "AI review could not be completed. Please try again later."
    )


def missing_api_key_response() -> ReviewResponse:
    return _fallback_response(
        "AI review is not configured. Enable mock mode or set OPENAI_API_KEY."
    )


def _fallback_response(summary: str) -> ReviewResponse:
    return ReviewResponse(
        summary=summary,
        issues=[
            Issue(
                title="Review unavailable",
                severity=Severity.LOW,
                category="AI Review",
                area="Review service",
                explanation=(
                    "The review service could not produce a validated structured "
                    "response for this request."
                ),
                suggested_fix=(
                    "Retry the request or use mock mode while the AI provider is "
                    "being configured."
                ),
            )
        ],
    )
