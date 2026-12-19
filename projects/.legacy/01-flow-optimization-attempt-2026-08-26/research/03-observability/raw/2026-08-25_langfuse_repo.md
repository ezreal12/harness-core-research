# Langfuse — langfuse/langfuse (GitHub repo README)
- fetched_at: 2026-08-25
- source_type: oss-repo
- url: https://github.com/langfuse/langfuse
- recency: 2026 (active, 8,771 commits)
- license: MIT (ee/ folder separate)
- stars: 33.7k / forks: 3.6k
- parent: part of ClickHouse since January 2026

## Summary
Open source LLM engineering platform combining tracing, prompt management, evaluations, datasets, and playground. OpenTelemetry-native with SDK, decorators (`@observe()`), and many integrations.

## Core features (from README)
- LLM Application Observability — instrument app and ingest traces; track LLM calls and "other relevant logic in your app such as retrieval, embedding, or agent actions". Inspect user sessions.
- Prompt Management — centrally manage, version control, iterate prompts. "Strong caching on server and client side, you can iterate on prompts without adding latency."
- Evaluations — LLM-as-a-judge, code evaluators, user feedback, manual labeling, custom pipelines.
- Datasets — test sets and benchmarks for evaluation, continuous improvement, pre-deployment testing.
- LLM Playground — tool for testing/iterating; "When you see a bad result in tracing, you can directly jump to the playground to iterate on it."
- Comprehensive API — OpenAPI spec, Postman, typed SDKs for Python, JS/TS.

## Integrations (selection)
Main: SDK (Python, JS/TS), OpenAI drop-in, LangChain, LlamaIndex, Haystack, LiteLLM, Vercel AI SDK, Mastra, AutoGen, Flowise, Langflow, Dify, OpenWebUI, CrewAI, Goose, smolagents.
Agent frameworks integrated: AutoGen, Goose, smolagents, CrewAI.

## Quickstart
```python
from langfuse import observe
from langfuse.openai import openai

@observe()
def story():
    return openai.chat.completions.create(...).choices[0].message.content

@observe()
def main():
    return story()
```
The `@observe()` decorator nests functions into parent/child spans — supports explicit sub-agent modeling via function nesting.

## Notes for axis 03
- Captures: trace tree with nested observations (session → generation → span); tracks user/session metadata.
- Replay: playground allows prompt iteration; trace is a record but no "replay the whole run" feature highlighted in README.
- Sub-agent: via nested `@observe()` decorator stack or explicit observation IDs in SDK; supports multi-agent via Mastra/AutoGen/CrewAI integration.
