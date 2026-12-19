# Raw snapshot: getzep/zep (OSS examples/integrations repo)
- URL: https://github.com/getzep/zep
- Fetched: 2026-08-25
- Format: oss-repo
- License: Apache-2.0
- Stars: 4.9k, Forks: 651

# Zep Cloud: Examples & Integrations

This repository is **not** Zep's product or service. It contains example code, framework integrations, and tools for building agent memory with Zep Cloud.

To use Zep Cloud, sign up at www.getzep.com and read the documentation at help.getzep.com. Zep's official SDKs are:
- **Python**: `pip install zep-cloud`
- **TypeScript/JavaScript**: `npm install @getzep/zep-cloud`
- **Go**: `go get github.com/getzep/zep-go/v3`

> Looking for the open-source temporal knowledge graph framework that powers Zep? See [Graphiti](https://github.com/getzep/graphiti).

## Contents

| Directory | Description |
| --- | --- |
| `examples/` | Example apps and snippets in Python, TypeScript, and Go |
| `integrations/` | Agent-framework integration packages |
| `ingestion/` | zep-ingest — bulk data ingestion pipeline (Slack, documents, email, JSON/CSV, fact triples) |
| `ontology/` | Default ontology definitions |
| `benchmarks/` | Memory benchmarks (LoCoMo, LongMemEval) |
| `zep-eval-harness/` | Evaluation harness for ingestion and retrieval |
| `legacy/` | Deprecated Zep Community Edition (unsupported) |

## Integrations

Framework integration packages live under `integrations/`, organized framework-first then language: `integrations/<framework>/<language>/`.

- **Python**: Google ADK, Microsoft Agent Framework, Microsoft AutoGen, AG2, CrewAI, LangGraph, LiveKit, Pydantic AI, Strands Agents
- **TypeScript**: Google ADK, Mastra, Vercel AI SDK
- **Go**: Google ADK

## Community Edition (Deprecated)

Zep Community Edition is no longer supported. Its code has been moved to the `legacy/` folder.