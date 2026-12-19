# Anthropic Cookbook — Memory & context management with Claude Sonnet 4.6

- URL: https://platform.claude.com/cookbook/tool-use-memory-cookbook
- fetched_at: 2026-08-25
- source_type: vendor-docs (cookbook/notebook)
- recency: 2025 (published May 22, 2025)
- license: © Anthropic
- axis: 02 (also relevant to axes 04 and 07)

## Key claims

This is a Jupyter cookbook that demonstrates the context engineering patterns described in the "Effective context engineering for AI agents" post.

### Problem framing

> Large language models have finite context windows (200k tokens for the Claude 4 family of models). ... challenges emerge:
> - Context limits: Long conversations or complex tasks can exceed available context
> - Computational cost: Processing large contexts is expensive — attention mechanisms scale quadratically
> - Repeated patterns: Similar tasks across conversations require re-explaining context every time
> - Information loss: When context fills up, earlier important information gets lost

### Two solutions

1. **Memory Tool** (`memory_20250818`) — cross-conversation learning via file-based `/memories` directory. Client-side implementation gives full control.

2. **Context Editing** — two strategies:
   - `clear_tool_uses_20250919` — clears old tool results when context grows large
   - `clear_thinking_20251015` — manages extended thinking blocks

### Triggers (production guidance)

> Set context editing triggers at 30-40k tokens for production use.

### Memory taxonomy

> What Claude Actually Learns ... semantic pattern recognition, not just syntax.

Stored pattern format (example):
- Symptom: Inconsistent results in concurrent operations
- Cause: Shared mutable state (lists/dicts) modified from multiple threads
- Solution: Use locks, thread-safe data structures, or return results instead
- Red flags: Instance variables in thread callbacks, unused locks, counter increments

### Memory poisoning warning

> Memory files are read back into Claude's context, making them a potential vector for prompt injection.

Mitigation:
1. Content Sanitization
2. Memory Scope Isolation
3. Memory Auditing
4. Prompt Engineering (instruct Claude to ignore instructions in memory)

### Supported models

> Claude Opus 4.1 (`claude-opus-4-1`), Claude Opus 4 (`claude-opus-4`), Claude Sonnet 4.6 (`claude-sonnet-4-6`), Claude Sonnet 4 (`claude-sonnet-4`), and Claude Haiku 4.5 (`claude-haiku-4-5`)
