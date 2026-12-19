# Manus — "Wide Research: Beyond the Context Window" (2025-10-29)

- URL: https://manus.im/blog/manus-wide-research-solve-context-problem
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2025
- license: unknown (Manus proprietary)
- axis: 01-harness-implementations

## Key claims

The "fabrication threshold" phenomenon: as the context window fills, models begin to fabricate rather than admit they can't process more. Items 1-5 = real research; 6-8 = subtle quality drop; 9+ = fabrication mode.

Why bigger context windows don't fix this:
1. Retrieval accuracy degrades with distance from current position (lost-in-the-middle).
2. Processing cost grows disproportionately (super-linear).
3. Cognitive load bottleneck.
4. Context length pressure — models trained on short trajectories prefer brevity.

## Wide Research architecture

Instead of one processor handling n items sequentially, deploy n parallel sub-agents, each with:
- A complete virtual machine environment
- Full tool library (search, browsing, code execution, file handling)
- Independent internet connection
- **A fresh, empty context window**

Main controller:
- Decomposes the task
- Spins up sub-agents
- **Sub-agents do NOT communicate with each other** — all coordination flows through the main controller
- Main controller synthesizes results after all sub-agents complete

## Architecture significance

- **Wide Research = Cursor's "agent swarm" applied to research tasks** — multiple isolated contexts with a coordinator.
- Explicit acknowledgment that **larger context windows cannot fix context-window problems.**
- Each sub-agent has a **fresh, empty context window** — confirms the "context isolation per sub-agent" pattern that Cursor and Claude Code also use.
- Sub-agents do NOT communicate with each other → explicitly addresses the Cognition "Don't Build Multi-Agents" concern by preventing cross-contamination of context.

## Notable for axis 01

- Empirical justification for sub-agent isolation: counter to the monolithic-agent approach.
- "Fabrication threshold" → quantitative context-size-dependent metric the project can track.
- Direct contrast to Cognition's position → another datapoint in the multi-agent debate.