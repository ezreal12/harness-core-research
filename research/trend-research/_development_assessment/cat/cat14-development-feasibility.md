# Category 14 — 학습/Learning

총 8개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 6개
- B. harness-development-feasible: 0개
- C. both: 1개
- D. neither: 1개

---

## A. skill-development-feasible

### 14-1-0: Reflection Quality Metric (Self-Grounded 반성 채점기)
- artifact_type: skill
- tier: S
- portability: 5
- depends_on: ["14-2-4"]
- 분류 사유: rubric 출력이 (accuracy_delta, step_reduction, self_grounded_flag) JSON 점수이고 입력이 reflection_text + trajectory 뿐 — 순수 evaluator는 표준 I/O(skill A의 5조항 모두 충족)로 100~1,000 LOC 내 구현 가능.
- 선행 의존성: 14-2-4 (cat14 내부, S-tier, 이미 같은 카테고리에 존재 — 의존 충족)
- 구현 참고: `{inputs:[reflection_text, paired_trajectory, downstream_run_trajectory], outputs:[accuracy_delta, step_reduction, self_grounded_flag, downgrade_decision], axes:[accuracy_delta, step_reduction, anti_self_contradiction], policy:Huang-2023-(-1.4pct), kappa_target:0.80}` — eval-callback hook 한 줄로 통합

### 14-2-4: Replayable Failure Case Library (실행 가능한 postmortem)
- artifact_type: standard (manifest) / skill (per-project assessment)
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: (executable_script + env_hash + MAST_4tuple) 3-tuple이 순수 데이터 artifact(JSON/JSONL)로 표현되며 replay_runner 자체는 별도 표준이지만 라이브러리 본체는 markdown+script drop-in skill — A의 5조항 모두 충족(단일 책임, 표준 I/O, harness 코드 비개입, 의존성 0, ~500 LOC).
- 선행 의존성: 없음 (의존성 free, 루트 노드)
- 구현 참고: `artifact={script:path, env:sha256, mast:{mode:N, category:str}, repro:cmd, harness:str}` — 결정론적 replay runner는 sub-skill로 분리 가능, 라이브러리는 plain JSON 저장소

### 14-2-5: Negative Skill Library (Anti-Pattern Index)
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: ["14-2-4", "14-1-0"]
- 분류 사유: (embedding + MAST label + weight) 임베딩 인덱스가 plain JSON+vector로 portable, retrieval도 lookup API 수준 — ExpeL DOWNVOTE 메커니즘 인라인화를 별도 skill로 분리, A의 5조항 충족.
- 선행 의존성: 14-2-4 (cat14 내부 S-tier) + 14-1-0 (cat14 내부 S-tier) — 두 선행 모두 동일 카테고리에 존재
- 구현 참고: `anti_pattern={id, sequence:[tool_call], embedding:vec, mast_label:str, weight:int, last_seen:ts}` — 기존 skill store에 append, planning 시점에 query

### 14-3-8: Feature-Conditioned Playbook Index (no-train 작업 적응 라우터)
- artifact_type: skill
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: (feature_axes 4개로 키잉한) playbook JSON + lookup 함수 = markdown + step list로 표현, O(1) lookup, retraining='never' — A의 5조항 모두 충족(단일 책임, 표준 I/O, harness 비개입, 의존성 0, ~300 LOC).
- 선행 의존성: 없음 (의존성 free, 루트 노드)
- 구현 참고: `playbook={features:{domain,depth,risk,tool_dependency}, modules:[id], order:[int], lookup_key:sha256}` — routing hook 한 줄로 dispatcher 통합

### 14-3-9: Bandit Strategy Selector (Online Per-Task Strategy Evaluator)
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: ["14-3-8"]
- 분류 사유: bandit state + arms + reward가 모두 portable JSON이고 LinUCB/Thompson은 ~50 LOC 표준 구현 — reward 신호만 harness callback에 의존하나 그 외 본체는 독립 skill로 분리 가능, A의 5조항 충족.
- 선행 의존성: 14-3-8 (cat14 내부 S-tier) — 동일 카테고리 내 충족
- 구현 참고: `selector={arms:[id], algo:{linucb, thompson, dag}, reward:{success, steps}, seed_pool:[id]}` — streaming online_update는 별도 worker로 분리 가능

### 14-4-13: Tool Schema Refiner (자동 도구 설명·인자 재작성기)
- artifact_type: skill
- tier: S
- portability: 4
- depends_on: ["14-2-4"]
- 분류 사유: schema candidate 생성 + A/B 평가가 self-contained skill이고 schema 자체가 JSON/MCP 수준으로 harness-agnostic — A의 5조항 충족(단일 책임, 표준 I/O, harness 비개입, 의존성은 cat14 내 충족, ~500 LOC).
- 선행 의존성: 14-2-4 (cat14 내부 S-tier) — 동일 카테고리 내 충족
- 구현 참고: `tool={name, description_variants:[str], param_names:[str], ab_winner:str, mcp_compat:bool}` — tool registration hook 차이는 harness adapter에서 흡수, 본체는 portable

---

## C. both

### 14-4-12: Recovery Topology Optimizer (Retry/Backtrack/Replan 자동 탐색)
- artifact_type: skill (manifest) / hybrid (per-project assessment)
- tier: A
- portability: 4
- depends_on: ["14-2-4"]
- 분류 사유: topology artifact(forward_nodes + backtrack_edges + meta_nodes)는 portable JSON 그래프로 skill 가능, MCTS+cost-safety Pareto simulator는 harness hook/retry callback 단계에 개입해야 의미 있음 — C의 4조항 모두 충족(코어 = skill, 전체 = harness hook, hybrid 명시, 점진 도입 가능).
- 선행 의존성: 14-2-4 (cat14 내부 S-tier) — 동일 카테고리 내 충족
- 구현 참고: `topology={forward_nodes:[id], backtrack_edges:[(from,to,trigger)], meta_nodes:[id], pareto:{cost,success}}` — 1단계: graph editor skill, 2단계: harness retry hook 통합

---

## D. neither

### 14-1-1: Cross-Harness Skill Portability Bench
- artifact_type: standard (manifest) / harness (per-project assessment)
- tier: A
- portability: 4
- depends_on: ["14-2-4"]
- 분류 사유: 본질이 cross-harness benchmark — 7개 하네스 adapter(Voyager/FRIDAY/ClaudeCode/Codex/OpenCode/DSPy/AutoGen), controlled task set, multi-model runner가 필요하고 portable한 본체가 아닌 측정 인프라 자체가 산출물 — D의 4번 조항(벤치마크/외부 의존)에 해당.
- 선행 의존성: 14-2-4 (cat14 내부 S-tier) — 동일 카테고리 내 충족이지만, 의존 충족 여부와 무관하게 본질이 benchmark
- 구현 참고: `bench={su_score, portability_index, harness_a, harness_b, task_set:path, model:sha}` — skill store에 들어가는 artifact가 아니라 별도 testbed 인프라

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 14-1-0 | Reflection Quality Metric | S | skill | A | 순수 evaluator: rubric JSON I/O, eval-callback 한 줄 hook, depends_on 충족 |
| 14-1-1 | Cross-Harness Skill Portability Bench | A | standard/harness | D | 본질이 cross-harness benchmark — 7개 adapter + testbed 인프라 자체가 산출물 |
| 14-2-4 | Replayable Failure Case Library | S | standard/skill | A | 3-tuple 데이터 artifact, drop-in skill, 의존성 free 루트 |
| 14-2-5 | Negative Skill Library | A | skill | A | JSON+vector 임베딩 인덱스, 두 선행 모두 cat14 내 충족 |
| 14-3-8 | Feature-Conditioned Playbook Index | S | skill | A | markdown+JSON lookup, retraining='never', 의존성 free |
| 14-3-9 | Bandit Strategy Selector | B | skill | A | bandit state portable JSON, LinUCB ~50 LOC, 선행 충족 |
| 14-4-12 | Recovery Topology Optimizer | A | skill/hybrid | C | topology JSON은 skill, MCTS+Pareto simulator는 harness hook 필요 |
| 14-4-13 | Tool Schema Refiner | S | skill | A | schema candidate + A/B self-contained, JSON/MCP portable, 선행 충족 |