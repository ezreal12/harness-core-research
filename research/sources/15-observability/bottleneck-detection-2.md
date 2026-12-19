---
url: https://docs.langchain.com/langsmith/dashboards
title: Monitor projects with dashboards (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: bottleneck-detection
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Monitor projects with dashboards

Dashboards give you high-level insights into your trace data, helping you spot trends and monitor the health of your applications. Dashboards are available in Monitoring in the LangSmith UI.

LangSmith offers two dashboard types:

- Prebuilt dashboards: Automatically generated for every tracing project.
- Custom dashboards: Collections of charts you can configure to your needs.

## Prebuilt dashboards

Prebuilt dashboards are created automatically for each project and cover essential metrics, such as trace count, error rates, token usage, and more.

### Dashboard sections

- Traces: Trace count, latency and error rates.
- LLM Calls: LLM call count and latency. Includes all runs where run type is "llm".
- Cost & Tokens: Total and per-trace token counts and costs, broken down by token type.
- Tools: Run counts, error rates, and latency stats for tool runs broken down by tool name. Limits to top 5 most frequently occurring tools.
- Run Types: Run counts, error rates, and latency stats for runs that are immediate children of the root run. Limits to top 5 most frequently occurring run names.
- Feedback Scores: Aggregate stats for the top 5 most frequently occurring types of feedback.

### Group by

Group by run tag or metadata to split data over attributes that are important to your application. The global group by setting appears on the top right-hand side of the dashboard.

## Custom dashboards

Available for LangSmith Cloud US.

### Metrics

- Count: Number of runs.
- Latency: Aggregates over latency_seconds (Average, Percentile p50/p99).
- Time to first token: Aggregates over first_token_seconds (Percentile p50/p99, Average).
- Tokens: Total, Input, or Output tokens (Sum, Average, Percentile).
- Cost: Total, Input, or Output cost (Sum, Average, Percentile).
- Feedback score: select a feedback key (Average, Minimum, Maximum).
- Ratio: Define a numerator and denominator.

### Templates

- Error rate over time
- Average latency by model
- Run volume
- Token usage over time
- Most expensive models

### Filters

Single metric: one filter in the Filter & group panel. Multiple metrics or a ratio: each metric gets its own filter inline. Advanced submenu: Trace filter (root-run level), Tree filter (includes entire trace tree if any run matches).

### Group by

- Run Name, Run Type, Tag, Project, Metadata (with path like metadata.ls_model_name), Feedback Label.

### Visualizations

- Line, Stacked bar, KPI, Ranked bar, Donut, Table.

## Example: user-journey monitoring

Use monitoring charts for mapping the decisions made by an agent at a particular node. Consider an email assistant agent. At a particular node it makes a decision about an email to: send, notify, or no response. You can create a chart to track and visualize the breakdown of these decisions.

Creating the chart:
1. Metric Selection: Select the metric Run count.
2. Chart Filters: Add a tree filter to include all of the traces with name triage_input. Add a chart filter for Is Root is true.
3. Data Series: Create a data series for each decision made at the triage_input node.

## 출처가 "병목과 낭비 탐지"와 관련된 이유

LangSmith 대시보드는 (1) trace/llm/tool 단위 latency·error rate·token·cost의 사전 정의된 메트릭, (2) p50/p99 latency·time-to-first-token·ratio 기반 사용자 정의 차트, (3) tree filter로 노드 단위 의사결정 분포 시각화를 제공한다. 이는 "어느 노드/도구/모델이 가장 비싸거나 느린가"를 정량적으로 찾는 데 필요한 표준 청사진이다. 이메일 어시스턴트의 triage_input 노드 사례는 "특정 노드의 의사결정 분포 추적"을 예시로 보여주며, 병목·낭비 분석의 가장 흔한 패턴이다.