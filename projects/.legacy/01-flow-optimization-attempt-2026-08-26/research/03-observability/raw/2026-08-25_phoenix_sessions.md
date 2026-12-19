# Arize Phoenix — Sessions (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://arize.com/docs/phoenix/tracing/llm-traces/sessions
- recency: 2026

## Sessions
"Sessions enable tracking and organizing related traces across multi-turn conversations with your AI application. When building conversational AI, maintaining context between interactions is critical - Sessions make this possible from an observability perspective."

## Capabilities
- "Track the entire history of a conversation in a single thread"
- "View conversations in a chatbot-like UI showing inputs and outputs of each turn"
- "Search through sessions to find specific interactions"
- "Track token usage and latency per conversation"

## Setup
- Tag spans with a consistent session ID → creates connected view across turns.

## Notes for axis 03
- Sessions = trace grouping mechanism by consistent ID.
- Mirrors Langfuse's session approach.
- Replay: chatbot-like UI view of all turns.
- Sub-agent: not specifically addressed, but AGENT span kind in OpenInference allows nesting.
