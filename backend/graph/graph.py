"""
LangGraph Workflow Assembly for Member 1 Pipeline.

Defines nodes, conditional edge routing, and graph execution order:
START
  ↓
language_detector
  ↓
translator
  ↓ (conditional: if translation fails -> handoff_builder -> END)
profile_filter
  ↓ (conditional: if prefilter_all_excluded -> handoff_builder -> END)
rag_retriever
  ↓
cohere_reranker
  ↓
handoff_builder
  ↓
END
"""

import logging
from typing import Any, Optional

from backend.graph.state import SchemeSetuState
from backend.graph.nodes.language_detector import language_detector_node
from backend.graph.nodes.translator import translator_node
from backend.graph.nodes.profile_prefilter import profile_prefilter_node
from backend.graph.nodes.rag_retriever import rag_retriever_node
from backend.graph.nodes.cohere_reranker import cohere_reranker_node
from backend.graph.nodes.handoff_builder import handoff_builder_node

logger = logging.getLogger(__name__)


def route_after_translation(state: SchemeSetuState) -> str:
    """
    Conditional routing function after translation node.
    If query_en is empty or translation failed, skip retrieval and route to handoff_builder.
    """
    if state.get("error") or not state.get("query_en"):
        return "handoff_builder"
    return "profile_filter"


def route_after_profile_filter(state: SchemeSetuState) -> str:
    """
    Conditional routing function after profile filter node.
    If all schemes were deterministically excluded, skip RAG and route to handoff_builder.
    """
    if state.get("prefilter_all_excluded") is True:
        return "handoff_builder"
    return "rag_retriever"


class Member1GraphRunner:
    """
    Orchestrates execution of Member 1 graph nodes with conditional routing.
    """
    
    def __init__(self, rules_file: Any = None):
        self.rules_file = rules_file

    def invoke(self, initial_state: SchemeSetuState) -> SchemeSetuState:
        """
        Executes the Member 1 pipeline nodes in exact specified order with conditional routing.
        
        Args:
            initial_state: State dictionary initialized with query and profile.
            
        Returns:
            Fully updated SchemeSetuState dictionary.
        """
        state = dict(initial_state)

        # 1. Language Detection Node
        state.update(language_detector_node(state))

        # 2. Translation Node
        state.update(translator_node(state))

        # Conditional Route Check 1: Translation success?
        if route_after_translation(state) == "handoff_builder":
            state.update(handoff_builder_node(state))
            return state

        # 3. Profile Prefilter Node
        state.update(profile_prefilter_node(state, rules_file=self.rules_file))

        # Conditional Route Check 2: All excluded?
        if route_after_profile_filter(state) == "handoff_builder":
            state.update(handoff_builder_node(state))
            return state

        # 4. RAG Retriever Node
        state.update(rag_retriever_node(state))

        # 5. Cohere Reranker Node
        state.update(cohere_reranker_node(state))

        # 6. Handoff Builder Node
        state.update(handoff_builder_node(state))

        return state


def build_member1_graph(rules_file: Any = None) -> Member1GraphRunner:
    """
    Factory function returning an initialized Member 1 graph runner.
    """
    return Member1GraphRunner(rules_file=rules_file)
