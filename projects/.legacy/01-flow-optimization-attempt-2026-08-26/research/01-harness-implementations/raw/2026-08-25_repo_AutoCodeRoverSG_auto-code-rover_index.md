# AutoCodeRoverSG/auto-code-rover — GitHub Repository

- URL: https://github.com/AutoCodeRoverSG/auto-code-rover
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2024-2025
- license: unknown (LICENSE file present but not browsed)
- axis: 01-harness-implementations

## Summary

AutoCodeRover (the correct repo is at `AutoCodeRoverSG/auto-code-rover`, NOT `AutoCodeRover/AutoCodeRover` as listed in SEARCH_KEYWORDS) is "A project structure aware autonomous software engineer aiming for autonomous program improvement. Resolved 37.3% tasks (pass@1) in SWE-bench lite and 46.2% tasks (pass@1) in SWE-bench verified with each task costs less than $0.7."

## Architecture signals

- **Two-stage loop**: 🔎 Context retrieval (LLM uses code-search APIs) → 💊 Patch generation.
- **Program-Structure-Aware (PSA) code search APIs**: searches the AST rather than doing string matching on files.
- **Statistical fault localization** when test suite is available: combines test execution signals with code-search to find the bug location.
- Modes: GitHub issue mode / Local issue mode / SWE-bench mode.
- Provider-agnostic via CLI args: OpenAI, Anthropic, Bedrock, Groq, LiteLLM, Ollama.

## Notable for axis 01

- **AST-based code search is an axis-08 retrieval pattern**, but the harness exposes this as a tool the LLM calls. Tool results become part of the message history.
- The "context retrieval" stage explicitly limits what the model sees — only AST-derived summaries plus file contents the LLM chose to fetch. **This is a lazy-load pattern**, similar to Aider's repo map but query-driven rather than always-on.
- Two-stage architecture is a kind of meta-loop: the *outer* loop is retrieve-then-patch; the *inner* loop (within patch generation) is tool-call tool-call tool-call.
- Cost ceiling: <$0.7 per SWE-bench task — relevant to axis 09.

## Scale
3.1k stars, 332 forks, 219 commits.