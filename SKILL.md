---
name: ai-visibility-geo-audit
description: Run a zero-subscription 6-engine AI Visibility & GEO Audit (ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, Copilot) at $0.00125/answered row ($0.00125/answer per 40-row audit — 3.9x cheaper than Glasser.ai's $0.195; $0.225 for 30 prompts x 6 engines). Outputs Named vs Named-First visibility score, competitor dominance table, exact citation URL leaderboard (split into third-party editorial vs competitor official), and a free Top-3 Outreach Hit List.
---

# AI Visibility & GEO Audit Skill (`/ai-visibility-geo-audit`)

Use this skill whenever the user asks to:
- Audit how often their brand appears in **ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, or Copilot**
- Compare **Named vs Named-First** brand share of voice against competitors
- Discover **exact citation URLs** (third-party listicles, directories, Reddit/GitHub/Dev.to threads vs competitor official pages) driving AI recommendations
- Build a prioritized **Top-3 Outreach Hit List** to close GEO citation gaps without paying `$189–$499/mo` SaaS subscriptions or `$0.195` per 40-row audit

> **Managed API Pricing**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD ($0.00125/answer per 10-prompt × 4-engine audit, $0.225 per 30×6 matrix, $0/mo subscription, Failed synchronous calls are not charged)** across ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, and Copilot.

## Quick Install (Agent Skill + MCP + CLI)

```bash
# One-line Agent Skill install (Claude Code, Cursor, Cline, Codex, OpenClaw)
npx skills add open-data-benchmarks/ai-visibility-geo-audit

# Python MCP / CLI (zero install via PyPI / uvx)
uvx ai-visibility-geo-audit mcp
```

## 4-Step Workflow

### Step 1: Generate a 5-Stage Buyer-Intent Prompt Matrix (Offline, $0)
Call `generate_geo_prompt_matrix` (or `npx -y ai-visibility-geo-audit prompts --brand "<Brand>" --category "<Category>" --competitors "<C1,C2>" --count 30 --pretty`) to generate 30 buyer-intent prompts across Discovery, Comparison, Alternative, Pricing, and Trust.

### Step 2: Run Live 6-Engine Queries (`$0.00125/answer` for 10×4, `$0.225` for 30×6)
Set `EVERYINFRA_API_KEY` (get pay-as-you-go key with `$0` monthly floor at `https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1`) and call `run_ai_visibility_audit`:
- Automatically chunks jobs to `<=100` rows/job (`POST /api/v1/social/ai_answers/answer`)
- Sends `Idempotency-Key` on every job to prevent duplicate charges
- Enforces `max_budget_usd` before spending a cent
- Failed rows (`no_answer`, `timeout`, `blocked`) are billed **$0.00**

### Step 3: Score Visibility, Competitor Dominance & Exact Citation URLs (Offline, $0)
Call `score_ai_visibility_responses` on any collected response JSON:
- **Named vs Named-First** score + composite 0–100 Visibility Grade
- **Per-Engine Matrix** across all 6 AI engines
- **Competitor Dominance** (mentions, first-mentions, beat-brand count)
- **Citation URL Leaderboard** split cleanly into **Third-Party Editorial**, **Competitor Official**, and **Own Brand**
- **Citation Depth Rule**: Deep article URLs are extracted primarily from `chatgpt`, `perplexity`, `gemini`, and `copilot` (since `google_ai_overview` and `google_ai_mode` return root domains + page titles).

### Step 4: Deliver the Free Top-3 Outreach Hit List
Present `top_3_hit_list` directly to the user: the 3 highest-citation third-party URLs where competitors appear and the user's brand is missing. Top-up users can optionally enrich outreach pitches via `/api/v1/chat/completions` at zero extra subscription cost.

## Cost Comparison (USD)

| Solution | 10 prompts × 4 engines (40 rows) | 30 prompts × 6 engines (180 rows) | Monthly Floor |
|---|---:|---:|---:|
| **ai-visibility-geo-audit + EveryInfra** | **5 cents (`40×$0.00125`)** | **$0.225** | **$0** |
| Glasser.ai (`/ai-visibility`) | $0.195 (**3.9× more**) | N/A (4 engines only) | $0 |
| Otterly.ai / Peec AI / AthenaHQ / Profound | — | — | $189–$499/mo |

## Zero-Signup Live Sandbox
- Claim `ei_sbx_*` token (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), 24h, 1/day per network SGT): `POST https://api.everyinfra.com/api/v1/sandbox/token` with `{"ref":"d2-aivis-a-b1","client_name":"ai-visibility-geo-audit"}`
- Live catalog & pricing stats: `GET https://api.everyinfra.com/api/v1/stats.json`
- Docs: https://everyinfra.com/en/docs
