"""
Schemes Database Module

Loads, validates, and manages government scheme rules and metadata.
"""

import json
import logging
from pathlib import Path
from typing import Any, Optional

logger = logging.getLogger(__name__)

# Default location for verified scheme rules database
DEFAULT_SCHEMES_FILE = Path(__file__).resolve().parent / "schemes.json"


def validate_scheme_entry(scheme: dict[str, Any]) -> tuple[bool, str]:
    """
    Validates the structure of a scheme rule definition entry.
    """
    if not isinstance(scheme, dict):
        return False, "Entry is not a dictionary"
        
    scheme_id = scheme.get("scheme_id")
    if not scheme_id or not isinstance(scheme_id, str):
        return False, "Missing or invalid 'scheme_id' string"
        
    rules = scheme.get("rules")
    if rules is not None and not isinstance(rules, dict):
        return False, f"Scheme '{scheme_id}' has invalid 'rules' (must be a dictionary)"
        
    return True, ""


def load_schemes_metadata(rules_file: Optional[Path] = None) -> list[dict[str, Any]]:
    """
    Loads verified government scheme rules and metadata from storage.
    
    Args:
        rules_file: Optional Path to scheme rules JSON file.
        
    Returns:
        List of valid scheme rule dictionaries.
    """
    target_path = rules_file or DEFAULT_SCHEMES_FILE
    
    if not target_path.exists():
        logger.info(f"Scheme database file not found at {target_path}. Returning empty rule set.")
        return []
        
    try:
        content = target_path.read_text(encoding="utf-8")
        if not content.strip():
            return []
            
        data = json.loads(content)
        if not isinstance(data, list):
            logger.error(f"Scheme database at {target_path} must contain a JSON array of scheme entries.")
            return []
            
        valid_schemes: list[dict[str, Any]] = []
        for idx, item in enumerate(data):
            is_valid, err_msg = validate_scheme_entry(item)
            if is_valid:
                valid_schemes.append(item)
            else:
                logger.warning(f"Skipping malformed scheme entry at index {idx} in {target_path}: {err_msg}")
                
        return valid_schemes
    except Exception as exc:
        logger.error(f"Failed to load scheme database from {target_path}: {exc}")
        return []
