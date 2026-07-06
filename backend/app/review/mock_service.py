from app.review.models import Issue, ReviewResponse, ReviewType, Severity


class MockReviewService:
    def review(self, diff: str, review_type: ReviewType) -> ReviewResponse:
        return ReviewResponse(
            summary="Mock review completed successfully.",
            issues=[
                Issue(
                    title="Add focused test coverage for changed behavior",
                    severity=Severity.MEDIUM,
                    category="Testing",
                    area="Automated tests",
                    explanation=(
                        "The submitted change should be backed by a regression "
                        "test so future edits do not accidentally break it."
                    ),
                    suggested_fix=(
                        "Add a targeted unit or integration test that exercises "
                        "the main behavior introduced by this diff."
                    ),
                ),
                Issue(
                    title=f"Review scope selected: {review_type.value}",
                    severity=Severity.LOW,
                    category="Review Scope",
                    area="Reviewer configuration",
                    explanation=(
                        "The mock pipeline received the requested review type "
                        "and returned a deterministic response."
                    ),
                    suggested_fix=(
                        "Replace this mock issue when the real AI review "
                        "provider is introduced."
                    ),
                ),
            ],
        )
