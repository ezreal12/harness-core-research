# HANDOFF — 03-02-4 Answer-Convergence Marker Typed Trace Envelope

## 읽는 순서 (새 세션이 이 프로젝트를 이어받을 때)

1. **`README.md`** — ID·tier·4분류(B)·manifest 핵심. 무엇을 만드는지 1분 파악.
2. **`SUMMARY.md`** — 5줄 요약 + A/B 점수 근거 + 매니페스트 발췌 + 의존 그래프.
3. **`scope.md`** — 이번 프로젝트가 어디까지 만들고 어디서 멈추는지, 완료 기준·위험.
4. **`research/concept-description.md`** — 한국어 핵심 개념, 작동 원리, 원칙, 관련 프로젝트.
5. **`research/project-description.md`** — what_is_this / what_to_build / why_it_matters / oss_competition.
6. **`research/manifest-entry.md`** — 원본 매니페스트 entry 그대로.
7. **`research/per-project-assessment.md`** — per_project cat03 json 발췌.
8. **`research/cat-meta-snippet.md`** — 카테고리 메타의 공통 패턴·shared_interface.
9. **`research/cat-feasibility-verdict.md`** — 4분류 B 판정 + rationale.
10. **`research/CRITERIA.md`** (루트에서 cross-ref) — 4분류 정의.

## 3개의 핵심 개념 (한국어)

1. **answer convergence marker** — LLM이 사실상 최종 답을 정한 순간을 가리키는 표식. 그 이후 문장은 같은 답을 다른 말로 되풀이하는 경우가 많다. 시험에서 정답을 쓴 뒤 여백을 채우는 낙서에 가깝다.
2. **typed 속성** — 아무 문자열이나 넣는 게 아니라 칸 이름과 값 종류를 미리 정해둔 기록 항목. `answer_convergence_step: int`, `k_consistent: int`, `stop_decision: bool`처럼 형태가 고정된다.
3. **post_convergence_span_drop** — typed envelope에 stamp된 수렴 시점 이후의 trace 토큰을 잘라내어 동일 답을 되풀이하는 후반부 span을 제거하는 필터. NQ(검색)에서 40~48% 토큰 절감.

## depends_on (선행 의존성)

- **매니페스트 선언**: `[]` (없음)
- **카테고리 메타 권고**: `03-1-0` (Typed atomic reasoning node) 위에서 attribute namespace를 derive — 표준화 시 03-1-0 스키마의 OTel GenAI semantic conventions 호환 권장
- **선행 의존성 해결 상태**: 03-1-0은 동일 카테고리 표준이지만 rank 5이며 본 프로젝트는 rank 2로 독립 manifest 선언. 즉시 구현 가능.

## next actions (다음 행동)

1. **Reference impl 조사**: github.com/launchnlp/reasoning_earlystop 저장소를 clone해 기존 answer convergence 판정 알고리즘(per-step judge consistency)을 확인하고 본 envelope 표준과 호환되는지 매핑.
2. **Schema 정의**: `answer_convergence_step: int`, `k_consistent: int`, `stop_decision: bool` 3속성을 OTel GenAI semantic conventions의 `gen_ai.reasoning.convergence` namespace 아래에 JSON Schema로 고정. cat02 typed envelope과 field name 충돌 회피.
4. **Harness hook 설계**: `post_convergence_span_drop` 필터를 OTel SDK SpanProcessor 미들웨어로 구현. Pi(TS extension)와 Hermes(python loop) 양쪽에 어댑터 작성.
5. **NQ 재현**: NaturalQuestions 검색 QA 코퍼스에서 동일 judge로 envelope 적용/미적용 시 토큰 절감률과 정확도 변화 측정 → 40% / 48% 수치 재현.
6. **Downstream 연결**: 03-5-13 (Task-dependent stop envelope)의 search 작업 분기에 본 envelope의 stop_decision 신호를 입력으로 제공. 03-3-6 (REFRAIN)과 stop_decision 필드명 공유 확인.

## open questions (열린 질문)

- **Q1**: k(연속 일관성 횟수) 기본값은? EMNLP 2025 paper 기본값을 그대로 따를지, 본 envelope 표준에서 별도 권고값(k=3?)을 제시할지.
- **Q2**: `post_convergence_span_drop` 필터의 기본 ON/OFF 정책은? 보안/감사 요건으로 raw 보존이 필요한 경우와 비용 절감이 우선인 경우 어떻게 분리할지.
- **Q3**: judge 모델 의존성 — 외부 judge API(예: 동일 LLM judge) 일관성 점수에 의존하는데 judge 변경 시 수렴 시점이 흔들리는지, envelope에 judge_id도 속성으로 박을지.
- **Q4**: cat03 task router(03-5-13)·REFRAIN(03-3-6)·MiCP(03-5-12)와 stop_decision 필드 이름·타입 정합성 — 동일 boolean으로 통일할지, 각 stop 전략별 별도 속성으로 둘지.
- **Q5**: harness-agnostic 보장을 위해 Pi·Hermes 외 다른 하네스(LangGraph, OpenAI Agents SDK, AutoGen, MetaGPT)에서도 동일 envelope이 stamp되는지 cross-harness replay로 검증 필요.