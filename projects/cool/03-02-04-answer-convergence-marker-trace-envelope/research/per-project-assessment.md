# Per-Project Assessment — 03-2-4 (verbatim)

> 출처: `research/trend-research/_skill_assessment/per_project/cat03_projects.json`

```json
{
  "id": "03-2-4",
  "rank": 2,
  "cat": "03",
  "topic_n": 2,
  "idea_idx": 4,
  "tier": "S",
  "total": 88,
  "name": "Answer-convergence marker typed trace envelope",
  "artifact_type": "protocol",
  "skill_portability": 5,
  "hub_integration_effort": 3,
  "depends_on": [],
  "enables": [
    "03-5-13",
    "03-3-6"
  ],
  "manifest_template": "{name: 'answer-convergence-marker', version: '0.1.0', inputs: [per_step_outputs, judge_consistency], outputs: [convergence_step, k_consistent, stop_decision], attrs: [answer_convergence_step: int, k_consistent: int, stop_decision: bool], filter: 'post_convergence_span_drop', otel_ns: 'gen_ai.reasoning.convergence'}",
  "one_line_summary": "k_consistent, convergence_step, and stop_decision attributes auto-stamped on OTel GenAI spans at the convergence point"
}
```

## 카테고리 맥락 (per_project ranks)

| rank | id | name | tier | artifact_type |
|---|---|---|---|---|
| 1 | 03-4-9 | Iteration structure cost-quality frontier | S | standard |
| **2** | **03-2-4** | **Answer-convergence marker typed trace envelope** | **S** | **protocol** |
| 3 | 03-1-1 | Tree-of-evidence node (ReTree pattern) harness replay | S | protocol |
| 4 | 03-5-13 | Task-dependent stop envelope (CCoT plus Answer Convergence combined) | S | harness |
| 5 | 03-1-0 | Typed atomic reasoning node with harness-agnostic trace envelope | S | standard |
| 6 | 03-3-6 | REFRAIN-style bandit stop in a harness-agnostic envelope | A | skill |
| 7 | 03-5-12 | MiCP plus REFRAIN cross-harness conformal stop combination | A | harness |
| 8 | 03-4-10 | System 1/2 routing entropy preserved at harness level | A | skill |
| 9 | 03-2-3 | ReJump tracing with cross-harness envelope preservation | B | protocol |
| 10 | 03-3-7 | Inverse Scaling failure mode catalog with harness replay | B | standard |