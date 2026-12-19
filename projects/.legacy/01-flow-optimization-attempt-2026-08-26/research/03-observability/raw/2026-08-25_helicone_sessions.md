# Helicone — Sessions docs (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://docs.helicone.ai/features/sessions
- recency: 2026

## Sessions
"When building AI agents or complex workflows, your application often makes multiple LLM calls, vector database queries, and tool calls to complete a single task. Sessions group these related requests together, letting you trace the entire agent flow from initial user input to final response in one unified view."

## Required headers
- `Helicone-Session-Id` — unique session identifier (UUID recommended)
- `Helicone-Session-Path` — path syntax for hierarchy (e.g., `/abstract/outline/lesson-1`)
- `Helicone-Session-Name` — human-readable grouping name (e.g., "Customer Support")

## Path design philosophy
"Think of session paths as **conceptual groupings** rather than chronological order. Requests with the same path represent the same 'type' of work, even if they happen at different times."

## Path patterns
- Workflow pattern — `/task/research/web_search`
- Conversation pattern — `/session/question_1/answer_1`
- Pipeline pattern — `/process/extract/transform/load`

## What sessions can track
- LLM calls (OpenAI, Anthropic, etc.)
- Vector database queries (embeddings, similarity searches)
- Tool calls (function executions, API calls)
- Any logged request through Helicone

## Notes for axis 03
- Captures: explicit path-based hierarchy as a first-class feature.
- Replay: not explicitly mentioned, but session UI shows full agent flow.
- Sub-agent: `Helicone-Session-Path` with `/parent/child/grandchild` syntax directly maps to agent tree.
- This is the most explicit "sub-agent as path" pattern among surveyed tools.
