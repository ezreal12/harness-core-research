# Aider-AI/aider — GitHub Repository

- URL: https://github.com/Aider-AI/aider
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE.txt file)
- axis: 01-harness-implementations

## Summary

Aider is "AI pair programming in your terminal." The README emphasizes the **repo map** feature: "Aider makes a map of your entire codebase, which helps it work well in larger projects." This is the key differentiator vs other harnesses — instead of stuffing raw file contents into the context, Aider builds a graph representation of the repo and uses it to select relevant files.

## Architecture signals

- **Repo map** (CTags + graph) is the context-engineering backbone. See `https://aider.chat/docs/repomap.html`.
- Works with virtually any LLM (Claude, DeepSeek, OpenAI, local models).
- Git integration: auto-commits each change as a separate commit.
- "Copy/paste to web chat" mode — Aider can also be used as a context-prep tool with web chat LLMs (so the harness itself is partially LLM-agnostic).
- Voice input is a feature but not architecturally interesting for axis 01.
- Linting/testing automatic loop — feedback goes back to the model.

## Notable for axis 01

- The repo map is a **computed context summary** — this is compaction applied at a structural level (file graph rather than LLM summarization).
- Aider is NOT multi-agent in the typical sense — single agent with file ops + repo map.
- Linting/test feedback is fed back into the conversation loop → tool result integration.
- LLM-agnostic and minimal — a baseline for "smallest viable harness."

## Scale
48.5k stars, 4.9k forks, 13,138 commits. 15B+ tokens/week processed (badge).

## Next targets
1. `aider.chat/docs/repomap.html` for the actual repo map algorithm and how it's rendered into the prompt.
2. `aider.chat/docs/usage.html` for the conversation flow.