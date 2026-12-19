# Helicone — Helicone/helicone (GitHub repo README)
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/Helicone/helicone
- recency: 2026 (active, 5,479 commits)
- license: Apache-2.0
- stars: 6.1k / forks: 663

## Summary
"AI Gateway & LLM Observability Platform for AI Engineers." Combines observability, agent tracing, LLM routing, cost/latency tracking, datasets, fine-tuning, automatic fallbacks. YC W23.

## Architecture (5 services)
- Web — NextJS frontend
- Worker — Cloudflare Workers (proxy logging)
- Jawn — Express + Tsoa (log collection server)
- Supabase — application DB + auth
- ClickHouse — analytics DB
- Minio — object storage for logs

## Core positioning
- AI Gateway — "Access 100+ AI models with 1 API key through the OpenAI API with intelligent routing and automatic fallbacks."
- Integration is one-line: change `baseURL` to `https://ai-gateway.helicone.ai`
- Observe — "Inspect and debug traces & sessions for agents, chatbots, document processing pipelines, and more"
- Analyze — track cost/latency/quality; export to PostHog
- Playground — test/iterate prompts, sessions, traces
- Prompt Management — version prompts using production data; deploy via gateway
- Fine-tune — via OpenPipe or Autonomi

## Integrations (selection)
Inference: OpenAI, Azure OpenAI, Anthropic, Ollama, AWS Bedrock, Gemini, Vertex AI, Vercel AI, Anyscale, TogetherAI, Hyperbolic, Groq, DeepInfra, Fireworks AI, OpenLLMetry (async).
Frameworks: LangChain, LlamaIndex, LangGraph, Vercel AI SDK, Semantic Kernel, CrewAI, ModelFusion, PostHog, RAGAS, Open WebUI, MetaGPT, Open Devin, Mem0 EmbedChain, Dify.

## Notes for axis 03
- Captures: requests, sessions, agent traces (via gateway proxy).
- Replay: via Playground with stored requests.
- Sub-agent: "sessions" feature groups multi-turn agent interactions; agent tracing is a first-class feature.
- Data ownership: "Learn about Data Ownership and Autonomy" — user owns raw logs.
- MCP server: helicone-mcp directory present (lets agents query logs).
