# Security Policy

## Local-First & Zero-Telemetry Guarantee
- `generate_geo_prompt_matrix`, `score_ai_visibility_responses`, and `compare_geo_audit_tco` run **100% offline** with zero network calls and zero API keys.
- `run_ai_visibility_audit` only contacts `https://api.everyinfra.com` (or your configured `EVERYINFRA_API_BASE`) when `EVERYINFRA_API_KEY` is explicitly provided and `dry_run` is false.
- A hard `max_budget_usd` guard (default `$1.00 USD`) blocks accidental overspend before any API job is submitted.
- Zero telemetry, zero analytics beacons, zero credential logging.

## Reporting a Vulnerability
Please open a GitHub Security Advisory on `open-data-benchmarks/ai-visibility-geo-audit`.
