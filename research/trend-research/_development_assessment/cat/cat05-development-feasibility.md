# Category 05 — 컨텍스트/Context

평가 기준: `research/trend-research/_development_assessment/CRITERIA.md` (4분류 A/B/C/D)
데이터 출처: `_skill_assessment/per_category/cat05_meta.json`, `_skill_assessment/per_project/cat05_projects.json`, `_skill_assessment/manifest_v1.json` (cat=05)

**A=3 / B=0 / C=2 / D=1 / total=6**

총 6개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 3개 (05-1-1, 05-2-5, 05-3-8)
- B. harness-development-feasible: 0개
- C. both: 2개 (05-1-0, 05-2-4)
- D. neither: 1개 (05-3-9)

---

## A. skill-development-feasible

### 05-1-1: Compression-decompression oracle
- artifact_type: skill
- tier: A (total 82)
- skill_portability: 4 / hub_integration_effort: 5
- depends_on: [] (enables 05-2-4, 05-2-5)
- 분류 사유: **A**. 입력이 `[original_prompt, compressed_prompt, llm_response]`, 출력이 `[compression_ratio, faithfulness_loss, envelope]`로 완전히 텍스트/JSON I/O이며 "압축 전후 faithfulness 손실 측정" 단일 책임 — CRITERIA A-1/A-2/A-3 충족. 기존 OSS(LLMLingua, FActScore) 위의 oracle 레이어로 하네스 코드를 건드리지 않고 오프라인 배치로 성립하므로 A-5 규모에도 부합.
- 선행 의존성: `depends_on = []` — 선행 미구현 리스크 없음. 오히려 cat05 체인의 루트 중 하나로 05-2-4·05-2-5를 enable.
- 구현 참고: manifest_template — compressors `[LLMLingua, LLMLingua-2, LongLLMLingua]` 어댑터 + `fact_scorer: FActScore`, `target_loss: ±2%` 임계값 판정과 envelope 기록기만 구현.

### 05-2-5: Atomic-fact boundary detector
- artifact_type: standard
- tier: A (total 73)
- skill_portability: 5 / hub_integration_effort: 3
- depends_on: [05-1-1]
- 분류 사유: **A**. artifact_type이 standard지만 CRITERIA §5("artifact_type과 개발 가능성은 별개")에 따라 재판정 — 실제 산출물은 `llm_response → [atomic_facts, boundary_provenance]` 단일 함수이고 decomposer(FActScore/SAFE/HHEM-2.1)라는 구체적 reference impl이 존재하여 D-5(reference impl 없음)에 해당하지 않음. cross-LLM 일치율 0.85 측정도 API 호출+집계만으로 되므로 A-1~A-3 충족.
- 선행 의존성: `depends_on = [05-1-1]`이고 05-1-1이 A(구현 가능)로 판정되어 CRITERIA A-4("의존 프로젝트가 모두 skill로 존재") 충족 — 다만 `boundary_decision_v1` schema 확정은 05-1-1의 envelope schema와 정합해야 함.
- 구현 참고: manifest_template — `schema: 'boundary_decision_v1'`, `target_agreement: cross_llm >= 0.85`, `target_tool_gap: <=5pct`를 검증 assertion으로 박아 decomposer 3종 비교 리포터로 구현.

### 05-3-8: Semantic chunking oracle
- artifact_type: skill
- tier: A (total 73)
- skill_portability: 4 / hub_integration_effort: 4
- depends_on: [05-1-0]
- 분류 사유: **A**. `corpus × retriever × llm × query_set × chunker_list`를 고정하고 chunker 한 변수만 바꾸는 결정론적 오프라인 비교(cat05_meta의 deterministic-comparison 패턴)로, 하네스 hook 없이 파일 입출력과 metric 계산만으로 Pareto frontier envelope을 낼 수 있어 A-1~A-3/A-5 충족.
- 선행 의존성: `depends_on = [05-1-0]` — 05-1-0은 C(코어는 skill로 wrap 가능)로 판정되므로 완전 차단은 아니지만, budget envelope schema가 없으면 Pareto envelope 필드가 임시 정의로 시작해야 하는 부분 의존.
- 구현 참고: manifest_template — chunkers `[fixed, recursive, semantic, late_chunking]`, metrics `[nDCG@10, RAGAS_context_precision, latency, cost]`, `pairwise_threshold: 5pct` 초과 시 알림.

---

## B. harness-development-feasible

해당 없음 (0개). cat05는 category_archetype이 "메타-관측 레이어"이고 shared_interface_proposal의 example_skills 6개가 모두 `skill/...` 네임스페이스로 제안되어, 순수 B(하네스 전용)로 분류될 항목이 없음.

---

## C. both

### 05-1-0: Adaptive context-budget allocator
- artifact_type: skill
- tier: S (total 85)
- skill_portability: 4 / hub_integration_effort: 4
- depends_on: [] (enables 05-3-8, 05-3-9)
- 분류 사유: **C**. `complexity_estimator + model_limits_db`로 `allocation_map`을 뽑는 코어는 순수 함수로 skill wrap 가능(C-1)하지만, `reallocator`와 `reversibility: ['raw','abstract','drop']`를 실제로 적용하려면 하네스의 context assembly 단계에 개입해야 하고(CRITERIA B-2), 50턴+ 장기 작업 중 재배분은 pre-call hook이 필요해 C-2 충족. 권고 skill → hook 순의 점진 도입도 가능(C-4).
- 선행 의존성: `depends_on = []` (per_project 기준) — 선행 미구현 차단 없음. 단 cat05_meta에서는 cross-category로 cat06-memory-portability / cat13-cost-accuracy-frontier가 언급되므로 envelope schema 공유 시 그쪽과 정합 필요.
- 구현 참고: manifest_template — 1단계는 `[messages, system_prompt, model_limits, sla] → [allocation_map, envelope_provenance]` dry-run skill, 2단계에서 `policy: 'GRPO-curriculum'` 재배분기를 하네스 pre-call hook에 연결.

### 05-2-4: RAG faithfulness cross-harness oracle
- artifact_type: skill
- tier: A (total 76)
- skill_portability: 4 / hub_integration_effort: 3
- depends_on: [05-1-1]
- 분류 사유: **C**. 채점부(Ragas/FaithJudge/FaithEval + Cohen's kappa 집계)는 standard I/O skill로 떼어낼 수 있으나(C-1), `harnesses: [langgraph, openai_agents_sdk]`에 동일 RAG를 **동시 실행**하려면 하네스별 실행 어댑터와 process spawn/trace 수집이 필요해 CRITERIA B-5(표준 skill I/O로 표현 불가능한 side effect) 및 B-4(다중 모듈)에 걸림 → C-2 충족.
- 선행 의존성: `depends_on = [05-1-1]`, 05-1-1이 A로 구현 가능하므로 실질 차단 없음. 다만 hidden failure 판정의 기준선이 05-1-1 envelope 및 05-2-5 boundary와 동일 schema여야 kappa 비교가 유효.
- 구현 참고: manifest_template — `stability_metric: 'cohens_kappa'`, `target_kappa: >=0.6`을 게이트로 두고 1단계는 이미 수집된 per-harness trajectory 파일 비교(skill), 2단계에서 harness runner 어댑터 추가.

---

## D. neither

### 05-3-9: GraphRAG entity-relation boundary detector
- artifact_type: standard
- tier: A (total 71)
- skill_portability: 5 / hub_integration_effort: 3
- depends_on: [05-1-0]
- 분류 사유: **D**. 본질이 GraphRAG entity/relation boundary "표준화"이며(D-2), 실행 대상이 `implementations: [GraphRAG, LazyGraphRAG, GraphRAG-DRIFT]`라는 외부 제품/구현에 전면 종속된다(D-4). cat05_meta는 이를 `graphrag_version: 'v2 | maintenance-mode'`, `community_selector: 'static | DRIFT-dynamic'`으로, 성과 수혜자를 "Microsoft Discovery/Azure Local 운영자"로 명시해 외부 스택 가용성 없이는 평가 가능한 자체 artifact가 성립하지 않음(D-5).
- 선행 의존성: `depends_on = [05-1-0]`(C 판정, 부분 가용) — 그러나 D 판정의 주된 이유는 선행 의존이 아니라 외부 GraphRAG/LazyGraphRAG 구현 의존이며, LazyGraphRAG budget grid 자체도 외부 구현이 제공해야 하는 값.
- 구현 참고: manifest_template — 외부 스택이 확보된다면 `boundary_prompts` 5종 이상 × `budget_grid: [100,500,1500]`으로 `jaccard_matrix`와 `cost_quality_curve`를 뽑는 래퍼(`target_jaccard: >=0.7`)로 격하 구현 가능하나, 현재 기준으로는 D.

---

## 요약 표

| ID | 이름 | tier | artifact_type | depends_on | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|---|
| 05-1-0 | Adaptive context-budget allocator | S | skill | [] | C | allocation_map 산출은 skill이나 재배분·reversibility 적용은 context assembly hook 필요 (B-2, C-1/C-2) |
| 05-1-1 | Compression-decompression oracle | A | skill | [] | A | prompt 3종 → faithfulness envelope의 순수 텍스트/JSON 단일 책임 oracle (A-1~A-3) |
| 05-2-4 | RAG faithfulness cross-harness oracle | A | skill | [05-1-1] | C | 채점·kappa 집계는 skill, LangGraph/OpenAI SDK 동시 실행은 harness 어댑터 필요 (B-4/B-5) |
| 05-2-5 | Atomic-fact boundary detector | A | standard | [05-1-1] | A | artifact_type=standard지만 FActScore/SAFE/HHEM reference impl 위 text→JSON skill로 성립 (§5, A-2) |
| 05-3-8 | Semantic chunking oracle | A | skill | [05-1-0] | A | 동일 조건 고정 후 chunker 한 변수만 바꾸는 결정론적 오프라인 Pareto 비교 (A-1~A-3) |
| 05-3-9 | GraphRAG entity-relation boundary detector | A | standard | [05-1-0] | D | boundary 표준화 + GraphRAG/LazyGraphRAG/Azure 외부 구현 전면 종속 (D-2, D-4, D-5) |
