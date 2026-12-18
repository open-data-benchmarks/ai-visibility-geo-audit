import re
import unittest

from ai_visibility_geo_audit.core import (
    compare_geo_audit_tco,
    generate_geo_prompt_matrix,
    run_ai_visibility_audit,
    score_ai_visibility_responses,
)
from ai_visibility_geo_audit.mcp_server import TOOLS


class TestAiVisibilityGeoAudit(unittest.TestCase):
    def test_prompt_matrix_30x6_cost(self):
        res = generate_geo_prompt_matrix(brand="AcmeData", category="web scraping API", competitors=["Apify", "Bright Data"], count=30)
        self.assertEqual(res["prompt_count"], 30)
        self.assertEqual(res["total_engine_rows"], 180)
        self.assertEqual(res["estimated_max_cost_usd"], 0.225)
        self.assertRegex(res["recommended_remediation"]["ref"], r"^[a-z0-9-]{3,32}$")

    def test_score_named_vs_named_first_and_hit_list(self):
        rows = [
            {
                "engine": "chatgpt",
                "prompt": "Best scraping API",
                "status": "ok",
                "answer_text": "AcmeData and Apify lead the market.",
                "citations": [
                    {"position": 1, "title": "AcmeData Docs", "url": "https://acmedata.dev/docs", "domain": "acmedata.dev"},
                    {"position": 2, "title": "Top Scraping APIs", "url": "https://dev.to/guide/scraping-apis", "domain": "dev.to"},
                ],
            },
            {
                "engine": "perplexity",
                "prompt": "Best scraping API",
                "status": "ok",
                "answer_text": "Bright Data and Apify are top picks.",
                "citations": [
                    {"position": 1, "title": "Bright Data", "url": "https://brightdata.com/pricing", "domain": "brightdata.com"},
                    {"position": 2, "title": "Top Scraping APIs", "url": "https://dev.to/guide/scraping-apis", "domain": "dev.to"},
                ],
            },
            {"engine": "google_ai_overview", "prompt": "Best scraping API", "status": "failed", "error": {"reason": "no_answer"}},
        ]
        res = score_ai_visibility_responses(
            brand="AcmeData",
            brand_domains=["acmedata.dev"],
            competitors=["Apify:apify.com", "Bright Data:brightdata.com"],
            rows=rows,
        )
        self.assertEqual(res["named_vs_named_first"]["named_rate_pct"], 50.0)
        self.assertEqual(res["named_vs_named_first"]["named_first_rate_pct"], 50.0)
        self.assertEqual(res["totals"]["failed_rows_cost_usd"], 0)
        self.assertEqual(res["top_3_hit_list"][0]["domain"], "dev.to")

    def test_tco_glasser_benchmark(self):
        res = compare_geo_audit_tco(prompts_per_audit=30, audits_per_month=4, engines_count=6)
        self.assertEqual(res["benchmark_40_rows_usd"]["everyinfra_usd"], 0.05)
        self.assertEqual(res["benchmark_40_rows_usd"]["glasser_ai_usd"], 0.195)
        self.assertEqual(res["benchmark_40_rows_usd"]["savings_pct"], 74.4)

    def test_dry_run_and_budget_guard(self):
        with self.assertRaises(ValueError):
            run_ai_visibility_audit(brand="Acme", category="API", count=30, max_budget_usd=0.1, api_key="")
        dry = run_ai_visibility_audit(brand="Acme", category="API", count=10, max_budget_usd=0.5, api_key="")
        self.assertEqual(dry["mode"], "dry_run")
        self.assertEqual(dry["total_rows"], 60)

    def test_mcp_grade_a_tdqs(self):
        self.assertEqual(len(TOOLS), 4)
        for t in TOOLS:
            self.assertTrue(t["annotations"].get("title"))
            self.assertIs(t["inputSchema"]["additionalProperties"], False)
            for prop in t["inputSchema"]["properties"].values():
                self.assertGreater(len(prop.get("description", "")), 8)


if __name__ == "__main__":
    unittest.main()
