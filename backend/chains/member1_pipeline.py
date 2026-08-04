"""
Member 1 Unified Pipeline Runner

Primary entry point for Member 1: Input, Evidence & Retrieval Engineer.
Executes language detection, Tamil translation, profile pre-filtering, ChromaDB retrieval,
Cohere reranking, and produces the canonical Member 2 handoff contract.
"""

import logging
from typing import Any, Optional

from backend.graph.state import create_initial_state
from backend.graph.graph import build_member1_graph
from backend.contracts.member1_handoff import format_pipeline_result

logger = logging.getLogger(__name__)


def run_member1_pipeline(
    query: str,
    profile: Optional[dict[str, Any]] = None,
    rules_file: Any = None
) -> dict[str, Any]:
    """
    Executes the full Member 1 input, evidence & retrieval pipeline.
    
    Args:
        query: User question string (in Tamil or English).
        profile: Optional user demographic/socio-economic profile dictionary.
        rules_file: Optional path to scheme rules JSON file (for test fixtures).
        
    Returns:
        dict containing:
            success (bool): True if query valid and >=1 evidence paragraph produced.
            status (str): "READY_FOR_MEMBER_2", "NO_EVIDENCE", "INVALID_QUERY", "TRANSLATION_FAILED", "PIPELINE_ERROR".
            handoff (dict): Canonical Member 2 handoff object {"question_english": str, "paragraphs": list[str]}.
            diagnostics (dict): Pipeline execution telemetry.
            error (Optional[str]): Error details if any step failed.
    """
    # 1. Input Validation
    if not query or not isinstance(query, str) or not query.strip():
        state = create_initial_state(query="")
        state["error"] = "Input query string is missing or empty."
        return format_pipeline_result(state)

    clean_query = query.strip()
    profile_dict = profile if isinstance(profile, dict) else {}

    # 2. Create Initial State
    initial_state = create_initial_state(query=clean_query, profile=profile_dict)

    # 3. Execute Graph Runner
    try:
        runner = build_member1_graph(rules_file=rules_file)
        final_state = runner.invoke(initial_state)
        return format_pipeline_result(final_state)
    except Exception as exc:
        logger.error(f"Member 1 Pipeline execution failed: {exc}")
        err_state = create_initial_state(query=clean_query, profile=profile_dict)
        err_state["error"] = f"Pipeline execution error: {str(exc)}"
        return format_pipeline_result(err_state)
