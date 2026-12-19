# Raw snapshot — Anthropic "Building effective agents"

- URL: https://www.anthropic.com/research/building-effective-agents
- Fetched: 2026-08-25
- Source type: vendor-blog (engineering)
- License: N/A (vendor blog)

## Publication metadata (verbatim)
"Published Dec 19, 2024 ... Written by Erik S. and Barry Zhang."
Note appended: "Much of the tooling landscape described in this post has changed since December 2024. For our current approach, see how we built Claude Managed Agents and the Managed Agents documentation."

## Core taxonomy (verbatim)
"At Anthropic, we categorize all these variations as agentic systems, but draw an important architectural distinction between workflows and agents:
- Workflows are systems where LLMs and tools are orchestrated through predefined code paths.
- Agents, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage, maintaining control over how they accomplish tasks."

## Workflow patterns catalogued (verbatim headings)
1. Prompt chaining
2. Routing
3. Parallelization (sectioning, voting)
4. Orchestrator-workers
5. Evaluator-optimizer
6. Agents (autonomous)

## Orchestrator-workers (verbatim)
"In the orchestrator-workers workflow, a central LLM dynamically breaks down tasks, delegates them to worker LLMs, and synthesizes their results. ... This workflow is well-suited for complex tasks where you can't predict the subtasks needed (in coding, for example, the number of files that need to be changed and the nature of the change in each file likely depend on the task). Whereas it's topologically similar [to parallelization], the key difference from parallelization is its flexibility—subtasks aren't pre-defined, but determined by the orchestrator based on the specific input."

## Agents section (verbatim)
"Agents begin their work with either a command from, or interactive discussion with, the human user. Once the task is clear, agents plan and operate independently, potentially returning to the human for further information or judgement. During execution, it's crucial for the agents to gain 'ground truth' from the environment at each step (such as tool call results or code execution) to assess its progress."

## Appendix 2 — Prompt engineering your tools (verbatim summary)
- "Tools enable Claude to interact with external services and APIs by specifying their exact structure and definition in our API. When Claude responds, it will include a tool use block in the API response if it plans to invoke a tool."
- "Tool definitions and specifications should be given just as much prompt engineering attention as your overall prompts."
- "Our suggestions for deciding on tool formats are the following: Give the model enough tokens to 'think' before it writes itself into a corner. Keep the format close to what the model has seen naturally occurring in text on the internet. Make sure there's no formatting 'overhead' such as having to keep an accurate count of thousands of lines of code, or string-escaping any code it writes."
- ACI ("agent-computer interface") rule of thumb: spend as much on tool design as on HCI.
- Concrete example: "we found that the model would make mistakes with tools using relative filepaths after the agent had moved out of the root directory. To fix this, we changed the tool to always require absolute filepaths—and we found that the model used this method flawlessly."

## Three core principles (verbatim summary)
1. Maintain simplicity in your agent's design.
2. Prioritize transparency by explicitly showing the agent's planning steps.
3. Carefully craft your agent-computer interface (ACI) through thorough tool documentation and testing.

## Key claim for axis 06
Anthropic's vendor framing is that tool specs are positioned at request time (not in system message in the API) and that tool result grounding at every step is the key reliability lever. The orchestrator-workers pattern is the canonical multi-agent composition where the parent LLM emits "subtasks" and worker LLMs execute and return — this is essentially the same loop as AutoGen's `AgentTool` and CrewAI's hierarchical process. Anthropic's tooling guidance (tool format == ACI) directly impacts token overhead and parsing reliability across the loop.