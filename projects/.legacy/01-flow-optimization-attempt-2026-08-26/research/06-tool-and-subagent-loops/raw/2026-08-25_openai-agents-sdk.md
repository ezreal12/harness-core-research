# Raw snapshot — OpenAI Agents SDK (openai-agents-python)

- URL: https://openai.github.io/openai-agents-python/
- Fetched: 2026-08-25
- Source type: oss-docs
- License: MIT

## Header (verbatim)
"The OpenAI Agents SDK enables you to build agentic AI apps in a lightweight, easy-to-use package with very few abstractions. It's a production-ready upgrade of our previous experimentation for agents, Swarm. The Agents SDK has a very small set of primitives:
- Agents, which are LLMs equipped with instructions and tools
- Agents as tools / Handoffs, which allow agents to delegate to other agents for specific tasks
- Guardrails, which enable validation of agent inputs and outputs"

## Main features (verbatim)
- Agents: Build agents with instructions, tools, guardrails, handoffs, and a built-in loop that continues until the task is complete.
- Sandbox agents: Run specialists inside real isolated workspaces ...
- Realtime agents ...
- Voice agents ...
- Agents as tools / Handoffs: A powerful mechanism for coordinating and delegating work across multiple agents.
- Guardrails: Run input validation and safety checks in parallel with agent execution ...
- Function tools: Turn any Python function into a tool with automatic schema generation and Pydantic-powered validation.
- MCP server tool calling: Built-in integration that exposes remote MCP tools to agents alongside function tools.
- Sessions: A persistent memory layer for maintaining working context within an agent loop.
- Human in the loop: Built-in mechanisms for involving humans during agent runs.
- Tracing: Built-in tracing for visualizing, debugging, and monitoring workflows ...

## When to use which (verbatim)
"Use the Responses API directly when: you want to own the loop, tool dispatch, and state handling yourself ... Use the Agents SDK when: you want the runtime to manage turns, tool execution, guardrails, handoffs, or sessions; your agent should produce artifacts or operate across multiple coordinated steps; you need a real workspace or resumable execution through Sandbox agents."

## Hello world (verbatim)
```python
from agents import Agent, Runner
agent = Agent(name="Assistant", instructions="You are a helpful assistant")
result = Runner.run_sync(agent, "Write a haiku about recursion in programming.")
print(result.final_output)
```

## Key claim for axis 06
The OpenAI Agents SDK is the productionized successor to Swarm and ships two parallel composition primitives: **handoffs** (one agent transfers control to another, last-message-becomes-input) and **agents-as-tools** (a child agent is wrapped as a tool, the parent invokes it and gets the final answer back as a tool result). Both are wired on top of the Responses API tool-call surface, so the tool_result slot is the same channel that carries sub-agent outputs back into the parent loop.