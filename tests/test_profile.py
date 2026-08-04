"""
Unit tests for Step 6 Deterministic Profile Pre-filter.
"""

import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock

from backend.modules.profile.matcher import (
    normalize_profile,
    evaluate_scheme_prefilter,
    filter_schemes_by_profile
)
from backend.modules.schemes.database import load_schemes_metadata
from backend.graph.nodes.profile_prefilter import profile_prefilter_node
from backend.graph.nodes.rag_retriever import rag_retriever_node
from backend.graph.state import create_initial_state

FIXTURES_PATH = Path(__file__).resolve().parent / "fixtures" / "scheme_rules.json"


class TestProfilePrefilter(unittest.TestCase):

    def setUp(self):
        self.test_schemes = load_schemes_metadata(rules_file=FIXTURES_PATH)

    def test_32_empty_profile_keeps_all(self):
        res = filter_schemes_by_profile({}, self.test_schemes)
        self.assertEqual(len(res["eligible_scheme_names"]), len(self.test_schemes))
        self.assertEqual(len(res["excluded_schemes"]), 0)
        self.assertTrue(res["prefilter_applied"])
        self.assertFalse(res["prefilter_all_excluded"])

    def test_33_35_age_exclusion_and_boundary(self):
        youth_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_youth_scheme"][0]
        
        # Age 52 -> excluded
        eval_52 = evaluate_scheme_prefilter({"age": 52}, youth_scheme)
        self.assertFalse(eval_52["keep"])
        self.assertIn("exceeds maximum allowed age 40", eval_52["reasons"][0])

        # Boundaries 18 & 40 -> kept
        self.assertTrue(evaluate_scheme_prefilter({"age": 18}, youth_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"age": 40}, youth_scheme)["keep"])

        # 17 & 41 -> excluded
        self.assertFalse(evaluate_scheme_prefilter({"age": 17}, youth_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"age": 41}, youth_scheme)["keep"])

    def test_34_age_unknown_kept(self):
        youth_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_youth_scheme"][0]
        eval_unknown = evaluate_scheme_prefilter({}, youth_scheme)
        self.assertTrue(eval_unknown["keep"])

    def test_36_income_filter(self):
        farmer_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_farmer_scheme"][0]
        
        self.assertTrue(evaluate_scheme_prefilter({"annual_income": 250000}, farmer_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"annual_income": 250001}, farmer_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({}, farmer_scheme)["keep"])

    def test_37_occupation_filter(self):
        farmer_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_farmer_scheme"][0]
        
        self.assertTrue(evaluate_scheme_prefilter({"occupation": "Farmer"}, farmer_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"occupation": "FARMER"}, farmer_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"occupation": "agriculturist"}, farmer_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"occupation": "student"}, farmer_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({}, farmer_scheme)["keep"])

    def test_38_state_filter(self):
        state_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_state_scheme"][0]
        
        self.assertTrue(evaluate_scheme_prefilter({"state": "Tamil Nadu"}, state_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"state": "tamil nadu"}, state_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"state": "Kerala"}, state_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({}, state_scheme)["keep"])

    def test_39_gender_filter(self):
        women_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_women_scheme"][0]
        
        self.assertTrue(evaluate_scheme_prefilter({"gender": "female"}, women_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"gender": "Female"}, women_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"gender": "male"}, women_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({}, women_scheme)["keep"])

    def test_40_category_filter(self):
        sc_st_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_sc_st_scheme"][0]
        
        self.assertTrue(evaluate_scheme_prefilter({"category": "SC"}, sc_st_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({"category": "st"}, sc_st_scheme)["keep"])
        self.assertFalse(evaluate_scheme_prefilter({"category": "OBC"}, sc_st_scheme)["keep"])
        self.assertTrue(evaluate_scheme_prefilter({}, sc_st_scheme)["keep"])

    def test_41_multiple_rules_collects_reasons(self):
        multi_rule_scheme = {
            "scheme_id": "multi_scheme",
            "scheme_name": "Multi Rule Scheme",
            "rules": {
                "age": {"max": 40},
                "occupations": ["farmer"],
                "states": ["Tamil Nadu"]
            }
        }
        prof = {"age": 52, "occupation": "student", "state": "Kerala"}
        eval_res = evaluate_scheme_prefilter(prof, multi_rule_scheme)
        self.assertFalse(eval_res["keep"])
        self.assertEqual(len(eval_res["reasons"]), 3)

    def test_42_unknown_profile_fields_ignored(self):
        youth_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_youth_scheme"][0]
        prof = {"age": 25, "favorite_color": "blue"}
        self.assertTrue(evaluate_scheme_prefilter(prof, youth_scheme)["keep"])

    def test_43_numeric_string_normalization(self):
        norm = normalize_profile({"age": "52", "annual_income": "180000"})
        self.assertEqual(norm["age"], 52)
        self.assertEqual(norm["annual_income"], 180000)

    def test_44_invalid_numeric_string_treated_as_unknown(self):
        norm = normalize_profile({"age": "fifty two"})
        self.assertIsNone(norm["age"])

    def test_45_unrestricted_scheme_always_survives(self):
        unrest_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_unrestricted_scheme"][0]
        prof = {"age": 99, "income": 99999999, "gender": "other", "occupation": "astronaut", "state": "Mars", "category": "XYZ"}
        self.assertTrue(evaluate_scheme_prefilter(prof, unrest_scheme)["keep"])

    def test_46_all_excluded_case(self):
        # Only women_scheme provided, male profile
        women_scheme = [s for s in self.test_schemes if s["scheme_id"] == "test_women_scheme"]
        res = filter_schemes_by_profile({"gender": "male"}, women_scheme)
        self.assertEqual(res["eligible_scheme_names"], [])
        self.assertTrue(res["prefilter_applied"])
        self.assertTrue(res["prefilter_all_excluded"])

    def test_47_no_rule_database_case(self):
        res = filter_schemes_by_profile({"age": 52}, [])
        self.assertEqual(res["eligible_scheme_names"], [])
        self.assertFalse(res["prefilter_applied"])
        self.assertFalse(res["prefilter_all_excluded"])

    @patch("backend.graph.nodes.rag_retriever.retrieve_candidate_chunks")
    def test_46_retriever_respects_all_excluded_flag(self, mock_retrieve):
        state = create_initial_state(query="PM-KISAN eligibility")
        state["query_en"] = "PM-KISAN eligibility"
        state["prefilter_applied"] = True
        state["prefilter_all_excluded"] = True
        state["eligible_scheme_names"] = []

        update = rag_retriever_node(state)
        # Verify 0 vector search calls made
        mock_retrieve.assert_not_called()
        self.assertEqual(update["retrieved_chunks"], [])
        self.assertIsNone(update["error"])


if __name__ == "__main__":
    unittest.main()
