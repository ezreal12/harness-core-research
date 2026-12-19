# LangSmith — Observability concepts (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://docs.langchain.com/langsmith/observability-concepts
- recency: 2026

## Key data model
- **Run** — "represents a single unit of work executed by an agent, such as calling an LLM, formatting a prompt, or retrieving documents. If you are familiar with OpenTelemetry, you can think of a run as a span."
- **Trace** — "a collection of runs for a single operation." Max 25,000 runs per trace.
- **Thread** — "a sequence of traces representing a single multi-turn session." Each turn = one trace; linked via `thread_id` metadata key.
- **Trajectory** — "a flat, ordered list of messages that shows the path an agent took from start to finish." A projection over the traces in a thread.

## Comparison table
| | Trace | Thread | Trajectory |
|---|---|---|---|
| Shape | Tree of runs | Sequence of traces | Flat ordered list |
| Contains | Every run, full inputs/outputs | Every run in every linked trace | Every message, deduplicated |
| Use when | Debugging one operation | Inspecting session behavior | Reading what was exchanged |

## Trace enrichment
- **Feedback** — score individual run (continuous or categorical). Bound by run ID.
- **Tags** — strings for filtering/grouping.
- **Metadata** — key-value pairs (version, environment).

## Sending traces
- Integrations — auto-instrumentation for LangChain, LangGraph, OpenAI, Anthropic, CrewAI.
- Manual — `@traceable` decorator, `trace` context manager, `RunTree` API.

## Data retention
- LangSmith SaaS: 180 days from ingestion. Then traces permanently deleted.
- Datasets persist indefinitely.

## Notes for axis 03
- Captures: runs (LLM calls, tool calls, retrievals) → traces (single operation) → threads (multi-turn session).
- Replay: via "Messages view" (beta) which renders trajectories — flat message list with deduplication.
- Sub-agent: implicit via run-tree; explicit via thread for multi-turn / multi-agent.
- Critical for FlowProbe: this is the cleanest taxonomy (run/trace/thread/trajectory) among all surveyed tools.
