# cline/cline — GitHub Repository

- URL: https://github.com/cline/cline
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

Cline is positioned as "The open source coding agent in your IDE and terminal." It ships four surfaces:

1. **CLI** — interactive chat + headless mode for CI/CD (`npm i -g cline`).
2. **Kanban** — web-based task board for running many agents in parallel, each in its own worktree, with auto-commit and dependency chains (`cline/kanban` separate repo).
3. **VS Code Extension** — Marketplace-published, with diff approval flow.
4. **JetBrains Plugin** — same engine, JetBrains-hosted.

Plus a **Node.js SDK** (`@cline/sdk`) so external agents can embed the same core engine.

## Architecture signals (from README)

- **Plan and Act modes**: Cline has two top-level modes. Plan mode = explore + clarify + propose strategy. Act mode = execute (with optional auto-approve).
- **Rules and Skills**: `.clinerules` files encode project-specific rules. Skills let the model load specific rules on demand (i.e., skills are not always in the system prompt — they are loaded lazily).
- **Multi-Agent Teams**: a coordinator agent breaks work into subtasks and delegates to specialist agents, each with its own tools and context. **Team state persists across sessions**.
- **MCP servers**: first-class — both community servers and dynamically created.
- **Provider-agnostic**: works with Anthropic, OpenAI, Google, OpenRouter, Vercel AI Gateway, AWS Bedrock, Azure/GCP Vertex, Cerebras/Groq, Ollama/LM Studio, any OpenAI-compatible API.

## Notable for axis 01

- The "Skills" mechanism is the key signal: skills are loaded on demand (not in baseline system prompt) → this is a lazy-loading strategy for tool/context.
- "Each subtask has its own tools and context" → sub-agent context is **isolated**, not merged raw.
- Multi-agent coordinator model → parent agent receives summaries, not full tool streams.
- Plugin SDK supports lifecycle hooks → harness composes context programmatically.
- `.clinerules` → user-side persistent rules → analogous to Anthropic's `CLAUDE.md`.

## Scale
66.8k stars, 7.2k forks, 7,110 commits.

## Next targets
1. The SDK docs page (`docs.cline.bot/cline-sdk/overview`) for actual message flow details.
2. Documentation site (`docs.cline.bot`) for system prompt composition.