# Aider — Prompt caching documentation

- URL: https://aider.chat/docs/usage/caching.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2024
- license: Apache (Aider)
- axis: 01-harness-implementations

## Key claims

"Aider supports prompt caching for cost savings and faster coding. Currently Anthropic provides caching for Sonnet and Haiku, and DeepSeek provides caching for Chat."

"Aider organizes the chat history to try and cache: The system prompt, Read only files added with `--read` or `/read-only`, The repository map, The editable files that have been added to the chat."

"Aider can ping the provider to keep your prompt cache warm and prevent it from expiring. By default, Anthropic keeps your cache for 5 minutes. Use `--cache-keepalive-pings N` to tell aider to ping every 5 minutes to keep the cache warm."

## Architecture significance

Aider explicitly defines a **cacheable region** vs **non-cacheable region** of its prompt. The cacheable region is:
1. System prompt
2. Read-only files
3. Repository map
4. Editable files added to chat

The non-cacheable region (added later):
5. New user message + new tool results

This is **the explicit boundary** between cacheable and dynamic context — directly relevant to axis 05 (prompt caching).

The keepalive ping is a **harness-side cache-warming mechanism** — the harness is actively managing cache lifetime, not just relying on provider defaults.

## Notable for axis 01

- Aider's prompt layout is one of the few explicitly documented cache-aware compositions.
- The cache-keepalive ping mechanism is a *runtime* optimization that the harness performs on top of the provider API — measurable axis 09 candidate.