# aaif-goose/goose — GitHub Repository (formerly block/goose)

- URL: https://github.com/aaif-goose/goose
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

Goose is "an open source, extensible AI agent that goes beyond code suggestions — install, execute, edit, and test with any LLM." Originally by Block, now part of the Agentic AI Foundation (AAIF) at the Linux Foundation.

Goose is positioned as a general-purpose AI agent, not just for code. It runs on desktop (native app), CLI, and as an API.

## Architecture signals

- Built in **Rust** (single-language core for performance + portability).
- **15+ LLM providers**: Anthropic, OpenAI, Google, Ollama, OpenRouter, Azure, Bedrock, etc. — can use existing Claude/ChatGPT/Gemini subscriptions via ACP providers.
- **70+ extensions via MCP** — Model Context Protocol is the tool integration standard.
- **`.goosehints` file** — analogous to `AGENTS.md`/`CLAUDE.md` (project-specific instructions).
- **AGENTS.md, CLAUDE.md also supported** — Goose is designed to honor multiple "context files" out of the box.
- **Recipes**: `workflow_recipes/release_risk_check` directory exists — recipe-based automation (parameterized workflow definitions).
- **Diagnostics & Reporting** page in docs — observability baked in.

## Notable for axis 01

- Honors `AGENTS.md`, `CLAUDE.md`, AND `.goosehints` — multi-file context composition. Probably merges these into the system prompt.
- Recipe-based workflow = explicit way to share sub-agent and tool sequences.
- MCP extensions are loaded on demand (per docs likely).

## Scale
53.4k stars, 6.1k forks, 5,507 commits.

## Next targets
1. https://block.github.io/goose/docs/ or goose-docs.ai — system prompt composition
2. `.goosehints` and `CLAUDE.md` files in the goose repo itself for example patterns