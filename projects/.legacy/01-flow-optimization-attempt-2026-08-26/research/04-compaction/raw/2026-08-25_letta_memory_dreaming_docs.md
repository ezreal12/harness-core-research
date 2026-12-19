# Letta — Memory & Dreaming (docs snapshot)

- URL: https://docs.letta.com/configuration/memory
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta (Apache-2.0 for code)
- axis: 04 (and 07)

## Key concepts

- **MemFS**: a git-backed memory filesystem that agents can inspect and edit. Memory is shared across the agent's conversations and improves over time.
- **`/init`**: bootstrap or refresh memory for the current project.
- **`/doctor`**: audit placement, duplication, and system-prompt token usage.
- **`/remember`**: explicitly teach the agent something durable.
- **Dreaming**: background subagents review recent conversations, consolidate lessons, update memory.
  - Configured with `/sleeptime`.
  - Trigger: "after a set number of completed agent steps **or when the context window is compacted**."
  - Optional "Agent reviews before applying" for a second review pass.

## Compaction patterns described
1. **/doctor as self-audit** — the agent can ask to be checked for memory drift, duplication, and system-prompt token usage. (A self-triggered compaction.)
2. **Dreaming as background compaction** — when context is compacted, a background process consolidates and rewrites memory.
3. **Reorganize memory** — explicit request to backup → split large files, merge duplicates, restructure hierarchy.

## For axis 04
- This is the *active development* docs (V1 was archived). Crucial because MemGPT (V1) is research-grade while Letta (V2) is the production-flavored implementation in 2025-2026.
- The dreaming mechanism is essentially a *scheduled* compaction pass with a dual-mode trigger (step count OR compaction event).
- "Compacted" appears as a recognized lifecycle event in the harness — i.e., the compaction hook is exposed as a developer knob.

## Quote (verbatim from docs)
> "Configure dreaming with `/sleeptime` in the CLI or **Dream settings** in the app. Choose when it runs: after a set number of completed agent steps or when the context window is compacted."
