from __future__ import annotations

import math

from evals.runner.schemas import ModelConfig, ModelPricing


def estimate_input_tokens(prompt: str) -> int:
    """Conservative ceiling: ~1 token per 3.5 characters."""
    return max(1, math.ceil(len(prompt) / 3.5))


def estimate_cost_usd(
    pricing: ModelPricing,
    input_tokens: int,
    output_tokens: int,
) -> float:
    return (
        input_tokens * pricing.input_usd_per_1m + output_tokens * pricing.output_usd_per_1m
    ) / 1_000_000


def estimate_upper_bound_cost(
    model: ModelConfig,
    prompt: str,
    max_output_tokens_assumed: int,
) -> tuple[int, int, float]:
    input_tokens = estimate_input_tokens(prompt)
    output_tokens = max_output_tokens_assumed
    cost = estimate_cost_usd(model.pricing, input_tokens, output_tokens)
    return input_tokens, output_tokens, cost


def effective_budget_cap(max_usd: float, reserve_usd: float) -> float:
    return max(0.0, max_usd - reserve_usd)


def would_exceed_budget(spent_usd: float, upper_bound_usd: float, cap_usd: float) -> bool:
    return spent_usd + upper_bound_usd > cap_usd
