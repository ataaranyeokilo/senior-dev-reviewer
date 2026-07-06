from dataclasses import dataclass, field


@dataclass(frozen=True)
class ReviewFinding:
    title: str
    severity: str
    description: str
    file_path: str | None = None
    line_number: int | None = None


@dataclass(frozen=True)
class ReviewResult:
    summary: str
    findings: list[ReviewFinding] = field(default_factory=list)


def parse_review_response(raw_response: str) -> ReviewResult:
    if not raw_response.strip():
        return ReviewResult(summary="No review response was generated.")

    return ReviewResult(summary=raw_response.strip())
