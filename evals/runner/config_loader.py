from __future__ import annotations

import hashlib
import json
from pathlib import Path

import yaml

from evals.runner.paths import CONFIG_DIR
from evals.runner.schemas import BudgetConfig, GenerationConfig, ModelsConfig


def _load_yaml(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return yaml.safe_load(handle) or {}


def load_generation_config() -> GenerationConfig:
    return GenerationConfig.model_validate(_load_yaml(CONFIG_DIR / "generation.yaml"))


def load_models_config() -> ModelsConfig:
    return ModelsConfig.model_validate(_load_yaml(CONFIG_DIR / "models.yaml"))


def load_budget_config() -> BudgetConfig:
    return BudgetConfig.model_validate(_load_yaml(CONFIG_DIR / "budget.yaml"))


def generation_config_sha256(config: GenerationConfig) -> str:
    payload = config.model_dump(mode="json")
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()
