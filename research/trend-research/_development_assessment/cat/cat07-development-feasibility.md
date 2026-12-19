# Category 07 — 도구/Tool

총 7개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 3개
- B. harness-development-feasible: 1개
- C. both: 2개
- D. neither: 1개

---

## A. skill-development-feasible

### 07-1-1: Tool schema evolution detector
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: []
- 분류 사유: 표준 I/O(yaml 룰 + 텍스트)만으로 동작하는 pluggable detector 정책 파일로 wrap 가능. CI-style sidecar 형태로 단일 책임, 100~1,000 LOC 구현 가능 (rubric A.1~5 모두 충족).
- 선행 의존성: 없음. cat07 내부에서 07-01-K(현재 프로젝트의 enable 대상)를 enable 하지만 본 프로젝트 자체는 self-contained.
- 구현 참고: manifest_template = `drift/{detector_id}/{severity_rules}.yaml` — detector 정책 + severity 룰 데이터 파일 형태의 작은 skill.

### 07-2-3: Tool selection cost-benefit oracle
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: per-project 데이터가 명시적으로 "Pure oracle + signed envelope attribute is the prime candidate for a portable skill / Maximum portability / Minimum hub effort"라고 판정. 단일 결정 정책(skill artifact) + 표준 envelope I/O.
- 선행 의존성: 없음.
- 구현 참고: manifest_template = `oracle/tool_cost_benefit/{policy_id}.yaml` — 결정 정책 YAML 로드 → 3축 trade-off 평가 → envelope attribute 부착.

### 07-5-10: Failure-aware retry policy
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: MAST 14-mode 분류기 + mode-to-strategy 매핑 테이블은 model-agnostic 데이터 + 작은 분류기. "Maximum portability because mode classification is model-agnostic and the policy table is data; minimum hub integration as a sidecar retry interceptor" (rubric A 모두 충족).
- 선행 의존성: 없음.
- 구현 참고: manifest_template = `retry/{mast_mode}/{strategy_id}.yaml` — mode 분류 + retry strategy 매핑 테이블을 sidecar로 적재.

---

## B. harness-development-feasible

### 07-2-4: Cross-harness tool argument consistency oracle
- artifact_type: harness
- tier: A
- portability: 3
- depends_on: ["07-01-K"]
- 분류 사유: BFCL v4 같은 동일 코퍼스를 여러 하네스에 동시 실행하고 per-harness pass-rate + failure-mode breakdown을 산출해야 함. process spawn + adapter wiring + harness event loop 개입이 필요해 표준 skill I/O로 표현 불가 (rubric B.1, B.2, B.5 해당). hub_integration_effort=3으로 명시됨.
- 선행 의존성: 07-01-K(cat07 내부 — 매니페스트에 존재, 구현 가능 상태).
- 구현 참고: manifest_template = `oracle/argument_consistency/{harness_matrix_id}.yaml` — harness_matrix_id 별로 multi-harness BFCL 실행 + 결과 envelope 서명.

---

## C. both

### 07-1-0: Cross harness tool registry portability
- artifact_type: hybrid
- tier: A
- portability: 4
- depends_on: []
- 분류 사유: hybrid artifact_type. 핵심 oracle + envelope attribute attach는 작은 skill로 wrap 가능 (A 조건 충족). 그러나 provider별 adapter 유지 + tool-call equivalence 검증 시 하네스의 tool dispatch 단계에 hook이 필요 (B 조건도 충족). 점진적 도입 가능 (rubric C.1, C.2, C.3, C.4 모두 해당).
- 선행 의존성: 없음.
- 구현 참고: manifest_template = `tool_registry/portability/{adapter_id}.json` — adapter별 JSON 설정 + skill 래퍼 + harness hook(자동 rebinding on failure).

### 07-4-8: Tool call budget allocator
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: []
- 분류 사유: per-project rationale에 명시 — "Skill form because complexity classifier plus policy is a portable artifact. Slightly less portable ... because budget enforcement may require harness-specific hooks; moderate hub effort." 복잡도 분류+매핑은 skill로 가능, budget 강제 적용은 harness hook(pre-tool-call 차단)이 필요 (rubric C.1, C.2, C.4 해당).
- 선행 의존성: 없음.
- 구현 참고: manifest_template = `budget/{complexity_class}/{policy_id}.yaml` — complexity 분류 + 매핑은 skill, maxCostUsd/maxSteps/max_tool_calls 강제는 harness hook.

---

## D. neither

### 07-3-6: Tool result parsing standard
- artifact_type: standard
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: deliverable이 "typed envelope attribute schema: mime, parser_id, parser_version, structure_loss_metric, bounding_box" — 즉 표준/스키마 명세가 본질. rubric D.2 ("본질이 표준/규약/문서")에 정확히 해당. 구현이 아니라 다른 프로젝트(예: 07-05-K)가 부착해서 쓸 attribute 정의서.
- 선행 의존성: 없음 (스키마 명세 자체).
- 구현 참고: manifest_template = `parsing/{parser_id}/{version}.json` — JSON Schema / OpenAPI 형태의 표준 명세 문서로 발간.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 07-1-0 | Cross harness tool registry portability | A | hybrid | C | oracle+envelope은 skill, provider adapter 유지+rebinding은 harness hook 필요 |
| 07-1-1 | Tool schema evolution detector | B | skill | A | pluggable yaml 룰 + sidecar 형태, 단일 책임, 표준 I/O |
| 07-2-3 | Tool selection cost-benefit oracle | A | skill | A | 결정 정책 skill, max portability / min hub effort |
| 07-2-4 | Cross-harness tool argument consistency oracle | A | harness | B | multi-harness BFCL 실행 = process spawn + harness event loop 개입 |
| 07-3-6 | Tool result parsing standard | A | standard | D | 본질이 envelope attribute 스키마 명세(표준/문서) |
| 07-4-8 | Tool call budget allocator | B | skill | C | 복잡도 분류는 skill, budget 강제 적용은 harness hook |
| 07-5-10 | Failure-aware retry policy | A | skill | A | MAST 분류기 + 매핑 테이블 sidecar, model-agnostic 데이터 |