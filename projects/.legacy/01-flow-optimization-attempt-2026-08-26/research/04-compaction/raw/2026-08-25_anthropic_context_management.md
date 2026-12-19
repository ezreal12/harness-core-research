# Anthropic — Managing context on the Claude Developer Platform

- URL: https://www.anthropic.com/news/context-management
- fetched_at: 2026-08-25
- source_type: blog (vendor engineering)
- recency: 2025-09
- license: © Anthropic
- axis: 04

## Key facts

### Two new capabilities
1. **Context editing** — automatically clears stale tool calls and results from within the context window when approaching token limits.
2. **Memory tool** — file-based system that lets Claude store and consult information outside the context window. Operates client-side through tool calls; developers control the storage backend.

### Triggers
- Context editing fires as the agent approaches token limits. (The exact threshold is not specified in this post; see docs.claude.com/en/docs/build-with-claude/context-editing.)
- Memory tool: triggered by the model itself via file ops (create/read/update/delete in the memory directory).

### Performance numbers (verbatim)
- On internal agentic-search evaluation: combining memory tool + context editing improved performance by **39%** over baseline; context editing alone delivered **29%** improvement.
- In a 100-turn web search evaluation: context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion, while reducing token consumption by **84%**.

### Use cases (verbatim)
- "Coding: Context editing clears old file reads and test results while memory preserves debugging insights and architectural decisions."
- "Research: Memory stores key findings while context editing removes old search results."
- "Data processing: Agents store intermediate results in memory while context editing clears raw data."

## Granularity
- Context editing: per-tool-call/result level (not whole-conversation).
- Memory tool: file-level (the agent can write structured notes/markdown files).

## For axis 04
- This is the **productization of compaction** in Claude's API. Specifically: context editing is a structured form of "tool result clearing" that Anthropic has now turned into a first-class platform feature.
- Important for our project: a 84% token reduction in a 100-turn web search is a *huge* number; this is concrete evidence that context editing is one of the highest-leverage compaction primitives.
- Combined with the blog post on effective context engineering (Compaction is the first lever), the platform now has a three-tier system: tool result clearing (context editing), compaction (whole-history summarization), and memory (out-of-window file storage).
- ZDR note: "Anthropic is not affiliated with, endorsed by, or sponsored by CATAN GmbH" — appears in footer as a legal disclaimer (CATAN reference is about Claude playing Pokémon, not compaction).

## Quote (verbatim)
> "In a 100-turn web search evaluation, context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion—while reducing token consumption by 84%."
