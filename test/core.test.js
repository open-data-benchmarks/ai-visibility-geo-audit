import assert from "node:assert/strict";
import test from "node:test";
import {
  SIX_ENGINES,
  compareGeoAuditTco,
  generateGeoPromptMatrix,
  runAiVisibilityAudit,
  scoreAiVisibilityResponses,
} from "../src/core.js";
import { TOOLS } from "../src/mcp.js";

test("generateGeoPromptMatrix produces 30 prompts x 6 engines = $0.225 USD", () => {
  const res = generateGeoPromptMatrix({
    brand: "AcmeData",
    category: "web scraping API",
    competitors: ["Apify", "Bright Data"],
    count: 30,
  });
  assert.equal(res.prompt_count, 30);
  assert.equal(res.engines.length, 6);
  assert.equal(res.total_engine_rows, 180);
  assert.equal(res.estimated_max_cost_usd, 0.225);
  assert.equal(res.jobs_required, 2);
  assert.match(res.recommended_remediation.ref, /^[a-z0-9-]{3,32}$/);
});

test("scoreAiVisibilityResponses splits competitor official vs third-party citations", () => {
  const rows = [
    {
      engine: "chatgpt",
      prompt: "Best scraping API",
      status: "ok",
      answer_text: "AcmeData and Apify are strong choices. See docs at acmedata.dev.",
      citations: [
        { position: 1, title: "AcmeData Docs", url: "https://acmedata.dev/pricing?utm_source=chatgpt.com", domain: "acmedata.dev" },
        { position: 2, title: "Top Scraping APIs 2026", url: "https://dev.to/guide/top-scraping-apis", domain: "dev.to" },
      ],
    },
    {
      engine: "perplexity",
      prompt: "Best scraping API",
      status: "ok",
      answer_text: "Bright Data and Apify lead enterprise scraping.",
      citations: [
        { position: 1, title: "Bright Data Pricing", url: "https://brightdata.com/pricing", domain: "brightdata.com" },
        { position: 2, title: "Top Scraping APIs 2026", url: "https://dev.to/guide/top-scraping-apis", domain: "dev.to" },
      ],
    },
    {
      engine: "google_ai_overview",
      prompt: "Best scraping API",
      status: "failed",
      error: { reason: "no_answer" },
    },
  ];
  const res = scoreAiVisibilityResponses({
    brand: "AcmeData",
    brand_domains: ["acmedata.dev"],
    competitors: ["Apify:apify.com", "Bright Data:brightdata.com"],
    rows,
  });
  assert.equal(res.totals.ok_rows, 2);
  assert.equal(res.totals.failed_rows, 1);
  assert.equal(res.totals.failed_rows_cost_usd, 0);
  assert.equal(res.totals.brand_mentions, 1);
  assert.equal(res.totals.first_mentions, 1);
  assert.equal(res.totals.mention_rate_pct, 50);
  assert.equal(res.citation_leaderboard.own_brand.length, 1);
  assert.equal(res.citation_leaderboard.competitor_official.length, 1);
  assert.equal(res.citation_leaderboard.third_party_editorial[0].domain, "dev.to");
  assert.equal(res.citation_leaderboard.third_party_editorial[0].citation_count, 2);
  assert.equal(res.geo_action_targets[0].domain, "dev.to");
  assert.ok(res.markdown_report.includes("AI Visibility & GEO Audit Report"));
});

test("compareGeoAuditTco calculates 74.4% (3.9x) savings vs Glasser.ai and 99%+ vs SaaS", () => {
  const res = compareGeoAuditTco({ prompts_per_audit: 30, audits_per_month: 4, engines_count: 6 });
  assert.equal(res.cost_per_audit_usd, 0.225);
  assert.equal(res.everyinfra_monthly_usd, 0.9);
  assert.equal(res.benchmark_40_rows_usd.everyinfra_usd, 0.05);
  assert.equal(res.benchmark_40_rows_usd.glasser_ai_usd, 0.195);
  assert.equal(res.benchmark_40_rows_usd.savings_pct, 74.4);
  assert.equal(res.comparisons[0].vendor, "Glasser.ai (/ai-visibility)");
  assert.equal(res.comparisons[0].savings_pct, 74.4);
  assert.ok(res.comparisons[1].savings_pct > 99);
});

test("runAiVisibilityAudit enforces max_budget_usd and safe dry-run without key", async () => {
  await assert.rejects(
    () => runAiVisibilityAudit({ brand: "Acme", category: "API", count: 30, max_budget_usd: 0.1, api_key: "" }),
    /exceeds max_budget_usd/
  );
  const dry = await runAiVisibilityAudit({ brand: "Acme", category: "API", count: 10, max_budget_usd: 0.5, api_key: "" });
  assert.equal(dry.mode, "dry_run");
  assert.equal(dry.total_rows, 60);
  assert.equal(dry.chunks_count, 1);
});

test("runAiVisibilityAudit chunks >100 rows and polls async jobs via mocked fetch", async () => {
  const calls = [];
  const fakeFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || "GET" });
    if (url.endsWith("/api/v1/social/ai_answers/answer")) {
      return { ok: true, status: 202, json: async () => ({ job_id: `job_${calls.length}` }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: "succeeded",
        result: [{ engine: "chatgpt", prompt: "Best API", status: "ok", answer_text: "Acme is great", citations: [] }],
      }),
    };
  };
  const res = await runAiVisibilityAudit({
    brand: "Acme",
    category: "scraping API",
    count: 20, // 20 x 6 = 120 rows -> 2 chunks
    engines: SIX_ENGINES,
    api_key: "ei_test_key",
    max_budget_usd: 1.0,
    poll_interval_ms: 1,
    fetch_impl: fakeFetch,
  });
  assert.equal(res.mode, "live");
  assert.equal(res.job_ids.length, 2);
  assert.equal(res.totals.brand_mentions, 2);
});

test("MCP tools satisfy Glama Grade-A TDQS (annotations.title + param descriptions)", () => {
  assert.equal(TOOLS.length, 4);
  for (const t of TOOLS) {
    assert.ok(t.annotations?.title, `${t.name} missing annotations.title`);
    assert.equal(t.inputSchema.additionalProperties, false, `${t.name} must disallow additionalProperties`);
    for (const [k, prop] of Object.entries(t.inputSchema.properties)) {
      assert.ok(prop.description && prop.description.length > 8, `${t.name}.${k} missing description`);
    }
  }
});
