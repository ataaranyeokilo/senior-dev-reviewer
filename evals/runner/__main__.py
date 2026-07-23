from __future__ import annotations

import argparse
import sys
from datetime import datetime, timezone

from evals.runner.aggregate import write_comparison_outputs
from evals.runner.dry_run import build_dry_run_summary, format_dry_run_table
from evals.runner.run_eval import RunOptions, _parse_only, run_evaluation


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Senior Dev Reviewer model evaluation runner")
    sub = parser.add_subparsers(dest="command", required=True)

    dry = sub.add_parser("dry-run", help="Estimate tokens and cost without API calls")
    dry.add_argument("--run-id", default=_default_run_id())

    live = sub.add_parser("run", help="Execute live OpenAI evaluation run")
    live.add_argument("--run-id", default=_default_run_id())
    live.add_argument("--force", action="store_true", help="Overwrite existing result cells")
    live.add_argument(
        "--only",
        help="Run a single cell: model,case_id,run",
    )

    agg = sub.add_parser("aggregate", help="Aggregate raw results into comparison CSV/Markdown")
    agg.add_argument("--run-id", required=True)
    agg.add_argument(
        "--scores",
        help="Path to scores.yaml (default: evals/scoring/scores.yaml)",
    )

    args = parser.parse_args(argv)

    if args.command == "dry-run":
        summary = build_dry_run_summary(args.run_id)
        print(format_dry_run_table(summary))
        return 0

    if args.command == "run":
        only = _parse_only(args.only)
        ledger = run_evaluation(
            RunOptions(run_id=args.run_id, force=args.force, only=only)
        )
        print(
            f"Run {args.run_id}: spent=${ledger.spent_usd:.4f}, "
            f"calls={ledger.calls_completed}, stopped={ledger.stopped_reason}"
        )
        return 0

    if args.command == "aggregate":
        from pathlib import Path

        scores = Path(args.scores) if args.scores else None
        csv_path, md_path = write_comparison_outputs(args.run_id, scores)
        print(f"Wrote {csv_path}")
        print(f"Wrote {md_path}")
        return 0

    return 1


def _default_run_id() -> str:
    return datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


if __name__ == "__main__":
    sys.exit(main())
