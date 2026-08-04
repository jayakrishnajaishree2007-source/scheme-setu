"""
Unit tests for Tamil / English language detection (Step 5).
"""

import unittest
from backend.modules.translation.tamil import detect_language


class TestLanguageDetection(unittest.TestCase):

    def test_english_only_queries(self):
        self.assertEqual(detect_language("What is PM-KISAN eligibility?"), "en")
        self.assertEqual(detect_language("PM-KISAN scheme details"), "en")
        self.assertEqual(detect_language("Housing loan assistance for low income group"), "en")

    def test_tamil_only_queries(self):
        self.assertEqual(detect_language("இந்த திட்டத்திற்கு நான் தகுதியா?"), "ta")
        self.assertEqual(detect_language("மகளிர் உரிமைத் தொகை பெற என்ன தகுதி வேண்டும்?"), "ta")

    def test_mixed_tamil_english_queries(self):
        self.assertEqual(detect_language("PM Kisan eligibility என்ன?"), "ta")
        self.assertEqual(detect_language("PM-KISANக்கு நான் eligible ஆ?"), "ta")
        self.assertEqual(detect_language("Income limit 200000க்கு மேல இருக்கலாமா?"), "ta")

    def test_numbers_and_punctuation(self):
        self.assertEqual(detect_language("12345 67890"), "en")
        self.assertEqual(detect_language("52 வயது விவசாயி 180000 வருமானம்"), "ta")

    def test_empty_and_whitespace_queries(self):
        self.assertEqual(detect_language(""), "en")
        self.assertEqual(detect_language("   \n\t "), "en")
        self.assertEqual(detect_language(None), "en")


if __name__ == "__main__":
    unittest.main()
