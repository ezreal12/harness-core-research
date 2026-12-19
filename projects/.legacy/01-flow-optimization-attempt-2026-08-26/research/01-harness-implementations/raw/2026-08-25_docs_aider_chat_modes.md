# Aider — Chat modes documentation

- URL: https://aider.chat/docs/usage/modes.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2024-2025
- license: Apache (Aider)
- axis: 01-harness-implementations

## Key claims

Aider supports four chat modes:
- **`code`** — default; Aider makes changes to files.
- **`ask`** — discussion only, no changes.
- **`architect`** — two-stage: a main "architect" model proposes changes, an "editor" model translates proposals into file edits. Default editor model is selected automatically.
- **`help`** — meta Q&A about aider itself.

Mode switching is per-message (`/code`, `/ask`) or sticky (`/chat-mode code`). Modes are also launchable via `--chat-mode <mode>` CLI switch.

In architect mode, Aider sends the user request to TWO LLMs sequentially — main architect model + editor model. The editor model produces the actual file editing instructions using Aider's "edit formats."

## Architecture significance

- **Architect mode = in-harness two-stage model pipeline.** Sub-orchestration but NOT multi-agent: the editor model's output is consumed by Aider's edit machinery, not by another agent.
- Per-message mode switching via `/command` → message-level mode hint, a lightweight form of axis-06 tool/sub-agent invocation.
- Modes change which prompts are active — directly maps to "system prompt composition."

## Notable for axis 01

- Architect/editor split = the SAME prompt-composition question as Claude Code's planner/worker (Cursor swarm) but at a smaller granularity and serial rather than parallel.
- The "editor model" pattern reappears: Cognition used a separate small "edit apply" model historically (per their "Don't Build Multi-Agents" article).
- Chat modes are the simplest example of "prompt slot swapping" — directly measurable as a context-composition pattern.