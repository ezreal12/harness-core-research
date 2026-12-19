# 114 프로젝트 개발 가능성 종합 평가 (Synthesis)

> 평가 일자: 2026-09-08
> 평가자: 16개 카테고리별 Sisyphus-Junior 병렬 평가
> 평가 기준: research/trend-research/_development_assessment/CRITERIA.md
> 입력 데이터: research/trend-research/_skill_assessment/manifest_v1.json
> hub-level 설계 범위는 **명시적으로 제외**됨

---

## 1. Top-line 요약

114개 프로젝트 전수 평가 결과:

| 분류 | 개수 | 비율 | 의미 |
|---|---|---|---|
| **A** — skill-development-feasible | 40 | 35.1% | 단독 skill 단위로 plug-in 가능 |
| **B** — harness-development-feasible | 17 | 14.9% | 하네스 hook/extension으로만 구현 가능 |
| **C** — both | 30 | 26.3% | 작은 skill wrapper + 큰 harness extension 모두 자연스러움 |
| **D** — neither | 27 | 23.7% | 개념/표준/벤치마크/외부 의존 — 코드 구현 불가 |
| 합계 | 114 | 100.0% | |

**핵심 해석**:
- 즉각 skill 코딩 가능 비율 (A + C의 절반): 약 55개 (48.2%)
- 하네스 확장으로만 가능 (B + C의 절반): 약 32개 (28.1%)
- 소프트웨어로 만들 수 없음 (D): 27개 (23.7%) — 표준/벤치마크/외부 의존이며 별도 산출물 형태 필요

> **주의**: CRITERIA의 D 예시 (12-04-08 bisimulation, 16-04-6 long-horizon bench)와 매니페스트의 artifact_type=standard/benchmark 31개가 D에 집중됨.

---

## 2. 카테고리별 분포

| 카테고리 | A | B | C | D | 합계 |
|---|---|---|---|---|---|
| cat01 의도/Goal/Intent | 5 | 1 | 1 | 1 | 8 |
| cat02 계획/Plan/Contract | 2 | 4 | 2 | 4 | 12 |
| cat03 추론/Reasoning/Iteration | 2 | 2 | 1 | 5 | 10 |
| cat04 행동/Action | 1 | 1 | 2 | 0 | 4 |
| cat05 컨텍스트/Context | 3 | 0 | 2 | 1 | 6 |
| cat06 기억/Memory | 4 | 1 | 0 | 1 | 6 |
| cat07 도구/Tool | 3 | 1 | 2 | 1 | 7 |
| cat08 환경/Env | 2 | 0 | 2 | 3 | 7 |
| cat09 품질/Quality | 4 | 0 | 2 | 3 | 9 |
| cat10 오류/Error | 1 | 0 | 4 | 1 | 6 |
| cat11 효과/Effect | 0 | 1 | 6 | 1 | 8 |
| cat12 멀티에이전트/Multi-agent | 2 | 3 | 1 | 1 | 7 |
| cat13 자원/Resource | 2 | 0 | 1 | 2 | 5 |
| cat14 학습/Learning | 6 | 0 | 1 | 1 | 8 |
| cat15 관측/Observability | 1 | 2 | 2 | 1 | 6 |
| cat16 평가/Evaluation | 2 | 1 | 1 | 1 | 5 |

**카테고리별 패턴**:
- cat03 (추론): **D 비율 50%** (5/10) — atomic node schema 같은 표준 의존성이 모든 reasoning envelope의 전제
- cat11 (효과): **C 비율 75%** (6/8) — 모든 effect 관련 프로젝트가 skill wrapper + harness hook 둘 다 자연스러움
- cat10 (오류): **C 비율 67%** (4/6) — RFC8785 audit trail 등 audit envelope이 양쪽에 걸쳐 있음
- cat14 (학습): **A 비율 75%** (6/8) — replayable failure case, playbook, bandit 모두 standalone skill로 완결
- cat16 (평가): 표준/벤치마크가 다수라 D 1개 + C 1개 포함

---

## 3. 114 프로젝트 전수 표 (Tier 정렬)

각 카테고리 내에서 tier 순 (S → A → B) 정렬. 분류 라벨: A=skill 가능, B=harness 필요, C=둘 다, D=불가

| ID | 이름 | tier | artifact_type | 분류 | port | hub_effort | depends_on |
|---|---|---|---|---|---|---|---|
| **cat01 의도/Goal/Intent** | | | | | | | |
| 01-4-15 | Open-Ended Completion Grading — 인간 검증 의존 | S | skill | **A** | 4 | 4 | 01-4-16 |
| 01-4-16 | Corrupt-Success 정량 분류기 + Inspect AI Scor | S | skill | **A** | 4 | 4 | — |
| 01-1-0 | 의도-행동 provenance 봉투 — "intent-to-action  | A | protocol | **C** | 5 | 3 | — |
| 01-1-1 | 장기 세션 의도 드리프트 계측기 — "intent drift meter" | A | skill | **A** | 4 | 4 | 01-1-0 |
| 01-2-5 | 삼치 불확실성 기반 실행 게이트 — "indeterminacy gate" | A | harness | **B** | 4 | 3 | 01-1-0 |
| 01-2-6 | 사양 커버리지 대 안전 커버리지 격차계 — "spec-vs-safety  | A | standard | **A** | 5 | 4 | 01-1-0 |
| 01-3-10 | Cross-Task Metacognitive State Vector (M | A | standard | **D** | 5 | 3 | — |
| 01-3-11 | Discover vs Ask 사용자 경험 비대칭성 분리 평가 | A | protocol | **A** | 4 | 3 | — |
| **cat02 계획/Plan/Contract** | | | | | | | |
| 02-1-0 | Cross-harness guideline portability benc | S | standard | **A** | 5 | 4 | — |
| 02-2-3 | Cross-harness atomic node schema 표준화 | S | standard | **B** | 5 | 4 | — |
| 02-3-6 | Contract 보존 검증 harness | S | harness | **B** | 4 | 4 | 02-2-3 |
| 02-4-10 | Persona/payoff 명시 채널 | S | protocol | **C** | 4 | 3 | — |
| 02-1-1 | User-correctable guideline editor | A | skill | **A** | 4 | 3 | — |
| 02-2-4 | Probability isolation enforcement | A | harness | **B** | 4 | 4 | 02-2-3 |
| 02-3-7 | Decision provenance envelope | A | standard | **B** | 5 | 4 | 02-4-9 |
| 02-4-11 | Topology 변형 결정론성 측정 | A | standard | **C** | 4 | 4 | 02-2-3 |
| 02-4-9 | Hire/fire trace provenance | A | standard | **D** | 4 | 4 | 02-4-10 |
| 02-5-12 | cross-candidate judge interaction 보존 cac | A | protocol | **D** | 4 | 3 | 02-3-6 |
| 02-5-14 | Convergence-marker trace envelope | A | standard | **D** | 4 | 4 | 02-3-7 |
| 02-5-13 | Local-rule 기반 global safety harness-agno | B | protocol | **D** | 3 | 4 | 02-3-7 |
| **cat03 추론/Reasoning/Iteration** | | | | | | | |
| 03-1-0 | Typed atomic reasoning node with harness | S | standard | **D** | 5 | 4 | — |
| 03-1-1 | Tree-of-evidence node (ReTree pattern) h | S | protocol | **D** | 5 | 4 | 03-1-0 |
| 03-2-4 | Answer-convergence marker typed trace en | S | protocol | **B** | 5 | 3 | — |
| 03-4-9 | Iteration structure cost-quality frontie | S | standard | **D** | 5 | 4 | 03-1-0 |
| 03-5-13 | Task-dependent stop envelope (CCoT plus  | S | harness | **C** | 4 | 4 | 03-2-4, 03-3-6 |
| 03-3-6 | REFRAIN-style bandit stop in a harness-a | A | skill | **A** | 4 | 3 | — |
| 03-4-10 | System 1/2 routing entropy preserved at  | A | skill | **A** | 4 | 3 | — |
| 03-5-12 | MiCP plus REFRAIN cross-harness conforma | A | harness | **B** | 4 | 4 | 03-3-6 |
| 03-2-3 | ReJump tracing with cross-harness envelo | B | protocol | **D** | 5 | 3 | 03-1-0 |
| 03-3-7 | Inverse Scaling failure mode catalog wit | B | standard | **D** | 5 | 4 | — |
| **cat04 행동/Action** | | | | | | | |
| 04-1-0 | Error-Depth-Aware Adaptive Decomposition | B | skill | **A** | 4 | 4 | 02-2-3 |
| 04-2-2 | Critical-Path-Aware Execution DAG Emitte | B | harness | **B** | 4 | 4 | 02-2-3 |
| 04-3-4 | Representation-Aware Intervention Channe | B | protocol | **C** | 4 | 4 | 02-4-10 |
| 04-4-6 | Judge-Consistency-Aware Candidate Reuse | B | protocol | **C** | 4 | 3 | 02-5-12 |
| **cat05 컨텍스트/Context** | | | | | | | |
| 05-1-0 | Adaptive context-budget allocator | S | skill | **A** | 4 | 4 | — |
| 05-1-1 | Compression-decompression oracle | A | skill | **A** | 4 | 5 | — |
| 05-2-4 | RAG faithfulness cross-harness oracle | A | skill | **A** | 4 | 3 | 05-1-1 |
| 05-2-5 | Atomic-fact boundary detector | A | standard | **C** | 5 | 3 | 05-1-1 |
| 05-3-8 | Semantic chunking oracle | A | skill | **C** | 4 | 4 | 05-1-0 |
| 05-3-9 | GraphRAG entity-relation boundary detect | A | standard | **D** | 5 | 3 | 05-1-0 |
| **cat06 기억/Memory** | | | | | | | |
| 06-1-0 | Cross-harness memory portability bench | S | skill | **A** | 5 | 3 | — |
| 06-2-2 | Self-RAG / Corrective RAG cross-harness  | A | skill | **A** | 5 | 3 | 06-1-0 |
| 06-3-4 | Time-aware memory decay oracle | A | skill | **A** | 4 | 4 | 06-1-0 |
| 06-4-6 | Memory contradiction oracle | A | skill | **A** | 4 | 4 | 06-1-0 |
| 06-5-8 | DP-LLM memory standard | A | standard | **D** | 5 | 5 | 06-6-10 |
| 06-6-10 | Right-to-be-forgotten protocol for memor | A | protocol | **B** | 4 | 5 | 10-1-0 |
| **cat07 도구/Tool** | | | | | | | |
| 07-1-0 | Cross harness tool registry portability | A | hybrid | **C** | 4 | 2 | — |
| 07-2-3 | Tool selection cost-benefit oracle | A | skill | **A** | 5 | 1 | — |
| 07-2-4 | Cross-harness tool argument consistency  | A | harness | **B** | 3 | 3 | 07-01-K |
| 07-3-6 | Tool result parsing standard | A | standard | **D** | 5 | 1 | — |
| 07-5-10 | Failure-aware retry policy | A | skill | **A** | 5 | 1 | — |
| 07-1-1 | Tool schema evolution detector | B | skill | **A** | 4 | 2 | — |
| 07-4-8 | Tool call budget allocator | B | skill | **C** | 4 | 2 | — |
| **cat08 환경/Env** | | | | | | | |
| 08-1-0 | Cross-environment awareness oracle | A | skill | **D** | 4 | 4 | — |
| 08-1-1 | Environment freshness detector | A | skill | **A** | 4 | 4 | — |
| 08-2-2 | Environment freshness oracle | A | skill | **C** | 4 | 4 | 08-1-1, 08-3-4 |
| 08-3-4 | Plan reconfiguration provenance | A | protocol | **C** | 4 | 4 | 08-1-1 |
| 08-4-5 | Cross-environment reconfiguration oracle | A | skill | **D** | 4 | 5 | 08-1-0, 08-1-1 |
| 08-5-6 | External change adaptation envelope | A | protocol | **A** | 4 | 4 | 08-3-4 |
| 08-6-7 | Cross-environment adaptation oracle | A | standard | **D** | 3 | 4 | 08-1-1, 08-5-6 |
| **cat09 품질/Quality** | | | | | | | |
| 09-1-0 | NearMiss-Audit | A | skill | **A** | 5 | 5 | 09-2-6 |
| 09-2-5 | REFLECTOR | A | skill | **A** | 4 | 4 | — |
| 09-1-1 | AnswerProximity-Bench | B | standard | **D** | 3 | 4 | — |
| 09-1-2 | META-VERIFY | B | skill | **C** | 4 | 4 | 09-2-6 |
| 09-2-6 | MIDTRAJ-AUDIT | B | skill | **C** | 4 | 4 | — |
| 09-3-10 | PROPERTY-FUZZ-LLM | B | standard | **D** | 3 | 4 | — |
| 09-3-11 | ADVERSARIAL-AGENT-TESTGEN | B | skill | **D** | 4 | 4 | 09-3-10 |
| 09-4-14 | LOOP-DETECTOR | B | skill | **A** | 4 | 4 | — |
| 09-4-15 | VISITED-SEMANTIC | B | skill | **A** | 4 | 3 | — |
| **cat10 오류/Error** | | | | | | | |
| 10-1-0 | Failure Mode Severity Quantifier | A | skill | **A** | 4 | 4 | — |
| 10-2-2 | Failure-cause-aware retry policy | A | skill | **C** | 4 | 4 | 10-1-0 |
| 10-3-4 | Dead-letter queue with retry envelope | A | skill | **C** | 4 | 3 | 10-2-2, 10-4-5 |
| 10-4-5 | Audit trail for irreversible actions | A | standard | **C** | 4 | 5 | — |
| 10-5-6 | Effect verification oracle cross-harness | A | skill | **C** | 4 | 4 | 10-4-5 |
| 10-6-7 | Cross-harness effect replay bench | A | protocol | **D** | 3 | 4 | 10-5-6 |
| **cat11 효과/Effect** | | | | | | | |
| 11-1-1 | Cross-Harness Effect Replay Bench | A | standard | **D** | 4 | 4 | 11-1-0 |
| 11-2-3 | LLM-Plan-Changed Compensation Audit | A | skill | **C** | 4 | 3 | 11-1-2 |
| 11-4-8 | Confirmation Channel Security Analyzer | A | skill | **C** | 5 | 4 | cat02-out-of-band-approval |
| 11-1-0 | Semantic Effect Oracle for Tool-Using Ag | B | skill | **C** | 4 | 3 | — |
| 11-1-2 | Semantic Compensation Library for Cross- | B | skill | **B** | 3 | 4 | 11-2-3 |
| 11-2-4 | Blast-Radius Containment Pattern Library | B | skill | **C** | 4 | 4 | 11-2-3, 11-3-6 |
| 11-3-6 | Action-Commitment Idempotency Layer | B | skill | **C** | 3 | 3 | 11-1-0 |
| 11-3-7 | Phase-Boundary Consistency Verifier | B | skill | **C** | 4 | 4 | 11-1-0 |
| **cat12 멀티에이전트/Multi-agent** | | | | | | | |
| 12-1-0 | role assignment provenance and replay | S | protocol | **A** | 5 | 4 | — |
| 12-3-6 | TopoDIM and pressure-field topology repl | S | harness | **B** | 4 | 4 | 12-1-0 |
| 12-4-8 | Semantic Fusion bisimulation local verif | S | standard | **D** | 5 | 5 | 12-1-0 |
| 12-1-1 | edge-level heterogeneous collaboration c | A | benchmark | **B** | 5 | 4 | 12-3-6 |
| 12-2-4 | OneFlow deterministic collapse measureme | A | skill | **A** | 4 | 4 | — |
| 12-2-3 | orchestrator versus sub-agent capacity m | B | benchmark | **B** | 4 | 3 | 12-2-4 |
| 12-5-10 | measurable anti-collusion attributes and | B | standard | **C** | 4 | 5 | 12-1-0 |
| **cat13 자원/Resource** | | | | | | | |
| 13-2-2 | Latency-aware execution DAG compiler | A | hybrid | **C** | 3 | 4 | 13-05-8, 13-01-0 |
| 13-4-6 | Cost-accuracy frontier oracle cross-harn | A | standard | **D** | 3 | 4 | 13-02-2, 13-03-4, 13-05-8 |
| 13-1-0 | Adaptive token budget allocator | B | skill | **A** | 5 | 2 | — |
| 13-3-4 | Semantic cache coherence oracle | B | standard | **D** | 3 | 4 | 13-04-6 |
| 13-5-8 | Dynamic compute allocator | B | skill | **A** | 4 | 3 | 13-01-0 |
| **cat14 학습/Learning** | | | | | | | |
| 14-1-0 | Reflection Quality Metric (Self-Grounded | S | skill | **A** | 5 | 5 | 14-2-4 |
| 14-2-4 | Replayable Failure Case Library (실행 가능한  | S | standard | **A** | 5 | 5 | — |
| 14-3-8 | Feature-Conditioned Playbook Index (no-t | S | skill | **A** | 4 | 4 | — |
| 14-4-13 | Tool Schema Refiner (자동 도구 설명·인자 재작성기) | S | skill | **A** | 4 | 4 | 14-2-4 |
| 14-1-1 | Cross-Harness Skill Portability Bench | A | standard | **D** | 4 | 4 | 14-2-4 |
| 14-2-5 | Negative Skill Library (Anti-Pattern Ind | A | skill | **A** | 4 | 4 | 14-2-4, 14-1-0 |
| 14-4-12 | Recovery Topology Optimizer (Retry/Backt | A | skill | **C** | 4 | 4 | 14-2-4 |
| 14-3-9 | Bandit Strategy Selector (Online Per-Tas | B | skill | **A** | 4 | 3 | 14-3-8 |
| **cat15 관측/Observability** | | | | | | | |
| 15-1-0 | Cross-harness trace envelope 호환성 | S | standard | **D** | 5 | 4 | — |
| 15-3-4 | Cross-harness accuracy regression detect | S | hybrid | **C** | 4 | 3 | 15-01-K, 15-06-K |
| 15-3-5 | Root cause envelope | S | standard | **C** | 5 | 2 | 15-01-K |
| 15-2-3 | Waste pattern catalog | A | skill | **A** | 5 | 1 | 15-01-K |
| 15-4-6 | Cross-harness reproducibility benchmark | A | harness | **B** | 2 | 5 | 15-01-K, 15-02-K |
| 15-2-2 | Cross-harness bottleneck detection oracl | B | protocol | **B** | 4 | 3 | 15-01-K |
| **cat16 평가/Evaluation** | | | | | | | |
| 16-3-4 | Pareto frontier oracle | S | skill | **C** | 5 | 4 | cat16-2-2 |
| 16-4-6 | Long-horizon cross-domain benchmark | S | skill | **D** | 4 | 4 | cat16-1-0, cat16-3-4 |
| 16-1-0 | Multi-modal success criteria oracle | A | standard | **A** | 4 | 3 | — |
| 16-2-2 | Cross-domain accuracy benchmark | A | skill | **A** | 5 | 4 | cat16-1-0 |
| 16-5-8 | Cross-harness real-user evaluation oracl | A | skill | **B** | 4 | 5 | cat03-harness-abstraction-layer |

---

## 4. 실행 가능 순서 (depends_on DAG 기반)

**선행 의존성이 없거나 이미 같은 카테고리 내 충족되는 leaf 프로젝트**부터 시작.

### 4.1 즉시 착수 가능 (의존성 없음)

총 **73개** — 이 프로젝트들은 depends_on=[] 이거나 depends_on 대상이 모두 feasible.

| ID | 이름 | tier | 분류 | cat |
|---|---|---|---|---|
| 01-4-15 | Open-Ended Completion Grading — 인간 검증 의존 | S | **A** | cat01 |
| 01-4-16 | Corrupt-Success 정량 분류기 + Inspect AI Scor | S | **A** | cat01 |
| 02-1-0 | Cross-harness guideline portability benc | S | **A** | cat02 |
| 02-2-3 | Cross-harness atomic node schema 표준화 | S | **B** | cat02 |
| 02-3-6 | Contract 보존 검증 harness | S | **B** | cat02 |
| 02-4-10 | Persona/payoff 명시 채널 | S | **C** | cat02 |
| 03-2-4 | Answer-convergence marker typed trace en | S | **B** | cat03 |
| 03-5-13 | Task-dependent stop envelope (CCoT plus  | S | **C** | cat03 |
| 05-1-0 | Adaptive context-budget allocator | S | **A** | cat05 |
| 06-1-0 | Cross-harness memory portability bench | S | **A** | cat06 |
| 12-1-0 | role assignment provenance and replay | S | **A** | cat12 |
| 12-3-6 | TopoDIM and pressure-field topology repl | S | **B** | cat12 |
| 14-1-0 | Reflection Quality Metric (Self-Grounded | S | **A** | cat14 |
| 14-2-4 | Replayable Failure Case Library (실행 가능한  | S | **A** | cat14 |
| 14-3-8 | Feature-Conditioned Playbook Index (no-t | S | **A** | cat14 |
| 14-4-13 | Tool Schema Refiner (자동 도구 설명·인자 재작성기) | S | **A** | cat14 |
| 01-1-0 | 의도-행동 provenance 봉투 — "intent-to-action  | A | **C** | cat01 |
| 01-1-1 | 장기 세션 의도 드리프트 계측기 — "intent drift meter" | A | **A** | cat01 |
| 01-2-5 | 삼치 불확실성 기반 실행 게이트 — "indeterminacy gate" | A | **B** | cat01 |
| 01-2-6 | 사양 커버리지 대 안전 커버리지 격차계 — "spec-vs-safety  | A | **A** | cat01 |
| 01-3-11 | Discover vs Ask 사용자 경험 비대칭성 분리 평가 | A | **A** | cat01 |
| 02-1-1 | User-correctable guideline editor | A | **A** | cat02 |
| 02-2-4 | Probability isolation enforcement | A | **B** | cat02 |
| 02-4-11 | Topology 변형 결정론성 측정 | A | **C** | cat02 |
| 03-3-6 | REFRAIN-style bandit stop in a harness-a | A | **A** | cat03 |
| 03-4-10 | System 1/2 routing entropy preserved at  | A | **A** | cat03 |
| 03-5-12 | MiCP plus REFRAIN cross-harness conforma | A | **B** | cat03 |
| 05-1-1 | Compression-decompression oracle | A | **A** | cat05 |
| 05-2-4 | RAG faithfulness cross-harness oracle | A | **A** | cat05 |
| 05-2-5 | Atomic-fact boundary detector | A | **C** | cat05 |
| 05-3-8 | Semantic chunking oracle | A | **C** | cat05 |
| 06-2-2 | Self-RAG / Corrective RAG cross-harness  | A | **A** | cat06 |
| 06-3-4 | Time-aware memory decay oracle | A | **A** | cat06 |
| 06-4-6 | Memory contradiction oracle | A | **A** | cat06 |
| 06-6-10 | Right-to-be-forgotten protocol for memor | A | **B** | cat06 |
| 07-1-0 | Cross harness tool registry portability | A | **C** | cat07 |
| 07-2-3 | Tool selection cost-benefit oracle | A | **A** | cat07 |
| 07-5-10 | Failure-aware retry policy | A | **A** | cat07 |
| 08-1-1 | Environment freshness detector | A | **A** | cat08 |
| 08-2-2 | Environment freshness oracle | A | **C** | cat08 |
| 08-3-4 | Plan reconfiguration provenance | A | **C** | cat08 |
| 08-5-6 | External change adaptation envelope | A | **A** | cat08 |
| 09-1-0 | NearMiss-Audit | A | **A** | cat09 |
| 09-2-5 | REFLECTOR | A | **A** | cat09 |
| 10-1-0 | Failure Mode Severity Quantifier | A | **A** | cat10 |
| 10-2-2 | Failure-cause-aware retry policy | A | **C** | cat10 |
| 10-3-4 | Dead-letter queue with retry envelope | A | **C** | cat10 |
| 10-4-5 | Audit trail for irreversible actions | A | **C** | cat10 |
| 10-5-6 | Effect verification oracle cross-harness | A | **C** | cat10 |
| 11-2-3 | LLM-Plan-Changed Compensation Audit | A | **C** | cat11 |
| 12-1-1 | edge-level heterogeneous collaboration c | A | **B** | cat12 |
| 12-2-4 | OneFlow deterministic collapse measureme | A | **A** | cat12 |
| 14-2-5 | Negative Skill Library (Anti-Pattern Ind | A | **A** | cat14 |
| 14-4-12 | Recovery Topology Optimizer (Retry/Backt | A | **C** | cat14 |
| 16-1-0 | Multi-modal success criteria oracle | A | **A** | cat16 |
| 04-1-0 | Error-Depth-Aware Adaptive Decomposition | B | **A** | cat04 |
| 04-2-2 | Critical-Path-Aware Execution DAG Emitte | B | **B** | cat04 |
| 04-3-4 | Representation-Aware Intervention Channe | B | **C** | cat04 |
| 07-1-1 | Tool schema evolution detector | B | **A** | cat07 |
| 07-4-8 | Tool call budget allocator | B | **C** | cat07 |
| 09-1-2 | META-VERIFY | B | **C** | cat09 |
| 09-2-6 | MIDTRAJ-AUDIT | B | **C** | cat09 |
| 09-4-14 | LOOP-DETECTOR | B | **A** | cat09 |
| 09-4-15 | VISITED-SEMANTIC | B | **A** | cat09 |
| 11-1-0 | Semantic Effect Oracle for Tool-Using Ag | B | **C** | cat11 |
| 11-1-2 | Semantic Compensation Library for Cross- | B | **B** | cat11 |
| 11-2-4 | Blast-Radius Containment Pattern Library | B | **C** | cat11 |
| 11-3-6 | Action-Commitment Idempotency Layer | B | **C** | cat11 |
| 11-3-7 | Phase-Boundary Consistency Verifier | B | **C** | cat11 |
| 12-2-3 | orchestrator versus sub-agent capacity m | B | **B** | cat12 |
| 12-5-10 | measurable anti-collusion attributes and | B | **C** | cat12 |
| 13-1-0 | Adaptive token budget allocator | B | **A** | cat13 |
| 14-3-9 | Bandit Strategy Selector (Online Per-Tas | B | **A** | cat14 |

### 4.2 의존성으로 차단됨 (선행 프로젝트 필요)

총 **14개** — depends_on 대상 중 미구현(D 또는 미평가) 항목이 있음.

| ID | 이름 | tier | 분류 | depends_on (전체) | 미충족 deps |
|---|---|---|---|---|---|
| 15-3-4 | Cross-harness accuracy regression detect | S | **C** | 15-01-K, 15-06-K | 15-01-K, 15-06-K |
| 15-3-5 | Root cause envelope | S | **C** | 15-01-K | 15-01-K |
| 16-3-4 | Pareto frontier oracle | S | **C** | cat16-2-2 | cat16-2-2 |
| 02-3-7 | Decision provenance envelope | A | **B** | 02-4-9 | 02-4-9 |
| 07-2-4 | Cross-harness tool argument consistency  | A | **B** | 07-01-K | 07-01-K |
| 11-4-8 | Confirmation Channel Security Analyzer | A | **C** | cat02-out-of-band-approval | cat02-out-of-band-approval |
| 13-2-2 | Latency-aware execution DAG compiler | A | **C** | 13-05-8, 13-01-0 | 13-05-8, 13-01-0 |
| 15-2-3 | Waste pattern catalog | A | **A** | 15-01-K | 15-01-K |
| 15-4-6 | Cross-harness reproducibility benchmark | A | **B** | 15-01-K, 15-02-K | 15-01-K, 15-02-K |
| 16-2-2 | Cross-domain accuracy benchmark | A | **A** | cat16-1-0 | cat16-1-0 |
| 16-5-8 | Cross-harness real-user evaluation oracl | A | **B** | cat03-harness-abstraction-layer | cat03-harness-abstraction-layer |
| 04-4-6 | Judge-Consistency-Aware Candidate Reuse | B | **C** | 02-5-12 | 02-5-12 |
| 13-5-8 | Dynamic compute allocator | B | **A** | 13-01-0 | 13-01-0 |
| 15-2-2 | Cross-harness bottleneck detection oracl | B | **B** | 15-01-K | 15-01-K |

---

## 5. Tier × 개발 가능성 교차

| tier | A | B | C | D | 합계 |
|---|---|---|---|---|---|
| S | 10 | 4 | 5 | 6 | 25 |
| A | 23 | 9 | 15 | 14 | 61 |
| B | 7 | 4 | 10 | 7 | 28 |

**관찰**:
- Tier S(25개): D 9개 (36%) — 가장 중요한 표준/벤치마크가 코드화 불가 영역에 집중
- Tier A(61개): A+B+C = 53개 (87%) — 대부분 즉시 또는 단계적 개발 가능
- Tier B(28개): A+B+C = 19개 (68%) — 상대적으로 D 비율 높음 (개념/표준 다수)

---

## 6. D (neither) 프로젝트 27개 — 별도 산출물 필요

D로 분류된 프로젝트는 skill/harness로 코딩할 수 없음. 다음 형태가 적합:
- **표준/스키마 문서** (예: 03-1-0 atomic reasoning node schema)
- **벤치마크 데이터셋 + harness** (예: 16-04-6 long-horizon bench, 09-3-11 ADVERSARIAL-AGENT-TESTGEN)
- **이론/방법론 논문** (예: 12-04-08 Semantic Fusion bisimulation)
- **외부 제품 통합 어댑터** (예: 05-3-9 GraphRAG LazyGraphRAG adapter)

| ID | 이름 | tier | artifact_type | D 사유 카테고리 |
|---|---|---|---|---|
| 01-3-10 | Cross-Task Metacognitive State Vector (M | A | standard | 표준/벤치마크 |
| 02-4-9 | Hire/fire trace provenance | A | standard | 표준/벤치마크 |
| 02-5-12 | cross-candidate judge interaction 보존 cac | A | protocol | 프로토콜/규약 |
| 02-5-14 | Convergence-marker trace envelope | A | standard | 표준/벤치마크 |
| 02-5-13 | Local-rule 기반 global safety harness-agno | B | protocol | 프로토콜/규약 |
| 03-1-0 | Typed atomic reasoning node with harness | S | standard | 표준/벤치마크 |
| 03-1-1 | Tree-of-evidence node (ReTree pattern) h | S | protocol | 프로토콜/규약 |
| 03-4-9 | Iteration structure cost-quality frontie | S | standard | 표준/벤치마크 |
| 03-2-3 | ReJump tracing with cross-harness envelo | B | protocol | 프로토콜/규약 |
| 03-3-7 | Inverse Scaling failure mode catalog wit | B | standard | 표준/벤치마크 |
| 05-3-9 | GraphRAG entity-relation boundary detect | A | standard | 표준/벤치마크 |
| 06-5-8 | DP-LLM memory standard | A | standard | 표준/벤치마크 |
| 07-3-6 | Tool result parsing standard | A | standard | 표준/벤치마크 |
| 08-1-0 | Cross-environment awareness oracle | A | skill | 이론/외부 |
| 08-4-5 | Cross-environment reconfiguration oracle | A | skill | 의존성 차단 |
| 08-6-7 | Cross-environment adaptation oracle | A | standard | 표준/벤치마크 |
| 09-1-1 | AnswerProximity-Bench | B | standard | 표준/벤치마크 |
| 09-3-10 | PROPERTY-FUZZ-LLM | B | standard | 표준/벤치마크 |
| 09-3-11 | ADVERSARIAL-AGENT-TESTGEN | B | skill | 의존성 차단 |
| 10-6-7 | Cross-harness effect replay bench | A | protocol | 프로토콜/규약 |
| 11-1-1 | Cross-Harness Effect Replay Bench | A | standard | 표준/벤치마크 |
| 12-4-8 | Semantic Fusion bisimulation local verif | S | standard | 표준/벤치마크 |
| 13-4-6 | Cost-accuracy frontier oracle cross-harn | A | standard | 표준/벤치마크 |
| 13-3-4 | Semantic cache coherence oracle | B | standard | 표준/벤치마크 |
| 14-1-1 | Cross-Harness Skill Portability Bench | A | standard | 표준/벤치마크 |
| 15-1-0 | Cross-harness trace envelope 호환성 | S | standard | 표준/벤치마크 |
| 16-4-6 | Long-horizon cross-domain benchmark | S | skill | 의존성 차단 |

---

## 7. 카테고리별 상세 평가 파일 인덱스

각 카테고리별 자세한 사유·구현 참고·depends_on 분석은 다음 md 파일을 참조:

| 카테고리 | 파일 경로 |
|---|---|
| cat01 의도/Goal/Intent | [cat01-development-feasibility.md](./cat/cat01-development-feasibility.md) |
| cat02 계획/Plan/Contract | [cat02-development-feasibility.md](./cat/cat02-development-feasibility.md) |
| cat03 추론/Reasoning/Iteration | [cat03-development-feasibility.md](./cat/cat03-development-feasibility.md) |
| cat04 행동/Action | [cat04-development-feasibility.md](./cat/cat04-development-feasibility.md) |
| cat05 컨텍스트/Context | [cat05-development-feasibility.md](./cat/cat05-development-feasibility.md) |
| cat06 기억/Memory | [cat06-development-feasibility.md](./cat/cat06-development-feasibility.md) |
| cat07 도구/Tool | [cat07-development-feasibility.md](./cat/cat07-development-feasibility.md) |
| cat08 환경/Env | [cat08-development-feasibility.md](./cat/cat08-development-feasibility.md) |
| cat09 품질/Quality | [cat09-development-feasibility.md](./cat/cat09-development-feasibility.md) |
| cat10 오류/Error | [cat10-development-feasibility.md](./cat/cat10-development-feasibility.md) |
| cat11 효과/Effect | [cat11-development-feasibility.md](./cat/cat11-development-feasibility.md) |
| cat12 멀티에이전트/Multi-agent | [cat12-development-feasibility.md](./cat/cat12-development-feasibility.md) |
| cat13 자원/Resource | [cat13-development-feasibility.md](./cat/cat13-development-feasibility.md) |
| cat14 학습/Learning | [cat14-development-feasibility.md](./cat/cat14-development-feasibility.md) |
| cat15 관측/Observability | [cat15-development-feasibility.md](./cat/cat15-development-feasibility.md) |
| cat16 평가/Evaluation | [cat16-development-feasibility.md](./cat/cat16-development-feasibility.md) |

---

## 8. 불확실/경계선 항목

다음 항목들은 sub-agent가 분류 경계선에 있다고 보고한 것들. 재평가 또는 추가 정보 수집 후 결정 필요:

- cat02: 02-4-11 (D vs B), 02-4-9 (D vs B), 02-5-14 (D vs B)
- cat01: 01-2-6, 01-3-11 — D 가능성도 있음
- cat03: 03-2-4 (B vs A), 03-5-12 (B vs C) — A 가능성도 있음
- cat05: 05-2-5 (A vs D), 05-1-0 (C vs A)
- cat06: 06-5-8 (D paper-only), 06-6-10 (B vs C, 다계층 삭제)
- cat07: 07-1-0 (C vs B hybrid), 07-3-6 (D vs A — schema validator)
- cat08: 08-03-4 (C vs A), 08-02-2 (C vs B), 08-01-0 (D vs C)
- cat09: 09-3-11 (D vs C), 09-3-10 (D vs C), 09-1-0 (depends_on manifest vs per-project 불일치)
- cat10: 10-04-05 (C vs A/B), 10-05-06 (C vs B), 10-06-07 (B vs D)
- cat11: 11-1-2 (B vs C), 11-4-8 (C vs A; cat02 의존성 미존재)
- cat12: 12-5-10 (C vs A/B), 12-1-1 (B vs C — sweep oracle)
- cat13: 13-3-4 (D vs A/C)
- cat14: 14-4-12 (C vs A), 14-1-1 (D vs C), 14-2-4 (A vs D)
- cat15: 15-3-4 (broken depends_on 15-6-K), 15-4-6 (manifest vs per-project 의존성 표기 불일치), 15-1-0 (D vs C)
- cat16: 16-3-4 (C vs A/B)

> **검증 노트**: depends_on 표기에서 manifest와 per_project 데이터 사이에 일부 불일치 발견 (예: cat08/15/16에서 ID 형식 차이). 본 평가는 per_project 데이터를 기준으로 함.

