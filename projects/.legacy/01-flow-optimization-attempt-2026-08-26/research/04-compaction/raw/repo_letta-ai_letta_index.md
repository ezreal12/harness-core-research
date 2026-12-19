# letta-ai/letta — GitHub repo snapshot

- URL: https://github.com/letta-ai/letta
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 04

## Repo summary
- Repo name: `letta` (formerly MemGPT)
- 24.4k stars, 2.6k forks, 7,472 commits
- License: Apache-2.0
- Topics: ai, ai-agents, llm, llm-agent

## Key README text (verbatim / paraphrased)
- Tagline: "Build stateful agents with memory that can learn and improve over time."
- Letta (f.k.a. MemGPT) is actively developed. The current source code lives in `letta-ai/letta-code`, which includes the agent harness, interactive terminal UI, App Server, channels, and the runtime used by the desktop and web apps.
- This repository now serves as a **landing page** for the Letta project. The retired Letta V1 server source is preserved on the `archive` branch for historical reference.
- Install: `npm install -g @letta-ai/letta-code`
- Entry points: interactive TUI (`letta`), App Server (`letta server`), desktop apps (macOS, Windows, Linux), web (`chat.letta.com`), Slack/Telegram/Discord channels, Letta Agent SDK, Letta Cloud.

## Compaction-related facts
- Letta's design lineage: MemGPT (Packer et al., 2023) introduced hierarchical memory with **core memory (in-context)**, **archival memory (out-of-context)**, and **recall memory (event log)**. The README no longer discusses the V1 server compaction flow directly, because V1 has been archived.
- The active development moved to `letta-ai/letta-code` (separate repo). The legacy `archive` branch contains retired V1 source for reproducibility only.

## For axis 04
- Confirms MemGPT→Letta renaming and active development of memory layer in 2024-2026.
- For our purposes, Letta is the canonical example of:
  1. virtual context paging (read archival into core, write core into archival),
  2. memory writes triggered by the model via tool calls (not external cron),
  3. an event log (`recall`) that can later be summarized.
- The V1 source on `archive` branch remains the most-cited reference implementation for "compaction as memory paging".
