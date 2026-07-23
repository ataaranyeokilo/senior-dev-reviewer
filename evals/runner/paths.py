from pathlib import Path

EVALS_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = EVALS_ROOT.parent
BACKEND_ROOT = REPO_ROOT / "backend"
CONFIG_DIR = EVALS_ROOT / "config"
CASES_DIR = EVALS_ROOT / "cases"
RUNS_DIR = EVALS_ROOT / "runs"
RESULTS_DIR = EVALS_ROOT / "results"
SCORING_DIR = EVALS_ROOT / "scoring"
