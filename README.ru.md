# ai-visibility-geo-audit

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit)
[![PyPI version](https://img.shields.io/pypi/v/ai-visibility-geo-audit)](https://pypi.org/project/ai-visibility-geo-audit/)
[![CI](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/en/market/search-seo?ref=d2-aivis-seo-1227)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/en/market/search-seo?ref=d2-aivis-seo-1227)

> **Open-source MCP-сервер, CLI и Agent Skill для GEO / AI Visibility аудита по 6 ИИ-движкам без подписки ($0/мес)**

Проверяет видимость бренда сразу в **6 ИИ-поисковиках (ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode, Copilot)**: 10 промптов × 4 движка (40 строк) стоят **$0.00125/answer** вместо $0.195 у Glasser.ai (**в 3.9× дешевле, -74.4%**), а полный аудит 30×6 (180 строк) — **$0.225 USD**. Считает `Named` vs `Named First`, разделяет цитаты на сторонние рейтинги и сайты конкурентов, и выдаёт бесплатный Top-3 Outreach Hit List.

> Офлайн-инструменты (генерация промптов, скоринг ответов, расчёт TCO) работают полностью локально без API-ключей и скрытых подписок.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/hero-demo.gif" alt="ai-visibility-geo-audit demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
# Установка Agent Skill одной командой (Claude Code / Cursor / Cline / Codex):
npx skills add open-data-benchmarks/ai-visibility-geo-audit

claude mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
codex mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
uvx ai-visibility-geo-audit prompts --brand "AcmeData" --category "web scraping API" --competitors "Apify,Bright Data" --count 30 --pretty
uvx ai-visibility-geo-audit tco --prompts 30 --runs 4 --engines 6 --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `generate_geo_prompt_matrix` | Генерация 5–60 buyer-intent промптов и смета USD по 6 ИИ-движкам (офлайн) |
| `score_ai_visibility_responses` | Оценка Named vs Named First, рейтинг цитируемых URL и бесплатный Top-3 Hit List |
| `compare_geo_audit_tco` | Сравнение USD TCO с Glasser.ai ($0.195) и GEO SaaS ($189–$499/мес) |
| `run_ai_visibility_audit` | Запуск живого аудита по 6 ИИ-движкам (авто-чанкинг <=100 строк, лимит USD, неудачные синхронные вызовы не тарифицируются) |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/architecture.svg" alt="ai-visibility-geo-audit architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (183 платформ / 1,873 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-aivis-a-b1) · [Регистрация](https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1).

<!-- mcp-name: io.github.open-data-benchmarks/ai-visibility-geo-audit -->
