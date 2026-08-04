"""
Unit tests for Step 7 Cohere Evidence Reranking.
"""

import sys
import unittest
from unittest.mock import patch, MagicMock

# Ensure sys.modules has httpx mock if not installed in test environment
if "httpx" not in sys.modules:
    try:
        import httpx
    except ImportError:
        mock_httpx = MagicMock()
        sys.modules["httpx"] = mock_httpx

from backend.modules.rag.reranking import rerank_chunks
from backend.graph.nodes.cohere_reranker import cohere_reranker_node
from backend.graph.state import create_initial_state


class TestCohereReranking(unittest.TestCase):

    def setUp(self):
        self.sample_chunks = [
            {
                "chunk_id": "chunk_A",
                "text": "PM-KISAN provides income support to landholding farmer families.",
                "source": "pm_kisan.pdf",
                "page": 1,
                "section": "Overview",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.20
            },
            {
                "chunk_id": "chunk_B",
                "text": "Annual financial benefit of Rs 6000 is transferred in three installments.",
                "source": "pm_kisan.pdf",
                "page": 2,
                "section": "Financial Benefit",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.25
            },
            {
                "chunk_id": "chunk_C",
                "text": "All landholding farmers families are eligible subject to exclusion criteria.",
                "source": "pm_kisan.pdf",
                "page": 4,
                "section": "Eligibility Criteria",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.30
            },
            {
                "chunk_id": "chunk_D",
                "text": "Institutional landholders and high income tax payers are excluded.",
                "source": "pm_kisan.pdf",
                "page": 5,
                "section": "Exclusions",
                "scheme_id": "pm_kisan",
                "scheme_name": "PM Kisan",
                "distance": 0.35
            }
        ]

    @patch("httpx.post")
    def test_26_27_35_successful_rerank_and_metadata_preservation(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        # Cohere returns index 2 (C), index 0 (A), index 3 (D)
        mock_resp.json.return_value = {
            "results": [
                {"index": 2, "relevance_score": 0.95},
                {"index": 0, "relevance_score": 0.90},
                {"index": 3, "relevance_score": 0.75}
            ]
        }
        mock_post.return_value = mock_resp

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            res = rerank_chunks(
                query_en="Who is eligible for PM Kisan?",
                retrieved_chunks=self.sample_chunks,
                top_n=3
            )

            self.assertTrue(res["rerank_applied"])
            self.assertFalse(res["fallback_used"])
            self.assertEqual(len(res["chunks"]), 3)

            # Order must be C, A, D
            self.assertEqual(res["chunks"][0]["chunk_id"], "chunk_C")
            self.assertEqual(res["chunks"][1]["chunk_id"], "chunk_A")
            self.assertEqual(res["chunks"][2]["chunk_id"], "chunk_D")

            # Check metadata preservation and score addition
            first_chunk = res["chunks"][0]
            self.assertEqual(first_chunk["distance"], 0.30)  # Original distance preserved
            self.assertEqual(first_chunk["rerank_score"], 0.95)
            self.assertEqual(first_chunk["section"], "Eligibility Criteria")

    @patch("httpx.post")
    def test_28_fewer_than_top_n_candidates(self, mock_post):
        two_chunks = self.sample_chunks[:2]
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "results": [
                {"index": 1, "relevance_score": 0.88},
                {"index": 0, "relevance_score": 0.80}
            ]
        }
        mock_post.return_value = mock_resp

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            res = rerank_chunks("PM Kisan query", two_chunks, top_n=3)
            self.assertEqual(len(res["chunks"]), 2)

    def test_29_zero_chunks_no_api_call(self):
        with patch("httpx.post") as mock_post:
            res = rerank_chunks("PM Kisan query", [], top_n=3)
            mock_post.assert_not_called()
            self.assertEqual(res["chunks"], [])
            self.assertEqual(res["provider"], "none")

    def test_30_empty_query_fallback(self):
        with patch("httpx.post") as mock_post:
            res = rerank_chunks("", self.sample_chunks, top_n=3)
            mock_post.assert_not_called()
            self.assertTrue(res["fallback_used"])
            self.assertEqual(len(res["chunks"]), 3)
            self.assertEqual(res["chunks"][0]["chunk_id"], "chunk_A")

    def test_31_missing_api_key_fallback(self):
        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
            with patch("httpx.post") as mock_post:
                res = rerank_chunks("PM Kisan query", self.sample_chunks, top_n=3)
                mock_post.assert_not_called()
                self.assertTrue(res["fallback_used"])
                self.assertFalse(res["rerank_applied"])
                self.assertEqual(len(res["chunks"]), 3)
                self.assertIn("COHERE_API_KEY is not configured", res["error"])

    @patch("httpx.post")
    def test_32_network_failure_fallback(self, mock_post):
        mock_post.side_effect = Exception("Cohere connection timeout")
        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            res = rerank_chunks("PM Kisan query", self.sample_chunks, top_n=3)
            self.assertTrue(res["fallback_used"])
            self.assertEqual(len(res["chunks"]), 3)
            self.assertEqual(res["chunks"][0]["chunk_id"], "chunk_A")

    @patch("httpx.post")
    def test_33_malformed_response_fallback(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"invalid_key": []}
        mock_post.return_value = mock_resp

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            res = rerank_chunks("PM Kisan query", self.sample_chunks, top_n=3)
            self.assertTrue(res["fallback_used"])
            self.assertIn("Malformed Cohere API response", res["error"])

    @patch("httpx.post")
    def test_34_invalid_index_skipped_safely(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        # Index 99 is invalid, index 0 is valid
        mock_resp.json.return_value = {
            "results": [
                {"index": 99, "relevance_score": 0.99},
                {"index": 0, "relevance_score": 0.85}
            ]
        }
        mock_post.return_value = mock_resp

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            res = rerank_chunks("PM Kisan query", self.sample_chunks, top_n=3)
            self.assertTrue(res["rerank_applied"])
            self.assertEqual(len(res["chunks"]), 1)
            self.assertEqual(res["chunks"][0]["chunk_id"], "chunk_A")

    def test_36_original_chunks_not_mutated(self):
        orig_copy = [dict(c) for c in self.sample_chunks]
        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
            rerank_chunks("PM Kisan query", self.sample_chunks, top_n=3)
            # Verify self.sample_chunks is unchanged
            self.assertEqual(self.sample_chunks, orig_copy)

    @patch("httpx.post")
    def test_37_langgraph_node_success(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "results": [
                {"index": 1, "relevance_score": 0.91},
                {"index": 0, "relevance_score": 0.82}
            ]
        }
        mock_post.return_value = mock_resp

        state = create_initial_state(query="PM Kisan query")
        state["query_en"] = "PM Kisan query"
        state["retrieved_chunks"] = self.sample_chunks

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value="dummy_cohere_key"):
            update = cohere_reranker_node(state)
            self.assertEqual(len(update["reranked_chunks"]), 2)
            self.assertTrue(update["rerank_applied"])
            self.assertFalse(update["rerank_fallback_used"])

    def test_38_langgraph_node_fallback(self):
        state = create_initial_state(query="PM Kisan query")
        state["query_en"] = "PM Kisan query"
        state["retrieved_chunks"] = self.sample_chunks

        with patch("backend.modules.rag.reranking.get_cohere_api_key", return_value=None):
            update = cohere_reranker_node(state)
            self.assertEqual(len(update["reranked_chunks"]), 3)
            self.assertFalse(update["rerank_applied"])
            self.assertTrue(update["rerank_fallback_used"])

    def test_39_upstream_error_preservation(self):
        state = create_initial_state(query="PM Kisan query")
        state["query_en"] = ""
        state["retrieved_chunks"] = []
        state["error"] = "Translation failed"

        with patch("httpx.post") as mock_post:
            update = cohere_reranker_node(state)
            mock_post.assert_not_called()
            self.assertEqual(update["reranked_chunks"], [])
            self.assertEqual(update["error"], "Translation failed")


if __name__ == "__main__":
    unittest.main()
