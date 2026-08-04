"""
Profile Matcher Module

Performs conservative, deterministic rule-based evaluation of user demographic
and socio-economic profile attributes against government scheme criteria.

DESIGN PRINCIPLE:
This is a PRE-FILTER, not a final eligibility engine.
Missing or unknown profile information MUST NEVER cause exclusion.
Only explicit, deterministic mismatches cause a scheme to be excluded.
"""

import json
import logging
from pathlib import Path
from typing import Any, Optional

logger = logging.getLogger(__name__)

# Controlled occupation alias map
OCCUPATION_ALIASES = {
    "agriculturist": "farmer",
    "cultivator": "farmer",
    "agriculturalist": "farmer",
    "weaver": "artisan",
    "craftsman": "artisan"
}


def safe_int_conversion(val: Any) -> Optional[int]:
    """
    Safely converts integer or numeric string to int.
    Returns None if value is invalid or non-numeric (e.g. 'fifty two').
    """
    if val is None:
        return None
    if isinstance(val, int):
        return val
    if isinstance(val, float):
        return int(val)
    if isinstance(val, str):
        val_str = val.strip()
        if val_str.isdigit():
            return int(val_str)
    return None


def normalize_profile(profile: dict[str, Any]) -> dict[str, Any]:
    """
    Normalizes profile keys and values into standardized comparable structures.
    """
    if not profile or not isinstance(profile, dict):
        return {}

    normalized: dict[str, Any] = {}

    # Age
    raw_age = profile.get("age")
    normalized["age"] = safe_int_conversion(raw_age)

    # Annual Income (income or annual_income)
    raw_income = profile.get("annual_income") if profile.get("annual_income") is not None else profile.get("income")
    normalized["annual_income"] = safe_int_conversion(raw_income)

    # Gender
    raw_gender = profile.get("gender")
    if isinstance(raw_gender, str) and raw_gender.strip():
        normalized["gender"] = raw_gender.strip().lower()
    else:
        normalized["gender"] = None

    # Occupation
    raw_occ = profile.get("occupation")
    if isinstance(raw_occ, str) and raw_occ.strip():
        occ_clean = raw_occ.strip().lower()
        normalized["occupation"] = OCCUPATION_ALIASES.get(occ_clean, occ_clean)
    else:
        normalized["occupation"] = None

    # State
    raw_state = profile.get("state")
    if isinstance(raw_state, str) and raw_state.strip():
        normalized["state"] = raw_state.strip().lower()
    else:
        normalized["state"] = None

    # Category
    raw_cat = profile.get("category")
    if isinstance(raw_cat, str) and raw_cat.strip():
        normalized["category"] = raw_cat.strip().lower()
    else:
        normalized["category"] = None

    return normalized


def evaluate_scheme_prefilter(profile: dict[str, Any], scheme: dict[str, Any]) -> dict[str, Any]:
    """
    Evaluates a single scheme's deterministic eligibility rules against a normalized profile.
    
    Returns:
        dict containing:
            scheme_id (str)
            scheme_name (str)
            keep (bool)
            reasons (list[str])
    """
    scheme_id = scheme.get("scheme_id", "unknown_scheme")
    scheme_name = scheme.get("scheme_name", scheme_id)
    reasons: list[str] = []

    # Check active status (if explicitly false, exclude)
    if scheme.get("active") is False:
        reasons.append("Scheme is marked inactive")
        return {
            "scheme_id": scheme_id,
            "scheme_name": scheme_name,
            "keep": False,
            "reasons": reasons
        }

    rules = scheme.get("rules", {})
    if not rules or not isinstance(rules, dict):
        return {
            "scheme_id": scheme_id,
            "scheme_name": scheme_name,
            "keep": True,
            "reasons": []
        }

    norm_prof = normalize_profile(profile)

    # 1. Age Rule Evaluation
    age_rule = rules.get("age")
    if isinstance(age_rule, dict):
        min_age = safe_int_conversion(age_rule.get("min"))
        max_age = safe_int_conversion(age_rule.get("max"))
        user_age = norm_prof.get("age")

        if user_age is not None:
            if min_age is not None and user_age < min_age:
                reasons.append(f"Age {user_age} is below minimum required age {min_age}")
            if max_age is not None and user_age > max_age:
                reasons.append(f"Age {user_age} exceeds maximum allowed age {max_age}")

    # 2. Income Rule Evaluation
    income_rule = rules.get("income")
    if isinstance(income_rule, dict):
        max_income = safe_int_conversion(income_rule.get("max_annual"))
        user_income = norm_prof.get("annual_income")

        if user_income is not None and max_income is not None:
            if user_income > max_income:
                reasons.append(f"Annual income ₹{user_income} exceeds maximum limit ₹{max_income}")

    # 3. Gender Rule Evaluation
    allowed_genders = rules.get("gender")
    if isinstance(allowed_genders, list) and allowed_genders:
        user_gender = norm_prof.get("gender")
        if user_gender is not None:
            genders_clean = [str(g).strip().lower() for g in allowed_genders]
            if user_gender not in genders_clean:
                reasons.append(f"Gender '{user_gender}' is not in allowed genders {allowed_genders}")

    # 4. Occupation Rule Evaluation
    allowed_occupations = rules.get("occupations")
    if isinstance(allowed_occupations, list) and allowed_occupations:
        user_occ = norm_prof.get("occupation")
        if user_occ is not None:
            occs_clean = [OCCUPATION_ALIASES.get(str(o).strip().lower(), str(o).strip().lower()) for o in allowed_occupations]
            if user_occ not in occs_clean:
                reasons.append(f"Occupation '{user_occ}' is not in allowed occupations {allowed_occupations}")

    # 5. State Rule Evaluation
    allowed_states = rules.get("states")
    all_india = rules.get("all_india", False)
    if not all_india and isinstance(allowed_states, list) and allowed_states:
        user_state = norm_prof.get("state")
        if user_state is not None:
            states_clean = [str(s).strip().lower() for s in allowed_states]
            if user_state not in states_clean:
                reasons.append(f"State '{user_state}' is not in allowed states {allowed_states}")

    # 6. Category Rule Evaluation
    allowed_categories = rules.get("categories")
    if isinstance(allowed_categories, list) and allowed_categories:
        user_cat = norm_prof.get("category")
        if user_cat is not None:
            cats_clean = [str(c).strip().lower() for c in allowed_categories]
            if user_cat not in cats_clean:
                reasons.append(f"Category '{user_cat}' is not in allowed categories {allowed_categories}")

    keep = (len(reasons) == 0)

    return {
        "scheme_id": scheme_id,
        "scheme_name": scheme_name,
        "keep": keep,
        "reasons": reasons
    }


def filter_schemes_by_profile(
    profile: dict[str, Any],
    schemes: list[dict[str, Any]]
) -> dict[str, Any]:
    """
    Evaluates a list of scheme rules against a user profile.
    
    Returns:
        dict containing:
            eligible_scheme_names (list[str]): List of scheme IDs surviving pre-filtering.
            excluded_schemes (list[dict]): List of excluded schemes with reasons.
            prefilter_applied (bool): True if pre-filtering executed against loaded rules.
            prefilter_all_excluded (bool): True if rules existed and ALL schemes were excluded.
    """
    if not schemes:
        return {
            "eligible_scheme_names": [],
            "excluded_schemes": [],
            "prefilter_applied": False,
            "prefilter_all_excluded": False
        }

    eligible_scheme_names: list[str] = []
    excluded_schemes: list[dict[str, Any]] = []

    for scheme in schemes:
        res = evaluate_scheme_prefilter(profile, scheme)
        if res["keep"]:
            eligible_scheme_names.append(res["scheme_id"])
        else:
            excluded_schemes.append({
                "scheme_id": res["scheme_id"],
                "scheme_name": res["scheme_name"],
                "reasons": res["reasons"]
            })

    total_schemes = len(schemes)
    prefilter_all_excluded = (total_schemes > 0 and len(eligible_scheme_names) == 0)

    return {
        "eligible_scheme_names": eligible_scheme_names,
        "excluded_schemes": excluded_schemes,
        "prefilter_applied": True,
        "prefilter_all_excluded": prefilter_all_excluded
    }
