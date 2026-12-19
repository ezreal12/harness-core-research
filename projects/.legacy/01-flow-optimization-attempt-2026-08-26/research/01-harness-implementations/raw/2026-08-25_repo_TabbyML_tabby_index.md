# TabbyML/tabby — GitHub Repository

- URL: https://github.com/TabbyML/tabby
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

Tabby is a self-hosted AI coding assistant. Open-source, on-premises alternative to GitHub Copilot. **Important distinction**: Tabby is primarily an inline-completion (Copilot-like) engine plus an "Answer Engine" (chat), NOT an autonomous coding agent. The full agent (Pochi) is a separate repo.

So for axis 01, Tabby represents the **inline completion** harness archetype — minimal, fast, not message-loop oriented.

## Architecture signals

- **OpenAPI interface** — exposes a standard REST API for completions/chat.
- **Self-contained** — no DBMS, no cloud.
- **Repo-level context**: per the changelog, Tabby has a "Repository Context for Code Completion" blogpost (Oct 2023) and "Rank Fusion in Tabby Code Completion" blog (Jun 2024). Repo context = mix of lexical + semantic retrieval over local repo.
- **@-mention** in chat side panel (v0.27, 03/31/2025) — same pattern as Continue and modern harnesses: user types `@file` or `@docs` to inject context on demand.
- **Persistent Pages** (v0.28, 05/01/2025) — chat outputs are saved as documents that can be reused.
- **GitLab MR indexing** as context (v0.30, 07/02/2025) — multi-source context.
- **Pochi agent** — separate repo (TabbyML/pochi) for the agent layer.

## Notable for axis 01

- The "repository context" blogpost series is a useful prior-art source on retrieval-augmented code completion (BLR + dense + rank fusion).
- Rank fusion = combining multiple retrieval methods = relevant to axis 08 too.
- @-mention pattern = user-driven lazy loading.

## Scale
33.8k stars, 1.8k forks, 3,695 commits.

## Next targets
1. https://tabby.tabbyml.com/blog/2024/06/11/rank-fusion-in-tabby-code-completion/ — the rank fusion blog
2. https://tabby.tabbyml.com/blog/2023/10/16/repository-context-for-code-completion/ — repo context blog