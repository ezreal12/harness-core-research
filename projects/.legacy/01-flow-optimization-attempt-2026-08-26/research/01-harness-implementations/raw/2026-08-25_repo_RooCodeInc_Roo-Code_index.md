# RooCodeInc/Roo-Code — GitHub Repository

- URL: https://github.com/RooCodeInc/Roo-Code
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

Roo Code is "Your AI-Powered Dev Team, Right in Your Editor." **Important**: The README notes "The Roo Code Extension was shut down on May 15th" (2026). The repository is now archived (read-only). Forks: ZooCode (community) and the original Cline (Roo Code originated as a Cline fork).

## Architecture signals

- **Modes system**: Code / Architect / Ask / Debug / Custom Modes — each mode likely has a different system prompt + tool set.
- **Custom Modes** — user-defined modes with their own prompts.
- **`.rooignore` file** — analogous to `.continueignore` / `.gitignore`, controls what context Roo Code touches.
- **`.roomodes` file** — declares available modes.
- **`.roo/` directory** — Roo-specific config dir.
- **MCP Servers** — first-class.
- **AGENTS.md** — supported (multi-harness standard).
- **`schemas/`** directory — JSON schemas for modes, configs, etc.
- **Package monorepo** under `packages/` + `apps/` — IDE-specific builds.

## Notable for axis 01

- **Modes are the axis-01 relevant abstraction**: each mode has its own system prompt + tool set + visibility rules. Mode switching changes what the model sees.
- **Custom Modes** — users can write their own mode YAML/JSON to inject a custom system prompt. This is a USER-FACING customization of the system prompt.
- **Custom Modes docs page** is at `roocodeinc.github.io/Roo-Code/advanced-usage/custom-modes`.
- **`.roomodes` is the on-disk declaration** of modes → parallels `AGENTS.md` / `CLAUDE.md` as a context file.

## Scale
24.3k stars, 3.4k forks, 7,073 commits.

## Note on archival
Although archived in May 2026, Roo Code was a major player through 2025. Its design choices (modes, custom prompts, .roomodes) are still cited in the broader ecosystem.

## Next targets
1. https://roocodeinc.github.io/Roo-Code/basic-usage/using-modes — mode docs
2. https://roocodeinc.github.io/Roo-Code/advanced-usage/custom-modes — custom mode config format