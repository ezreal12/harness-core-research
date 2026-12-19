# 03-02-4 — Answer-Convergence Marker Typed Trace Envelope

> 한 줄: LLM 추론 중 답이 굳은 시점을 typed trace envelope에 자동 표기하고 수렴 후반부 span을 잘라내 토큰을 절감하는 harness-agnostic 표준 프로토콜

## 메타데이터

| 필드 | 값 |
|---|---|
| ID | `03-02-4` (manifest 내 ID 표기: `03-2-4`, 카테고리/토픽/idea 순서 = `03-2-4`) |
| 카테고리 | 03 — Reasoning / Iteration |
| 한국어 이름 | 수렴 후 스팬 자르기 |
| 영문 이름 | Answer-Convergence Marker Typed Trace Envelope |
| Tier | **S** (rank 2 of 10 in cat03) |
| A축 점수 (LLM fundamentals) | **5** |
| B축 점수 (2026 unsolved) | **4** |
| Total "cool" score | **9** |
| artifact_type | `protocol` |
| skill_portability | 5 |
| hub_integration_effort | 3 |
| depends_on (선행) | **없음** (cat03에서 03-1-0 atomic node schema 위에서 동작하지만 매니페스트상 독립 선언) |
| enables (후행) | `03-5-13` (Task-dependent stop envelope — search 작업 분기 입력), `03-3-6` (REFRAIN-style bandit stop — stop_decision 필드 공유) |
| 4분류 결과 | **B (harness-development-feasible)** — span filter middleware가 harness trace pipeline에 개입 필요 |

## Elevator pitch (1분 투자 청약)

긴 추론 트레이스에서 모델은 평균적으로 최종 답을 추론 60% 지점에서 정한 뒤 나머지 40% 토큰을 같은 답을 다른 말로 반복하는 데 씁니다 (Answer Convergence, EMNLP 2025). 본 프로젝트는 `(answer_convergence_step, k_consistent, stop_decision)` 3속성을 OTel GenAI span attribute로 자동 stamp하는 typed envelope 표준을 정의하고, 수렴 이후 구간을 잘라내는 `post_convergence_span_drop` 필터를 같은 표준으로 묶어 Pi·Hermes 어디서나 같은 비율(NQ 40~48%)로 토큰을 절감하게 합니다. cat03 task router(03-5-13)의 search 작업 분기와 REFRAIN bandit(03-3-6)의 stop_decision 필드에 직접 먹히는 **harness hook 표준**입니다.

## Why cool (왜 cool한가)

1. **harness-agnostic 신호**: 모델 내부를 수정하지 않고 외부 judge의 일관성 신호만으로 답 수렴 시점을 감지 — 어떤 LLM·harness 조합에도 그대로 얹힘.
2. **검증된 절감**: NaturalQuestions(검색)에서 40%, 학습된 판정기 사용 시 48% 토큰 절감이 실증됨. envelope 표준화는 이 이득을 하네스 간에 재현 가능하게 함.
3. **typed attribute 규격**: `answer_convergence_step: int`, `k_consistent: int`, `stop_decision: bool` — 칸 이름과 타입이 고정돼 있어 cat02의 typed envelope 컨벤션과 호환.
4. **컴플라이언스 가치**: "왜 이 호출이 여기서 멈췄는가"를 사후에 trace에서 그대로 읽을 수 있어 비용 정산·감사 양쪽에 사용 가능.
5. **빈 자리**: Answer Convergence 공식 저장소(github.com/launchnlp/reasoning_earlystop)는 기반 구현이지만 typed envelope으로 wrapping해 harness-agnostic하게 만드는 OSS는 2026-09 기준 없음.
6. **Tier S + cool score 9** = LLM fundamentals가 매우 강하고(trace 표준·harness hook 차원의 1차 시민) 2026 unsolved 문제(harness 공통 typed envelope 부재)에 정확히 대응.

## Source list (읽어온 출처, 모두 `research/trend-research/` 아래)

| 출처 파일 | 어디서 인용했는가 |
|---|---|
| `_skill_assessment/manifest_v1.json` | ID/이름/manifest_template/depends_on/enables 한 줄 정의 |
| `_skill_assessment/per_category/cat03_meta.json` | 카테고리 아키타입, common_patterns(answer convergence marker 항목), shared_interface_proposal(convergence_marker 출력) |
| `_skill_assessment/per_project/cat03_projects.json` | per-project manifest_template + rank + depends_on/enables |
| `_development_assessment/cat/cat03-development-feasibility.md` | 4분류 B 판정 + rationale + dependency_note + implementation_hint |
| `_development_assessment/CRITERIA.md` | 4분류 기준 정의 |
| `_concepts_descriptions/cat03.json` | 한국어 key_concepts, how_it_works, principle, related_projects |
| `_projects_descriptions/cat03.json` | 한국어 what_is_this/what_to_build/why_it_matters/oss_competition |

## Classification (CRITERIA.md 기준 4분류)

- **선택**: **B (harness-development-feasible)**
- **근거**: 매 step 출력 비교 + `post_convergence_span_drop` 필터로 span이 중간에 잘려나가는 동작은 harness trace pipeline에 개입해야 가능 → B1 (CRITERIA §2-B #1). 표준 I/O(파일/stdout)만으로 표현 불가능한 side effect(span filter middleware + OTel hook) → B5. (`CRITERIA.md` §2-B + `cat03-development-feasibility.md` 03-2-4)
- **위험**: 프로토콜(artifact_type)이라 reference impl이 없어도 spec 합의만으로 가치가 시작되지만, harness hook 통합이 필요해 즉시 OSS 가용까지는 시간이 걸림. cat03 task router(03-5-13)와 REFRAIN(03-3-6)이 본 envelope의 stop_decision 필드를 공유하므로 필드 이름 충돌 방지를 위한 사양 결속이 필요.