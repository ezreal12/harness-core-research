---
id: src-009
fetched_at: 2026-08-24T11:15:00Z
url: https://openai.github.io/openai-agents-python/sessions/
canonical_url: https://openai.github.io/openai-agents-python/sessions/
source_type: documentation
title: "Sessions | OpenAI Agents SDK"
authors: ["OpenAI"]
organization: OpenAI
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 OpenAI Agents SDK 문서. Session 프로토콜과 OpenAIResponsesCompactionSession의 모드(previous_response_id/input/auto) 상세 포함."
---

# 원문 발췌 / 본문

## Session 메모리 기본 동작
OpenAI Agents SDK는 **built-in session memory**를 제공해 여러 agent run에 걸친 대화 히스토리를 자동 유지. `.to_input_list()` 수동 관리 불필요. Session은 특정 session ID에 대한 대화 히스토리를 저장.

**작동 방식**:
1. 각 run 전: runner가 session의 대화 히스토리를 자동 검색해 input items 앞에 추가.
2. 각 run 후: run 중 생성된 모든 새 item 자동 저장.
3. 컨텍스트 보존: 동일 session으로 후속 run 시 전체 대화 히스토리 포함.

**중요 제약**: session은 같은 run에서 `conversation_id`, `previous_response_id`, `auto_previous_response_id`와 결합 불가. 한 메커니즘 선택.

## History와 New Input 병합 제어
기본 모델 입력: **session history + new turn input**.
`RunConfig.session_input_callback`으로 커스터마이즈:

```python
def keep_recent_history(history, new_input):
    return history[-10:] + new_input
```

콜백은 안전하게 변경 가능한 copy를 받음. SDK는 새 turn에 속하는 item만 persist — history 재정렬/필터링이 옛 item 재저장 유발 안 함.

## History 검색 제한
`RunConfig.session_settings`의 `SessionSettings(limit=N)`로 가장 최근 N개만 검색. 기본 None.

## 메모리 연산
- `get_items()` — 모든 item 조회
- `add_items(new_items)` — 새 item 추가
- `pop_item()` — 가장 최근 item 제거·반환 (수정·undo 용도)
- `clear_session()` — 모든 item 삭제

## 내장 Session 구현

| Session Type | Best For | Notes |
|---|---|---|
| `SQLiteSession` | 로컬 dev·간단 앱 | 내장, 경량, file-backed·in-memory |
| `AsyncSQLiteSession` | Async SQLite | aiosqlite extension backend |
| `RedisSession` | worker/service 간 공유 메모리 | 저지연 분산 |
| `SQLAlchemySession` | 기존 DB production | SQLAlchemy-지원 DB |
| `MongoDBSession` | MongoDB 앱·다중 process 저장 | async pymongo, atomic sequence counter |
| `DaprSession` | cloud-native, Dapr sidecar | 다중 state store, TTL, 일관성 제어 |
| `OpenAIConversationsSession` | server-managed 저장 | OpenAI Conversations API 백엔드 |
| `OpenAIResponsesCompactionSession` | 자동 압축 긴 대화 | 다른 backend의 wrapper |
| `AdvancedSQLiteSession` | SQLite + branching/analytics | 무거운 기능 set |
| `EncryptedSession` | 다른 session 위 암호화 + TTL | wrapper |

## OpenAI Responses Compaction Sessions
`OpenAIResponsesCompactionSession`은 `responses.compact`로 저장된 히스토리를 압축. underlying session을 wrap하며 `should_trigger_compaction`으로 매 turn 후 자동 압축 가능. `OpenAIConversationsSession`은 wrap 금지.

```python
from agents.memory import OpenAIResponsesCompactionSession
underlying = SQLiteSession("conversation_123")
session = OpenAIResponsesCompactionSession(
    session_id="conversation_123",
    underlying_session=underlying,
)
```

**모드**:
- `compaction_mode="previous_response_id"` — Responses API response ID 사용, chain 사용 가능 동안 최선
- `compaction_mode="input"` — 현재 session item에서 재구성
- Default `"auto"` — 사용 가능한 가장 안전한 옵션 선택

`ModelSettings(store=False)`로 agent run 시 기본 `"auto"` 모드는 input-based compaction으로 fallback.

### Auto-Compaction and Streaming
자동 압축 실행 시 SDK는 `Runner.run(...)` 반환 또는 스트림 event iterator close 전에 대기. Compaction usage가 해당 run의 `Usage` 합계에 기여. 이후 수동 `run_compaction()`은 enclosing run context 없음.

`run_compaction()`은 clear-and-rewrite를 recoverable replacement로 처리. underlying history 변경 후 replacement 실패 시 wrapper가 이전 history 복원 시도. Wrapper는 `add_items()`, `pop_item()`, `clear_session()`을 locked phase로 직렬화하지만 원격 요청 중에 mutation이 완료되면 overwrite될 수 있음. 동시 wrapper mutation 없이 turn 간 수동 compaction 실행.

저지연 streaming을 위해 자동 compaction 비활성화:

```python
session = OpenAIResponsesCompactionSession(
    session_id="conversation_123",
    underlying_session=underlying,
    should_trigger_compaction=lambda _: False,
)
```

## Custom Session 구현
`SessionABC` 상속 없이 `Session` 프로토콜 구현 — `session_id`, `session_settings`, 4개 history 메서드 정의. `wrapper` 키워드 호환 파라미터를 4개 history 메서드에 추가하면 active `RunContextWrapper` 수신 가능.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md 첫 번째 행(OpenAI compaction)의 SDK 측면 정밀 reference. 특히 우리 atlas가 OSS·폐쇄형을 비교할 때 **Session 구현이 9가지(또는 10가지)**로 제공된다는 사실 — SQLite, Redis, SQLAlchemy, MongoDB, Dapr, OpenAI Conversations, OpenAI Compaction, AdvancedSQLite, Encrypted — atlas의 "어디서 무엇이 가능한가" 분기를 풍부하게 만든다. `OpenAIResponsesCompactionSession`의 `previous_response_id` vs `input` 두 모드는 우리 lineage 추적에서 "어느 compaction이 일어났는가"를 외부에서 단언하기 어렵다는 사각지대를 다시 한번 보여준다. `should_trigger_compaction=lambda _: False`로 자동 compaction 끄고 수동 compaction을 turn 사이에 강제하라는 패턴은 우리 평가에서 "compaction이 답 품질에 미치는 영향"을 통제 실험으로 분리할 수 있는 베이스라인.

# 추후 검증 필요

- 각 Session backend의 latency·throughput 비교 정량 데이터 부재 — 별도 벤치마크 필요.
- `compaction_mode="auto"`의 "가장 안전한 옵션" 선택 알고리즘이 코드에 어떻게 정의되어 있는지 — agents SDK source 직접 확인 필요.
- `wrapper` keyword 인자가 generic `**kwargs`로 만족되지 않는 이유 — Python 프로토콜 디자인 검증 필요.
