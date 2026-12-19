# Memory & context management cookbook (Claude Cookbook)

- URL: https://platform.claude.com/cookbook/tool-use-memory-cookbook
- fetched_at: 2026-08-25
- source_type: vendor-docs (cookbook / notebook)
- recency: 2026 (rebuilt for Sonnet 4.6)
- license: MIT (anthropic-cookbooks)
- axis: 12 — session-state-management

## Key passages for axis 12

### Session 1 / Session 2 cross-conversation learning pattern (load-bearing example)
- Session 1: empty `/memories` → Claude writes `/memories/review.md` with concurrency/race-condition pattern
- Session 2: fresh `messages=[]` (different thread) → Claude does `view /memories`, sees the file, applies the stored pattern immediately to new (different) code
- File persists on disk between sessions = session continuity mechanism

### Session 3: context editing while memory stays alive
> "As context grew during multiple reviews with extended thinking enabled, context editing was applied:
>
> 1. **Thinking blocks cleared** - Old thinking from previous turns removed first
> 2. **Tool results cleared** - Old memory tool results removed when threshold exceeded
> 3. **Memory files intact** - Claude can still query learned patterns
> 4. **Token usage managed** - Saved tokens from both thinking and tool results"

### Recommended production thresholds
> "Set context editing triggers at 30-40k tokens for production use." (different from demo's 5,000)

### Three trigger configuration levels (from the demo code)
```python
{
    "type": "clear_tool_uses_20250919",
    "trigger": {"type": "input_tokens", "value": 5000},  # demo only
    "keep": {"type": "tool_uses", "value": 2},
    "clear_at_least": {"type": "input_tokens", "value": 2000}
}
```

### Session 3 verbose output (cleared thinking counts)
- Review 1: 6,611 input tokens — no clearing triggered
- Review 2: 7,923 input tokens — ✂️ "Cleared 1 thinking turn(s), saved 166 tokens"
- Review 3: 9,052 input tokens — ✂️ "Cleared 2 thinking turn(s), saved 265 tokens"
- Memory file (`review.md`) still 318 bytes on disk after clearing — memory is NOT cleared

### Security caveats
- Memory poisoning: "Memory files are read back into Claude's context, making them a potential vector for prompt injection."
- Mitigation: content sanitization, per-user/per-project isolation, memory auditing, prompt-side "ignore instructions in memory"
- Path traversal: "A malicious path such as `/memories/../../secrets.env` can reach files outside the `/memories` directory."
