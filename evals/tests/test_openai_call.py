from app.review.models import ReviewResponse, ReviewType, Severity, Issue

from evals.runner.dry_run import build_dry_run_summary
from evals.runner.openai_call import call_openai_review, evaluate_response_text


def test_dry_run_plans_fifty_calls() -> None:
    summary = build_dry_run_summary("dry")
    assert summary.calls_planned == 50
    assert len(summary.rows) == 50
    assert summary.total_est_cost_usd > 0


def test_evaluate_response_text_with_parsed_model() -> None:
    parsed = ReviewResponse(
        summary="ok",
        issues=[
            Issue(
                title="Bug",
                severity=Severity.HIGH,
                category="Logic",
                area="fn",
                explanation="e",
                suggested_fix="f",
            )
        ],
    )
    parseable, schema_valid, data, fallback = evaluate_response_text(None, parsed)
    assert schema_valid is True
    assert data is not None
    assert fallback is False
    assert parseable is False


def test_call_openai_review_with_fake_client() -> None:
    expected = ReviewResponse(summary="done", issues=[])

    class FakeUsage:
        input_tokens = 120
        output_tokens = 80
        total_tokens = 200

    class FakeResponse:
        output_parsed = expected
        output_text = expected.model_dump_json()
        usage = FakeUsage()

    class FakeResponses:
        def parse(self, **kwargs):
            assert kwargs["text_format"] is ReviewResponse
            return FakeResponse()

    class FakeClient:
        def __init__(self, **kwargs):
            assert kwargs["api_key"] == "test-key"
            self.responses = FakeResponses()

    outcome = call_openai_review(
        run_id="r1",
        model="gpt-5.6-sol",
        case_id="case-001-clean-refactor",
        run=1,
        review_type=ReviewType.GENERAL,
        diff="diff --git a/a b\n+pass",
        api_key="test-key",
        client_factory=lambda **kw: FakeClient(**kw),
    )
    assert outcome.record.schema_valid is True
    assert outcome.record.input_tokens == 120
    assert outcome.record.error is None
    assert outcome.actual_cost_usd > 0
