# OpenTelemetry GenAI semantic conventions — new repo
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/open-telemetry/semantic-conventions-genai
- recency: 2026 (active, 621 commits)
- license: Apache-2.0
- stars: 280 / forks: 82

## Summary
"Semantic Conventions for Generative AI (GenAI), including spans, metrics, and events for GenAI clients, MCP (Model Context Protocol), and provider-specific conventions (OpenAI, etc.)."

This repo extends the core OpenTelemetry semantic conventions with GenAI-specific conventions, using Weaver to manage dependencies on core semantic conventions.

## Contents (from docs/README.md)
- **Generative AI** (`docs/gen-ai/`): prose and signal definitions for GenAI client inference, agents, tool execution, evaluation, and MCP.
- **Registry** (`docs/registry/`): auto-generated reference for attribute namespaces defined in this repo (`gen_ai.*`, `mcp.*`, `openai.*`).

Shared attributes that are not specific to GenAI live in the upstream [open-telemetry/semantic-conventions](https://github.com/open-telemetry/semantic-conventions) repo.

## Schema URL
- "TODO" — schema URL not yet finalized (per README)

## Notes for axis 03
- This is the **vendor-neutral standard** that Langfuse/Phoenix/OpenLLMetry/Helicone will increasingly align to.
- Attribute namespaces: `gen_ai.*`, `mcp.*`, `openai.*`.
- Reference implementations under `reference/` — Python compliance matrix.
- Includes AGENT spans (not just LLM), tool execution, MCP, evaluation.
- Status (Aug 2026): pre-1.0, schema URL still TODO, but actively being designed by the OTel community.
