"""
Scheme Setu — Translation Test CLI Script

Tests language detection and Sarvam AI Tamil-to-English translation.

Usage:
  python scripts/test_translation.py "What is PM-KISAN eligibility?"
  python scripts/test_translation.py "இந்த திட்டத்திற்கு நான் தகுதியா?"
"""

import sys
import argparse
from pathlib import Path

# Locate project root reliably
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.modules.translation.tamil import detect_language, translate_tamil_to_english, get_sarvam_api_key


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    parser = argparse.ArgumentParser(description="Test Language Detection and Sarvam AI Translation")
    parser.add_argument("query", nargs="?", default="இந்த திட்டத்திற்கு நான் தகுதியா?", help="User query string")
    args = parser.parse_args()

    print("========================================")
    print("Scheme Setu — Translation Test")
    print("========================================\n")
    print(f"Original:\n{args.query}\n")

    lang = detect_language(args.query)
    print(f"Detected Language:\n{lang}\n")

    if lang == "en":
        print(f"English Query:\n{args.query}\n")
        print("Provider:\nBypassed (English query)\n")
    else:
        api_key = get_sarvam_api_key()
        if not api_key:
            print("Translation could not be performed:")
            print("SARVAM_API_KEY is not configured.\n")
            return

        try:
            translated = translate_tamil_to_english(args.query)
            print(f"English Query:\n{translated}\n")
            print("Provider:\nSarvam AI (mayura:v1)\n")
        except Exception as exc:
            print("Translation could not be performed:")
            print(f"{exc}\n")


if __name__ == "__main__":
    main()
