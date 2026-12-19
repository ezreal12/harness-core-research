---
id: src-006
fetched_at: 2026-08-24T10:55:00Z
url: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html
canonical_url: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html
source_type: documentation
title: "AgentCore harness"
authors: ["AWS"]
organization: AWS
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "공식 AWS 문서. LANDSCAPE_AND_SOURCES.md에 이미 등재되어 있으나 새로운 내용(메모리/관측/버저닝 측면) 발췌를 위해 다시 fetch."
---

# 원문 발췌 / 본문

## 정의
모든 에이전트는 orchestration layer를 가진다: 모델 호출·도구 선택·결과 전달·컨텍스트 관리·실패 처리의 루프. 운영 환경에서 실행하려면 인프라가 필요: 컴퓨트, 샌드박스, 보안 도구 연결, 파일 시스템, 메모리, 신원, 관측. 이것을 합쳐 **agent harness**라 부른다 — 에이전트가 실제로 실행되게 하는 시스템.

## AgentCore가 대신해주는 일
로컬에서 harness를 세우는 것은 빠르지만, 운영은 작업이 폭발한다. 다수 사용자 지원 시 새 레이어 등장: 동시성, 격리, 신원, state, scaling. 지금까지 모든 팀이 이 작업을 자체적으로 했다.

AgentCore의 관리형 agent harness는 그 작업을 configuration으로 바꾼다. 에이전트가 무엇을 하는지(model, tools, skills, instructions)를 선언; AgentCore가 **environment, compute, memory, identity, networking, observability**를 처리해 config를 실행 중인 에이전트로 전환. 모델 변경이나 새 도구 추가가 코드 재작성이 아닌 config 변경.

## 세션 특성
모든 harness 세션은 기본적으로 stateful이고, **세션별 격리된 microVM**에서 실행 (AgentCore runtime 기반). 에이전트는 자체 **파일 시스템과 shell**을 가지므로 코드 작성·실행 가능, **단기·장기 메모리**와 파일을 세션 간 persist 가능 — 기본 microVM 세션이 만료되고 새 세션으로 교체되어도 마찬가지.

## 모델·스킬·도구
- Amazon Bedrock, OpenAI, Google Gemini, LiteLLM-호환 provider의 **모든 모델** 사용 가능
- **세션 중간에 provider 전환** 가능, 컨텍스트 손실 없음 — 한 모델로 plan, 다른 모델로 execute, price-performance 테스트를 위한 provider swap을 대화 재구성 없이 수행
- 도구 연결: **AgentCore gateway**, **MCP 서버**, 내장 **browser** 또는 **code interpreter**
- AWS skills (Git, S3, 큐레이션 AWS skills 카탈로그)를 단일 토글로 attach, 즉석에서 도메인 전문성 흡수
- 커스텀 환경: **bring your own container**
- **S3 Files·EFS mount**로 세션·harness 간 데이터 공유, S3 durability·history
- 모든 액션은 AgentCore observability로 자동 trace, 통합 뷰로 여러 capability에 걸친 에이전트 행동을 한 곳에서 surface

## 평가·최적화
AgentCore evaluations·optimization으로 **행동 scoring, prompt와 tool-description 추천, 통계적 유의성 보고가 포함된 A/B 테스트** 가능. 세션별.

## 안전한 rollout
**불변 버전과 명명 endpoint**, endpoint를 이전 버전으로 가리켜 즉시 rollback. AWS Step Functions의 AgentCore InvokeHarness state로 더 큰 파이프라인에 harness 드롭, 또는 Strands 코드로 export (Claude Agent SDK coming soon)해 config가 충분하지 않을 때 AgentCore runtime에서 실행.

## 가격
별도 harness 과금 없음. 사용하는 underlying AgentCore capability에 대해서만 과금.

## 가용성
**AgentCore harness는 표시된 모든 region에서 GA**.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 "관리형 하네스 최적화 - AWS Bedrock AgentCore Harness" 행과 직접 매핑되어 있지만, 본문에서 새로이 확인된 사실들이 atlas에 추가된다: (1) 모든 harness 세션이 **microVM per session**이라는 점 — 블랙박스 관측 시 동일 harness가 사용자마다 격리된다는 의미로, cross-user 데이터 누출 평가의 baseline. (2) **세션 중간 provider 전환 가능 + 컨텍스트 손실 없음**은 atlas의 lineage 분류에서 "같은 대화 흐름이 다른 모델을 거친다"는 새로운 케이스를 만든다. (3) 모든 액션이 **자동 trace**라는 점은 "블랙박스 관측" 공백에 대한 AWS 측 정답을 보여주지만, 트레이스 자체의 포맷은 OTel 등 외부 표준으로 노출되어야 interop이 가능하다 — 표준화 축(src-007 등)과 직접 연결.

# 추후 검증 필요

- microVM 격리가 컨텍스트·메모리 측면에서 어느 정도 분리인지 (예: process-level, filesystem-level, network-level) — 별도 `harness-security.md` 문서 확인 필요.
- AgentCore의 "모든 액션 자동 trace"가 OpenTelemetry 등 외부 표준을 따르는지 — `harness-operations.md` 확인 필요.
- "세션 중간 provider 전환"의 컨텍스트 보존이 compaction 결과를 어떻게 처리하는지 — provider별 compaction 차이를 다루는 추가 자료 필요.
