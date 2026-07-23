from __future__ import annotations

from pydantic import BaseModel, Field

from app.review.models import ReviewType


class ExpectedIssue(BaseModel):
    id: str
    title_hint: str
    severity: str
    category: str
    must_mention: list[str] = Field(default_factory=list)
    notes: str = ""


class EvalCase(BaseModel):
    id: str
    title: str
    review_type: ReviewType
    language: str
    tags: list[str]
    diff_file: str = "diff.patch"
    expected_issues: list[ExpectedIssue] = Field(default_factory=list)
    accept_empty: bool = False


class CaseManifestEntry(BaseModel):
    id: str


class CaseManifest(BaseModel):
    cases: list[CaseManifestEntry]


class ModelPricing(BaseModel):
    input_usd_per_1m: float
    cached_input_usd_per_1m: float
    output_usd_per_1m: float


class ReasoningConfig(BaseModel):
    effort: str | None = None


class ModelConfig(BaseModel):
    id: str
    pricing: ModelPricing


class ModelsConfig(BaseModel):
    runs_per_case: int = 1
    models: list[ModelConfig]


class GenerationConfig(BaseModel):
    api_method: str
    instructions: str
    timeout_seconds: int
    temperature: float | None = None
    max_output_tokens: int | None = None
    reasoning: ReasoningConfig | None = None


class BudgetConfig(BaseModel):
    max_usd: float
    reserve_usd: float = 0.0
    max_output_tokens_assumed: int = 2048


class EvalResultRecord(BaseModel):
    run_id: str
    model: str
    case_id: str
    run: int
    review_type: str
    timestamp_utc: str
    prompt_sha256: str
    generation_config_sha256: str
    input_tokens: int
    output_tokens: int
    total_tokens: int
    estimated_cost_usd: float
    latency_ms: int | None = None
    parseable_json: bool
    schema_valid: bool
    error: str | None = None
    raw_response_text: str | None = None
    parsed_response: dict | None = None
    used_output_parsed: bool = False
    parser_fallback: bool = False
    dry_run: bool = False


class RunLedger(BaseModel):
    run_id: str
    spent_usd: float = 0.0
    calls_completed: int = 0
    calls_planned: int = 0
    stopped_reason: str | None = None


class ManualScore(BaseModel):
    result_ref: str
    model: str
    case_id: str
    run: int
    expected_issues_found: int | None = None
    incorrect_or_unsupported: int | None = None
    false_positives: int | None = None
    precision: float | None = None
    recall: float | None = None
    severity_accuracy: float | None = None
    explanation_quality: int | None = None
    actionability: int | None = None
    overall_quality: int | None = None
    scorer_notes: str = ""


class ScoresFile(BaseModel):
    scores: list[ManualScore]
