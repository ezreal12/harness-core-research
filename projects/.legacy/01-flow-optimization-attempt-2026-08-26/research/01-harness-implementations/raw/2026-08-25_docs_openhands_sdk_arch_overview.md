# OpenHands Software Agent SDK — Architecture overview

- URL: https://docs.openhands.dev/sdk/arch/overview
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025
- license: MIT (OpenHands)
- axis: 01-harness-implementations

## Key claims

OpenHands SDK is organized into four Python packages:

| Package | Role |
|---|---|
| `openhands.sdk` | Core agent framework + base workspace classes |
| `openhands.tools` | Pre-built tools (bash, file editing, etc.) |
| `openhands.workspace` | Extended workspace implementations (Docker, remote) |
| `openhands.agent_server` | Multi-user API server |

**SDK core components** (verbatim from docs):
- **Agent**: Implements the reasoning-action loop.
- **Conversation**: Manages conversation state and lifecycle.
- **LLM**: Provider-agnostic language model interface with retry and telemetry.
- **Tool System**: Typed base class definitions for action, observation, tool, and executor; includes MCP integration.
- **Events**: Typed event framework (e.g., action, observation, user messages, state update, etc.).
- **Workspace**: Base classes (`Workspace`, `LocalWorkspace`, `RemoteWorkspace`).
- **Skill**: Reusable user-defined prompts with trigger-based activation.
- **Condenser**: Conversation history compression for token management.
- **Security**: Action risk assessment and validation before execution.

## Architecture significance

- **Events as first-class**: not raw message lists — every action, observation, user message, and state update is a typed event. This is the cleanest separation of event types documented in any of the studied harnesses.
- **Skill** component: "reusable user-defined prompts with trigger-based activation" — this is the LAZY-LOAD skill pattern (analogous to Claude Code Skills).
- **Condenser** component: "conversation history compression for token management" — axis 04 built-in.
- **Security**: action risk assessment *before* execution — a hook-style layer.
- **Workspace abstraction**: same agent code runs in Local / Docker / Remote via the same Agent interface — the harness's context is independent of execution environment.

## Notable for axis 01

- The **Event stream** is the canonical example of an event-driven message model. Comparable to Claude Code's hooks but with explicit type taxonomy.
- **Skill with trigger-based activation** = the lazy system-prompt pattern.
- **Condenser** = explicit, pluggable compaction module (axis 04).
- **Security** pre-execution check = deterministic gating layer, similar to Claude Code's Stop hooks.

This page is **the most architecturally explicit** of all the harnesses studied. Should be a primary reference for axis 01 / 02 / 04 / 06 / 11.