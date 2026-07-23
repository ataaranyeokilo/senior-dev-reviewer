import json

from evals.runner.persist import (
    load_ledger,
    load_result,
    result_exists,
    save_ledger,
    write_result_atomic,
)
from evals.runner.schemas import EvalResultRecord, RunLedger


def test_atomic_write_and_load_result(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr("evals.runner.persist.RUNS_DIR", tmp_path)
    record = EvalResultRecord(
        run_id="test-run",
        model="gpt-4o-mini",
        case_id="case-001-clean-refactor",
        run=1,
        review_type="readability",
        timestamp_utc="2026-01-01T00:00:00+00:00",
        prompt_sha256="abc",
        generation_config_sha256="def",
        input_tokens=10,
        output_tokens=5,
        total_tokens=15,
        estimated_cost_usd=0.001,
        parseable_json=True,
        schema_valid=True,
    )
    path = write_result_atomic(record, "test-run")
    assert path.exists()
    loaded = load_result(path)
    assert loaded.model == "gpt-4o-mini"
    assert result_exists("test-run", "gpt-4o-mini", "case-001-clean-refactor", 1)


def test_ledger_round_trip(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr("evals.runner.persist.RUNS_DIR", tmp_path)
    ledger = RunLedger(run_id="ledger-run", spent_usd=1.25, calls_completed=3, calls_planned=50)
    save_ledger(ledger)
    loaded = load_ledger("ledger-run")
    assert loaded.spent_usd == 1.25
    assert loaded.calls_completed == 3
