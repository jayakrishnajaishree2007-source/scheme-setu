"""
Unit and integration tests for Member 1 Pipeline & Member 2 Handoff Contract (Step 8).
"""

import sys
import json
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock

# Ensure sys.modules has httpx mock if not installed in test environment
if "httpx" not in sys.modules:
    try:
        import httpx
    except ImportError:
        mock_httpx = MagicMock()
        sys.modules["httpx"] = mock_httpx

from backend.chains.member1_pipeline import run_member1_pipeline
from backend.contracts.member1_handoff import build_member1_handoff, format_pipeline_result
from backend.graph.state import create_initial_state

FIXTURES_PATH = Path(__file__).resolve().parent / "fixtures" / "scheme_rules.json"


class TestMember1Pipeline(unittest.TestCase):

    def setUp(self):
        self.sample_chunks = [
            {
                "chunk_id": "c1",
                "text": "Landholding farmer families with cultivable land are eligible for PM-KISAN.",
                "source": "pm_kisan.pdf",
                "page": 1,
                "section": "Eligibility",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.21
            },
            {
                "chunk_id": "c2",
                "text": "Income support of Rs. 6000 per year in three equal installments.",
                "source": "pm_kisan.pdf",
                "page": 2,
                "section": "Financial Benefits",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.25
            },
            {
                "chunk_id": "c3",
                "text": "Exclusions apply to institutional landholders and high tax payers.",
                "source": "pm_kisan.pdf",
                "page": 3,
                "section": "Exclusions",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.29
            },
            {
                "chunk_id": "c4",
                "text": "Aadhaar authentication is mandatory for receiving installments.",
                "source": "pm_kisan.pdf",
                "page": 4,
                "section": "Requirements",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.33
            }
        ]

    def test_41_english_full_flow_no_sarvam_call(self):
        with patch("backend.graph.nodes.translator.translate_tamil_to_english") as mock_translate:
            with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks", return_value=self.sample_chunks):
                with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
                    res = run_member1_pipeline("What are the eligibility criteria for PM-KISAN?")
                    
                    mock_translate.assert_not_called()
                    self.assertTrue(res["success"])
                    self.assertEqual(res["status"], "READY_FOR_MEMBER_2")
                    self.assertEqual(res["handoff"]["question_english"], "What are the eligibility criteria for PM-KISAN?")
                    self.assertEqual(len(res["handoff"]["paragraphs"]), 3)

    @patch("backend.graph.nodes.translator.translate_tamil_to_english", return_value="Am I eligible for PM-KISAN?")
    def test_42_56_tamil_full_flow_and_original_query_preserved(self, mock_translate):
        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks", return_value=self.sample_chunks):
            with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
                raw_tamil = "இந்த திட்டத்திற்கு நான் தகுதியா?"
                res = run_member1_pipeline(query=raw_tamil)
                
                mock_translate.assert_called_once()
                self.assertTrue(res["success"])
                self.assertEqual(res["status"], "READY_FOR_MEMBER_2")
                self.assertEqual(res["handoff"]["question_english"], "Am I eligible for PM-KISAN?")
                self.assertEqual(res["diagnostics"]["language"], "ta")

    def test_43_empty_query_invalid_status(self):
        with patch("httpx.post") as mock_post:
            res = run_member1_pipeline("   ")
            mock_post.assert_not_called()
            self.assertFalse(res["success"])
            self.assertEqual(res["status"], "INVALID_QUERY")
            self.assertEqual(res["handoff"]["paragraphs"], [])

    @patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value="dummy_key")
    @patch("httpx.post", side_effect=Exception("Sarvam API timeout"))
    def test_44_translation_failure_status(self, mock_post, mock_key):
        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks") as mock_retrieve:
            res = run_member1_pipeline("இந்த திட்டத்திற்கு நான் தகுதியா?")
            mock_retrieve.assert_not_called()
            self.assertFalse(res["success"])
            self.assertEqual(res["status"], "TRANSLATION_FAILED")
            self.assertEqual(res["handoff"]["paragraphs"], [])

    def test_45_no_profile_rules_does_not_stop_pipeline(self):
        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks", return_value=self.sample_chunks):
            with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
                res = run_member1_pipeline("PM-KISAN eligibility", rules_file=Path("non_existent_rules.json"))
                self.assertFalse(res["diagnostics"]["prefilter_applied"])
                self.assertTrue(res["success"])

    def test_46_all_prefilter_excluded_no_evidence_status(self):
        state = create_initial_state(query="PM-KISAN eligibility")
        state["query_en"] = "PM-KISAN eligibility"
        state["prefilter_applied"] = True
        state["prefilter_all_excluded"] = True
        state["eligible_scheme_names"] = []

        formatted = format_pipeline_result(state)
        self.assertFalse(formatted["success"])
        self.assertEqual(formatted["status"], "NO_EVIDENCE")
        self.assertEqual(formatted["handoff"]["paragraphs"], [])

    @patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks")
    @patch("backend.graph.nodes.cohere_reranker.rerank_chunks")
    def test_47_cohere_success_status(self, mock_rerank, mock_retrieve):
        mock_retrieve.return_value = self.sample_chunks
        mock_rerank.return_value = {
            "chunks": self.sample_chunks[:3],
            "provider": "cohere",
            "rerank_applied": True,
            "fallback_used": False,
            "error": None
        }

        res = run_member1_pipeline("PM-KISAN eligibility")
        self.assertTrue(res["success"])
        self.assertEqual(res["status"], "READY_FOR_MEMBER_2")
        self.assertTrue(res["diagnostics"]["rerank_applied"])
        self.assertEqual(len(res["handoff"]["paragraphs"]), 3)

    @patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks")
    @patch("backend.graph.nodes.cohere_reranker.rerank_chunks")
    def test_48_cohere_fallback_status(self, mock_rerank, mock_retrieve):
        mock_retrieve.return_value = self.sample_chunks
        mock_rerank.return_value = {
            "chunks": self.sample_chunks[:3],
            "provider": "chroma_fallback",
            "rerank_applied": False,
            "fallback_used": True,
            "error": "COHERE_API_KEY is not configured"
        }

        res = run_member1_pipeline("PM-KISAN eligibility")
        self.assertTrue(res["success"])
        self.assertEqual(res["status"], "READY_FOR_MEMBER_2")
        self.assertTrue(res["diagnostics"]["rerank_fallback_used"])
        self.assertEqual(len(res["handoff"]["paragraphs"]), 3)

    def test_49_only_two_chunks_not_padded(self):
        two_chunks = self.sample_chunks[:2]
        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks", return_value=two_chunks):
            with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
                res = run_member1_pipeline("PM-KISAN eligibility")
                self.assertEqual(len(res["handoff"]["paragraphs"]), 2)

    def test_50_zero_chunks_no_evidence_status(self):
        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks", return_value=[]):
            res = run_member1_pipeline("PM-KISAN eligibility")
            self.assertFalse(res["success"])
            self.assertEqual(res["status"], "NO_EVIDENCE")
            self.assertEqual(res["handoff"]["paragraphs"], [])

    def test_51_duplicate_evidence_deduplicated(self):
        dup_chunks = [self.sample_chunks[0], self.sample_chunks[0], self.sample_chunks[1]]
        handoff = build_member1_handoff("PM Kisan", dup_chunks)
        self.assertEqual(len(handoff["paragraphs"]), 2)

    def test_52_max_3_paragraphs_defense(self):
        five_chunks = self.sample_chunks + [self.sample_chunks[0]]
        handoff = build_member1_handoff("PM Kisan", five_chunks)
        self.assertLessEqual(len(handoff["paragraphs"]), 3)

    def test_53_invalid_evidence_text_filtered(self):
        bad_chunks = [{"text": ""}, {"text": "Valid Evidence"}, {"text": None}]
        handoff = build_member1_handoff("PM Kisan", bad_chunks)
        self.assertEqual(handoff["paragraphs"], ["Valid Evidence"])

    def test_54_55_57_handoff_contract_schema_json_privacy(self):
        chunks = self.sample_chunks[:2]
        handoff = build_member1_handoff("Who is eligible?", chunks)

        # Keys regression check
        self.assertEqual(set(handoff.keys()), {"question_english", "paragraphs"})

        # Privacy check: No profile keys present in handoff contract
        forbidden = {"age", "annual_income", "gender", "occupation", "state", "category", "profile"}
        for k in forbidden:
            self.assertNotIn(k, handoff)

        # JSON serializability check
        json_str = json.dumps(handoff)
        parsed = json.loads(json_str)
        self.assertEqual(parsed["question_english"], "Who is eligible?")
        self.assertEqual(len(parsed["paragraphs"]), 2)


if __name__ == "__main__":
    unittest.main()
