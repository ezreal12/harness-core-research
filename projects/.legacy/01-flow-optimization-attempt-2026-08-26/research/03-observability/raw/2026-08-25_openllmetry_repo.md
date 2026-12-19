# OpenLLMetry — traceloop/openllmetry (GitHub repo README)
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/traceloop/openllmetry
- recency: 2026 (active, 1,415 commits)
- license: Apache-2.0
- stars: 7.4k / forks: 1.1k

## Summary
Open-source observability for LLM applications, built on OpenTelemetry. Traceloop SDK with one-line init (`Traceloop.init()`) plus standalone OTel instrumentations for 14 LLM providers, 7 vector DBs, 12 frameworks, and MCP protocol.

## Key claims for observability axis
- "Our semantic conventions are now part of OpenTelemetry! Join the discussion and help us shape the future of LLM observability."
- "OpenLLMetry can instrument everything that OpenTelemetry already instruments — so things like your DB, API calls, and more. On top of that, we built a set of custom extensions that instrument things like your calls to OpenAI or Anthropic, or your Vector DB like Chroma, Pinecone, Qdrant or Weaviate."
- Frameworks instrumented: Agno, AWS Strands, CrewAI, Haystack, LangChain, Langflow, LangGraph, LiteLLM, LlamaIndex, OpenAI Agents, MCP.
- Providers instrumented: Aleph Alpha, Anthropic, Bedrock, Cohere, Google Generative AI, Groq, HuggingFace, IBM Watsonx AI, Mistral AI, Ollama, OpenAI/Azure, Replicate, SageMaker, Together AI, Vertex AI, WRITER.
- Vector DBs instrumented: Chroma, LanceDB, Marqo, Milvus, Pinecone, Qdrant, Weaviate.
- Supported destinations: Traceloop, Axiom, Azure App Insights, Braintrust, Dash0, Datadog, Dynatrace, GCP, Grafana, Highlight, Honeycomb, HyperDX, IBM Instana, KloudMate, Laminar, New Relic, OTel Collector, Oracle Cloud, Scorecard, ServiceNow, SigNoz, Sentry, Splunk, Tencent Cloud.

## Architecture observations
- Native OpenTelemetry — exports to any OTel-compatible backend (Datadog, Honeycomb, etc.)
- Auto-instrumentation via OTel monkey-patching of SDK calls
- Telemetry collection removed since v0.49.2
- CLAUDE.md present in repo (interesting: project uses Claude Code for development)

## Notes for axis 03
- Captures: per-LLM-call span (model, tokens, latency, cost); vector DB retrieval spans; framework orchestration spans (LangGraph node-level).
- Replay: standard OTel trace replay via backend UI; no proprietary replay feature mentioned in README.
- Sub-agent modeling: relies on parent/child span IDs via OTel context propagation.
