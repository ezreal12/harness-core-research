# Aider — Repository Map documentation

- URL: https://aider.chat/docs/repomap.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2024
- license: Apache (Aider is Apache-2.0)
- axis: 01-harness-implementations

## Key claims (direct quote material)

"Aider sends a **repo map** to the LLM along with each change request from the user. The repo map contains a list of the files in the repo, along with the key symbols which are defined in each file."

"Aider solves this problem by sending just the **most relevant** portions of the repo map. It does this by analyzing the full repo map using a graph ranking algorithm, computed on a graph where each source file is a node and edges connect files which have dependencies. Aider optimizes the repo map by selecting the most important parts of the codebase which will fit into the active token budget."

"The token budget is influenced by the `--map-tokens` switch, which defaults to 1k tokens."

## Architecture significance

- The repo map is a **structural summary** that replaces raw file contents in the prompt. It is computed at session start and incrementally updated.
- Graph-ranking algorithm for context prioritization — PageRank-style over the dependency graph.
- Token budget is a **runtime variable** (`--map-tokens`).
- The repo map is sent with every change request → this is the **cache-stable prefix** for the prompt.

## Notable for axis 01

- The Aider repo map is the cleanest publicly documented example of **graph-based context retrieval** as a substitute for raw file content.
- `--map-tokens` is an **explicit user-controlled budget** for context — unique among the harnesses studied.
- The repo map goes into the system prompt (or its close equivalent) and is stable across turns → this is a **cache boundary**.
- Combined with the caching docs (Aider prompt caching page), the architecture is: `[repo map (cached)] + [read-only files (cached)] + [editable files (cached)] + [user message + repo map (cached)] + [tool results (not cached)]`.