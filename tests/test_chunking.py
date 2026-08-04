"""
Unit tests for Step 3 chunking, page boundary isolation, metadata preservation, and OCR filtering.
"""

import unittest
import tempfile
from pathlib import Path

from backend.modules.rag.ingestion import (
    parse_markdown_pages,
    create_chunks_from_markdown,
    ingest_all_markdown,
    split_page_into_sections
)


class TestChunkingModule(unittest.TestCase):

    def test_1_page_parsing(self):
        sample_md = """---
scheme_id: "test_scheme"
source_file: "test_scheme.pdf"
total_pages: 2
---

# Test Scheme Title

## Page 1

### Eligibility
Applicant must be a farmer.

## Page 2

### Benefits
Financial support of 6000 per year.
"""
        metadata, pages = parse_markdown_pages(sample_md)
        self.assertEqual(len(pages), 2)
        self.assertEqual(pages[0]["page_number"], 1)
        self.assertEqual(pages[1]["page_number"], 2)
        self.assertIn("Applicant must be a farmer.", pages[0]["text"])
        self.assertIn("Financial support of 6000 per year.", pages[1]["text"])

    def test_2_ocr_placeholder_exclusion(self):
        sample_md = """---
scheme_id: "scanned_scheme"
source_file: "scanned_scheme.pdf"
---

# Scanned Scheme

## Page 1

<!-- OCR_REQUIRED -->

[Text extraction unavailable for this page. OCR required.]
"""
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(sample_md)
            f_path = Path(f.name)

        try:
            chunks, summary = create_chunks_from_markdown(f_path)
            self.assertEqual(len(chunks), 0)
            self.assertEqual(summary["ocr_pages_skipped"], 1)
        finally:
            f_path.unlink()

    def test_3_page_isolation(self):
        sample_md = """---
scheme_id: "isolation_test"
source_file: "isolation_test.pdf"
---

# Isolation Scheme

## Page 1

Page 1 unique text content for eligibility clause.

## Page 2

Page 2 unique text content for exclusion clause.
"""
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(sample_md)
            f_path = Path(f.name)

        try:
            chunks, summary = create_chunks_from_markdown(f_path)
            self.assertTrue(len(chunks) >= 2)
            p1_chunks = [c for c in chunks if c["metadata"]["page"] == 1]
            p2_chunks = [c for c in chunks if c["metadata"]["page"] == 2]

            for c in p1_chunks:
                self.assertNotIn("Page 2 unique text", c["text"])
            for c in p2_chunks:
                self.assertNotIn("Page 1 unique text", c["text"])
        finally:
            f_path.unlink()

    def test_4_stable_chunk_ids(self):
        sample_md = """---
scheme_id: "pm_kisan"
source_file: "pm_kisan.pdf"
---

# PM Kisan

## Page 4

### Eligibility Criteria
The applicant must be a small or marginal farmer with valid landholding.
"""
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(sample_md)
            f_path = Path(f.name)

        try:
            chunks1, _ = create_chunks_from_markdown(f_path)
            chunks2, _ = create_chunks_from_markdown(f_path)
            self.assertEqual([c["chunk_id"] for c in chunks1], [c["chunk_id"] for c in chunks2])
            self.assertTrue(chunks1[0]["chunk_id"].startswith("pm_kisan_p4_"))
        finally:
            f_path.unlink()

    def test_5_metadata_preservation(self):
        sample_md = """---
scheme_id: "pm_kisan"
source_file: "pm_kisan.pdf"
---

# PM Kisan

## Page 4

### Eligibility Criteria
Official eligibility clause text.
"""
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(sample_md)
            f_path = Path(f.name)

        try:
            chunks, _ = create_chunks_from_markdown(f_path)
            self.assertTrue(len(chunks) > 0)
            meta = chunks[0]["metadata"]
            self.assertEqual(meta["scheme_id"], "pm_kisan")
            self.assertEqual(meta["scheme_name"], "PM Kisan")
            self.assertEqual(meta["source"], "pm_kisan.pdf")
            self.assertEqual(meta["page"], 4)
            self.assertEqual(meta["section"], "Eligibility Criteria")
            self.assertIn("chunk_id", meta)
        finally:
            f_path.unlink()

    def test_6_empty_parsed_directory(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            tmp_parsed = Path(tmp_dir) / "parsed"
            tmp_chroma = Path(tmp_dir) / "chroma"
            tmp_parsed.mkdir()
            results = ingest_all_markdown(tmp_parsed, tmp_chroma)
            self.assertEqual(results, [])

    def test_7_malformed_markdown_handling(self):
        malformed_md = "This is a random text file without YAML front matter or page headers."
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(malformed_md)
            f_path = Path(f.name)

        try:
            chunks, summary = create_chunks_from_markdown(f_path)
            self.assertIsInstance(chunks, list)
            self.assertIn("scheme_id", summary)
        finally:
            f_path.unlink()

    def test_8_deletion_failure_aborts_ingestion(self):
        from unittest.mock import patch, MagicMock
        from backend.modules.rag.ingestion import ingest_markdown_file

        sample_md = """---
scheme_id: "fail_delete_test"
---
# Title
## Page 1
Content text
"""
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".md", encoding="utf-8") as f:
            f.write(sample_md)
            f_path = Path(f.name)

        try:
            with patch("backend.modules.rag.ingestion.get_chroma_collection") as mock_get_col, \
                 patch("backend.modules.rag.ingestion.get_embedding_model") as mock_get_model:
                mock_col = MagicMock()
                mock_col.delete.side_effect = Exception("Chroma DB delete lock failure")
                mock_get_col.return_value = mock_col
                
                mock_model = MagicMock()
                mock_get_model.return_value = mock_model

                res = ingest_markdown_file(f_path, chroma_dir=Path("/tmp/chroma"))
                self.assertFalse(res["success"])
                self.assertIn("Failed to replace existing scheme data", res["error"])
        finally:
            f_path.unlink()


if __name__ == "__main__":
    unittest.main()
