# 114 프로젝트 개발 가능성 평가 — 결과 보고서

> 평가 일자: 2026-09-08
> 입력 데이터: research/trend-research/_skill_assessment/manifest_v1.json
> 평가 기준: research/trend-research/_development_assessment/CRITERIA.md
> 평가 대상: 114개 LLM 하네스/스킬 후보 프로젝트

---

## 0. 4분류란 무엇인가 (초보자용 설명)

이 평가는 "이 프로젝트를 **실제 코드로 만들 수 있다면 어떤 형태가 자연스러운가**"를 4가지로 나눈 것입니다.

### A. skill-development-feasible — "작고 깔끔한 플러그인"
- **뜻**: 단독으로 돌아가는 작은 프로그램. 외부 환경에 끼워 넣기만 하면 작동.
- **비유**: USB 메모리처럼 꽂기만 하면 됨.
- **특징**: 단일 책임, 표준 입출력(텍스트/JSON), 다른 하네스 코드를 건드리지 않음, 약 100~1,000줄.
- **예**: "입력 텍스트 받아 점수 내는 함수", "결정론적 로그 패턴 탐지기", "JSON → JSON 변환 라이브러리".

### B. harness-development-feasible — "하네스 안쪽을 직접 손대야만"
- **뜻**: 에이전트 하네스(런타임) 내부 hook 단계에 개입해야만 동작. 일반 플러그인으로는 부족.
- **비유**: 자동차 엔진룸에 직접 배선을 추가하는 작업.
- **특징**: pre/post call 단계 변경, 이벤트 루프 수정, sandbox/proxy 설치, 1,000줄 이상 + 다중 모듈.
- **예**: "도구 호출 직전에 정책 검사하고 차단", "세션 이벤트에 provenance 봉투 부착", "cross-harness replay orchestrator".

### C. both — "작은 조각은 플러그인, 전체는 하네스 확장"
- **뜻**: 가장 작은 코어만 떼어내면 skill로 가능하지만, 진짜 가치를 발휘하려면 harness hook이 필요.
- **비유**: 리모컨의 버튼(스킬)과 리모컨이 통신하는 무선 칩(하네스) 둘 다 있어야 함.
- **특징**: 점진적 도입 가능 — 먼저 스킬 wrapper부터 시작, 나중에 harness 통합.
- **예**: "envelope 검증기는 스킬, 실제 발급은 hook", "분류기는 스킬, 강제 개입은 harness".

### D. neither — "코드로 만들 수 있는 형태가 아님"
- **뜻**: 본질이 표준/규약 문서, 벤치마크 데이터셋, 학술 개념이거나 다른 미구현 프로젝트에 완전 종속.
- **비유**: 요리법(스킬)이나 조리 도구(하네스)가 아니라, "요리 평가 기준표" 또는 "요리 경연 대회 규정".
- **특징**: 산출물은 RFC/스키마/논문/벤치마크 환경이며 코드 자체가 아니거나 다른 사람/회사가 먼저 만들어야 가능.
- **예**: "Cross-harness atomic node schema 표준", "Long-horizon cross-domain 벤치마크", "Semantic Fusion bisimulation 이론".

---

## 1. 전체 분포 (Top-line)

| 분류 | 개수 | 비율 |
|---|---|---|
| **A** 작은 플러그인 | 40 | 35.1% |
| **B** 하네스 확장 필요 | 17 | 14.9% |
| **C** 둘 다 자연스러움 | 30 | 26.3% |
| **D** 코드로 불가 | 27 | 23.7% |
| 합계 | 114 | 100.0% |

**한 줄 요약**: 114개 중 40개는 즉시 작은 플러그인으로 만들 수 있고, 17개는 하네스를 직접 손대야 하며, 30개는 둘 다 가능하고, 27개는 코드 형태가 아닙니다.

---

## 2.1. A. 작은 플러그인 (skill) — 40개

> **작고 깔끔한 플러그인. 외부 의존 없이 그 자체로 돌아감.**

| ID | 이름 | tier | 카테고리 | 한 줄 사유 |
|---|---|---|---|---|
| `01-4-15` | Open-Ended Completion Grading — 인간 검증 의존 탈피 | S | cat01 의도 | 단일 책임 + 표준 입출력 |
| `01-4-16` | Corrupt-Success 정량 분류기 + Inspect AI Scorer 통합 | S | cat01 의도 | 단일 책임 + 표준 입출력 |
| `02-4-10` | Persona/payoff 명시 채널 | S | cat02 계획 | 단일 책임 + 표준 입출력 |
| `06-1-0` | Cross-harness memory portability bench | S | cat06 메모리 | 단일 책임 + 표준 입출력 |
| `12-1-0` | role assignment provenance and replay | S | cat12 멀티에이전트 | 단일 책임 + 표준 입출력 |
| `14-1-0` | Reflection Quality Metric (Self-Grounded 반성 채 | S | cat14 학습 | 입출력이 명확한 평가/점수 함수 |
| `14-2-4` | Replayable Failure Case Library (실행 가능한 postm | S | cat14 학습 | 데이터/카탈로그형 자산 |
| `14-3-8` | Feature-Conditioned Playbook Index (no-train  | S | cat14 학습 | 단일 책임 + 표준 입출력 |
| `14-4-13` | Tool Schema Refiner (자동 도구 설명·인자 재작성기) | S | cat14 학습 | 단일 책임 + 표준 입출력 |
| `01-1-1` | 장기 세션 의도 드리프트 계측기 — "intent drift meter" | A | cat01 의도 | 탐지/계측 함수 |
| `01-2-6` | 사양 커버리지 대 안전 커버리지 격차계 — "spec-vs-safety cover | A | cat01 의도 | 탐지/계측 함수 |
| `01-3-11` | Discover vs Ask 사용자 경험 비대칭성 분리 평가 | A | cat01 의도 | 단일 책임 + 표준 입출력 |
| `02-1-1` | User-correctable guideline editor | A | cat02 계획 | 단일 책임 + 표준 입출력 |
| `03-3-6` | REFRAIN-style bandit stop in a harness-agnost | A | cat03 추론 | 단일 책임 + 표준 입출력 |
| `03-4-10` | System 1/2 routing entropy preserved at harne | A | cat03 추론 | 단일 책임 + 표준 입출력 |
| `05-1-1` | Compression-decompression oracle | A | cat05 컨텍스트 | 입출력이 명확한 평가/점수 함수 |
| `05-2-5` | Atomic-fact boundary detector | A | cat05 컨텍스트 | 탐지/계측 함수 |
| `05-3-8` | Semantic chunking oracle | A | cat05 컨텍스트 | 입출력이 명확한 평가/점수 함수 |
| `06-2-2` | Self-RAG / Corrective RAG cross-harness oracl | A | cat06 메모리 | 입출력이 명확한 평가/점수 함수 |
| `06-3-4` | Time-aware memory decay oracle | A | cat06 메모리 | 입출력이 명확한 평가/점수 함수 |
| `06-4-6` | Memory contradiction oracle | A | cat06 메모리 | 입출력이 명확한 평가/점수 함수 |
| `07-2-3` | Tool selection cost-benefit oracle | A | cat07 도구 | 입출력이 명확한 평가/점수 함수 |
| `07-3-6` | Tool result parsing standard | A | cat07 도구 | 단일 책임 + 표준 입출력 |
| `08-1-1` | Environment freshness detector | A | cat08 환경 | 탐지/계측 함수 |
| `08-5-6` | External change adaptation envelope | A | cat08 환경 | 단일 책임 + 표준 입출력 |
| `09-1-0` | NearMiss-Audit | A | cat09 품질 | 단일 책임 + 표준 입출력 |
| `09-2-5` | REFLECTOR | A | cat09 품질 | 단일 책임 + 표준 입출력 |
| `10-1-0` | Failure Mode Severity Quantifier | A | cat10 오류 | 단일 책임 + 표준 입출력 |
| `12-2-4` | OneFlow deterministic collapse measurement | A | cat12 멀티에이전트 | 단일 책임 + 표준 입출력 |
| `14-2-5` | Negative Skill Library (Anti-Pattern Index) | A | cat14 학습 | 데이터/카탈로그형 자산 |
| `15-2-3` | Waste pattern catalog | A | cat15 관측 | 데이터/카탈로그형 자산 |
| `16-1-0` | Multi-modal success criteria oracle | A | cat16 평가 | 입출력이 명확한 평가/점수 함수 |
| `16-2-2` | Cross-domain accuracy benchmark | A | cat16 평가 | 단일 책임 + 표준 입출력 |
| `04-1-0` | Error-Depth-Aware Adaptive Decomposition (EDA | B | cat04 행동 | 단일 책임 + 표준 입출력 |
| `07-1-1` | Tool schema evolution detector | B | cat07 도구 | 탐지/계측 함수 |
| `09-4-14` | LOOP-DETECTOR | B | cat09 품질 | 탐지/계측 함수 |
| `09-4-15` | VISITED-SEMANTIC | B | cat09 품질 | 단일 책임 + 표준 입출력 |
| `13-1-0` | Adaptive token budget allocator | B | cat13 자원 | 단일 책임 + 표준 입출력 |
| `13-5-8` | Dynamic compute allocator | B | cat13 자원 | 단일 책임 + 표준 입출력 |
| `14-3-9` | Bandit Strategy Selector (Online Per-Task Str | B | cat14 학습 | 단일 책임 + 표준 입출력 |

## 2.2. B. 하네스 확장 필요 — 17개

> **하네스(런타임) 안쪽을 직접 손대야만 동작.**

| ID | 이름 | tier | 카테고리 | 한 줄 사유 |
|---|---|---|---|---|
| `02-3-6` | Contract 보존 검증 harness | S | cat02 계획 | 하네스 인터페이스 가로채기 |
| `03-2-4` | Answer-convergence marker typed trace envelop | S | cat03 추론 | 하네스 내부 단계 개입 필요 |
| `12-3-6` | TopoDIM and pressure-field topology replay st | S | cat12 멀티에이전트 | 오케스트레이션/runtime 변경 |
| `01-2-5` | 삼치 불확실성 기반 실행 게이트 — "indeterminacy gate" | A | cat01 의도 | 하네스 내부 단계 개입 필요 |
| `02-2-4` | Probability isolation enforcement | A | cat02 계획 | 하네스 내부 단계 개입 필요 |
| `02-4-11` | Topology 변형 결정론성 측정 | A | cat02 계획 | 하네스 내부 단계 개입 필요 |
| `03-5-12` | MiCP plus REFRAIN cross-harness conformal sto | A | cat03 추론 | 하네스 인터페이스 가로채기 |
| `06-6-10` | Right-to-be-forgotten protocol for memory sys | A | cat06 메모리 | 하네스 내부 단계 개입 필요 |
| `07-5-10` | Failure-aware retry policy | A | cat07 도구 | 하네스 내부 단계 개입 필요 |
| `12-1-1` | edge-level heterogeneous collaboration cost-q | A | cat12 멀티에이전트 | 하네스 내부 단계 개입 필요 |
| `15-4-6` | Cross-harness reproducibility benchmark | A | cat15 관측 | 하네스 인터페이스 가로채기 |
| `16-5-8` | Cross-harness real-user evaluation oracle | A | cat16 평가 | 하네스 인터페이스 가로채기 |
| `02-5-13` | Local-rule 기반 global safety harness-agnostic  | B | cat02 계획 | 하네스 인터페이스 가로채기 |
| `04-2-2` | Critical-Path-Aware Execution DAG Emitter | B | cat04 행동 | 하네스 내부 단계 개입 필요 |
| `11-1-2` | Semantic Compensation Library for Cross-Domai | B | cat11 효과 | 하네스 내부 단계 개입 필요 |
| `12-2-3` | orchestrator versus sub-agent capacity measur | B | cat12 멀티에이전트 | 오케스트레이션/runtime 변경 |
| `15-2-2` | Cross-harness bottleneck detection oracle | B | cat15 관측 | 하네스 인터페이스 가로채기 |

## 2.3. C. 둘 다 자연스러움 (skill + harness) — 30개

> **작은 조각은 플러그인 가능, 전체 기능은 하네스 확장 필요.**

| ID | 이름 | tier | 카테고리 | 한 줄 사유 |
|---|---|---|---|---|
| `02-2-3` | Cross-harness atomic node schema 표준화 | S | cat02 계획 | 작은 코어 + 큰 확장 |
| `03-5-13` | Task-dependent stop envelope (CCoT plus Answe | S | cat03 추론 | envelope는 스킬, 검증은 hook |
| `05-1-0` | Adaptive context-budget allocator | S | cat05 컨텍스트 | 작은 코어 + 큰 확장 |
| `15-3-4` | Cross-harness accuracy regression detector | S | cat15 관측 | 작은 코어 + 큰 확장 |
| `15-3-5` | Root cause envelope | S | cat15 관측 | envelope는 스킬, 검증은 hook |
| `16-3-4` | Pareto frontier oracle | S | cat16 평가 | 분류는 스킬, 배치는 hook |
| `01-1-0` | 의도-행동 provenance 봉투 — "intent-to-action prove | A | cat01 의도 | envelope는 스킬, 검증은 hook |
| `02-3-7` | Decision provenance envelope | A | cat02 계획 | envelope는 스킬, 검증은 hook |
| `05-2-4` | RAG faithfulness cross-harness oracle | A | cat05 컨텍스트 | 분류는 스킬, 배치는 hook |
| `07-1-0` | Cross harness tool registry portability | A | cat07 도구 | 작은 코어 + 큰 확장 |
| `07-2-4` | Cross-harness tool argument consistency oracl | A | cat07 도구 | 분류는 스킬, 배치는 hook |
| `08-2-2` | Environment freshness oracle | A | cat08 환경 | 분류는 스킬, 배치는 hook |
| `08-3-4` | Plan reconfiguration provenance | A | cat08 환경 | 작은 코어 + 큰 확장 |
| `10-2-2` | Failure-cause-aware retry policy | A | cat10 오류 | 작은 코어 + 큰 확장 |
| `10-3-4` | Dead-letter queue with retry envelope | A | cat10 오류 | envelope는 스킬, 검증은 hook |
| `10-4-5` | Audit trail for irreversible actions | A | cat10 오류 | envelope는 스킬, 검증은 hook |
| `10-5-6` | Effect verification oracle cross-harness | A | cat10 오류 | 분류는 스킬, 배치는 hook |
| `11-2-3` | LLM-Plan-Changed Compensation Audit | A | cat11 효과 | envelope는 스킬, 검증은 hook |
| `11-4-8` | Confirmation Channel Security Analyzer | A | cat11 효과 | 작은 코어 + 큰 확장 |
| `13-2-2` | Latency-aware execution DAG compiler | A | cat13 자원 | 작은 코어 + 큰 확장 |
| `14-4-12` | Recovery Topology Optimizer (Retry/Backtrack/ | A | cat14 학습 | 작은 코어 + 큰 확장 |
| `04-3-4` | Representation-Aware Intervention Channel | B | cat04 행동 | 작은 코어 + 큰 확장 |
| `04-4-6` | Judge-Consistency-Aware Candidate Reuse | B | cat04 행동 | 작은 코어 + 큰 확장 |
| `09-1-2` | META-VERIFY | B | cat09 품질 | 작은 코어 + 큰 확장 |
| `09-2-6` | MIDTRAJ-AUDIT | B | cat09 품질 | envelope는 스킬, 검증은 hook |
| `11-1-0` | Semantic Effect Oracle for Tool-Using Agents | B | cat11 효과 | 분류는 스킬, 배치는 hook |
| `11-2-4` | Blast-Radius Containment Pattern Library | B | cat11 효과 | 작은 코어 + 큰 확장 |
| `11-3-6` | Action-Commitment Idempotency Layer | B | cat11 효과 | 작은 코어 + 큰 확장 |
| `11-3-7` | Phase-Boundary Consistency Verifier | B | cat11 효과 | 작은 코어 + 큰 확장 |
| `12-5-10` | measurable anti-collusion attributes and iden | B | cat12 멀티에이전트 | 작은 코어 + 큰 확장 |

## 2.4. D. 코드로 만들 수 없음 — 27개

> **개념/표준/벤치마크 — 코드로 만들 수 있는 형태가 아님.**

| ID | 이름 | tier | 카테고리 | 한 줄 사유 |
|---|---|---|---|---|
| `02-1-0` | Cross-harness guideline portability bench | S | cat02 계획 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `03-1-0` | Typed atomic reasoning node with harness-agno | S | cat03 추론 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `03-1-1` | Tree-of-evidence node (ReTree pattern) harnes | S | cat03 추론 | 규약/스키마 정의물 — 합의가 필요 |
| `03-4-9` | Iteration structure cost-quality frontier | S | cat03 추론 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `12-4-8` | Semantic Fusion bisimulation local verificati | S | cat12 멀티에이전트 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `15-1-0` | Cross-harness trace envelope 호환성 | S | cat15 관측 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `16-4-6` | Long-horizon cross-domain benchmark | S | cat16 평가 | 개념 또는 외부 제품 의존 |
| `01-3-10` | Cross-Task Metacognitive State Vector (MSV) 벤 | A | cat01 의도 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `02-4-9` | Hire/fire trace provenance | A | cat02 계획 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `02-5-12` | cross-candidate judge interaction 보존 cache 정책 | A | cat02 계획 | 규약/스키마 정의물 — 합의가 필요 |
| `02-5-14` | Convergence-marker trace envelope | A | cat02 계획 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `05-3-9` | GraphRAG entity-relation boundary detector | A | cat05 컨텍스트 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `06-5-8` | DP-LLM memory standard | A | cat06 메모리 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `08-1-0` | Cross-environment awareness oracle | A | cat08 환경 | 개념 또는 외부 제품 의존 |
| `08-4-5` | Cross-environment reconfiguration oracle | A | cat08 환경 | 개념 또는 외부 제품 의존 |
| `08-6-7` | Cross-environment adaptation oracle | A | cat08 환경 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `10-6-7` | Cross-harness effect replay bench | A | cat10 오류 | 규약/스키마 정의물 — 합의가 필요 |
| `11-1-1` | Cross-Harness Effect Replay Bench | A | cat11 효과 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `13-4-6` | Cost-accuracy frontier oracle cross-harness | A | cat13 자원 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `14-1-1` | Cross-Harness Skill Portability Bench | A | cat14 학습 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `03-2-3` | ReJump tracing with cross-harness envelope pr | B | cat03 추론 | 규약/스키마 정의물 — 합의가 필요 |
| `03-3-7` | Inverse Scaling failure mode catalog with har | B | cat03 추론 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `07-4-8` | Tool call budget allocator | B | cat07 도구 | 개념 또는 외부 제품 의존 |
| `09-1-1` | AnswerProximity-Bench | B | cat09 품질 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `09-3-10` | PROPERTY-FUZZ-LLM | B | cat09 품질 | 본질이 표준/규약 문서 — 구현 대상이 아님 |
| `09-3-11` | ADVERSARIAL-AGENT-TESTGEN | B | cat09 품질 | 개념 또는 외부 제품 의존 |
| `13-3-4` | Semantic cache coherence oracle | B | cat13 자원 | 본질이 표준/규약 문서 — 구현 대상이 아님 |

