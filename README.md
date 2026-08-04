# Scheme Setu — Member 1

Input, Evidence & Retrieval pipeline for the Scheme Setu hackathon project.

Pipeline Architecture & Member 2 Handoff:

```text
┌───────────────────────────────────────────┐
│                 MEMBER 1                  │
│       Input, Evidence & Retrieval         │
├───────────────────────────────────────────┤
│                                           │
│ User Question + Profile                   │
│      ↓                                    │
│ Language Detection (10% Tamil Rule)       │
│      ↓                                    │
│ Tamil → Sarvam AI → English Query         │
│      ↓                                    │
│ Profile Pre-filter (No LLM, Conservative) │
│      ↓                                    │
│ ChromaDB Vector Search (Top 4)            │
│      ↓                                    │
│ Cohere Reranking (rerank-v3.5, Top 3)     │
│      ↓                                    │
│ Handoff Builder                           │
└─────────────────────┬─────────────────────┘
                      │
                      │ Canonical Handoff JSON
                      ▼
{
  "question_english": "...",
  "paragraphs": [
    "...",
    "...",
    "..."
  ]
}
                      │
                      ▼
┌───────────────────────────────────────────┐
│                 MEMBER 2                  │
│       Consensus & Verification Engine     │
└───────────────────────────────────────────┘
```

## Member 1 ↔ Member 2 Handoff Contract

Member 1 produces the canonical handoff contract for Member 2:

```json
{
  "question_english": "What are the eligibility criteria for PM-KISAN?",
  "paragraphs": [
    "Official evidence paragraph 1...",
    "Official evidence paragraph 2...",
    "Official evidence paragraph 3..."
  ]
}
```

### Contract Rules
* **`question_english`**: Non-empty English query string (translated from Tamil if applicable).
* **`paragraphs`**: List of 0 to 3 reranked evidence strings derived strictly from official indexed documents.
* **Privacy**: User profile attributes are **never** exposed inside the handoff object.
* **Serializability**: The handoff dictionary is 100% JSON-serializable.

### Pipeline Status Codes
* `READY_FOR_MEMBER_2`: Query valid and $\ge 1$ evidence paragraph retrieved.
* `NO_EVIDENCE`: Query valid, but 0 evidence paragraphs match (e.g. empty knowledge base or all schemes pre-filter excluded).
* `INVALID_QUERY`: Input query is missing or empty.
* `TRANSLATION_FAILED`: Tamil query detected but Sarvam AI translation failed.
* `PIPELINE_ERROR`: Unexpected internal stage error.

## End-to-End Member 1 Pipeline Test

Execute the full pipeline CLI:

```bash
python scripts/test_member1_pipeline.py "What are the eligibility criteria for PM-KISAN?"
```

With Tamil query and user profile:

```bash
python scripts/test_member1_pipeline.py "PM-KISANக்கு நான் தகுதியா?" --profile "{\"age\":52,\"occupation\":\"farmer\",\"state\":\"Tamil Nadu\"}"
```

## Document Parser Architecture & Modular Replaceability

Current document ingestion pipeline:

```text
PDF → PyMuPDF → Clean Markdown → Chunking → MiniLM Embeddings → ChromaDB
```

> [!NOTE]
> Component Replaceability: If an external OCR engine (such as Unlimited OCR) is adopted in the future, it replaces only the initial PDF parser (`PDF -> Clean Markdown`). All downstream chunking, embedding, vector retrieval, profile filtering, reranking, and handoff contracts remain completely untouched and fully compatible.

## Individual Subsystem CLI Tools

* **Cohere Reranking CLI**:
  ```bash
  python scripts/test_reranking.py "What are the eligibility criteria for PM-KISAN?"
  ```

* **Profile Pre-filter CLI**:
  ```bash
  python scripts/test_profile_filter.py --profile "{\"age\":52,\"occupation\":\"farmer\",\"state\":\"Tamil Nadu\"}"
  ```

* **Language Detection & Translation CLI**:
  ```bash
  python scripts/test_translation.py "PM Kisan eligibility என்ன?"
  ```

* **Vector Retrieval CLI**:
  ```bash
  python scripts/test_retrieval.py "What are the eligibility criteria for PM-KISAN?"
  ```

## Environment Setup

1. Create a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Add SARVAM_API_KEY and COHERE_API_KEY
   ```

### Running Tests

* Execute full test suite (74 unit & integration tests):
  ```bash
  python -m unittest discover tests
  ```
