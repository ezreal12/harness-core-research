# openinterpreter/open-interpreter — GitHub Repository

- URL: https://github.com/openinterpreter/open-interpreter
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

This is the **new Rust-based Open Interpreter**, forked from OpenAI's Codex. The original Python Open Interpreter lives on at `endolith/open-interpreter` (community-maintained). The current Rust-based project explicitly positions itself as "a coding agent optimized for low-cost models. A coding agent for open models like Kimi K3."

The most striking feature is **Harness Emulation**: Open Interpreter ships multiple harnesses that emulate other agents' system prompts and tool flows:

```
native
claude-code
claude-code-bare
zcode
kimi-code
kimi-cli
qwen-code
deepseek-tui
swe-agent
minimal
```

This is essentially a **comparative harness laboratory** — you can switch between emulated harnesses via `/harness` to evaluate prompt composition effects without changing the underlying agent runtime.

## Architecture signals

- **Harness abstraction**: each harness is a distinct system-prompt + tool-loop configuration. This is the closest existing thing to a comparative A/B harness benchmark.
- **ACP (Agent Client Protocol)** compatible — works as an ACP agent (`interpreter acp`) and is Codex-SDK compatible (`codexPathOverride: "interpreter"`).
- **Portable by default**: reuses shared `AGENTS.md`, `.agents/skills`, MCP, ACP, Codex exec protocol. Product-specific storage in `~/.openinterpreter` is reserved for "configuration and runtime state that does not yet have a practical shared standard."
- **Computer Use** with QA skill — drives browsers (via agent-browser) and native apps (via trycua).
- **40+ features, runs as native sandboxed commands** on macOS/Linux/Windows.
- Provider/model selection via `/model` TUI command.

## Notable for axis 01

This is potentially the **most valuable source for axis 01** — because Open Interpreter explicitly ships emulations of:
- Claude Code harness
- Kimi harness
- Qwen Code harness
- DeepSeek TUI harness
- SWE-agent harness

If those emulations are faithful (the README claim is that they reimplement the harness — not the model — so they reimplement system prompt composition, tool loop, sub-agent handling, etc.), then this single repo can give us a direct comparison of how 5+ production harnesses compose their context.

This is essentially a longitudinal study compressed into one binary.

## Scale
68.1k stars, 5.9k forks, 9,641 commits.

## Next targets
1. https://www.openinterpreter.com/docs/terminal/harness — the harness docs page
2. https://www.openinterpreter.com/blog/open-interpreter — the announcement blog post