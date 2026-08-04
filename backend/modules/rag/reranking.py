"""
Cohere Evidence Reranking Module

Handles reranking of candidate chunks retrieved from ChromaDB using Cohere Rerank API v2/v1.
Preserves original chunk metadata and Chroma distance, adds rerank_score, and gracefully
falls back to original ChromaDB ranking if the API is missing or fails.
"""

import os
import logging
from typing import Any, Optional
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger(__name__)

COHERE_RERANK_MODEL = "rerank-v3.5"
COHERE_RERANK_URL = "https://api.cohere.com/v2/rerank"

try:
    import httpx
    if hasattr(httpx, "HTTPStatusError") and isinstance(httpx.HTTPStatusError, type) and issubclass(httpx.HTTPStatusError, BaseException):
        HTTPStatusError = httpx.HTTPStatusError
    else:
        class HTTPStatusError(Exception): pass

    if hasattr(httpx, "RequestError") and isinstance(httpx.RequestError, type) and issubclass(httpx.RequestError, BaseException):
        RequestError = httpx.RequestError
    else:
        class RequestError(Exception): pass
except ImportError:
    httpx = None
    class HTTPStatusError(Exception): pass
    class RequestError(Exception): pass


def get_cohere_api_key() -> Optional[str]:
    """
    Reads COHERE_API_KEY from environment variables.
    """
    return os.getenv("COHERE_API_KEY", "").strip() or None


def _create_chroma_fallback(
    chunks: list[dict[str, Any]],
    top_n: int,
    reason: str
) -> dict[str, Any]:
    """
    Helper to construct a graceful fallback result dictionary using original Chroma order.
    """
    fallback_chunks = [dict(c) for c in chunks[:top_n]]
    return {
        "chunks": fallback_chunks,
        "provider": "chroma_fallback",
        "rerank_applied": False,
        "fallback_used": True,
        "error": f"Cohere reranking unavailable: {reason}"
    }


def rerank_chunks(
    query_en: str,
    retrieved_chunks: list[dict[str, Any]],
    top_n: int = 3,
    api_key: Optional[str] = None,
    model_name: str = COHERE_RERANK_MODEL,
    timeout: float = 10.0
) -> dict[str, Any]:
    """
    Reranks candidate chunks using Cohere Rerank API.
    
    Args:
        query_en: Translated English query string.
        retrieved_chunks: Candidate chunk dicts retrieved from ChromaDB.
        top_n: Maximum top evidence chunks to return (default: 3).
        api_key: Optional Cohere API key override.
        model_name: Cohere model name.
        timeout: Request timeout seconds.
        
    Returns:
        dict containing:
            chunks: list[dict]
            provider: str ("cohere" or "chroma_fallback")
            rerank_applied: bool
            fallback_used: bool
            error: Optional[str]
    """
    # 1. Empty candidates check
    if not retrieved_chunks:
        return {
            "chunks": [],
            "provider": "none",
            "rerank_applied": False,
            "fallback_used": False,
            "error": None
        }

    # 2. Empty query check
    if not query_en or not isinstance(query_en, str) or not query_en.strip():
        return _create_chroma_fallback(retrieved_chunks, top_n, "English query (query_en) is empty")

    query_str = query_en.strip()

    # 3. API Key check
    key = api_key or get_cohere_api_key()
    if not key:
        logger.info("COHERE_API_KEY missing. Using ChromaDB fallback ranking.")
        return _create_chroma_fallback(retrieved_chunks, top_n, "COHERE_API_KEY is not configured")

    # 4. Check httpx availability
    global httpx
    if httpx is None:
        try:
            import httpx as _httpx
            httpx = _httpx
        except ImportError:
            return _create_chroma_fallback(retrieved_chunks, top_n, "httpx package is not installed")

    # 5. Extract candidate text strings for single batch request
    documents = [c.get("text", "") for c in retrieved_chunks]
    
    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": model_name,
        "query": query_str,
        "documents": documents,
        "top_n": min(top_n, len(retrieved_chunks))
    }

    # 6. Execute Cohere API call
    try:
        response = httpx.post(COHERE_RERANK_URL, headers=headers, json=payload, timeout=timeout)
        response.raise_for_status()
        data = response.json()
        
        results = data.get("results")
        if not results or not isinstance(results, list):
            logger.warning("Cohere API returned empty or invalid results array.")
            return _create_chroma_fallback(retrieved_chunks, top_n, "Malformed Cohere API response")

        reranked_chunks: list[dict[str, Any]] = []
        seen_ids: set[str] = set()

        for item in results:
            if not isinstance(item, dict):
                continue
            idx = item.get("index")
            rel_score = item.get("relevance_score")

            if idx is None or not isinstance(idx, int) or idx < 0 or idx >= len(retrieved_chunks):
                logger.warning(f"Cohere returned index {idx} out of range [0, {len(retrieved_chunks)-1}].")
                continue

            orig_chunk = retrieved_chunks[idx]
            chunk_id = orig_chunk.get("chunk_id", f"chunk_{idx}")

            if chunk_id in seen_ids:
                continue
            seen_ids.add(chunk_id)

            # Copy original chunk to preserve metadata and Chroma distance, append rerank_score
            chunk_copy = dict(orig_chunk)
            if rel_score is not None:
                chunk_copy["rerank_score"] = float(rel_score)
            reranked_chunks.append(chunk_copy)

        if not reranked_chunks:
            return _create_chroma_fallback(retrieved_chunks, top_n, "No valid candidate index mapped from response")

        return {
            "chunks": reranked_chunks[:top_n],
            "provider": "cohere",
            "rerank_applied": True,
            "fallback_used": False,
            "error": None
        }

    except HTTPStatusError as exc:
        code = getattr(getattr(exc, "response", None), "status_code", "Unknown")
        text = getattr(getattr(exc, "response", None), "text", str(exc))
        logger.error(f"Cohere API HTTP error {code}: {text}")
        return _create_chroma_fallback(retrieved_chunks, top_n, f"HTTP error {code}")
    except RequestError as exc:
        logger.error(f"Cohere API network error: {exc}")
        return _create_chroma_fallback(retrieved_chunks, top_n, f"Network failure ({exc})")
    except Exception as exc:
        logger.error(f"Cohere API reranking error: {exc}")
        return _create_chroma_fallback(retrieved_chunks, top_n, str(exc))
