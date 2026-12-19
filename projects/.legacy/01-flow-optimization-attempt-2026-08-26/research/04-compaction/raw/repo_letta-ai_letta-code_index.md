# letta-ai/letta-code — GitHub repo snapshot (active 2025-2026 codebase)

- URL: https://github.com/letta-ai/letta-code
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2025-2026 (3,226 commits, 3.1k stars)
- license: Apache-2.0
- axis: 04 (and 07)

## Repo summary
- Tagline: "Stateful agents that are like people, with memory, identity, and the ability to learn and adapt."
- 3.1k stars, 371 forks, 3,226 commits
- Topics: agent-memory, ai, claude, codex, continual-learning, letta, memgpt, stateful-agents

## Key feature list (verbatim, paraphrased)
- **Self-improvement & Learning**: agents rewrite their own context — system-prompt learning (memory blocks), skill learning. `/sleeptime` for periodic dreaming, `/doctor` for memory audit, `/palace` for memory view.
- **Message search**: `/search` across all messages and agents.
- **MemFS**: all context (including memory blocks) tracked via git. Sync to custom GitHub repo via `/memory-repository`.
- **Skills**: global `~/.letta`, project-scoped `.agents/skills`, agent-scoped (in MemFS). `/skill-creator`.
- **Subagents & multi-agent**: built-in `general-purpose`, `forked`, `recall`, `history-analyzer`. Agents can call any agent (including themselves) as subagents.
- **Hooks**: custom scripts at key execution points.
- **Permissions**: permission modes, auto-approve/deny.
- **Crons & schedules**: heartbeats, crons, self-managed schedules.

## Compaction patterns (from README)
- **Dreaming** = background subagent review of recent conversations, consolidate lessons, update memory.
- **Doctor** = memory audit (placement, duplication, token usage of system prompt).
- **Reorganize memory** = larger cleanup (back up repo, split large files, merge duplicates, restructure hierarchy).

## For axis 04
- The README explicitly states Letta is "developed by the creators of MemGPT and sleep-time compute (now called 'dreaming')."
- This is the production-grade implementation; the V1 (memgpt) is the research artifact. Our project's lineage must reference both.
- Subagents + dreaming + doctor form a multi-layered compaction regime: a "continuous self-audit" + "background consolidation" + "explicit cleanup" — much richer than Anthropic/OpenAI's single-pass compaction.

## Sleep-time compute citation (verbatim from README)
> "Letta Code is developed by the creators of MemGPT and sleep-time compute (now called 'dreaming'), and driven by our research in AI memory and continual learning."

The cited arxiv for "sleep-time compute" is 2504.13171.
