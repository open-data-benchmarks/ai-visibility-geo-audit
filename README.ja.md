# ai-visibility-geo-audit

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit)
[![PyPI version](https://img.shields.io/pypi/v/ai-visibility-geo-audit)](https://pypi.org/project/ai-visibility-geo-audit/)
[![CI](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-aivis-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-aivis-ja-b1)

> **オープンソース・月額無料（$0）の 6 大 AI エンジン対応 GEO / AI 可視性監査 MCP サーバー・CLI・Agent Skill**

**ChatGPT・Perplexity・Gemini・Google AI Overview・Google AI Mode・Copilot** の全 6 エンジンに対応。10 問×4 エンジン（40 行）を **$0.05 USD**（Glasser.ai の $0.195 より **3.9 倍安い / -74.4%**）、30 問×6 エンジン（180 行）でも **$0.225 USD** で監査できます。`Named` vs `Named First` スコア、サードパーティ掲載 vs 競合公式を分離した引用 URL ランキング、無料 Top-3 アウトリーチリストを出力。

> オフライン分析ツール（プロンプト生成・スコアリング・TCO 比較）は完全 $0・API キー不要で動作します。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/hero-demo.gif" alt="ai-visibility-geo-audit demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
# Agent Skill を 1 行で導入（Claude Code / Cursor / Cline / Codex）:
npx skills add open-data-benchmarks/ai-visibility-geo-audit

claude mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
codex mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
uvx ai-visibility-geo-audit prompts --brand "AcmeData" --category "web scraping API" --competitors "Apify,Bright Data" --count 30 --pretty
uvx ai-visibility-geo-audit tco --prompts 30 --runs 4 --engines 6 --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `generate_geo_prompt_matrix` | 5–60 問の購買意図プロンプト生成＆6 エンジン USD 見積（オフライン） |
| `score_ai_visibility_responses` | Named / Named First スコア・競合優位度・引用 URL ランキング＆Top-3 Hit List |
| `compare_geo_audit_tco` | Glasser.ai（$0.195）や月額 $189–$499 GEO SaaS との USD コスト比較 |
| `run_ai_visibility_audit` | 6 大 AI エンジン実測実行（100 行自動分割・上限 USD ガード・失敗行 $0） |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/architecture.svg" alt="ai-visibility-geo-audit architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,142 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-aivis-a-b1) · [アカウント作成](https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1)。

<!-- mcp-name: io.github.open-data-benchmarks/ai-visibility-geo-audit -->
