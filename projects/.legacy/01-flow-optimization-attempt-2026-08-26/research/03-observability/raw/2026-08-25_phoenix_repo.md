# Arize Phoenix — Arize-ai/phoenix (GitHub repo README)
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/Arize-ai/phoenix
- recency: 2026 (active, 9,741 commits)
- license: Apache-2.0 (assumed from OpenInference sibling)
- stars: 11.2k / forks: 1.1k

## Summary
Open-source AI observability platform for experimentation, evaluation, troubleshooting. Built on OpenTelemetry; uses OpenInference as the instrumentation layer. Self-hostable (Docker, Kubernetes, Railway, Render, GCP, Azure, AWS).

## Capabilities (from README)
- Tracing — "Trace your LLM application's runtime using OpenTelemetry-based instrumentation."
- Evaluation — LLM-as-judge benchmarks (response/retrieval evals).
- Datasets & Experiments — versioned datasets + experiment tracking.
- Playground — "Optimize prompts, compare models, adjust parameters, and **replay traced LLM calls**."
- Prompt Management — versioning, tagging, experimentation.
- PXI (Phoenix Intelligence) — built-in AI engineering agent for debugging traces.
- Remote MCP Server — `/mcp` endpoint for Claude Code / Cursor to query traces/datasets.

## Auto-instrumentation
`npx @arizeai/phoenix-cli setup` — detects framework + LLM provider, installs OpenInference instrumentation, wires trace export.

## Tracing integrations (selection)
Python: OpenAI, OpenAI Agents, LlamaIndex, DSPy, AWS Bedrock, LangChain, LangGraph, MistralAI, Cohere, Together AI, Ollama, VertexAI, Google GenAI, Google ADK, Anthropic, Haystack, LiteLLM, Groq, Instructor, BeeAI, PydanticAI, smolagents, Pipecat, AgentSpec, Strands Agents, AutoGen AgentChat, AG2, MCP, Portkey, Guardrails.

JS/TS: Bedrock, Bedrock Agent Runtime, BeeAI, LangChain.js, Vercel AI SDK, OpenAI, OpenAI Agents, Mastra, Cloudflare Workers AI, MCP, VertexAI, Google GenAI, and more.

## Subpackages
Python: `arize-phoenix-otel` (OTel wrapper), `arize-phoenix-client` (REST client), `arize-phoenix-evals`.
JS/TS: `@arizeai/phoenix-otel`, `@arizeai/phoenix-client`, `@arizeai/phoenix-evals`, `@arizeai/phoenix-mcp`, `@arizeai/phoenix-cli`.

## Notes for axis 03
- Captures: OTel spans (via OpenInference semconv) — model name, prompt templates, retrieved documents, tool calls, agent reasoning steps.
- Replay: "replay traced LLM calls" in playground.
- Sub-agent: OpenInference semconv defines `CHAIN`, `AGENT`, `TOOL`, `RETRIEVER`, `RERANKER`, `LLM`, `EMBEDDING`, `GUARDRAIL`, `EVALUATOR` span kinds.
- Remote MCP: lets external agents (Claude Code, Cursor) query traces — important for FlowProbe-style lineage inspection.
