# Raw snapshot — Microsoft Agent Framework (MAF) repo

- URL: https://github.com/microsoft/agent-framework
- Fetched: 2026-08-25
- Source type: oss-repo
- License: MIT

## Top description (verbatim)
"Microsoft Agent Framework (MAF) is an open, multi-language framework for building production-grade AI agents and multi-agent workflows in .NET and Python.
Microsoft Agent Framework is built for teams taking agents from prototype to production. It provides a consistent foundation for building, orchestrating, and operating agent systems across Python, .NET and Go, while keeping architecture choices open as requirements evolve, and supports a broad ecosystem including Microsoft Foundry, Azure OpenAI, OpenAI, and the GitHub Copilot SDK."

## Key features (verbatim)
- Orchestration Patterns & Workflows: Build multi-agent systems with graph-based workflows supporting sequential, concurrent, handoff, and group collaboration patterns; includes checkpointing, streaming, human-in-the-loop, and time-travel
- Foundry Hosted Agents (new): Deploy and host your agents to Foundry-hosted infrastructure with just 2 additional lines of code
- Observability: Built-in OpenTelemetry integration for distributed tracing, monitoring, and debugging
- Declarative Agents: Define agents using YAML for faster setup and versioning
- Agent Skills: Build domain-specific knowledge bases from multiple sources — files, inline code, class libraries — for agents to discover and use
- AF Labs: Experimental packages for cutting-edge features including benchmarking, reinforcement learning, and research initiatives
- DevUI: Interactive developer UI for agent development, testing, and debugging workflows

## Basic agent (Python, verbatim)
```python
from agent_framework import Agent
from agent_framework.foundry import FoundryChatClient
from azure.identity import AzureCliCredential
agent = Agent(
    client=FoundryChatClient(credential=AzureCliCredential()),
    name="HaikuAgent",
    instructions="You are an upbeat assistant that writes beautifully.",
)
print(await agent.run("Write a haiku about Microsoft Agent Framework."))
```

## Key claim for axis 06
MAF is the AutoGen successor and formalizes the orchestration vocabulary used in 2026 production: sequential / concurrent / handoff / group chat are first-class workflow primitives. Tools are declared on the Agent at construction (e.g., the Agent class accepts `tools=[...]`). Sub-agents are wired via the handoff pattern (one agent transfers the conversation) or via workflow edges that route the parent's message bus into a subgraph node. The framework ships first-class OpenTelemetry tracing of every tool call and message hop, which is the strongest 2026 example of tool-result lineage being a built-in concern rather than an after-thought.