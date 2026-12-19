# Anthropic — Building effective agents

- URL: https://www.anthropic.com/research/building-effective-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs (research blog)
- recency: 2024
- license: © Anthropic
- axis: 02 (also relevant to axes 01 and 06)

## Key claims

**Published Dec 19, 2024. Authors: Erik S., Barry Zhang.**

### Workflow vs Agents

- Workflows = LLMs and tools orchestrated through predefined code paths
- Agents = LLMs dynamically direct their own processes and tool usage

### When to use agents

> Agents can be used for open-ended problems where it's difficult or impossible to predict the required number of steps, and where you can't hardcode a fixed path.

### Building blocks

- Augmented LLM (retrieval + tools + memory)
- Prompt chaining
- Routing
- Parallelization (sectioning / voting)
- Orchestrator-workers
- Evaluator-optimizer

### Tool design appendix

> There are often several ways to specify the same action. ... Our suggestions:
> - Give the model enough tokens to "think" before it writes itself into a corner.
> - Keep the format close to what the model has seen naturally occurring in text on the internet.
> - Make sure there's no formatting "overhead"

> While building our agent for SWE-bench, we actually spent more time optimizing our tools than the overall prompt. ... we found that the model would make mistakes with tools using relative filepaths ... we changed the tool to always require absolute filepaths.

### Three core principles for agent design

1. Maintain simplicity in your agent's design.
2. Prioritize transparency by explicitly showing the agent's planning steps.
3. Carefully craft your agent-computer interface (ACI) through thorough tool documentation and testing.
