"""Minimal stdio MCP server (Python) with 4 Grade-A tools."""

from __future__ import annotations

import json
import sys
from typing import Any

from .core import (
    SIX_ENGINES,
    compare_geo_audit_tco,
    generate_geo_prompt_matrix,
    run_ai_visibility_audit,
    score_ai_visibility_responses,
)

TOOLS = [
    {
        "name": "generate_geo_prompt_matrix",
        "title": "Generate GEO Prompt Matrix",
        "description": "Generate a 5-stage buyer-intent prompt pack across 6 AI engines and estimate exact USD API cost offline (zero API key required).",
        "annotations": {"title": "Generate GEO Prompt Matrix", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "required": ["brand", "category"],
            "properties": {
                "brand": {"type": "string", "description": "Target brand or product name to audit."},
                "category": {"type": "string", "description": "Product category buyers search for."},
                "competitors": {"type": "array", "items": {"type": "string"}, "description": "Competitor brand names to benchmark."},
                "target_audience": {"type": "string", "description": "Buyer persona (default: 'engineering teams')."},
                "country": {"type": "string", "description": "Two-letter country code (default: 'us')."},
                "language": {"type": "string", "description": "Language code (default: 'en')."},
                "engines": {"type": "array", "items": {"type": "string", "enum": list(SIX_ENGINES)}, "description": "Subset of the 6 AI engines."},
                "count": {"type": "integer", "minimum": 5, "maximum": 60, "description": "Number of prompts to generate (default: 30)."},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"], "description": "Optional experiment arm variant."},
            },
        },
    },
    {
        "name": "score_ai_visibility_responses",
        "title": "Score AI Visibility & Citations",
        "description": "Score multi-engine AI responses offline: Named vs Named-First visibility score, competitor dominance, exact citation URL leaderboard & free Top-3 Hit List.",
        "annotations": {"title": "Score AI Visibility & Citations", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "required": ["brand", "rows"],
            "properties": {
                "brand": {"type": "string", "description": "Target brand name to score."},
                "brand_domains": {"type": "array", "items": {"type": "string"}, "description": "Owned brand domains for own-site citation matching."},
                "competitors": {"type": "array", "items": {"type": "string"}, "description": "Competitors as 'Name:domain.com' or 'Name'."},
                "rows": {"type": "array", "items": {"type": "object"}, "description": "Array of AI answer rows."},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"], "description": "Optional experiment arm variant."},
            },
        },
    },
    {
        "name": "compare_geo_audit_tco",
        "title": "Compare GEO Audit USD TCO",
        "description": "Compare pay-as-you-go 6-engine GEO audit USD spend ($0.00125/answer vs $0.195 on Glasser.ai, 3.9x cheaper) versus $189-$499/mo GEO SaaS tools.",
        "annotations": {"title": "Compare GEO Audit USD TCO", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "prompts_per_audit": {"type": "integer", "minimum": 1, "description": "Prompts per audit run (default: 30)."},
                "audits_per_month": {"type": "integer", "minimum": 1, "description": "Audit runs per month (default: 4)."},
                "engines_count": {"type": "integer", "minimum": 1, "maximum": 6, "description": "AI engines per prompt (default: 6)."},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"], "description": "Optional experiment arm variant."},
            },
        },
    },
    {
        "name": "run_ai_visibility_audit",
        "title": "Run Live 6-Engine GEO Audit",
        "description": "Execute a live 6-engine AI visibility audit via EveryInfra /api/v1/social/ai_answers/answer with auto-chunking and hard max_budget_usd guard.",
        "annotations": {"title": "Run Live 6-Engine GEO Audit", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": False, "openWorldHint": True},
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "required": ["brand"],
            "properties": {
                "brand": {"type": "string", "description": "Target brand name to audit."},
                "brand_domains": {"type": "array", "items": {"type": "string"}, "description": "Owned brand domains."},
                "category": {"type": "string", "description": "Product category for auto-generated prompts."},
                "competitors": {"type": "array", "items": {"type": "string"}, "description": "Competitors as 'Name:domain.com' or 'Name'."},
                "prompts": {"type": "array", "items": {"type": "string"}, "description": "Optional custom prompts."},
                "engines": {"type": "array", "items": {"type": "string", "enum": list(SIX_ENGINES)}, "description": "AI engines to query."},
                "country": {"type": "string", "description": "Two-letter country code (default: 'us')."},
                "language": {"type": "string", "description": "Language code (default: 'en')."},
                "count": {"type": "integer", "minimum": 5, "maximum": 60, "description": "Auto-generated prompt count (default: 30)."},
                "max_budget_usd": {"type": "number", "minimum": 0.01, "description": "Hard USD spending cap guard (default: 1.0)."},
                "dry_run": {"type": "boolean", "description": "Return execution plan without calling API."},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"], "description": "Optional experiment arm variant."},
            },
        },
    },
]


def _dispatch(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "generate_geo_prompt_matrix":
        return generate_geo_prompt_matrix(**args)
    if name == "score_ai_visibility_responses":
        return score_ai_visibility_responses(**args)
    if name == "compare_geo_audit_tco":
        return compare_geo_audit_tco(**args)
    if name == "run_ai_visibility_audit":
        return run_ai_visibility_audit(**args)
    raise ValueError(f"Unknown tool: {name}")


def serve_stdio() -> None:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except Exception:
            continue
        mid = msg.get("id")
        method = msg.get("method")
        if method == "notifications/initialized":
            continue
        try:
            if method == "initialize":
                resp = {
                    "jsonrpc": "2.0",
                    "id": mid,
                    "result": {
                        "protocolVersion": "2024-11-05",
                        "capabilities": {"tools": {"listChanged": False}},
                        "serverInfo": {"name": "ai-visibility-geo-audit", "version": "0.1.0"},
                    },
                }
            elif method == "tools/list":
                resp = {"jsonrpc": "2.0", "id": mid, "result": {"tools": TOOLS}}
            elif method == "tools/call":
                params = msg.get("params") or {}
                out = _dispatch(params.get("name", ""), params.get("arguments") or {})
                resp = {"jsonrpc": "2.0", "id": mid, "result": {"content": [{"type": "text", "text": json.dumps(out, indent=2)}]}}
            elif method == "ping":
                resp = {"jsonrpc": "2.0", "id": mid, "result": {}}
            elif mid is not None:
                resp = {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Method not found: {method}"}}
            else:
                continue
        except Exception as exc:
            resp = {"jsonrpc": "2.0", "id": mid, "result": {"isError": True, "content": [{"type": "text", "text": json.dumps({"error": str(exc)})}]}}
        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()
