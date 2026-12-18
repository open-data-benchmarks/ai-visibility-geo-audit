"""CLI entry point for ai-visibility-geo-audit."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from .core import (
    compare_geo_audit_tco,
    generate_geo_prompt_matrix,
    run_ai_visibility_audit,
    score_ai_visibility_responses,
)
from .mcp_server import serve_stdio


def _csv(val: str | None) -> list[str]:
    return [x.strip() for x in (val or "").split(",") if x.strip()]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="ai-visibility-geo-audit", description="Open-source 6-engine GEO / AI Visibility CLI & MCP")
    sub = ap.add_subparsers(dest="cmd")

    sub.add_parser("mcp", help="Start stdio MCP server")

    p_pr = sub.add_parser("prompts", help="Generate buyer-intent GEO prompt matrix")
    p_pr.add_argument("--brand", required=True)
    p_pr.add_argument("--category", required=True)
    p_pr.add_argument("--competitors", default="")
    p_pr.add_argument("--count", type=int, default=30)
    p_pr.add_argument("--country", default="us")

    p_sc = sub.add_parser("score", help="Score AI visibility responses offline")
    p_sc.add_argument("--input", required=True)
    p_sc.add_argument("--brand", required=True)
    p_sc.add_argument("--brand-domains", default="")
    p_sc.add_argument("--competitors", default="")

    p_tco = sub.add_parser("tco", help="Compare USD TCO vs Glasser.ai and GEO SaaS")
    p_tco.add_argument("--prompts", type=int, default=30)
    p_tco.add_argument("--runs", type=int, default=4)
    p_tco.add_argument("--engines", type=int, default=6)

    p_au = sub.add_parser("audit", help="Run live or dry-run 6-engine GEO audit")
    p_au.add_argument("--brand", required=True)
    p_au.add_argument("--category", default="developer tools")
    p_au.add_argument("--brand-domains", default="")
    p_au.add_argument("--competitors", default="")
    p_au.add_argument("--count", type=int, default=30)
    p_au.add_argument("--max-budget", type=float, default=1.0)
    p_au.add_argument("--dry-run", action="store_true")

    args = ap.parse_args(argv)
    if args.cmd == "mcp":
        serve_stdio()
        return 0
    if args.cmd == "prompts":
        print(json.dumps(generate_geo_prompt_matrix(brand=args.brand, category=args.category, competitors=_csv(args.competitors), count=args.count, country=args.country), indent=2))
        return 0
    if args.cmd == "score":
        raw = json.loads(Path(args.input).read_text(encoding="utf-8"))
        rows = raw if isinstance(raw, list) else raw.get("rows") or raw.get("data") or []
        print(json.dumps(score_ai_visibility_responses(brand=args.brand, brand_domains=_csv(args.brand_domains), competitors=_csv(args.competitors), rows=rows), indent=2))
        return 0
    if args.cmd == "tco":
        print(json.dumps(compare_geo_audit_tco(prompts_per_audit=args.prompts, audits_per_month=args.runs, engines_count=args.engines), indent=2))
        return 0
    if args.cmd == "audit":
        print(json.dumps(run_ai_visibility_audit(brand=args.brand, brand_domains=_csv(args.brand_domains), category=args.category, competitors=_csv(args.competitors), count=args.count, max_budget_usd=args.max_budget, dry_run=args.dry_run), indent=2))
        return 0
    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
