# 하네스 공통 연구 전략

## 목적

이 프로젝트는 LLM 에이전트 하네스의 공통 품질·안전성·비용 문제를 재현 가능하게 측정하고 개선하는 연구를 수행한다. 연구의 단위는 고객 제품이 아니라 하네스에서 발생하는 context decision, tool execution, permission decision, provenance와 trace다.

## 연구 질문

1. 컨텍스트 선택·요약·도구 공개·메모리 사용의 이유와 효과를 기록할 수 있는가.
2. 한 context segment를 바꿨을 때 성공률, 비용, 지연, cache, 위험 행동이 어떻게 달라지는가.
3. trace 자체가 개인정보 유출면이 되지 않도록 content value를 제거·서명·보호할 수 있는가.
4. 최소 권한과 승인·복구가 하네스의 utility를 과도하게 훼손하지 않는가.
5. 결과가 Pi와 Hermes 등 서로 다른 runtime에 이식되는가.

## 우선순위

P0은 공통 trace schema와 replay corpus다. P0 없이 token 절감, memory 또는 prompt optimizer를 주장하지 않는다.

P1은 typed context compiler, cache-aware·policy-aware optimizer, privacy-preserving observability와 provenance/taint envelope이다.

P2는 특정 인프라에 묶이는 confidential/local deployment profile과 추가 managed-harness adapter다.

## 구축·구매 판단

직접 구축:

- canonical context trace와 lineage
- segment 단위 replay와 counterfactual evaluation
- signed envelope과 content-value redaction
- typed invariant와 policy-aware optimizer
- cross-harness adapter와 regression corpus

연동 또는 비교:

- OTel transport, trace storage와 UI
- 모델 gateway·fallback·공급자 prompt caching
- 일반 memory store와 retrieval
- sandbox, secret manager, KMS와 IAM
- 범용 eval UI와 benchmark runner

## 참조 구현

Pi는 최소 호출 경계와 context 변환을 관찰하는 기준선이다. Hermes는 MCP, tool discovery, context engine과 긴 실행을 포함한 복잡한 기준선이다. 두 구현의 내부 타입에 연구 schema를 종속하지 않는다.

## 성공 정의

연구 성과는 기능 목록이나 단일 벤치마크 점수가 아니다.

- 같은 입력을 여러 하네스에서 replay할 수 있다.
- context·tool·policy 결정을 구조적으로 설명할 수 있다.
- 민감 원문 없이도 사건 원인을 재구성할 수 있다.
- 품질·안전성·비용의 trade-off를 수치로 비교할 수 있다.
- 한 하네스가 아닌 복수 하네스에서 개선이 재현된다.

## 보안 원칙

prompt injection은 탐지 하나로 해결되지 않는다. 최소 권한, complete mediation, sandbox, short-lived credentials, 목적지 제어, 사용자 승인과 복구를 결합한다. local 또는 TEE 배포는 privacy profile일 뿐 전체 보안 아키텍처의 대체물이 아니다.
