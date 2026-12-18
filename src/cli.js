import fs from "node:fs";
import {
  SIX_ENGINES,
  compareGeoAuditTco,
  generateGeoPromptMatrix,
  runAiVisibilityAudit,
  scoreAiVisibilityResponses,
} from "./core.js";
import { startMcpServer } from "./mcp.js";

function parseArgs(argv) {
  const opts = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        opts[k] = true;
      } else {
        opts[k] = next;
        i += 1;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, opts };
}

function splitCsv(val) {
  if (!val || typeof val !== "string") return [];
  return val.split(",").map((s) => s.trim()).filter(Boolean);
}

function printPrettyScore(res) {
  const t = res.totals;
  console.log(`\nAI Visibility & GEO Audit — ${res.brand}`);
  console.log("=".repeat(64));
  console.log(`Visibility Score   : ${res.visibility_score}/100 (Grade ${res.grade})`);
  console.log(`Mention Rate       : ${t.mention_rate_pct}% (${t.brand_mentions}/${t.ok_rows} ok rows, ${t.failed_rows} failed = $0.00)`);
  console.log(`First-Mention Rate : ${t.first_mention_rate_pct}% (${t.first_mentions}/${t.ok_rows})`);
  console.log(`Own-Domain Cites   : ${t.own_domain_citations} (${t.own_citation_rate_pct}% of rows)`);
  console.log(`6-Engine API Cost  : $${t.estimated_billed_usd} USD`);
  if (res.competitor_dominance.length) {
    console.log("\nCompetitor Dominance:");
    for (const c of res.competitor_dominance.slice(0, 6)) {
      console.log(`  - ${c.competitor.padEnd(18)} ${String(c.mentions).padStart(3)} mentions (${c.mention_rate_pct}%) | beat brand: ${c.beat_brand_count} | official cites: ${c.own_domain_citations}`);
    }
  }
  const tp = res.citation_leaderboard.third_party_editorial;
  if (tp.length) {
    console.log("\nTop Third-Party Citation Sources (Outreach Targets):");
    for (const u of tp.slice(0, 6)) {
      console.log(`  - [${u.citation_count}x] ${u.domain.padEnd(20)} ${u.url} (brand missing: ${u.prompts_brand_missing})`);
    }
  }
  console.log("");
}

function printPrettyTco(res) {
  console.log(`\nGEO / AI Visibility TCO Audit (${res.prompts_per_audit} prompts x ${res.engines_count} engines x ${res.audits_per_month}/mo)`);
  console.log("=".repeat(68));
  console.log(`Pay-As-You-Go 6-Engine API : $${res.cost_per_audit_usd}/audit  |  $${res.everyinfra_monthly_usd}/mo ($0 floor)`);
  for (const c of res.comparisons) {
    console.log(`  vs ${c.vendor.padEnd(26)} $${String(c.vendor_monthly_usd).padStart(6)}/mo  ->  Save $${c.monthly_savings_usd}/mo (-${c.savings_pct}%)`);
  }
  console.log("");
}

export async function runCli(argv = process.argv.slice(2)) {
  const { pos, opts } = parseArgs(argv);
  const cmd = pos[0] || "help";

  if (cmd === "mcp") {
    startMcpServer();
    return;
  }

  if (cmd === "help" || opts.help) {
    console.log(`ai-visibility-geo-audit v0.1.0 — Open-source 6-engine GEO / AI Visibility CLI & MCP

Commands:
  prompts --brand <name> --category <cat> [--competitors "A,B"] [--count 30] [--pretty]
  score   --input <rows.json> --brand <name> [--brand-domains "a.com"] [--competitors "A:a.com,B:b.com"] [--markdown|--pretty]
  tco     [--prompts 30] [--runs 4] [--engines 6] [--pretty]
  audit   --brand <name> --category <cat> [--competitors "A:a.com,B:b.com"] [--count 30] [--max-budget 1.0] [--dry-run] [--markdown|--pretty]
  mcp     Start stdio MCP server (4 Grade-A tools)
`);
    return;
  }

  if (cmd === "prompts") {
    const res = generateGeoPromptMatrix({
      brand: opts.brand,
      category: opts.category,
      competitors: splitCsv(opts.competitors),
      target_audience: opts.audience,
      country: opts.country,
      language: opts.language,
      engines: opts.engines ? splitCsv(opts.engines) : SIX_ENGINES,
      count: opts.count ? Number(opts.count) : 30,
      remediation_arm: opts.arm || "a",
    });
    if (opts.pretty) {
      console.log(`\nGEO Prompt Matrix for ${res.brand} (${res.prompt_count} prompts x ${res.engines.length} engines = ${res.total_engine_rows} rows | max $${res.estimated_max_cost_usd} USD)`);
      for (const p of res.prompts.slice(0, 10)) {
        console.log(`  [${p.id} · ${p.stage.padEnd(11)}] ${p.text}`);
      }
      if (res.prompts.length > 10) console.log(`  ... +${res.prompts.length - 10} more prompts (omit --pretty for full JSON)\n`);
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    return;
  }

  if (cmd === "score") {
    if (!opts.input) throw new Error("--input <rows.json> is required");
    const raw = JSON.parse(fs.readFileSync(opts.input, "utf-8"));
    const rows = Array.isArray(raw) ? raw : raw.rows || raw.data || [];
    const res = scoreAiVisibilityResponses({
      brand: opts.brand,
      brand_domains: splitCsv(opts["brand-domains"] || opts["brand-domain"]),
      competitors: splitCsv(opts.competitors),
      rows,
      remediation_arm: opts.arm || "a",
    });
    if (opts.markdown) console.log(res.markdown_report);
    else if (opts.pretty) printPrettyScore(res);
    else console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "tco") {
    const res = compareGeoAuditTco({
      prompts_per_audit: opts.prompts ? Number(opts.prompts) : 30,
      audits_per_month: opts.runs ? Number(opts.runs) : 4,
      engines_count: opts.engines ? Number(opts.engines) : 6,
      remediation_arm: opts.arm || "a",
    });
    if (opts.pretty) printPrettyTco(res);
    else console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "audit") {
    const res = await runAiVisibilityAudit({
      brand: opts.brand,
      brand_domains: splitCsv(opts["brand-domains"] || opts["brand-domain"]),
      category: opts.category,
      competitors: splitCsv(opts.competitors),
      engines: opts.engines ? splitCsv(opts.engines) : SIX_ENGINES,
      country: opts.country,
      language: opts.language,
      count: opts.count ? Number(opts.count) : 30,
      max_budget_usd: opts["max-budget"] ? Number(opts["max-budget"]) : 1.0,
      dry_run: Boolean(opts["dry-run"]),
      remediation_arm: opts.arm || "a",
    });
    if (opts.markdown && res.markdown_report) console.log(res.markdown_report);
    else if (opts.pretty && res.totals) printPrettyScore(res);
    else console.log(JSON.stringify(res, null, 2));
    return;
  }

  throw new Error(`Unknown command: ${cmd}. Run with --help.`);
}
