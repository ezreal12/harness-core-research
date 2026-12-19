# Raw snapshot: topoteretes/cognee (OSS memory platform)
- URL: https://github.com/topoteretes/cognee
- Fetched: 2026-08-25
- Format: oss-repo
- License: Apache-2.0
- Stars: 30.3k, Forks: 3k

# Cognee — The Open-Source AI Memory Platform for Agents

Cognee is an open-source AI memory platform for AI Agents. Ingest data in any format, and Cognee continuously builds a self-hosted knowledge graph that gives your agents persistent long-term memory across sessions. Cognee combines vector embeddings, graph reasoning, and cognitive-science-grounded ontology generation to make documents both searchable by meaning and connected by relationships that evolve as your knowledge does.

## Why use Cognee

- Easily Build Company Brain — unify data from various sources, enable Agents with domain knowledge
- Knowledge infrastructure — unified ingestion, graph/vector search, runs locally, ontology grounding, multimodal
- Persistent and Learning Agents — learn from feedback, context management, cross-agent knowledge sharing
- Reliable and Trustworthy Agents — agentic user/tenant isolation, traceability, OTEL collector, audit traits

## Quickstart

```python
import cognee
import asyncio

async def main():
    # Store permanently in the knowledge graph (runs add + cognify + improve)
    await cognee.remember("Cognee turns documents into AI memory.")

    # Store in session memory (fast cache, syncs to graph in background)
    await cognee.remember("User prefers detailed explanations.", session_id="chat_1")

    # Query with auto-routing (picks best search strategy automatically)
    results = await cognee.recall("What does Cognee do?")

    # Query session memory first, fall through to graph if needed
    results = await cognee.recall("What does the user prefer?", session_id="chat_1")

    # Delete when done
    await cognee.forget(dataset="main_dataset")
```

Cognee's API gives four operations — `remember`, `recall`, `forget`, and `improve`.

## Performance tuning

- `AUTO_FEEDBACK=false` removes the one LLM call after each answered query to self-tune
- `CACHING=false` disables session memory entirely

## Run with Docker / Multi-tenant

`ENABLE_BACKEND_ACCESS_CONTROL=true` (the default) gives each user+dataset combination its own isolated graph and vector databases.

## BEAM Benchmark

| Benchmark | Setting | cognee | Previous SOTA |
| --- | --- | --- | --- |
| BEAM | 100K tokens | **0.79** | 0.735 |
| BEAM | 10M tokens | **0.67** | 0.641 |

## Research Paper

[Optimizing the Interface Between Knowledge Graphs and LLMs for Complex Reasoning](https://arxiv.org/abs/2505.24478) — Markovic et al., 2025