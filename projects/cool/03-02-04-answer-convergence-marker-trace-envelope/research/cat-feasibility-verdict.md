# Cat Feasibility Verdict — 03-2-4 (verbatim)

> 출처: `research/trend-research/_development_assessment/cat/cat03-development-feasibility.md`

## Category 03 — 추론/Reasoning/Iteration

총 10개 프로젝트. 4분류 결과:

- A. skill-development-feasible: **2개**
- B. harness-development-feasible: **3개**
- C. both: **1개**
- D. neither: **4개**

---

### 03-2-4: Answer-convergence marker typed trace envelope

- **artifact_type**: protocol
- **tier**: S
- **portability**: 5
- **depends_on**: []
- **분류 사유**: 매 step 출력 비교 + `post_convergence_span_drop` 필터로 span이 중간에 잘려나가는 동작은 harness trace pipeline에 개입해야 가능 → CRITERIA B #1, #5. 표준 I/O만으로는 표현 불가능한 side effect.
- **선행 의존성**: 없음 — typed envelope 속성 자체 + span filter middleware.
- **구현 참고**: manifest_template `attrs: [answer_convergence_step, k_consistent, stop_decision]`, `filter: 'post_convergence_span_drop'`, `otel_ns: 'gen_ai.reasoning.convergence'` → OTel span filter 미들웨어 또는 stop hook 필요.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 03-1-0 | Typed atomic reasoning node × harness-agnostic envelope | S | standard | D | 4-field 스키마의 본질은 규약 문서 (D #2) |
| 03-1-1 | Tree-of-evidence node (ReTree) harness replay | S | protocol | D | 03-1-0(D, 미구현) container 없이 evidence node 결정 불가 (D #6) |
| 03-2-3 | ReJump 트레이싱 cross-harness envelope 보존 | B | protocol | D | 동일 사유 — atomic node container 의존 미충족 (D #6) |
| **03-2-4** | **Answer-convergence marker typed trace envelope** | **S** | **protocol** | **B** | **`post_convergence_span_drop` 필터가 harness trace pipeline 개입 필요 (B #1, #5)** |
| 03-3-6 | REFRAIN-style bandit stop envelope | A | skill | A | SW-UCB 5-arm controller, 단일 책임 + 표준 I/O (A #1, #2) |
| 03-3-7 | Inverse Scaling failure mode catalog replay | B | standard | D | 5개 failure mode 분류 체계 자체가 본질 (D #2) |
| 03-4-9 | Iteration 비용-품질 frontier 측정기 | S | standard | D | frontier 측정 방법론 + 03-1-0 의존 미충족 (D #2, D #6) |
| 03-4-10 | System 1/2 routing entropy envelope | A | skill | A | 32-token probe → reliability score → arbitration 결정론적 skill (A #1, #2) |
| 03-5-12 | MiCP + REFRAIN cross-harness conformal stop | A | harness | B | per_turn error budget / coverage_budget 추적에 harness loop 개입 필요 (B #1) |
| 03-5-13 | Task-dependent stop envelope (CCoT + Answer Convergence) | S | harness | C | task_router 분류는 skill + chosen_strategy stop은 harness hook (C #1, #2, #4) |

**counts**: A=2 / B=3 / C=1 / D=4 / total=10