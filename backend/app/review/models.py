from enum import StrEnum

from pydantic import BaseModel, field_validator

from app.config import settings


class ReviewType(StrEnum):
    GENERAL = "general"
    BUG_RISK = "bug_risk"
    SECURITY = "security"
    READABILITY = "readability"
    TEST_COVERAGE = "test_coverage"


class Severity(StrEnum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class ReviewRequest(BaseModel):
    diff: str
    review_type: ReviewType

    @field_validator("diff")
    @classmethod
    def diff_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("diff cannot be empty or whitespace-only")

        if len(value) > settings.max_diff_chars:
            raise ValueError("Diff is too large. Please paste a smaller change set.")

        return value


class Issue(BaseModel):
    title: str
    severity: Severity
    category: str
    area: str
    explanation: str
    suggested_fix: str


class ReviewResponse(BaseModel):
    summary: str
    issues: list[Issue]
