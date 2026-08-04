"""
LangGraph Node: Language Detector

Detects whether the user query is Tamil ('ta') or English ('en') using deterministic Unicode analysis.
"""

from typing import Any
from backend.graph.state import SchemeSetuState
from backend.modules.translation.tamil import detect_language


def language_detector_node(state: SchemeSetuState) -> dict[str, Any]:
    """
    LangGraph node to detect the language of the incoming query.
    
    Reads:
        state["query"]
        
    Updates:
        language: str ('en' or 'ta')
        query_en: str (original query if 'en', empty if 'ta')
        error: Optional[str]
    """
    query = state.get("query", "")
    
    if not query or not isinstance(query, str) or not query.strip():
        return {
            "language": "",
            "query_en": "",
            "error": "Query cannot be empty."
        }
        
    query_str = query.strip()
    lang = detect_language(query_str)
    
    if lang == "en":
        return {
            "language": "en",
            "query_en": query_str,
            "error": None
        }
    else:
        return {
            "language": "ta",
            "query_en": "",
            "error": None
        }
