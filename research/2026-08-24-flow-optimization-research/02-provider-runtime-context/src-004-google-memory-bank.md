---
id: src-004
fetched_at: 2026-08-24T10:45:00Z
url: https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank
canonical_url: https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank
source_type: documentation
title: "Agent Platform Memory Bank"
authors: ["Google Cloud"]
organization: Google Cloud
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 Google Cloud 문서. Vertex AI가 Gemini Enterprise Agent Platform으로 리브랜드된 후 작성. WebFetch로 본문 발췌 성공."
---

# 원문 발췌 / 본문

Agent Platform Memory Bank는 사용자와 에이전트 간 대화에서 장기 메모리를 동적으로 생성한다. 이 메모리는 여러 세션에 걸쳐 지속되어 개인화되고 컨텍스트 인지적 응답을 가능하게 한다.

## 핵심 기능

**메모리 생성 (LLM 기반)**:
- **Memory extraction**: 소스 데이터에서 의미 있는 정보 추출
- **Memory consolidation**: 새 정보를 기존 메모리와 병합, 진화 허용
- **Asynchronous generation**: 백그라운드 실행
- **Continuous event ingestion**: 설정 가능한 batching으로 대화 이벤트 스트리밍
- **Customizable extraction**: 토픽·few-shot 예시로 커스터마이즈
- **Multimodal understanding**: 비텍스트 콘텐츠 이해

**관리형 저장·검색**:
- 신원 간 데이터 격리(scope 기반)
- 다중 환경에서 접근 가능한 영속 저장
- 특정 신원으로 스코프된 similarity search
- TTL 설정으로 자동 만료
- 시간 경과에 따른 변환을 점검하는 메모리 개정
- IAM 조건을 통한 제한적 권한

**에이전트 통합**:
- `VertexAiMemoryBankService`를 통한 네이티브 ADK 통합
- 다른 프레임워크는 Memory Bank 코드를 도구/콜백으로 wrap 가능

## 구조화된 데이터 모델
각 메모리는 독립적이고 self-contained인 정보 조각이며, scope(agent_name, user)와 fact를 가짐:

```json
{
  "name": "projects/.../locations/.../reasoningEngines/.../memories/...",
  "scope": {
    "agent_name": "My agent",
    "user": "my user ID"
  },
  "fact": "I use Memory Bank to manage my memories."
}
```

## 일반적 워크플로우
1. **`CreateSession`** — 사용자에 스코프된 대화 시작
2. **`AppendEvent`** — 사용자 메시지, 에이전트 응답, 도구 액션 업로드
3. **`ListEvents`** — 에이전트가 대화 히스토리 검색
4. **`GenerateMemories`** 또는 **`CreateMemory`** — 주기적으로 fact 추출 또는 직접 작성 (memory-as-a-tool)
5. **`RetrieveMemories`** — 모든 메모리 fetch 또는 similarity search로 가장 관련 있는 것 검색 후 프롬프트에 주입

## 사용 사례
- **장기 개인화** — 예: 고객 서비스 에이전트가 과거 티켓·선호 기억
- **LLM 기반 지식 추출** — 예: 리서치 에이전트가 논문에서 발견 사항 통합
- **동적·진화 컨텍스트** — 정적 RAG와 달리 새 정보 도착에 따라 업데이트되는 지식

## Session Memory와의 차이
Session memory는 단일 대화(chronological `SessionEvents`)에 한정, 단명, 단일 상호작용에 스코프. Memory Bank은 장기, 신원 스코프, 다중 세션 통합, similarity 검색 지원, 메모리 통합을 통한 진화.

## 거버넌스·보안
Memory Bank은 Generative AI Service Specific Terms 적용. 주요 고려사항:

**Prompt injection / memory poisoning 위험** — 저장된 거짓 정보가 나중에 행동에 사용될 수 있음. 완화책: Model Armor, 적대적 red teaming, 민감 액션의 샌드박스 실행.

**데이터 레지던시** — regional location 선택(예: `eu`, `us`)으로 at-rest 데이터 결정. ML 처리는 regional 모델 사용 불가 시 글로벌 Gemini endpoint로 fallback할 수 있음.

**국가 간 오염 방지**:
- 관할권별 전용 regional 에이전트 신원/서비스 계정
- 전문화된 최소 권한 역할 (`roles/aiplatform.memoryViewer`, `roles/aiplatform.memoryEditor`)
- `gcp.resourceLocations` 제약을 사용한 조직 정책

## Quickstarts
- [Memory Bank API quickstart](https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank/api-quickstart) — 직접 REST API 호출
- [Quickstart with Agent Development Kit](https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank/adk-quickstart) — ADK 오케스트레이션

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 "관리형 하네스 최적화" 영역과 직접 매핑. Memory Bank은 메모리 통합(memory consolidation)·scope 기반 격리·TTL·IAM 조건을 결합한 "관리형 장기 메모리"의 대표 사례다. 우리 평가에서 "다중 메트릭+노출" 공백을 다룰 때, Memory Bank의 prompt injection/memory poisoning 위험 명시와 그 완화책(Model Armor, 적대적 red teaming, 샌드박스 실행)은 민감정보 노출 평가의 기준선이 된다. 또한 `RetrieveMemories`가 similarity search 기반이라 "이 컨텍스트 조각이 왜 모델 입력에 들어갔는가"의 lineage를 단언하기 어려운 경우가 많아, atlas의 lineage 추적 공백에 대한 반증 사�로 인용된다.

# 추후 검증 필요

- Memory consolidation 알고리즘이 어떻게 충돌하는 fact를 merge·해결하는지 구체적 알고리즘 명세 부재 — 추가 백서/논문 확인 필요.
- "Asynchronous generation"이 이벤트 ingest 후 어떤 지연 분포로 동작하는지 정량 데이터 부재.
- ADK 통합 외 LangChain/LlamaIndex 같은 다른 프레임워크의 wrap 예시가 어떻게 구성되는지 확인 필요.
