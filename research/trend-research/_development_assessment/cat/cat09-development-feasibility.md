# Category 09 — 품질/Quality

총 9개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 4개
- B. harness-development-feasible: 0개
- C. both: 2개
- D. neither: 3개

## A. skill-development-feasible

### 09-1-0: NearMiss-Audit
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: ["09-2-6"] (manifest_v1) / [] (per-project) — manifest는 09-2-6 의존, per-project는 자체 분석만. 선행 project 09-2-6는 같은 카테고리이며 미구현이지만, 본 skill은 "trajectory JSON → step-level violations/aggregate score"가 입력/출력 모두 표준 I/O로 완결되는 trajectory-side analytic layer이므로 사전 의존 없이 standalone 구동 가능.
- 분류 사유: pure trajectory-side analytic layer, reads completed trajectory JSON, returns step-level violations + aggregate score. No harness-specific surface. 5개 A 기준 모두 충족(단일 책임 / 표준 I/O / 하네스 무개입 / 의존 없거나 skill로 존재 / 100~1,000 LOC).
- 선행 의존성: manifest v1 기준 09-2-6(MIDTRAJ-AUDIT)이 pluggable verifier 등록처로 필요하지만 per-project 사유는 policy를 입력으로 받을 뿐 runtime dep은 아님.
- 구현 참고: `{name, domain, policy_schema_ref, trajectory_input_format, severity_grader, output:{per_step:[{step,policy_id,severity}], aggregate_score}}` — verifier set을 받아 trajectory를 재생해 위반 step/near_miss_rate/NMR을 산출.

### 09-2-5: REFLECTOR
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: capacity × task calibration table로 reflection trigger boolean 결정. (model_id, task_type, current_perf_est) 입력 → 단일 boolean 출력, 하네스 내부 무개입. "Most portable of the A-tier"라는 per-project 명시도 그대로 A 판정 뒷받침.
- 선행 의존성: 없음 (자체 calibration table + feedback loop으로 bootstrap).
- 구현 참고: `{name, model_registry_ref, task_type_enum, perf_estimator, calibration_table_path, output:{trigger:bool, expected_effect_size, confidence}}` — Advani 2026 d=-0.14~-0.33 baseline 보정 테이블.

### 09-4-14: LOOP-DETECTOR
- artifact_type: skill
- tier: B
- portability: 5
- depends_on: []
- 분류 사유: tool-call sequence + embedding만 입력으로 F1 0.72 hybrid 루프 검출. No harness internals needed. Embedding toolkit(sentence-transformer) 표준 의존. verdict 출력은 `{loops:[{step_range,type,confidence}], suggested_cap}`. 단일 책임·표준 I/O·하네스 무개입 만족.
- 선행 의존성: 없음 (자체 임베딩 계산).
- 구현 참고: `{name, trajectory_input, embedding_model, call_stack_mode, semantic_threshold, output:{loops:[{step_range,type,confidence}], suggested_cap}}` — George-2025 F1=0.72 baseline threshold 0.72 anchor.

### 09-4-15: VISITED-SEMANTIC
- artifact_type: skill
- tier: B
- portability: 5
- depends_on: []
- 분류 사유: pure state-in / cache-out abstraction. state 텍스트 emit + cosine similarity query 표준 인터페이스. MiniLM-class 임베딩 1종 의존. Highest portability in tier-B per assessment. 5개 A 기준 모두 충족.
- 선행 의존성: 없음 (MiniLM 로컬 임베딩).
- 구현 참고: `{name, state_input_fn, embedding_model, similarity_threshold, window_size, output:{is_duplicate:bool, cache_hit_id, evict_list}}` — `all-MiniLM-L6-v2`, threshold 0.88, window 5, WikiRace-2026 baseline.

## B. harness-development-feasible

(없음)

## C. both

### 09-1-2: META-VERIFY
- artifact_type: skill (manifest_v1) / hybrid (per-project)
- tier: B
- portability: 4 (manifest) / 3 (per-project)
- depends_on: ["09-2-6"] (manifest_v1) / ["09-01-0"] (per-project) — 양쪽 모두 같은 카테고리 내 의존.
- 분류 사유: 최소 코어(lineage overlap + call-graph cycle detect 함수)는 trajectory JSON 입력 → cycles/flagged_pairs 출력의 skill로 wrap 가능. 그러나 Pi/Hermes별로 invocation-graph + lineage 데이터 노출 위치가 달라 full 기능은 harness adapter layer가 필요. 5개 both 기준 충족(작은 skill wrap 가능 / 전체는 harness hook 필요 / hybrid artifact_type / 점진 도입).
- 선행 의존성: manifest는 09-2-6(MIDTRAJ verifier provenance), per-project는 09-01-0(NearMiss trajectory). 둘 다 같은 cat09 내부.
- 구현 참고: `{name, mas_call_graph_input, model_lineage_source, circularity_detector, output:{cycles:[{agents,shared_path,risk}], flagged_pairs}}` — LangGraph/AutoGen/OpenAI-Agents-SDK 각각 adapter로 호출 그래프 정규화.

### 09-2-6: MIDTRAJ-AUDIT
- artifact_type: skill (manifest_v1) / protocol (per-project)
- tier: B
- portability: 4
- depends_on: [] (manifest_v1) / ["09-01-0"] (per-project)
- 분류 사유: Pass/Warn/Block verdict를 skill callback set으로 받아 step-level hook 결과를 출력하는 부분은 작은 skill로 wrap 가능. 다만 LangChain v1 6-hook, quorum-rs, SYNTHORG, Hermes, Pi 등 harness별 hook 위치에 실제로 끼우려면 hook adapter layer가 필요(pre-tool-call 차단 등). 4개 both 기준 모두 충족.
- 선행 의존성: per-project 기준 NearMiss(09-1-0) trajectory 입력, manifest 기준 외부 의존 없음.
- 구현 참고: `{name, hook_model_ref, verdict_protocol, reference_verifier_set, output:{hook_id, verdict, step_index, reason_code}}` — `LangChain-v1-6-hook` 모델 + `Pass|Warn|Block` verdict + `rollback-and-retry`.

## D. neither

### 09-1-1: AnswerProximity-Bench
- artifact_type: standard
- tier: B
- portability: 5
- depends_on: []
- 분류 사유: 본질이 벤치마크 데이터셋(4000 pairs × 8 domains × 5 axes) + 평가 프로토콜. software artifact가 아니라 measurement artifact — Phillips 2026 AUROC 0.665-0.748 baseline 위 dataset/spec. D 기준 #3(벤치마크 데이터셋/평가 환경) 및 #5(평가 가능한 artifact가 데이터셋·spec만 있음) 충족.
- 선행 의존성: 없음 (자체 dataset + judge 모델 12종 + reward 5종).
- 구현 참고: `{name, dataset_ref, judge_models[12], reward_models[5], axes[5], domains[8], output:{matrix_table, inter_rater_kappa, per_judge_strength}}` — `medical/legal/code/general/math/science/creative/multimodal` 8도메인 × `semantic/structural/factual/entailment/severity` 5축 매트릭스.

### 09-3-10: PROPERTY-FUZZ-LLM
- artifact_type: standard
- tier: B
- portability: 4
- depends_on: []
- 분류 사유: 본질이 test-of-test 품질 측정 표준/벤치마크 — PIT|mutmut|CosmicRay 등 mutation engine을 wrap해 `mutation_kill_rate / fpr / edge_coverage` 3축 점수 산출. D 기준 #2(표준/평가 방법론) + #3(벤치마크) 충족. PROGRESS 2026 58%-vs-0% baseline이 측정 protocol을 정의.
- 선행 의존성: 없음 (mutation engine은 외부 제품이나 호출 surface는 표준 CLI/python lib로만 존재).
- 구현 참고: `{name, system_under_test, mutator_engine, prompt_template_set, metrics:{mutant_kill_rate, fpr, edge_coverage}, report:{by_model,by_prompt}}` — PIT/mutmut/CosmicRay × `composite_quality_index`.

### 09-3-11: ADVERSARIAL-AGENT-TESTGEN
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: ["09-3-10"] (양 매니페스트 일치)
- 분류 사유: cascade injection을 "harness-specific point"에 실제로 inject 하려면 per-harness adapter가 강하게 필요(tool-call layer, RAG retrieval layer 등). 또한 의존하는 09-3-10(PROPERTY-FUZZ-LLM) 자체가 D(neither/standard) → 선행 project가 standalone software artifact가 아니므로 09-3-11을 skill로 wrap할 측정 protocol이 부재. "depends_on이 미구현(그리고 본질이 표준)"인 D 기준 #6에 더 가까움. 따라서 harness-development 쪽도 per-harness injection은 가능하나 그것이 의존하는 scoring rubric이 외부 표준이라 standalone 빌드 불가.
- 선행 의존성: 09-3-10(PROPERTY-FUZZ-LLM scoring rubric)이 동일 cat09 내부이지만 본질이 standard — 런타임 결합은 약하지만 quality baseline 일관성이 깨짐.
- 구현 참고: `{name, target_agent_spec, perturbation_catalog, cascade_strategy, harness_adapters[], output:{attacks:[{type,severity,cdr,cdd,fpr}], new_attack_proposals}}` — `cascade-injection / perturb-and-complete / near-miss-distractor` 3전략 × `cascade_detection_rate / fpr / cascade_depth` 측정.

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 09-1-0 | NearMiss-Audit | A | skill | A | trajectory JSON 입력/출력 모두 표준 I/O, harness 무개입 analytic layer |
| 09-1-1 | AnswerProximity-Bench | B | standard | D | 4000×8×5 매트릭스 데이터셋 + 평가 프로토콜, software artifact 아님 |
| 09-1-2 | META-VERIFY | B | skill/hybrid | C | call-graph 분석 core는 skill로 wrap 가능, per-harness lineage adapter는 harness 필요 |
| 09-2-5 | REFLECTOR | A | skill | A | capacity×task calibration boolean 1개 출력, 완전 portable, harness 무개입 |
| 09-2-6 | MIDTRAJ-AUDIT | B | skill/protocol | C | Pass/Warn/Block verdict 수집 skill 가능, 실제 hook 끼우기는 per-harness adapter 필요 |
| 09-3-10 | PROPERTY-FUZZ-LLM | B | standard | D | mutation kill-rate/FPR/coverage 측정 표준, 자체는 벤치마크/프로토콜 |
| 09-3-11 | ADVERSARIAL-AGENT-TESTGEN | B | skill | D | per-harness injection coupling + scoring rubric 의존(09-3-10)이 standard → standalone 빌드 불가 |
| 09-4-14 | LOOP-DETECTOR | B | skill | A | tool-call sequence+embedding 입력 → 루프 verdict 표준 I/O |
| 09-4-15 | VISITED-SEMANTIC | B | skill | A | state-in / cache-out 순수 임베딩 캐시, harness 무개입 |
