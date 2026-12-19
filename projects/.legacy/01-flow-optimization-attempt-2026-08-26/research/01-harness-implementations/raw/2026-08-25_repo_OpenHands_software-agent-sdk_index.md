# OpenHands Software Agent SDK — Repository

- URL: https://github.com/OpenHands/software-agent-sdk
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2025
- license: MIT
- axis: 01-harness-implementations

## Summary

The OpenHands Software Agent SDK is "A clean, modular SDK for building AI agents with OpenHands V1." Distinct from the `OpenHands/OpenHands` repo (which is Agent Canvas / UI). The SDK repo owns agents, tools, conversations, workspaces, events, and the REST/WebSocket API.

## Architecture signals

- Repository boundaries (verbatim from README):
  - **Software Agent SDK**: canonical Python SDK and Agent Server implementation. Owns agents, tools, conversations, workspaces, events, and the REST/WebSocket API.
  - **`OpenHands/typescript-client`**: mirrors the API for browser-compatible clients.
  - **`OpenHands/OpenHands`**: Agent Canvas — consumes SDK.
  - **`OpenHands/automation`**: scheduling, webhooks, run history, dispatching.
- Sub-packages: `openhands-sdk`, `openhands-tools`, `openhands-workspace`, `openhands-agent-server`.
- Tech report available: arXiv 2511.03690.
- Skills marketplace: `OpenHands/extensions` — `uv`, `deno` skills available out of the box; agents can pick up markers like `uv.lock` etc.

## Notable for axis 01

- The SDK makes the **canonical separation** between message semantics (events) and execution environment (workspace). This is the cleanest layered architecture among OSS harnesses.
- `AgentContext(load_public_skills=True)` controls whether skills load → lazy activation.
- The arXiv paper should be the primary scholarly source for axis 01.

## Scale
1.0k stars, 451 forks, 2,230 commits.