# Cat Meta Snippet — 03-2-4 (verbatim)

> 출처: `research/trend-research/_skill_assessment/per_category/cat03_meta.json` 발췌

## 카테고리 메타

```json
{
  "category": "03",
  "category_title_ko": "추론",
  "category_title_en": "Reasoning / Iteration",
  "project_count": 10,
  "category_archetype": "Cross-harness 메타-계측: atomic reasoning node schema 위에 iteration pattern, convergence marker, REFRAIN/MiCP/sleep-time stop signal, System 1/2 entropy routing, inverse-scaling failure-mode catalog를 OTel GenAI 호환 envelope으로 묶음.",
  "common_patterns": [
    "typed atomic reasoning node: 4-field schema (operation/dependency/context_base/prefix_residual) 또는 bounded_summary/evidence_links/revision_history 노드 메타",
    "iteration pattern catalog: ToT, Self-Consistency, Self-Refine, ReAct, O1-journey, Best-of-N, PACER 비교",
    "answer convergence marker: 중간 답 일관성 외부 신호로 중단 — 모델 내부 상태 미수정",
    "training-free adaptive stop: REFRAIN SW-UCB, Answer Consistency LSTM, Sleep-time compute",
    "statistical guarantee stop: MiCP conformal 1-α + REFRAIN efficiency → (coverage, tokens, turns) Pareto",
    "task-classified routing: System 1/2 entropy probe, CCoT MCQA branch, sleep-time amortization",
    "failure-mode catalog: 5 inverse-scaling modes → depth-aware warning",
    "OTel GenAI span attachment: gen_ai.*/mcp.* 위에 reasoning-specific 필드 추가",
    "OSS gap: GraphFlow/ReTree/REFRAIN/MiCP 모두 paper-only — cross-harness envelope OSS 부재"
  ],
  "shared_interface_proposal": {
    "interface_name": "ReasoningTraceEnvelope",
    "purpose": "Atomic node, iteration pattern, stop decision, routing, failure mode를 typed attribute로 봉인해 다른 하네스(Pi/Hermes/LangGraph/AutoGen)에서 같은 trace를 재생·비교·청구 가능하게 하는 OTel GenAI 호환 envelope.",
    "inputs": [
      "reasoning_step: LLM forward pass 또는 iteration",
      "iteration_pattern: ToT/Self-Consistency/Self-Refine/ReAct/O1/Best-of-N",
      "iteration_state: 현재 깊이, 분기 ID, 부모/자식 노드 해시",
      "stop_signal: convergence_step/k_consistent/conformal_score/ucb_arm/coverage_budget",
      "routing_signal: reliability_score_S1/S2, H_mean, sigma_sq, adapter_chosen",
      "failure_signal: failure_mode/distractor_index/frame_score/focus_decay_rate/self_preservation_score",
      "cost_signal: tokens_in/out, latency_ms"
    ],
    "outputs": [
      "atomic_node_graph: 4-field schema 노드 그래프",
      "iteration_envelope: (iteration_pattern, depth, quality, cost, latency) 시리즈",
      "convergence_marker: convergence_step, k_consistent, stop_decision 부착 span",
      "stop_decision_record: REFRAIN 또는 MiCP 4속성",
      "routing_decision: System 1/2 라우팅 점수 5종 + 선택 adapter",
      "failure_mode_label: 5개 모드 중 검출 + 감지 임계 초과 깊이",
      "cost_quality_frontier: (iteration_count, accuracy, tokens) Pareto 곡선",
      "tree_jump_metrics: exploration/exploitation/overthinking/forgetting/verification"
    ],
    "events": [
      "atomic-node-emitted",
      "iteration-step-recorded",
      "iteration-pattern-classified",
      "convergence-probed",
      "convergence-detected",
      "stop-decision-made",
      "stop-decision-overridden",
      "coverage-budget-allocated",
      "coverage-budget-consumed",
      "routing-probe-emitted",
      "routing-decided",
      "failure-mode-detected",
      "depth-aware-warning-emitted",
      "cost-quality-frontier-updated",
      "tree-jump-recorded",
      "span-attached-to-otel"
    ]
  }
}
```

## per_category의 03-2-4 항목 (cat_meta projects 배열)

```json
{
  "rank": 2,
  "cat": "03", "topic_n": 2, "idea_idx": 4, "tier": "S", "total": 88,
  "name": "Answer-convergence marker typed trace envelope",
  "artifact_type": "skill",
  "skill_portability": 5,
  "hub_integration_effort": 4,
  "depends_on": ["03-1-0"],
  "enables": ["03-5-13", "03-3-6", "cat07-task-provenance"],
  "manifest_template": "{name, version, inputs: [token_stream, judge_model], outputs: [convergence_step, k_consistent, stop_decision], otel_attr_namespace: 'gen_ai.reasoning.*', original_tokens: untouched, span_filter: enabled}",
  "one_line_summary": "중간 답 일관성 probe로 수렴 시점을 봉인하고 후반부 중복 span을 자르는 envelope 스킬. NQ 40~48% 토큰 절감."
}
```

> Note: cat_meta의 projects 항목은 manifest_v1보다 약간 다른 표현(`token_stream, judge_model` vs `per_step_outputs, judge_consistency`, artifact_type=skill vs protocol)을 쓴다. 매니페스트가 정본.

## 03-2-4 관련 inter_project_dependencies

```json
{"from": "03-1-0", "to": "03-2-4", "why": "convergence marker namespace derived from atomic node schema"},
{"from": "03-2-4", "to": "03-5-13", "why": "convergence marker feeds task-dependent router search branch"},
{"from": "03-2-4", "to": "03-3-6", "why": "convergence/REFRAIN stop_decision share envelope field"}
```

## 03-2-4 관련 cross_category_links

```json
{"from": "03-2-4", "to": "cat02-out-of-band-approval", "why": "convergence stop provides 비용 정산 signal to approval flow"}
```