# All-Hands-AI/OpenHands — GitHub Repository

- URL: https://github.com/All-Hands-AI/OpenHands
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: MIT (LICENSE file present)
- axis: 01-harness-implementations

## Summary

OpenHands (rebranded from "OpenDevin") is a self-hosted developer control center for coding agents. Per README, it positions itself as "Agent Canvas" — a UI shell that can run OpenHands, Claude Code, Codex, Gemini, or any ACP-compatible agent across local, remote, and cloud backends.

Important architectural separation:

| Repository | Responsibility |
|---|---|
| `OpenHands/OpenHands` | Agent Canvas frontend, control center, backend selection, local-stack orchestration |
| `OpenHands/software-agent-sdk` | Python SDK, Agent Server, agents, tools, conversations, workspaces, events, canonical server API |
| `OpenHands/typescript-client` | Browser-compatible TypeScript client for the Agent Server API |
| `OpenHands/automation` | Automation definitions, scheduling, webhooks, run history, dispatching |

The Agent Server is the REST API and the canonical owner of the conversation / event model. This is significant for axis 01 because events are an explicit first-class concept (vs raw message list).

## Architecture observations

- Multi-agent orchestration via Agent Client Protocol (ACP) — third-party agents like Claude Code plug in via ACP.
- Events are modeled in the SDK — every conversation produces a structured event stream.
- Tool calls, sub-agent invocations, and LLM responses are events in this stream.
- Containerized isolation by default (Docker sandbox option); "no sandbox" option exists for trusted environments.

## Scale
85.1k stars, 11.1k forks, 8,100 commits.

## Relevant raw paths inside repo
- `openhands/agent_server/` — REST API for running multiple agents.
- `docs/` and `docs/architecture.md` — likely contain explicit prompt composition docs.

## Notes for axis 01

The README confirms the multi-agent/event-driven model. Next fetch should target:
1. `docs/architecture.md` for prompt layering details.
2. The Python SDK README (separate repo) to see how system prompt / tool spec is composed.