---
id: src-009
fetched_at: 2026-08-24T10:30:00Z
url: https://docs.openhands.dev/sdk/arch/events
canonical_url: https://docs.openhands.dev/sdk/arch/events
source_type: documentation
title: "OpenHands SDK — Events Architecture"
authors: []
organization: All-Hands-AI (OpenHands)
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of docs.openhands.dev/sdk/arch/events.
---

# 원문 발췌 / 본문

## Core Responsibilities

Event System의 4가지 책임:

1. **Type Safety** — Pydantic 모델로 event schema 강제
2. **LLM Integration** — event를 LLM message format으로/에서 변환
3. **Append-Only Log** — 불변 event 이력 유지
4. **Service Integration** — observer가 event stream에 반응 가능

## Event Hierarchy

`Event`(base class)와 `LLMConvertibleEvent`(`to_llm_message()` 추상 메서드) 기반 클래스 계층.

**LLM-Convertible Events** (LLM에 노출):
- `MessageEvent` — user/assistant text
- `ActionEvent` — tool calls
- `SystemPromptEvent` — initial system prompt
- `CondensationSummaryEvent` — condenser summary
- `ObservationBaseEvent` (base):
  - `ObservationEvent` — tool results
  - `UserRejectObservation` — user가 action 거부
  - `AgentErrorEvent` — agent error

**Internal Events** (LLM에 비노출):
- `ConversationStateUpdateEvent` — state updates
- `CondensationRequest` — 압축 요청
- `Condensation` — 압축 결과
- `PauseEvent` — user pause

## LLM Message Assembly

event는 파이프라인을 거쳐 LLM 메시지로 bridge됨:

1. event 리스트에서 LLMConvertibleEvents만 **filter**
2. ActionEvents를 `llm_response_id`로 **group** (parallel function calling)
3. **Convert** to Messages
4. **Output** as LLM Input

### Event Type → LLM Role Mapping

| Event Type | Source | LLM Role |
|---|---|---|
| MessageEvent (user) | user | `user` |
| MessageEvent (agent) | agent | `assistant` |
| ActionEvent | agent | `assistant` + `tool_calls` |
| ObservationEvent | environment | `tool` |
| UserRejectObservation | environment | `tool` |
| AgentErrorEvent | agent | `tool` |
| SystemPromptEvent | agent | `system` |
| CondensationSummaryEvent | environment | `user` |

### Parallel Function Calling

여러 `ActionEvent`가 같은 `llm_response_id`를 공유할 때:

1. 모든 ActionEvent를 `llm_response_id`로 group
2. 단일 Message로 결합 (multiple `tool_calls`)
3. 첫 event의 `thought`, `reasoning_content`, `thinking_blocks`만 포함
4. 이후 batch event는 thought 필드가 비어있음

## Source vs. LLM Role 구분

event는 두 가지 다른 개념을 가짐:

- **`Event.source`**: event 발생 위치 (`user`, `agent`, `environment`) — attribution
- **LLM `role`**: LLM에 어떻게 표현되는지 (`system`, `user`, `assistant`, `tool`) — formatting

두 필드는 **의도적으로 독립적**. Observation은 보통 `source="environment"` + `role="tool"`. 합성 framework 메시지는 `source="environment"` + `role="user"`일 수 있음.

> "Do not infer event origin from LLM role."

## Component Integration

- **Agent → Events**: context를 위해 history 읽음, action/message 작성
- **Conversation → Events**: event log를 소유·영속화
- **Tools → Events**: 실행 후 ObservationEvent 생성
- **Services → Events**: monitoring·visualization용 read-only observer

## Error Events 구분

**AgentErrorEvent**:
- Scope: 특정 tool call의 에러
- Source: "agent"
- LLM-visible (tool 메시지로 전송)
- 대화 계속 진행

**ConversationErrorEvent**:
- Scope: conversation-level runtime failure
- Source: 보통 "environment"
- LLM으로 전송 안 됨
- Run loop가 ERROR로 전이; `run()`은 `ConversationRunError`를 raise

## State Management

`ConversationStateUpdateEvent`가 `key`(필드명)와 `value`(직렬화된 데이터)로 state 동기화. `PauseEvent`는 user가 agent 실행을 pause 가능하게 함.

# 우리 프로젝트와의 연결

(2) lineage: 모든 LLM 입력은 event → LLMConvertibleEvent filter → group(parallel calls) → role mapping의 결정적 파이프라인 → lineage 그래프의 한 행을 결정적으로 매핑. (3) 포함/제외 이유: Internal Events(ConversationStateUpdate, CondensationRequest/Result, PauseEvent)는 LLM 입력에서 자동 제외 → “왜 제외되는가”가 코드 차원에서 명확. (4) counterfactual replay: Append-Only Log가 event history의 재실행 substrate를 제공 → 같은 event 시퀀스를 다른 LLM/agent로 재주입 가능.

# 추후 검증 필요

- `ObservationBaseEvent`가 정확히 어떤 source(event 발생 위치) 값들을 가지는지.
- `to_llm_message()` 구현이 tool 호출 직렬화에서 OpenAI/Anthropic provider별 분기를 가지는지.
- `Condensation`/`CondensationRequest` 이벤트가 실제로 LLM 입력에 들어가는지(`CondensationSummaryEvent`만 user role로 들어간다고 명시).
