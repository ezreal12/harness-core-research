# Compaction (Anthropic Claude platform docs)

- URL: https://platform.claude.com/docs/en/build-with-claude/compaction
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026-01 (beta header `compact-2026-01-12`)
- license: unknown (Anthropic docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### What compaction is (long-running conversations)
> "Compaction extends the effective context length for long-running conversations and tasks by automatically summarizing older context when approaching the context window limit. It also keeps the active context small: as a conversation grows, response quality degrades, so compaction replaces older content with a concise summary.
>
> This is ideal for:
>
> - Chat-based, multi-turn conversations where you want users to use one chat for a long period of time
> - Task-oriented prompts that require a lot of follow-up work (often tool use) that might exceed the context window"

### Flow (key for axis 12)
> "When compaction is enabled, Claude automatically summarizes your conversation when it reaches the configured token threshold. The API:
>
> 1. Detects when input tokens reach your specified trigger threshold.
> 2. Generates a summary of the current conversation.
> 3. Creates a `compaction` block containing the summary.
> 4. Continues the response with the compacted context.
>
> On subsequent requests, append the response to your messages. The API automatically drops all content blocks prior to the `compaction` block, continuing the conversation from the summary."

### Default trigger threshold + minimum
> "Default trigger: `{"type": "input_tokens", "value": 150000}`. When to trigger compaction. `input_tokens` is the only supported trigger type. `value` must be at least 50,000 tokens."

### Pause-after-compaction = manual control point
> "When enabled, the API returns a message with the `compaction` stop reason after generating the compaction block:
> ```python
> if response.stop_reason == "compaction":
>     messages.append({"role": "assistant", "content": response.content})
>     response = client.beta.messages.create(...)
> ```
> This allows you to add additional content blocks (such as preserving recent messages or specific instruction-oriented messages) before the API continues with the response."

### Budget enforcement pattern
> TRIGGER_THRESHOLD = 100_000, TOTAL_TOKEN_BUDGET = 3_000_000
> Track `n_compactions`, and when `n_compactions * TRIGGER_THRESHOLD >= TOTAL_TOKEN_BUDGET`, append a "wrap up and summarize" user message.

### Compaction block shape (for axis 12 lineage)
```json
{
  "content": [
    {"type": "compaction", "content": "Summary of the conversation..."},
    {"type": "text", "text": "Based on our conversation so far..."}
  ]
}
```

> "A long-running conversation might result in multiple compactions. The last compaction block reflects the final state of the prompt, replacing content prior to it with the generated summary."
> "You must pass the `compaction` block back to the API on subsequent requests to continue the conversation with the shortened prompt. The simplest approach is to append the entire response content to your messages."

### Custom summarization instructions
> "Custom instructions don't supplement the default prompt. They replace it completely." Example: "Focus on preserving code snippets, variable names, and technical decisions."

### Supported models and ZDR
> "Beta header: `compact-2026-01-12`. ZDR: eligible (excludes Covered Models). Supported models: `claude-fable-5`, `claude-mythos-5`, `claude-mythos-preview`, `claude-opus-5`, `claude-opus-4-8`, `claude-opus-4-7`, `claude-opus-4-6`, `claude-sonnet-5`, `claude-sonnet-4-6`."
