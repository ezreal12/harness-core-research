# Context editing (Anthropic developer docs / Claude platform)

- URL: https://docs.claude.com/en/docs/build-with-claude/context-editing
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-09 (tool result clearing) / 2025-10 (thinking clearing)
- license: unknown (Anthropic docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### Position: server-side is the default, this is the fine-grained fallback
> "For most use cases, server-side compaction is the primary strategy for managing context in long-running conversations. The strategies on this page are useful for specific scenarios where you need more fine-grained control over what content is cleared."

### Server-side vs client-side
| Approach | Where it runs | Strategies |
|---|---|---|
| Server-side | API | Tool result clearing (`clear_tool_uses_20250919`), thinking clearing (`clear_thinking_20251015`) |
| Client-side | SDK | Compaction summary |

### Tool result clearing trigger + retention
- Trigger: `input_tokens` threshold (e.g. 30,000 input tokens)
- Retention: `keep` — last N tool_uses (e.g. 3)
- Optional `clear_at_least` (e.g. 5,000 tokens) for cache amortization
- Optional `exclude_tools` list (e.g. exclude `web_search`)
- Replaces cleared result with placeholder string

### Thinking block clearing trigger + retention
- Default per model class (Opus 4.5+ and Sonnet 4.6+ keep all turns; older keep only last turn; Haiku: none by default)
- Override with `keep = {thinking_turns, value: N}` or `"all"`

### Server-side is non-destructive; client keeps full history
> "Context editing is applied server-side before the prompt reaches Claude. Your client application maintains the full, unmodified conversation history. You do not need to sync your client state with the edited version. Continue managing your full conversation history locally as you normally would."

### Interaction with prompt cache
> "Tool result clearing: Invalidates cached prompt prefixes when content is cleared. To account for this, clear enough tokens to make the cache invalidation worthwhile. Use the `clear_at_least` parameter to ensure a minimum number of tokens is cleared each time. You'll incur cache write costs each time content is cleared, but subsequent requests can reuse the newly cached prefix."

> "Thinking block clearing: When thinking blocks are kept in context (not cleared), the prompt cache is preserved, enabling cache hits and reducing input token costs. When thinking blocks are cleared, the cache is invalidated at the point where clearing occurs."

### Combinations
> "When using multiple strategies, the `clear_thinking_20251015` strategy must be listed first in the `edits` array."
