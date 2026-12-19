---
id: src-006
fetched_at: 2026-08-24T10:40:00Z
url: https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering
canonical_url:
source_type: blog
title: "Improving Deep Agents with Harness Engineering"
authors: []
organization: LangChain
published_or_released: 2026 (Term. Bench 2.0 결과 기준 약 2026-08 추정)
relevance_axes: ["05", "01"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch HTML 본문 발췌. LangSmith trace 데이터는 별도 접근 필요."
---

# 원문 발췌 / 본문

## 평가 메트릭

> Terminal Bench 2.0 정확도 (89개 과제 중 pass-rate)가 주 메트릭. 정형화된 비용·품질·지연·캐시 hit rate 표는 없음. 다음은 부수 관찰:
- **토큰/시간 비용**: `xhigh` 추론을 일관되게 적용하면 "2배 이상 토큰/시간"과 더 많은 타임아웃 발생.
- **지연/타임아웃**: 핵심 실패 모드 – 에이전트가 "시간 부족"으로 종료.
- **비용/효율**: 실행당 달러 수치는 없음; 토큰 수가 tradeoff 차원으로 언급됨.

## Terminal Bench 2.0 점수

| 하네스 변형 | 점수 | 비고 |
|---|---|---|
| Baseline (기본 프롬프트 + 표준 도구/미들웨어), GPT-5.2-Codex | **52.8%** | Top 30 바로 아래 |
| 풀 하네스 반복 (system prompt + middleware + tools), GPT-5.2-Codex | **66.5%** | Top 5 (+13.7 points) |
| `xhigh` 추론 everywhere | 53.9% | 타임아웃이 점수 깎음 |
| `high` 추론 everywhere | 63.6% |  |
| `xhigh-high-xhigh` "추론 샌드위치" (final) | 66.5% | 최고 결과 |
| Claude Opus 4.6 + 초기 하네스 | 59.6% | 개선 루프 미실행 |

## 하네스 변경 사항

1. **System Prompt Guidance** – 4단계 문제 해결 루프 추가: Planning & Discovery → Build (with tests) → Verify (output을 spec과 비교, 자기 코드와 비교 X) → Fix
2. **`PreCompletionChecklistMiddleware`** – 종료 전 개입해 task spec과 검증 pass 강제 ("Ralph Wiggum 루프")
3. **`LocalContextMiddleware`** – 시작 시 `cwd` 및 부모/자식 디렉토리 매핑, Python 등 설치 도구 감지 후 컨텍스트 주입
4. **Testability prompting** – 작업이 programmatic test로 측정됨을 명시, 경로 정확, 엣지 케이스 중요
5. **Time budgeting injection** – 타임아웃 전에 wrap-up·검증으로 전환하라는 컨텍스트 nudge
6. **`LoopDetectionMiddleware`** – 동일 파일 편집 횟수 추적, N회 후 "접근 재검토" nudge
7. **Reasoning budget tuning** – `xhigh-high-xhigh` "추론 샌드위치" (계획·검증은 heavy, 실행은 lighter)

## 측정 방법론

- **Benchmark**: Terminal Bench 2.0, 89 tasks (ML, debugging, biology 등)
- **Orchestration**: Harbor 프레임워크, Daytona 샌드박스, programmatic 검증·스코어링
- **Observability**: 모든 에이전트 액션이 **LangSmith trace**로 캡처 (latency, token count, cost)
- **Trace Analyzer Skill** (개선 레시피):
  1. LangSmith에서 실험 trace fetch
  2. 병렬 error-analysis 서브에이전트 spawn, 메인 에이전트가 종합
  3. 피드백 종합해 표적 하네스 변경 (overfit 방지를 위해 사람 리뷰 권장)
- 의도적으로 system prompt, tools, middleware 3 knob으로 범위 축소 (Claude 비교 시 마지막만 모델 변경)

## 실용 원칙

1. 에이전트를 대신한 컨텍스트 엔지니어링
2. 자가 검증을 공격적으로 유도
3. tracing을 피드백 신호로 – 디버깅 도구와 추론을 함께
4. 짧은 패턴 (blind retry, 검증 생략) 탐지·차단
5. 모델별로 하네스 맞춤 – Codex와 Claude 프롬프트 가이드가 다름

## 미해결 작업

다중 모델 시스템, 지속 학습용 메모리 프리미티브, 교차 모델 하네스 평가, trace 마이닝용 RLMs. trace 데이터셋은 LangSmith 링크로 공개.

# 우리 프로젝트와의 연결

> (5) (4) trace 기반 다중 메트릭 측정 + 카운터팩추얼 replay (실험별 trace 비교로 변경 효과 검증). 89개 과제 외 비용·캐시 hit rate 같은 인프라 메트릭이 명시 표에 없음 → 우리 atlas가 보완해야 할 공백. (1) "동일 모델에서 하네스만 변경" 격자의 1차 사례.

# 추후 검증 필요

> 1) LangSmith trace 데이터셋의 정확한 위치와 라이선스. 2) Terminal Bench 2.0의 89개 task 정확한 목록 및 programmatic check 정의. 3) `xhigh-high-xhigh`의 추론 샌드위치가 cost-per-task를 명시 표에 포함했는지.
