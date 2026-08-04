"""
Unit tests for Step 4 ChromaDB Vector Retrieval Engine.
"""

import unittest
import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

from backend.modules.rag.retrieval import (
    build_chroma_where_filter,
    normalize_chroma_results,
    retrieve_candidate_chunks
)
from backend.graph.nodes.rag_retriever import rag_retriever_node
from backend.graph.state import create_initial_state


class TestRetrievalEngine(unittest.TestCase):

    def test_1_empty_query_returns_empty(self):
        self.assertEqual(retrieve_candidate_chunks(""), [])
        self.assertEqual(retrieve_candidate_chunks("   "), [])
        self.assertEqual(retrieve_candidate_chunks(None), [])

    def test_build_chroma_where_filter_single_and_multiple(self):
        self.assertIsNone(build_chroma_where_filter(None))
        self.assertIsNone(build_chroma_where_filter([]))
        
        # Single scheme
        f1 = build_chroma_where_filter(["PM-KISAN"])
        self.assertEqual(f1, {"scheme_id": "pm_kisan"})
        
        # Multiple schemes
        f2 = build_chroma_where_filter(["PM-KISAN", "PMAY-G"])
        self.assertEqual(f2, {"scheme_id": {"$in": ["pm_kisan", "pmay_g"]}})

    def test_normalize_chroma_results(self):
        mock_raw = {
            "ids": [["chunk_01", "chunk_02"]],
            "documents": [["Doc 1 text", "Doc 2 text"]],
            "metadatas": [[
                {"scheme_id": "pm_kisan", "scheme_name": "PM Kisan", "source": "pm.pdf", "page": 1, "section": "Sec 1"},
                {"scheme_id": "pmay_g", "scheme_name": "PMAY G", "source": "pmay.pdf", "page": 2, "section": "Sec 2"}
            ]],
            "distances": [[0.12, 0.45]]
        }
        res = normalize_chroma_results(mock_raw)
        self.assertEqual(len(res), 2)
        
        # Metadata preservation check
        self.assertEqual(res[0]["chunk_id"], "chunk_01")
        self.assertEqual(res[0]["scheme_id"], "pm_kisan")
        self.assertEqual(res[0]["page"], 1)
        self.assertAlmostEqual(res[0]["distance"], 0.12)
        
        self.assertEqual(res[1]["chunk_id"], "chunk_02")
        self.assertEqual(res[1]["scheme_id"], "pmay_g")
        self.assertEqual(res[1]["page"], 2)

    @patch("backend.modules.rag.retrieval.get_chroma_collection")
    @patch("backend.modules.rag.retrieval.get_embedding_model")
    def test_top_k_and_fewer_than_top_k(self, mock_get_model, mock_get_col):
        mock_col = MagicMock()
        mock_col.count.return_value = 10
        
        # Mock 6 matches returned by Chroma
        mock_col.query.return_value = {
            "ids": [[f"c_{i}" for i in range(6)]],
            "documents": [[f"Text {i}" for i in range(6)]],
            "metadatas": [[{"scheme_id": "pm_kisan", "page": i} for i in range(6)]],
            "distances": [[0.1 * i for i in range(6)]]
        }
        mock_get_col.return_value = mock_col
        
        mock_model = MagicMock()
        mock_model.encode.return_value.tolist.return_value = [[0.1, 0.2]]
        mock_get_model.return_value = mock_model

        # Request top_k = 4
        chunks = retrieve_candidate_chunks("eligibility", top_k=4)
        self.assertEqual(len(chunks), 4)

        # Request top_k = 2 (fewer than available matches)
        mock_col.query.return_value = {
            "ids": [["c_0", "c_1"]],
            "documents": [["Text 0", "Text 1"]],
            "metadatas": [[{"scheme_id": "pm_kisan", "page": 0}, {"scheme_id": "pm_kisan", "page": 1}]],
            "distances": [[0.0, 0.1]]
        }
        chunks_few = retrieve_candidate_chunks("eligibility", top_k=4)
        self.assertEqual(len(chunks_few), 2)  # Should return 2 without padding

    @patch("backend.modules.rag.retrieval.get_chroma_collection")
    @patch("backend.modules.rag.retrieval.get_embedding_model")
    def test_unknown_scheme_filter(self, mock_get_model, mock_get_col):
        mock_col = MagicMock()
        mock_col.count.return_value = 5
        mock_col.query.return_value = {"ids": [[]], "documents": [[]], "metadatas": [[]], "distances": [[]]}
        mock_get_col.return_value = mock_col

        mock_model = MagicMock()
        mock_model.encode.return_value.tolist.return_value = [[0.1]]
        mock_get_model.return_value = mock_model

        chunks = retrieve_candidate_chunks("query", eligible_scheme_names=["unknown_scheme"])
        self.assertEqual(chunks, [])
        mock_col.query.assert_called_once()

    def test_langgraph_rag_retriever_node_empty_query(self):
        state = create_initial_state(query="")
        update = rag_retriever_node(state)
        self.assertEqual(update["retrieved_chunks"], [])
        self.assertIn("empty", update["error"])

    @patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks")
    def test_langgraph_rag_retriever_node_success(self, mock_retrieve):
        mock_retrieve.return_value = [
            {"chunk_id": "pm_p1_0001", "text": "Sample text", "scheme_id": "pm_kisan", "distance": 0.1}
        ]
        state = create_initial_state(query="PM-KISAN eligibility")
        state["query_en"] = "PM-KISAN eligibility"
        state["eligible_scheme_names"] = ["pm_kisan"]
        
        update = rag_retriever_node(state)
        self.assertEqual(len(update["retrieved_chunks"]), 1)
        self.assertIsNone(update["error"])


if __name__ == "__main__":
    unittest.main()
