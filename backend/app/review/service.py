from typing import Protocol

from app.config import Settings
from app.review.mock_service import MockReviewService
from app.review.models import ReviewResponse, ReviewType


class ReviewService(Protocol):
    def review(self, diff: str, review_type: ReviewType) -> ReviewResponse:
        ...


def get_review_service(settings: Settings) -> ReviewService:
    if settings.use_mock_review_service:
        return MockReviewService()

    from app.review.openai_service import OpenAIReviewService

    return OpenAIReviewService(settings)
