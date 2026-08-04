"""
LangGraph Node: Handoff Builder

Final node in the Member 1 pipeline. Validates pipeline outputs and prepares the state
for team handoff to Member 2.
"""

from typing import Any
import logging
from backend.graph.state import SchemeSetuState
from backend.contracts.member1_handoff import build_member1_handoff

logger = logging.getLogger(__name__)


def handoff_builder_node(state: SchemeSetuState) -> dict[str, Any]:
    """
    LangGraph node to construct and validate Member 1 -> Member 2 handoff output.
    
    Reads:
        state["query_en"]
        state["reranked_chunks"]
        state["error"]
        
    Returns:
        State dictionary containing verified state updates.
    """
    query_en = state.get("query_en", "")
    reranked_chunks = state.get("reranked_chunks", [])
    
    try:
        handoff = build_member1_handoff(query_en, reranked_chunks)
        logger.info(f"Member 1 Handoff generated successfully with {len(handoff['paragraphs'])} evidence paragraphs.")
        return {
            "error": state.get("error")
        }
    except Exception as exc:
        logger.error(f"Handoff Builder Node failed: {exc}")
        return {
            "error": f"Handoff construction error: {str(exc)}"
        }
