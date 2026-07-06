from fastapi import APIRouter

from app.config import settings
from app.review.models import ReviewRequest, ReviewResponse
from app.review.service import get_review_service

router = APIRouter()
review_service = get_review_service(settings)


@router.post("/reviews", response_model=ReviewResponse)
def create_review(request: ReviewRequest) -> ReviewResponse:
    return review_service.review(request.diff, request.review_type)
