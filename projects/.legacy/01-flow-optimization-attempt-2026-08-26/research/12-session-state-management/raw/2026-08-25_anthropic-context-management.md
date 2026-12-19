# Managing context on the Claude Developer Platform (Claude product blog)

- URL: https://claude.com/blog/context-management
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-09-29
- license: unknown (Anthropic blog)
- axis: 12 — session-state-management

## Key passages for axis 12

### Context editing (automatic stale-tool clearing)
> "Context editing automatically clears stale tool calls and results from within the context window when approaching token limits. As your agent executes tasks and accumulates tool results, context editing removes stale content while preserving the conversation flow, effectively extending how long agents can run without manual intervention."

### Memory tool (client-side, cross-session persistence)
> "The memory tool enables Claude to store and consult information outside the context window through a file-based system. Claude can create, read, update, and delete files in a dedicated memory directory stored in your infrastructure that persists across conversations. This allows agents to build up knowledge bases over time, maintain project state across sessions, and reference previous learnings without having to keep everything in context.
>
> The memory tool operates entirely client-side through tool calls. Developers manage the storage backend, giving them complete control over where the data is stored and how it's persisted."

### Claude Sonnet 4.5 built-in context awareness
> "Claude Sonnet 4.5 enhances both capabilities with built-in context awareness—tracking available tokens throughout conversations to manage context more effectively."

### Internal eval numbers
> "On an internal evaluation set for agentic search, we tested how context management improves agent performance on complex, multi-step tasks. The results demonstrate significant gains: combining the memory tool with context editing improved performance by 39% over baseline. Context editing alone delivered a 29% improvement.
>
> In a 100-turn web search evaluation, context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion—while reducing token consumption by 84%."

### Use cases tied to long-running tasks
- "Coding: Context editing clears old file reads and test results while memory preserves debugging insights and architectural decisions, enabling agents to work on large codebases without losing progress."
- "Research: Memory stores key findings while context editing removes old search results, building knowledge bases that improve performance over time."
- "Data processing: Agents store intermediate results in memory while context editing clears raw data, handling workflows that would otherwise exceed token limits."
