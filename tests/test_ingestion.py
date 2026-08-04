"""
Unit tests for backend.modules.rag.ingestion
"""

import unittest
from pathlib import Path
import tempfile

from backend.modules.rag.ingestion import (
    normalize_scheme_id,
    clean_extracted_text,
    format_title_from_scheme_id,
    build_markdown_document,
    process_all_pdfs
)


class TestIngestionModule(unittest.TestCase):

    def test_normalize_scheme_id(self):
        self.assertEqual(normalize_scheme_id("PM-KISAN.pdf"), "pm_kisan")
        self.assertEqual(normalize_scheme_id("pmay_gramin.pdf"), "pmay_gramin")
        self.assertEqual(normalize_scheme_id("TN Chief Minister Scheme.pdf"), "tn_chief_minister_scheme")
        self.assertEqual(normalize_scheme_id("scheme_2024-v1.0.pdf"), "scheme_2024_v1_0")

    def test_format_title_from_scheme_id(self):
        self.assertEqual(format_title_from_scheme_id("pm_kisan"), "PM Kisan")
        self.assertEqual(format_title_from_scheme_id("tn_chief_minister_scheme"), "TN Chief Minister Scheme")

    def test_clean_extracted_text(self):
        dirty = "Line 1   with   spaces.\t\t\n\n\n\nLine 2 after  newlines.   "
        cleaned = clean_extracted_text(dirty)
        self.assertNotIn("   ", cleaned)
        self.assertNotIn("\n\n\n", cleaned)
        self.assertEqual(cleaned, "Line 1 with spaces.\n\nLine 2 after newlines.")

    def test_build_markdown_document_with_ocr_required(self):
        pages = [
            {"page_number": 1, "text": "Page 1 content text for PM Kisan", "character_count": 32, "ocr_required": False},
            {"page_number": 2, "text": "", "character_count": 0, "ocr_required": True}
        ]
        md = build_markdown_document(Path("PM-KISAN.pdf"), pages)
        self.assertIn('scheme_id: "pm_kisan"', md)
        self.assertIn('source_file: "PM-KISAN.pdf"', md)
        self.assertIn('total_pages: 2', md)
        self.assertIn('pages_requiring_ocr: 1', md)
        self.assertIn('## Page 1', md)
        self.assertIn('## Page 2', md)
        self.assertIn('<!-- OCR_REQUIRED -->', md)

    def test_empty_directory_handling(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            tmp_input = Path(tmp_dir) / "raw"
            tmp_output = Path(tmp_dir) / "parsed"
            tmp_input.mkdir()
            results = process_all_pdfs(tmp_input, tmp_output)
            self.assertEqual(results, [])


if __name__ == "__main__":
    unittest.main()
