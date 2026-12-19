# SUMMARY — 03-02-4 Answer-Convergence Marker Typed Trace Envelope

## 5줄 요약

1. LLM은 평균적으로 추론 60% 지점에서 최종 답에 도달하고 나머지 40%는 같은 답을 다른 말로 반복 — Answer Convergence(EMNLP 2025)가 실측.
2. 본 프로젝트는 `(answer_convergence_step, k_consistent, stop_decision)` 3속성을 OTel GenAI `gen_ai.reasoning.convergence` namespace에 자동 stamp하는 typed envelope 표준 + `post_convergence_span_drop` 필터.
3. NQ 검색 QA에서 40% 토큰 절감, 학습된 judge 사용 시 48%까지 — 모델 내부 수정 없이 외부 신호만으로 cost만 감소.
4. cat03 task router(03-5-13)·REFRAIN bandit(03-3-6)·MiCP(03-5-12)에 stop_decision 필드를 공급하는 **harness-agnostic 표준** — 어느 LLM·하네스 조합에도 그대로 얹힘.
5. 4분류 B(harness-development-feasible): span filter middleware가 harness trace pipeline에 개입 필요. cat03 rank 2, Tier S, cool 9.

## A/B 축 점수 근거

| 축 | 점수 | 근거 |
|---|---|---|
| A축 (LLM fundamentals) | **5** | trace envelope 표준화·harness-agnostic span attribute 규격·외부 judge 신호만으로 모델 미수정 cost 절감은 LLM 운영의 1차 시민. EMNLP 2025·OTel GenAI semantic convention이라는 검증된 기초 위에 typed schema를 얹는 작업이라 fundamentals가 매우 강함. |
| B축 (2026 unsolved) | **4** | Answer Convergence 공식 저장소(github.com/launchnlp/reasoning_earlystop)는 기반 구현이지만 typed envelope으로 wrapping해 harness-agnostic하게 만드는 OSS는 2026-09 기준 없음. cat02 typed envelope 패턴과 cat03 task-classified stop 흐름이 본 envelope 표준을 기다리고 있어 미해결 통합 지점. |
| Total | **9** | Tier S, artifact_type=protocol, skill_portability=5, hub_integration_effort=3 — 표준화 1장이 cat03 다른 2개 프로젝트(03-5-13, 03-3-6)를 직접 활성화하는 백본급 프로토콜. |

## manifest_template 발췌

```yaml
name: answer-convergence-marker
version: 0.1.0
inputs: [per_step_outputs, judge_consistency]
outputs: [convergence_step, k_consistent, stop_decision]
attrs:
  - answer_convergence_step: int   # 수렴이 처음 감지된 step index
  - k_consistent: int              # 같은 답이 연속으로 일치한 횟수
  - stop_decision: bool            # 이 span에서 stop 신호 발생 여부
filter: post_convergence_span_drop  # 수렴 이후 구간 자르기 (off-by-default 옵션)
otel_ns: gen_ai.reasoning.convergence
harness_adapters: [pi, hermes]      # (매니페스트의 명시 adapter; cat_meta 권고는 더 넓음)
```

## 의존 다이어그램

```
                                [03-1-0] Typed atomic reasoning node
                                    │ (권고: namespace derive / manifest는 독립 선언)
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │                                                             │
        │              [03-02-4] Answer-Convergence Marker           │
        │              Typed Trace Envelope  ← 본 프로젝트 (rank 2, S) │
        │                                                             │
        └───────┬─────────────────────────────────┬───────────────────┘
                │ enables                          │ enables
                │                                  │
                ▼                                  ▼
   [03-5-13] Task-dependent stop envelope    [03-3-6] REFRAIN-style bandit stop
   (harness, S) — search 분기 입력           (skill, A) — stop_decision 필드 공유
                                                │
                                                ▼
                                          [03-5-12] MiCP + REFRAIN
                                          (harness, A) — multi-turn stop
```

- **선행(depends_on)**: 매니페스트상 `[]`. 카테고리 메타는 `03-1-0` 위에서 namespace를 derive 권장하지만 rank 5 선행 표준이므로 본 프로젝트 단독으로 즉시 spec 합의 시작 가능.
- **후행(enables)**: `03-5-13` (task-dependent stop router의 search 작업 분기), `03-3-6` (REFRAIN bandit stop과 stop_decision 필드 공유).
- **Cross-category**: cat02의 typed envelope 패턴과 field namespace 정합성 필요 (CRITERIA D #6 위험은 본 프로젝트가 표준 envelope을 제공함으로써 해소).

## 핵심 위험 (3줄)

1. **B분류 = harness hook 필요**: `post_convergence_span_drop` 필터가 OTel SDK SpanProcessor 미들웨어로 동작해야 하므로 즉시 portable skill로는 불가, harness 확장이 병행돼야 함.
2. **judge 의존성**: 외부 judge 일관성 점수에 의존하므로 judge 변경 시 수렴 시점이 흔들릴 수 있음 → envelope에 judge_id 속성 박기 필요.
3. **downstream 필드 충돌**: 03-5-13, 03-3-6, 03-5-12와 stop_decision boolean을 공유하므로 사양 결속 시점에 합의 필요.