# Raw snapshot: getzep/graphiti (OSS temporal KG engine)
- URL: https://github.com/getzep/graphiti
- Fetched: 2026-08-25
- Format: oss-repo
- License: Apache-2.0
- Stars: 30.3k, Forks: 3.1k

# Graphiti — Build Real-Time Knowledge Graphs for AI Agents

Graphiti is a framework for building and querying temporal context graphs for AI agents. Unlike static knowledge graphs, Graphiti's context graphs track how facts change over time, maintain provenance to source data, and support both prescribed and learned ontology — making them purpose-built for agents operating on evolving, real-world data.

Unlike traditional retrieval-augmented generation (RAG) methods, **Graphiti continuously integrates user interactions, structured and unstructured enterprise data, and external information into a coherent, queryable graph**. The framework supports incremental data updates, efficient retrieval, and precise historical queries without requiring complete graph recomputation, making it suitable for developing interactive, context-aware AI applications.

## What is a Context Graph?

A **context graph** is a temporal graph of entities, relationships, and facts — like "Kendra loves Adidas shoes (as of March 2026)." Unlike traditional knowledge graphs, each fact in a context graph has a validity window: when it became true, and when (if ever) it was superseded. Entities evolve over time with updated summaries. Everything traces back to **episodes** — the raw data that produced it.

| Component | What it stores |
| --- | --- |
| Entities (nodes) | People, products, policies, concepts — with summaries that evolve over time |
| Facts / Relationships (edges) | Triplets (Entity → Relationship → Entity) with temporal validity windows |
| Episodes (provenance) | Raw data as ingested — the ground truth stream. Every derived fact traces back here |
| Custom Types (ontology) | Developer-defined entity and edge types via Pydantic models |

## Graphiti vs. GraphRAG

| Aspect | GraphRAG | Graphiti |
| --- | --- | --- |
| Primary Use | Static document summarization | Dynamic, evolving context for agents |
| Data Handling | Batch-oriented processing | Continuous, incremental updates |
| Knowledge Structure | Entity clusters & community summaries | Temporal context graph — entities, facts with validity windows, episodes, communities |
| Retrieval Method | Sequential LLM summarization | Hybrid semantic, keyword, and graph-based search |
| Adaptability | Low | High |
| Temporal Handling | Basic timestamp tracking | Explicit bi-temporal tracking with automatic fact invalidation |
| Contradiction Handling | LLM-driven summarization judgments | Automatic fact invalidation with temporal history preserved |
| Query Latency | Seconds to tens of seconds | Typically sub-second latency |
| Custom Entity Types | No | Yes, customizable via Pydantic models |
| Scalability | Moderate | High, optimized for large datasets |

## Backends

- Neo4j 5.26
- FalkorDB 1.1.2
- Amazon Neptune Database Cluster or Neptune Analytics Graph + Amazon OpenSearch Serverless
- Kuzu 0.11.2 (deprecated, upstream unmaintained)

## Installation

```
pip install graphiti-core
# or with FalkorDB
pip install graphiti-core[falkordb]
```

## Telemetry

Anonymous usage statistics collected via PostHog. Opt out via `GRAPHITI_TELEMETRY_ENABLED=false`.

## Research

Paper: [Zep: A Temporal Knowledge Graph Architecture for Agent Memory](https://arxiv.org/abs/2501.13956)