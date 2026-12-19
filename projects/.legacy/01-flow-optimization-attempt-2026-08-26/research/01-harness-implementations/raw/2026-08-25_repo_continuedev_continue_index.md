# continuedev/continue — GitHub Repository

- URL: https://github.com/continuedev/continue
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

Continue is a coding agent available as CLI, VS Code extension, and JetBrains plugin. **Important note from the README itself**: "The `continuedev/continue` repository is no longer actively maintained and is read-only for all users."

This is an archive snapshot useful for the 2024-2025 era when Continue was active. Current focus has shifted to the `extensions/` (vscode, cli, intellij) but the core is archived.

## Architecture signals (from repo structure)

- `core/` — main agent runtime.
- `extensions/` — surfaces (CLI, VS Code, JetBrains).
- `actions/` — likely user-defined actions (commands).
- `skills/` — skill definitions (analogous to Cline's `.clinerules`).
- `.continue/` and `.continueignore` — project config and ignore file (similar to `.gitignore`).
- `.claude/skills/docs-style` — even has a Claude-style skills dir, suggesting cross-harness compat.
- `eval/` — built-in eval suite.
- `sync/` — likely session sync between IDE surfaces.

## Notable for axis 01

- Continue pioneered the "config file as system prompt" pattern: `.continue/config.yaml` defines providers, models, context providers, slash commands, etc.
- It also pioneered "context providers" — a pluggable mechanism to inject data into the context window (e.g., `@codebase`, `@docs`, `@terminal`, `@diff`).
- The "context provider" concept is a key axis-01 finding: providers are loaded on demand when the user types `@provider-name`.

## Scale
35.6k stars, 5.3k forks, 21,569 commits.

## Next targets
1. https://docs.continue.dev — for context provider mechanism
2. `core/` README or examples of `.continue/config.yaml` files