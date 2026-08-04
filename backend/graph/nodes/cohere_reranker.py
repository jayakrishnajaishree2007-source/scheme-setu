"""
LangGraph Node: Cohere Reranker

Reranks retrieved candidate chunks using Cohere Rerank API to select Top-3 evidence chunks.
"""

from typing import Any
import logging
from backend.graph.state import SchemeSetuState
from backend.modules.rag.reranking import rerank_chunks

logger = logging.getLogger(__name__)


def cohere_reranker_node(state: SchemeSetuState) -> dict[str, Any]:
    """
    LangGraph node to rerank retrieved chunks and select top evidence.
    
    Reads:
        state["query_en"]
        state["retrieved_chunks"]
        
    Updates:
        reranked_chunks: list[dict]
        rerank_applied: bool
        rerank_fallback_used: bool
        error: Optional[str] (Preserved if upstream error exists)
    """
    retrieved_chunks = state.get("retrieved_chunks", [])
    query_en = state.get("query_en", "")
    existing_error = state.get("error")

    # If upstream error exists or no chunks to rerank
    if not retrieved_chunks:
        return {
            "reranked_chunks": [],
            "rerank_applied": False,
            "rerank_fallback_used": False,
            "error": existing_error
        }

    res = rerank_chunks(query_en=query_en, retrieved_chunks=retrieved_chunks, top_n=3)

    return {
        "reranked_chunks": res["chunks"],
        "rerank_applied": res["rerank_applied"],
        "rerank_fallback_used": res["fallback_used"],
        "error": existing_error
    }
