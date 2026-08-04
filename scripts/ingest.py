"""
Scheme Setu — Ingestion Script

Handles both ingestion stages:
  Stage 1: PDF -> Structured Markdown (PyMuPDF)
  Stage 2: Markdown -> Chunks -> Embeddings -> ChromaDB Knowledge Base

Usage:
  python scripts/ingest.py               (Run Stage 1 and Stage 2)
  python scripts/ingest.py --parse-only  (Run Stage 1 only)
  python scripts/ingest.py --index-only  (Run Stage 2 only)
"""

import sys
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.modules.rag.ingestion import process_all_pdfs, ingest_all_markdown, get_chroma_collection


def main() -> None:
    parser = argparse.ArgumentParser(description="Scheme Setu Document Processing & Vector Ingestion")
    parser.add_argument("--parse-only", action="store_true", help="Run PDF to Markdown processing only")
    parser.add_argument("--index-only", action="store_true", help="Run Markdown to ChromaDB vector indexing only")
    args = parser.parse_args()

    raw_dir = PROJECT_ROOT / "data" / "schemes" / "raw"
    parsed_dir = PROJECT_ROOT / "data" / "schemes" / "parsed"
    chroma_dir = PROJECT_ROOT / "backend" / "chroma_store"

    run_stage_1 = not args.index_only
    run_stage_2 = not args.parse_only

    # =========================================================================
    # STAGE 1: PDF -> MARKDOWN PARSING
    # =========================================================================
    if run_stage_1:
        print("=========================================")
        print("Stage 1 — Government Document Processing")
        print("=========================================\n")
        
        if not raw_dir.exists():
            print(f"Input directory does not exist: {raw_dir}")
        else:
            pdf_files = sorted(list(raw_dir.glob("*.pdf")))
            total_pdfs = len(pdf_files)
            
            if total_pdfs == 0:
                print("No PDF files found in data/schemes/raw/\n")
                print("Add government scheme PDFs and run the script again.\n")
            else:
                print(f"Found {total_pdfs} PDF file(s).\n")
                results_s1 = process_all_pdfs(raw_dir, parsed_dir)
                
                successful_s1 = 0
                failed_s1 = 0
                total_pages_s1 = 0
                total_ocr_s1 = 0
                
                for idx, res in enumerate(results_s1, 1):
                    filename = res["source"]
                    print(f"[{idx}/{total_pdfs}] Processing {filename}")
                    if res["success"]:
                        successful_s1 += 1
                        total_pages_s1 += res["total_pages"]
                        total_ocr_s1 += res["ocr_required_pages"]
                        try:
                            out_rel = Path(res["output_path"]).relative_to(PROJECT_ROOT)
                        except ValueError:
                            out_rel = res["output_path"]
                        print(f"      Pages: {res['total_pages']}")
                        print(f"      Extracted pages: {res['extracted_pages']}")
                        print(f"      OCR required: {res['ocr_required_pages']}")
                        print(f"      Output: {out_rel}")
                        print("      Status: SUCCESS\n")
                    else:
                        failed_s1 += 1
                        print(f"      Status: FAILED")
                        print(f"      Error: {res['error']}\n")
                        
                print("=========================================")
                print("Stage 1 Summary")
                print("=========================================")
                print(f"PDFs discovered: {total_pdfs}")
                print(f"Successful: {successful_s1}")
                print(f"Failed: {failed_s1}")
                print(f"Total pages: {total_pages_s1}")
                print(f"Pages requiring OCR: {total_ocr_s1}\n")

    # =========================================================================
    # STAGE 2: MARKDOWN -> CHUNKS -> EMBEDDINGS -> CHROMADB
    # =========================================================================
    if run_stage_2:
        print("=========================================")
        print("Stage 2 — Vector Knowledge Base Ingestion")
        print("=========================================\n")
        
        if not parsed_dir.exists():
            print(f"Parsed Markdown directory does not exist: {parsed_dir}")
            return
            
        md_files = sorted(list(parsed_dir.glob("*.md")))
        total_mds = len(md_files)
        
        if total_mds == 0:
            print("No parsed scheme documents found in data/schemes/parsed/.\n")
            print("Add PDFs to data/schemes/raw/ and run:")
            print("  python scripts/ingest.py\n")
            return
            
        print(f"Parsed documents found: {total_mds}\n")
        
        results_s2 = ingest_all_markdown(parsed_dir, chroma_dir)
        
        successful_s2 = 0
        failed_s2 = 0
        total_pages_s2 = 0
        total_ocr_skipped_s2 = 0
        total_chunks_s2 = 0
        
        for idx, res in enumerate(results_s2, 1):
            filename = res["source"]
            print(f"[{idx}/{total_mds}] {filename}")
            if res["success"]:
                successful_s2 += 1
                total_pages_s2 += res["pages_processed"]
                total_ocr_skipped_s2 += res["ocr_pages_skipped"]
                total_chunks_s2 += res["chunks_created"]
                print(f"      Scheme: {res['scheme_name']}")
                print(f"      Pages processed: {res['pages_processed']}")
                print(f"      OCR pages skipped: {res['ocr_pages_skipped']}")
                print(f"      Chunks created: {res['chunks_created']}")
                print("      Status: SUCCESS\n")
            else:
                failed_s2 += 1
                print(f"      Status: FAILED")
                print(f"      Error: {res['error']}\n")
                
        # Get total collection size if Chroma collection initialized
        collection_size = 0
        try:
            col = get_chroma_collection(chroma_dir)
            collection_size = col.count()
        except Exception:
            collection_size = total_chunks_s2
            
        print("=========================================")
        print("Vector Database Summary")
        print("=========================================")
        print(f"Documents processed: {total_mds}")
        print(f"Successful: {successful_s2}")
        print(f"Failed: {failed_s2}")
        print(f"Pages processed: {total_pages_s2}")
        print(f"OCR pages skipped: {total_ocr_skipped_s2}")
        print(f"Chunks created: {total_chunks_s2}")
        print(f"Collection name: scheme_documents")
        print(f"Collection size: {collection_size}")
        print(f"Embedding model: sentence-transformers/all-MiniLM-L6-v2")
        print(f"Database directory: backend/chroma_store/\n")


if __name__ == "__main__":
    main()
