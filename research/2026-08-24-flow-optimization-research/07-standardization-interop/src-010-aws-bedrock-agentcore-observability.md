---
id: src-010
fetched_at: 2026-08-24T11:45:00Z
url: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html
canonical_url: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html
source_type: documentation
title: AWS Bedrock AgentCore Observability
authors: []
organization: Amazon Web Services
published_or_released: access only — GA product documentation
relevance_axes: ["07"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "Public AWS docs page; quoted excerpts only. AgentCore harness entry already cited in LANDSCAPE_AND_SOURCES.md"
---

# 원문 발췌 / 본문

> AgentCore Observability helps you trace, debug, and monitor agent performance in production environments. It offers detailed visualizations of each step in the agent workflow, enabling you to inspect an agent's execution path, audit intermediate outputs, and debug performance bottlenecks and failures.

> AgentCore Observability gives you real-time visibility into agent operational performance through access to dashboards powered by Amazon CloudWatch and telemetry for key metrics such as session count, latency, duration, token usage, and error rates.

> AgentCore emits telemetry data in standardized OpenTelemetry (OTEL)-compatible format, enabling you to easily integrate it with your existing monitoring and observability stack.

> By default, AgentCore outputs a set of key built-in metrics for agents, gateway resources, and memory resources. For memory resources, AgentCore also outputs spans and log data if you enable it.

**Storage and viewing**

> All of the metrics, spans, and logs output by AgentCore are stored in Amazon CloudWatch, and can be viewed in the CloudWatch console or downloaded from CloudWatch using the AWS CLI or one of the AWS SDKs.

> For agent runtime data only, the CloudWatch console provides an observability dashboard containing trace visualizations, graphs for custom span metrics, error breakdowns, and more.

**Document structure (linked sub-pages)**

- Get started with AgentCore Observability
- Add observability to your Amazon Bedrock AgentCore resources
- Understand observability for agentic resources in AgentCore
- Amazon Bedrock AgentCore generated observability data
- View observability data for your Amazon Bedrock AgentCore agents
- Monitor AgentCore resources across accounts

# 우리 프로젝트와의 연결

> 표준화 축의 "상용 하네스가 표준을 어떻게 수용하는가"의 사례. AgentCore가 OTEL 호환 포맷으로 span/metric/log를 emit한다는 명시적 진술은 src-008의 semantic-conventions-genai와 src-009의 OpenInference 사이에 위치하는 사실상 표준 구현 사례이다. session count / latency / duration / token usage / error rate가 기본 메트릭이라는 사실은 본 프로젝트의 (5) 다중 메트릭+노출 평가에서 AWS 벤치마크 셋업의 기준선이 된다.

# 추후 검증 필요

> 1) AgentCore가 emit하는 정확한 OTLP attribute 셋(특히 src-007의 `gen_ai.provider.name == "aws.bedrock"`로 분류되는 span의 모든 attribute)은 별도 sub-page("generated observability data")로 확인 필요. 2) memory resource spans이 opt-in이라는 점은 본 프로젝트의 (6) 블랙박스 관측에서 메모리 시스템 호출을 누락시키지 않기 위한 주의점으로 기록 필요.
