---
id: src-005
fetched_at: 2026-08-24T11:35:00Z
url: https://opentelemetry.io/docs/specs/semconv/registry/attributes/mcp/
canonical_url: https://opentelemetry.io/docs/specs/semconv/registry/attributes/mcp/
source_type: documentation
title: MCP (Model Context Protocol) Semantic Conventions — OTel Registry
authors: []
organization: OpenTelemetry / CNCF
published_or_released: 2025 (deprecated, moved to semantic-conventions-genai)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "공식 레지스트리 페이지. mcp.* 속성 4종 + well-known method 22종 발췌."
---

# 원문 발췌 / 본문

> 모든 `mcp.*` 속성은 Deprecated로 표시되어 OpenTelemetry GenAI semantic conventions 저장소로 이동됨.

## 속성 표

| Attribute | Type | Stability | 예시 값 |
|---|---|---|---|
| `mcp.method.name` | string | Deprecated | `notifications/cancelled`; `initialize`; `notifications/initialized` |
| `mcp.protocol.version` | string | Deprecated | `2025-06-18` |
| `mcp.resource.uri` | string | Deprecated | `postgres://database/customers/schema`; `file:///home/user/documents/report.pdf` |
| `mcp.session.id` | string | Deprecated | `191c4850af6c49e08843a3f6c80e5046` |

## 정의

- **`mcp.method.name`** — "요청 또는 알림 메서드 이름"
- **`mcp.protocol.version`** — "사용된 Model Context Protocol 버전"
- **`mcp.resource.uri`** — "리소스 URI 값". `resources/read`, `resources/subscribe`, `resources/unsubscribe`, `notifications/resources/updated`에 적용
- **`mcp.session.id`** — "MCP 세션 식별"

## `mcp.method.name` Well-Known Values

### Request Methods

| Value | 설명 |
|---|---|
| `completion/complete` | 프롬프트 완성 요청 |
| `elicitation/create` | 서버가 클라이언트를 통해 사용자 추가 정보 요청 |
| `initialize` | MCP 클라이언트 초기화 요청 |
| `logging/setLevel` | 로깅 레벨 설정 요청 |
| `ping` | 상대방 생존 확인 |
| `prompts/get` | 프롬프트 조회 |
| `prompts/list` | 서버 프롬프트 목록 |
| `resources/list` | 서버 리소스 목록 |
| `resources/read` | 리소스 읽기 |
| `resources/subscribe` | 리소스 구독 |
| `resources/templates/list` | 리소스 템플릿 목록 |
| `resources/unsubscribe` | 리소스 구독 해제 |
| `roots/list` | 루트 목록 |
| `sampling/createMessage` | 샘플링 메시지 생성 |
| `tools/call` | 도구 호출 |
| `tools/list` | 서버 도구 목록 |

### Notifications

| Value | 설명 |
|---|---|
| `notifications/cancelled` | 이전 요청 취소 알림 |
| `notifications/initialized` | 클라이언트 초기화 완료 알림 |
| `notifications/message` | 메시지 수신 알림 |
| `notifications/progress` | 장기 실행 작업 진행 알림 |
| `notifications/prompts/list_changed` | 프롬프트 목록 변경 알림 |
| `notifications/resources/list_changed` | 리소스 목록 변경 알림 |
| `notifications/resources/updated` | 리소스 업데이트 알림 |
| `notifications/roots/list_changed` | 루트 목록 변경 알림 |
| `notifications/tools/list_changed` | 도구 목록 변경 알림 |

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측·(2) lineage에 1차 매핑. `mcp.method.name`의 `tools/call`/`tools/list`/`resources/read` 워크넘은 counterfactual replay에서 도구 호출을 동일 입력으로 재생 시 어떤 RPC가 트리거되는지 식별. `mcp.session.id`는 세션 단위 lineage 노드 키로 활용.

# 추후 검증 필요

- 본 페이지 Deprecated 표기 — 실제 최신 정의는 `open-telemetry/semantic-conventions-genai`의 model/mcp/*.yaml로 확인.
- W3C traceparent가 MCP `_meta` 필드에 어떻게 매핑되는지 별도 검증 필요.
