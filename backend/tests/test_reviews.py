import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.config import Settings, _get_int_env
from app.main import app
import app.review.models as review_models
from app.review.mock_service import MockReviewService
from app.review.models import ReviewRequest, ReviewResponse, ReviewType
from app.review.openai_service import OpenAIReviewService
from app.review.parser import parse_review_response
from app.review.prompt_builder import build_review_prompt
from app.review.service import get_review_service


def test_review_request_accepts_valid_payload() -> None:
    request = ReviewRequest(diff="diff --git a/file.py b/file.py", review_type="general")

    assert request.diff == "diff --git a/file.py b/file.py"
    assert request.review_type == ReviewType.GENERAL


def test_review_request_accepts_diff_under_configured_limit(monkeypatch) -> None:
    monkeypatch.setattr(review_models, "settings", Settings(max_diff_chars=10))

    request = ReviewRequest(diff="1234567890", review_type="general")

    assert request.diff == "1234567890"


def test_review_request_rejects_diff_over_default_limit() -> None:
    oversized_diff = "x" * (review_models.settings.max_diff_chars + 1)

    with pytest.raises(ValidationError, match="Diff is too large"):
        ReviewRequest(diff=oversized_diff, review_type="general")


def test_review_request_rejects_diff_over_configured_limit(monkeypatch) -> None:
    monkeypatch.setattr(review_models, "settings", Settings(max_diff_chars=5))

    with pytest.raises(ValidationError, match="Diff is too large"):
        ReviewRequest(diff="123456", review_type="general")


def test_review_request_rejects_empty_diff() -> None:
    with pytest.raises(ValidationError, match="diff cannot be empty"):
        ReviewRequest(diff="", review_type="general")


def test_review_request_rejects_whitespace_only_diff() -> None:
    with pytest.raises(ValidationError, match="diff cannot be empty"):
        ReviewRequest(diff="   \n\t", review_type="general")


def test_review_request_rejects_invalid_review_type() -> None:
    with pytest.raises(ValidationError):
        ReviewRequest(diff="diff --git a/file.py b/file.py", review_type="performance")


def test_mock_review_service_returns_deterministic_response() -> None:
    service = MockReviewService()

    response = service.review(
        diff="diff --git a/file.py b/file.py",
        review_type=ReviewType.BUG_RISK,
    )

    assert response.summary == "Mock review completed successfully."
    assert len(response.issues) == 2
    assert response.issues[0].severity == "Medium"
    assert response.issues[1].title == "Review scope selected: bug_risk"


def test_create_review_returns_success_for_valid_request() -> None:
    client = TestClient(app)

    response = client.post(
        "/reviews",
        json={
            "diff": "diff --git a/file.py b/file.py\n+print('hello')",
            "review_type": "security",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["summary"] == "Mock review completed successfully."
    assert len(body["issues"]) == 2


def test_prompt_builder_includes_selected_review_type_focus() -> None:
    prompt = build_review_prompt(
        diff="diff --git a/file.py b/file.py",
        review_type=ReviewType.SECURITY,
    )

    assert "unsafe input handling" in prompt
    assert "Selected review type: security" in prompt


def test_prompt_builder_instructs_model_to_review_only_diff() -> None:
    prompt = build_review_prompt(
        diff="diff --git a/file.py b/file.py",
        review_type=ReviewType.GENERAL,
    )

    assert "Review only the code shown in the Git diff." in prompt
    assert "Do not invent files" in prompt


def test_parser_accepts_valid_ai_json() -> None:
    response = parse_review_response(
        """
        {
          "summary": "Looks good overall.",
          "issues": [
            {
              "title": "Add an edge case test",
              "severity": "Low",
              "category": "Testing",
              "area": "Unit tests",
              "explanation": "The change lacks a boundary case test.",
              "suggested_fix": "Add a test for the boundary case."
            }
          ]
        }
        """
    )

    assert response.summary == "Looks good overall."
    assert response.issues[0].severity == "Low"


def test_parser_safely_handles_invalid_json() -> None:
    response = parse_review_response("not-json")

    assert response.summary == "AI review returned an invalid structured response."
    assert response.issues[0].title == "Review unavailable"


def test_parser_safely_handles_missing_required_fields() -> None:
    response = parse_review_response('{"summary": "Missing issues"}')

    assert response.summary == "AI review returned an invalid structured response."
    assert response.issues[0].category == "AI Review"


def test_service_selection_uses_mock_service_when_configured() -> None:
    selected_service = get_review_service(
        Settings(use_mock_review_service=True, openai_api_key=None)
    )

    assert isinstance(selected_service, MockReviewService)


def test_service_selection_uses_openai_service_when_configured() -> None:
    selected_service = get_review_service(
        Settings(use_mock_review_service=False, openai_api_key="test-key")
    )

    assert isinstance(selected_service, OpenAIReviewService)


def test_openai_service_handles_missing_api_key_safely() -> None:
    service = OpenAIReviewService(
        Settings(use_mock_review_service=False, openai_api_key=None)
    )

    response = service.review(
        diff="diff --git a/file.py b/file.py",
        review_type=ReviewType.GENERAL,
    )

    assert response.summary == "AI review is not configured. Enable mock mode or set OPENAI_API_KEY."
    assert response.issues[0].title == "Review unavailable"


def test_int_env_parser_uses_configured_positive_value(monkeypatch) -> None:
    monkeypatch.setenv("OPENAI_TIMEOUT_SECONDS", "12")

    assert _get_int_env("OPENAI_TIMEOUT_SECONDS", 30) == 12


def test_int_env_parser_falls_back_for_invalid_value(monkeypatch) -> None:
    monkeypatch.setenv("MAX_DIFF_CHARS", "invalid")

    assert _get_int_env("MAX_DIFF_CHARS", 20_000) == 20_000


def test_openai_service_uses_configured_timeout_and_safe_provider_error() -> None:
    captured_client_kwargs = {}

    class FakeResponses:
        def parse(self, **kwargs):
            raise TimeoutError("provider timed out with internal details")

    class FakeClient:
        def __init__(self, **kwargs):
            captured_client_kwargs.update(kwargs)
            self.responses = FakeResponses()

    class TimeoutOpenAIReviewService(OpenAIReviewService):
        def _load_openai_client(self):
            return FakeClient

    service = TimeoutOpenAIReviewService(
        Settings(
            use_mock_review_service=False,
            openai_api_key="test-key",
            openai_timeout_seconds=7,
        )
    )

    response = service.review(
        diff="diff --git a/file.py b/file.py",
        review_type=ReviewType.GENERAL,
    )

    assert captured_client_kwargs["timeout"] == 7.0
    assert response.summary == "AI review could not be completed. Please try again later."
    assert "provider timed out" not in response.model_dump_json()


def test_openai_service_returns_parsed_structured_response() -> None:
    from app.review.models import Issue, Severity

    expected = ReviewResponse(
        summary="One security concern in the diff.",
        issues=[
            Issue(
                title="Missing input validation",
                severity=Severity.HIGH,
                category="Security",
                area="auth handler",
                explanation="User input is passed through without sanitization.",
                suggested_fix="Validate and normalize input before use.",
            )
        ],
    )

    class FakeParsedResponse:
        output_parsed = expected

    class FakeResponses:
        def parse(self, **kwargs):
            assert kwargs["text_format"] is ReviewResponse
            assert kwargs["model"] == "gpt-test"
            assert "Git diff:" in kwargs["input"]
            return FakeParsedResponse()

    class FakeClient:
        def __init__(self, **kwargs):
            self.responses = FakeResponses()

    class StructuredOpenAIReviewService(OpenAIReviewService):
        def _load_openai_client(self):
            return FakeClient

    service = StructuredOpenAIReviewService(
        Settings(
            use_mock_review_service=False,
            openai_api_key="test-key",
            openai_model="gpt-test",
        )
    )

    response = service.review(
        diff="diff --git a/file.py b/file.py\n+unsafe(input)",
        review_type=ReviewType.SECURITY,
    )

    assert response == expected
