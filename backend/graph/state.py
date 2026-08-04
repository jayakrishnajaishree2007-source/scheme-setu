"""
LangGraph state definition for the Scheme Setu Input, Evidence & Retrieval pipeline (Member 1).
"""

from typing import TypedDict, Any, Optional


class EvidenceChunk(TypedDict, total=False):
    """
    Schema for evidence chunks passed downstream to Member 2.
    
    Attributes:
        chunk_id: Unique identifier for the chunk.
        text: Text content of the scheme evidence chunk.
        source: Source document filename or URL.
        section: Document section title or header.
        page: Page number in source document.
        score: Relevance/reranking score.
    """
    chunk_id: str
    text: str
    source: str
    section: str
    page: int
    score: float


class SchemeSetuState(TypedDict):
    """
    LangGraph state schema for Member 1 pipeline.
    
    Attributes:
        query: Raw incoming user query (e.g., in Tamil or English).
        query_en: Query translated into English for retrieval.
        language: Detected language code (e.g., 'ta', 'en').
        profile: User demographic and socio-economic profile dict.
        eligible_scheme_names: List of scheme IDs surviving deterministic pre-filtering.
        prefilter_applied: True if deterministic pre-filtering was executed against scheme rules.
        prefilter_all_excluded: True if pre-filtering evaluated rules and excluded ALL schemes.
        excluded_schemes: List of dicts describing deterministically excluded schemes with reasons.
        retrieved_chunks: Candidate evidence chunks retrieved from ChromaDB (top-K).
        reranked_chunks: Top evidence chunks selected after Cohere reranking.
        rerank_applied: True if Cohere API successfully reranked chunks.
        rerank_fallback_used: True if fallback to ChromaDB order was used.
        error: Error message string if any step in the pipeline fails, else None.
    """
    query: str
    query_en: str
    language: str
    profile: dict[str, Any]
    eligible_scheme_names: list[str]
    prefilter_applied: bool
    prefilter_all_excluded: bool
    excluded_schemes: list[dict[str, Any]]
    retrieved_chunks: list[dict[str, Any]]
    reranked_chunks: list[dict[str, Any]]
    rerank_applied: bool
    rerank_fallback_used: bool
    error: Optional[str]


def create_initial_state(
    query: str = "",
    profile: Optional[dict[str, Any]] = None
) -> SchemeSetuState:
    """
    Creates a fresh state dictionary with safe default values.
    
    Args:
        query: Initial raw user query string.
        profile: Optional user profile dict. If None, defaults to an empty dict.
        
    Returns:
        SchemeSetuState: Initialized state dictionary without shared mutable defaults.
    """
    return {
        "query": query,
        "query_en": "",
        "language": "",
        "profile": profile.copy() if profile is not None else {},
        "eligible_scheme_names": [],
        "prefilter_applied": False,
        "prefilter_all_excluded": False,
        "excluded_schemes": [],
        "retrieved_chunks": [],
        "reranked_chunks": [],
        "rerank_applied": False,
        "rerank_fallback_used": False,
        "error": None
    }
