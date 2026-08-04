"""
LangGraph Node: Profile Pre-filter

Performs deterministic filtering based on user profile attributes against scheme criteria.
"""

from typing import Any
import logging
from backend.graph.state import SchemeSetuState
from backend.modules.profile.matcher import filter_schemes_by_profile
from backend.modules.schemes.database import load_schemes_metadata

logger = logging.getLogger(__name__)


def profile_prefilter_node(
    state: SchemeSetuState,
    rules_file: Any = None
) -> dict[str, Any]:
    """
    LangGraph node to filter candidate schemes using user profile.
    
    Reads:
        state["profile"]
        
    Updates:
        eligible_scheme_names: list[str]
        prefilter_applied: bool
        prefilter_all_excluded: bool
        excluded_schemes: list[dict]
        error: Optional[str]
    """
    profile = state.get("profile", {})
    
    try:
        schemes = load_schemes_metadata(rules_file=rules_file)
        
        if not schemes:
            logger.info("No scheme rule definitions found in database. Skipping pre-filter exclusions.")
            return {
                "eligible_scheme_names": [],
                "prefilter_applied": False,
                "prefilter_all_excluded": False,
                "excluded_schemes": [],
                "error": None
            }
            
        res = filter_schemes_by_profile(profile, schemes)
        
        return {
            "eligible_scheme_names": res["eligible_scheme_names"],
            "prefilter_applied": res["prefilter_applied"],
            "prefilter_all_excluded": res["prefilter_all_excluded"],
            "excluded_schemes": res["excluded_schemes"],
            "error": None
        }
    except Exception as exc:
        logger.error(f"Profile Pre-filter Node failed: {exc}")
        return {
            "eligible_scheme_names": [],
            "prefilter_applied": False,
            "prefilter_all_excluded": False,
            "excluded_schemes": [],
            "error": f"Profile pre-filter error: {str(exc)}"
        }
