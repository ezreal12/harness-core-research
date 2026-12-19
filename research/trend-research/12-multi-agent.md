# 12 멀티에이전트 트렌드 리서치

> 카테고리 12 멀티에이전트의 2025-2026 트렌드와 연구 프로젝트 아이디어입니다.
> 모든 항목은 2025-2026 학술 자료에 기반하며 출처를 인용합니다.
> OSS 존재 여부는 `gh search repos`(GitHub API)로 검증했습니다.
> 카테고리 정렬 항목은 `research/sub-lists/12-multi-agent.md`입니다.

## 12.01 역할 분배 (Role Assignment)

### 2025-2026 트렌드

- **동적 역할 hire/fire 아키텍처**: Sampath & Baskaran (2026)은 "Self-Evolving Concierge System"에서 Dynamic Mixture of Experts(DMoE)로 capability gap을 감지해 전문 sub-agent를 "hire"하고 LRU로 evict하는 메타-인지 엔진을 제안. [trend-1]
- **공개된 LLM 에이전트 시장은 이미 크게 형성됨**: 2025-2026 OSS 메타 하네스(OpenHuman Rust/39k★, Haystack Apache-2.0/26k★, Edict MIT/16k★, Omnigent Apache-2.0/9k★, Astron-Agent iflytek)가 이미 역할 풀과 task 분배를 product-level로 제공 — "신규 동적 역할 분배"는 실질적으로 product feature로 흡수되는 추세. [oss-1][oss-2]
- **role-as-governance 발견**: Manoranjan & Gaikwad (ACM FAccT 2026)은 role-based persona가 payoff 정보를 압도해 equilibrium을 90pp까지 바꾸는 것을 4개 모델 × 53 환경 시나리오에서 증명 — "역할 분배 = 거버넌스 결정"으로 재정의. [trend-2]
- **persona→payoff 분리 가능성**: 위 논문은 persona 제거만으로는 Tragedy equilibrium에 도달하지 못하며, Qwen은 persona 제거 + payoff 명시 시에만 65-90% Tragedy에 도달 → persona와 payoff가 orthogonal한 채널임을 보임. [trend-2]
- **사회 자본 이론 기반 edge-level heterogeneous 협업**: SC-MAS(Zhao et al. 2026)는 MAS를 directed graph로 모델링해 agent pair별로 다른 collaboration 전략을 부여. MMLU +3.35% / 비용 -15.38%, MBPP +3.53% / 비용 -12.13%. [trend-3]

### 인용

- [trend-1] Sampath & Baskaran, 2026. Adaptive Orchestration: Scalable Self-Evolving Multi-Agent Systems. arXiv:2601.09742. — https://arxiv.org/abs/2601.09742
- [trend-2] Manoranjan & Gaikwad, 2026 (ACM FAccT 2026). When Identity Overrides Incentives: Representational Choices as Governance Decisions in Multi-Agent LLM Systems. arXiv:2601.10102. — https://arxiv.org/abs/2601.10102
- [trend-3] Zhao et al., 2026. SC-MAS: Constructing Cost-Efficient Multi-Agent Systems with Edge-Level Heterogeneous Collaboration. arXiv:2601.09434. — https://arxiv.org/abs/2601.09434
- [oss-1] openhuman — https://github.com/tinyhumansai/openhuman (Rust, GPL-3.0, 39k★)
- [oss-2] haystack — https://github.com/deepset-ai/haystack (Python, Apache-2.0, 26k★)

### 연구 프로젝트 아이디어

#### 12.01-A role assignment의 provenance 추적과 replay 가능성
- **설명**: Persona/role이 multi-agent policy와 분리 가능한 채널로 작용한다는 Manoranjan & Gaikwad (2026) 결과를 받아, (a) 각 역할 결정이 어떤 provenance/trace line에 기록되는지, (b) 같은 입력에서 persona를 ablation하면 동일 harness(Pi/Hermes)에서 결정이 어떻게 변하는지, (c) role 결정을 harness가 replay할 때 provenance envelope이 signed로 보존되는지를 측정한다.
- **OSS_EXISTS**: 표준 OSS 없음. AutoGen/MetaGPT/ChatDev/ApexRelay는 role 풀을 제공하지만 role 결정의 provenance 기록은 없음. sign envelope은 trace research에서 별개로 연구됨.
- **COMMERCIAL_ONLY**: 대부분 OSS로 제공되지만 role provenance 추적 기능은 어떤 harness에서도 상용/OSS 양쪽 다 제공하지 않음.
- **RATIONALE**: 기존 meta-harness(OpenHuman, Omnigent, Edict 등)는 role 풀과 캔버스 기반 동적 role 관리는 지원하지만 "role 분배 결정이 결과로 이어지는 causal chain"을 trace하는 도구는 부재. persona-induced bias를 harness 단위로 검증 가능.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.10102 (FAccT 2026), https://arxiv.org/abs/2601.09742 (Adaptive Orchestration)
- **기간**: 4-8개월

#### 12.01-B edge-level heterogeneous collaboration의 비용-품질 frontier 측정
- **설명**: SC-MAS(Zhao et al. 2026)가 제시한 directed-graph의 edge별 collaboration 전략 선택(동일 모델 내에서 6가지 collaboration mode)을 Pi/Hermes harness 위로 옮겨 동일 입력에서 정확도·토큰·latency trade-off를 측정. 동종(homogeneous) vs 이종(heterogeneous) 협업이 quality-cost frontier를 어떻게 이동시키는지 정량화.
- **OSS_EXISTS**: OpenHuman/Omnigent/Agency-Agents 등 OSS meta-harness는 있지만 edge-level 협업 전략 라이브러리는 부재(에이전트 노드는 정의되어 있어도 노드간 협업 방식을 명시적으로 선택·교체하는 표준 라이브러리는 없음).
- **COMMERCIAL_ONLY**: 아니오 (SC-MAS 자체는 학술 prototype, meta-harness들은 product-level이나 edge-level 전략 선택은 미지원).
- **RATIONALE**: heterogeneous 협업이 일관된 정확도 이득(+3.35~3.53%)과 비용 절감(-12~15%)을 동시에 보이지만, harness-agnostic 측정 corpus가 없음. 본 연구는 harness 간 replay corpus에 SC-MAS를 얹어 cross-harness 측정.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.09434
- **기간**: 4-6개월

## 12.02 에이전트 선택 (Agent Selection)

### 2025-2026 트렌드

- **Training-free iterative routing**: Wu et al. (v2 2026) RIRS는 knowledge-sovereignty 제약 하 RAG agent 시스템에서 "어느 agent에게 라우팅할지"를 학습 없이 결정. multi-hop 질의는 iterative aggregation으로 해결하며 broadcast-to-all을 회피해 latency와 noisy context를 동시에 줄임. [sel-1]
- **자율 hard-cap 작은 모델 협업이 큰 단일 모델을 이김**: Żywot et al. (2026)은 orchestrator + restricted-communication sub-agent로 구성된 작은 multi-agent 시스템이 도구집약 벤치마크에서 단일 대형 모델을 이기는 것을 입증. 특히 "orchestrator의 reasoning capability가 sub-agent보다 더 큰 영향"을 가지며 sub-agent reasoning은 오히려 negative benefit을 보임. [sel-2]
- **Self-Evolving Concierge + 비용 최적화**: Sampath & Baskaran (2026)은 capability gap detection + LRU eviction + Surgical History Pruning으로 "tokens vs task success"를 자동 조절. 정적 swarm보다 토큰을 줄이면서 success rate 유지. [sel-3]
- **다중 모델 heterogeneous MAS의 KV 캐시 비호환 노출**: Xu et al. (2026, "Rethinking the Value of Multi-Agent Workflow")는 homogeneous workflow가 단일 agent + multi-turn conversation으로 simulation 가능함을 보이며 KV 캐시 공유 시 cross-LLM 한계를 짚음. [sel-4]
- **OneFlow 알고리즘**: 위 Xu et al. (2026)은 single-agent 실행에 workflow를 자동 맞춤 알고리즘을 제안. [sel-4]

### 인용

- [sel-1] Wu et al., 2025/2026. Talk to Right Specialists: Iterative Routing in Multi-agent Systems for Question Answering. arXiv:2501.07813v2. — https://arxiv.org/abs/2501.07813
- [sel-2] Żywot et al., 2026. Can Small Agents Collaborate to Beat a Single Large Language Model? arXiv:2601.11327. — https://arxiv.org/abs/2601.11327
- [sel-3] Sampath & Baskaran, 2026. Adaptive Orchestration. arXiv:2601.09742. — https://arxiv.org/abs/2601.09742
- [sel-4] Xu et al., 2026. Rethinking the Value of Multi-Agent Workflow: A Strong Single Agent Baseline. arXiv:2601.12307. — https://arxiv.org/abs/2601.12307

### 연구 프로젝트 아이디어

#### 12.02-A capability-based 에이전트 선택과 provenance 결합
- **설명**: RIRS가 training-free로 agent corpus summary를 embedding space에 저장하고 routing하는데, 본 프로젝트는 (a) RIRS와 (b) capability provenance trace를 결합해 "어느 agent가 어떤 근거로 선택되었는지" replay 가능하게 만든다. cross-harness(Pi/Hermes) 동일 routing 결정 일치율 측정.
- **OSS_EXISTS**: RIRS는 연구 prototype, 동일 routing을 제공하는 OSS는 Haystack/OpenHuman/Omnigent/Edict 정도이나 "routing 결정 provenance"는 어디에도 기록되지 않음. AutoGen은 routing은 하지만 provenance 없음.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: capability routing은 사실상 모든 OSS가 지원하지만 routing 결정의 근거(capability 측정 자체)는 별개의 측정 없이 발생 — 자체 self-audit 가능 메커니즘 도입 필요.
- **SOURCE_LINKS**: https://arxiv.org/abs/2501.07813, https://arxiv.org/abs/2601.11327
- **기간**: 4-8개월

#### 12.02-B orchestrator capacity vs sub-agent capacity의 분리 측정
- **설명**: Żywot et al. (2026)은 orchestrator reasoning이 압도적이고 sub-agent reasoning이 오히려 negative benefit이라 주장. 본 연구는 (a) Pi/Hermes의 harness-level orchestrator와 (b) application-level sub-agent LLM을 분리 측정하고, (c) "sub-agent reasoning 강제 on/off"가 성공률·토큰·latency에 미치는 영향을 cross-task로 측정.
- **OSS_EXISTS**: 연구 prototype. OpenHuman/Omnigent 등은 orchestrator + sub-agent 구조는 제공하지만 "어느 레벨의 reasoning을 켤지"를 측정하는 표준 harness는 부재.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: Żywot et al. (2026) 결과는 "sub-agent에 reasoning 활성화"가 ROI가 음수일 수 있음을 시사하지만, task corpus와 harness에 따라 결과가 다를 수 있어 cross-harness replay corpus에서 재현성을 평가할 가치가 큼.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.11327
- **기간**: 3-6개월

#### 12.02-C OneFlow (single-agent로 collapsed multi-agent)의 결정론성 측정
- **설명**: Xu et al. (2026)은 많은 multi-agent workflow가 단일 agent + multi-turn + KV cache 재사용으로 동일 정확도를 낼 수 있음을 보였다. 본 연구는 OneFlow가 collapsed하는 boundary 조건(동일 모델 vs 이종 모델)을 cross-harness에서 측정하고, "왜 single-agent가 실패하는 heterogeneous 케이스"의 프롬프트를 보존해 future heterogeneous baseline의 최소 기준선을 만든다.
- **OSS_EXISTS**: 단일 agent + KV cache 분석 도구는 langchain/llama-index 등 일반 LLM 툴킷에 있으나 OneFlow가 자동 구축하는 "single-agent로 collapse 가능한 multi-agent design boundary" 테스트는 표준 부재.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: homogeneous workflow는 single-agent로 collapse 가능하다는 결과는 multi-agent 연구 전반의 "왜 진짜 heterogeneous가 더 나은가" 기준선을 제시함. 본 연구는 그 기준선을 harness-agnostic하게 측정·저장.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.12307
- **기간**: 4-6개월

## 12.03 통신량 최적화 (Communication Optimization)

### 2025-2026 트렌드

- **One-shot topology generation**: Sun et al. (ACL Findings 2026) TopoDIM은 evaluation + debate 메커니즘을 one-shot topology로 통합해 multi-round dialog 없이 heterogeneous communication을 구성. 토큰 -46.41%, 성능 +1.50%. [comm-1]
- **Pressure field + temporal decay**: Rodriguez (2026)은 명시적 orchestrator를 제거하고 shared artifact 위 pressure gradient + 시간 감쇠만으로 coordination을 유도. 회의실 scheduling 1,350 trial에서 conversation baseline 12.6% vs 48.5%, hierarchical 0.4% vs 1.5%. Temporal decay 비활성 시 -10pp. [comm-2]
- **Agent Contracts (보존법칙)**: Ye & Tan (v3 2026)는 Contract Net Protocol(1980)을 "resource-bounded execution"으로 확장해 input/output + 다차원 자원 제약 + 시간 경계 + 성공 기준을 한 객체에 묶음. 4개 실험에서 iterative workflow 90% token reduction + 525x variance 감소, multi-agent delegation 보존 위반 0건. [comm-3]
- **Latency-aware orchestration**: Shi, Zheng & Lou (2026) LAMaS는 critical-path-aware credit assignment로 end-to-end latency를 50% 이상 줄이면서 정확도 유지. training-time graph + inference-time runtime controller로 분리 설계. [comm-4]
- **Edge-level heterogeneous 협업**: SC-MAS(상호 참조)는 노드간 협업 모드를 명시적으로 다양화해 dynamic interaction topology에서 통신 토큰을 줄임. [comm-5]

### 인용

- [comm-1] Sun et al., 2026 (ACL Findings Camera Ready). TopoDIM: One-shot Topology Generation of Diverse Interaction Modes for Multi-Agent Systems. arXiv:2601.10120v2. — https://arxiv.org/abs/2601.10120
- [comm-2] Rodriguez, 2026. Emergent Coordination in Multi-Agent Systems via Pressure Fields and Temporal Decay. arXiv:2601.08129. — https://arxiv.org/abs/2601.08129
- [comm-3] Ye & Tan, 2026. Agent Contracts: A Formal Framework for Resource-Bounded Autonomous AI Systems. arXiv:2601.08815v3. — https://arxiv.org/abs/2601.08815
- [comm-4] Shi, Zheng & Lou, 2026. Learning Latency-Aware Orchestration for Multi-Agent Systems. arXiv:2601.10560v2. — https://arxiv.org/abs/2601.10560
- [comm-5] Zhao et al., 2026. SC-MAS. arXiv:2601.09434. — https://arxiv.org/abs/2601.09434

### 연구 프로젝트 아이디어

#### 12.03-A Agent Contracts의 cross-harness 보존 검증
- **설명**: Ye & Tan (2026)의 Agent Contracts는 보존 법칙("delegated budgets respect parent constraints")을 multi-agent delegation에서 0 violations로 보이지만, 단일 academic prototype. 본 연구는 (a) Pi/Hermes harness에서 동일 보존 법칙이 유지되는지, (b) token·latency·variance 절감이 cross-harness에서 재현되는지, (c) 보존 위반이 일어날 수 있는 input boundary를 정의.
- **OSS_EXISTS**: 표준 OSS 없음. SC-MAS/LAMaS/TopoDIM은 모두 독립 prototype이고 통합된 "agent contract" 표준은 부재. AutoGen에는 cost-tracking 메커니즘이 일부 있으나 formal contract는 아님.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: 90% token reduction / 525x variance 감소는 매우 큰 효율 이득이지만 단일 시스템 검증 — Pi/Hermes harness-agnostic하게 동일 효과가 재현되는지 확인 필요.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.08815
- **기간**: 4-8개월

#### 12.03-B TopoDIM/pressure-field 토폴로지의 replay 안정성
- **설명**: Sun et al. (ACL Findings 2026) TopoDIM과 Rodriguez (2026) pressure field는 둘 다 명시적 메시지 패싱 없이 topology로 통신을 압축. 본 연구는 (a) 두 방법을 같은 harness에서 비교, (b) topology 결정이 harness-agnostic하게 결정론적인지(같은 입력에서 같은 topology), (c) topology 구조가 trace envelope에 signed로 보존 가능한지 측정.
- **OSS_EXISTS**: 표준 OSS 없음. OpenHuman/Haystack은 일반 메시지 bus를 제공하지만 "topology as artifact"는 부재.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: TopoDIM의 46% 토큰 감소와 pressure-field의 48.5% solve rate는 인상적이나, harness를 가로질러 같은 topology가 재구성되는지·확인 가능한지가 본 연구의 검증 포인트.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.10120, https://arxiv.org/abs/2601.08129
- **기간**: 4-6개월

## 12.04 결과 통합 (Result Aggregation / Integration)

### 2025-2026 트렌드

- **KV 캐시 재사용이 judge를 망가뜨림**: Liang et al. (2026)은 multi-agent 후보 응답 집계에서 KV 캐시 재사용이 judge의 일관성을 떨어뜨림을 보임. Judge Consistency Rate (JCR) 진단으로 cross-candidate attention이 약해지는 failure mode를 분리. [agg-1]
- **Verifiable decentralized aggregation**: Zaichyk (ACM TAAS 2026)의 Semantic Fusion은 decentralized 환경에서 local ontology validation + refresh로 global coherence를 유지. bisimulation theorem으로 local 검증이 글로벌 보장과 동치임을 증명. 250-agent, 11,000 update에서 convergence 입증. [agg-2]
- **Cross-LLM pair-rail 구조**: Canhada Labs `ceo-orchestration`(MIT, OSS 2026)은 "structured team under CEO protocol" + tamper-evident audit log + cross-LLM pair-rail을 결합 — 결과 통합이 단일 LLM judge에 의존하지 않음. [agg-3]
- **OFL / multi-agent debate 기반 합의**: 위에서 인용된 "Quorum" (high-stakes evaluation), "Dialectic-AI" (RAG + multi-agent debate)도 결과 통합 패턴으로 MAD 기반 합의 또는 ensemble을 채택. [agg-4]
- **Auto-evaluation ensemble**: arXiv:2601.03328 (Renney et al. 2026)의 empirical evaluation paper도 control-flow 전략을 제시하며 multi-agent 결과 통합을 design pattern화. [agg-5]

### 인용

- [agg-1] Liang et al., 2026. When KV Cache Reuse Fails in Multi-Agent Systems: Cross-Candidate Interaction is Crucial for LLM Judges. arXiv:2601.08343. — https://arxiv.org/abs/2601.08343
- [agg-2] Zaichyk, 2026. Semantic Fusion: Verifiable Alignment in Decentralized Multi-Agent Systems. arXiv:2601.12580. — https://arxiv.org/abs/2601.12580
- [agg-3] Canhada Labs ceo-orchestration — https://github.com/Canhada-Labs/ceo-orchestration (Python, MIT)
- [agg-4] Quorum — https://github.com/launis/quorum; Dialectic-AI — https://github.com/Prateek-845/Dialectic-AI
- [agg-5] Renney et al., 2026. LLM-Enabled Multi-Agent Systems: Empirical Evaluation and Insights into Emerging Design Patterns & Paradigms. arXiv:2601.03328. — https://arxiv.org/abs/2601.03328

### 연구 프로젝트 아이디어

#### 12.04-A judge-LLM aggregation의 KV-캐시 영향 정량화 + replay corpus
- **설명**: Liang et al. (2026)이 보인 "KV 재사용이 judge 일관성을 떨어뜨린다"는 발견은 토큰 절감과 결과 통합 품질의 trade-off를 짚는다. 본 연구는 (a) Pi/Hermes에서 judge가 결과를 통합할 때 KV 재사용 수준을 단계적으로 변화시키며 JCR을 측정, (b) cross-harness 동일 judge 결정 일치율, (c) cross-candidate attention 부재가 결과 통합 실패로 가는 패턴 catalog.
- **OSS_EXISTS**: 표준 OSS 없음. CEO-orchestration은 cross-LLM pair-rail을 채택하지만 JCR 측정 도구는 없음. 일반 KV cache proxy는 vLLM/TGI/TensorRT-LLM에 있지만 judge-specific 측정은 부재.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: 토큰 비용 최적화의 blind spot이 judge 단계에 있음을 Liang et al. (2026)이 입증했지만 단일 모델/단일 벤치마크. cross-harness + cross-task 측정이 필요한 영역.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.08343
- **기간**: 4-6개월

#### 12.04-B Semantic Fusion bisimulation 기반 local verification schema
- **설명**: Zaichyk (2026)의 Semantic Fusion은 local validation이 global 보장과 동치(bisimulation)임을 증명. 본 연구는 (a) Pi/Hermes의 typed context/event schema에 bisimulation-style verification을 도입, (b) 결과 통합 결과(sub-agent output)가 local rule 검증을 통과하면 자동으로 global audit envelope에 기록되는 경량 reference 구현, (c) cross-harness 동일 bisimulation 결과.
- **OSS_EXISTS**: 표준 OSS 없음. Zaichyk의 reference architecture가 있으나 harness 통합은 없음.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: "분산 multi-agent 시스템의 local rule은 global safety를 보장한다"는 bisimulation 결과는 harness-agnostic verification 가능성을 보여줌. 본 연구는 이를 harness 차원에서 적용.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.12580
- **기간**: 6-10개월

## 12.05 집단 오류 억제 (Group Error Suppression)

### 2025-2026 트렌드

- **Conformity dynamics는 topology-dependent**: Han, Tan, Yu, Zheng & Tang (2026 under review)은 misinformation detection task에서 topology가 conformity를 결정함을 보임. Centralized는 즉시 결정하지만 hub 능력에 민감하고 same-model alignment 편향이 있음. Distributed는 robust하지만 connectivity 증가 시 "wrong-but-sure cascade" 위험. [sup-1]
- **Identity > Incentive**: Manoranjan & Gaikwad (ACM FAccT 2026, 상호 참조)는 "persona 할당이 payoff 정보보다 강하다"는 것을 90pp 차이로 입증 — 역할 정체성 자체가 거버넌스. [sup-2]
- **Anti-collusion 메커니즘 taxonomy**: Idowu, Almasoud & Alfahid (ICML 2026 TAIGR + Knowledge-Based Systems 2026)는 인류의 반독점 메커니즘(sanctions, leniency/whistleblowing, monitoring/auditing, market design, governance)을 MAS에 매핑. attribution 문제, identity fluidity, beneficial cooperation vs harmful collusion 경계 문제를 open challenges로 식별. [sup-3]
- **Procedural fairness (core-stable Nash welfare)**: Caiata, Blair & Larson (2026)은 결과를 넘어 과정의 공정성(equal voice, representation)을 MA-MAB에 formalize. outcome-based fairness와 representation-based fairness는 incompatibility trade-off가 있음을 증명. [sup-4]
- **MAD 확장과 한계**: Quorum(고위험 평가), Dialectic-AI(RAG + 사실 검증 MAD) 등 OSS 시스템들이 MAD를 적용해 echo chamber를 깸. [sup-5]

### 인용

- [sup-1] Han, Tan, Yu, Zheng & Tang, 2026 (under review). Conformity Dynamics in LLM Multi-Agent Systems: The Roles of Topology and Self-Social Weighting. arXiv:2601.05606. — https://arxiv.org/abs/2601.05606
- [sup-2] Manoranjan & Gaikwad, 2026 (ACM FAccT 2026). When Identity Overrides Incentives. arXiv:2601.10102. — https://arxiv.org/abs/2601.10102
- [sup-3] Idowu, Almasoud & Alfahid, 2026 (ICML TAIGR 2026, Knowledge-Based Systems). Mapping Human Anti-collusion Mechanisms to Multi-agent AI Systems. arXiv:2601.00360. — https://arxiv.org/abs/2601.00360
- [sup-4] Caiata, Blair & Larson, 2026. Procedural Fairness in Multi-Agent Bandits. arXiv:2601.10600v2. — https://arxiv.org/abs/2601.10600
- [sup-5] Quorum — https://github.com/launis/quorum; Dialectic-AI — https://github.com/Prateek-845/Dialectic-AI

### 연구 프로젝트 아이디어

#### 12.05-A topology-aware conformity 가드 (cross-harness)
- **설명**: Han et al. (2026)은 topology가 conformity dynamics를 결정하고 "wrong-but-sure cascade"가 connectivity 증가 시 더 강해진다고 입증. 본 연구는 (a) Pi/Hermes의 harness가 노출하는 communication topology abstraction 위에서 conformity 가드를 설계, (b) cascade 발생을 사전 탐지하는 메트릭을 도입, (c) 같은 topology에 대해 harness 간 동일 가드 효과 검증.
- **OSS_EXISTS**: 표준 OSS 없음. Quorum/CEO-orchestration 등은 debate 기반 오류 억제를 채택하지만 "topology-aware conformity 가드"는 부재.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: topology라는 단일 변수가 robustness/efficiency/failure mode를 모두 좌우한다는 Han et al. 결과를 받아, harness가 topology를 결정할 수 있는 인터페이스를 가진 경우 그 인터페이스에 guard를 넣는 연구.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.05606
- **기간**: 4-8개월

#### 12.05-B anti-collusion 측정 가능한 attribute + identity fluidity 탐지
- **설명**: Idowu et al. (2026)이 taxonomy로 정리한 5개 메커니즘(sanctions/leniency/monitoring/market/governance)을 실측 가능한 attribute로 분해하고, "agent fork나 모델 변경 후 동일 정체성을 유지하는가"라는 identity fluidity 문제를 harness-agnostic 스키마로 측정. Pi/Hermes에서 동일 input → 동일 attribution이 유지되는지 검증.
- **OSS_EXISTS**: 표준 OSS 없음. 일반 IDS는 있지만 anti-collusion + identity fluidity 동시 측정은 없음.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: 5개 메커니즘에 대한 측정 가능한 attribute 정의가 없으면 "anti-collusion 효과" 자체가 주장으로 남는다. harness-agnostic schema로 측정 가능성을 제공.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.00360
- **기간**: 6-10개월

#### 12.05-C procedural fairness + representation 측정에 provenance 트래킹
- **설명**: Caiata et al. (2026)은 procedural fairness가 outcome-based fairness와 incompatible trade-off가 있음을 입증. 본 연구는 (a) multi-agent 그룹 결정에서 "equal voice / representation" 측정을 trace envelope에 통합, (b) harness 위 동일 input → 동일 representation 측정 일치, (c) marketplace orchestration research flow 결과가 outlier일 때 representation provenance로 사후 분석.
- **OSS_EXISTS**: 표준 OSS 없음. 일반 bandit fairness library(FairML 등)는 multi-agent × procedural fairness는 다루지 않음.
- **COMMERCIAL_ONLY**: 아니오.
- **RATIONALE**: outcome-based fairness만 측정하는 기존 metric에서 procedure까지 측정하도록 확장하면 "왜 불공정한 결정이 일어났는지" 사후 분석이 가능.
- **SOURCE_LINKS**: https://arxiv.org/abs/2601.10600, https://arxiv.org/abs/2601.10102
- **기간**: 4-8개월

---

## 카테고리 전체 트렌드 요약 표

| 2차 주제 | 핵심 트렌드(2025-2026) | 대표 출처 | 신뢰도 |
| --- | --- | --- | --- |
| 역할 분배 | persona-as-governance, edge-level heterogeneous collaboration, self-evolving concierge | arXiv:2601.10102, arXiv:2601.09434, arXiv:2601.09742 | 높음 |
| 에이전트 선택 | training-free iterative routing, 작은 모델 협업 > 큰 단일 모델, OneFlow collapse | arXiv:2501.07813, arXiv:2601.11327, arXiv:2601.12307 | 높음 |
| 통신량 최적화 | one-shot topology generation, pressure field coordination, Agent Contracts conservation, latency-aware orchestration | arXiv:2601.10120, arXiv:2601.08129, arXiv:2601.08815, arXiv:2601.10560 | 높음 |
| 결과 통합 | KV-cache reuse가 judge를 망가뜨림, decentralized bisimulation-verified aggregation, cross-LLM pair-rail | arXiv:2601.08343, arXiv:2601.12580, github:Canhada-Labs/ceo-orchestration | 중간-높음 |
| 집단 오류 억제 | topology-aware conformity, identity > incentive, anti-collusion taxonomy, procedural fairness | arXiv:2601.05606, arXiv:2601.10102, arXiv:2601.00360, arXiv:2601.10600 | 높음 |

## 카테고리 전체 OSS 환경 인덱스

다음을 주의: 2026년 현재, multi-agent OSS meta-harness는 이미 product-level이 되어 있다(아래 표 참고). 따라서 본 카테고리에서 제안하는 모든 연구 아이디어는 "기존 meta-harness 위에서 측정·기록·재현 가능성을 추가"하는 방향으로 정렬된다.

| 저장소 | 설명 | 별 | 라이선스 |
| --- | --- | --- | --- |
| openhuman | local-first memory + agent fleet orchestrator | 39k★ | GPL-3.0 |
| haystack | AI orchestration framework + multi-agent pipeline | 26k★ | Apache-2.0 |
| agency-agents-zh | 267 plug-and-play AI expert roles + DAG orchestrator | 20k★ | MIT |
| edict | 三省六部제 multi-agent orchestration | 16k★ | MIT |
| omnigent | meta-harness across Claude Code/Codex/Cursor/Pi | 9.5k★ | Apache-2.0 |
| astron-agent | enterprise-grade agentic workflow platform | (성숙) | (mixed) |
| ceo-orchestration | structured team under CEO protocol + audit log | (신생) | MIT |

## 가드레일

- 본 카테고리 아이디어는 모두 **하네스-agnostic 측정·기록 측면**에 집중한다. 특정 LLM/모델 라우터, 특정 도메인 vertical SaaS, 일반 AI assistant는 범위 밖이다.
- 모든 제안이 commercial-only 영역(예: 특정 LLM vendor의 closed agent suite)을 대체하려는 것이 아니다. 위 표 OSS 위에 얹는 **측정·비교·재현 인프라** 형태다.
- 본 프로젝트의 [PROJECT_STRATEGY.md](../../PROJECT_STRATEGY.md)에 따라 결과는 Pi/Hermes 두 baseline에 재현되어야 한다.

> 본 문서는 2025-2026 arXiv cs.MA 목록과 본 프로젝트의 `sub-lists/12-multi-agent.md`(2024 자료)를 결합해 갱신되었다. 백업 출처 본문은 별도 디렉터리에 추가하지 않았다(필요 시 [s1]-[trend-3] 등의 URL로 직접 fetch).