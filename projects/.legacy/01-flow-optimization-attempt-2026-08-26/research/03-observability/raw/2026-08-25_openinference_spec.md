# OpenInference Specification (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://arize-ai.github.io/openinference/spec/
- recency: 2026

## Motivation (verbatim)
"OpenTelemetry defines a universal wire format and SDK model for distributed tracing, but its attribute model is intentionally generic. AI applications present a distinct set of observability requirements that general-purpose conventions do not address:
- Structured inputs and outputs — LLM calls carry multi-turn message arrays, system prompts, tool definitions, and multimodal content; a single string `input.value` is insufficient.
- Token economics — Prompt and completion token counts, along with cached and reasoning token breakdowns, are first-class operational metrics, not afterthoughts.
- Agentic control flow — Modern AI systems route through reasoning loops, delegate to sub-agents, invoke tools, and query retrieval systems. Each hop needs a consistent identity and span-kind taxonomy for the trace to be interpretable.
- Privacy sensitivity — Prompts and completions frequently contain personal information and must be maskable before export, with per-field granularity.
- Nondeterminism — LLM outputs are stochastic; traces must carry enough context to reproduce — or at least explain — a particular execution.
- Quality feedback — Human reviewers, LLM judges, and code-based evaluators produce scores, labels, and explanations that must remain associated with the operation they assess as telemetry moves between systems."

## Data model
### Traces
"A trace records the full execution path of a request — from the user's initial input through every LLM call, tool invocation, and retrieval step to the final response. Traces are trees of spans connected by parent–child relationships. The root span typically represents an agent turn or pipeline invocation; child spans represent individual operations within it."

### Spans
"A span is the atomic unit of work: one LLM call, one tool execution, one retrieval query, one embedding generation. Every span carries:
- Name — Human-readable operation name (e.g., `ChatCompletion`, `web_search`)
- Start / end time — Wall-clock timestamps with nanosecond precision
- `openinference.span.kind` — The role of this operation in the pipeline
- Attributes — Typed key/value pairs capturing inputs, outputs, configuration, and cost
- Status — `OK`, `ERROR`, or `UNSET`"

### Span Kinds (canonical list)
- `LLM` — A call to a language model API. Carries input messages, model parameters, output messages, and token counts.
- `AGENT` — A reasoning step in an autonomous agent. May spawn child spans for tool calls, retrievals, or nested LLM calls.
- `CHAIN` — A deterministic sequence of operations such as prompt formatting, post-processing, or orchestration logic.
- `TOOL` — Execution of a function or external API called by a language model.
- `RETRIEVER` — A query to a vector store, search engine, or knowledge base.
- `RERANKER` — A reranking model that reorders a candidate set of documents by relevance.
- `EMBEDDING` — Generation of vector embeddings from text or other content.
- `GUARDRAIL` — An input or output moderation check.
- `EVALUATOR` — An automated evaluation of a model response (e.g., LLM-as-judge).
- `PROMPT` — A named prompt template invocation.

### Attributes
"Attributes are typed key/value pairs attached to spans following a structured naming convention. They are the primary payload of OpenInference: they carry the prompt, the response, the model name, the retrieved documents, the tool arguments, and everything else needed to understand and reproduce a given execution."

Attribute names use dot-separated namespaces (e.g., `llm.input_messages`, `llm.token_count.prompt`). List-valued attributes use zero-based integer indices in flattened form (e.g., `llm.input_messages.0.message.role`).

## Notes for axis 03
- This is the **de facto standard** for LLM/agent tracing in 2026.
- Includes dedicated span kinds for AGENT, CHAIN, TOOL, RETRIEVER, RERANKER, EMBEDDING, GUARDRAIL, EVALUATOR, PROMPT.
- Privacy controls explicit (masking per-field).
- Token counts as first-class metrics (including cached and reasoning token breakdowns).
- Captures: full prompt/response, tool args, retrieved docs with scores.
- Replay: not specified — OpenInference is a recording standard, replay is implementation-specific.
- Sub-agent: AGENT span kind with parent-child relationship.
