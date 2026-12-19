# Datadog — Agent Observability (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://www.datadoghq.com/products/ai/agent-observability/
- recency: 2026

## Summary
"Evaluate, improve, and trace your AI agents with offline experimentation and production observability in one platform."

## Supports (integrations)
Anthropic, OpenAI, Gemini, Vertex, Bedrock, Vercel AI SDK, Strands, LangChain, Pydantic.

## Key capabilities
- **Datasets from production traces** — "Turn real production traces into versioned datasets you can test against."
- **Compare prompts and models** — Run experiments that compare prompts, models, and configurations.
- **Built-in and custom evaluators** — "Start with built-in evaluators or define custom ones tied to your KPIs."
- **Annotate and review outputs** — "Label and grade outputs with annotations and human review."
- **Catch unsafe outputs** — "Catch hallucinations, prompt injection attempts, and PII exposure."
- **Trace every step** — "Follow every request across prompts, retrieval steps, tool calls, and agent decisions."
- **Track latency and usage** — "Monitor latency, token usage, retries, and errors at every step."
- **Pinpoint failures fast** — "Find bottlenecks, failures, and surprise costs with full execution context."
- **Correlate with your stack** — "Connect agent performance to the services and infrastructure underneath."
- **Link to user sessions** — "Tie response time and quality back to real user sessions."

## Pricing model (unique)
"An LLM span is a single call to an LLM provider. It's the only span we bill on. Tool, workflow, agent, embedding, and retrieval spans are all free."
- Free: 40k LLM spans, 15-day retention
- Pro: $160/month, 100k LLM spans

## Install
- Python: `pip install ddtrace`, prefix with `ddtrace-run`
- Node.js: `npm install dd-trace`, prefix with `ddtrace-run`
- Java: `java -javaagent:/path/to/dd-java-agent.jar`
- MCP server: `claude mcp add --transport http datadog-onboarding-us1 ...`

## Notes for axis 03
- Captures: LLM spans + free tool/workflow/agent/embedding/retrieval spans.
- Replay: "versioned datasets from production traces" enables replay-as-evaluation.
- Sub-agent: free agent spans + tree structure.
- Cross-stack correlation with APM, infra, RUM is the unique selling point.
- MCP server for instrumentation setup — modern approach.
