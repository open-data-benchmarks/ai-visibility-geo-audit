# ai-visibility-geo-audit（开源 6 引擎 AI 可见度与 GEO 审计 MCP / CLI / Skill）

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit)
[![PyPI version](https://img.shields.io/pypi/v/ai-visibility-geo-audit)](https://pypi.org/project/ai-visibility-geo-audit/)
[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-npx%20skills%20add-38BDF8.svg)](#快速接入)
[![CI](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 同步调用失败不收费 · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/en/market/search-seo?ref=d2-aivis-seo-1227) · 或免注册即买即用 Key（`$10` 起，[`/en/prepaid`](https://everyinfra.com/en/prepaid?ref=d2-pf-zh-b1)，余额永不过期）

开源零月费 **GEO / AI 搜索可见度审计工具**，同时提供 **MCP Server + CLI + Agent Skill (`SKILL.md`)**，覆盖全部 **6 大 AI 引擎**（ChatGPT、Perplexity、Gemini、Google AI Overview、Google AI Mode、Copilot）。

- **比 Glasser.ai 便宜 3.9 倍（省 74.4%）**：同款 10 题 × 4 引擎（40 行）仅 **5 美分**（`$0.00125`/条）（Glasser.ai 收 **$0.195**）；跑满 **30 题 × 6 引擎（180 行）仅 $0.225 USD**，零月费保底，未作答/超时行 `$0` 计费。
- **`Named` vs `Named First` 双维得分**：不仅统计品牌提及率，更精确衡量你在 AI 回答中拿下 **首位推荐（#1）** 的胜率与竞品霸榜次数。
- **精确引用源 URL 排行榜 + 免费 Top-3 外联 Hit List**：自动区分 **第三方榜单/评测/社区**、**竞品官网** 与 **自有官网**（主抓 `chatgpt`/`perplexity`/`gemini`/`copilot` 具体文章 URL，同步兼容 `google_ai_overview`/`google_ai_mode` 根域+标题）。

> **托管 API 定价说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（10 问句 × 4 引擎仅 5 美分（`$0.00125`/条），30 × 6 全矩阵 $0.225，$0/月订阅费，同步调用失败不收费）**，覆盖 ChatGPT、Perplexity、Gemini、Google AI Overview、Google AI Mode 与 Copilot。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/hero-demo.gif" alt="ai-visibility-geo-audit 6 引擎 GEO 审计动效演示" width="820" />
</p>

## 费用对比（USD）

| 方案 | 10 题 × 4 引擎（40 行） | 30 题 × 6 引擎（180 行） | 覆盖 AI 引擎 | 保底月费 |
|---|---:|---:|---|---:|
| **`ai-visibility-geo-audit` + EveryInfra** | **5 cents (`40×$0.00125`)** | **$0.225** | **全部 6 家** | **$0** |
| Glasser.ai (`/ai-visibility`) | $0.195（**贵 3.9×**） | 不支持（仅 4 家） | 4 家 | $0 |
| Otterly.ai / Peec AI / AthenaHQ / Profound | — | — | 2–5 家 | $189–$499/月 |

## 快速接入

```bash
# Claude Code / Cursor / Cline / Codex 一键安装 Agent Skill
npx skills add open-data-benchmarks/ai-visibility-geo-audit

# Claude Code 一键接入 MCP（PyPI / uvx 零安装）
claude mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp

# 零密钥离线生成 30 题买家意图矩阵与 6 引擎 USD 报价
uvx ai-visibility-geo-audit prompts --brand "AcmeData" --category "web scraping API" --competitors "Apify,Bright Data" --count 30 --pretty

# 零密钥对比 Glasser.ai 与月费 GEO SaaS 成本
uvx ai-visibility-geo-audit tco --prompts 30 --runs 4 --engines 6 --pretty
```

## 架构与数据流

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/architecture.svg" alt="ai-visibility-geo-audit 本地与 6 引擎架构图" width="880" />
</p>

获取按量付费 Key（零月费、失败行不收费）：[everyinfra.com/en/ai-answers-api](https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1)。
