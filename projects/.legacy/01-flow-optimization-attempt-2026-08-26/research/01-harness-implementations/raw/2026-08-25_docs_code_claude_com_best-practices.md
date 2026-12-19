# Claude Code — Best practices (official docs)

- URL: https://code.claude.com/docs/en/best-practices
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: unknown (Anthropic proprietary)
- axis: 01-harness-implementations

## Summary

This is the public "Best practices for Claude Code" page from Anthropic's official documentation. It is a **goldmine** for axis 01 because it explicitly documents:

1. **Context window as primary resource**: "Claude's context window fills up fast, and performance degrades as it fills." — explicit acknowledgment that context composition is the central design problem.

2. **CLAUDE.md**: "a special file that Claude reads at the start of every conversation." Includes guidance on size, what to include, and how CLAUDE.md files can import other files via `@path/to/import` syntax. Imported files → modular system prompt composition.

3. **Skills** (`.claude/skills/` directory): "Claude applies them automatically when relevant, or you can invoke them directly with `/skill-name`." Skills have `name` and `description` fields in YAML frontmatter, plus a `disable-model-invocation: true` option for side-effect workflows. Skills are loaded ON DEMAND (not in baseline system prompt).

4. **Subagents** (`.claude/agents/` directory): "Subagents run in their own context with their own set of allowed tools." Each subagent declares its `tools` and `model`. They are isolated.

5. **Hooks** (`/hooks`): deterministic actions at specific points in Claude's workflow. Stored in `.claude/settings.json`.

6. **MCP servers**: configured via `claude mcp add`.

7. **Auto-compaction**: "Claude Code automatically compacts conversation history when you approach context limits, which preserves important code and decisions while freeing space." Users can also `/compact <instructions>`. CLAUDE.md can customize compaction ("When compacting, always preserve the full list of modified files and any test commands").

8. **Plan Mode**: separate permission mode, called via `Shift+Tab` or `claude --permission-mode plan`. In plan mode, Claude reads files and answers questions WITHOUT making changes. This is a mode-level context behavior.

9. **Rewind + checkpoints**: every prompt creates a checkpoint; `Esc + Esc` opens rewind menu with "Summarize from here" / "Summarize up to here" options.

10. **`/btw` (side questions)**: "The answer never enters conversation history" — explicit off-context-question mechanism.

11. **Verification subagents**: "A reviewer running in a fresh subagent context sees only the diff and the criteria you give it, not the reasoning that produced the change" — subagent as isolated verifier.

## Notable for axis 01

- This page essentially **documents the entire context-composition strategy** of Claude Code:
  - Persistent layer: CLAUDE.md (loaded every turn).
  - On-demand layer: Skills (loaded when relevant).
  - Isolated layer: Subagents (separate context window).
  - Deterministic layer: Hooks (scripts run outside the model).
  - Compaction layer: automatic summarization.
  - External layer: MCP tools (tool descriptions, results).
- This is the canonical reference for "modern" (2025-2026) agent harness design.
- `code.claude.com/docs/en/how-claude-code-works` is referenced as the deeper doc.

## Implications for the project

- We should treat Claude Code's prompt layering (CLAUDE.md + Skills + Subagents + Hooks + Auto-compaction + MCP) as a **reference architecture**.
- The other harnesses should be compared against this layered model.