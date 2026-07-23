from evals.runner.persist import write_result_atomic
from evals.runner.run_eval import RunOptions, run_evaluation
from evals.runner.schemas import EvalResultRecord


def _minimal_record(**overrides) -> EvalResultRecord:
    base = dict(
        run_id="skip-run",
        model="gpt-4o-mini",
        case_id="case-001-clean-refactor",
        run=1,
        review_type="readability",
        timestamp_utc="2026-01-01T00:00:00+00:00",
        prompt_sha256="x",
        generation_config_sha256="y",
        input_tokens=1,
        output_tokens=1,
        total_tokens=2,
        estimated_cost_usd=0.0,
        parseable_json=True,
        schema_valid=True,
    )
    base.update(overrides)
    return EvalResultRecord(**base)


def test_run_skips_existing_cells(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr("evals.runner.persist.RUNS_DIR", tmp_path)
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    write_result_atomic(_minimal_record(), "skip-run")

    call_count = {"n": 0}

    def fake_call(**kwargs):
        call_count["n"] += 1
        raise AssertionError("should not call API for completed cell")

    monkeypatch.setattr("evals.runner.run_eval.call_openai_review", fake_call)
    ledger = run_evaluation(
        RunOptions(
            run_id="skip-run",
            only=("gpt-4o-mini", "case-001-clean-refactor", 1),
        )
    )
    assert call_count["n"] == 0
    assert ledger.calls_completed == 0


def test_run_stops_when_budget_would_be_exceeded(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr("evals.runner.persist.RUNS_DIR", tmp_path)
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("evals.runner.run_eval.would_exceed_budget", lambda *args, **kwargs: True)

    call_count = {"n": 0}

    def fake_call(**kwargs):
        call_count["n"] += 1
        raise AssertionError("should not call API when budget blocks")

    monkeypatch.setattr("evals.runner.run_eval.call_openai_review", fake_call)
    ledger = run_evaluation(RunOptions(run_id="budget-run", force=True))
    assert ledger.stopped_reason == "budget"
    assert call_count["n"] == 0
