# Cursor — Documentation welcome page (models + capabilities)

- URL: https://docs.cursor.com/welcome
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: unknown (Cursor/Anysphere)
- axis: 01-harness-implementations

## Key claims

"Cursor is a coding agent for building ambitious software. Use it to understand your codebase, plan and build features, fix bugs, review changes, and work with the tools you already use."

Capabilities list:
- Understand your code
- Plan and build features (Plan Mode)
- Find and fix bugs
- Review changes
- Customize Cursor ("Add plugins, skills, MCPs, and rules from one place")
- Connect your workflow (GitHub, GitLab, Azure DevOps, Bitbucket, JetBrains, Slack, Linear)

The model table includes 50+ entries; notable for axis 01 is the **multi-vendor model support** (Claude, GPT-5.x, Gemini 3.x, Grok 4.x, Kimi K3, Composer 2.5, GLM 5.2) with capabilities tagged Agent, Thinking, Images.

Context sizes range from 200k (most Claude/GPT) to 1M (Sonnet 4.5+, Gemini 3 Pro, Kimi K3, Claude 1M variants).

## Architecture significance

- Cursor's "Customize Cursor" section explicitly groups plugins + skills + MCPs + rules as **all configurable context sources**. This is the modern equivalent of CLAUDE.md.
- The model table shows that Cursor is **multi-model** by design — context composition must be portable across providers.
- Cursor Router (per Cursor blog, Jul 22 2026) auto-selects models per task → context must adapt to model capabilities.

## Notable for axis 01

- **Skills + MCPs + Rules + Plugins** — four orthogonal context customization mechanisms. Should be on the axis-02 list of context customization axes.
- Cache pricing notes (e.g., "Cache: writes 1.25x, reads 0.1x" for Claude 4.5 Haiku) — these are the cost gradients that drive harness cache design.