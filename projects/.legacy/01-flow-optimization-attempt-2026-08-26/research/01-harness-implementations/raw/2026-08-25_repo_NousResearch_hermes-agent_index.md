# NousResearch/hermes-agent — GitHub Repository

- URL: https://github.com/NousResearch/hermes-agent
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: MIT (LICENSE file referenced)
- axis: 01-harness-implementations

## Summary

Hermes Agent (Nous Research, MIT) is described as "the only agent with a built-in learning loop — it creates skills from experience, improves them during use, nudges itself to persist knowledge, searches its own past conversations, and builds a deepening model of who you are across sessions."

The repo is the agent framework from Nous Research (famous for Hermes LLM fine-tunes). It is NOT the Hermes model — it is a harness called "Hermes Agent" that can talk to many providers including Nous Portal, OpenRouter, OpenAI, Anthropic, etc.

## Architecture signals (key for axis 01)

- **Skills system**: `agentskills.io` open standard. Skills are loaded on demand and improve during use. There is a "Skills Hub" (https://agentskills.io).
- **Closed learning loop**: agent-curated memory with periodic "nudges." Memory is a first-class concept.
- **FTS5 session search with LLM summarization** for cross-session recall — embeddings + lexical search combined.
- **Honcho dialectic user modeling** — external dependency (`plastic-labs/honcho`). User model is updated across sessions.
- **Spawn isolated subagents for parallel workstreams.** Each subagent has its own context.
- **Write Python scripts that call tools via RPC, collapsing multi-step pipelines into zero-context-cost turns.** This is significant — multi-turn tool work is offloaded to a Python script and the result is returned as a single tool result. This is a CONTEXT-COST REDUCTION technique.
- **Trajectory compression**: `trajectory_compressor.py` exists at the repo root. Tool calls are compressed for training next-gen models.
- **40+ tools, toolset system, terminal backends.** Tools are grouped into "toolsets" — likely a unit of lazy loading.
- **Context files**: "Project context that shapes every conversation" — analogous to `AGENTS.md`/`CLAUDE.md`.
- **Slash commands**: `/compress`, `/usage`, `/insights` — explicit user-invocable commands.

## Notable for axis 01

- "Zero-context-cost turns" via RPC into Python scripts — this is a measurable optimization target.
- Skills are "created from experience" — i.e., the harness evolves its own skill library at runtime.
- Agent-curated memory with periodic nudges = implicit background compaction.
- FTS5 + LLM summarization = hybrid retrieval + summarization.

## Scale
236.2k stars, 47.7k forks, 25,222 commits.

## Next targets
1. `docs/architecture.md` (likely inside repo) — but actually lives at https://hermes-agent.nousresearch.com/docs/developer-guide/architecture
2. `trajectory_compressor.py` README