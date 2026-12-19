---
url: https://docs.arize.com/phoenix/tracing/llm-traces/metrics
title: Metrics Dashboard (Arize Phoenix)
fetched_at: 2026-08-31
source_type: docs
relevance: bottleneck-detection
authors: Arize AI
year: 2026
venue: Arize Phoenix Docs
---

# Metrics Dashboard

Each Phoenix project comes with a pre-defined metrics dashboard. To access the dashboard in a space, navigate to "Dashboards" in the sidebar, then choose your project from the dropdown at the top of the page.

Traces that are sent to a project are automatically indexed for metrics. This lets you quickly identify areas of poor performance. Each dashboard by default includes:

- Traces over time
- Trace Latency percentiles
- Cost estimated in USD
- Top models by cost
- Top models by tokens
- Token usage by prompt and completion
- Prompt token details by input, cache, and audio parts
- Completion token details including output, reasoning, and audio parts
- LLM span counts over time
- LLM spans with errors over time
- Tool span counts over time
- Tool spans with errors over time
- Average Span annotation scores
- Average trace annotation scores
- Average session annotation scores

If you need custom alerting and dashboards on top of your trace data, including metrics tailored for non-developer stakeholders, Arize AX's Dashboards supports these additional features.

## Next Steps

- Setup Projects: Organize traces into separate projects
- Cost Tracking: Monitor token usage and LLM costs
- Log Annotations: Add scores, labels, and LLM evals to your traces

## 출처가 "병목과 낭비 탐지"와 관련된 이유

Phoenix의 사전 정의 메트릭 대시보드는 latency p-percentile, top 모델별 cost/token, prompt/completion token 분해(cache_read, cache_write, audio, reasoning 등), LLM span vs Tool span의 에러율·카운트까지 자동 집계한다. 이 목록은 "LLM 호출이 느린가", "어떤 모델이 가장 비싼가", "도구 호출이 실패하는가" 같은 병목·낭비 신호를 추출할 때 직접 참조할 수 있는 메트릭 카탈로그다.