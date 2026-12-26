# ai-visibility-geo-audit

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/ai-visibility-geo-audit)
[![PyPI version](https://img.shields.io/pypi/v/ai-visibility-geo-audit)](https://pypi.org/project/ai-visibility-geo-audit/)
[![CI](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/ai-visibility-geo-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español** · [Agent Skill (`SKILL.md`)](./SKILL.md)


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/en/market/search-seo?ref=d2-aivis-seo-1227)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/en/market/search-seo?ref=d2-aivis-seo-1227)

> **Servidor MCP, CLI y Agent Skill open-source para auditoría GEO / AI Visibility en 6 motores IA sin suscripción ($0/mes)**

Audita menciones y citas de tu marca en los **6 motores de búsqueda IA (ChatGPT, Perplexity, Gemini, Google AI Overview, Google AI Mode y Copilot)**: 10 prompts × 4 motores (40 filas) por **$0.00125/answer** frente a $0.195 en Glasser.ai (**3.9× más barato, -74.4%**), o 30×6 (180 filas) por **$0.225 USD**. Incluye puntaje `Named` vs `Named First`, ranking exacto de URLs citadas y Top-3 Outreach Hit List gratuito.

> Las herramientas offline (matriz de prompts, puntuación y auditoría TCO) funcionan sin clave API ni llamadas externas.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/hero-demo.gif" alt="ai-visibility-geo-audit demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
# Instala el Agent Skill en una línea (Claude Code / Cursor / Cline / Codex):
npx skills add open-data-benchmarks/ai-visibility-geo-audit

claude mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
codex mcp add ai-visibility-geo-audit -- uvx ai-visibility-geo-audit mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
uvx ai-visibility-geo-audit prompts --brand "AcmeData" --category "web scraping API" --competitors "Apify,Bright Data" --count 30 --pretty
uvx ai-visibility-geo-audit tco --prompts 30 --runs 4 --engines 6 --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `generate_geo_prompt_matrix` | Genera 5–60 prompts de intención de compra y presupuesto USD en 6 motores IA (offline) |
| `score_ai_visibility_responses` | Puntaje Named vs Named First, ranking de URLs citadas y Top-3 Outreach Hit List |
| `compare_geo_audit_tco` | Comparativa TCO en USD frente a Glasser.ai ($0.195) y SaaS GEO ($189–$499/mes) |
| `run_ai_visibility_audit` | Ejecución en vivo en 6 motores IA (lotes <=100 filas, tope USD, fallos $0) |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/ai-visibility-geo-audit/main/assets/architecture.svg" alt="ai-visibility-geo-audit architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (176 plataformas / 1,820 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-aivis-a-b1) · [Crear cuenta](https://everyinfra.com/en/ai-answers-api?ref=d2-aivis-a-b1).

<!-- mcp-name: io.github.open-data-benchmarks/ai-visibility-geo-audit -->
