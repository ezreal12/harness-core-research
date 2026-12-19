---
id: src-007
fetched_at: 2026-08-24T11:42:00Z
url: https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing
canonical_url: https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing
source_type: blog
title: OpenInference vs. OpenTelemetry GenAI Conventions for Agent Tracing
authors: []
organization: Arthur AI
published_or_released: 2025 (access only)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: community
access_notes: "Arthur AI 공식 블로그 비교 글. 두 사양 차이 5개 차원 발췌."
---

# 원문 발췌 / 본문

## 속성 네이밍

- **OTEL GenAI**: `gen_ai.*` 네임스페이스로 모델 요청·응답·토큰 사용량 커버. 컨벤션 확장 중이지만 LLM 특화 세부 항목은 부족.
- **OpenInference**: 프롬프트·응답을 "system, user, assistant, tool 등 명시적 메시지 타입"으로 기록. 토큰·비용·모델 파라미터 메타데이터 포함.

## Span 구조

- **OTEL GenAI**: "작업 타입 간 차별이 적어" 에이전트 구조가 "generic span으로 collapse되어 해석이 필요". retrieval 로직이 generic span 타입 아래로 들어가 구조 부족.
- **OpenInference**: "LLM, TOOL, AGENT, CHAIN, RETRIEVER 등 span 타입 구분", 메시지·문서·도구·도구 호출의 하위 타입 존재. "retrieval과 reranking span에 일차 클래스 지원, 명시적 문서 타입".

## 평가·다운스트림 지원

- **OTEL GenAI**: 비-LLM 관측 전반에 OTel 생태계 성숙도 활용. LLM 특화 eval 지원은 본문 미언급.
- **OpenInference**: 구조화된 트레이스가 "추가 plumbing 없이 평가·실험·거버넌스 뷰로 직접 흐른다". "환각 포착, 새 프롬프트 버전으로 production 실패 replay, 컴플라이언스 팀 가시성의 기반" 역할.

## 자동 인스트루먼테이션 커버리지

- **OTEL GenAI**: 커뮤니티 확장으로 커버리지 증가 중, 현재는 좁음.
- **OpenInference**: 기본 제공 — "LangChain, LlamaIndex, OpenAI, Google ADK, Mastra, AWS Strands, CrewAI".

## 어떤 것이 에이전트 트레이싱에 더 적합?

- **OTEL GenAI 선택**: 비-LLM 서비스 포함 광범위 스택 표준화, "커뮤니티 디폴트 궤도에 베팅", retrieval/도구 사용이 비교적 단순한 경우.
- **OpenInference 선택**: "프로덕션 에이전트를 지금 구축", RAG-heavy workload, "전체 프롬프트·응답 캡처 + 일차 클래스 retrieval span + 세분화된 span 타입" 필요 시.

양쪽 모두 OpenTelemetry 위에서 동작 — "어느 쪽이든 portable 유지", "한 번 트레이스 발행하고 호환 백엔드 자유 선택".

Arthur는 "프로덕션 에이전트 workload에 OpenInference를 선택" — 표현력 때문에.

## Caveat
- OTEL GenAI는 "빠르게 따라잡고 있고", 커뮤니티 백킹으로 생태계 디폴트가 되는 방향 — 현재 갭은 시간이 지나면 좁아질 수 있음.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측·(2) lineage에 직접 매핑. 두 사양 모두 OTLP 호환이라는 점은 우리 atlas가 한 백엔드로 흡수 가능하다는 핵심 근거. OpenInference의 LLM/TOOL/AGENT/CHAIN/RETRIEVER/RERANKER 분류는 (2) lineage 노드 타입에 직접 재사용 가능. 평가 span은 (5) 다중 메트릭 측정의 자동화 단서.

# 추후 검증 필요

- 두 사양을 동시에 emit하는 이중 계측 패턴이 가능한지(예: OpenInference span에 gen_ai.* 동시 채움) 코드 단 확인.
- 양쪽 다를 때 백엔드(Grafana/Tempo/Jaeger/Phoenix)의 검색·필터 UX가 다른지 비교.
