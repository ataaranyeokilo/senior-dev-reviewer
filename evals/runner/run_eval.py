from __future__ import annotations

import csv
import json
import os
import signal
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

from evals.runner.config_loader import load_budget_config, load_models_config
from evals.runner.cost import effective_budget_cap, estimate_upper_bound_cost, would_exceed_budget
from evals.runner.dry_run import iter_eval_matrix
from evals.runner.load_cases import load_case_diff
from evals.runner.openai_call import call_openai_review
from evals.runner.persist import (
    ensure_run_dirs,
    load_ledger,
    result_exists,
    save_ledger,
    write_result_atomic,
)
from evals.runner.schemas import RunLedger


@dataclass
class RunOptions:
    run_id: str
    force: bool = False
    only: tuple[str, str, int] | None = None


class RunInterrupted(Exception):
    pass


def _parse_only(value: str | None) -> tuple[str, str, int] | None:
    if not value:
        return None
    parts = value.split(",")
    if len(parts) != 3:
        raise ValueError("--only must be model,case_id,run (e.g. gpt-4o-mini,case-001-clean-refactor,1)")
    return parts[0].strip(), parts[1].strip(), int(parts[2].strip())


def run_evaluation(options: RunOptions) -> RunLedger:
    budget = load_budget_config()
    cap = effective_budget_cap(budget.max_usd, budget.reserve_usd)
    matrix = iter_eval_matrix()
    ensure_run_dirs(options.run_id)
    ledger = load_ledger(options.run_id, calls_planned=len(matrix))
    ledger.calls_planned = len(matrix)

    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is required for live runs.")

    interrupted = False

    def handle_signal(_signum, _frame) -> None:
        nonlocal interrupted
        interrupted = True

    previous_sigint = signal.signal(signal.SIGINT, handle_signal)

    try:
        for model_cfg, case, run in matrix:
            if interrupted:
                ledger.stopped_reason = "interrupted"
                break

            if options.only is not None:
                only_model, only_case, only_run = options.only
                if (model_cfg.id, case.id, run) != (only_model, only_case, only_run):
                    continue

            if result_exists(options.run_id, model_cfg.id, case.id, run) and not options.force:
                continue

            diff = load_case_diff(case)
            from app.review.prompt_builder import build_review_prompt

            prompt = build_review_prompt(diff, case.review_type)
            _, _, upper_cost = estimate_upper_bound_cost(
                model_cfg, prompt, budget.max_output_tokens_assumed
            )
            if would_exceed_budget(ledger.spent_usd, upper_cost, cap):
                ledger.stopped_reason = "budget"
                break

            outcome = call_openai_review(
                run_id=options.run_id,
                model=model_cfg.id,
                case_id=case.id,
                run=run,
                review_type=case.review_type,
                diff=diff,
                api_key=api_key,
            )
            write_result_atomic(outcome.record, options.run_id)
            if outcome.record.error is None or outcome.actual_cost_usd > 0:
                ledger.spent_usd += outcome.actual_cost_usd
            ledger.calls_completed += 1
            save_ledger(ledger)

        if ledger.stopped_reason is None and ledger.calls_completed >= 0:
            completed_files = sum(
                1
                for model_cfg, case, run in matrix
                if result_exists(options.run_id, model_cfg.id, case.id, run)
            )
            if completed_files >= len(matrix):
                ledger.stopped_reason = "completed"

    finally:
        signal.signal(signal.SIGINT, previous_sigint)
        save_ledger(ledger)
        state_path = Path(__file__).resolve().parents[1] / "runs" / options.run_id / "run_state.json"
        state_path.parent.mkdir(parents=True, exist_ok=True)
        state_path.write_text(
            json.dumps(
                {
                    "run_id": options.run_id,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "stopped_reason": ledger.stopped_reason,
                    "calls_completed": ledger.calls_completed,
                },
                indent=2,
            ),
            encoding="utf-8",
        )

    return ledger
