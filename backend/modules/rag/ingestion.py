"""
RAG Ingestion Module

Handles:
1. Parsing of raw government scheme PDFs into structured Markdown documents (Step 2).
2. Parsing Markdown into page/section chunks, generating embeddings via sentence-transformers,
   and indexing metadata-rich chunks into persistent ChromaDB (Step 3).
"""

import re
import logging
from pathlib import Path
from typing import Any, Optional, Tuple

logger = logging.getLogger(__name__)

# Step 2 PDF dependency (lazy/safe import)
try:
    import fitz  # PyMuPDF
    HAS_PYMUPDF = True
except ImportError:
    fitz = None
    HAS_PYMUPDF = False

# Step 3 RAG dependencies (lazy imports)
_EMBEDDING_MODEL_CACHE: Any = None
_CHROMA_CLIENT_CACHE: Any = None


# ============================================================================
# STEP 2: PDF -> MARKDOWN PARSING FUNCTIONS
# ============================================================================

def normalize_scheme_id(filename: str) -> str:
    """
    Normalizes a PDF or Markdown filename into a deterministic scheme_id in lowercase snake_case.
    """
    stem = Path(filename).stem
    normalized = re.sub(r'[^a-zA-Z0-9]+', '_', stem)
    normalized = re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', normalized)
    normalized = re.sub(r'_+', '_', normalized).strip('_').lower()
    return normalized or "unnamed_scheme"


def format_title_from_scheme_id(scheme_id: str) -> str:
    """
    Converts a normalized scheme_id into a readable title.
    """
    words = scheme_id.split('_')
    formatted = []
    acronyms = {"PM", "TN", "TNGB", "GOI", "RTI", "DBT", "PMAY", "KCC", "ST", "SC", "OBC", "EWS"}
    for word in words:
        if word.upper() in acronyms:
            formatted.append(word.upper())
        else:
            formatted.append(word.capitalize())
    return " ".join(formatted)


def clean_extracted_text(text: str) -> str:
    """
    Performs conservative text cleaning on extracted PDF page content.
    """
    if not text:
        return ""
    text = text.replace('\t', ' ')
    lines = [re.sub(r'[ \t]+$', '', line) for line in text.splitlines()]
    text = '\n'.join(lines)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'[ ]{2,}', ' ', text)
    return text.strip()


def extract_pdf_pages(
    pdf_path: Path,
    min_char_threshold: int = 50
) -> list[dict[str, Any]]:
    """
    Extracts text page-by-page from a PDF document using PyMuPDF.
    """
    if not HAS_PYMUPDF or fitz is None:
        raise ImportError(
            "PyMuPDF (fitz) is not installed. Please run 'pip install -r requirements.txt' to install dependencies."
        )
        
    pages_data: list[dict[str, Any]] = []
    doc = fitz.open(pdf_path)
    try:
        for page_idx in range(len(doc)):
            page = doc[page_idx]
            raw_text = page.get_text("text")
            cleaned_text = clean_extracted_text(raw_text)
            usable_char_count = len(cleaned_text)
            ocr_required = usable_char_count < min_char_threshold
            pages_data.append({
                "page_number": page_idx + 1,
                "text": cleaned_text,
                "character_count": usable_char_count,
                "ocr_required": ocr_required
            })
    finally:
        doc.close()
    return pages_data


def derive_document_title(scheme_id: str, pages: list[dict[str, Any]]) -> str:
    """
    Derives document title from first page heading if available, else from scheme_id.
    """
    if pages and pages[0]["text"] and not pages[0]["ocr_required"]:
        first_page_lines = [line.strip() for line in pages[0]["text"].splitlines() if line.strip()]
        for line in first_page_lines[:3]:
            if 3 <= len(line) <= 80 and not line.endswith('.'):
                clean_line = line.lstrip('#').strip()
                if clean_line:
                    return clean_line
    return format_title_from_scheme_id(scheme_id)


def build_markdown_document(
    pdf_path: Path,
    pages: list[dict[str, Any]],
    parser_name: str = "pymupdf"
) -> str:
    """
    Constructs structured Markdown content with YAML front matter and explicit page markers.
    """
    scheme_id = normalize_scheme_id(pdf_path.name)
    total_pages = len(pages)
    pages_requiring_ocr = sum(1 for p in pages if p.get("ocr_required", False))
    title = derive_document_title(scheme_id, pages)
    
    md_lines: list[str] = [
        "---",
        f'scheme_id: "{scheme_id}"',
        f'source_file: "{pdf_path.name}"',
        f'parser: "{parser_name}"',
        f'total_pages: {total_pages}',
        f'pages_requiring_ocr: {pages_requiring_ocr}',
        "---",
        "",
        f"# {title}",
        ""
    ]
    
    for page in pages:
        page_num = page["page_number"]
        md_lines.append(f"## Page {page_num}")
        md_lines.append("")
        if page.get("ocr_required", False):
            md_lines.append("<!-- OCR_REQUIRED -->")
            md_lines.append("")
            md_lines.append("[Text extraction unavailable for this page. OCR required.]")
        else:
            md_lines.append(page["text"])
        md_lines.append("")
        
    return "\n".join(md_lines)


def process_pdf(
    pdf_path: Path,
    output_dir: Path,
    min_char_threshold: int = 50
) -> dict[str, Any]:
    """
    Processes a single PDF file: extracts text page-by-page, formats to Markdown, and writes output.
    """
    try:
        scheme_id = normalize_scheme_id(pdf_path.name)
        output_dir.mkdir(parents=True, exist_ok=True)
        output_file = output_dir / f"{scheme_id}.md"
        pages = extract_pdf_pages(pdf_path, min_char_threshold=min_char_threshold)
        md_content = build_markdown_document(pdf_path, pages)
        output_file.write_text(md_content, encoding="utf-8")
        extracted_pages_count = sum(1 for p in pages if not p.get("ocr_required", False))
        ocr_required_count = sum(1 for p in pages if p.get("ocr_required", False))
        return {
            "source": pdf_path.name,
            "scheme_id": scheme_id,
            "success": True,
            "total_pages": len(pages),
            "extracted_pages": extracted_pages_count,
            "ocr_required_pages": ocr_required_count,
            "output_path": str(output_file),
            "error": None
        }
    except Exception as e:
        return {
            "source": pdf_path.name,
            "scheme_id": normalize_scheme_id(pdf_path.name),
            "success": False,
            "total_pages": 0,
            "extracted_pages": 0,
            "ocr_required_pages": 0,
            "output_path": "",
            "error": str(e)
        }


def process_all_pdfs(
    input_dir: Path,
    output_dir: Path,
    min_char_threshold: int = 50
) -> list[dict[str, Any]]:
    """
    Discovers and processes all PDF files in input_dir and saves parsed Markdown to output_dir.
    """
    input_dir = Path(input_dir)
    output_dir = Path(output_dir)
    if not input_dir.exists():
        return []
    pdf_files = sorted(list(input_dir.glob("*.pdf")))
    results: list[dict[str, Any]] = []
    for pdf_path in pdf_files:
        res = process_pdf(pdf_path, output_dir, min_char_threshold=min_char_threshold)
        results.append(res)
    return results


# ============================================================================
# STEP 3: MARKDOWN PARSING, CHUNKING, EMBEDDINGS & CHROMADB INGESTION
# ============================================================================

def parse_yaml_front_matter(content: str) -> Tuple[dict[str, Any], str]:
    """
    Parses YAML front matter at the top of a Markdown file.
    
    Returns:
        Tuple of (metadata_dict, remaining_markdown_body)
    """
    if not content.startswith("---"):
        return {}, content
        
    parts = content.split("---", 2)
    if len(parts) < 3:
        return {}, content
        
    front_matter_str = parts[1].strip()
    body = parts[2].lstrip("\n")
    
    metadata: dict[str, Any] = {}
    for line in front_matter_str.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if ":" in line:
            key, val = line.split(":", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if val.isdigit():
                val = int(val)
            elif val.lower() == "true":
                val = True
            elif val.lower() == "false":
                val = False
            metadata[key] = val
            
    return metadata, body


def parse_markdown_pages(content: str) -> Tuple[dict[str, Any], list[dict[str, Any]]]:
    """
    Parses a Markdown scheme document into metadata and page blocks.
    
    Returns:
        Tuple of (front_matter_metadata, list_of_page_dicts)
        where each page dict contains:
            page_number (int)
            page_text (str)
            ocr_required (bool)
    """
    metadata, body = parse_yaml_front_matter(content)
    
    # Extract main title if present (e.g. # Title)
    title_match = re.search(r'^#\s+(.+)$', body, re.MULTILINE)
    if title_match and "scheme_name" not in metadata:
        metadata["scheme_name"] = title_match.group(1).strip()
        
    # Split body into page blocks using explicit ## Page N headers
    page_blocks = re.split(r'^##\s+Page\s+(\d+)', body, flags=re.MULTILINE)
    
    pages: list[dict[str, Any]] = []
    
    for i in range(1, len(page_blocks), 2):
        page_num = int(page_blocks[i])
        page_content = page_blocks[i + 1].strip() if i + 1 < len(page_blocks) else ""
        
        is_ocr_required = (
            "<!-- OCR_REQUIRED -->" in page_content or
            "[Text extraction unavailable for this page. OCR required.]" in page_content
        )
        
        pages.append({
            "page_number": page_num,
            "text": page_content,
            "ocr_required": is_ocr_required
        })
        
    return metadata, pages


def split_page_into_sections(page_text: str, page_number: int) -> list[dict[str, Any]]:
    """
    Splits page text into sections based on Markdown headers (### or ####).
    
    Returns:
        List of dicts containing 'section_title' and 'section_text'.
    """
    cleaned_page_text = re.sub(r'<!-- OCR_REQUIRED -->', '', page_text)
    cleaned_page_text = re.sub(r'\[Text extraction unavailable for this page\. OCR required\.\]', '', cleaned_page_text).strip()
    
    if not cleaned_page_text:
        return []
        
    header_pattern = r'^(#{3,4})\s+(.+)$'
    matches = list(re.finditer(header_pattern, cleaned_page_text, re.MULTILINE))
    
    sections: list[dict[str, Any]] = []
    
    if not matches:
        sections.append({
            "section_title": f"Page {page_number}",
            "section_text": cleaned_page_text
        })
    else:
        first_text = cleaned_page_text[:matches[0].start()].strip()
        if first_text:
            sections.append({
                "section_title": f"Page {page_number}",
                "section_text": first_text
            })
            
        for i, match in enumerate(matches):
            sec_title = match.group(2).strip()
            sec_start = match.end()
            sec_end = matches[i + 1].start() if i + 1 < len(matches) else len(cleaned_page_text)
            sec_text = cleaned_page_text[sec_start:sec_end].strip()
            if sec_text:
                sections.append({
                    "section_title": sec_title,
                    "section_text": sec_text
                })
                
    return sections


def recursive_character_split(
    text: str,
    chunk_size: int = 500,
    chunk_overlap: int = 100,
    separators: Optional[list[str]] = None
) -> list[str]:
    """
    Splits text recursively using paragraph, sentence, and word boundaries.
    """
    if not text:
        return []
        
    if separators is None:
        separators = ["\n\n", "\n", ". ", " ", ""]
        
    final_chunks: list[str] = []
    
    def _split(txt: str, seps: list[str]) -> list[str]:
        if len(txt) <= chunk_size:
            return [txt]
        if not seps:
            res = []
            for i in range(0, len(txt), chunk_size - chunk_overlap):
                res.append(txt[i:i + chunk_size])
            return res
            
        sep = seps[0]
        next_seps = seps[1:]
        
        if sep == "":
            splits = list(txt)
        else:
            splits = txt.split(sep)
            
        chunks = []
        current_chunk = ""
        
        for s in splits:
            item = s if sep in ["", "\n", "\n\n"] else s + sep
            if not current_chunk:
                current_chunk = item
            elif len(current_chunk) + len(item) <= chunk_size:
                current_chunk += item
            else:
                if len(current_chunk) > chunk_size:
                    chunks.extend(_split(current_chunk, next_seps))
                else:
                    chunks.append(current_chunk)
                current_chunk = item
                
        if current_chunk:
            if len(current_chunk) > chunk_size:
                chunks.extend(_split(current_chunk, next_seps))
            else:
                chunks.append(current_chunk)
                
        return chunks

    raw_chunks = _split(text, separators)
    
    for c in raw_chunks:
        c_clean = c.strip()
        if c_clean and c_clean not in final_chunks:
            final_chunks.append(c_clean)
            
    return final_chunks


def create_chunks_from_markdown(
    md_path: Path,
    chunk_size: int = 500,
    chunk_overlap: int = 100
) -> Tuple[list[dict[str, Any]], dict[str, Any]]:
    """
    Reads a parsed Markdown file and converts it into metadata-rich chunks.
    Page boundaries are strictly preserved (no chunk spans across pages).
    OCR placeholder-only pages are excluded.
    
    Returns:
        Tuple of (list_of_chunk_dicts, summary_dict)
    """
    content = Path(md_path).read_text(encoding="utf-8")
    front_matter, pages = parse_markdown_pages(content)
    
    scheme_id = front_matter.get("scheme_id") or normalize_scheme_id(md_path.name)
    source_file = front_matter.get("source_file") or f"{scheme_id}.pdf"
    scheme_name = front_matter.get("scheme_name") or format_title_from_scheme_id(scheme_id)
    parser_name = front_matter.get("parser", "pymupdf")
    total_pages = front_matter.get("total_pages", len(pages))
    
    chunks: list[dict[str, Any]] = []
    ocr_pages_skipped = 0
    pages_processed = 0
    
    for page in pages:
        page_num = page["page_number"]
        
        if page["ocr_required"]:
            ocr_pages_skipped += 1
            continue
            
        pages_processed += 1
        sections = split_page_into_sections(page["text"], page_num)
        
        chunk_seq_for_page = 1
        for sec in sections:
            sec_title = sec["section_title"]
            sec_text = sec["section_text"]
            
            sub_text_chunks = recursive_character_split(
                sec_text,
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap
            )
            
            for sub_text in sub_text_chunks:
                chunk_id = f"{scheme_id}_p{page_num}_{chunk_seq_for_page:04d}"
                chunk_seq_for_page += 1
                
                chunk_record = {
                    "chunk_id": chunk_id,
                    "text": sub_text,
                    "metadata": {
                        "scheme_id": scheme_id,
                        "scheme_name": scheme_name,
                        "source": source_file,
                        "page": page_num,
                        "section": sec_title,
                        "chunk_id": chunk_id,
                        "parser": parser_name,
                        "total_pages": total_pages
                    }
                }
                chunks.append(chunk_record)
                
    summary = {
        "scheme_id": scheme_id,
        "scheme_name": scheme_name,
        "source_file": source_file,
        "total_pages": total_pages,
        "pages_processed": pages_processed,
        "ocr_pages_skipped": ocr_pages_skipped,
        "total_chunks": len(chunks)
    }
    
    return chunks, summary


def get_embedding_model(model_name: str = "sentence-transformers/all-MiniLM-L6-v2") -> Any:
    """
    Lazy loads and caches the sentence-transformers model.
    """
    global _EMBEDDING_MODEL_CACHE
    if _EMBEDDING_MODEL_CACHE is None:
        try:
            from sentence_transformers import SentenceTransformer
            _EMBEDDING_MODEL_CACHE = SentenceTransformer(model_name)
        except ImportError:
            raise ImportError(
                "sentence-transformers is not installed. Please run 'pip install -r requirements.txt' to install dependencies."
            )
    return _EMBEDDING_MODEL_CACHE


def get_chroma_collection(
    chroma_dir: Path,
    collection_name: str = "scheme_documents"
) -> Any:
    """
    Lazy initializes persistent ChromaDB client and gets/creates collection.
    """
    global _CHROMA_CLIENT_CACHE
    try:
        import chromadb
    except ImportError:
        raise ImportError(
            "chromadb is not installed. Please run 'pip install -r requirements.txt' to install dependencies."
        )
        
    chroma_dir = Path(chroma_dir)
    chroma_dir.mkdir(parents=True, exist_ok=True)
    
    if _CHROMA_CLIENT_CACHE is None:
        _CHROMA_CLIENT_CACHE = chromadb.PersistentClient(path=str(chroma_dir))
        
    collection = _CHROMA_CLIENT_CACHE.get_or_create_collection(name=collection_name)
    return collection


def ingest_markdown_file(
    md_path: Path,
    chroma_dir: Path,
    collection_name: str = "scheme_documents",
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
    chunk_size: int = 500,
    chunk_overlap: int = 100
) -> dict[str, Any]:
    """
    Processes a single parsed Markdown file, generates embeddings, and safely upserts chunks into ChromaDB.
    Guarantees idempotency by replacing existing records for the scheme_id before insertion.
    """
    try:
        chunks, summary = create_chunks_from_markdown(
            md_path,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap
        )
        
        if not chunks:
            return {
                "source": md_path.name,
                "scheme_id": summary["scheme_id"],
                "scheme_name": summary["scheme_name"],
                "success": True,
                "total_pages": summary["total_pages"],
                "pages_processed": summary["pages_processed"],
                "ocr_pages_skipped": summary["ocr_pages_skipped"],
                "chunks_created": 0,
                "error": None
            }
            
        model = get_embedding_model(model_name=model_name)
        collection = get_chroma_collection(chroma_dir=chroma_dir, collection_name=collection_name)
        
        scheme_id = summary["scheme_id"]
        
        # Safe re-ingestion delete: Attempt deletion of existing chunks for scheme_id.
        # If deletion fails, abort ingestion to prevent stale evidence alongside new chunks.
        try:
            collection.delete(where={"scheme_id": scheme_id})
        except Exception as exc:
            logger.exception(
                "Failed to remove existing chunks for scheme '%s'",
                scheme_id
            )
            return {
                "source": md_path.name,
                "scheme_id": scheme_id,
                "scheme_name": summary["scheme_name"],
                "success": False,
                "total_pages": summary["total_pages"],
                "pages_processed": summary["pages_processed"],
                "ocr_pages_skipped": summary["ocr_pages_skipped"],
                "chunks_created": 0,
                "error": f"Failed to replace existing scheme data: {exc}"
            }
            
        texts = [c["text"] for c in chunks]
        chunk_ids = [c["chunk_id"] for c in chunks]
        metadatas = [c["metadata"] for c in chunks]
        
        embeddings = model.encode(texts, show_progress_bar=False).tolist()
        
        collection.upsert(
            ids=chunk_ids,
            documents=texts,
            embeddings=embeddings,
            metadatas=metadatas
        )
        
        return {
            "source": md_path.name,
            "scheme_id": scheme_id,
            "scheme_name": summary["scheme_name"],
            "success": True,
            "total_pages": summary["total_pages"],
            "pages_processed": summary["pages_processed"],
            "ocr_pages_skipped": summary["ocr_pages_skipped"],
            "chunks_created": len(chunks),
            "error": None
        }
    except Exception as e:
        logger.error(f"Ingestion failed for file {md_path.name}: {e}")
        return {
            "source": md_path.name,
            "scheme_id": normalize_scheme_id(md_path.name),
            "scheme_name": format_title_from_scheme_id(normalize_scheme_id(md_path.name)),
            "success": False,
            "total_pages": 0,
            "pages_processed": 0,
            "ocr_pages_skipped": 0,
            "chunks_created": 0,
            "error": str(e)
        }


def ingest_all_markdown(
    parsed_dir: Path,
    chroma_dir: Path,
    collection_name: str = "scheme_documents",
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2"
) -> list[dict[str, Any]]:
    """
    Discovers all parsed Markdown files in parsed_dir and indexes them into ChromaDB.
    """
    parsed_dir = Path(parsed_dir)
    if not parsed_dir.exists():
        return []
        
    md_files = sorted(list(parsed_dir.glob("*.md")))
    results: list[dict[str, Any]] = []
    
    for md_path in md_files:
        res = ingest_markdown_file(
            md_path,
            chroma_dir=chroma_dir,
            collection_name=collection_name,
            model_name=model_name
        )
        results.append(res)
        
    return results
