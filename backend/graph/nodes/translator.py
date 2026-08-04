"""
LangGraph Node: Translator

Translates Tamil queries to English using Sarvam AI, or bypasses API for English queries.
"""

from typing import Any
from backend.graph.state import SchemeSetuState
from backend.modules.translation.tamil import translate_tamil_to_english


def translator_node(state: SchemeSetuState) -> dict[str, Any]:
    """
    LangGraph node to translate non-English queries to English.
    
    Reads:
        state["query"]
        state["language"]
        
    Updates:
        query_en: str
        error: Optional[str]
    """
    query = state.get("query", "")
    lang = state.get("language", "")
    
    if not query or not isinstance(query, str) or not query.strip():
        return {
            "query_en": "",
            "error": "Query cannot be empty."
        }
        
    query_str = query.strip()
    
    # Bypass translation for English queries
    if lang == "en":
        return {
            "query_en": query_str,
            "error": None
        }
        
    # Translate Tamil queries using Sarvam AI
    try:
        translated_en = translate_tamil_to_english(query_str)
        return {
            "query_en": translated_en,
            "error": None
        }
    except Exception as exc:
        return {
            "query_en": "",
            "error": f"Translation failed: {str(exc)}"
        }
