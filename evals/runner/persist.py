from __future__ import annotations

import json
import os
from pathlib import Path

from evals.runner.paths import RUNS_DIR
from evals.runner.schemas import EvalResultRecord, RunLedger


def run_dir(run_id: str) -> Path:
    return RUNS_DIR / run_id


def raw_dir(run_id: str) -> Path:
    return run_dir(run_id) / "raw"


def result_filename(model: str, case_id: str, run: int) -> str:
    model_slug = model.replace(".", "-").replace("/", "-")
    return f"{model_slug}__{case_id}__run{run:02d}.json"


def result_path(run_id: str, model: str, case_id: str, run: int) -> Path:
    return raw_dir(run_id) / result_filename(model, case_id, run)


def ledger_path(run_id: str) -> Path:
    return run_dir(run_id) / "ledger.json"


def run_state_path(run_id: str) -> Path:
    return run_dir(run_id) / "run_state.json"


def ensure_run_dirs(run_id: str) -> None:
    raw_dir(run_id).mkdir(parents=True, exist_ok=True)


def load_ledger(run_id: str, calls_planned: int = 0) -> RunLedger:
    path = ledger_path(run_id)
    if not path.exists():
        return RunLedger(run_id=run_id, calls_planned=calls_planned)
    with path.open(encoding="utf-8") as handle:
        return RunLedger.model_validate(json.load(handle))


def save_ledger(ledger: RunLedger) -> None:
    path = ledger_path(ledger.run_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(ledger.model_dump_json(indent=2), encoding="utf-8")
    os.replace(tmp, path)


def write_result_atomic(record: EvalResultRecord, run_id: str) -> Path:
    ensure_run_dirs(run_id)
    path = result_path(run_id, record.model, record.case_id, record.run)
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(record.model_dump_json(indent=2), encoding="utf-8")
    os.replace(tmp, path)
    return path


def result_exists(run_id: str, model: str, case_id: str, run: int) -> bool:
    return result_path(run_id, model, case_id, run).exists()


def load_result(path: Path) -> EvalResultRecord:
    with path.open(encoding="utf-8") as handle:
        return EvalResultRecord.model_validate(json.load(handle))


def list_raw_results(run_id: str) -> list[Path]:
    directory = raw_dir(run_id)
    if not directory.exists():
        return []
    return sorted(directory.glob("*.json"))
