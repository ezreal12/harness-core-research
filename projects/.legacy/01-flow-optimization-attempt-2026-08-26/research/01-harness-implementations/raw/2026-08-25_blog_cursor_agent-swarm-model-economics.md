# Cursor — "Agent swarms and the new model economics" blog post

- URL: https://cursor.com/blog/agent-swarm-model-economics
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2026
- license: unknown (Cursor/Anysphere proprietary)
- axis: 01-harness-implementations

## Key claims

Cursor's experimental "agent swarm" architecture:

**Tree-shaped decomposition**:
- Planner agents (frontier models like Opus 4.8) split a goal into pieces.
- Worker agents (fast models like Composer 2.5) execute those pieces.
- Tree grows to cover the problem; compute and context scale with task complexity.

**What the tree does for memory**:
- "In a swarm, a planner never implements, so its context never fills with low-level detail, and a worker never plans, so it can spend all its context on one narrow piece of work."
- "We suspect the ability to scale the agent swarm comes from this context efficiency, more than from parallelism itself."

**Field Guide**: a folder owned entirely by the agents, whose `index.md` is automatically injected into every agent at start. Agents curate what goes into the guide; only constraint is a line budget.

**Specs as prompts**: "the unit of work becomes the spec."

## Numerical observations (from the SQLite experiment)

- Costs ranged from $1,339 (Opus 4.8 planner + Composer 2.5 worker) to $10,565 (GPT-5.5 for everything).
- Workers carried at least 69% of tokens, over 90% in most runs.
- Opus-as-planner produced small fraction of tokens but ~two-thirds of cost.
- Composer-as-worker: 2.5% of the cost of GPT-5.5 for similar quality.

## Architecture significance

- **Tree decomposition = multi-agent context isolation as a feature**, not a bug. Each worker has its own narrow context.
- **Field Guide = a shared, agent-curated CLAUDE.md equivalent** that is read by every agent on start.
- The Swarm design EXPLICITLY argues that context efficiency drives scaling (not parallelism). This contradicts Cognition's "Don't Build Multi-Agents" position.

## Notable for axis 01

This post is directly relevant to the project's "sub-agent result → parent context" question. Cursor's answer: the planner never sees worker internals; only the planner's high-level plan and the workers' outputs flow up the tree.

Strong counterpoint to the Cognition article (also saved) — the project should document this debate.