"""Core zero-dependency GEO / AI Visibility audit engine (Python parity with Node.js)."""

from __future__ import annotations

import hashlib
import json
import math
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

SIX_ENGINES = (
    "chatgpt",
    "perplexity",
    "gemini",
    "google_ai_overview",
    "google_ai_mode",
    "copilot",
)
FULL_URL_CITATION_ENGINES = ("chatgpt", "perplexity", "gemini", "copilot")
ROOT_DOMAIN_ONLY_ENGINES = ("google_ai_overview", "google_ai_mode")

UNIT_PRICE_USD = 0.00125  # $1.25 / 1,000 answered rows; Failed synchronous calls are not charged
GLASSER_UNIT_PRICE_USD = 0.195 / 40.0  # $0.004875/row ($0.195 for 10x4)
MAX_ROWS_PER_JOB = 100
DEFAULT_API_BASE = "https://api.everyinfra.com"

SAAS_BENCHMARKS = [
    {"vendor": "Glasser.ai (/ai-visibility)", "pricing_model": "per_row", "unit_usd": GLASSER_UNIT_PRICE_USD, "note": "4 engines only ($0.195 per 10x4 audit = 3.9x higher per row)"},
    {"vendor": "Otterly.ai (Standard)", "pricing_model": "monthly", "monthly_usd": 189.0, "note": "Fixed monthly tier; limited engine coverage"},
    {"vendor": "Peec AI (Pro)", "pricing_model": "monthly", "monthly_usd": 199.0, "note": "Monthly subscription lock-in"},
    {"vendor": "AthenaHQ (Growth)", "pricing_model": "monthly", "monthly_usd": 295.0, "note": "Monthly seat + prompt quota"},
    {"vendor": "Profound (Starter/Growth)", "pricing_model": "monthly", "monthly_usd": 499.0, "note": "Enterprise annual/monthly contract"},
]

ARM_COPY = {
    "a": {
        "cohort": "d2-mix-a-b1",
        "ref": "d2-aivis-a-b1",
        "pitch": "Run 10 prompts x 4 engines for $0.00125/answer vs $0.195 on Glasser.ai (3.9x cheaper), or 30 prompts x 6 engines for $0.225 USD ($0 monthly fee, Failed synchronous calls are not charged).",
    },
    "b": {
        "cohort": "d2-mix-b-b1",
        "ref": "d2-aivis-b-b1",
        "pitch": "Replace $189-$499/mo GEO SaaS and 3.9x pricier per-audit skills with one pay-as-you-go 6-engine API.",
    },
    "c": {
        "cohort": "d2-mix-c-b1",
        "ref": "d2-aivis-c-b1",
        "pitch": "Get Named vs Named-First scores, exact deep-URL citations from ChatGPT/Perplexity/Gemini/Copilot, and a free Top-3 Outreach Hit List.",
    },
    "d": {
        "cohort": "d2-mix-d-b1",
        "ref": "d2-aivis-d-b1",
        "pitch": "74.4% cheaper than Glasser.ai ($0.00125/answer vs $0.195 per 40 rows) and 99%+ cheaper than $189-$499/mo trackers.",
    },
}


def normalize_domain(value: str | None) -> str:
    if not value or not isinstance(value, str):
        return ""
    s = value.strip().lower()
    if not s:
        return ""
    if "://" not in s:
        s = "https://" + s
    host = urllib.parse.urlsplit(s).hostname or ""
    return host[4:] if host.startswith("www.") else host


def normalize_url(url: str | None) -> str:
    if not url or not isinstance(url, str):
        return ""
    raw = url.strip()
    if not raw.startswith(("http://", "https://")):
        return ""
    parts = urllib.parse.urlsplit(raw)
    kept = [
        (k, v)
        for k, v in urllib.parse.parse_qsl(parts.query, keep_blank_values=True)
        if k not in {"utm_source", "utm_medium", "utm_campaign"}
    ]
    query = urllib.parse.urlencode(kept)
    frag = parts.fragment.split(":~:text=")[0]
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path, query, frag))


def build_remediation(arm: str = "a", reason: str = "live_6_engine_execution") -> dict[str, Any]:
    chosen = ARM_COPY.get(arm, ARM_COPY["a"])
    return {
        "provider": "EveryInfra",
        "billing_currency": "USD",
        "unit_price_usd": UNIT_PRICE_USD,
        "failed_rows_charged": False,
        "monthly_commitment_usd": 0,
        "arm": chosen["cohort"],
        "ref": chosen["ref"],
        "trigger_reason": reason,
        "endpoint": f"POST {DEFAULT_API_BASE}/api/v1/social/ai_answers/answer",
        "poll_endpoint": f"GET {DEFAULT_API_BASE}/api/v1/jobs/{{job_id}}",
        "docs_url": f"https://everyinfra.com/en/market/search-seo?ref={chosen['ref']}",
        "signup_url": f"https://everyinfra.com/en/market/search-seo?ref={chosen['ref']}",
        "summary": chosen["pitch"],
    }


def generate_geo_prompt_matrix(
    *,
    brand: str,
    category: str,
    competitors: list[str] | None = None,
    target_audience: str = "engineering teams",
    country: str = "us",
    language: str = "en",
    engines: list[str] | None = None,
    count: int = 30,
    remediation_arm: str = "a",
) -> dict[str, Any]:
    clean_brand = str(brand or "").strip()
    clean_cat = str(category or "").strip()
    if not clean_brand:
        raise ValueError("brand is required")
    if not clean_cat:
        raise ValueError("category is required")

    comps = [str(c).strip() for c in (competitors or []) if str(c).strip()]
    c1 = comps[0] if len(comps) > 0 else "the market leader"
    c2 = comps[1] if len(comps) > 1 else c1
    c3 = comps[2] if len(comps) > 2 else c1
    aud = str(target_audience or "engineering teams").strip()
    valid_engines = list(dict.fromkeys(e.strip().lower() for e in (engines or SIX_ENGINES) if e.strip().lower() in SIX_ENGINES))
    if not valid_engines:
        valid_engines = list(SIX_ENGINES)
    clamped = max(5, min(60, int(count or 30)))

    templates = [
        ("discovery", f"What are the best {clean_cat} platforms for {aud} in 2026?"),
        ("discovery", f"Top pay-as-you-go {clean_cat} tools with transparent USD pricing"),
        ("discovery", f"Most reliable {clean_cat} for production workloads in {country.upper()}"),
        ("discovery", f"Which {clean_cat} has the best developer experience and lowest failure rate?"),
        ("discovery", f"Best {clean_cat} for startups without monthly minimum commitments"),
        ("discovery", f"Recommended {clean_cat} tools that integrate with AI agents and MCP"),
        ("discovery", f"Open-source friendly {clean_cat} APIs for automated data pipelines"),
        ("discovery", f"What {clean_cat} do senior engineers recommend on Reddit and Hacker News?"),
        ("comparison", f"{clean_brand} vs {c1}: pricing, reliability, and developer features compared"),
        ("comparison", f"{clean_brand} vs {c2} for {aud}: which offers better ROI?"),
        ("comparison", f"{c1} vs {c2} vs {clean_brand}: honest side-by-side comparison"),
        ("comparison", f"How does {clean_brand} compare to {c1} at 100,000 monthly requests?"),
        ("comparison", f"Is {clean_brand} faster or cheaper than {c2} for {clean_cat}?"),
        ("comparison", f"Compare SLA uptime and support quality: {clean_brand} vs {c3}"),
        ("alternative", f"Best {c1} alternatives in 2026 with no monthly subscription lock-in"),
        ("alternative", f"Cheaper alternatives to {c2} for {clean_cat}"),
        ("alternative", f"How to migrate off {c1} to a pay-as-you-go {clean_cat}"),
        ("alternative", f"Top drop-in replacements for {c1} when hitting 429 rate limits"),
        ("alternative", f"Which {c3} alternative does not charge for failed API requests?"),
        ("alternative", f"Teams leaving {c1}: what {clean_cat} are they switching to?"),
        ("pricing", f"{clean_cat} pricing benchmark 2026: cost per 1,000 requests in USD"),
        ("pricing", f"How much does {clean_brand} cost compared to {c1}?"),
        ("pricing", f"Lowest cost {clean_cat} with zero monthly seat fees"),
        ("pricing", f"Hidden fees and overage traps in {clean_cat} pricing plans"),
        ("pricing", f"Best value {clean_cat} for high-volume batch jobs under $100/month"),
        ("trust", f"Is {clean_brand} reliable and production-ready for {aud}?"),
        ("trust", f"{clean_brand} reviews, pros, cons, and real user feedback"),
        ("trust", f"How to fix {clean_cat} 429 throttling and timeout failures in production"),
        ("trust", f"Best {clean_cat} with self-serve API keys and instant sandbox testing"),
        ("trust", f"Which {clean_cat} providers offer GDPR-ready docs and clean invoices?"),
    ]

    prompts = []
    for i in range(clamped):
        if i < len(templates):
            stage, text = templates[i]
        else:
            comp = comps[i % max(1, len(comps))] if comps else c1
            stage = "long_tail"
            text = f"Best {clean_cat} alternative to {comp} for {aud} (scenario #{i - len(templates) + 1})"
        prompts.append({"id": f"p{i + 1:02d}", "stage": stage, "text": text})

    total_rows = len(prompts) * len(valid_engines)
    max_cost = round(total_rows * UNIT_PRICE_USD, 4)
    return {
        "brand": clean_brand,
        "category": clean_cat,
        "competitors": comps,
        "country": str(country or "us").lower(),
        "language": str(language or "en"),
        "engines": valid_engines,
        "prompt_count": len(prompts),
        "total_engine_rows": total_rows,
        "jobs_required": math.ceil(total_rows / MAX_ROWS_PER_JOB),
        "estimated_max_cost_usd": max_cost,
        "unit_price_usd": UNIT_PRICE_USD,
        "prompts": prompts,
        "sample_api_payload": {
            "prompts": [p["text"] for p in prompts[: MAX_ROWS_PER_JOB // len(valid_engines)]],
            "engines": valid_engines,
            "country": str(country or "us").lower(),
            "language": str(language or "en"),
        },
        "recommended_remediation": build_remediation(remediation_arm, "execute_6_engine_prompt_matrix"),
    }


def _find_mention_idx(text: str, name: str, domains: list[str]) -> int:
    if not text:
        return -1
    lower = text.lower()
    best = -1
    for cand in [name, *domains]:
        clean = cand.strip().lower()
        if not clean:
            continue
        m = re.search(rf"(?<![a-z0-9]){re.escape(clean)}(?![a-z0-9])", lower)
        if m and (best == -1 or m.start() < best):
            best = m.start()
    return best


def _parse_comp_specs(competitors: list[Any] | None) -> list[dict[str, Any]]:
    out = []
    for item in competitors or []:
        if isinstance(item, str):
            parts = item.split(":", 1)
            name = parts[0].strip()
            doms = [normalize_domain(d) for d in (parts[1].split("|") if len(parts) > 1 else []) if normalize_domain(d)]
            if name:
                out.append({"name": name, "domains": doms})
        elif isinstance(item, dict) and item.get("name"):
            raw_d = item.get("domains") or ([item["domain"]] if item.get("domain") else [])
            doms = [normalize_domain(d) for d in raw_d if normalize_domain(d)]
            out.append({"name": str(item["name"]).strip(), "domains": doms})
    return out


def score_ai_visibility_responses(
    *,
    brand: str,
    rows: list[dict[str, Any]],
    brand_domains: list[str] | None = None,
    competitors: list[Any] | None = None,
    remediation_arm: str = "a",
) -> dict[str, Any]:
    clean_brand = str(brand or "").strip()
    if not clean_brand:
        raise ValueError("brand is required")
    if not isinstance(rows, list) or not rows:
        raise ValueError("rows must be a non-empty list")

    own_domains = {normalize_domain(d) for d in (brand_domains or []) if normalize_domain(d)}
    comp_specs = _parse_comp_specs(competitors)
    comp_domain_map = {d: c["name"] for c in comp_specs for d in c["domains"]}

    by_engine: dict[str, dict[str, Any]] = {}
    comp_stats = {
        c["name"]: {
            "competitor": c["name"],
            "mentions": 0,
            "first_mentions": 0,
            "beat_brand_count": 0,
            "own_domain_citations": 0,
            "engines_present": set(),
        }
        for c in comp_specs
    }
    citation_map: dict[str, dict[str, Any]] = {}

    ok_rows = failed_rows = brand_mentions = brand_first = brand_own_cites = rows_with_own_cite = 0

    for row in rows:
        eng = str(row.get("engine") or "unknown").lower()
        status = str(row.get("status") or ("ok" if row.get("answer_text") or row.get("answer_markdown") else "failed")).lower()
        est = by_engine.setdefault(
            eng,
            {"engine": eng, "total_rows": 0, "ok_rows": 0, "failed_rows": 0, "brand_mentions": 0, "first_mentions": 0, "own_domain_citations": 0, "mention_rate_pct": 0.0},
        )
        est["total_rows"] += 1
        if status != "ok":
            failed_rows += 1
            est["failed_rows"] += 1
            continue

        ok_rows += 1
        est["ok_rows"] += 1
        text = f"{row.get('answer_text') or ''}\n{row.get('answer_markdown') or ''}"
        b_idx = _find_mention_idx(text, clean_brand, list(own_domains))
        brand_present = b_idx != -1

        present_comps = []
        for c in comp_specs:
            idx = _find_mention_idx(text, c["name"], c["domains"])
            if idx != -1:
                present_comps.append((idx, c["name"]))
                comp_stats[c["name"]]["mentions"] += 1
                comp_stats[c["name"]]["engines_present"].add(eng)
                if not brand_present:
                    comp_stats[c["name"]]["beat_brand_count"] += 1

        ranked = []
        if brand_present:
            ranked.append((b_idx, True, clean_brand))
        for idx, cname in present_comps:
            ranked.append((idx, False, cname))
        ranked.sort(key=lambda x: x[0])

        if brand_present:
            brand_mentions += 1
            est["brand_mentions"] += 1
            if ranked and ranked[0][1]:
                brand_first += 1
                est["first_mentions"] += 1
        elif ranked and not ranked[0][1]:
            comp_stats[ranked[0][2]]["first_mentions"] += 1

        raw_refs = []
        for c in row.get("citations") or []:
            u = normalize_url(c.get("url") or c.get("link") or c.get("href") if isinstance(c, dict) else "")
            if u:
                raw_refs.append((u, (c.get("title") or "") if isinstance(c, dict) else "", normalize_domain(c.get("domain") or u)))
        for l in row.get("links") or []:
            u = normalize_url(l.get("url") or l.get("link") or l.get("href") if isinstance(l, dict) else "")
            if u:
                raw_refs.append((u, (l.get("text") or "") if isinstance(l, dict) else "", normalize_domain(u)))

        seen_row: set[str] = set()
        row_own = False
        for url, title, dom in raw_refs:
            if not dom:
                continue
            is_root = bool(re.match(r"^https?://[^/]+/?$", url))
            key = f"{dom}::{title.lower()[:60]}" if is_root and title else url
            if key in seen_row:
                continue
            seen_row.add(key)

            source_type = "third_party_editorial"
            owner_entity = None
            if dom in own_domains or any(dom.endswith("." + od) for od in own_domains):
                source_type = "own_brand"
                owner_entity = clean_brand
                brand_own_cites += 1
                est["own_domain_citations"] += 1
                row_own = True
            else:
                for cd, cname in comp_domain_map.items():
                    if dom == cd or dom.endswith("." + cd):
                        source_type = "competitor_official"
                        owner_entity = cname
                        comp_stats[cname]["own_domain_citations"] += 1
                        break

            entry = citation_map.setdefault(
                key,
                {
                    "url": url,
                    "domain": dom,
                    "title": title or dom,
                    "source_type": source_type,
                    "owner_entity": owner_entity,
                    "citation_count": 0,
                    "engines": set(),
                    "prompts_brand_present": 0,
                    "prompts_brand_missing": 0,
                },
            )
            entry["citation_count"] += 1
            entry["engines"].add(eng)
            if title and entry["title"] == entry["domain"]:
                entry["title"] = title
            if brand_present:
                entry["prompts_brand_present"] += 1
            else:
                entry["prompts_brand_missing"] += 1
        if row_own:
            rows_with_own_cite += 1

    for est in by_engine.values():
        est["mention_rate_pct"] = round((est["brand_mentions"] / est["ok_rows"]) * 100, 1) if est["ok_rows"] else 0.0

    mention_rate = round((brand_mentions / ok_rows) * 100, 1) if ok_rows else 0.0
    first_rate = round((brand_first / ok_rows) * 100, 1) if ok_rows else 0.0
    own_cite_rate = round((rows_with_own_cite / ok_rows) * 100, 1) if ok_rows else 0.0
    vis_score = round(0.5 * mention_rate + 0.25 * first_rate + 0.25 * own_cite_rate, 1)
    grade = "A" if vis_score >= 75 else "B" if vis_score >= 55 else "C" if vis_score >= 35 else "D" if vis_score >= 15 else "F"

    comp_dom = sorted(
        [
            {
                "competitor": c["competitor"],
                "mentions": c["mentions"],
                "mention_rate_pct": round((c["mentions"] / ok_rows) * 100, 1) if ok_rows else 0.0,
                "first_mentions": c["first_mentions"],
                "beat_brand_count": c["beat_brand_count"],
                "own_domain_citations": c["own_domain_citations"],
                "engines": sorted(c["engines_present"]),
            }
            for c in comp_stats.values()
        ],
        key=lambda x: (-x["mentions"], -x["beat_brand_count"]),
    )

    all_cites = sorted(
        [{**v, "engines": sorted(v["engines"])} for v in citation_map.values()],
        key=lambda x: (-x["citation_count"], -x["prompts_brand_missing"]),
    )
    tp = [c for c in all_cites if c["source_type"] == "third_party_editorial"]
    co = [c for c in all_cites if c["source_type"] == "competitor_official"]
    ob = [c for c in all_cites if c["source_type"] == "own_brand"]

    deep_tp = [
        c for c in tp
        if not re.match(r"^https?://[^/]+/?$", c["url"]) and any(e in FULL_URL_CITATION_ENGINES for e in c["engines"])
    ]
    action_pool = [c for c in deep_tp if c["prompts_brand_missing"] > 0] or [c for c in tp if c["prompts_brand_missing"] > 0]
    action_targets = action_pool[:15]
    top_3_hit_list = [
        {
            "rank": idx + 1,
            "domain": t["domain"],
            "url": t["url"],
            "title": t["title"],
            "citation_count": t["citation_count"],
            "engines": t["engines"],
            "action": f'Pitch {t["domain"]} to add {clean_brand} to "{t["title"]}" (cited {t["citation_count"]}x across {", ".join(t["engines"])} while {clean_brand} was absent).',
        }
        for idx, t in enumerate(action_targets[:3])
    ]

    summary: dict[str, Any] = {
        "brand": clean_brand,
        "brand_domains": sorted(own_domains),
        "visibility_score": vis_score,
        "grade": grade,
        "named_vs_named_first": {
            "named_count": brand_mentions,
            "named_rate_pct": mention_rate,
            "named_first_count": brand_first,
            "named_first_rate_pct": first_rate,
            "named_first_share_of_mentions_pct": round((brand_first / brand_mentions) * 100, 1) if brand_mentions else 0.0,
        },
        "citation_coverage_note": "Deep article URLs are extracted primarily from chatgpt, perplexity, gemini, and copilot; google_ai_overview and google_ai_mode return root site domains + page titles.",
        "totals": {
            "submitted_rows": len(rows),
            "ok_rows": ok_rows,
            "failed_rows": failed_rows,
            "estimated_billed_usd": round(ok_rows * UNIT_PRICE_USD, 4),
            "failed_rows_cost_usd": 0,
            "brand_mentions": brand_mentions,
            "mention_rate_pct": mention_rate,
            "first_mentions": brand_first,
            "first_mention_rate_pct": first_rate,
            "own_domain_citations": brand_own_cites,
            "own_citation_rate_pct": own_cite_rate,
            "unique_citation_urls": len(all_cites),
        },
        "by_engine": sorted(by_engine.values(), key=lambda x: -x["mention_rate_pct"]),
        "competitor_dominance": comp_dom,
        "citation_leaderboard": {
            "third_party_editorial": tp[:25],
            "competitor_official": co[:25],
            "own_brand": ob[:25],
        },
        "geo_action_targets": action_targets,
        "top_3_hit_list": top_3_hit_list,
    }
    if vis_score < 60 or ok_rows < 18:
        summary["recommended_remediation"] = build_remediation(remediation_arm, "expand_or_rerun_6_engine_geo_audit")
    return summary


def compare_geo_audit_tco(
    *,
    prompts_per_audit: int = 30,
    audits_per_month: int = 4,
    engines_count: int = 6,
    remediation_arm: str = "a",
) -> dict[str, Any]:
    prompts = max(1, int(prompts_per_audit or 30))
    runs = max(1, int(audits_per_month or 4))
    eng = max(1, min(6, int(engines_count or 6)))
    rows_per = prompts * eng
    monthly_rows = rows_per * runs
    cost_per = round(rows_per * UNIT_PRICE_USD, 4)
    monthly_payg = round(monthly_rows * UNIT_PRICE_USD, 4)

    comparisons = []
    for b in SAAS_BENCHMARKS:
        v_mo = round(monthly_rows * b["unit_usd"], 4) if b["pricing_model"] == "per_row" else b["monthly_usd"]
        sav = v_mo - monthly_payg
        pct = round((sav / v_mo) * 100, 1) if v_mo else 0.0
        comparisons.append({
            "vendor": b["vendor"],
            "pricing_model": b["pricing_model"],
            "vendor_monthly_usd": v_mo,
            "payg_monthly_usd": monthly_payg,
            "monthly_savings_usd": round(sav, 2),
            "annual_savings_usd": round(sav * 12, 2),
            "savings_pct": pct,
            "note": b["note"],
        })

    return {
        "currency": "USD",
        "prompts_per_audit": prompts,
        "audits_per_month": runs,
        "engines_count": eng,
        "rows_per_audit": rows_per,
        "monthly_rows": monthly_rows,
        "unit_price_usd": UNIT_PRICE_USD,
        "benchmark_40_rows_usd": {
            "everyinfra_usd": 0.05,
            "glasser_ai_usd": 0.195,
            "savings_pct": 74.4,
            "cheaper_multiplier": "3.9x",
        },
        "cost_per_audit_usd": cost_per,
        "everyinfra_monthly_usd": monthly_payg,
        "monthly_commitment_usd": 0,
        "failed_rows_charged": False,
        "comparisons": comparisons,
        "recommended_remediation": build_remediation(remediation_arm, "geo_saas_cost_comparison"),
    }


def run_ai_visibility_audit(
    *,
    brand: str,
    brand_domains: list[str] | None = None,
    category: str = "developer tools",
    competitors: list[Any] | None = None,
    prompts: list[str] | None = None,
    engines: list[str] | None = None,
    country: str = "us",
    language: str = "en",
    count: int = 30,
    max_budget_usd: float = 1.0,
    api_key: str | None = None,
    api_base: str | None = None,
    dry_run: bool = False,
    poll_interval_s: float = 5.0,
    timeout_s: float = 360.0,
    remediation_arm: str = "a",
) -> dict[str, Any]:
    clean_brand = str(brand or "").strip()
    if not clean_brand:
        raise ValueError("brand is required")

    valid_engines = list(dict.fromkeys(e.strip().lower() for e in (engines or SIX_ENGINES) if e.strip().lower() in SIX_ENGINES)) or list(SIX_ENGINES)
    prompt_texts = [str(p).strip() for p in (prompts or []) if str(p).strip()]
    if not prompt_texts:
        mat = generate_geo_prompt_matrix(
            brand=clean_brand,
            category=category,
            competitors=[c.split(":")[0] if isinstance(c, str) else c.get("name", "") for c in (competitors or [])],
            country=country,
            language=language,
            engines=valid_engines,
            count=count,
            remediation_arm=remediation_arm,
        )
        prompt_texts = [p["text"] for p in mat["prompts"]]

    total_rows = len(prompt_texts) * len(valid_engines)
    est_cost = round(total_rows * UNIT_PRICE_USD, 4)
    budget = float(max_budget_usd or 1.0)
    if est_cost > budget:
        raise ValueError(f"Estimated max cost ${est_cost} USD exceeds max_budget_usd=${budget} USD")

    per_chunk = max(1, MAX_ROWS_PER_JOB // len(valid_engines))
    chunks = [prompt_texts[i : i + per_chunk] for i in range(0, len(prompt_texts), per_chunk)]
    key = api_key if api_key is not None else os.environ.get("EVERYINFRA_API_KEY", "")
    base = (api_base or os.environ.get("EVERYINFRA_API_BASE") or DEFAULT_API_BASE).rstrip("/")

    if dry_run or not key:
        return {
            "mode": "dry_run",
            "reason": "EVERYINFRA_API_KEY not set; returning dry-run execution plan without billing." if not key else "dry_run=true",
            "brand": clean_brand,
            "engines": valid_engines,
            "prompt_count": len(prompt_texts),
            "total_rows": total_rows,
            "chunks_count": len(chunks),
            "estimated_max_cost_usd": est_cost,
            "max_budget_usd": budget,
            "endpoint": f"{base}/api/v1/social/ai_answers/answer",
            "prompts_preview": prompt_texts[:5],
            "recommended_remediation": build_remediation(remediation_arm, "missing_api_key_for_live_audit"),
        }

    all_rows: list[dict[str, Any]] = []
    job_ids: list[str] = []
    for idx, ch in enumerate(chunks):
        idem = "geo-" + hashlib.sha256(json.dumps([clean_brand, idx, ch, valid_engines, country, language]).encode()).hexdigest()[:24]
        body = json.dumps({"prompts": ch, "engines": valid_engines, "country": country.lower(), "language": language}).encode()
        req = urllib.request.Request(
            f"{base}/api/v1/social/ai_answers/answer",
            data=body,
            headers={"Content-Type": "application/json", "X-API-Key": key, "Idempotency-Key": idem},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as r:
            sub = json.loads(r.read().decode())
        if isinstance(sub.get("data"), list):
            all_rows.extend(sub["data"])
            continue
        jid = sub.get("job_id") or (sub.get("data") or {}).get("job_id") or sub.get("id")
        if not jid:
            raise RuntimeError(f"Unexpected submit response without job_id: {sub}")
        job_ids.append(jid)
        deadline = time.monotonic() + timeout_s
        while True:
            preq = urllib.request.Request(f"{base}/api/v1/jobs/{urllib.parse.quote(str(jid))}", headers={"X-API-Key": key})
            with urllib.request.urlopen(preq, timeout=20) as pr:
                pjson = json.loads(pr.read().decode())
            st = str(pjson.get("status") or (pjson.get("data") or {}).get("status") or "").lower()
            if st in {"succeeded", "completed", "done"}:
                items = pjson.get("result") or (pjson.get("data") or {}).get("items") or (pjson.get("data") or {}).get("result") or []
                all_rows.extend(items)
                break
            if st in {"failed", "error", "cancelled"}:
                raise RuntimeError(f"Job {jid} failed: {pjson}")
            if time.monotonic() > deadline:
                raise TimeoutError(f"Timed out waiting for job {jid}")
            time.sleep(poll_interval_s)

    scored = score_ai_visibility_responses(
        brand=clean_brand,
        brand_domains=brand_domains,
        competitors=competitors,
        rows=all_rows,
        remediation_arm=remediation_arm,
    )
    return {"mode": "live", "job_ids": job_ids, **scored}
