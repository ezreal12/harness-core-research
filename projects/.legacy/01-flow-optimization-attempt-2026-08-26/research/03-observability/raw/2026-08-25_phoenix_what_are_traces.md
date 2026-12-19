# Arize Phoenix — What are Traces (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://arize.com/docs/phoenix/tracing/concepts-tracing/what-are-traces
- recency: 2026

## Span structure
- A span = unit of work (e.g., LLM execution).
- Contains: name, start/end time, structured log messages, attributes, status, parent_id, trace_id.

## Span Kinds (OpenInference)
- **CHAIN** — starting point or link between LLM application steps; glue code.
- **RETRIEVER** — data retrieval (vector store, DB).
- **RERANKER** — reranking of documents (e.g., cross-encoder).
- **LLM** — call to an LLM (OpenAI, Llama).
- **EMBEDDING** — call for embeddings.
- **TOOL** — call to external tool (calculator, weather API).
- **AGENT** — encompasses calls to LLMs and Tools; reasoning block that acts on tools.

## Attributes example (LLM span)
```json
{
  "openinference.span.kind": "LLM",
  "llm.input_messages.0.message.role": "system",
  "llm.input_messages.0.message.content": "...",
  "llm.input_messages.1.message.role": "user",
  "llm.input_messages.1.message.content": "Hello",
  "llm.model_name": "gpt-4-turbo-preview",
  "llm.invocation_parameters": "{\"temperature\": 0.1, \"model\": \"gpt-4-turbo-preview\"}",
  "output.value": "How are you?"
}
```

## Attributes example (Retriever span)
```json
{
  "openinference.span.kind": "RETRIEVER",
  "input.value": "tell me about postal service",
  "retrieval.documents.0.document.id": "6d4e27be-1d6d-4084-a619-351a44834f38",
  "retrieval.documents.0.document.score": 0.7711453293100421,
  "retrieval.documents.0.document.content": "<document-chunk-1>",
  "retrieval.documents.0.document.metadata": "{...}"
}
```

## Notes for axis 03
- Captures: messages indexed by integer position, model name, invocation parameters, retriever scores, document metadata.
- Replay: Phoenix Playground can "replay traced LLM calls."
- Sub-agent: AGENT span kind + parent_id chain.
- This is the most explicit taxonomy of all surveyed tools.
