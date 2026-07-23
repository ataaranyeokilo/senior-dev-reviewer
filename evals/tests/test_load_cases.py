from app.review.models import ReviewRequest

from evals.runner.load_cases import load_all_cases, load_case_diff, load_manifest


def test_manifest_lists_ten_cases() -> None:
    manifest = load_manifest()
    assert len(manifest.cases) == 10


def test_all_cases_load_and_fit_review_request_limit() -> None:
    cases = load_all_cases()
    assert len(cases) == 10
    for case in cases:
        diff = load_case_diff(case)
        request = ReviewRequest(diff=diff, review_type=case.review_type.value)
        assert request.diff
        assert case.tags
