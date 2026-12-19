# Building Effective Agents (Anthropic Research blog)
URL: https://www.anthropic.com/research/building-effective-agents
fetched: 2026-08-25
source_type: blog / vendor-docs
recency: 2024-12-19

## Workflows vs Agents (verbatim)

- **Workflows** are systems where LLMs and tools are orchestrated through predefined code paths.
- **Agents**, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage, maintaining control over how they accomplish tasks.

## Five workflow patterns (verbatim)

1. Prompt chaining — sequential steps + optional programmatic gates
2. Routing — classifier routes input to specialized follow-ups
4. Parallelization — sectioning or voting
5. Orchestrator-workers — central LLM decomposes + delegates + synthesizes
6. Evaluator-optimizer — one LLM generates, another evaluates in a loop

## Agents (verbatim)

"Agents begin their work with either a command from, or interactive discussion with, the human user. Once the task is clear, agents plan and operate independently..."

"Agents can handle sophisticated tasks, but their implementation is often straightforward. They are typically just LLMs using tools based on environmental feedback in a loop."

## Augmented LLM building block

"The basic building block of agentic systems is an LLM enhanced with augmentations such as retrieval, tools, and memory."

"One approach is through our recently released Model Context Protocol, which allows developers to integrate with a growing ecosystem of third-party tools with a simple client implementation."

→ MCP is positioned by Anthropic as the standard implementation of the "augmented LLM" building block.

## Agent-Computer Interface (ACI) — prompt engineering your tools

"Poka-yoke your tools. Change the arguments so that it is harder to make mistakes."

"While building our agent for SWE-bench, we actually spent more time optimizing our tools than the overall prompt. For example, we found that the model would make mistakes with tools using relative filepaths after the agent had moved out of the root directory. To fix this, we changed the tool to always require absolute filepaths—and we found that the model used this method flawlessly."

## Three core principles for agent implementation (verbatim)

1. Maintain simplicity in your agent's design.
2. Prioritize transparency by explicitly showing the agent's planning steps.
3. Carefully craft your agent-computer interface (ACI) through thorough tool documentation and testing.

## Note (verbatim at top of page)

"Much of the tooling landscape described in this post has changed since December 2024. For our current approach, see how we built Claude Managed Agents and the Managed Agents documentation."

→ Confirms Anthropic considers this post stale. Managed Agents / Skills / MCP are the current direction.