"""
Member 1 Handoff Contract Module

Defines and validates the exact contract boundary between Member 1 (Input, Evidence & Retrieval Engineer)
and Member 2 (Consensus & Verification Engine).

CONTRACT SPECIFICATION:
{
    "question_english": str,
    "paragraphs": list[str]  # 0 to 3 evidence strings
}
"""

import json
import logging
from typing import Any, Optional
from backend.graph.state import SchemeSetuState

logger = logging.getLogger(__name__)


def build_member1_handoff(
    question_english: str,
    reranked_chunks: list[dict[str, Any]]
) -> dict[str, Any]:
    """
    Constructs and validates the canonical Member 1 -> Member 2 handoff dictionary.
    
    Args:
        question_english: Translated English user query string.
        reranked_chunks: Top evidence chunk dicts selected by retrieval/reranking.
        
    Returns:
        dict with exact keys: "question_english" and "paragraphs".
        
    Raises:
        ValueError: If input format is invalid or serialization fails.
    """
    q_str = (question_english or "").strip()
    
    paragraphs: list[str] = []
    seen_texts: set[str] = set()

    if isinstance(reranked_chunks, list):
        for chunk in reranked_chunks:
            if not isinstance(chunk, dict):
                continue
            text = chunk.get("text")
            if text and isinstance(text, str):
                cleaned_text = text.strip()
                if cleaned_text and cleaned_text not in seen_texts:
                    seen_texts.add(cleaned_text)
                    paragraphs.append(cleaned_text)
                    if len(paragraphs) == 3:
                        break

    handoff = {
        "question_english": q_str,
        "paragraphs": paragraphs
    }

    # Strict JSON-serializability check
    try:
        json.dumps(handoff)
    except Exception as exc:
        raise ValueError(f"Member 1 handoff contract serialization failed: {exc}")

    return handoff


def format_pipeline_result(state: SchemeSetuState) -> dict[str, Any]:
    """
    Formats the complete internal state into a clean Member 1 pipeline response
    containing status, diagnostics, and the canonical Member 2 handoff object.
    
    Args:
        state: Final graph state dictionary.
        
    Returns:
        dict containing:
            success (bool)
            status (str)
            handoff (dict)
            diagnostics (dict)
            error (Optional[str])
    """
    query_en = state.get("query_en", "")
    reranked_chunks = state.get("reranked_chunks", [])
    error = state.get("error")

    # Build canonical handoff
    handoff = build_member1_handoff(query_en, reranked_chunks)

    # Determine pipeline status
    if error and ("query" in error.lower() or "input" in error.lower()):
        status = "INVALID_QUERY"
        success = False
    elif error and ("translation" in error.lower() or "sarvam" in error.lower()):
        status = "TRANSLATION_FAILED"
        success = False
    elif error:
        status = "PIPELINE_ERROR"
        success = False
    elif not handoff["paragraphs"]:
        status = "NO_EVIDENCE"
        success = False
    else:
        status = "READY_FOR_MEMBER_2"
        success = True

    diagnostics = {
        "language": state.get("language", ""),
        "prefilter_applied": state.get("prefilter_applied", False),
        "prefilter_all_excluded": state.get("prefilter_all_excluded", False),
        "retrieved_count": len(state.get("retrieved_chunks", [])),
        "reranked_count": len(state.get("reranked_chunks", [])),
        "rerank_applied": state.get("rerank_applied", False),
        "rerank_fallback_used": state.get("rerank_fallback_used", False)
    }

    return {
        "success": success,
        "status": status,
        "handoff": handoff,
        "diagnostics": diagnostics,
        "error": error
    }
