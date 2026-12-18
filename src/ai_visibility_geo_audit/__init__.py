"""ai-visibility-geo-audit — Open-source 6-engine GEO / AI Visibility MCP, CLI & Agent Skill."""

from .core import (
    FULL_URL_CITATION_ENGINES,
    ROOT_DOMAIN_ONLY_ENGINES,
    SIX_ENGINES,
    UNIT_PRICE_USD,
    compare_geo_audit_tco,
    generate_geo_prompt_matrix,
    run_ai_visibility_audit,
    score_ai_visibility_responses,
)

__version__ = "0.1.0"
__all__ = [
    "SIX_ENGINES",
    "FULL_URL_CITATION_ENGINES",
    "ROOT_DOMAIN_ONLY_ENGINES",
    "UNIT_PRICE_USD",
    "generate_geo_prompt_matrix",
    "score_ai_visibility_responses",
    "compare_geo_audit_tco",
    "run_ai_visibility_audit",
]
