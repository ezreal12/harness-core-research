# Category 08 — 환경/Env

총 7개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 0개
- C. both: 2개
- D. neither: 3개

---

### 08-1-0: Cross-environment awareness oracle
- artifact_type: standard
- tier: A
- portability: 3
- hub_effort: 4
- depends_on: []
- **classification: D**
- rationale: 본질이 WebArena·OSWorld·SWE-bench·AndroidWorld 4개 heterogeneous observation/action 공간에 걸친 cross-benchmark 비교 metric 정의이며, abstract awareness layer + 4종 domain-specific observation adapter가 필요 — CRITERIA의 D 기준 2·5(본질이 표준/벤치마크, reference impl 없음) 충족; per-project rationale도 "Standard artifact because it defines a cross-benchmark comparison metric, not a runnable module"로 명시.
- dependency_note: depends_on=[] 이지만 표준 본질이라 4개 env별 어댑터(WebArena HTML, OSWorld screenshot+pyautogui, SWE-bench code repo, AndroidWorld a11y tree)가 모두 외부 환경 의존이라 자체 skill/harness 구현으로 환원되지 않음.
- implementation_hint: `awareness_oracle.env={webarena,osworld,swebench,androidworld}; metrics=[awareness_score,discoverability_budget]; envelope={env_fingerprint,awareness_score,discoverability_budget}` — 4개 benchmark probe 주입 + 0–1 awareness 점수 정규화 절차 + domain-specific observation adapter 4종.

### 08-1-1: Environment freshness detector
- artifact_type: skill
- tier: A
- portability: 4
- hub_effort: 2
- depends_on: ["07-03-0"]
- **classification: A**
- rationale: 4축 fingerprint(UI/tool_schema/lib_version/env_vars) + 임계치 정책 평가기를 매 turn 호출하는 drop-in detector 모듈로 단일 책임, 표준 JSON I/O, 다른 하네스 코드 비수정, dirkknibbe/uipe·bighippoman/agentlens급 100~1,000 LOC — A 5개 기준 모두 충족; cat08_meta의 example_skills에 `skill/environment-freshness-detector`로 명시.
- dependency_note: depends_on=["07-03-0"] (cat07 cross-harness tool registry, 별도 카테고리) 이지만 detector 자체는 trace 파이프라인에 drop-in 가능하므로 cat07 완성을 기다리지 않고 4축 fingerprint 추출기부터 단독 개발 가능.
- implementation_hint: `freshness_detector.fingerprints=[ui_hash,tool_schema_hash,lib_version,env_vars]; threshold_policy={critical_low,info_high}; flag=environment_changed` — 4축 hash 추출기 + 임계치 비교 + `environment_changed` boolean 출력.

### 08-2-2: Environment freshness oracle (closed-loop detector+trigger)
- artifact_type: hybrid
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: ["08-01-1"]
- **classification: C**
- rationale: per-project에서 "artifact_type=hybrid, Skill artifact + trigger policy + signed envelope into a closed-loop standard"이고, Stop hook integration(LangGraph interrupt·Claude Code Stop hook 등) + per-task criticality classifier가 harness 단계에 개입해야 동작 — CRITERIA의 C 기준 1·2·4 모두 충족(작은 detector+policy는 skill wrap, auto-pause/replan 발동은 harness hook).
- dependency_note: depends_on=["08-01-1"] 은 본 cat08의 A 프로젝트로 자기 카테고리 내 선행성 확보됨.
- implementation_hint: `freshness_oracle={detector:fingerprints=[ui,tool,lib,env],trigger:threshold_policy={critical_low,info_high},envelope:signed_replan_event}; pause_on={delta>threshold AND criticality>=N}` — skill은 detector+threshold evaluator, harness 확장은 pre/post-call 단계에 Stop hook을 꽂아 auto-pause/replan을 발동하고 signed envelope를 emit.

### 08-3-4: Plan reconfiguration provenance
- artifact_type: protocol
- tier: A
- portability: 5
- hub_effort: 3
- depends_on: ["01-04-0"]
- **classification: C**
- rationale: W3C PROV-DM 기반 signed envelope schema는 JSON I/O 한도 안에서 skill wrapper(verifier+signer)로 wrap 가능하지만, 실제 envelope emission은 planner의 step 결정 시점에 hook이 필요(LangGraph state·OpenAI Agents SDK thread별 봉투 부착) — CRITERIA의 C 기준 1·2·4 충족; portability 5는 봉투 schema 자체의 portability이고 harness hook은 별도.
- dependency_note: depends_on=["01-04-0"] (cat01 intent provenance, per-project) 이며 동일 카테고리 의존이 아니지만 cat01의 C 프로젝트(intent-action envelope)와 결합 시 verifier가 강화되므로 선행성 확보됨.
- implementation_hint: `provenance_envelope.reconfiguration_event={old_step_id,new_step_id,trigger_fingerprint,invalidated_assumption_ids[]}; sign=ed25519; relations=[support,depend_on,contradict,invalidate,trigger,update]` — skill은 RFC8785 canonicalize+ed25519 서명/검증기, harness 확장은 planner의 step transition hook에서 봉투 emit.

### 08-4-5: Cross-environment reconfiguration oracle
- artifact_type: standard
- tier: A
- portability: 3
- hub_effort: 4
- depends_on: ["08-01-1"]
- **classification: D**
- rationale: 본질이 두 환경(WebArena+OSWorld 등 paired deployment) 사이 4축 cross-env metric(env_delta_hash, reconfiguration_latency, post_reconfig_SR, token_cost) 정의이며, equivalent-action ontology가 open research question이고 paired env 동기 perturbation이 필요 — CRITERIA의 D 기준 2·5(본질이 표준, evaluation artifact) 충족; per-project도 "Standard artifact defining a 4-axis cross-env metric" 명시.
- dependency_note: depends_on=["08-01-1"] 은 본 cat08의 A 프로젝트로 fingerprint 계산식은 재사용 가능하나, paired env 배포 + equivalent-action 매핑 ontology는 별도 표준화 과제.
- implementation_hint: `reconfiguration_oracle.env_pair={src,dst}; metrics=[env_delta_hash,reconfig_latency,post_reconfig_sr,token_cost]; envelope={delta_hash,reconfig_cost_4d}` — paired env 배포 + synchronized perturbation 주입 + equivalent-action ontology + 4축 metric 집계 절차.

### 08-5-6: External change adaptation envelope (OTel gen_ai.external_change.*)
- artifact_type: protocol
- tier: A
- portability: 5
- hub_effort: 2
- depends_on: ["01-04-0", "02-02-1"]
- **classification: A**
- rationale: OTel gen_ai.* namespace에 5-field attribute를 추가하고 12-variant state machine(3축×4상태)을 drop-in하는 형태로, OTel 파이프라인의 exporter에 attribute 추가 + sha256+ed25519 서명만으로 표준 JSON I/O 단일 책임 구현 — A 5개 기준 모두 충족; per-project hub_effort=2로 drop-in difficulty 자체가 낮음.
- dependency_note: depends_on=["01-04-0","02-02-1"] 은 cat01 intent provenance + cat02 atomic node schema이며 semantic conventions 확장 제안이 별도 필요하나, 본 envelope 자체는 cat01·02 완성 없이도 OTel attribute + 서명 모듈 단독 개발 가능.
- implementation_hint: `otel_genai_external_change_event={fingerprint_before,fingerprint_after,delta_components[],adaptation_action,latency_ms}; states={fresh,stale,attention,unknown}; axes=[cli,build,git,tool_version]; sign=required` — OTel SpanProcessor/Sampler에 attribute 주입 + ed25519 envelope signer.

### 08-6-7: Cross-environment adaptation oracle (MAST × env fingerprint 2D matrix)
- artifact_type: standard
- tier: A
- portability: 3
- hub_effort: 4
- depends_on: ["10-04-1", "08-01-6"]
- **classification: D**
- rationale: 본질이 MAST 14 failure mode × env fingerprint 2D 매트릭스 metric이며, o1 LLM-judge(Cohen kappa 0.77) 외부 모델 의존 + MAS-specific FM-2.x → single-agent env adaptation 매핑 테이블 필요 — CRITERIA의 D 기준 2·3·4(본질이 표준, 벤치마크/오라클/외부 제품 의존) 모두 충족; per-project hub_effort=4로 closed-model 변경 시 kappa 보정 재필요.
- dependency_note: depends_on=["10-04-1","08-01-6"] (cat10 failure-cause-aware retry, cat08 매니페스트상 미존재 ID) 이며, 둘 다 외부/타 카테고리 표준 의존이라 self-implementation이 아니라 reference benchmark + judge 모델 calibration이 선결.
- implementation_hint: `adaptation_oracle.matrix={row=MAST_mode_id[1..14],col=env_fingerprint}; cells={adaptation_latency,retry_outcome_sr}; judge=o1_llm_as_judge; kappa=0.77` — 14×4 매트릭스 셀 집계 + o1 judge 호출 + kappa calibration loop + MAST mode mapping table.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 08-01-0 | Cross-environment awareness oracle | A | standard | D | 4개 env heterogeneous obs/action 공간의 cross-benchmark metric 정의, 본질이 표준/벤치마크 |
| 08-01-1 | Environment freshness detector | A | skill | A | 4축 fingerprint + threshold evaluator drop-in, 표준 JSON I/O 단일 책임 |
| 08-02-2 | Environment freshness oracle (closed-loop) | A | hybrid | C | detector+policy는 skill wrap 가능, auto-pause/replan 발동은 Stop hook 필요 |
| 08-03-4 | Plan reconfiguration provenance | A | protocol | C | PROV-DM 봉투 schema는 skill verifier, 실제 emission은 planner step transition hook 필요 |
| 08-04-5 | Cross-environment reconfiguration oracle | A | standard | D | paired env + equivalent-action ontology가 필요한 cross-env 4축 metric 본질이 표준 |
| 08-05-6 | External change adaptation envelope | A | protocol | A | OTel gen_ai.* 5-field attribute + ed25519 envelope signer drop-in, hub_effort=2 |
| 08-06-7 | Cross-environment adaptation oracle | A | standard | D | MAST × env fingerprint 2D 매트릭스 + o1 LLM-judge 외부 의존, 본질이 표준/오라클 |
