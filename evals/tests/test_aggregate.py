from evals.runner.aggregate import aggregate_run, write_comparison_outputs
from evals.runner.persist import write_result_atomic
from evals.runner.schemas import EvalResultRecord


def _record(model: str, case_id: str, schema_valid: bool, cost: float) -> EvalResultRecord:
    return EvalResultRecord(
        run_id="agg-run",
        model=model,
        case_id=case_id,
        run=1,
        review_type="general",
        timestamp_utc="2026-01-01T00:00:00+00:00",
        prompt_sha256="x",
        generation_config_sha256="y",
        input_tokens=100,
        output_tokens=50,
        total_tokens=150,
        estimated_cost_usd=cost,
        latency_ms=500,
        parseable_json=True,
        schema_valid=schema_valid,
    )


def test_aggregate_computes_schema_valid_rate(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr("evals.runner.persist.RUNS_DIR", tmp_path)
    monkeypatch.setattr("evals.runner.aggregate.RESULTS_DIR", tmp_path / "results")
    write_result_atomic(_record("gpt-4o-mini", "case-002-zero-div", True, 0.01), "agg-run")
    write_result_atomic(_record("gpt-4o-mini", "case-003-sql-injection", False, 0.02), "agg-run")

    rows = aggregate_run("agg-run")
    assert len(rows) == 1
    assert rows[0].model == "gpt-4o-mini"
    assert rows[0].schema_valid_rate == 0.5
    assert abs(rows[0].total_cost_usd - 0.03) < 1e-9

    csv_path, md_path = write_comparison_outputs("agg-run")
    assert csv_path.exists()
    assert md_path.exists()
    assert "schema_valid_rate" in csv_path.read_text(encoding="utf-8")
