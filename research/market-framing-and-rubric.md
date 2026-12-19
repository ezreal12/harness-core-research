# 공통 하네스 연구: 경쟁 범위와 증거 기준

확인일: 2026-08-23

## 1. 이 연구의 경쟁 범위

이 프로젝트의 비교 대상은 고객용 AI 제품이 아니라 다음 수평 기반이다.

- agent runtime과 orchestration
- context·memory·tool management
- observability, replay와 eval
- security, identity, MCP gateway와 sandbox
- managed agent platform과 cloud deployment

비교 목적은 경쟁사를 많이 나열하는 것이 아니라, 직접 구축할 연구 공백과 연동할 성숙한 building block을 구분하는 데 있다.

## 2. 성숙도와 증거

| 단계 | 의미 | 충분한 증거 |
|---|---|---|
| R0 | 개념 | 제안·에세이 |
| R1 | 연구 | 논문·재현 자료 |
| R2 | 구현 | OSS·SDK·데모 |
| R3 | 제한 배포 | preview·beta |
| R4 | 일반 배포 | 일반 가입·설치 |
| R5 | 유료 상용 | 가격·계약·결제 경로 |
| R6 | 검증된 확장 | 반복 매출·유지율의 신뢰할 자료 |

핵심 판단은 공식 문서, 표준 원문, 논문 원문, 공개 저장소와 규제 자료를 우선한다. 가격 또는 기능 페이지는 기능의 존재를 보여줄 뿐, 성능·수요·수익성을 증명하지 않는다.

## 3. 이미 성숙한 영역

다음은 직접 재구현보다 연동·비교가 우선인 영역이다.

- managed runtime, tool calling, session state와 deployment
- provider prompt caching과 model fallback
- 일반 trace 수집·저장·UI
- 일반 memory store와 vector retrieval
- TLS, KMS, OAuth, secret manager와 sandbox
- 일반 DLP·AI gateway·MCP gateway

Microsoft Agent Framework·Foundry, AWS AgentCore, LangSmith, OpenAI Agents SDK, Google ADK 등은 runtime, tool, memory, tracing, evaluation 또는 deployment를 이미 제공한다. 따라서 이 기능을 한데 묶는 것만으로는 공통 연구 차별성이 되지 않는다.

## 4. 연구 공백 후보

- context selection·exclusion·transformation의 lineage
- context segment 단위 counterfactual replay
- typed invariant 보존과 cache-break 원인 분석
- content value를 다루는 privacy-preserving telemetry
- provenance·sensitivity·allowed sink가 하네스 경계를 넘을 때의 보존
- task-scoped capability와 실행 전 policy·approval의 재현 평가

## 5. 연구 결과의 채택 기준

- 복수 하네스에서 독립적으로 재현된다.
- 기존 서비스의 설정만으로 해결되지 않는다.
- quality, safety, cost 중 하나 이상을 측정 가능하게 개선한다.
- 원문 민감정보를 새로 수집하지 않는다.
- adapter와 canonical schema가 특정 runtime 내부 타입에 묶이지 않는다.
