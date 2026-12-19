# anomalyco/opencode — GitHub Repository

- URL: https://github.com/anomalyco/opencode
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: MIT (LICENSE file)
- axis: 01-harness-implementations

## Summary

Note: the repo path is now `anomalyco/opencode` (was `sst/opencode` — same project, renamed org). OpenCode is "the open source AI coding agent" by SST/Anomaly. It has a TUI (default) and a Desktop app (beta).

## Architecture signals

- **Three built-in agents** selectable with `Tab`:
  - `build` — default, full-access, for development work.
  - `plan` — read-only, denies file edits by default, asks permission before running bash commands.
  - `general` — subagent for complex searches and multistep tasks. Invoked internally and externally via `@general` in messages.
- **Subagent mechanism**: explicit, with `@general` invocation syntax — subagents have isolated context windows.
- **Custom instructions** via `AGENTS.md`, `CONTEXT.md` — these shape the system prompt.
- **Extensive package monorepo** under `packages/` — providers, sessions, tools, etc.
- Supports MCP servers and a desktop GUI.
- Build in Rust (cli) + TypeScript (web/desktop).

## Notable for axis 01

- The two-agent `build`/`plan` design suggests Claude Code-like mode switching but at the agent identity level (not just a permission flag).
- `@general` subagent invocation is a syntactic convention → suggests subagent results are appended as `user`-role or a separate "subagent result" role.
- `AGENTS.md` + `CONTEXT.md` = layered context files (project-level rules).

## Scale
201.2k stars, 26.1k forks, 15,564 commits.

## Next targets
1. https://opencode.ai/docs/agents — for the actual system prompt templates.
2. Internal `packages/` structure to see prompt composition (NOT requested by BACKUP_CONVENTION, but documentation pages are fine).