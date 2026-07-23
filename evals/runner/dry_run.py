from __future__ import annotations

from dataclasses import dataclass

from app.review.prompt_builder import build_review_prompt

from evals.runner.config_loader import load_budget_config, load_generation_config, load_models_config
from evals.runner.cost import effective_budget_cap, estimate_upper_bound_cost
from evals.runner.load_cases import load_all_cases
from evals.runner.schemas import EvalCase, ModelConfig


@dataclass
class DryRunRow:
    model: str
    case_id: str
    run: int
    review_type: str
    est_input_tokens: int
    est_output_tokens: int
    est_cost_usd: float
    prompt_chars: int


@dataclass
class DryRunSummary:
    rows: list[DryRunRow]
    total_est_cost_usd: float
    calls_planned: int
    budget_cap_usd: float


def iter_eval_matrix(
    cases: list[EvalCase] | None = None,
    models: list[ModelConfig] | None = None,
    runs_per_case: int | None = None,
) -> list[tuple[ModelConfig, EvalCase, int]]:
    models_config = load_models_config()
    case_list = cases if cases is not None else load_all_cases()
    model_list = models if models is not None else models_config.models
    runs = runs_per_case if runs_per_case is not None else models_config.runs_per_case

    matrix: list[tuple[ModelConfig, EvalCase, int]] = []
    for model in model_list:
        for case in case_list:
            for run in range(1, runs + 1):
                matrix.append((model, case, run))
    return matrix


def build_dry_run_summary(run_id: str) -> DryRunSummary:
    del run_id  # reserved for future run-specific overrides
    budget = load_budget_config()
    cap = effective_budget_cap(budget.max_usd, budget.reserve_usd)
    rows: list[DryRunRow] = []

    for model, case, run in iter_eval_matrix():
        from evals.runner.load_cases import load_case_diff

        diff = load_case_diff(case)
        prompt = build_review_prompt(diff, case.review_type)
        est_in, est_out, est_cost = estimate_upper_bound_cost(
            model, prompt, budget.max_output_tokens_assumed
        )
        rows.append(
            DryRunRow(
                model=model.id,
                case_id=case.id,
                run=run,
                review_type=case.review_type.value,
                est_input_tokens=est_in,
                est_output_tokens=est_out,
                est_cost_usd=est_cost,
                prompt_chars=len(prompt),
            )
        )

    total = sum(row.est_cost_usd for row in rows)
    return DryRunSummary(
        rows=rows,
        total_est_cost_usd=total,
        calls_planned=len(rows),
        budget_cap_usd=cap,
    )


def format_dry_run_table(summary: DryRunSummary) -> str:
    generation = load_generation_config()
    models_config = load_models_config()
    reasoning = (
        generation.reasoning.effort
        if generation.reasoning and generation.reasoning.effort
        else "(none)"
    )
    lines = [
        "Dry-run only: no API calls made.",
        f"Reasoning settings: effort={reasoning!r} (evals/config/generation.yaml)",
        f"API method: {generation.api_method}",
        "",
        "Configured models (Standard tier USD per 1M tokens — input / cached input / output):",
    ]
    for model in models_config.models:
        p = model.pricing
        lines.append(
            f"  - {model.id}: ${p.input_usd_per_1m:.3f} / "
            f"${p.cached_input_usd_per_1m:.3f} / ${p.output_usd_per_1m:.2f}"
        )
    lines.extend(
        [
            "",
            f"Planned API calls: {summary.calls_planned}",
            f"Upper-bound estimated cost (USD, uncached input): {summary.total_est_cost_usd:.4f}",
            f"Budget cap after reserve (USD): {summary.budget_cap_usd:.4f}",
            f"Remaining vs upper-bound estimate (USD): "
            f"{summary.budget_cap_usd - summary.total_est_cost_usd:.4f}",
            "",
            "model,case_id,run,review_type,est_input,est_output,est_cost_usd,prompt_chars",
        ]
    )
    for row in summary.rows:
        lines.append(
            f"{row.model},{row.case_id},{row.run},{row.review_type},"
            f"{row.est_input_tokens},{row.est_output_tokens},{row.est_cost_usd:.6f},{row.prompt_chars}"
        )
    if summary.total_est_cost_usd > summary.budget_cap_usd:
        lines.append("")
        lines.append(
            "WARNING: Upper-bound estimate exceeds budget cap. "
            "Reduce models/cases or update pricing before a live run."
        )
    return "\n".join(lines)
