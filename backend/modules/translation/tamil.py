"""
Sarvam AI Translation Module

Handles Tamil-to-English translation using Sarvam AI REST API with in-process caching,
API key validation, and provider failure handling.
"""

import os
import re
import logging
from typing import Optional
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger(__name__)

# In-process cache for successful Tamil-to-English translations
_TRANSLATION_CACHE: dict[str, str] = {}

SARVAM_TRANSLATE_URL = "https://api.sarvam.ai/translate"


def detect_language(text: str) -> str:
    """
    Detects language of input text using deterministic Tamil Unicode character ratio.
    
    Tamil Unicode block: U+0B80 to U+0BFF.
    Rule: If >10% of relevant non-whitespace characters are Tamil Unicode characters,
          returns 'ta', else 'en'.
    """
    if not text or not isinstance(text, str):
        return "en"
        
    cleaned = text.strip()
    if not cleaned:
        return "en"
        
    # Count Tamil characters in U+0B80 - U+0BFF
    tamil_chars = sum(1 for ch in cleaned if '\u0b80' <= ch <= '\u0bff')
    
    # Relevant characters exclude digits, whitespace, and basic punctuation
    ignored = ".,!?-_\t\n/\\()[]{}'\":;@#$%^&*+=<>~`"
    relevant_chars = sum(1 for ch in cleaned if not ch.isspace() and not ch.isdigit() and ch not in ignored)
    
    if relevant_chars == 0:
        return "en"
        
    ratio = tamil_chars / relevant_chars
    return "ta" if ratio > 0.10 else "en"


try:
    import httpx
    HTTPStatusError = httpx.HTTPStatusError
    RequestError = httpx.RequestError
except ImportError:
    httpx = None
    class HTTPStatusError(Exception): pass
    class RequestError(Exception): pass


def get_sarvam_api_key() -> Optional[str]:
    """
    Reads SARVAM_API_KEY from environment variables.
    """
    return os.getenv("SARVAM_API_KEY", "").strip() or None


def translate_tamil_to_english(
    text: str,
    api_key: Optional[str] = None,
    timeout: float = 10.0
) -> str:
    """
    Translates Tamil input text into English using Sarvam AI API.
    
    Args:
        text: Tamil input string.
        api_key: Optional Sarvam API key. Defaults to SARVAM_API_KEY environment variable.
        timeout: Request timeout in seconds.
        
    Returns:
        Translated English query string.
        
    Raises:
        ValueError: If query is empty or SARVAM_API_KEY is missing.
        RuntimeError: If Sarvam API fails or returns an empty payload.
    """
    if not text or not text.strip():
        raise ValueError("Text to translate cannot be empty.")
        
    query_text = text.strip()
    
    # Check cache first
    if query_text in _TRANSLATION_CACHE:
        logger.info(f"Translation cache hit for text: '{query_text[:30]}...'")
        return _TRANSLATION_CACHE[query_text]
        
    key = api_key or get_sarvam_api_key()
    if not key:
        raise ValueError(
            "SARVAM_API_KEY is not configured. Please set SARVAM_API_KEY in your .env file."
        )
        
    headers = {
        "api-subscription-key": key,
        "Content-Type": "application/json"
    }
    
    payload = {
        "input": query_text,
        "source_language_code": "ta-IN",
        "target_language_code": "en-IN",
        "mode": "formal",
        "model": "mayura:v1"
    }

    global httpx
    if httpx is None:
        try:
            import httpx as _httpx
            httpx = _httpx
        except ImportError:
            raise RuntimeError("httpx is not installed. Please run 'pip install -r requirements.txt' to install dependencies.")

    try:
        response = httpx.post(SARVAM_TRANSLATE_URL, headers=headers, json=payload, timeout=timeout)
        response.raise_for_status()
        data = response.json()
        
        translated_text = data.get("translated_text", "").strip()
        if not translated_text:
            raise RuntimeError("Sarvam AI returned an empty translation response.")
            
        # Cache successful translation
        _TRANSLATION_CACHE[query_text] = translated_text
        return translated_text
        
    except HTTPStatusError as exc:
        logger.error(f"Sarvam API HTTP error {exc.response.status_code}: {exc.response.text}")
        raise RuntimeError(f"Sarvam AI translation HTTP error {exc.response.status_code}: {exc.response.text}")
    except RequestError as exc:
        logger.error(f"Sarvam API network error: {exc}")
        raise RuntimeError(f"Sarvam AI translation network failure: {exc}")
    except RuntimeError:
        raise
    except Exception as exc:
        logger.error(f"Sarvam API translation error: {exc}")
        raise RuntimeError(f"Sarvam AI translation error: {exc}")
