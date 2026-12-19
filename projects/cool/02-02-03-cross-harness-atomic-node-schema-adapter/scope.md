# scope.md — 02-02-3 Cross-Harness Atomic Node Schema Adapter

## In scope (이 프로젝트가 직접 만드는 것)

### 표준 (single source of truth)

- **canonical atomic node JSON Schema 1종**: `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}` 4필드. (출처: `_skill_assessment/manifest_v1.json` 02-2-3 fields)
- **schema 0.1.0 spec 문서**: 필드별 정의·예시·제약·확장 규칙. `base_citations`의 GraphFlow(ICML 2026)·SGA-MCTS(ACL Findings 2026)·SAT-Graph API 필드를 매핑 표로 첨부. (출처: cat02_meta.json implementation_hint)
- **결정성 검증 스위트 스펙**: `determinism_suite: 'harness-portable-graph-isomorphism'` — 동일 작업 입력에 대해 다섯 하네스가 만든 노드 그래프의 의미 동형성을 어떻게 측정할지 메트릭 정의. (출처: per-project manifest_v1.json 02-2-3)

### 어댑터 (양방향 변환 라이브러리)

- **5종 어댑터 prototype (라운드트립 동등성 포함)**:
  - `pi ↔ canonical`
  - `hermes ↔ canonical`
  - `langgraph ↔ canonical`
  - `dspy ↔ canonical`
  - `openai_agents_sdk ↔ canonical`
  - 각 어댑터는 같은 노드를 두 번 왕복 변환했을 때 의미적으로 원본과 동등해야 함. (출처: cat02_meta.json shared_interface_proposal "chpc-canonicalizer")

### PoC (검증 단계)

- **chpc-canonicalizer skill (skill 단계)**: 한 방향 round-trip 검증 스킬. 표준 1장이 의미 있는지 빠르게 확인. C1 충족. (출처: cat02-development-feasibility.md 02-2-3 implementation_hint)
- **결정성 검증 harness prototype (harness 단계)**: `determinism_suite`가 harness hook 단계에서 자동 발화하도록 부착. C2·C4 충족.

### 인터페이스 정의 (다른 프로젝트가 의존할 표면)

- **5개 어댑터의 ID namespace 규칙** (예: `pi.nodes.v0.1.0`, `hermes.nodes.v0.1.0`).
- **`deterministic_primitive` 화이트리스트 ID 자리 표준**: 본 프로젝트는 화이트리스트 내용 정의는 02-2-4에 위임하되, 자리(`whitelist_id: string`)는 본 표준이 정의. (HANDOFF.md open questions 참조)

## Out of scope (이 프로젝트가 직접 만들지 않는 것)

- **결정론적 primitive의 실제 화이트리스트 정의** — 본 표준의 `deterministic_primitive` 필드가 화이트리스트 ID만 받게 하고, 실제 화이트리스트(intent_translation / semantic_anchor / narrative_synthesis 등)는 `02-2-4 Probability isolation enforcement` 영역. (출처: 02-2-4 manifest "primitives: {deterministic, stochastic}")
- **resource contract 필드(tokens, time, success_criteria)** — `02-3-6 Contract 보존 검증 harness` 영역. (출처: 02-3-6 manifest "contract_fields")
- **결정 envelope(support_graph_link, signature scheme)** — `02-3-7 Decision provenance envelope` 영역. canonical 노드 link를 support_graph_link 자리에 채우는 것은 downstream.
- **sub-agent lifecycle event 스키마** — `02-4-9 Hire/fire trace provenance` 영역.
- **cross-harness 토폴로지 동형성 측정 구현** — `02-4-11 Topology 변형 결정론성 측정` 영역.
- **cross-harness adapter primitive 구현 (cat01 layer)** — cat02_meta.json cross_category_links 주석에 따르면 cat01의 cross-harness adapter primitive가 hub 부착에 필요. 본 프로젝트는 표준 정의만 책임지고 cat01 어댑터 primitive는 별도.
- **GraphFlow / SGA-MCTS 재구현** — 두 연구의 원자 노드 개념을 본 스키마에 *매핑*할 뿐, 둘을 다시 구현하지는 않는다.
- **benchmark task set / scorer 구축** — 그 작업은 `02-1-0 Cross-harness guideline portability bench`(D=neither)와 `02-3-6` 등 다른 프로젝트의 영역.
- **특정 도메인(임상·법률·금융) 특화 검증** — GxP-Agent 케이스는 02-2-4의 인용 근거로만 사용. 본 표준은 도메인 중립.

## Completion criteria (이 프로젝트가 "끝났다"고 보는 기준)

### Tier 0 — 표준 1차 정의 (필수)

- [ ] canonical atomic node JSON Schema 0.1.0 spec 문서가 GitHub repo의 `schemas/canonical_node.v0.1.0.json`에 커밋됨.
- [ ] 4필드 각각에 대한 정의(description)·예시(example)·제약(constraints)이 spec 안에 명시됨.
- [ ] `base_citations` 3개(GraphFlow, SGA-MCTS, SAT-Graph API)와의 매핑 표가 README/스키마 메타에 포함됨.

### Tier 1 — 어댑터 라운드트립 통과 (C1 충족)

- [ ] 5개 어댑터 모두에서 round-trip 동등성 단위 테스트 통과 (canonical → Pi → canonical이 원본 의미 보존).
- [ ] 5개 하네스에서 같은 의미의 노드 5개를 canonical로 변환한 결과가 모두 동등한 node_id·필드를 가짐을 보여주는 데모.

### Tier 2 — 결정성 스위트 PoC (C2·C4 충족)

- [ ] `harness-portable-graph-isomorphism` 스위트 1차 버전이 동일 작업을 5개 하네스에 동시 입력해 노드 그래프 동형성 메트릭(node_match, edge_match, order_match, structural_equivalence)을 측정.
- [ ] cat01 cross-harness adapter primitive가 정의된 후 hub에 부착되는 통합 가이드라인 문서화.

### Tier 3 — 채택 선언 (rank 1 backbone 평가)

- [ ] 후행 5개 프로젝트(`02-2-4`, `02-3-6`, `02-3-7`, `02-4-9`, `02-4-11`) 중 최소 1개가 본 표준의 canonical 노드 ID로 자신을 표현하기 시작.
- [ ] 외부 GraphFlow / SGA-MCTS 저자와의 통합 가능성 논의 PR.

## Risks (실패/지연 위험)

### R1 — 표준화 전쟁

**내용**: GraphFlow와 SGA-MCTS가 각자 자기 노드 형식을 고수할 가능성. 본 4필드 스키마가 둘을 통합 못 하면 표준 자리는 채우지 못함.
**완화**: `base_citations`에 두 표준을 명시하고 매핑 표를 제공해 통합 *가능성*을 보여줌. 비협조 시에도 자체 표준으로 cat02 내부 6 프로젝트 통합에 집중.

### R2 — 표준은 정의됐으나 어댑터가 멈춤

**내용**: 4분류 C(both)는 skill + harness 둘 다 필요한데, 표준 draft까지만 만들고 5개 어댑터 작성에 들어가지 않으면 C2·C4 미충족으로 B 또는 A로 강등됨.
**완화**: Tier 1 라운드트립 테스트를 "완료의 정의"에 필수로 묶어 어댑터 작성을 강제.

### R3 — cat01 cross-harness adapter primitive 미정의 시 hub 통합 차단

**내용**: cat02_meta.json cross_category_links에 따르면 cat01이 선행돼야 hub에 부착 가능. 표준 자체는 즉시 작성 가능하나, 실제 hub 통합은 cat01 미완성 동안 지연 가능.
**완화**: 표준/어댑터/스위트 3 tier를 모두 cat01 의존 없이 끝낼 수 있게 분리. hub 통합은 Tier 3.

### R4 — schema_ref의 표현력 분쟁

**내용**: 다른 후행 프로젝트(`02-2-4`, `02-3-6`)가 schema_ref에 서로 다른 깊이의 정보를 원할 가능성. 너무 얕으면 연결 정보 손실, 너무 깊으면 본 표준이 의미 컨테이너까지 떠안음.
**완화**: schema_ref는 string ID (`uri-ref`-style)만 받고, 콘텐츠는 `02-3-7 Decision provenance envelope`의 `support_graph_link`처럼 별도 envelope에 위임.

### R5 — 화이트리스트 정의 위치 분쟁

**내용**: `deterministic_primitive` 필드의 화이트리스트(intent_translation / semantic_anchor / narrative_synthesis)를 본 프로젝트가 정의할지, 02-2-4가 정의할지 모호.
**완화**: 본 프로젝트는 화이트리스트 ID(string) *자리*만 정의. 화이트리스트 *내용*은 02-2-4로 명시적 위임.

### R6 — 5개 하네스의 메인터넌스 부담

**내용**: Pi / Hermes / LangGraph / DSPy / OpenAI Agents SDK 모두 활발히 발전 중. 어댑터가 본 프로젝트 출시에 맞춰 깨질 수 있음.
**완화**: 각 어댑터에 어댑터 버전과 하네스 버전을 명시하는 메타 필드를 schema에 둠 (`adapter_schema_version: string`, `target_harness_version: string`).

### R7 — 측정 가능한 효율 수치 부재

**내용**: 본 프로젝트 자체는 표준 정의이고 즉시 측정 가능한 cross-harness 효율 수치(예: +X% 비용 절감)가 안 보임. B축 cool 평가 시 약점이 됨.
**완화**: Tier 2의 결정성 스위트가 수치 메트릭을 제공하도록 설계. 본 프로젝트의 B축 가치는 직접 효율이 아니라 *후행 5 프로젝트의 B축을 가능케 함*이라는 점을 명시.
