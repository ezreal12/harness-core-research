---
id: src-004
fetched_at: 2026-08-24T11:25:00Z
url: https://github.com/a2aproject/A2A/blob/main/docs/specification.md
canonical_url: https://raw.githubusercontent.com/a2aproject/A2A/main/docs/specification.md
source_type: documentation
title: A2A (Agent2Agent) Protocol Specification
authors: []
organization: a2aproject (Linux Foundation LF AI & Data hosted)
published_or_released: access only — spec version evolves under LF AI & Data
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Raw GitHub markdown fetched; spec sections 3.1/3.3/3.4/3.6/4.1/4.3/4.4/4.5/8/9/10/11 quoted"
---

# 원문 발췌 / 본문

**Agent Card (§4.4.1, §8)**

> A JSON metadata document published by an A2A Server, describing its identity, capabilities, skills, service endpoint, and authentication requirements.

Discovered via well-known URI: `https://{server_domain}/.well-known/agent-card.json`. Capabilities include `streaming`, `pushNotifications`, `extendedAgentCard`. Cards MAY be JWS-signed using RFC 8785 canonicalization.

**Task (§4.1.1)**

> The fundamental unit of work managed by A2A, identified by a unique ID. Tasks are stateful and progress through a defined lifecycle.

Task IDs are server-generated. Terminal states: `TASK_STATE_COMPLETED`, `TASK_STATE_FAILED`, `TASK_STATE_CANCELED`, `TASK_STATE_REJECTED`. Non-terminal interrupted states: `TASK_STATE_INPUT_REQUIRED`, `TASK_STATE_AUTH_REQUIRED`.

**Message (§4.1.4)**

> A communication turn between a client and a remote agent, having a `role` ('user' or 'agent') and containing one or more `Parts`.

> Messages SHOULD NOT be used to deliver task outputs—those belong in Artifacts.

**Part (§4.1.6)**

> The smallest unit of content within a Message or Artifact. Parts can contain text, file references, or structured data.

**Transport Protocols**

The spec defines three standard protocol bindings (Layer 3), each MUST be functionally equivalent:

- JSON-RPC (§9)
- gRPC (§10)
- HTTP+JSON/REST (§11)

All use camelCase JSON field names. Timestamps use ISO 8601 UTC format (e.g., `"2025-10-28T10:30:00.000Z"`).

**Authentication (§4.5)**

> A2A treats agents as standard enterprise applications, relying on established web security practices.

Schemes: API Key, HTTP Auth, OAuth2, OpenID Connect, Mutual TLS. Production deployments MUST use TLS 1.3+. Clients MUST verify server identity against trusted CAs.

**Streaming methods**

- Send Streaming Message (§3.1.2): Stream of `Message`, `TaskStatusUpdateEvent`, or `TaskArtifactUpdateEvent`. Stream closes at terminal state.
- Subscribe to Task (§3.1.6): Subscribe to an existing task; returns current state, then live updates.

Requires `AgentCard.capabilities.streaming: true`.

**Key Operations (§3.1)**

1. Send Message / Send Streaming Message
2. Get Task / List Tasks (cursor pagination, sorted desc by timestamp)
3. Cancel Task
4. Subscribe to Task
5. Create/Get/List/Delete Push Notification Config
6. Get Extended Agent Card (requires auth)

**Multi-Turn (§3.4)**

- `contextId`: logically groups tasks/messages—MAY be client-provided, otherwise server-generated
- `taskId`: always server-generated, unique per task
- Agents MUST reject mismatching contextId/taskId pairs

**Push Notifications (§4.3)**

Webhook delivery via HTTP POST with `StreamResponse` payload containing `task`, `message`, `statusUpdate`, or `artifactUpdate`. Requires `pushNotifications: true` capability.

**Versioning (§3.6)**

- Version: `Major.Minor` (e.g., `1.0`)
- Clients MUST send `A2A-Version` header
- Unsupported version → `VersionNotSupportedError`

**Error Codes (§3.3.2)**

Authentication (401/UNAUTHENTICATED), Authorization (403/PERMISSION_DENIED), Validation (400/INVALID_ARGUMENT), Resource (404/NOT_FOUND), System (500/INTERNAL). All errors MUST include code, message, and optional details array with `@type` keys.

# 우리 프로젝트와의 연결

> A2A는 본 프로젝트의 6개 공백 중 (1) atlas와 (6) black-box 관측에 직접 영향을 준다. `AgentCard`의 well-known URI, server-generated `taskId`, `contextId` 다중 턴 그룹화는 에이전트 간 lineage를 표준 단위로 식별하는 공통 키를 제공한다. 다만 `streaming: true` capability와 `pushNotifications` capability가 옵션인 점은 본 프로젝트가 black-box로 다중 에이전트를 관측할 때 어떤 메시지를 실제로 받았는지 보장되지 않는 한계를 시사한다 — counterfactual replay 시 동일 입력으로 재실행해도 streaming 응답이 비결정적일 수 있다.

# 추후 검증 필요

> §9/§10/§11의 정확한 JSON-RPC 메서드 명세, `Message`/`Part`의 데이터 타입 전체 셋(특히 structured data의 schema 정의)은 raw 문서로 직접 확인 필요.
