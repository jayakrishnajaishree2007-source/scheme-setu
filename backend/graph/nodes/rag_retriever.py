"""
LangGraph Node: RAG Retriever

Retrieves candidate document chunks from ChromaDB vector database.
"""

from typing import Any
import logging
from backend.graph.state import SchemeSetuState
from backend.modules.rag.retrieval import retrieve_candidate_chunks

logger = logging.getLogger(__name__)


def rag_retriever_node(state: SchemeSetuState) -> dict[str, Any]:
    """
    LangGraph node to retrieve Top-4 candidate chunks from ChromaDB.
    
    Reads:
        state["query_en"] (STRICT: does not fall back to state["query"])
        state["eligible_scheme_names"]
        state["prefilter_all_excluded"]
        
    Updates:
        retrieved_chunks: list[dict]
        error: Optional[str]
    """
    # 1. Check if all schemes were deterministically excluded by profile pre-filter
    if state.get("prefilter_all_excluded") is True:
        logger.info("All candidate schemes were deterministically excluded by profile pre-filter. Skipping vector search.")
        return {
            "retrieved_chunks": [],
            "error": None
        }

    # 2. Strict query_en requirement
    query_str = state.get("query_en", "")
    eligible_schemes = state.get("eligible_scheme_names")
    
    if not query_str or not isinstance(query_str, str) or not query_str.strip():
        existing_error = state.get("error")
        err_msg = existing_error if existing_error else "English query (query_en) is missing or empty. Cannot perform vector retrieval."
        return {
            "retrieved_chunks": [],
            "error": err_msg
        }
        
    try:
        chunks = retrieve_candidate_chunks(
            query_en=query_str,
            eligible_scheme_names=eligible_schemes,
            top_k=4
        )
        
        if not chunks and eligible_schemes and len(eligible_schemes) > 0:
            logger.info(f"No candidate chunks matched scheme filter: {eligible_schemes}")
            
        return {
            "retrieved_chunks": chunks,
            "error": None
        }
    except Exception as exc:
        logger.error(f"RAG Retriever Node failed: {exc}")
        return {
            "retrieved_chunks": [],
            "error": f"Vector retrieval error: {str(exc)}"
        }
