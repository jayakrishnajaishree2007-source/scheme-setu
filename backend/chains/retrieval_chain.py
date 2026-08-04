"""
Retrieval Chain assembly using LangGraph.

Constructs and compiles the Member 1 input, evidence & retrieval workflow graph.
"""

from typing import Any, Optional
from backend.graph.state import SchemeSetuState, create_initial_state
from backend.modules.rag.retrieval import retrieve_candidate_chunks
from backend.modules.rag.reranking import rerank_chunks


def run_retrieval_chain(
    query: str,
    eligible_scheme_names: Optional[list[str]] = None,
    top_k: int = 4,
    top_n: int = 3
) -> dict[str, Any]:
    """
    Executes a direct retrieval and reranking call, returning an updated state object.
    
    Args:
        query: User input query string.
        eligible_scheme_names: Optional scheme filter list.
        top_k: Number of candidate chunks to retrieve from vector store (default: 4).
        top_n: Number of final evidence chunks after Cohere reranking (default: 3).
        
    Returns:
        SchemeSetuState updated with retrieved_chunks and reranked_chunks.
    """
    state = create_initial_state(query=query)
    state["query_en"] = query
    state["eligible_scheme_names"] = eligible_scheme_names or []
    
    try:
        chunks = retrieve_candidate_chunks(
            query_en=query,
            eligible_scheme_names=eligible_scheme_names,
            top_k=top_k
        )
        state["retrieved_chunks"] = chunks
        
        # Rerank retrieved candidate chunks
        rerank_res = rerank_chunks(query_en=query, retrieved_chunks=chunks, top_n=top_n)
        state["reranked_chunks"] = rerank_res["chunks"]
        state["rerank_applied"] = rerank_res["rerank_applied"]
        state["rerank_fallback_used"] = rerank_res["fallback_used"]
        
    except Exception as exc:
        state["error"] = f"Retrieval chain error: {str(exc)}"
        state["retrieved_chunks"] = []
        state["reranked_chunks"] = []
        
    return state


def build_retrieval_graph() -> Any:
    """
    Builds and compiles the LangGraph retrieval state graph for Member 1.
    
    Returns:
        Compiled LangGraph state graph instance.
    """
    # LangGraph workflow compilation will be wired in Step 8
    pass
