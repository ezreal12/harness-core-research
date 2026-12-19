# OpenInference — Arize-ai/openinference (GitHub repo README)
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/Arize-ai/openinference
- recency: 2026 (active, 2,110 commits)
- license: Apache-2.0
- stars: 1.2k / forks: 301

## Summary
"OpenTelemetry Instrumentation for AI Observability." A set of **conventions and plugins** on top of OpenTelemetry for tracing AI applications. Spec lives in `spec/` markdown files, transport/file-format agnostic.

## Key claim
"OpenInference is a set of conventions and plugins that is complimentary to OpenTelemetry to enable tracing of AI applications. OpenInference is natively supported by Arize Phoenix and Arize AX, but can be used with any OpenTelemetry-compatible backend as well."

## Python instrumentation packages (selection)
- openinference-semantic-conventions — semantic conventions for tracing LLM apps
- openinference-instrumentation — utilities/decorators/configs/helpers
- openinference-instrumentation-agno
- openinference-instrumentation-ag2
- openinference-instrumentation-openai
- openinference-instrumentation-openai-agents
- openinference-instrumentation-claude-agent-sdk
- openinference-instrumentation-llama-index
- openinference-instrumentation-dspy
- openinference-instrumentation-bedrock
- openinference-instrumentation-langchain
- openinference-instrumentation-mcp
- openinference-instrumentation-mistralai
- openinference-instrumentation-portkey
- openinference-instrumentation-guardrails
- openinference-instrumentation-vertexai
- openinference-instrumentation-crewai
- openinference-instrumentation-haystack
- openinference-instrumentation-litellm
- openinference-instrumentation-groq
- openinference-instrumentation-instructor
- openinference-instrumentation-anthropic
- openinference-instrumentation-beeai
- openinference-instrumentation-google-genai
- openinference-instrumentation-google-adk
- openinference-instrumentation-autogen-agentchat
- openinference-instrumentation-pydantic-ai
- openinference-instrumentation-smolagents
- openinference-instrumentation-pipecat
- openinference-instrumentation-agentspec
- openinference-instrumentation-strands-agents
- openinference-instrumentation-together
- openinference-instrumentation-ollama
- openinference-instrumentation-cohere

## Span processors (cross-format)
- openinference-instrumentation-openlit — convert OpenLIT traces to OpenInference
- openinference-instrumentation-openllmetry — convert OpenLLMetry (Traceloop) traces to OpenInference

## Notes for axis 03
- OpenInference = **vendor-neutral semantic conventions** for LLM tracing (similar to how OpenTelemetry semconv standardize HTTP/DB spans).
- Span kinds (from spec): LLM, CHAIN, RETRIEVER, RERANKER, TOOL, AGENT, EMBEDDING, GUARDRAIL, EVALUATOR, HANDLER, PROMPT.
- Captures: prompt/response text, token counts, model name, tool call arguments, retrieved documents with scores.
- Replay: span data is the record; replay is implemented by Phoenix UI or other backends.
- Sub-agent: AGENT span kind; parent_id links child agents to parent agent.
- Critical for FlowProbe: this is the **interoperability layer** that lets any OTel backend see structured LLM data.
