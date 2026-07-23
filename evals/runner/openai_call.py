from __future__ import annotations

import json
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Callable

from app.review.models import ReviewResponse, ReviewType
from app.review.parser import parse_review_response
from app.review.prompt_builder import build_review_prompt

from evals.runner.config_loader import generation_config_sha256, load_generation_config, sha256_text
from evals.runner.schemas import EvalResultRecord, GenerationConfig


PRODUCTION_INSTRUCTIONS = (
    "You are a careful senior software engineer. "
    "Return structured review output that matches the requested schema."
)


@dataclass
class CallOutcome:
    record: EvalResultRecord
    actual_cost_usd: float


def _extract_raw_text(response: Any) -> str | None:
    for attr in ("output_text", "text"):
        value = getattr(response, attr, None)
        if isinstance(value, str) and value.strip():
            return value
    output = getattr(response, "output", None)
    if output is not None:
        try:
            return json.dumps(output, default=str)
        except TypeError:
            return str(output)
    return None


def _usage_tokens(response: Any) -> tuple[int, int, int]:
    usage = getattr(response, "usage", None)
    if usage is None:
        return 0, 0, 0
    input_tokens = int(getattr(usage, "input_tokens", 0) or 0)
    output_tokens = int(getattr(usage, "output_tokens", 0) or 0)
    total_tokens = int(getattr(usage, "total_tokens", 0) or 0)
    if total_tokens == 0:
        total_tokens = input_tokens + output_tokens
    return input_tokens, output_tokens, total_tokens


def evaluate_response_text(raw_text: str | None, output_parsed: ReviewResponse | None) -> tuple[bool, bool, dict | None, bool]:
    parseable = False
    schema_valid = False
    parsed_dict: dict | None = None
    parser_fallback = False

    if raw_text and raw_text.strip():
        try:
            json.loads(raw_text)
            parseable = True
        except json.JSONDecodeError:
            parseable = False

    if output_parsed is not None:
        schema_valid = True
        parsed_dict = output_parsed.model_dump(mode="json")
    elif raw_text:
        parsed = parse_review_response(raw_text)
        parsed_dict = parsed.model_dump(mode="json")
        schema_valid = parsed.summary not in {
            "AI review returned an invalid structured response.",
            "AI review returned an empty response.",
        }
        parser_fallback = not schema_valid or (
            len(parsed.issues) == 1 and parsed.issues[0].title == "Review unavailable"
        )

    return parseable, schema_valid, parsed_dict, parser_fallback


def build_parse_kwargs(
    generation: GenerationConfig,
    model: str,
    prompt: str,
) -> dict[str, Any]:
    kwargs: dict[str, Any] = {
        "model": model,
        "instructions": generation.instructions.strip(),
        "input": prompt,
        "text_format": ReviewResponse,
    }
    if generation.temperature is not None:
        kwargs["temperature"] = generation.temperature
    if generation.max_output_tokens is not None:
        kwargs["max_output_tokens"] = generation.max_output_tokens
    if generation.reasoning is not None and generation.reasoning.effort:
        kwargs["reasoning"] = {"effort": generation.reasoning.effort}
    return kwargs


def call_openai_review(
    *,
    run_id: str,
    model: str,
    case_id: str,
    run: int,
    review_type: ReviewType,
    diff: str,
    api_key: str,
    client_factory: Callable[..., Any] | None = None,
) -> CallOutcome:
    generation = load_generation_config()
    gen_hash = generation_config_sha256(generation)
    prompt = build_review_prompt(diff, review_type)
    prompt_hash = sha256_text(prompt)
    timestamp = datetime.now(timezone.utc).isoformat()

    if client_factory is None:
        from openai import OpenAI

        client_factory = lambda **kw: OpenAI(**kw)

    client = client_factory(
        api_key=api_key,
        timeout=float(generation.timeout_seconds),
    )
    kwargs = build_parse_kwargs(generation, model, prompt)

    start = time.perf_counter()
    error: str | None = None
    raw_text: str | None = None
    output_parsed: ReviewResponse | None = None
    input_tokens = output_tokens = total_tokens = 0

    try:
        response = client.responses.parse(**kwargs)
        latency_ms = int((time.perf_counter() - start) * 1000)
        input_tokens, output_tokens, total_tokens = _usage_tokens(response)
        raw_text = _extract_raw_text(response)
        output_parsed = getattr(response, "output_parsed", None)
        if output_parsed is None and raw_text:
            output_parsed = None
    except Exception as exc:
        latency_ms = int((time.perf_counter() - start) * 1000)
        error = f"{type(exc).__name__}: {exc}"

    parseable, schema_valid, parsed_dict, parser_fallback = evaluate_response_text(
        raw_text, output_parsed
    )

    from evals.runner.cost import estimate_cost_usd
    from evals.runner.config_loader import load_models_config

    model_cfg = next(m for m in load_models_config().models if m.id == model)
    cost = estimate_cost_usd(model_cfg.pricing, input_tokens, output_tokens)

    record = EvalResultRecord(
        run_id=run_id,
        model=model,
        case_id=case_id,
        run=run,
        review_type=review_type.value,
        timestamp_utc=timestamp,
        prompt_sha256=prompt_hash,
        generation_config_sha256=gen_hash,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_tokens=total_tokens,
        estimated_cost_usd=cost,
        latency_ms=latency_ms,
        parseable_json=parseable,
        schema_valid=schema_valid,
        error=error,
        raw_response_text=raw_text,
        parsed_response=parsed_dict,
        used_output_parsed=output_parsed is not None,
        parser_fallback=parser_fallback,
        dry_run=False,
    )
    return CallOutcome(record=record, actual_cost_usd=cost)


def build_dry_run_record(
    *,
    run_id: str,
    model: str,
    case_id: str,
    run: int,
    review_type: ReviewType,
    diff: str,
    estimated_input_tokens: int,
    estimated_output_tokens: int,
    estimated_cost_usd: float,
) -> EvalResultRecord:
    generation = load_generation_config()
    prompt = build_review_prompt(diff, review_type)
    return EvalResultRecord(
        run_id=run_id,
        model=model,
        case_id=case_id,
        run=run,
        review_type=review_type.value,
        timestamp_utc=datetime.now(timezone.utc).isoformat(),
        prompt_sha256=sha256_text(prompt),
        generation_config_sha256=generation_config_sha256(generation),
        input_tokens=estimated_input_tokens,
        output_tokens=estimated_output_tokens,
        total_tokens=estimated_input_tokens + estimated_output_tokens,
        estimated_cost_usd=estimated_cost_usd,
        latency_ms=None,
        parseable_json=False,
        schema_valid=False,
        error=None,
        raw_response_text=None,
        parsed_response=None,
        dry_run=True,
    )
