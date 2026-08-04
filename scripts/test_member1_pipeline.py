"""
Scheme Setu — Member 1 Full Pipeline Integration CLI Script

Executes the end-to-end Member 1 pipeline and prints the canonical Member 2 handoff JSON.

Usage:
  python scripts/test_member1_pipeline.py "What are the eligibility criteria for PM-KISAN?"
  python scripts/test_member1_pipeline.py "PM-KISANக்கு நான் தகுதியா?" --profile '{"age":52,"occupation":"farmer","state":"Tamil Nadu"}'
"""

import sys
import json
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.chains.member1_pipeline import run_member1_pipeline
from backend.modules.schemes.database import load_schemes_metadata


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    parser = argparse.ArgumentParser(description="Test Member 1 Full Pipeline & Member 2 Handoff")
    parser.add_argument("query", nargs="?", default="What are the eligibility criteria for PM-KISAN?", help="User query string (Tamil or English)")
    parser.add_argument("--profile", type=str, help="JSON string representing user profile")
    parser.add_argument("--profile-file", type=str, help="Path to JSON file containing user profile")
    parser.add_argument("--rules-file", type=str, help="Path to scheme rules JSON file (defaults to test fixtures if production DB empty)")
    args = parser.parse_args()

    raw_profile = {}
    if args.profile:
        try:
            raw_profile = json.loads(args.profile)
        except json.JSONDecodeError as exc:
            print(f"Error parsing --profile JSON: {exc}")
            sys.exit(1)
    elif args.profile_file:
        p_path = Path(args.profile_file)
        if not p_path.exists():
            print(f"Profile file not found: {p_path}")
            sys.exit(1)
        try:
            raw_profile = json.loads(p_path.read_text(encoding="utf-8"))
        except Exception as exc:
            print(f"Error reading profile file: {exc}")
            sys.exit(1)

    rules_path = None
    if args.rules_file:
        rules_path = Path(args.rules_file)
    else:
        prod_rules = load_schemes_metadata()
        if not prod_rules:
            # Fallback to test fixtures for demo CLI display if production rules are empty
            rules_path = PROJECT_ROOT / "tests" / "fixtures" / "scheme_rules.json"

    res = run_member1_pipeline(query=args.query, profile=raw_profile, rules_file=rules_path)
    diag = res.get("diagnostics", {})

    print("========================================")
    print("Scheme Setu — Member 1 Pipeline")
    print("========================================\n")
    print(f"Original Query:\n{args.query}\n")
    print(f"Detected Language:\n{diag.get('language', 'N/A')}\n")
    print(f"English Working Question:\n{res['handoff'].get('question_english', '')}\n")
    print(f"Profile Pre-filter Applied:\n{'YES' if diag.get('prefilter_applied') else 'NO'}\n")
    print(f"Retrieved Candidates:\n{diag.get('retrieved_count', 0)}\n")
    print(f"Final Evidence Paragraphs:\n{diag.get('reranked_count', 0)}\n")
    print(f"Cohere Reranking:\n{'Applied' if diag.get('rerank_applied') else ('Fallback' if diag.get('rerank_fallback_used') else 'None')}\n")

    print("----------------------------------------")
    print("CANONICAL MEMBER 2 HANDOFF CONTRACT")
    print("----------------------------------------\n")
    print(json.dumps(res["handoff"], indent=2, ensure_ascii=False))
    print("\n----------------------------------------\n")

    print(f"Pipeline Success:\n{res['success']}\n")
    print(f"Status Code:\n{res['status']}\n")
    if res.get("error"):
        print(f"Error / Notice:\n{res['error']}\n")


if __name__ == "__main__":
    main()
