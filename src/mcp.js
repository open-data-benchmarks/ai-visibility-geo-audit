import readline from "node:readline";
import {
  SIX_ENGINES,
  compareGeoAuditTco,
  generateGeoPromptMatrix,
  runAiVisibilityAudit,
  scoreAiVisibilityResponses,
} from "./core.js";

const SERVER_INFO = {
  name: "ai-visibility-geo-audit",
  version: "0.1.0",
};

export const TOOLS = [
  {
    name: "generate_geo_prompt_matrix",
    title: "Generate GEO Prompt Matrix",
    description:
      "Generate a 5-stage buyer-intent prompt pack (discovery, comparison, alternative, pricing, trust) for AI visibility auditing across 6 AI engines and estimate exact USD API cost offline (zero API key required).",
    annotations: {
      title: "Generate GEO Prompt Matrix",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["brand", "category"],
      properties: {
        brand: { type: "string", description: "Target brand or product name to audit (e.g., 'Acme Cloud')." },
        category: { type: "string", description: "Product category buyers search for (e.g., 'web scraping API')." },
        competitors: {
          type: "array",
          items: { type: "string" },
          description: "List of competitor brand names to benchmark head-to-head.",
        },
        target_audience: { type: "string", description: "Buyer persona (default: 'engineering teams')." },
        country: { type: "string", description: "Two-letter country code for geo-localized prompts (default: 'us')." },
        language: { type: "string", description: "Interface language code such as 'en' or 'zh-CN' (default: 'en')." },
        engines: {
          type: "array",
          items: { type: "string", enum: SIX_ENGINES },
          description: "Subset of the 6 AI engines to include (default: all 6).",
        },
        count: { type: "integer", minimum: 5, maximum: 60, description: "Number of prompts to generate (default: 30)." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional experiment arm variant." },
      },
    },
  },
  {
    name: "score_ai_visibility_responses",
    title: "Score AI Visibility & Citations",
    description:
      "Deterministically score multi-engine AI responses offline: computes Brand Visibility Score (0-100), Competitor Dominance leaderboard, exact Citation URL leaderboard split into Third-Party Editorial vs Competitor Official vs Own Brand, and Markdown report.",
    annotations: {
      title: "Score AI Visibility & Citations",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["brand", "rows"],
      properties: {
        brand: { type: "string", description: "Target brand name to score." },
        brand_domains: {
          type: "array",
          items: { type: "string" },
          description: "Owned brand domains used to detect own-brand citations (e.g., ['acme.dev']).",
        },
        competitors: {
          type: "array",
          items: { type: "string" },
          description: "Competitor specs as 'Name:domain.com' or plain 'Name' (e.g., ['Apify:apify.com', 'Bright Data:brightdata.com']).",
        },
        rows: {
          type: "array",
          items: { type: "object" },
          description: "Array of AI answer rows ({engine, prompt, status, answer_text, answer_markdown, citations, links}).",
        },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional experiment arm variant." },
      },
    },
  },
  {
    name: "compare_geo_audit_tco",
    title: "Compare GEO Audit USD TCO",
    description:
      "Compare monthly and annual USD spend of running pay-as-you-go 6-engine AI visibility audits ($0.00125/answered row, $0 minimum) versus monthly GEO SaaS subscriptions (Otterly.ai, Peec AI, AthenaHQ, Profound).",
    annotations: {
      title: "Compare GEO Audit USD TCO",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        prompts_per_audit: { type: "integer", minimum: 1, description: "Number of buyer prompts per audit run (default: 30)." },
        audits_per_month: { type: "integer", minimum: 1, description: "How many audit runs per month (default: 4)." },
        engines_count: { type: "integer", minimum: 1, maximum: 6, description: "Number of AI engines per prompt (default: 6)." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional experiment arm variant." },
      },
    },
  },
  {
    name: "run_ai_visibility_audit",
    title: "Run Live 6-Engine GEO Audit",
    description:
      "Execute a live 6-engine AI visibility audit via EveryInfra /api/v1/social/ai_answers/answer (auto-chunked <=100 rows/job with Idempotency-Key and hard max_budget_usd guard). Safely returns a dry-run cost plan if EVERYINFRA_API_KEY is unset.",
    annotations: {
      title: "Run Live 6-Engine GEO Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["brand"],
      properties: {
        brand: { type: "string", description: "Target brand name to audit." },
        brand_domains: {
          type: "array",
          items: { type: "string" },
          description: "Owned brand domains to track own-site citations.",
        },
        category: { type: "string", description: "Product category used to auto-generate prompts if prompts[] is omitted." },
        competitors: {
          type: "array",
          items: { type: "string" },
          description: "Competitors as 'Name:domain.com' or 'Name'.",
        },
        prompts: {
          type: "array",
          items: { type: "string" },
          description: "Optional custom buyer-intent prompts (auto-generated if omitted).",
        },
        engines: {
          type: "array",
          items: { type: "string", enum: SIX_ENGINES },
          description: "AI engines to query (default: all 6).",
        },
        country: { type: "string", description: "Two-letter country code (default: 'us')." },
        language: { type: "string", description: "Language code for Google AI Overview (default: 'en')." },
        count: { type: "integer", minimum: 5, maximum: 60, description: "Auto-generated prompt count when prompts[] omitted (default: 30)." },
        max_budget_usd: { type: "number", minimum: 0.01, description: "Hard USD spending cap guard before submitting any job (default: 1.0)." },
        dry_run: { type: "boolean", description: "When true, return execution plan & cost estimate without calling the API." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional experiment arm variant." },
      },
    },
  },
];

async function handleToolCall(name, args) {
  switch (name) {
    case "generate_geo_prompt_matrix":
      return generateGeoPromptMatrix(args || {});
    case "score_ai_visibility_responses":
      return scoreAiVisibilityResponses(args || {});
    case "compare_geo_audit_tco":
      return compareGeoAuditTco(args || {});
    case "run_ai_visibility_audit":
      return await runAiVisibilityAudit(args || {});
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");

  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      return;
    }
    const { id, method, params } = msg;
    if (method === "notifications/initialized") return;

    try {
      if (method === "initialize") {
        send({
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: { tools: { listChanged: false } },
            serverInfo: SERVER_INFO,
          },
        });
      } else if (method === "tools/list") {
        send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      } else if (method === "tools/call") {
        const result = await handleToolCall(params?.name, params?.arguments);
        send({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] },
        });
      } else if (method === "ping") {
        send({ jsonrpc: "2.0", id, result: {} });
      } else if (id !== undefined) {
        send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
      }
    } catch (err) {
      if (id !== undefined) {
        send({
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [{ type: "text", text: JSON.stringify({ error: err?.message || String(err) }, null, 2) }],
          },
        });
      }
    }
  });
}
