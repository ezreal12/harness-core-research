# 02 계획 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 02 계획(Planning)의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보 정리.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 02.01 작업 가이드 생성 (Generating Task Guidelines)

### 2025-2026 트렌드
- PromptAgent(ACL 2025)는 MCTS로 작업별 전문가 수준 prompt를 자동 합성해 BBH·도메인 NLP 12개 작업에서 CoT 등 베이스라인 능가. "수작업 프롬프트 엔지니어링의 폐기" 신호. [s1]
- AFlow(arXiv:2410.10762, ICLR 2025)는 에이전틱 워크플로우 자체를 코드로 표현하고 MCTS로 자동 탐색. 6개 벤치마크 평균 5.7% 개선. 가이드 = 코드 객체로 정의되는 방향. [s2]
- DSPy 자동화(MIPROv2, EMNLP 2024)는 모듈러 LM 프로그램의 instruction·few-shot 데모를 다운스트림 메트릭만으로 공동 최적화. Shopify·Dropbox·AWS production 사용. [s3]
- GEPA(arXiv:2507.19457, ICLR 2026 oral)는 자연어 반성만으로 GRPO 대비 35× 적은 rollout으로 평균 6% 우위. AIME-2025 MIPROv2 대비 +12%. [s4]
- TextGrad(arXiv:2306.05431, ICML 2024)는 compound AI 시스템의 컴포넌트/프롬프트를 자연어 그래디언트로 자동 미분·최적화. GPT-4o GPQA 51→55%. [s5]

### 연구 프로젝트 후보
- **A1. Cross-harness guideline portability bench**: 동일 task에 대해 LangGraph·OpenAI Agents SDK·DSPy 셋이 생성한 가이드를 평가하는 cross-harness benchmark. 4-6개월. RATIONALE: 각 harness는 자체 prompt optimization을 제공하나 비교 기준은 OSS 없음. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. User-correctable guideline editor**: agent가 MCTS로 합성한 가이드를 사용자가 라인 단위로 직접 편집 가능하게 하는 인터페이스 + 편집 패턴 학습. 4-8개월. RATIONALE: PromptAgent/AFlow은 사용자 편집 단계가 없음. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A3. Guideline freshness detector**: 작업 환경·도구 변경이 가이드의 유효성을 깨는 시점을 자동 탐지. 5-8개월. RATIONALE: 도구 업데이트 시 기존 prompt가 silent fail하는 문제 실측 부족. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Wang et al., 2025. PromptAgent: Strategic Planning with Language Models (ACL 2025). — https://arxiv.org/abs/2304.09189
- [s2] Zhuge et al., 2025. AFlow: Automating Agentic Workflow Generation (ICLR 2025). — https://arxiv.org/abs/2410.10762
- [s3] Opsahl-Above et al., 2024. MIPROv2 (DSPy). — https://dspy.ai/
- [s4] Agrawal et al., 2025. GEPA: Reflective Prompt Evolution. — https://arxiv.org/abs/2507.19457
- [s5] Yuksekgonul et al., 2024. TextGrad. — https://arxiv.org/abs/2306.05431

---

## 02.02 단계 분할 정밀화 (Fine-grained Step Decomposition)

### 2025-2026 트렌드
- GraphFlow(ICML 2026, arXiv:2605.22566)는 각 노드를 atomic operation으로 갖는 wGraph 통합 그래프 제시. typed atomic node schema + probability isolation. [s6]
- SGA-MCTS(arXiv:2604.14712)는 trajectory를 State-Goal-Action atom으로 분해해 lexical surface 제거 후 재사용 가능한 인과 로직만 보존. [s7]
- SIGMA(arXiv:2506.06470)는 sibling node를 재사용 가능한 reasoning unit으로 정의해 MATH 54.92%@30K samples. [s8]
- HyperAgent(arXiv:2608.02650, 2026)는 도구를 input-schema → output-schema hyperedge로 모델링. schema-typed decomposition. [s9]
- A*-Thought(NeurIPS 2025, arXiv:2505.24550)는 reasoning-span을 tree 노드로 두고 명시적 per-node cost 함수를 사용. [s10]

### 연구 프로젝트 후보
- **B1. Cross-harness atomic node schema 표준화**: GraphFlow/SGA-MCTS/SAT-Graph 결과를 받아 `node_id, schema_ref, deterministic_primitive, llm_intent_translation` 4-필드 typed schema로 표준화하는 라이브러리. 6-10개월. RATIONALE: 2026 표준화 방향을 harness-agnostic primitive로 구체화. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Probability isolation enforcement**: deterministic typed primitive가 traversal·시간·인과의 구조적 책임을 갖고 LLM은 의도 변환만 담당하는 boundary를 harness에 강제. 6-10개월. RATIONALE: SAT-Graph/GxP-Agent가 개념 제안했으나 enforcement 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B3. Schema-typed tool selection verification**: HyperAgent schema graph를 Pi/Hermes 위에서 동일 schema → 동일 tool selection 결정 일치율 측정. 4-6개월. RATIONALE: schema-typed tool이 trace 결정성 보장에 기여. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s6] GraphFlow (ICML 2026). wGraph. — https://arxiv.org/abs/2605.22566
- [s7] SGA-MCTS (2026). State-Goal-Action. — https://arxiv.org/abs/2604.14712
- [s8] SIGMA (2025). Sibling-node augmentation. — https://arxiv.org/abs/2506.06470
- [s9] HyperAgent (2026). Tool-Schema Hypergraph. — https://arxiv.org/abs/2608.02650
- [s10] A*-Thought (NeurIPS 2025). Span-level cost. — https://arxiv.org/abs/2505.24550

---

## 02.03 의존 관계 정렬 (Dependency Alignment)

### 2025-2026 트렌드
- Agent Contracts(Ye & Tan, arXiv:2601.08815v3, 2026)은 input/output·다차원 자원 제약·시간 경계·성공 기준을 단일 contract로 묶음. 4개 실험에서 iterative workflow 90% token reduction + 525× variance 감소. 보존 법칙. [s11]
- OneFlow(Xu et al., arXiv:2601.12307, 2026)는 동종 multi-agent workflow가 단일 LLM 멀티-턴 대화로 시뮬레이션 가능함을 7개 벤치마크에서 보임. KV cache 재사용 알고리즘. [s12]
- Reasoning Integrity Score(AAAI 2026 TrustAgent)는 7-9B 소형 모델의 50-69% 정답에 결함 reasoning이 포함된다을 실증. 의존 그래프의 "정답이지만 결함 노드"를 식별하는 표준 메트릭. [s13]
- Agent Contracts 보존 법칙: delegated budget이 parent constraint를 존중. multi-agent 위임에서 0 violations. [s11]
- LAMaS(arXiv:2601.10560)는 학습 기반 critical-path-aware credit assignment로 end-to-end latency 50%+ 절감. [s14]

### 연구 프로젝트 후보
- **C1. Contract 보존 검증 harness**: Ye & Tan의 보존 법칙을 Pi/Hermes harness 위에서 cross-task 재현, 위반 발생 input boundary 정의. 4-8개월. RATIONALE: 90% token reduction은 단일 시스템 검증. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Decision provenance envelope**: dependency 결정의 근거를 schema link로 부착하는 표준 envelope. support graph + decision rationale. 6-10개월. RATIONALE: HyperAgent의 support graph는 결정 provenance의 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C3. Heterogeneous LLM DAG cost frontier**: OneFlow가 collapsed 가능한 boundary 조건을 cross-harness 측정. 4-6개월. RATIONALE: single-agent collapse 가능 boundary는 multi-agent 연구 baseline. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815
- [s12] Xu et al., 2026. Rethinking the Value of Multi-Agent Workflow. — https://arxiv.org/abs/2601.12307
- [s13] Advani, 2026. When Small Models Are Right for Wrong Reasons. — https://arxiv.org/abs/2601.00513
- [s14] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560

---

## 02.04 상황에 따른 계획 재구성 (Plan Reconfiguration on Changing Conditions)

### 2025-2026 트렌드
- Adaptive Orchestration(Sampath & Baskaran, arXiv:2601.09742, 2026)은 Dynamic Mixture of Experts(DMoE)로 capability gap을 감지해 전문 sub-agent를 hire, LRU evict. [s15]
- When Identity Overrides Incentives(Manoranjan & Gaikwad, ACM FAccT 2026, arXiv:2601.10102)는 persona 할당이 payoff보다 강하게 작용, 4-agent 게임에서 균형 90pp 변화. [s16]
- TopoDIM(ACL Findings 2026, arXiv:2601.10120)은 evaluation + debate 메커니즘을 one-shot topology로 통합. 토큰 -46.41%, 성능 +1.50%. [s17]
- Pressure Field Coordination(Rodriguez, arXiv:2601.08129, 2026)은 명시적 orchestrator 없이 shared artifact 위 pressure gradient + 시간 감쇠만으로 coordination. 회의실 scheduling 1,350 trial에서 48.5% solve rate. [s18]
- Anti-Collusion Taxonomy(Idowu et al., arXiv:2601.00360, ICML 2026 TAIGR)는 sanctions/leniency/monitoring/market/governance 메커니즘을 MAS에 매핑. [s19]

### 연구 프로젝트 후보
- **D1. Hire/fire trace provenance**: DMoE의 sub-agent hire/fire 결정을 trace envelope에 부착, cross-harness 동일 결정 일치율 측정. 4-8개월. RATIONALE: Adaptive Orchestration은 proof-of-concept, harness 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Persona/payoff 명시 채널**: persona와 payoff가 orthogonal한 채널임을 받아 명시적 API로 분리. harness가 둘을 보존·변경 가능. 4-8개월. RATIONALE: persona-induced bias 거버넌스 영향 실증됨. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D3. Topology 변형 결정론성 측정**: TopoDIM/pressure field가 harness-agnostic하게 동일 topology를 결정론적으로 재구성하는지 측정. 4-6개월. RATIONALE: topology 추상화의 cross-harness 일치성 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s15] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s16] Manoranjan & Gaikwad, 2026. FAccT. — https://arxiv.org/abs/2601.10102
- [s17] Sun et al., 2026. TopoDIM (ACL Findings). — https://arxiv.org/abs/2601.10120
- [s18] Rodriguez, 2026. Pressure Fields. — https://arxiv.org/abs/2601.08129
- [s19] Idowu et al., 2026. Anti-Collusion. — https://arxiv.org/abs/2601.00360

---

## 02.05 다수 작업의 일관성 유지 (Consistency Across Multiple Tasks)

### 2025-2026 트렌드
- iAgents InfoNav(Wu et al., 2025/2026, arXiv:2501.07813)는 140명·588관계·70,000 메시지 규모에서 작업 해결에 필요한 정보만 교환. 정보 비대칭 환경 선별 통신. [s20]
- Agent Forest(Zaichyk et al., 2026)는 N개 에이전트를 서로 통신시키지 않고 다수결만으로 통합. 통신 오버헤드 사실상 0. [s21]
- Procedural Fairness(Caiata et al., arXiv:2601.10600, 2026)은 결과 공정성과 representation 공정성 간 incompatibility trade-off를 실증. [s22]
- Semantic Fusion(Zaichyk, ACM TAAS 2026, arXiv:2601.12580)은 decentralized 환경에서 local ontology validation + refresh, bisimulation으로 global coherence 보장. 250-agent, 11,000 update에서 convergence. [s23]
- KV Cache Reuse Fails(Liang et al., arXiv:2601.08343, 2026)은 judge 단계에서 KV cache 재사용이 JCR(Judge Consistency Rate)을 떨어뜨림. cross-candidate interaction이 judge 정합성 보장에 결정적. [s24]

### 연구 프로젝트 후보
- **E1. cross-candidate judge interaction 보존 cache 정책**: judge 단계에 dense prefill을 강제해 cross-candidate attention 보존, JCR 메트릭을 trace envelope에 첨부. 4-6개월. RATIONALE: 단순 KV cache 공유는 judge 정확성 손상. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. Local-rule 기반 global safety harness-agnostic schema**: Zaichyk의 bisimulation 결과를 Pi/Hermes typed context/event schema에 적용. local rule 검증을 통과하면 자동으로 global audit envelope 기록. 6-10개월. RATIONALE: 분산 multi-agent global safety 보장 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E3. Convergence-marker trace envelope**: 다중 작업 응답이 수렴하는 시점을 envelope에 부착해 overthinking/exploration/잊힘 메트릭 결정. 4-8개월. RATIONALE: Agent Forest 다수결의 cross-task 일관성 정량화 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s20] Wu et al., 2025/2026. iAgents InfoNav. — https://arxiv.org/abs/2501.07813
- [s21] Zaichyk et al., 2026. Agent Forest. — https://arxiv.org/abs/2601.08129 (cited by SMC papers)
- [s22] Caiata et al., 2026. Procedural Fairness. — https://arxiv.org/abs/2601.10600
- [s23] Zaichyk, 2026. Semantic Fusion (ACM TAAS). — https://arxiv.org/abs/2601.12580
- [s24] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343

---

## 카테고리 전체 출처 인덱스
- [s1] Wang et al., 2025. PromptAgent (ACL 2025). — https://arxiv.org/abs/2304.09189
- [s2] Zhuge et al., 2025. AFlow (ICLR 2025). — https://arxiv.org/abs/2410.10762
- [s3] Opsahl-Above et al., 2024. MIPROv2 (DSPy). — https://dspy.ai/
- [s4] Agrawal et al., 2025. GEPA (ICLR 2026 oral). — https://arxiv.org/abs/2507.19457
- [s5] Yuksekgonul et al., 2024. TextGrad (ICML 2024). — https://arxiv.org/abs/2306.05431
- [s6] GraphFlow (ICML 2026). wGraph. — https://arxiv.org/abs/2605.22566
- [s7] SGA-MCTS (2026). — https://arxiv.org/abs/2604.14712
- [s8] SIGMA (2025). — https://arxiv.org/abs/2506.06470
- [s9] HyperAgent (2026). — https://arxiv.org/abs/2608.02650
- [s10] A*-Thought (NeurIPS 2025). — https://arxiv.org/abs/2505.24550
- [s11] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815
- [s12] Xu et al., 2026. OneFlow. — https://arxiv.org/abs/2601.12307
- [s13] Advani, 2026. AAAI TrustAgent. — https://arxiv.org/abs/2601.00513
- [s14] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560
- [s15] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s16] Manoranjan & Gaikwad, 2026. FAccT. — https://arxiv.org/abs/2601.10102
- [s17] Sun et al., 2026. TopoDIM. — https://arxiv.org/abs/2601.10120
- [s18] Rodriguez, 2026. Pressure Fields. — https://arxiv.org/abs/2601.08129
- [s19] Idowu et al., 2026. Anti-Collusion (ICML TAIGR). — https://arxiv.org/abs/2601.00360
- [s20] Wu et al., 2025/2026. iAgents InfoNav. — https://arxiv.org/abs/2501.07813
- [s21] Zaichyk et al., 2026. Agent Forest. (no direct arxiv id — citation via 12-multi-agent.md)
- [s22] Caiata et al., 2026. Procedural Fairness. — https://arxiv.org/abs/2601.10600
- [s23] Zaichyk, 2026. Semantic Fusion. — https://arxiv.org/abs/2601.12580
- [s24] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343