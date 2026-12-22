# ai-visibility-geo-audit

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit)
[![PyPI version](https://img.shields.io/pypi/v/ai-visibility-geo-audit)](https://pypi.org/project/ai-visibility-geo-audit/)
[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-npx%20skills%20add-38BDF8.svg)](#2-one-line-agent-skill-claude-code--cursor--cline--codex--openclaw)
[![CI](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)

<!-- direct-app-cta -->
> **Get an API key in 1 click (`$0/mo`, per-key caps & transparent pay-as-you-go)**: **[Open Dashboard (`/app`)](https://everyinfra.com/app?ref=d2-aivis-app-b1&ui_locales=en)** · Or test immediately with **30 free calls / 5 US cents** zero-signup sandbox (`POST /api/v1/sandbox/token`, no card required).

**Open-source, zero-subscription GEO / AI Visibility audit MCP server, CLI & Agent Skill** across all **6 AI search engines** (**ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, Copilot**).

- **3.9× cheaper than Glasser.ai**: Run 10 prompts × 4 engines (40 rows) for **$0.05 USD** vs **$0.195** (`-74.4%`), or a full **30 prompts × 6 engines (180 rows) for $0.225 USD** — `$0` monthly floor, failed rows (`no_answer` / `timeout`) never billed.
- **`Named` vs `Named First` Scoring**: Measures not just whether AI mentions your brand, but how often you win the **#1 recommendation slot** versus competitors.
- **Exact Citation URL Leaderboard + Free Top-3 Outreach Hit List**: Splits cited sources into **Third-Party Editorial / Directories** vs **Competitor Official Pages** vs **Own Brand** (extracting deep article URLs primarily from `chatgpt`, `perplexity`, `gemini`, and `copilot`, while cleanly tracking root-domain + title mentions from `google_ai_overview` and `google_ai_mode`).

> **Managed API Pricing**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD ($0.05 per 10-prompt × 4-engine audit, $0.225 per 30×6 matrix, $0/mo subscription, failed rows $0)** across ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, and Copilot.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/hero-demo.gif" alt="ai-visibility-geo-audit live 6-engine GEO audit demo" width="820" />
</p>

## Why Pay $189–$499/mo or $0.195/audit?

| Solution | 10 prompts × 4 engines (40 rows) | 30 prompts × 6 engines (180 rows) | AI Engines Covered | Monthly Floor |
|---|---:|---:|---|---:|
| **`ai-visibility-geo-audit` + EveryInfra** | **$0.05** | **$0.225** | **All 6** (ChatGPT, Perplexity, Gemini, AI Overview, AI Mode, Copilot) | **$0** |
| Glasser.ai (`/ai-visibility`) | $0.195 (**3.9× more**) | N/A | 4 engines | $0 |
| Otterly.ai / Peec AI / AthenaHQ / Profound | — | — | 2–5 engines | $189–$499/mo |

> Topped-up accounts can also use `/api/v1/chat/completions` to expand the free Top-3 Outreach Hit List into custom pitch drafts with zero extra subscription fee.

## Quick Install (MCP · CLI · Claude Code Skill)

### 1. Claude Code / Cursor / Cline / Windsurf (MCP Server via `uvx`)
```bash
# Claude Code (1-line zero-install via uvx / PyPI)
claude mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp

# Codex CLI
codex mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
```

```json
{
  "mcpServers": {
    "ai-visibility-geo-audit": {
      "command": "uvx",
      "args": ["ai-visibility-geo-audit", "mcp"],
      "env": {
        "EVERYINFRA_API_KEY": "optional_only_for_live_6_engine_runs"
      }
    }
  }
}
```

### 2. One-Line Agent Skill (Claude Code / Cursor / Cline / Codex / OpenClaw)
```bash
npx skills add open-data-benchmarks/ai-visibility-geo-audit
```
Or copy [`SKILL.md`](./SKILL.md) directly into `~/.claude/skills/ai-visibility-geo-audit/SKILL.md` to trigger `/ai-visibility-geo-audit`.

### 3. CLI (`uvx` / `pip` or local Node.js)
```bash
# 100% offline, zero API key: generate 30 buyer-intent prompts + exact 6-engine USD estimate
uvx ai-visibility-geo-audit prompts --brand "AcmeData" --category "web scraping API" --competitors "Apify,Bright Data" --count 30 --pretty

# 100% offline: compare USD TCO vs Glasser.ai ($0.05 vs $0.195) and $189-$499/mo GEO SaaS
uvx ai-visibility-geo-audit tco --prompts 30 --runs 4 --engines 6 --pretty

# 100% offline: score any saved AI answers JSON (Named vs Named-First + Citation Leaderboard + Top-3 Hit List)
uvx ai-visibility-geo-audit score --input ./responses.json --brand "AcmeData" --brand-domains "acmedata.dev" --competitors "Apify:apify.com,Bright Data:brightdata.com" --pretty

# Live 6-engine audit (auto-chunks <=100 rows/job + Idempotency-Key + hard max_budget_usd cap)
EVERYINFRA_API_KEY=your_key uvx ai-visibility-geo-audit audit --brand "AcmeData" --category "web scraping API" --competitors "Apify:apify.com,Bright Data:brightdata.com" --count 30 --max-budget 0.50 --markdown
```

## Try Asking Your AI Agent (Zero Config)

- *"Generate a 30-prompt buyer-intent GEO matrix for our product AcmeData vs Apify and Bright Data, and tell me the exact 6-engine cost."*
- *"Compare the monthly USD cost of running weekly 30-prompt 6-engine AI visibility audits versus Glasser.ai, Otterly.ai, and Profound."*
- *"Score these ChatGPT and Perplexity answers for AcmeData, split citations into third-party listicles vs competitor official docs, and give me our Top-3 Outreach Hit List."*

## MCP Tools (4 Grade-A Tools)

| Tool | Offline / Live | What It Does |
|---|---|---|
| `generate_geo_prompt_matrix` | Offline ($0) | Generates 5–60 buyer-intent prompts across Discovery, Comparison, Alternative, Pricing & Trust + exact 6-engine USD estimate |
| `score_ai_visibility_responses` | Offline ($0) | Computes Visibility Score (0–100), `Named vs Named First`, Competitor Dominance, Third-Party vs Competitor Citation URL Leaderboard & Free Top-3 Hit List |
| `compare_geo_audit_tco` | Offline ($0) | Benchmarks pay-as-you-go `$0.00125/row` (`$0.05` vs `$0.195` on Glasser.ai) against monthly GEO SaaS plans |
| `run_ai_visibility_audit` | Live (optional key) | Runs live 6-engine `POST /api/v1/social/ai_answers/answer` jobs with `<=100`-row auto-chunking, `Idempotency-Key`, and `max_budget_usd` guard |

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, `30` sync calls or `$0.05` USD max, `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
> Note: Sandbox tokens cover synchronous single-target data endpoints priced `<= $0.006/call` (6-engine `ai_answers` uses a standard pay-as-you-go API key at `$0.05` per 40 rows).

```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-aivis-a-b1","client_name":"ai-visibility-geo-audit"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"youtube","action":"transcript","params":{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/app?ref=d2-aivis-a-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-aivis-a-b1&ui_locales=en)

## Architecture (Zero-Key Scorer + 6-Engine Live Runner)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/architecture.svg" alt="ai-visibility-geo-audit architecture" width="880" />
</p>

## Security & Privacy
See [SECURITY.md](./SECURITY.md). Offline tools never touch the network; live runs require explicit `EVERYINFRA_API_KEY` and enforce `max_budget_usd` before spending. Get a pay-as-you-go key (`$0` monthly floor, 422 validation errors & empty sync results `$0`): [everyinfra.com/en/ai-answers-api](https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1).

## License
MIT

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**145 platforms · 1,274 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-aivis-g1-b2&ui_locales=en)):

- [AI Search Citations Across 6 Engines: 100-Prompt Empirical Study](https://everyinfra.com/en/blog/ai-search-citations-6-engines-100-prompts-study?ref=d2-aivis-g1-b2)
- [Profound AI, Peec & Otterly Alternatives for API Monitoring](https://everyinfra.com/en/blog/profound-ai-peec-otterly-alternatives-api-monitoring?ref=d2-aivis-g1-b2)
- [GEO AI Visibility Monitoring: 20 Prompts Daily Cost & Architecture](https://everyinfra.com/en/blog/geo-ai-visibility-monitoring-20-prompts-daily?ref=d2-aivis-g1-b2)
- [GEO Service Provider Reporting Metrics & Free Checker Guide](https://everyinfra.com/en/blog/geo-service-provider-reporting-metrics-free-checker?ref=d2-aivis-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/ai-visibility-geo-audit -->
