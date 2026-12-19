# Building Effective Agents (Anthropic Research)

- URL: https://www.anthropic.com/research/building-effective-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs (research)
- recency: 2024-12-19 (with 2026 update note pointing to Managed Agents)
- license: unknown (Anthropic research)
- axis: 12 — session-state-management

## Key passages for axis 12

### Augmented LLM = the building block for session context
> "The basic building block of agentic systems is an LLM enhanced with augmentations such as retrieval, tools, and memory. Our current models can actively use these capabilities—generating their own search queries, selecting appropriate tools, and determining what information to retain."

### Workflows vs agents (session relevance)
> "Workflows are systems where LLMs and tools are orchestrated through predefined code paths. Agents, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage, maintaining control over how they accomplish tasks."

### Agent characteristics for long-running sessions
> "Agents begin their work with either a command from, or interactive discussion with, the human user. Once the task is clear, agents plan and operate independently, potentially returning to the human for further information or judgement. During execution, it's crucial for the agents to gain 'ground truth' from the environment at each step (such as tool call results or code execution) to assess its progress. Agents can then pause for human feedback at checkpoints or when encountering blockers. The task often terminates upon completion, but it's also common to include stopping conditions (such as a maximum number of iterations) to maintain control."

### Patterns the session/state side borrows from
- Workflow: Prompt chaining
- Workflow: Routing
- Workflow: Parallelization (sectioning, voting)
- Workflow: Orchestrator-workers (a central LLM breaks down tasks, delegates, synthesizes)
- Workflow: Evaluator-optimizer (one generates, another evaluates)
- Autonomous agent (full-loop)

> "Agents can be used for open-ended problems where it's difficult or impossible to predict the required number of steps, and where you can't hardcode a fixed path."

### Update note (2026)
> "Note: Much of the tooling landscape described in this post has changed since December 2024. For our current approach, see how we built Claude Managed Agents and the Managed Agents documentation."

This means the Dec-2024 patterns (orchestrator-workers, evaluator-optimizer) are still the conceptual taxonomy, but the current *managed* implementation lives at https://www.anthropic.com/engineering/managed-agents [axis 12 #2].
