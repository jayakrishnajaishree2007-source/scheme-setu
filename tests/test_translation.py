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

from backend.modules.translation.tamil import (
    translate_tamil_to_english,
    _TRANSLATION_CACHE
)
from backend.graph.nodes.language_detector import language_detector_node
from backend.graph.nodes.translator import translator_node
from backend.graph.nodes.rag_retriever import rag_retriever_node
from backend.graph.state import create_initial_state


class TestTranslationModule(unittest.TestCase):

    def setUp(self):
        _TRANSLATION_CACHE.clear()

    def test_english_bypass_no_sarvam_call(self):
        state = create_initial_state(query="What is PM-KISAN eligibility?")
        state["language"] = "en"
        
        with patch("httpx.post") as mock_post:
            update = translator_node(state)
            self.assertEqual(update["query_en"], "What is PM-KISAN eligibility?")
            self.assertIsNone(update["error"])
            mock_post.assert_not_called()

    @patch("httpx.post")
    def test_tamil_translation_success(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"translated_text": "Am I eligible for PM-KISAN?"}
        mock_post.return_value = mock_resp

        state = create_initial_state(query="PM-KISANக்கு நான் தகுதியா?")
        state["language"] = "ta"

        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value="dummy_key"):
            update = translator_node(state)
            self.assertEqual(update["query_en"], "Am I eligible for PM-KISAN?")
            self.assertIsNone(update["error"])
            mock_post.assert_called_once()

    @patch("httpx.post")
    def test_translation_failure_returns_empty_query_en(self, mock_post):
        mock_post.side_effect = Exception("Sarvam API timeout connection failure")

        state = create_initial_state(query="PM-KISANக்கு நான் தகுதியா?")
        state["language"] = "ta"

        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value="dummy_key"):
            update = translator_node(state)
            self.assertEqual(update["query_en"], "")
            self.assertIn("Translation failed", update["error"])

    def test_missing_api_key_behavior(self):
        # English query: works without key
        state_en = create_initial_state(query="PM Kisan details")
        state_en["language"] = "en"
        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value=None):
            up_en = translator_node(state_en)
            self.assertEqual(up_en["query_en"], "PM Kisan details")

        # Tamil query: missing key returns error
        state_ta = create_initial_state(query="திட்டம் விபரம்")
        state_ta["language"] = "ta"
        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value=None):
            up_ta = translator_node(state_ta)
            self.assertEqual(up_ta["query_en"], "")
            self.assertIn("SARVAM_API_KEY is not configured", up_ta["error"])

    @patch("httpx.post")
    def test_empty_sarvam_response_rejected(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"translated_text": "   "}
        mock_post.return_value = mock_resp

        state = create_initial_state(query="திட்டம் விபரம்")
        state["language"] = "ta"

        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value="dummy_key"):
            update = translator_node(state)
            self.assertEqual(update["query_en"], "")
            self.assertIn("empty translation response", update["error"])
            self.assertNotIn("திட்டம் விபரம்", _TRANSLATION_CACHE)

    @patch("httpx.post")
    def test_translation_cache(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"translated_text": "Am I eligible?"}
        mock_post.return_value = mock_resp

        query = "நான் தகுதியா?"

        with patch("backend.modules.translation.tamil.get_sarvam_api_key", return_value="dummy_key"):
            res1 = translate_tamil_to_english(query)
            res2 = translate_tamil_to_english(query)

            self.assertEqual(res1, "Am I eligible?")
            self.assertEqual(res2, "Am I eligible?")
            # API called exactly once due to cache
            self.assertEqual(mock_post.call_count, 1)

    def test_retriever_query_en_enforcement(self):
        # State has Tamil raw query, but query_en is empty
        state = {
            "query": "PM-KISANக்கு நான் தகுதியா?",
            "query_en": "",
            "language": "ta",
            "eligible_scheme_names": ["pm_kisan"]
        }

        with patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks") as mock_retrieve:
            update = rag_retriever_node(state)
            # Must NOT call retrieve_candidate_chunks with raw Tamil query!
            mock_retrieve.assert_not_called()
            self.assertEqual(update["retrieved_chunks"], [])
            self.assertIn("query_en", update["error"].lower())


if __name__ == "__main__":
    unittest.main()
