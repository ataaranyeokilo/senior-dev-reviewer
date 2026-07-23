from __future__ import annotations

from pathlib import Path

import yaml

from evals.runner.paths import CASES_DIR
from evals.runner.schemas import EvalCase, CaseManifest


def load_manifest() -> CaseManifest:
    manifest_path = CASES_DIR / "manifest.yaml"
    with manifest_path.open(encoding="utf-8") as handle:
        data = yaml.safe_load(handle) or {}
    return CaseManifest.model_validate(data)


def load_case(case_id: str) -> EvalCase:
    case_dir = CASES_DIR / case_id
    case_path = case_dir / "case.yaml"
    with case_path.open(encoding="utf-8") as handle:
        data = yaml.safe_load(handle) or {}
    case = EvalCase.model_validate(data)
    if case.id != case_id:
        raise ValueError(f"Case id mismatch: manifest {case_id!r} vs case.yaml {case.id!r}")
    return case


def load_case_diff(case: EvalCase) -> str:
    diff_path = CASES_DIR / case.id / case.diff_file
    return diff_path.read_text(encoding="utf-8")


def load_all_cases() -> list[EvalCase]:
    manifest = load_manifest()
    return [load_case(entry.id) for entry in manifest.cases]
