"""
Scheme Setu — Retrieval Engine Test Script

Tests vector retrieval over ChromaDB knowledge base with optional scheme pre-filtering.

Usage:
  python scripts/test_retrieval.py "What are the eligibility criteria for PM-KISAN?"
  python scripts/test_retrieval.py "What are the benefits?" --scheme pm_kisan
  python scripts/test_retrieval.py "How to apply?" --scheme pm_kisan --scheme pmay_gramin
"""

import sys
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.modules.rag.retrieval import retrieve_candidate_chunks
from backend.modules.rag.ingestion import get_chroma_collection


def main() -> None:
    parser = argparse.ArgumentParser(description="Test Scheme Setu Vector Retrieval Engine")
    parser.add_argument("query", nargs="?", default="What are the eligibility criteria for PM-KISAN?", help="User question in English")
    parser.add_argument("--scheme", action="append", dest="schemes", help="Filter retrieval by scheme name/ID (can be passed multiple times)")
    parser.add_argument("--top-k", type=int, default=4, help="Number of candidate evidence chunks to retrieve (default: 4)")
    args = parser.parse_args()

    chroma_dir = PROJECT_ROOT / "backend" / "chroma_store"

    print("========================================")
    print("Scheme Setu — Retrieval Test")
    print("========================================\n")
    print(f"Query:\n{args.query}\n")
    
    scheme_filter_display = ", ".join(args.schemes) if args.schemes else "ALL"
    print(f"Scheme filter:\n{scheme_filter_display}\n")
    print(f"Top K:\n{args.top_k}\n")

    # Check if database exists and has documents
    try:
        col = get_chroma_collection(chroma_dir)
        doc_count = col.count()
    except Exception:
        doc_count = 0

    if doc_count == 0:
        print("No indexed scheme documents are available in ChromaDB.\n")
        print("Add PDFs to:")
        print("  data/schemes/raw/\n")
        print("Then run:")
        print("  python scripts/ingest.py\n")
        return

    results = retrieve_candidate_chunks(
        query_en=args.query,
        eligible_scheme_names=args.schemes,
        top_k=args.top_k,
        chroma_dir=chroma_dir
    )

    if not results:
        print("No matching candidate chunks found for the given query and filter.\n")
        return

    for idx, chunk in enumerate(results, 1):
        print(f"----------------------------------------")
        print(f"Result {idx}")
        print(f"----------------------------------------")
        print(f"Scheme:\n{chunk['scheme_name']}\n")
        print(f"Source:\n{chunk['source']}\n")
        print(f"Page:\n{chunk['page']}\n")
        print(f"Section:\n{chunk['section']}\n")
        print(f"Chunk ID:\n{chunk['chunk_id']}\n")
        print(f"Distance:\n{chunk['distance']:.4f}\n")
        print(f"Text:\n{chunk['text']}\n")

    print(f"Retrieved {len(results)} candidate chunk(s).\n")


if __name__ == "__main__":
    main()
