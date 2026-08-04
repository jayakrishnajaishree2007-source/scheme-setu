"""
Scheme Setu — Profile Pre-filter Test CLI Script

Evaluates deterministic profile rules against scheme criteria.

Usage:
  python scripts/test_profile_filter.py --profile '{"age":52,"occupation":"farmer","state":"Tamil Nadu"}'
  python scripts/test_profile_filter.py --profile-file profile.json
"""

import sys
import json
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.modules.profile.matcher import filter_schemes_by_profile
from backend.modules.schemes.database import load_schemes_metadata


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    parser = argparse.ArgumentParser(description="Test Scheme Setu Deterministic Profile Pre-filter")
    parser.add_argument("--profile", type=str, help="JSON string representing user profile")
    parser.add_argument("--profile-file", type=str, help="Path to JSON file containing user profile")
    parser.add_argument("--rules-file", type=str, help="Path to scheme rules JSON file (defaults to test fixtures if production rules empty)")
    args = parser.parse_args()

    raw_profile = {}
    if args.profile:
        try:
            raw_profile = json.loads(args.profile)
        except json.JSONDecodeError as exc:
            print(f"Error parsing --profile JSON string: {exc}")
            sys.exit(1)
    elif args.profile_file:
        p_path = Path(args.profile_file)
        if not p_path.exists():
            print(f"Profile file not found: {p_path}")
            sys.exit(1)
        try:
            raw_profile = json.loads(p_path.read_text(encoding="utf-8"))
        except Exception as exc:
            print(f"Error reading profile file {p_path}: {exc}")
            sys.exit(1)
    else:
        # Default demo profile if none supplied
        raw_profile = {"age": 52, "occupation": "farmer", "state": "Tamil Nadu"}

    # Resolve rules file
    rules_path = None
    if args.rules_file:
        rules_path = Path(args.rules_file)
    else:
        prod_rules = load_schemes_metadata()
        if not prod_rules:
            # Fallback to test fixtures for demo CLI display if production rules are empty
            rules_path = PROJECT_ROOT / "tests" / "fixtures" / "scheme_rules.json"

    schemes = load_schemes_metadata(rules_file=rules_path)

    print("========================================")
    print("Scheme Setu — Profile Pre-filter")
    print("========================================\n")
    print("Profile:")
    for k, v in raw_profile.items():
        print(f"  {k}: {v}")
    print()

    if not schemes:
        print("No scheme rules loaded.\n")
        return

    res = filter_schemes_by_profile(raw_profile, schemes)

    print("----------------------------------------")
    print("Candidate Schemes (Not Excluded)")
    print("----------------------------------------")
    if res["eligible_scheme_names"]:
        for name in res["eligible_scheme_names"]:
            print(f"  - {name}")
    else:
        print("  (None)")
    print()

    print("----------------------------------------")
    print("Deterministically Excluded Schemes")
    print("----------------------------------------")
    if res["excluded_schemes"]:
        for item in res["excluded_schemes"]:
            print(f"  - {item['scheme_id']} ({item['scheme_name']})")
            print("    Reasons:")
            for r in item["reasons"]:
                print(f"      * {r}")
    else:
        print("  (None)")
    print()

    print("========================================")
    print(f"Candidate schemes: {len(res['eligible_scheme_names'])}")
    print(f"Excluded schemes:  {len(res['excluded_schemes'])}")
    print("========================================\n")
    print("IMPORTANT:")
    print("This is a retrieval pre-filter.")
    print("It is NOT a final government eligibility decision.\n")


if __name__ == "__main__":
    main()
