# 04 행동 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 04 행동(Action)의 2차 주제 4개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 04.01 작업 단위 분할 (Task Unit Decomposition)

### 2025-2026 트렌드
- Yin Li (arXiv:2601.00828, 2026) "Decomposing LLM Self-Correction: The Accuracy-Correction Paradox and Error Depth Hypothesis": 자기교정을 (i) error detection / (ii) error localization / (iii) error correction의 3-하위 역량으로 분해. 더 강한 모델(DeepSeek 94%)이 약한 모델(GPT-3.5 66%)보다 자기교정률은 오히려 낮다(16.7% vs 26.8%). Accuracy-Correction Paradox + Error Depth Hypothesis. [s1]
- Patricio Vera (arXiv:2601.01011, 2026) "Intention Collapse: Intention-Level Metrics": intention space I에서 (i) intention entropy H_int(I), (ii) effective dimensionality d_eff(I), (iii) recoverability Recov(I)의 3개 pre-collapse 메트릭 정의. Mistral/LLaMA/Qwen-7B CoT GSM8K +13.1pp. [s2]
- Sun et al. (arXiv:2501.02152, 2025) "Table as Thought": 사고 과정을 표 스키마(행=순차 단계, 열=제약·맥락)로 분해해 self-verification까지 반복 채움. [s3]
- Mai et al. (arXiv:2512.01311, 2025-12) "CuES: A Curiosity-driven and Environment-grounded Synthesis Framework for Agentic RL": 사전 정의 작업이 없는 환경에서 intrinsic curiosity로 환경 affordance를 탐색·추상화해 재사용 가능한 task schema를 생성. AppWorld/BFCL/WebShop. [s4]
- Xu et al. (arXiv:2601.12307, 2026) "Rethinking the Value of Multi-Agent Workflow (OneFlow)": 동종 LLM 기반 multi-agent workflow가 단일 LLM 멀티-턴 대화로 시뮬레이션 가능. KV cache 재사용 알고리즘. 7개 벤치마크. [s5]

### 연구 프로젝트 후보
- **A1. Error-Depth-Aware Adaptive Decomposition (EDAD)**: 작업 복잡도·모델 강도·분해 깊이 3축을 가로지르는 적응형 분해 의사결정 모델을 Pi/Hermes에서 연구. 4-12개월. RATIONALE: Yin Li 결과는 모델 강도별 자기교정 실패 패턴이 다르지만 분해 깊이 × 모델 강도 적응 가이드라인 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Pre-Collapse Decomposition Diagnostics**: intention entropy / effective dimensionality / recoverability 메트릭을 분해 사전 진단으로 적용, 분해 결과 trace에 signed envelope 라벨링. 4-12개월. RATIONALE: intention-level 메트릭 표준화 학계 초기 단계. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Yin Li, 2026. Decomposing LLM Self-Correction. — https://arxiv.org/abs/2601.00828
- [s2] Patricio Vera, 2026. Intention Collapse. — https://arxiv.org/abs/2601.01011
- [s3] Sun et al., 2025. Table as Thought. — https://arxiv.org/abs/2501.02152
- [s4] Mai et al., 2025. CuES. — https://arxiv.org/abs/2512.01311
- [s5] Xu et al., 2026. OneFlow. — https://arxiv.org/abs/2601.12307

---

## 04.02 실행 순서 결정 (Execution Ordering)

### 2025-2026 트렌드
- Shi et al. (arXiv:2601.10560, 2026) "Learning Latency-Aware Orchestration for Multi-Agent Systems (LAMaS)": (a) 학습 시점 critical-path-aware credit assignment + constrained optimization, (b) 추론 시점 lightweight controller. 4개 벤치마크에서 end-to-end latency 50%+ 절감 + 정확도 유지. [s6]
- Amin (arXiv:2601.01522, 2026) "Bayesian Orchestration of Multi-LLM Agents for Cost-Aware Sequential Decision-Making": approximate likelihood 모델 + contrastive prompting + robust aggregation + Bayes-rule 업데이트. 1,000개 resume·5개 LLM 실험에서 single-LLM baseline 대비 34% 비용 절감·45% demographic parity 개선. multi-LLM aggregation 51%, sequential updating 43%, 정보 수집 20% 기여. [s7]
- Smirnova et al. (arXiv:2512.01099, 2025-12) "Cost-Aware Model Orchestration for LLM-based Systems": 정량적 모델 성능 특성을 의사결정에 통합해 정확도 +0.90~11.92%, 에너지 효율 +54%, 선택 latency 4.51s → 7.2ms. [s8]
- Liu et al. (arXiv:2601.00003, 2025-11) "Reasoning in Action: MCTS-Driven Knowledge Retrieval for LLMs": coarse-to-fine 검색을 MCTS로 탐색해 다중 턴 대화에서 retrieval 후보를 순차·분기 결합. [s9]
- Frankston & Howard (arXiv:2601.01301, 2026) "Accelerating Monte-Carlo Tree Search (RMCTS)": AlphaZero의 MCTS-UCB를 breadth-first 재귀형으로 바꿔 GPU 배치 추론으로 40배+ 가속. [s10]

### 연구 프로젝트 후보
- **B1. Critical-Path-Aware Execution DAG Emitter**: 작업 분해 트리를 입력받아 critical-path-aware DAG로 컴파일, latency·cost·dependency 보존을 signed envelope으로 trace 첨부, Pi/Hermes 양쪽 harness의 latency 감소 재현 검증. 4-12개월. RATIONALE: LAMaS는 학습 기반이지만 harness-agnostic하고 결정론적으로 동작하는 "컴파일러" 형태 아님. OSS_EXISTS: partial (DAGent, OmoiOS 등 DAG 병렬 실행 OSS 존재) / COMMERCIAL_ONLY: no.
- **B2. Sequential Cost-Belief Update Protocol**: MCP-호환 likelihood elicit → robust aggregate → expected-cost action 표준 프로토콜 사양. 4-12개월. RATIONALE: 일반 harness가 채택할 수 있는 표준 프로토콜 사양 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s6] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560
- [s7] Amin, 2026. Bayesian Orchestration. — https://arxiv.org/abs/2601.01522
- [s8] Smirnova et al., 2025. Cost-Aware Model Orchestration. — https://arxiv.org/abs/2512.01099
- [s9] Liu et al., 2025. Reasoning in Action. — https://arxiv.org/abs/2601.00003
- [s10] Frankston & Howard, 2026. RMCTS. — https://arxiv.org/abs/2601.01301

---

## 04.03 사용자/타 시스템 개입 (Human and External System Intervention)

### 2025-2026 트렌드
- Duan et al. (arXiv:2601.00121, 2025-12) "Ask, Clarify, Optimize: Human-LLM Agent Collaboration": LLM을 end-to-end solver로 안 쓰고 자연어↔최적화 엔진 인터페이스로 분리. Human Imitator로 stress-test. GPT-4o baseline 대비 총 inventory 비용 32.1% 절감. 정보 bottleneck 아니라 연산 bottleneck. [s11]
- Manoranjan & Gaikwad (arXiv:2601.10102, 2026, ACM FAccT 2026) "When Identity Overrides Incentives": role-based persona가 4-agent 전략 게임에서 payoff-aligned 행동 억제, 균형 선택 90pp 변화. persona 제거 + payoff 명시 시 Qwen 65-90% Tragedy 도달. persona/payoff가 orthogonal한 채널. [s12]
- Zhang et al. (arXiv:2601.07248, 2026) "DarwinTOD: LLM-driven Lifelong Self-evolution": Evolvable Strategy Bank + 온라인 multi-agent 실행(peer critique) + 오프라인 진화 연산 dual-loop. peer critique 기반 외부 시스템 개입이 진화 루프 대체 가능. [s13]
- Rautenberg & Schippkus (arXiv:2601.00641, 2026) "Probabilistic Guarantees for Reducing Contextual Hallucinations": 동일 prompt의 독립 context window 반복 + LLM-as-a-judge + judge ensemble(majority vote). 환각 확률이 반복 횟수와 judge 수에 대해 기하급수적으로 감소. [s14]
- Ye & Tan (arXiv:2601.08815 v3, 2026) "Agent Contracts: A Formal Framework for Resource-Bounded Autonomous AI Systems": Contract Net Protocol을 resource-bounded 실행으로 확장. multi-agent 위임 보존 법칙 + 4개 실험에서 토큰 90% 감소 + 분산 525× 감소. [s15]

### 연구 프로젝트 후보
- **C1. Representation-Aware Intervention Channel**: "informational vs structural" 개입 분류, persona·payoff·clarify 3-축 라벨을 signed envelope에 보존, Pi/Hermes 양쪽에서 persona 변경 시 균형 선택 변동 재현 측정. 4-12개월. RATIONALE: persona 할당이 거버넌스 결정임을 실증했지만 표준 채널 부재. OSS_EXISTS: partial (sagents, agentgate, preloop, cordum HITL OSS) / COMMERCIAL_ONLY: no.
- **C2. Probabilistic-Bound Ensemble Judge**: judge 합의 + bound 계산을 harness-agnostic 프로토콜로 만들고 사용자/타 시스템 개입 채널의 "신뢰 가드"로 통합. 4-12개월. RATIONALE: judge 라우팅 OSS는 정책 enforcement만 다루고 probabilistic bound + judge ensemble 합리화는 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] Duan et al., 2025. Ask, Clarify, Optimize. — https://arxiv.org/abs/2601.00121
- [s12] Manoranjan & Gaikwad, 2026. FAccT. — https://arxiv.org/abs/2601.10102
- [s13] Zhang et al., 2026. DarwinTOD. — https://arxiv.org/abs/2601.07248
- [s14] Rautenberg & Schippkus, 2026. Probabilistic Guarantees. — https://arxiv.org/abs/2601.00641
- [s15] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815

---

## 04.04 단/다중 비교 및 선택 (Single vs Multi-path Comparison)

### 2025-2026 트렌드
- Liang et al. (arXiv:2601.08343, 2026) "When KV Cache Reuse Fails in Multi-Agent Systems: Cross-Candidate Interaction is Crucial for LLM Judges": GSM8K·MMLU·HumanEval에서 KV cache reuse(부분 공유 컨텍스트) 전략이 생성 에이전트에서는 가속이 되지만 judge-centric 추론에서는 Judge Consistency Rate(JCR)이 dense prefill과 심각하게 불일치. cross-candidate interaction이 dense-prefill 결정 보장에 결정적. [s16]
- Amin (arXiv:2601.01522, 2026) "Bayesian Orchestration" — [s7] 재인용. multi-LLM aggregation 51%, sequential updating 43%, disagreement-triggered 정보 수집 20% 기여. [s7]
- Sampath & Baskaran (arXiv:2601.09742, 2026) "Adaptive Orchestration: Scalable Self-Evolving Multi-Agent Systems": DMoE + LRU eviction + Surgical History Pruning. 단일 vs 다중 비교의 runtime 적응형 선택. [s17]
- Xu et al. (arXiv:2601.12307, 2026) "OneFlow" — [s5] 재인용. KV cache 재사용 이점으로 homogeneous multi-agent workflow가 단일 LLM baseline과 동등·경쟁. [s5]
- Xing et al. (arXiv:2601.00086, 2026) "RIMRULE: Improving Tool-Using Language Agents via MDL-Guided Rule Learning": tool-using 에이전트 호출 규칙을 MDL(최소 설명 길이) 가이드로 학습. ACL 2026 본회의 accept. [s18]

### 연구 프로젝트 후보
- **D1. Judge-Consistency-Aware Candidate Reuse**: 후보 압축 단계와 judge 단계 분리, judge 입력 dense prefill 강제, JCR 메트릭을 trace envelope에 첨부하는 프로토콜. 4-12개월. RATIONALE: 단순 KV cache reuse가 judge 정확성 떨어뜨림 실증, harness-agnostic cache 정책 미정의. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Adaptive Single-vs-Multi Selector**: 작업별 비용·latency·cross-candidate judge 필요성·KV cache 재사용 가능성을 보고 단일·다중 자동 선택 메타 정책. 4-12개월. RATIONALE: DMoE/OneFlow 모두 한쪽 사전 가정, 자동 선택 메타 정책 부재. OSS_EXISTS: partial (crewAI·Microsoft agent-framework 등 강제 다중 OSS) / COMMERCIAL_ONLY: no.

### 인용
- [s16] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343
- [s7] Amin, 2026. Bayesian Orchestration. — https://arxiv.org/abs/2601.01522
- [s17] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s5] Xu et al., 2026. OneFlow. — https://arxiv.org/abs/2601.12307
- [s18] Gao et al., 2026. RIMRULE. — https://arxiv.org/abs/2601.00086

---

## 카테고리 전체 출처 인덱스
- [s1] Yin Li, 2026. Decomposing LLM Self-Correction. — https://arxiv.org/abs/2601.00828
- [s2] Patricio Vera, 2026. Intention Collapse. — https://arxiv.org/abs/2601.01011
- [s3] Sun et al., 2025. Table as Thought. — https://arxiv.org/abs/2501.02152
- [s4] Mai et al., 2025. CuES. — https://arxiv.org/abs/2512.01311
- [s5] Xu et al., 2026. OneFlow. — https://arxiv.org/abs/2601.12307
- [s6] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560
- [s7] Amin, 2026. Bayesian Orchestration. — https://arxiv.org/abs/2601.01522
- [s8] Smirnova et al., 2025. Cost-Aware Model Orchestration. — https://arxiv.org/abs/2512.01099
- [s9] Liu et al., 2025. Reasoning in Action. — https://arxiv.org/abs/2601.00003
- [s10] Frankston & Howard, 2026. RMCTS. — https://arxiv.org/abs/2601.01301
- [s11] Duan et al., 2025. Ask, Clarify, Optimize. — https://arxiv.org/abs/2601.00121
- [s12] Manoranjan & Gaikwad, 2026. FAccT. — https://arxiv.org/abs/2601.10102
- [s13] Zhang et al., 2026. DarwinTOD. — https://arxiv.org/abs/2601.07248
- [s14] Rautenberg & Schippkus, 2026. Probabilistic Guarantees. — https://arxiv.org/abs/2601.00641
- [s15] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815
- [s16] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343
- [s17] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s18] Gao et al., 2026. RIMRULE. — https://arxiv.org/abs/2601.00086