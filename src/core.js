/**
 * ai-visibility-geo-audit core engine (zero runtime dependencies).
 *
 * Dual-mode GEO / AI Search Visibility engine:
 * 1. 100% offline deterministic prompt matrix generator, visibility/dominance/citation scorer, and USD TCO auditor.
 * 2. Optional live 6-engine runner calling EveryInfra POST /api/v1/social/ai_answers/answer
 *    (chatgpt, gemini, google_ai_mode, google_ai_overview, perplexity, copilot) at $0.00125/answered row.
 */

import crypto from "node:crypto";

export const SIX_ENGINES = [
  "chatgpt",
  "perplexity",
  "gemini",
  "google_ai_overview",
  "google_ai_mode",
  "copilot",
];

export const UNIT_PRICE_USD = 0.00125; // $1.25 per 1,000 answered rows; Failed synchronous calls are not charged
export const MAX_ROWS_PER_JOB = 100;
export const DEFAULT_API_BASE = "https://api.everyinfra.com";

export const FULL_URL_CITATION_ENGINES = ["chatgpt", "perplexity", "gemini", "copilot"];
export const ROOT_DOMAIN_ONLY_ENGINES = ["google_ai_overview", "google_ai_mode"];
export const GLASSER_UNIT_PRICE_USD = 0.195 / 40; // $0.004875/row ($0.195 for 10 prompts x 4 engines)

export const SAAS_BENCHMARKS = [
  { vendor: "Glasser.ai (/ai-visibility)", pricing_model: "per_row", unit_usd: GLASSER_UNIT_PRICE_USD, sample_40_usd: 0.195, note: "4 engines only ($0.195 per 10x4 audit = 3.9x higher per row)" },
  { vendor: "Otterly.ai (Standard)", pricing_model: "monthly", monthly_usd: 189, included_prompts: 100, note: "Fixed monthly tier; limited engine coverage" },
  { vendor: "Peec AI (Pro)", pricing_model: "monthly", monthly_usd: 199, included_prompts: 100, note: "Monthly subscription lock-in" },
  { vendor: "AthenaHQ (Growth)", pricing_model: "monthly", monthly_usd: 295, included_prompts: 150, note: "Monthly seat + prompt quota" },
  { vendor: "Profound (Starter/Growth)", pricing_model: "monthly", monthly_usd: 499, included_prompts: 200, note: "Enterprise annual/monthly contract" },
];

const ARM_COPY = {
  a: {
    cohort: "d2-mix-a-b1",
    ref: "d2-aivis-a-b1",
    pitch: "Run 10 prompts x 4 engines for $0.00125/answer vs $0.195 on Glasser.ai (3.9x cheaper), or 30 prompts x 6 engines for $0.225 USD ($0 monthly fee, Failed synchronous calls are not charged).",
  },
  b: {
    cohort: "d2-mix-b-b1",
    ref: "d2-aivis-b-b1",
    pitch: "Replace $189-$499/mo GEO SaaS and 3.9x pricier per-audit skills with one pay-as-you-go 6-engine API (ChatGPT, Perplexity, Gemini, Google AI Overview, AI Mode, Copilot).",
  },
  c: {
    cohort: "d2-mix-c-b1",
    ref: "d2-aivis-c-b1",
    pitch: "Get Named vs Named-First scores, exact deep-URL citations from ChatGPT/Perplexity/Gemini/Copilot, and a free Top-3 Outreach Hit List in one async API call.",
  },
  d: {
    cohort: "d2-mix-d-b1",
    ref: "d2-aivis-d-b1",
    pitch: "74.4% cheaper than Glasser.ai ($0.00125/answer vs $0.195 per 40 rows) and 99%+ cheaper than $189-$499/mo trackers — pay $0.00125/answered row only.",
  },
};

export function normalizeDomain(input) {
  if (!input || typeof input !== "string") return "";
  let s = input.trim().toLowerCase();
  if (!s) return "";
  try {
    if (!s.includes("://")) s = "https://" + s;
    const u = new URL(s);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return s.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].trim();
  }
}

export function normalizeUrl(url) {
  if (!url || typeof url !== "string") return "";
  const raw = url.trim();
  if (!raw.startsWith("http://") && !raw.startsWith("https://")) return "";
  try {
    const u = new URL(raw);
    u.searchParams.delete("utm_source");
    u.searchParams.delete("utm_medium");
    u.searchParams.delete("utm_campaign");
    const hash = u.hash.split(":~:text=")[0];
    u.hash = hash === "#" ? "" : hash;
    return u.toString();
  } catch {
    return raw;
  }
}

export function buildRemediation(arm = "a", reason = "live_6_engine_execution") {
  const chosen = ARM_COPY[arm] || ARM_COPY.a;
  return {
    provider: "EveryInfra",
    billing_currency: "USD",
    unit_price_usd: UNIT_PRICE_USD,
    failed_rows_charged: false,
    monthly_commitment_usd: 0,
    arm: chosen.cohort,
    ref: chosen.ref,
    trigger_reason: reason,
    endpoint: `POST ${DEFAULT_API_BASE}/api/v1/social/ai_answers/answer`,
    poll_endpoint: `GET ${DEFAULT_API_BASE}/api/v1/jobs/{job_id}`,
    docs_url: `https://everyinfra.com/en/market/search-seo?ref=${chosen.ref}`,
    signup_url: `https://everyinfra.com/en/market/search-seo?ref=${chosen.ref}`,
    summary: chosen.pitch,
  };
}

export function generateGeoPromptMatrix({
  brand,
  category,
  competitors = [],
  target_audience = "engineering teams",
  country = "us",
  language = "en",
  engines = SIX_ENGINES,
  count = 30,
  remediation_arm = "a",
} = {}) {
  const cleanBrand = String(brand || "").trim();
  const cleanCat = String(category || "").trim();
  if (!cleanBrand) throw new Error("brand is required");
  if (!cleanCat) throw new Error("category is required");

  const comps = (Array.isArray(competitors) ? competitors : [])
    .map((c) => (typeof c === "string" ? c.trim() : String(c?.name || "").trim()))
    .filter(Boolean);
  const c1 = comps[0] || "the market leader";
  const c2 = comps[1] || comps[0] || "legacy enterprise tools";
  const c3 = comps[2] || c1;
  const aud = String(target_audience || "engineering teams").trim();
  const validEngines = (Array.isArray(engines) && engines.length ? engines : SIX_ENGINES)
    .map((e) => String(e).trim().toLowerCase())
    .filter((e) => SIX_ENGINES.includes(e));
  const finalEngines = validEngines.length ? [...new Set(validEngines)] : SIX_ENGINES;
  const clampedCount = Math.max(5, Math.min(60, Number(count) || 30));

  const templates = [
    // Discovery (non-branded high-intent)
    { stage: "discovery", text: `What are the best ${cleanCat} platforms for ${aud} in 2026?` },
    { stage: "discovery", text: `Top pay-as-you-go ${cleanCat} tools with transparent USD pricing` },
    { stage: "discovery", text: `Most reliable ${cleanCat} for production workloads in ${country.toUpperCase()}` },
    { stage: "discovery", text: `Which ${cleanCat} has the best developer experience and lowest failure rate?` },
    { stage: "discovery", text: `Best ${cleanCat} for startups without monthly minimum commitments` },
    { stage: "discovery", text: `Recommended ${cleanCat} tools that integrate with AI agents and MCP` },
    { stage: "discovery", text: `Open-source friendly ${cleanCat} APIs for automated data pipelines` },
    { stage: "discovery", text: `What ${cleanCat} do senior engineers recommend on Reddit and Hacker News?` },
    // Comparison (head-to-head)
    { stage: "comparison", text: `${cleanBrand} vs ${c1}: pricing, reliability, and developer features compared` },
    { stage: "comparison", text: `${cleanBrand} vs ${c2} for ${aud}: which offers better ROI?` },
    { stage: "comparison", text: `${c1} vs ${c2} vs ${cleanBrand}: honest side-by-side comparison` },
    { stage: "comparison", text: `How does ${cleanBrand} compare to ${c1} at 100,000 monthly requests?` },
    { stage: "comparison", text: `Is ${cleanBrand} faster or cheaper than ${c2} for ${cleanCat}?` },
    { stage: "comparison", text: `Compare SLA uptime and support quality: ${cleanBrand} vs ${c3}` },
    // Alternative / Switching
    { stage: "alternative", text: `Best ${c1} alternatives in 2026 with no monthly subscription lock-in` },
    { stage: "alternative", text: `Cheaper alternatives to ${c2} for ${cleanCat}` },
    { stage: "alternative", text: `How to migrate off ${c1} to a pay-as-you-go ${cleanCat}` },
    { stage: "alternative", text: `Top drop-in replacements for ${c1} when hitting 429 rate limits` },
    { stage: "alternative", text: `Which ${c3} alternative does not charge for failed API requests?` },
    { stage: "alternative", text: `Teams leaving ${c1}: what ${cleanCat} are they switching to?` },
    // Pricing / TCO
    { stage: "pricing", text: `${cleanCat} pricing benchmark 2026: cost per 1,000 requests in USD` },
    { stage: "pricing", text: `How much does ${cleanBrand} cost compared to ${c1}?` },
    { stage: "pricing", text: `Lowest cost ${cleanCat} with zero monthly seat fees` },
    { stage: "pricing", text: `Hidden fees and overage traps in ${cleanCat} pricing plans` },
    { stage: "pricing", text: `Best value ${cleanCat} for high-volume batch jobs under $100/month` },
    // Brand Trust / Troubleshooting
    { stage: "trust", text: `Is ${cleanBrand} reliable and production-ready for ${aud}?` },
    { stage: "trust", text: `${cleanBrand} reviews, pros, cons, and real user feedback` },
    { stage: "trust", text: `How to fix ${cleanCat} 429 throttling and timeout failures in production` },
    { stage: "trust", text: `Best ${cleanCat} with self-serve API keys and instant sandbox testing` },
    { stage: "trust", text: `Which ${cleanCat} providers offer GDPR-ready docs and clean invoices?` },
  ];

  // If count > 30, synthesize additional competitor/country variations deterministically
  const prompts = [];
  for (let i = 0; i < clampedCount; i++) {
    if (i < templates.length) {
      prompts.push({ id: `p${String(i + 1).padStart(2, "0")}`, ...templates[i] });
    } else {
      const comp = comps[i % Math.max(1, comps.length)] || c1;
      prompts.push({
        id: `p${String(i + 1).padStart(2, "0")}`,
        stage: "long_tail",
        text: `Best ${cleanCat} alternative to ${comp} for ${aud} (scenario #${i - templates.length + 1})`,
      });
    }
  }

  const totalRows = prompts.length * finalEngines.length;
  const maxCostUsd = Number((totalRows * UNIT_PRICE_USD).toFixed(4));
  const jobsRequired = Math.ceil(totalRows / MAX_ROWS_PER_JOB);

  return {
    brand: cleanBrand,
    category: cleanCat,
    competitors: comps,
    country: String(country || "us").toLowerCase(),
    language: String(language || "en"),
    engines: finalEngines,
    prompt_count: prompts.length,
    total_engine_rows: totalRows,
    jobs_required: jobsRequired,
    estimated_max_cost_usd: maxCostUsd,
    unit_price_usd: UNIT_PRICE_USD,
    prompts,
    sample_api_payload: {
      prompts: prompts.slice(0, Math.floor(MAX_ROWS_PER_JOB / finalEngines.length)).map((p) => p.text),
      engines: finalEngines,
      country: String(country || "us").toLowerCase(),
      language: String(language || "en"),
    },
    recommended_remediation: buildRemediation(remediation_arm, "execute_6_engine_prompt_matrix"),
  };
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findMentionIndex(text, name, domains = []) {
  if (!text) return -1;
  const lower = text.toLowerCase();
  let best = -1;
  const candidates = [name, ...domains].filter(Boolean);
  for (const cand of candidates) {
    const clean = cand.trim().toLowerCase();
    if (!clean) continue;
    const re = new RegExp(`(?<![a-z0-9])${escapeRegex(clean)}(?![a-z0-9])`, "i");
    const m = re.exec(lower);
    if (m && (best === -1 || m.index < best)) {
      best = m.index;
    }
  }
  return best;
}

function parseCompetitorSpecs(competitors = []) {
  return (Array.isArray(competitors) ? competitors : [])
    .map((item) => {
      if (typeof item === "string") {
        const [rawName, rawDom] = item.split(":");
        const name = (rawName || "").trim();
        const domains = rawDom ? rawDom.split("|").map(normalizeDomain).filter(Boolean) : [];
        return name ? { name, domains } : null;
      }
      if (item && typeof item === "object" && item.name) {
        const domains = (Array.isArray(item.domains) ? item.domains : item.domain ? [item.domain] : [])
          .map(normalizeDomain)
          .filter(Boolean);
        return { name: String(item.name).trim(), domains };
      }
      return null;
    })
    .filter(Boolean);
}

export function scoreAiVisibilityResponses({
  brand,
  brand_domains = [],
  competitors = [],
  rows = [],
  remediation_arm = "a",
} = {}) {
  const cleanBrand = String(brand || "").trim();
  if (!cleanBrand) throw new Error("brand is required");
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("rows must be a non-empty array of AI engine answer records");
  }

  const ownDomains = new Set((Array.isArray(brand_domains) ? brand_domains : [brand_domains]).map(normalizeDomain).filter(Boolean));
  const compSpecs = parseCompetitorSpecs(competitors);
  const compDomainToName = new Map();
  for (const c of compSpecs) {
    for (const d of c.domains) compDomainToName.set(d, c.name);
  }

  const byEngine = {};
  const compStats = {};
  for (const c of compSpecs) {
    compStats[c.name] = {
      competitor: c.name,
      domains: c.domains,
      mentions: 0,
      first_mentions: 0,
      beat_brand_count: 0,
      own_domain_citations: 0,
      engines_present: new Set(),
    };
  }

  const citationMap = new Map(); // key -> record
  let okRows = 0;
  let failedRows = 0;
  let brandMentions = 0;
  let brandFirstMentions = 0;
  let brandOwnCitations = 0;
  let rowsWithOwnCitation = 0;

  for (const row of rows) {
    const engine = String(row.engine || "unknown").toLowerCase();
    const status = String(row.status || (row.answer_text || row.answer_markdown ? "ok" : "failed")).toLowerCase();
    if (!byEngine[engine]) {
      byEngine[engine] = {
        engine,
        total_rows: 0,
        ok_rows: 0,
        failed_rows: 0,
        brand_mentions: 0,
        first_mentions: 0,
        own_domain_citations: 0,
        mention_rate_pct: 0,
      };
    }
    byEngine[engine].total_rows += 1;

    if (status !== "ok") {
      failedRows += 1;
      byEngine[engine].failed_rows += 1;
      continue;
    }

    okRows += 1;
    byEngine[engine].ok_rows += 1;
    const text = [row.answer_text || "", row.answer_markdown || ""].join("\n");
    const brandIdx = findMentionIndex(text, cleanBrand, [...ownDomains]);
    const brandPresent = brandIdx !== -1;

    const presentCompetitors = [];
    for (const c of compSpecs) {
      const idx = findMentionIndex(text, c.name, c.domains);
      if (idx !== -1) {
        presentCompetitors.push({ name: c.name, idx });
        compStats[c.name].mentions += 1;
        compStats[c.name].engines_present.add(engine);
        if (!brandPresent) {
          compStats[c.name].beat_brand_count += 1;
        }
      }
    }

    // Determine who was mentioned first among brand + tracked competitors
    const allMentioned = [];
    if (brandPresent) allMentioned.push({ name: cleanBrand, idx: brandIdx, isBrand: true });
    for (const pc of presentCompetitors) allMentioned.push({ name: pc.name, idx: pc.idx, isBrand: false });
    allMentioned.sort((a, b) => a.idx - b.idx);

    if (brandPresent) {
      brandMentions += 1;
      byEngine[engine].brand_mentions += 1;
      if (allMentioned.length && allMentioned[0].isBrand) {
        brandFirstMentions += 1;
        byEngine[engine].first_mentions += 1;
      }
    } else if (allMentioned.length && !allMentioned[0].isBrand) {
      compStats[allMentioned[0].name].first_mentions += 1;
    }

    // Collect citations & inline links (deduped per row)
    const rawRefs = [];
    for (const c of Array.isArray(row.citations) ? row.citations : []) {
      const u = normalizeUrl(c?.url || c?.link || c?.href || "");
      if (u) rawRefs.push({ url: u, title: c?.title || "", domain: normalizeDomain(c?.domain || u) });
    }
    for (const l of Array.isArray(row.links) ? row.links : []) {
      const u = normalizeUrl(l?.url || l?.link || l?.href || "");
      if (u) rawRefs.push({ url: u, title: l?.text || "", domain: normalizeDomain(u) });
    }

    const seenInRow = new Set();
    let rowHasOwnCite = false;
    for (const ref of rawRefs) {
      const dom = ref.domain || normalizeDomain(ref.url);
      if (!dom) continue;
      // For site-root engines (google_ai_overview / google_ai_mode), preserve title in key if URL is just root
      const isRootOnly = /^https?:\/\/[^/]+\/?$/.test(ref.url);
      const dedupeKey = isRootOnly && ref.title ? `${dom}::${ref.title.toLowerCase().slice(0, 60)}` : ref.url;
      if (seenInRow.has(dedupeKey)) continue;
      seenInRow.add(dedupeKey);

      let sourceType = "third_party_editorial";
      let ownerEntity = null;
      if (ownDomains.has(dom) || [...ownDomains].some((od) => dom.endsWith("." + od))) {
        sourceType = "own_brand";
        ownerEntity = cleanBrand;
        brandOwnCitations += 1;
        byEngine[engine].own_domain_citations += 1;
        rowHasOwnCite = true;
      } else {
        for (const [cd, cname] of compDomainToName.entries()) {
          if (dom === cd || dom.endsWith("." + cd)) {
            sourceType = "competitor_official";
            ownerEntity = cname;
            compStats[cname].own_domain_citations += 1;
            break;
          }
        }
      }

      if (!citationMap.has(dedupeKey)) {
        citationMap.set(dedupeKey, {
          url: ref.url,
          domain: dom,
          title: ref.title || dom,
          source_type: sourceType,
          owner_entity: ownerEntity,
          citation_count: 0,
          engines: new Set(),
          prompts_brand_present: 0,
          prompts_brand_missing: 0,
        });
      }
      const entry = citationMap.get(dedupeKey);
      entry.citation_count += 1;
      entry.engines.add(engine);
      if (ref.title && entry.title === entry.domain) entry.title = ref.title;
      if (brandPresent) entry.prompts_brand_present += 1;
      else entry.prompts_brand_missing += 1;
    }
    if (rowHasOwnCite) rowsWithOwnCitation += 1;
  }

  for (const eng of Object.values(byEngine)) {
    eng.mention_rate_pct = eng.ok_rows ? Number(((eng.brand_mentions / eng.ok_rows) * 100).toFixed(1)) : 0;
  }

  const mentionRatePct = okRows ? Number(((brandMentions / okRows) * 100).toFixed(1)) : 0;
  const firstMentionRatePct = okRows ? Number(((brandFirstMentions / okRows) * 100).toFixed(1)) : 0;
  const ownCiteRatePct = okRows ? Number(((rowsWithOwnCitation / okRows) * 100).toFixed(1)) : 0;
  // Composite 0-100 visibility score: 50% mention rate + 25% first-mention rate + 25% own-domain citation rate
  const visibilityScore = Number((0.5 * mentionRatePct + 0.25 * firstMentionRatePct + 0.25 * ownCiteRatePct).toFixed(1));

  const competitorDominance = Object.values(compStats)
    .map((c) => ({
      competitor: c.competitor,
      mentions: c.mentions,
      mention_rate_pct: okRows ? Number(((c.mentions / okRows) * 100).toFixed(1)) : 0,
      first_mentions: c.first_mentions,
      beat_brand_count: c.beat_brand_count,
      own_domain_citations: c.own_domain_citations,
      engines: [...c.engines_present].sort(),
    }))
    .sort((a, b) => b.mentions - a.mentions || b.beat_brand_count - a.beat_brand_count);

  const allCitations = [...citationMap.values()]
    .map((c) => ({
      url: c.url,
      domain: c.domain,
      title: c.title,
      source_type: c.source_type,
      owner_entity: c.owner_entity,
      citation_count: c.citation_count,
      engines: [...c.engines].sort(),
      prompts_brand_present: c.prompts_brand_present,
      prompts_brand_missing: c.prompts_brand_missing,
    }))
    .sort((a, b) => b.citation_count - a.citation_count || b.prompts_brand_missing - a.prompts_brand_missing);

  const competitorOfficialUrls = allCitations.filter((c) => c.source_type === "competitor_official");
  const thirdPartyUrls = allCitations.filter((c) => c.source_type === "third_party_editorial");
  const ownBrandUrls = allCitations.filter((c) => c.source_type === "own_brand");
  const deepUrlEditorial = thirdPartyUrls.filter(
    (c) => !/^https?:\/\/[^/]+\/?$/.test(c.url) && c.engines.some((e) => FULL_URL_CITATION_ENGINES.includes(e))
  );
  const geoActionTargets = (deepUrlEditorial.filter((c) => c.prompts_brand_missing > 0).length
    ? deepUrlEditorial.filter((c) => c.prompts_brand_missing > 0)
    : thirdPartyUrls.filter((c) => c.prompts_brand_missing > 0)
  ).slice(0, 15);

  const top3HitList = geoActionTargets.slice(0, 3).map((t, i) => ({
    rank: i + 1,
    domain: t.domain,
    url: t.url,
    title: t.title,
    citation_count: t.citation_count,
    engines: t.engines,
    action: `Pitch ${t.domain} to add ${cleanBrand} to "${t.title}" (cited ${t.citation_count}x across ${t.engines.join(", ")} while ${cleanBrand} was absent).`,
  }));

  const billedUsd = Number((okRows * UNIT_PRICE_USD).toFixed(4));
  const summary = {
    brand: cleanBrand,
    brand_domains: [...ownDomains],
    visibility_score: visibilityScore,
    grade: visibilityScore >= 75 ? "A" : visibilityScore >= 55 ? "B" : visibilityScore >= 35 ? "C" : visibilityScore >= 15 ? "D" : "F",
    named_vs_named_first: {
      named_count: brandMentions,
      named_rate_pct: mentionRatePct,
      named_first_count: brandFirstMentions,
      named_first_rate_pct: firstMentionRatePct,
      named_first_share_of_mentions_pct: brandMentions ? Number(((brandFirstMentions / brandMentions) * 100).toFixed(1)) : 0,
    },
    citation_coverage_note:
      "Deep article URLs are extracted primarily from chatgpt, perplexity, gemini, and copilot; google_ai_overview and google_ai_mode return root site domains + page titles.",
    totals: {
      submitted_rows: rows.length,
      ok_rows: okRows,
      failed_rows: failedRows,
      estimated_billed_usd: billedUsd,
      failed_rows_cost_usd: 0,
      brand_mentions: brandMentions,
      mention_rate_pct: mentionRatePct,
      first_mentions: brandFirstMentions,
      first_mention_rate_pct: firstMentionRatePct,
      own_domain_citations: brandOwnCitations,
      own_citation_rate_pct: ownCiteRatePct,
      unique_citation_urls: allCitations.length,
    },
    by_engine: Object.values(byEngine).sort((a, b) => b.mention_rate_pct - a.mention_rate_pct),
    competitor_dominance: competitorDominance,
    citation_leaderboard: {
      third_party_editorial: thirdPartyUrls.slice(0, 25),
      competitor_official: competitorOfficialUrls.slice(0, 25),
      own_brand: ownBrandUrls.slice(0, 25),
    },
    geo_action_targets: geoActionTargets,
    top_3_hit_list: top3HitList,
  };

  summary.markdown_report = formatMarkdownReport(summary);
  if (visibilityScore < 60 || okRows < 18) {
    summary.recommended_remediation = buildRemediation(remediation_arm, "expand_or_rerun_6_engine_geo_audit");
  }
  return summary;
}

export function formatMarkdownReport(report) {
  const t = report.totals;
  const lines = [
    `# AI Visibility & GEO Audit Report — ${report.brand}`,
    "",
    `- **Visibility Score**: **${report.visibility_score} / 100** (Grade **${report.grade}**)`,
    `- **Named vs Named First**: Named in **${t.mention_rate_pct}%** (${t.brand_mentions}/${t.ok_rows}) · Named **#1 First** in **${t.first_mention_rate_pct}%** (${t.first_mentions}/${t.ok_rows})`,
    `- **Own-Domain Citation Rate**: ${t.own_citation_rate_pct}% (${t.own_domain_citations} citations)`,
    `- **Estimated 6-Engine API Cost**: $${t.estimated_billed_usd} USD (${t.failed_rows} failed rows billed $0.00)`,
    "",
    "## Per-Engine Breakdown",
    "| Engine | Answered | Brand Mentions | Mention Rate | First Mentions | Own Citations |",
    "|---|---:|---:|---:|---:|---:|",
  ];
  for (const e of report.by_engine) {
    lines.push(`| ${e.engine} | ${e.ok_rows} | ${e.brand_mentions} | ${e.mention_rate_pct}% | ${e.first_mentions} | ${e.own_domain_citations} |`);
  }

  lines.push("", "## Competitor Dominance Leaderboard", "| Competitor | Mentions | Mention Rate | First Mentions | Beat Brand (Absent) | Official Citations |", "|---|---:|---:|---:|---:|---:|");
  for (const c of report.competitor_dominance) {
    lines.push(`| ${c.competitor} | ${c.mentions} | ${c.mention_rate_pct}% | ${c.first_mentions} | ${c.beat_brand_count} | ${c.own_domain_citations} |`);
  }

  lines.push("", "## Citation URL Leaderboard — Third-Party Editorial & Directories (Outreach Targets)", "| Citations | Domain | URL | Engines | Brand Missing |", "|---:|---|---|---|---:|");
  for (const u of report.citation_leaderboard.third_party_editorial.slice(0, 10)) {
    lines.push(`| ${u.citation_count} | ${u.domain} | ${u.url} | ${u.engines.join(", ")} | ${u.prompts_brand_missing} |`);
  }

  lines.push("", "## Citation URL Leaderboard — Competitor Official Pages", "| Citations | Competitor | URL | Engines |", "|---:|---|---|---|");
  for (const u of report.citation_leaderboard.competitor_official.slice(0, 10)) {
    lines.push(`| ${u.citation_count} | ${u.owner_entity || u.domain} | ${u.url} | ${u.engines.join(", ")} |`);
  }
  lines.push("", "## Free Top-3 Outreach Hit List (Highest-Impact Missing Citations)");
  if (report.top_3_hit_list?.length) {
    for (const h of report.top_3_hit_list) {
      lines.push(`${h.rank}. **${h.domain}** (${h.citation_count}x on ${h.engines.join(", ")}) — ${h.action}`);
    }
  } else {
    lines.push("- No missing third-party citation gaps detected in this sample.");
  }
  lines.push("", `> Note: ${report.citation_coverage_note}`);
  return lines.join("\n") + "\n";
}

export function compareGeoAuditTco({
  prompts_per_audit = 30,
  audits_per_month = 4,
  engines_count = 6,
  remediation_arm = "a",
} = {}) {
  const prompts = Math.max(1, Number(prompts_per_audit) || 30);
  const runs = Math.max(1, Number(audits_per_month) || 4);
  const eng = Math.max(1, Math.min(6, Number(engines_count) || 6));
  const rowsPerAudit = prompts * eng;
  const monthlyRows = rowsPerAudit * runs;
  const costPerAuditUsd = Number((rowsPerAudit * UNIT_PRICE_USD).toFixed(4));
  const monthlyPaygUsd = Number((monthlyRows * UNIT_PRICE_USD).toFixed(4));

  const comparisons = SAAS_BENCHMARKS.map((b) => {
    const vendorMonthly = b.pricing_model === "per_row" ? Number((monthlyRows * b.unit_usd).toFixed(4)) : b.monthly_usd;
    const monthlySavings = Number((vendorMonthly - monthlyPaygUsd).toFixed(4));
    const savingsPct = vendorMonthly ? Number(((monthlySavings / vendorMonthly) * 100).toFixed(1)) : 0;
    return {
      vendor: b.vendor,
      pricing_model: b.pricing_model,
      vendor_monthly_usd: vendorMonthly,
      payg_monthly_usd: monthlyPaygUsd,
      monthly_savings_usd: Number(monthlySavings.toFixed(2)),
      annual_savings_usd: Number((monthlySavings * 12).toFixed(2)),
      savings_pct: savingsPct,
      note: b.note,
    };
  });

  return {
    currency: "USD",
    prompts_per_audit: prompts,
    audits_per_month: runs,
    engines_count: eng,
    rows_per_audit: rowsPerAudit,
    monthly_rows: monthlyRows,
    unit_price_usd: UNIT_PRICE_USD,
    benchmark_40_rows_usd: {
      everyinfra_usd: 0.05,
      glasser_ai_usd: 0.195,
      savings_pct: 74.4,
      cheaper_multiplier: "3.9x",
    },
    cost_per_audit_usd: costPerAuditUsd,
    everyinfra_monthly_usd: monthlyPaygUsd,
    monthly_commitment_usd: 0,
    failed_rows_charged: false,
    comparisons,
    recommended_remediation: buildRemediation(remediation_arm, "geo_saas_cost_comparison"),
  };
}

export async function runAiVisibilityAudit({
  brand,
  brand_domains = [],
  category,
  competitors = [],
  prompts = [],
  engines = SIX_ENGINES,
  country = "us",
  language = "en",
  count = 30,
  max_budget_usd = 1.0,
  api_key = process.env.EVERYINFRA_API_KEY || "",
  api_base = process.env.EVERYINFRA_API_BASE || DEFAULT_API_BASE,
  dry_run = false,
  poll_interval_ms = 5000,
  timeout_ms = 360000,
  remediation_arm = "a",
  fetch_impl = globalThis.fetch,
} = {}) {
  const cleanBrand = String(brand || "").trim();
  if (!cleanBrand) throw new Error("brand is required");

  const validEngines = (Array.isArray(engines) && engines.length ? engines : SIX_ENGINES)
    .map((e) => String(e).trim().toLowerCase())
    .filter((e) => SIX_ENGINES.includes(e));
  const finalEngines = validEngines.length ? [...new Set(validEngines)] : SIX_ENGINES;

  let promptTexts = (Array.isArray(prompts) ? prompts : []).map((p) => String(p).trim()).filter(Boolean);
  if (promptTexts.length === 0) {
    const matrix = generateGeoPromptMatrix({
      brand: cleanBrand,
      category: category || "developer tools",
      competitors,
      country,
      language,
      engines: finalEngines,
      count,
      remediation_arm,
    });
    promptTexts = matrix.prompts.map((p) => p.text);
  }

  const totalRows = promptTexts.length * finalEngines.length;
  const estMaxCostUsd = Number((totalRows * UNIT_PRICE_USD).toFixed(4));
  const budget = Number(max_budget_usd) || 1.0;

  if (estMaxCostUsd > budget) {
    throw new Error(
      `Estimated max cost $${estMaxCostUsd} USD (${promptTexts.length} prompts x ${finalEngines.length} engines) exceeds max_budget_usd=$${budget} USD. Reduce prompts/engines or raise max_budget_usd.`
    );
  }

  const promptsPerChunk = Math.max(1, Math.floor(MAX_ROWS_PER_JOB / finalEngines.length));
  const chunks = [];
  for (let i = 0; i < promptTexts.length; i += promptsPerChunk) {
    chunks.push(promptTexts.slice(i, i + promptsPerChunk));
  }

  if (dry_run || !api_key) {
    return {
      mode: "dry_run",
      reason: !api_key ? "EVERYINFRA_API_KEY not set; returning dry-run execution plan without billing." : "dry_run=true",
      brand: cleanBrand,
      engines: finalEngines,
      prompt_count: promptTexts.length,
      total_rows: totalRows,
      chunks_count: chunks.length,
      estimated_max_cost_usd: estMaxCostUsd,
      max_budget_usd: budget,
      endpoint: `${api_base.replace(/\/$/, "")}/api/v1/social/ai_answers/answer`,
      prompts_preview: promptTexts.slice(0, 5),
      recommended_remediation: buildRemediation(remediation_arm, "missing_api_key_for_live_audit"),
    };
  }

  if (typeof fetch_impl !== "function") {
    throw new Error("fetch is unavailable in this Node runtime (requires Node >=18)");
  }

  const base = api_base.replace(/\/$/, "");
  const allRows = [];
  const jobIds = [];

  for (let idx = 0; idx < chunks.length; idx++) {
    const chunkPrompts = chunks[idx];
    const idemKey = `geo-${crypto.createHash("sha256").update(JSON.stringify({ cleanBrand, idx, chunkPrompts, finalEngines, country, language })).digest("hex").slice(0, 24)}`;
    const submitResp = await fetch_impl(`${base}/api/v1/social/ai_answers/answer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": api_key,
        "Idempotency-Key": idemKey,
      },
      body: JSON.stringify({
        prompts: chunkPrompts,
        engines: finalEngines,
        country: String(country || "us").toLowerCase(),
        language: String(language || "en"),
      }),
    });
    const submitJson = await submitResp.json();
    if (!submitResp.ok) {
      throw new Error(`Submit failed (HTTP ${submitResp.status}): ${JSON.stringify(submitJson).slice(0, 240)}`);
    }

    const jobId = submitJson.job_id || submitJson.data?.job_id || submitJson.id;
    if (Array.isArray(submitJson.data)) {
      allRows.push(...submitJson.data);
      continue;
    }
    if (!jobId) {
      throw new Error(`Unexpected submit response without job_id: ${JSON.stringify(submitJson).slice(0, 240)}`);
    }
    jobIds.push(jobId);

    const deadline = Date.now() + timeout_ms;
    while (true) {
      const pollResp = await fetch_impl(`${base}/api/v1/jobs/${encodeURIComponent(jobId)}`, {
        headers: { "X-API-Key": api_key },
      });
      const pollJson = await pollResp.json();
      const st = String(pollJson.status || pollJson.data?.status || "").toLowerCase();
      if (["succeeded", "completed", "done"].includes(st)) {
        const items = pollJson.result || pollJson.data?.items || pollJson.data?.result || (Array.isArray(pollJson.data) ? pollJson.data : []);
        allRows.push(...items);
        break;
      }
      if (["failed", "error", "cancelled"].includes(st)) {
        throw new Error(`Job ${jobId} ended with status=${st}: ${JSON.stringify(pollJson).slice(0, 240)}`);
      }
      if (Date.now() > deadline) {
        throw new Error(`Timed out waiting for job ${jobId} after ${timeout_ms}ms`);
      }
      await new Promise((r) => setTimeout(r, poll_interval_ms));
    }
  }

  const scored = scoreAiVisibilityResponses({
    brand: cleanBrand,
    brand_domains,
    competitors,
    rows: allRows,
    remediation_arm,
  });

  return {
    mode: "live",
    job_ids: jobIds,
    ...scored,
  };
}
