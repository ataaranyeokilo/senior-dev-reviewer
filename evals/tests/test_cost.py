from evals.runner.config_loader import load_budget_config
from evals.runner.cost import (
    effective_budget_cap,
    estimate_cost_usd,
    estimate_input_tokens,
    would_exceed_budget,
)
from evals.runner.schemas import ModelPricing


def test_estimate_input_tokens_is_conservative() -> None:
    assert estimate_input_tokens("") == 1
    assert estimate_input_tokens("a" * 35) >= 10


def test_budget_cap_applies_reserve() -> None:
    budget = load_budget_config()
    cap = effective_budget_cap(budget.max_usd, budget.reserve_usd)
    assert cap == 4.9


def test_would_exceed_budget() -> None:
    assert would_exceed_budget(4.0, 1.0, 4.9) is True
    assert would_exceed_budget(4.0, 0.5, 4.9) is False


def test_estimate_cost_usd() -> None:
    pricing = ModelPricing(
        input_usd_per_1m=1.0,
        cached_input_usd_per_1m=0.1,
        output_usd_per_1m=2.0,
    )
    cost = estimate_cost_usd(pricing, 1_000_000, 500_000)
    assert cost == 2.0
