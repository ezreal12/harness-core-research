# Scope — 03-02-4 Answer-Convergence Marker Typed Trace Envelope

## In scope (이번 프로젝트가 만드는 것)

1. **Typed envelope schema**: `(answer_convergence_step: int, k_consistent: int, stop_decision: bool)` 3속성을 OTel GenAI `gen_ai.reasoning.convergence` namespace 아래에 JSON Schema로 정의.
2. **`post_convergence_span_drop` 필터 규격**: 수렴 시점 이후 구간을 잘라내는 정책의 ON/OFF·기본 동작·예외(raw 보존 모드)를 표준으로 명세.
3. **Judge 통합 spec**: 외부 judge 모델(LLM 또는 학습된 판정기)이 일관성 점수를 산출해 envelope에 stamp하기 위한 인터페이스. judge_id 속성 박기.
4. **Harness 어댑터 2종**: Pi(TS extension)와 Hermes(python loop)에 대한 SpanProcessor 미들웨어 reference 구현.
5. **NQ 재현 리포트**: NaturalQuestions 검색 QA 코퍼스에서 envelope 적용 전·후 토큰 절감률·정확도 변화 측정 (목표: 40% / 48% 재현).
6. **Downstream 연결 검증**: 03-5-13 (task router)과 03-3-6 (REFRAIN)이 본 envelope의 stop_decision 신호를 그대로 소비할 수 있는지 spec 단계에서 합의.

## Out of scope (이번 프로젝트가 만들지 않는 것)

1. **Task 분류 로직 자체**: 작업 종류(mcqa/math/search/long_context)를 자동 분류하는 분류기는 03-5-13의 영역. 본 프로젝트는 search 분기에서 "수렴했다"는 신호만 제공.
2. **REFRAIN SW-UCB bandit 로직**: 중단 임계값을 5개 후보 중 자동으로 고르는 bandit은 03-3-6의 영역. 본 envelope는 stop_decision boolean 하나만 내보내고 어떻게 결정했는지는 downstream 책임.
3. **Conformal coverage 보장**: MiCP(03-5-12)가 제공하는 1−α 통계 보장은 본 프로젝트 범위 밖. 본 envelope의 stop은 "감지"일 뿐 보장 아님.
4. **모델 fine-tuning**: 본 envelope는 어떤 모델 가중치도 수정하지 않음 — training-free 외부 신호만 사용.
5. **judge 모델 자체 학습/평가**: 본 프로젝트는 기존 학습된 judge(예: Answer Convergence의 LSTM 판정기) 또는 LLM-as-judge를 입력으로 받음. 새 judge 학습은 별도.
6. **Cross-category typed envelope 일반화**: cat02의 typed envelope 패턴과 정합성을 맞추되 본 프로젝트는 convergence 3속성에만 한정.

## Completion criteria (완료 판정)

| 단계 | 완료 기준 |
|---|---|
| **Spec 합의** | typed envelope schema가 JSON Schema로 작성되고 cat03 메타의 shared_interface_proposal과 정합성 확인. judge_id 속성 포함. |
| **Reference impl** | Pi TS extension + Hermes python loop 양쪽에 `post_convergence_span_drop` SpanProcessor 미들웨어 동작. 동일 NQ 코퍼스에서 토큰 절감률 차이 ≤ 1pp. |
| **Downstream 연결** | 03-5-13과 03-3-6의 reference 구현(또는 mock)에서 본 envelope의 stop_decision 신호를 그대로 소비 가능 — 필드명·타입 일치. |
| **재현 수치** | NQ(검색)에서 토큰 40% ± 2pp 절감 재현. 학습된 judge 사용 시 48% ± 2pp. 정확도는 baseline 대비 ±1pp 이내. |
| **Cross-harness 검증** | Pi와 Hermes에서 동일 입력에 동일 (answer_convergence_step, k_consistent, stop_decision) 값이 stamp되는지 replay. |
| **문서화** | README + concept-description의 `key_concepts`/`how_it_works`/`principle` 그대로 따라가는 한국어 docs. oss_competition 분석 포함. |

## Risks (위험과 완화)

| 위험 | 영향 | 완화 |
|---|---|---|
| **R1. judge 모델 변동성** | 같은 trace라도 judge 모델이 바뀌면 수렴 시점이 흔들려 downstream이 다른 결정을 내릴 수 있음 | envelope에 `judge_id` 속성 박기 + judge 변경 시 envelope 호환성 검증 절차 마련. |
| **R2. post_convergence_span_drop raw 손실** | 보안·감사용 raw 보존 요건이 있는 도메인에서 filter ON이 문제가 될 수 있음 | 기본 OFF 정책 + raw 보존 모드 명시. 도메인별 raw 보존 의무는 cat11·cat02 OOB approval 영역과 cross-link. |
| **R3. stop_decision 필드 충돌** | 03-5-13, 03-3-6, 03-5-12와 동일 boolean 필드를 공유하므로 사양 결속 시점에 합의 실패 가능 | manifest_template의 attrs 키 이름을 OTel GenAI semantic conventions와 정렬하고 cat03 메타의 inter_project_dependencies에서 합의 명시. |
| **R4. span filter middleware 호환성** | OTel SDK 버전·언어 바인딩마다 SpanProcessor 인터페이스가 미묘하게 달라 cross-harness 어댑터 2종(Pi/Hermes) 외 확장이 어려울 수 있음 | 어댑터를 얇은 shim으로 작성하고 핵심 로직은 언어 무관 Python+TS 이식 가능한 형태로 분리. |
| **R5. 03-1-0 미구현과의 관계** | 카테고리 메타가 권고하는 atomic node schema가 D(미구현) 상태지만 본 프로젝트 manifest는 독립 선언 | 본 envelope schema는 atomic node 없이도 standalone 동작 가능하도록 작성. namespace는 cat02 typed envelope의 OTel semantic conventions와 직접 정렬해 03-1-0 의존 회피. |