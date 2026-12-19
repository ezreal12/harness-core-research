---
url: https://blog.langchain.com/langgraph-platform-ga/
title: LangGraph Platform is now Generally Available: Deploy & manage long-running, stateful Agents
fetched_at: 2026-08-31
source_type: blog
relevance: duplicate-action-prevention
authors: ["The LangChain Team"]
year: 2025
venue: LangChain Blog
---

# LangGraph Platform is now Generally Available

*Note: As of October 2025, LangGraph Platform has been re-named to "LangSmith Deployment".*

GA of LangGraph Platform — purpose-built infrastructure and management layer for deploying and scaling long-running, stateful agents. Since beta last June, nearly 400 companies have used LangGraph Platform to deploy their agents into production.

Agent deployment is the next hard hurdle for shipping reliable agents:

- **1-click deployment** to go live in minutes
- **30 API endpoints** for designing custom user experiences
- **Horizontal scaling** to handle bursty, long-running traffic
- **A persistence layer** to support memory, conversational history, and async collaboration with human-in-the-loop or multi-agent workflows
- **Native LangGraph Studio**, the agent IDE

## The challenges of agent infrastructure

1. **Many agents are long running.** Deep research agents, scheduled background agents, environment-triggered agents can take a long time to return a final output. These workflows are prone to failures mid-task, so they need durable infrastructure.
2. **Many agents rely on async collaboration.** Agents act on inputs from unpredictable events (human steering, other agents). Good infrastructure accounts for this chaos and preserves state throughout.
3. **Bursty.** Horizontally scaling infra to handle traffic spikes is challenging for tasks that run daily or on schedules.

## Visual workflows and rewind

LangGraph Studio (included as part of LangGraph Platform) helps developers visualize and debug agent workflows in real time, with detailed visibility into agent trajectories and support for branching logic and retries.

Developers can test edge cases, inspect memory/state at each step, and quickly pinpoint where things go wrong. **Instead of retrying things from scratch, built-in checkpointing and memory modules in LangGraph Platform make it easy to rewind, edit, and rerun failure points without frustration.**

This "rewind, edit, rerun" capability is the GA feature specifically aimed at preventing wasted tool calls and avoiding duplicate external effects when an LLM takes a wrong step mid-trajectory.

## Centralize agent management

LangGraph Platform gives organizations a unified view of every agent in development or production. Enterprise tier supports RBAC and workspaces to control access and sharing. Management console supports:

- Agent registry to discover available agents
- Versioned agent "assistants" in LangGraph platform
- "Remote Graphs" for distributed multi-agent architectures

## Deployment options

- **Cloud (SaaS)**: fastest to get started, fully managed; Plus plan and Enterprise plan
- **Hybrid**: SaaS control plane + self-hosted data plane; Enterprise only
- **Fully Self-Hosted**: run everything in own infrastructure; no data leaves VPC
- Developer plan self-host with 100k nodes executed/month free

## Production customer evidence

> "The future of agentic AI is multi-vendor and AI agents must be built in an ecosystem. By using LangGraph Platform to build and manage our AI agents - Experience Agents - Qualtrics is able to design, deploy, and manage complex generative AI agent workflows with efficiency, speed, and scale." — Phil McKennan, VP of Strategy and Partnerships at Qualtrics

## 이 출처가 "중복 행동 방지"와 관련된 이유

GA 발표에서 강조된 "rewind, edit, rerun failure points without frustration"은 바로 중복 행동 방지의 핵심 사례다 — LLM 에이전트가 트래잭션 중간에 잘못된 단계를 밟았을 때 처음부터 전체 trajectory를 재생하며 외부 결제·이메일·API 호출을 중복 실행하는 대신 마지막 정상 checkpoint에서 이어서 실행하는 기능을 production 형태로 제공한다는 약속이다. 30 API endpoints와 horizontal scaling은 long-running 트래잭션이 burst하게 재시도되면서 같은 외부 작업을 두 번 호출하는 위험을 시스템 차원에서 줄이는 기반이 된다.
