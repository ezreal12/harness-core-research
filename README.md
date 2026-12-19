# 하네스 공통 연구

## 이 프로젝트의 범위

이 디렉터리는 여러 LLM 에이전트 하네스에 공통으로 적용될 수 있는 기술을 연구하는 독립 연구 프로젝트다. 목표는 고객용 AI 앱, 고객별 UI 또는 특정 직군 제품을 만드는 것이 아니다.

연구 대상은 모델 호출을 둘러싼 공통 운영 계층이다.

- 컨텍스트·프롬프트·도구·메모리의 선택과 변환
- 토큰, 캐시, 비용, 지연과 도구 스키마 비용
- trace, replay, 평가와 회귀 테스트
- provenance, 개인정보 제거, 키 관리와 감사
- 최소 권한, 승인, sandbox와 복구
- 서로 다른 하네스·모델·공급자에서의 이식성

## 연구 목표

우리는 범용 runtime, 일반 trace UI, 모델 router, prompt cache 또는 memory DB를 새로 만드는 프로젝트가 아니다. 기존 제품과 표준을 활용하고, 다음처럼 아직 검증이 약한 공통 문제를 연구한다.

1. 모델이 어떤 컨텍스트를 왜 받았는지 설명하고 재현할 수 있는가.
2. 컨텍스트 조각을 제거·요약·교체했을 때 품질·비용·안전성이 어떻게 달라지는가.
3. 원문 개인정보를 중앙 관측 서비스에 복제하지 않고도 실행 원인을 분석할 수 있는가.
4. context·memory·tool·sub-agent 경계를 넘어 데이터 출처·민감도·권한 표시를 보존할 수 있는가.
5. 같은 개선이 Pi와 Hermes처럼 다른 구조의 하네스에서도 재현되는가.

현재 가장 좁은 제품화·연구 후보는 content-value redaction, signed span envelope, customer-controlled KMS, cross-harness adapter의 조합이다. 이 조합은 일반적인 OTel 속성명 제거, trace 저장소, 범용 DLP gateway와 구별된다.

## 범위 밖

- 고객별 workflow, 고객 UI, 가격, 유통과 concierge pilot
- 특정 고객군의 데이터 모델과 도메인 규칙
- 일반 목적의 AI assistant 또는 완성형 vertical SaaS
- prompt cache, LLM gateway, observability dashboard의 재구현
- prompt injection을 완전히 막는다는 주장

도메인 workflow는 이 연구에서 평가 입력으로만 사용할 수 있다. 연구 산출물의 성공 여부는 특정 고객 제품의 판매가 아니라 하네스 간 재현성, 안전성, 품질과 비용으로 판정한다.

## 먼저 읽을 문서

1. [연구 전략](./PROJECT_STRATEGY.md)
2. [범용 하네스 시장·증거 기준](./research/market-framing-and-rubric.md)
3. [Pi와 Hermes 연구 기준선](./research/pi-hermes-baseline.md)
4. [컨텍스트·프롬프트 흐름 연구](./research/flow-optimization-landscape.md)
5. [보안·암호화·권한 연구](./research/security-landscape.md)
6. [현재 Go/No-Go 판단](./research/go-no-go-decision-v2.md)

## 90일 연구 순서

### 0~30일: 측정 가능한 기준선

- Pi의 context 변환·provider 호출 경계와 Hermes의 context·tool 경계에 read-only adapter를 붙인다.
- 내부 canonical event와 OpenTelemetry 호환 event를 함께 기록한다.
- raw context, 요약, retrieval, eager/deferred tools, 공급자 캐시 등 기존 방식을 baseline으로 기록한다.
- 민감 원문은 기본적으로 로컬에 두고 hash·label·집계값만 관측 계층으로 보낸다.

### 31~60일: replay와 안전 경계

- context segment 단위 ablation·counterfactual replay를 만든다.
- instruction, fact, capability, observation, decision, memory를 구분하는 typed context 모델을 실험한다.
- tool·MCP·CLI·GUI action을 read, write, send, purchase, delete, execute, network-egress 권한으로 분리한다.
- 목적·대상·기간 밖의 실행을 거부하고, 고위험 실행은 out-of-band 승인으로 연결한다.

### 61~90일: 차별성 검증

- 콘텐츠 값 내부 개인정보 제거와 signed envelope을 적용한다.
- provenance label이 summary, memory, sub-agent와 tool round-trip에서 유지되는지 측정한다.
- cache, tool discovery, token, latency, task success, unsafe action을 함께 측정하는 policy prototype을 비교한다.
- Pi와 Hermes 양쪽에서 개선이 재현되는지 확인한다.

## 중단·축소 기준

다음 중 하나면 범용 연구 가설을 축소하거나 중단한다.

- Pi와 Hermes에서 공통 개선이 재현되지 않는다.
- selector·compressor·보안 계층 비용이 줄인 비용보다 크다.
- 업무 성공률 또는 중요한 사실 보존률이 baseline보다 통계적으로 악화된다.
- 새 기능이 기존 platform·observability·security 제품의 단순 재구현에 그친다.
- design partner 또는 연구 사용자가 문제를 실제로 중요하게 여기지 않는다.

## 기록 원칙

- 실행 trace와 보고서에 API 키, 토큰, 비밀번호, 고객 원문을 기록하지 않는다.
- 기능 존재, 성능, 수요와 사업성을 별도 증거로 다룬다.
- 모든 개선은 재현 가능한 baseline, 입력, metric과 실패 사례를 남긴다.
- 하네스 간 이식성이 검증되기 전에는 특정 runtime 전용 기능을 공통 기술로 부르지 않는다.
