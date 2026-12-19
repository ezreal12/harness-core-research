---
url: https://aws.amazon.com/blogs/opensource/introducing-strands-agents-an-open-source-ai-agents-sdk/
title: Introducing Strands Agents, an Open Source AI Agents SDK
fetched_at: 2026-08-31
source_type: blog
relevance: parallel-scheduling
authors: ["Clare Liguori (AWS)"]
year: 2025
venue: AWS Open Source Blog
---

# Introducing Strands Agents, an Open Source AI Agents SDK

Strands Agents — open-source SDK taking a model-driven approach to building and running AI agents in just a few lines of code. Multiple teams at AWS already use Strands for their AI agents in production, including **Amazon Q Developer, AWS Glue, and VPC Reachability Analyzer**.

The simplest definition of an agent is a combination of three things: **a model, tools, and a prompt**. The agent uses these three components to complete a task, often autonomously.

Strands joins an open community — Accenture, Anthropic, Langfuse, mem0.ai, Meta, PwC, Ragas.io, Tavily. Anthropic already contributed support for using models through the Anthropic API, Meta contributed support for Llama models through Llama API.

## Building agents with Strands

```python
from strands import Agent
from strands.tools.mcp import MCPClient
from strands_tools import http_request
from mcp import stdio_client, StdioServerParameters

domain_name_tools = MCPClient(lambda: stdio_client(
    StdioServerParameters(command="uvx", args=["fastdomaincheck-mcp-server"])
))
github_tools = [http_request]

with domain_name_tools:
    tools = domain_name_tools.list_tools_sync() + github_tools
    naming_agent = Agent(
        system_prompt=NAMING_SYSTEM_PROMPT,
        tools=tools
    )
    naming_agent("I need to name an open source project for building AI agents.")
```

## Core concepts

In each loop, Strands invokes the LLM with the prompt and agent context, along with a description of the agent's tools. The LLM can choose to respond in natural language, plan out steps, reflect on previous steps, and/or select one or more tools to use. When the LLM selects a tool, Strands takes care of executing the tool and providing the result back to the LLM.

### Key pre-built tools

- **Retrieve tool**: semantic search using Amazon Bedrock Knowledge Bases. One internal AWS agent has over **6,000 tools** to select from; instead of describing all 6,000 to the model, the agent uses semantic search to find the most relevant tools for the current task and describes only those to the model. *"You can implement this pattern by storing many tool descriptions in a knowledge base and letting the model use the retrieve tool to retrieve a subset of relevant tools for the current task."*
- **Thinking tool**: prompts the model to do deep analytical thinking through multiple cycles.
- **Multi-agent tools like the workflow, graph, and swarm tools**: "For complex tasks, Strands can orchestrate across multiple agents in a variety of multi-agent collaboration patterns. By modeling sub-agents and multi-agent collaboration as tools, the model-driven approach enables the model to reason about if and when a task requires a defined workflow, graph, or swarm of sub-agents. **Strands support for the Agent2Agent (A2A) protocol for multi-agent applications is coming soon.**"

## Deploy Strands Agents in production

Four production architectures with Strands:

1. **Entirely local** in a user's environment through a client application.
2. **Agent and tools deployed behind an API** in production (Lambda, Fargate, EC2).
3. **Run tools in isolated backend environment**: agent invokes tools via API, tools run in Lambda while agent runs in Fargate container.
4. **Return-of-control pattern**: client responsible for running tools. Mix of backend-hosted tools and client-side tools.

Regardless of architecture, observability of agents is important. Strands uses **OpenTelemetry (OTEL)** to emit telemetry data to any OTEL-compatible backend. Strands' support for distributed tracing tracks requests through different components.

## 이 출처가 "병렬 실행과 일정 관리"와 관련된 이유

Strands Agents의 가장 중요한 schedule 관련 설계는 (1) 6,000개 이상 tool을 모두 LLM에 노출하지 않고 retrieve tool로 relevant subset만 골라 노출하는 점, (2) multi-agent tools를 workflow/graph/swarm 패턴으로 모델 자신이 언제 위임할지 reasoning하게 만든 점, (3) A2A 프로토콜로 cross-agent 통신을 지원할 계획이라는 점이다. 이는 LLM 에이전트의 fan-out/병렬 실행을 다음 두 축으로 정리한다 — (a) 단일 에이전트의 tool 선택과 실행 일정, (b) 다중 에이전트 간의 작업 위임 일정. retrieve 패턴은 fan-out 후보의 일정화를 의미하고, swarm/graph 패턴은 에이전트 차원의 병렬/직렬 조정을 의미한다.
