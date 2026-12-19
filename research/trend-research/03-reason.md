# 03 추론 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 03 추론(Reasoning)의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 03.01 추론 노드 정의 (Reasoning Node Definition)

### 2025-2026 트렌드
- GraphFlow(ICML 2026, arXiv:2605.22566)는 각 노드를 atomic operation으로 갖는 wGraph 통합 그래프. [s1]
- SGA-MCTS(arXiv:2604.14712, 2026)는 trajectory를 State-Goal-Action atom으로 분해. [s2]
- Deterministic Legal Agents(arXiv:2510.06002, 2025-10)는 canonical primitive API(SAT-Graph)로 typed·atomic·composable 표면을 정의해 LLM 우회 불가. [s3]
- Meyerson & Qiu(ICML 2025, arXiv:2502.04358)는 LLM forward pass를 원자 단위로 정의해야 한다고 주장 (Position paper). [s4]
- ReTree(arXiv:2608.10676, 2026-08)는 tree node에 bounded_summary, evidence_links, revision_history 메타데이터 부착. [s5]

### 연구 프로젝트 후보
- **A1. Typed atomic reasoning node × harness-agnostic trace envelope**: GraphFlow/SGA-MCTS/SAT-Graph 결과를 받아 4-필드 typed schema로 정의, cross-harness 동일 atomic node graph 결정성 측정. 6-10개월. RATIONALE: 2026 표준화 방향을 harness-agnostic primitive로. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Tree-of-evidence node(ReTree 패턴) harness replay**: ReTree를 Pi/Hermes 위에서 replay corpus와 함께 재현, bounded summary 압축률 vs evidence 재구축 정확도 trade-off 측정. 4-8개월. RATIONALE: Full-Trajectory ReAct 대비 +25.6pp 이득 보편성 검증. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A3. Tool-Schema Hypergraph(HyperAgent) typed tool node 검증**: HyperAgent schema graph를 Pi/Hermes 위에서 동일 schema → 동일 tool selection 결정 cross-harness 일치율 측정. 4-6개월. RATIONALE: schema-typed tool이 trace 결정성 보장에 기여. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] GraphFlow (ICML 2026). wGraph. — https://arxiv.org/abs/2605.22566
- [s2] SGA-MCTS (2026). — https://arxiv.org/abs/2604.14712
- [s3] Deterministic Legal Agents (2025). SAT-Graph. — https://arxiv.org/abs/2510.06002
- [s4] Meyerson & Qiu (ICML 2025). LLM Primitives Position. — https://arxiv.org/abs/2502.04358
- [s5] ReTree (2026). — https://arxiv.org/abs/2608.10676

---

## 03.02 추론 경로 추적 (Reasoning Path Tracing)

### 2025-2026 트렌드
- ReJump(arXiv:2512.00831, 2025-12)는 LRM trace를 tree 노드 방문 순서 + jump로 보고 adjacent = calculation, non-adjacent = backtracking/verification. exploration/exploitation/overthinking/forgetting 메트릭 정의. [s6]
- Answer Convergence(Liu & Wang, arXiv:2506.02536 v2, 2025)는 모델이 추론의 약 60% 지점에서 최종 답에 수렴함을 측정. 3가지 종료 전략 (early stopping / EOS boost / internal activation). [s7]
- OpenTelemetry GenAI Semantic Conventions(2025-2026)이 reasoning span 일반화, vendor/framework 중립 trace 표준. [s8]
- HyperAgent(arXiv:2608.02650)의 per-step support graph는 step별 결정 근거를 sub-graph로 첨부. [s9]
- Matrix-of-Thought(arXiv:2509.03918)은 horizontal/vertical 양방향 communication으로 reasoning 경로의 topology 정의. [s10]

### 연구 프로젝트 후보
- **B1. ReJump 트레이싱의 cross-harness envelope 보존**: ReJump 점수를 Pi/Hermes에서 측정, sequence를 OTel GenAI span envelope에 attach. 4-6개월. RATIONALE: ReJump 4개 메트릭이 harness-agnostic으로 측정 가능. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Answer-convergence marker typed trace envelope**: convergence marker를 *원본 토큰의 fold 없이* envelope에 부착하는 표준 attribute 정의. 4-8개월. RATIONALE: answer convergence가 외부 신호로 부착되면 overthinking 탐지가 harness-agnostic. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B3. Per-step support graph(HyperAgent) provenance**: support graph가 결정 근거를 envelope에 attach하는 표준 표현인지 평가, cross-harness 동일 support graph 결정론적 재구성 검증. 6-10개월. RATIONALE: 결정 provenance은 본 프로젝트 README의 trace envelope 정의와 직접 정렬. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s6] ReJump (2025). — https://arxiv.org/abs/2512.00831
- [s7] Liu & Wang, 2025. Answer Convergence. — https://arxiv.org/abs/2506.02536
- [s8] OpenTelemetry GenAI Semantic Conventions. — https://opentelemetry.io/docs/specs/semconv/gen-ai/
- [s9] HyperAgent (2026). — https://arxiv.org/abs/2608.02650
- [s10] Matrix-of-Thought (2025). — https://arxiv.org/abs/2509.03918

---

## 03.03 탐색/검증 깊이 (Search and Verification Depth)

### 2025-2026 트렌드
- BudgetThinker(arXiv:2508.17196, 2025-08)는 추론 중 주기적 control token으로 잔여 budget 알림, SFT + curriculum RL로 정확도·budget 준수 동시 최적화. [s11]
- REFRAIN(arXiv:2510.10103, 2025-10)은 reflective redundancy detector + SW-UCB bandit controller로 training-free stop. 토큰 20-55% 절감. "when-to-stop as a new axis of test-time scaling". [s12]
- Sleep-time Compute(Lin et al., arXiv:2504.13171, 2025-04, Letta)는 쿼리 이전에 사고를 미리 끝내 두어 테스트 시점 compute 5x 절감. [s13]
- A*-Thought(NeurIPS 2025, arXiv:2505.24550)는 reasoning-span tree에서 A*+bidirectional cost estimation. [s14]
- MGRS(arXiv:2511.23136, 2025-11)는 multi-chain graph refinement + per-node success rate 추정. 24 game 100%@13.6×. [s15]
- Inverse Scaling in TTC(Gema et al., TMLR 12/2025, arXiv:2507.14417)는 5가지 failure mode(distraction/overfit framing/spurious correlation/focus loss/self-preservation) + inverse scaling 실증. [s16]
- System 1/2 Spectrum(Ziabari et al., arXiv:2502.12470 v3, 2025-10)은 task-by-task System 1/2 라우팅. [s17]

### 연구 프로젝트 후보
- **C1. REFRAIN-style bandit stop의 harness-agnostic envelope**: REFRAIN bandit을 Pi/Hermes harness 위에서 같은 task corpus에 적용, 결정 sequence를 trace envelope에 signed로 부착. 4-6개월. RATIONALE: 토큰 -20-55% / 정확도 유지·향상 보편성 검증 가치. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Inverse Scaling failure mode catalog의 harness replay**: 5가지 failure mode를 Pi/Hermes harness에 재현하는 replay corpus, depth-aware 사전 경보를 trace envelope에 attach. 6-8개월. RATIONALE: "더 길게 = 더 정확"의 상한선을 harness-agnostic으로 정의. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C3. Sleep-time compute amortized envelope의 typed replay**: sleep-time 산출물을 typed envelope으로 저장하고 query-time 결정과 분리, freshness와 결정론성 cross-harness 측정. 4-8개월. RATIONALE: 본 프로젝트의 "raw context는 로컬에 두고 집계값만 외부" 원칙과 정합. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] BudgetThinker (2025). — https://arxiv.org/abs/2508.17196
- [s12] REFRAIN (2025). — https://arxiv.org/abs/2510.10103
- [s13] Sleep-time Compute (Lin et al., 2025). — https://arxiv.org/abs/2504.13171
- [s14] A*-Thought (NeurIPS 2025). — https://arxiv.org/abs/2505.24550
- [s15] MGRS (2025). — https://arxiv.org/abs/2511.23136
- [s16] Gema et al., 2025. Inverse Scaling in TTC (TMLR). — https://arxiv.org/abs/2507.14417
- [s17] Ziabari et al., 2025. System 1/2 Spectrum. — https://arxiv.org/abs/2502.12470

---

## 03.04 다중추론/반복 구조 (Multi-reasoning/Iteration Structures)

### 2025-2026 트렌드
- Tree of Thoughts(Yao et al., NeurIPS 2023, arXiv:2305.10601)는 Game of 24에서 GPT-4 + CoT 4% vs ToT 74%. [s18]
- Self-Refine(Madaan et al., NeurIPS 2023/2024, arXiv:2303.17651)는 Generator→Feedback Provider→Refiner 순환. 7개 작업 평균 +20% 절대 향상. [s19]
- Self-Consistency(Wang et al., ICLR 2023, arXiv:2203.11171)는 N개 샘플 후 다수결. GSM8K +17.9%, SVAMP +11.0%, AQuA +12.2%. [s20]
- O1 Replication Journey Part 1(Qin et al., 2024-10, arXiv:2410.18982)는 시행착오·반성·backtracking을 포함한 완전한 탐색 과정 학습. 327 sample로 MATH +8%. [s21]
- ReAct(Yao et al., ICLR 2023, arXiv:2210.03629)는 CoT 환각을 외부 도구로 보정. ALFWorld +34%, WebShop +10%. [s22]
- DAPO(Yu et al., arXiv:2503.14476, 2025-03)는 AIME 2024에서 50점. inference-time iteration을 가능케 하는 base model 자체를 RL로 훈련. [s23]
- PACER(Zhang et al., arXiv:2602.02828, 2026)는 consensus packet으로 multi-trace peer-review. 256-sample majority voting과 동등한 정확도. [s24]

### 연구 프로젝트 후보
- **D1. Iteration 구조의 구조·-비용 frontier**: ToT/ReReAct/Self-Consistency/Replica-of-Reasoning 표준 iteration 패턴을 같은 task corpus에서 측정, harness-agnostic frontier 결정성 검증. 6-10개월. RATIONALE: frontier가 harness-agnostic이면 본 프로젝트의 "개선 재현" 게이트가 가능. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. System 1/2 routing entropy를 harness 단위로 보존**: Ziabari et al. entropy 기반 라우팅을 Pi/Hermes 위에서 재현, routing 결정을 iteration envelope에 부착. 4-6개월. RATIONALE: System 1/2 spectrum 도입 시 iteration 결정이 harness 단위로 보존되어야 비교 가능. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D3. Process-mining iteration trace envelope (Journey Learning 기반)**: iteration trace에 exploration/backtrack/reflection 이벤트를 typed attribute로 부착, cross-harness 결정성 검증. 6-10개월. RATIONALE: "왜 그 iteration을 했는가" envelope이 harness-agnostic으로 보존되면 trace audit value와 RL feedback 양쪽 모두 향상. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s18] Yao et al., 2023. Tree of Thoughts (NeurIPS 2023). — https://arxiv.org/abs/2305.10601
- [s19] Madaan et al., 2023/2024. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s20] Wang et al., 2023. Self-Consistency (ICLR 2023). — https://arxiv.org/abs/2203.11171
- [s21] Qin et al., 2024. O1 Replication Journey Part 1. — https://arxiv.org/abs/2410.18982
- [s22] Yao et al., 2023. ReAct (ICLR 2023). — https://arxiv.org/abs/2210.03629
- [s23] Yu et al., 2025. DAPO. — https://arxiv.org/abs/2503.14476
- [s24] Zhang et al., 2026. PACER. — https://arxiv.org/abs/2602.02828

---

## 03.05 중단/완료 결정 판단 (Stop/Completion Decision)

### 2025-2026 트렌드
- REFRAIN(arXiv:2510.10103, 2025-10)의 training-free SW-UCB 조기 종료. [s25]
- MiCP(Zhou et al., arXiv:2604.01413, 2026-04~08)는 multi-turn reasoning에 conformal prediction. 턴별 error budget 분배, coverage 보장 + 조기 종료. [s26]
- Stop Overthinking Survey(Sui et al., arXiv:2503.16419 v4, TMLR 2025 Accepted)은 3축 분류 체계 (1model-based / 2output-inference dynamic / 3input prompt-based). [s27]
- Concise CoT(Renze & Guven, FLLM 2024, arXiv:2401.05618)는 "Be concise" 한 줄 추가로 GPT-3.5/4 응답 48.7% 단축, MCQA는 유지, *수학은* GPT-3.5 -27.69% (작업 의존성). [s28]
- Answer Convergence external stop signal(Liu & Wang, arXiv:2506.02536): 모델이 추론의 약 60% 지점에서 수렴. 5개 벤치마크·5개 모델에서 토큰 크게 절감, NaturalQuestions 정확도까지 +최소 손실. [s7]

### 연구 프로젝트 후보
- **E1. MiCP + REFRAIN의 cross-harness conformal stop 결합**: 두 방법을 multi-turn corpus에 결합, Pi/Hermes에서 (coverage, tokens, turns) Pareto frontier 측정, stop 결정 envelope에 (conformal score, UCB arm, iteration count, coverage budget) 4속성을 signed로 부착. 6-10개월. RATIONALE: coverage 보장 stop + 자원 효율 stop 두 축 동시 만족. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. Task-dependent stop envelope(CCoT + Answer Convergence 결합)**: 작업 종류별로 (CCoT, Answer Convergence, Sleep-time, REFRAIN) 조합을 다르게 적용, cross-harness 동일성 처리. 4-8개월. RATIONALE: CCoT GPT-3.5 arithmetic -27.69% — 작업 의존성 변수가 harness-agnostic schema로 노출 필요. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E3. Inverse Scaling → stop threshold의 safety-guardrail**: 5가지 failure mode를 stop threshold로 inverted-define (예: distraction은 입력 entropy가 임계값 초과 시 시 stop). 6-10개월. RATIONALE: 본 프로젝트 README의 "안전성" 평가축에 직접 정렬. iteration 무한 신장을 stop threshold로 변환 시 안전 가드레일 표준 패턴. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s7] Liu & Wang, 2025. Answer Convergence. — https://arxiv.org/abs/2506.02536
- [s25] REFRAIN (2025). — https://arxiv.org/abs/2510.10103
- [s26] MiCP (2026). — https://arxiv.org/abs/2604.01413
- [s27] Sui et al., 2025. Stop Overthinking (TMLR 2025). — https://arxiv.org/abs/2503.16419
- [s28] Renze & Guven, 2024. Concise CoT (FLLM 2024). — https://arxiv.org/abs/2401.05618

---

## 카테고리 전체 출처 인덱스
- [s1] GraphFlow (ICML 2026). — https://arxiv.org/abs/2605.22566
- [s2] SGA-MCTS (2026). — https://arxiv.org/abs/2604.14712
- [s3] Deterministic Legal Agents (2025). — https://arxiv.org/abs/2510.06002
- [s4] Meyerson & Qiu (ICML 2025). — https://arxiv.org/abs/2502.04358
- [s5] ReTree (2026). — https://arxiv.org/abs/2608.10676
- [s6] ReJump (2025). — https://arxiv.org/abs/2512.00831
- [s7] Liu & Wang, 2025. Answer Convergence. — https://arxiv.org/abs/2506.02536
- [s8] OpenTelemetry GenAI Semantic Conventions. — https://opentelemetry.io/docs/specs/semconv/gen-ai/
- [s9] HyperAgent (2026). — https://arxiv.org/abs/2608.02650
- [s10] Matrix-of-Thought (2025). — https://arxiv.org/abs/2509.03918
- [s11] BudgetThinker (2025). — https://arxiv.org/abs/2508.17196
- [s12] REFRAIN (2025). — https://arxiv.org/abs/2510.10103
- [s13] Sleep-time Compute (2025). — https://arxiv.org/abs/2504.13171
- [s14] A*-Thought (NeurIPS 2025). — https://arxiv.org/abs/2505.24550
- [s15] MGRS (2025). — https://arxiv.org/abs/2511.23136
- [s16] Gema et al., 2025. Inverse Scaling in TTC (TMLR). — https://arxiv.org/abs/2507.14417
- [s17] Ziabari et al., 2025. System 1/2 Spectrum. — https://arxiv.org/abs/2502.12470
- [s18] Yao et al., 2023. Tree of Thoughts. — https://arxiv.org/abs/2305.10601
- [s19] Madaan et al., 2023/2024. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s20] Wang et al., 2023. Self-Consistency (ICLR 2023). — https://arxiv.org/abs/2203.11171
- [s21] Qin et al., 2024. O1 Replication Journey Part 1. — https://arxiv.org/abs/2410.18982
- [s22] Yao et al., 2023. ReAct (ICLR 2023). — https://arxiv.org/abs/2210.03629
- [s23] Yu et al., 2025. DAPO. — https://arxiv.org/abs/2503.14476
- [s24] Zhang et al., 2026. PACER. — https://arxiv.org/abs/2602.02828
- [s25] REFRAIN (2025). — https://arxiv.org/abs/2510.10103
- [s26] MiCP (2026). — https://arxiv.org/abs/2604.01413
- [s27] Sui et al., 2025. Stop Overthinking (TMLR 2025). — https://arxiv.org/abs/2503.16419
- [s28] Renze & Guven, 2024. Concise CoT (FLLM 2024). — https://arxiv.org/abs/2401.05618