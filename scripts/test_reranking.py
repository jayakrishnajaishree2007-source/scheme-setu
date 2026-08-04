"""
Scheme Setu — Evidence Reranking Test CLI Script

Tests Top-4 candidate chunk retrieval from ChromaDB and Top-3 Cohere reranking.

Usage:
  python scripts/test_reranking.py "What are the eligibility criteria for PM-KISAN?"
"""

import sys
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.modules.rag.retrieval import retrieve_candidate_chunks
from backend.modules.rag.reranking import rerank_chunks


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    parser = argparse.ArgumentParser(description="Test Cohere Evidence Reranking")
    parser.add_argument("query", nargs="?", default="What are the eligibility criteria for PM-KISAN?", help="English search query")
    parser.add_argument("--scheme", type=str, action="append", help="Filter by scheme ID (can be specified multiple times)")
    args = parser.parse_args()

    print("========================================")
    print("Scheme Setu — Evidence Reranking Test")
    print("========================================\n")
    print(f"Query:\n{args.query}\n")

    schemes = args.scheme if args.scheme else None
    if schemes:
        print(f"Scheme Filter:\n{', '.join(schemes)}\n")

    # Step 1: Retrieve Top-4 from ChromaDB
    try:
        candidates = retrieve_candidate_chunks(
            query_en=args.query,
            eligible_scheme_names=schemes,
            top_k=4
        )
    except Exception as exc:
        print(f"Retrieval Error:\n{exc}\n")
        return

    print(f"Retrieved Candidates:\n{len(candidates)}\n")

    if not candidates:
        print("No evidence candidates are available for reranking.")
        print("Add official scheme PDFs to data/schemes/raw/ and run:")
        print("  python scripts/ingest.py\n")
        return

    # Step 2: Rerank using Cohere (Top-3)
    res = rerank_chunks(query_en=args.query, retrieved_chunks=candidates, top_n=3)

    print(f"Reranking Provider:\n{res['provider']}\n")
    print(f"Rerank Applied:\n{'YES' if res['rerank_applied'] else 'NO'}\n")

    if res["fallback_used"]:
        print(f"Notice:\n{res['error']}\nUsing original Chroma ranking.\n")

    print("----------------------------------------")
    print("Top Evidence Chunks")
    print("----------------------------------------\n")

    for idx, chunk in enumerate(res["chunks"], 1):
        print(f"Evidence {idx}")
        print(f"  Scheme:          {chunk.get('scheme_name', chunk.get('scheme_id', 'N/A'))}")
        print(f"  Source:          {chunk.get('source', 'N/A')}")
        print(f"  Page:            {chunk.get('page', 'N/A')}")
        print(f"  Section:         {chunk.get('section', 'N/A')}")
        print(f"  Chunk ID:        {chunk.get('chunk_id', 'N/A')}")
        print(f"  Chroma Distance: {chunk.get('distance', 'N/A')}")
        if "rerank_score" in chunk:
            print(f"  Cohere Score:    {chunk.get('rerank_score'):.4f}")
        print(f"  Text:\n{chunk.get('text', '')[:150]}...\n")
        print("----------------------------------------\n")

    print(f"Final evidence chunks: {len(res['chunks'])}\n")


if __name__ == "__main__":
    main()
