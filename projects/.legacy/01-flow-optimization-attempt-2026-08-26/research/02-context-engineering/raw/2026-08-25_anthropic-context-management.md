# Anthropic — Managing context on the Claude Developer Platform

- URL: https://claude.com/blog/context-management
- fetched_at: 2026-08-25
- source_type: vendor-docs (product announcement)
- recency: 2025
- license: © Anthropic
- axis: 02

## Key claims

**Published September 29, 2025.**

> Today, we're introducing new capabilities for managing your agents' context on the Claude Developer Platform: context editing and the memory tool.

> As production agents handle more complex tasks and generate more tool results, they often exhaust their effective context windows — leaving developers stuck choosing between cutting agent transcripts or degrading performance.

### Context editing

> Context editing automatically clears stale tool calls and results from within the context window when approaching token limits. As your agent executes tasks and accumulates tool results, context editing removes stale content while preserving the conversation flow, effectively extending how long agents can run without manual intervention.

### Memory tool

> The memory tool enables Claude to store and consult information outside the context window through a file-based system. Claude can create, read, update, and delete files in a dedicated memory directory stored in your infrastructure that persists across conversations.

> The memory tool operates entirely client-side through tool calls. Developers manage the storage backend, giving them complete control over where the data is stored and how it's persisted.

### Performance (internal eval)

> Combining the memory tool with context editing improved performance by 39% over baseline. Context editing alone delivered a 29% improvement.

> In a 100-turn web search evaluation, context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion — while reducing token consumption by 84%.

### Use cases described

- Coding: clears old file reads and test results; memory preserves debugging insights
- Research: memory stores key findings; context editing removes old search results
- Data processing: agents store intermediate results in memory; context editing clears raw data

### Availability

> Available today in public beta on the Claude Developer Platform, natively and in Amazon Bedrock and Google Cloud's Vertex AI.
