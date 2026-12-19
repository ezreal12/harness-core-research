---
id: src-002
fetched_at: 2026-08-24T11:15:00Z
url: https://docs.helicone.ai/features/sessions
canonical_url: https://docs.helicone.ai/features/sessions
source_type: documentation
title: Helicone Sessions — Hierarchical Trace Headers for AI Agent Workflows
authors: []
organization: Helicone
published_or_released: 2025 (access only)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Helicone 공식 문서 발췌. 헤더 3종과 계층 경로 규칙 발췌."
---

# 원문 발췌 / 본문

## 목적
관련 요청(LLM 호출, 벡터 DB 쿼리, 도구 호출)을 그룹화하여 AI 에이전트 워크플로 전체를 단일 뷰에서 추적.

## 세 가지 필수 헤더

| Header | 목적 | 예시 |
|--------|------|------|
| `Helicone-Session-Id` | 관련 요청 그룹화 고유 식별자 | UUID `550e8400-e29b-41d4-a716-446655440000` |
| `Helicone-Session-Path` | `/` 구분 계층 추적 경로 | `/parent/child/grandchild` |
| `Helicone-Session-Name` | 유사 워크플로 필터링용 사람용 라벨 | `"Customer Support"`, `"Trip Planning Agent"` |

## 계층적 트레이싱 규칙
- `/`로 시작
- 레벨은 `/`로 구분
- 시간순이 아닌 **기능별** 그룹화

## 계층 예시

```
/conversation
/conversation/question_1
/conversation/answer_1
/conversation/followup/clarify
```

## 설계 패턴
- Workflow: `/task/research/web_search`
- Conversation: `/session/question_1`
- Pipeline: `/process/extract/transform/load`

## Session ID 베스트 프랙티스

```typescript
// OK - 대화별 고유
const sessionId = randomUUID();

// NG - 사용자 간 동일 ID 재사용
const sessionId = "chat_session";
```

## 다단계 워크플로 트레이싱

Session은 다음을 모두 그룹화:
- LLM 호출 (OpenAI, Anthropic 등)
- 벡터 DB 쿼리 (임베딩, 유사도 검색)
- 도구 호출 (함수 실행, API 호출)

## 코드 생성 어시스턴트 예시
1. 초기 요청 → `/request`
2. 검증 → `/request/validation`
3. TypeScript 변환 → `/request/validation/typescript`

3단계 모두 동일 Session-Id/Name 공유, Path만 깊어짐.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (2) lineage와 (6) 블랙박스 관측에 직접 매핑. Session-Id + Session-Path 헤더 규약은 다양한 OSS/제품 SDK 출력 트레이스를 동일 스키마로 합치는 atlas의 1차 키가 될 수 있음. Path의 "기능별 그룹화" 규칙은 우리 atlas의 lineage 노드 정의에 참고.

# 추후 검증 필요

- Header 3종이 OTel context propagation 규약과 양립하는지(W3C traceparent 등) 별도 확인.
- Session-Id를 traceparent trace-id와 어떻게 매핑하는지 코드 단 확인.
