# anthropics/claude-code — GitHub Repository

- URL: https://github.com/anthropics/claude-code
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: unknown (Anthropic repo, not standard OSS)
- axis: 01-harness-implementations

## Summary

Claude Code is an agentic coding tool by Anthropic that "lives in your terminal." It is distributed as an npm installable CLI (`@anthropic-ai/claude-code`), with deprecation notice on the npm path (use `curl | bash` install). The repository contains a `plugins/` directory and a `.claude/commands/` directory — i.e., the harness exposes a plugin system for custom commands and agents and ships several example plugins.

The README mentions `code.claude.com/docs/en/overview` as the primary documentation portal. The harness claims to:

- understand the entire codebase
- execute routine tasks
- handle git workflows through natural language

It uses a `/bug` command to report issues and collects usage data (code acceptance, conversation data) — this is a key observation for cache and privacy analysis.

## Stars / scale
143k stars, 22.9k forks, 738 commits. Apache 2.0 license not stated at the root (LICENSE.md is referenced).

## Architecture signals (from README only)

- Plugins directory suggests extensibility layer.
- Commands like `/bug` suggest in-context slash command pattern.
- No explicit mention of system prompt, but the docs link is where this likely lives.

## Notes for axis 01

This README is too high-level to determine exact prompt composition. The next fetch should target `code.claude.com/docs/en/overview` to get the architecture / prompt layering details.