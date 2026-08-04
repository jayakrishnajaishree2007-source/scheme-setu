"""
RAG Retrieval Module

Handles vector similarity search over persistent ChromaDB collections,
optional scheme pre-filtering, and candidate chunk normalization for Member 1.
"""

from pathlib import Path
from typing import Any, Optional
import logging

from backend.modules.rag.ingestion import (
    get_embedding_model,
    get_chroma_collection,
    normalize_scheme_id
)

logger = logging.getLogger(__name__)


def build_chroma_where_filter(
    eligible_scheme_names: Optional[list[str]] = None
) -> Optional[dict[str, Any]]:
    """
    Constructs a ChromaDB metadata 'where' filter from scheme names/IDs.
    
    Rules:
        - None or empty list: returns None (searches all indexed schemes).
        - Single scheme: returns {"scheme_id": normalized_scheme_id}.
        - Multiple schemes: returns {"scheme_id": {"$in": [normalized_scheme_ids]}}.
    """
    if not eligible_scheme_names:
        return None
        
    normalized_ids: list[str] = []
    for name in eligible_scheme_names:
        if name and isinstance(name, str):
            norm = normalize_scheme_id(name)
            if norm and norm not in normalized_ids:
                normalized_ids.append(norm)
                
    if not normalized_ids:
        return None
    elif len(normalized_ids) == 1:
        return {"scheme_id": normalized_ids[0]}
    else:
        return {"scheme_id": {"$in": normalized_ids}}


def normalize_chroma_results(results: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Converts raw ChromaDB query response lists into clean structured chunk dicts.
    Preserves exact ChromaDB ranking order and distance metric.
    """
    normalized_chunks: list[dict[str, Any]] = []
    
    if not results or "documents" not in results or not results["documents"]:
        return normalized_chunks
        
    documents_list = results["documents"][0] if results["documents"] else []
    metadatas_list = results.get("metadatas", [[]])[0] if results.get("metadatas") else []
    distances_list = results.get("distances", [[]])[0] if results.get("distances") else []
    ids_list = results.get("ids", [[]])[0] if results.get("ids") else []
    
    for idx, doc_text in enumerate(documents_list):
        meta = metadatas_list[idx] if idx < len(metadatas_list) else {}
        distance = float(distances_list[idx]) if idx < len(distances_list) else 0.0
        chunk_id = ids_list[idx] if idx < len(ids_list) else meta.get("chunk_id", f"chunk_{idx}")
        
        chunk = {
            "chunk_id": chunk_id,
            "text": doc_text,
            "source": meta.get("source", "unknown"),
            "page": meta.get("page", 1),
            "section": meta.get("section", f"Page {meta.get('page', 1)}"),
            "scheme_id": meta.get("scheme_id", "unknown"),
            "scheme_name": meta.get("scheme_name", "Unknown Scheme"),
            "distance": distance
        }
        normalized_chunks.append(chunk)
        
    return normalized_chunks


def retrieve_candidate_chunks(
    query_en: str,
    eligible_scheme_names: Optional[list[str]] = None,
    top_k: int = 4,
    chroma_dir: Optional[Path] = None,
    collection_name: str = "scheme_documents",
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2"
) -> list[dict[str, Any]]:
    """
    Retrieves top_k candidate chunks from ChromaDB vector collection matching query_en.
    
    Args:
        query_en: Query string in English.
        eligible_scheme_names: Optional list of scheme names/IDs to restrict search.
        top_k: Maximum candidate chunks to retrieve (default: 4).
        chroma_dir: Directory containing ChromaDB persistent store.
        collection_name: Name of Chroma collection.
        model_name: Embedding model name.
        
    Returns:
        List of normalized candidate chunk dicts in ranking order.
    """
    # 1. Query validation
    if not query_en or not isinstance(query_en, str) or not query_en.strip():
        logger.info("Query is empty or invalid. Skipping vector search.")
        return []
        
    query_str = query_en.strip()
    
    if chroma_dir is None:
        chroma_dir = Path(__file__).resolve().parent.parent.parent.parent / "backend" / "chroma_store"
        
    # 2. Check collection existence & record count
    try:
        collection = get_chroma_collection(chroma_dir=chroma_dir, collection_name=collection_name)
        if collection.count() == 0:
            logger.warning("Chroma collection is empty. Returning 0 chunks.")
            return []
    except Exception as exc:
        logger.error(f"Failed to access ChromaDB collection: {exc}")
        raise exc

    # 3. Build metadata filter
    where_filter = build_chroma_where_filter(eligible_scheme_names)
    
    # 4. Generate query embedding using exact same sentence-transformers model
    model = get_embedding_model(model_name=model_name)
    query_embeddings = model.encode([query_str], show_progress_bar=False).tolist()
    
    # 5. Query collection
    try:
        results = collection.query(
            query_embeddings=query_embeddings,
            n_results=top_k,
            where=where_filter,
            include=["documents", "metadatas", "distances"]
        )
    except Exception as exc:
        logger.error(f"ChromaDB query execution failed: {exc}")
        raise exc
        
    # 6. Normalize and return results (sliced to top_k)
    return normalize_chroma_results(results)[:top_k]


def rerank_chunks(query_en: str, chunks: list[dict[str, Any]], top_n: int = 3) -> list[dict[str, Any]]:
    """
    Placeholder for Cohere reranking (Step 7).
    """
    # TODO: Implement Cohere reranking API call in Step 7
    return chunks[:top_n]
